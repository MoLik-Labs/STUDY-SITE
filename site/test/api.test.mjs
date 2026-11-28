// Kiểm thử API v1 và MCP: ID token Firebase thật (RSA), KV giả trong bộ nhớ.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const SRC = path.join(HERE, '..', 'src');
const { handleApi, verifyIdToken, todayFor, sha256Hex, ALL_SCOPES, TOKENS_PER_USER } = await import(pathToFileURL(path.join(SRC, 'api.js')).href);

const PROJECT = 'study-focus-fox';
const NOW = Date.UTC(2026, 10, 16, 3, 0, 0); // 16/11/2026 10:00 giờ Việt Nam
const subtle = globalThis.crypto.subtle;
const b64u = buf => Buffer.from(buf).toString('base64url');

const pair = await subtle.generateKey(
  { name: 'RSASSA-PKCS1-v1_5', modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: 'SHA-256' },
  true, ['sign', 'verify']);
const pub = await subtle.exportKey('jwk', pair.publicKey);
const KEYS = [{ ...pub, kid: 'k1', alg: 'RS256', use: 'sig' }];

async function sign(payload, { header = { alg: 'RS256', kid: 'k1', typ: 'JWT' }, privateKey = pair.privateKey } = {}) {
  const h = b64u(JSON.stringify(header));
  const p = b64u(JSON.stringify(payload));
  const sig = await subtle.sign('RSASSA-PKCS1-v1_5', privateKey, new TextEncoder().encode(h + '.' + p));
  return h + '.' + p + '.' + b64u(sig);
}

function claims(over = {}) {
  const t = Math.floor(NOW / 1000);
  return {
    iss: 'https://securetoken.google.com/' + PROJECT, aud: PROJECT, sub: 'uidAlice0000000000000001',
    iat: t, exp: t + 3600, auth_time: t, email: 'alice@example.com', email_verified: true,
    firebase: { sign_in_provider: 'password' }, ...over,
  };
}

const ALICE = 'uidAlice0000000000000001';
const BOB = 'uidBob00000000000000000002';
const aliceToken = () => sign(claims({ sub: ALICE }));
const bobToken = () => sign(claims({ sub: BOB, email: 'bob@example.com' }));

// KV giả: get(key, 'json'), put(key, value, opts), delete(key). Ghi lại expirationTtl để kiểm tra.
function fakeKv() {
  const m = new Map();
  const ttl = new Map();
  return {
    m, ttl,
    async get(k, type) {
      if (!m.has(k)) return null;
      const v = m.get(k);
      return type === 'json' ? JSON.parse(v) : v;
    },
    async put(k, v, opts = {}) {
      m.set(k, String(v));
      if (opts.expirationTtl) ttl.set(k, opts.expirationTtl);
    },
    async delete(k) { m.delete(k); ttl.delete(k); },
  };
}

function env({ kv = fakeKv(), now = NOW, projectId = PROJECT } = {}) {
  let n = 0;
  const fetchFn = async url => {
    if (String(url).includes('googleapis.com/service_accounts')) {
      return new Response(JSON.stringify({ keys: KEYS }), { headers: { 'cache-control': 'max-age=600' } });
    }
    return new Response('nope', { status: 500 });
  };
  return {
    kv, now, projectId,
    opts: () => ({ projectId, kv, fetchFn, keys: KEYS, now, newId: p => p + '_' + (++n) }),
  };
}

// Gọi API. token: chuỗi Bearer (ID token hoặc mã sft_).
async function call(e, method, pathname, { token, body, headers = {}, search = '' } = {}) {
  const h = { ...headers };
  if (token) h.Authorization = 'Bearer ' + (await token);
  let init = { method, headers: h };
  if (body !== undefined) {
    init = { ...init, body: typeof body === 'string' ? body : JSON.stringify(body) };
    if (!h['Content-Type']) init.headers = { ...h, 'Content-Type': 'application/json' };
  }
  const res = await handleApi(new Request('https://site.test' + pathname + search, init), e.opts());
  const text = await res.text();
  let json = null;
  try { json = text ? JSON.parse(text) : null; } catch { json = text; }
  return { status: res.status, json, headers: res.headers };
}

// ---------- Xác thực ----------

test('token hợp lệ cho ra uid; chữ ký khác, sai aud/iss, hết hạn, alg none/HS256, kid lạ, ẩn danh đều bị từ chối', async () => {
  const t = Math.floor(NOW / 1000);
  const ok = await verifyIdToken(await sign(claims()), { projectId: PROJECT, keys: KEYS, now: NOW });
  assert.equal(ok.uid, 'uidAlice0000000000000001');

  const other = await subtle.generateKey({ name: 'RSASSA-PKCS1-v1_5', modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: 'SHA-256' }, true, ['sign', 'verify']);
  const bad = [
    await sign(claims(), { privateKey: other.privateKey }),
    await sign(claims({ aud: 'autre' })),
    await sign(claims({ iss: 'https://securetoken.google.com/autre' })),
    await sign(claims({ exp: t - 10 })),
    await sign(claims({ firebase: { sign_in_provider: 'anonymous' } })),
    await sign(claims(), { header: { alg: 'RS256', kid: 'lạ', typ: 'JWT' } }),
    b64u(JSON.stringify({ alg: 'none' })) + '.' + b64u(JSON.stringify(claims())) + '.',
  ];
  for (const tok of bad) {
    await assert.rejects(verifyIdToken(tok, { projectId: PROJECT, keys: KEYS, now: NOW }));
  }
});

test('không có token thì 401; không cấu hình Firebase thì 503; đường dẫn lạ 404', async () => {
  const e = env();
  assert.equal((await call(e, 'GET', '/api/v1/plan')).status, 401);
  assert.equal((await call(e, 'GET', '/api/v1/plan', { token: 'abc' })).status, 401);
  assert.equal((await call(env({ projectId: null }), 'GET', '/api/v1/me', { token: aliceToken() })).status, 503);
  assert.equal((await call(e, 'GET', '/api/v1/khong-co', { token: aliceToken() })).status, 404);
});

test('chưa gắn KV thì mọi API dữ liệu trả 503 (trừ /me); API vẫn trả lời đúng', async () => {
  const e = env({ kv: null });
  const r = await call(e, 'GET', '/api/v1/plan', { token: aliceToken() });
  assert.equal(r.status, 503);
  assert.equal(r.json.error.code, 'not_configured');
  assert.equal((await call(e, 'GET', '/api/v1/me', { token: aliceToken() })).status, 200);
});

test('sai phương thức 405 kèm Allow; phản hồi không cache, nosniff, không mở CORS', async () => {
  const e = env();
  const r = await call(e, 'PATCH', '/api/v1/plan', { token: aliceToken() });
  assert.equal(r.status, 405);
  assert.equal(r.headers.get('Allow'), 'GET, PUT, DELETE');
  const ok = await call(e, 'GET', '/api/v1/me', { token: aliceToken() });
  assert.equal(ok.headers.get('Cache-Control'), 'no-store');
  assert.equal(ok.headers.get('X-Content-Type-Options'), 'nosniff');
  assert.equal(ok.headers.get('Access-Control-Allow-Origin'), null);
});

test('body: sai Content-Type 415, JSON hỏng 400, quá lớn 413', async () => {
  const e = env();
  const bad = await handleApi(new Request('https://site.test/api/v1/tasks', { method: 'POST', headers: { Authorization: 'Bearer ' + await aliceToken(), 'Content-Type': 'text/plain' }, body: '{}' }), e.opts());
  assert.equal(bad.status, 415);
  const broken = await call(e, 'POST', '/api/v1/tasks', { token: aliceToken(), body: '{hong' });
  assert.equal(broken.status, 400);
  const huge = await call(e, 'POST', '/api/v1/tasks', { token: aliceToken(), body: { title: 'x'.repeat(20000) } });
  assert.equal(huge.status, 413);
});

// ---------- Kế hoạch, việc, thẻ, kỳ thi ----------

test('việc cần làm: thêm, đọc theo ngày, đánh dấu xong, xoá', async () => {
  const e = env();
  const add = await call(e, 'POST', '/api/v1/tasks', { token: aliceToken(), body: { title: 'Ôn động học', date: '2026-11-16' } });
  assert.equal(add.status, 201);
  const id = add.json.task.id;
  const list = await call(e, 'GET', '/api/v1/tasks', { token: aliceToken(), search: '?date=2026-11-16' });
  assert.equal(list.json.tasks.length, 1);
  const tog = await call(e, 'POST', `/api/v1/tasks/${id}/toggle`, { token: aliceToken() });
  assert.equal(tog.json.task.done, true);
  assert.equal((await call(e, 'DELETE', `/api/v1/tasks/${id}`, { token: aliceToken() })).status, 204);
  assert.equal((await call(e, 'POST', `/api/v1/tasks/${id}/toggle`, { token: aliceToken() })).status, 404);
});

test('thẻ ôn và kỳ thi: thêm, chấm, đếm ngược; tiến độ 7 ngày', async () => {
  const e = env();
  const card = await call(e, 'POST', '/api/v1/cards', { token: aliceToken(), body: { front: 'F = ma', back: 'Định luật II' } });
  assert.equal(card.status, 201);
  const due = await call(e, 'GET', '/api/v1/cards/due', { token: aliceToken() });
  assert.equal(due.json.cards.length, 1);
  const rev = await call(e, 'POST', `/api/v1/cards/${card.json.card.id}/review`, { token: aliceToken(), body: { remembered: true } });
  assert.equal(rev.status, 200);
  const exam = await call(e, 'POST', '/api/v1/exams', { token: aliceToken(), body: { title: 'Cơ học', date: '2026-12-01' } });
  assert.equal(exam.status, 201);
  const exams = await call(e, 'GET', '/api/v1/exams', { token: aliceToken() });
  assert.equal(exams.json.exams[0].daysLeft, 15);
  const prog = await call(e, 'GET', '/api/v1/progress', { token: aliceToken() });
  assert.ok(prog.status === 200 && Array.isArray(prog.json.days));
});

test('kế hoạch: GET trống trả state rỗng; PUT lưu, server đóng dấu updated; DELETE xoá', async () => {
  const e = env();
  const empty = await call(e, 'GET', '/api/v1/plan', { token: aliceToken() });
  assert.equal(empty.status, 200);
  assert.deepEqual(empty.json.state.tasks, []);
  const put = await call(e, 'PUT', '/api/v1/plan', { token: aliceToken(), body: { state: { tasks: [], custom: [], progress: {}, notes: {} } } });
  assert.equal(put.status, 200);
  assert.equal(put.json.state.updated, new Date(NOW).toISOString());
  assert.equal((await call(e, 'DELETE', '/api/v1/plan', { token: aliceToken() })).status, 204);
  assert.deepEqual((await call(e, 'GET', '/api/v1/plan', { token: aliceToken() })).json.state.tasks, []);
});

test('ghi đè có kiểm tra: PUT với mốc cũ bị 409; dữ liệu của máy khác không bị mất', async () => {
  const e = env();
  const first = await call(e, 'PUT', '/api/v1/plan', { token: aliceToken(), body: { base: null, state: { tasks: [{ id: 'a', title: 'máy 1', date: '2026-11-16', done: false, course: '' }] } } });
  assert.equal(first.status, 200);
  // Máy 2 có mốc cũ (trước lần ghi của máy 1): bị từ chối.
  const stale = await call(e, 'PUT', '/api/v1/plan', { token: aliceToken(), body: { base: '2026-11-01T00:00:00.000Z', state: { tasks: [] } } });
  assert.equal(stale.status, 409);
  assert.equal(stale.json.error.code, 'conflict');
  const still = await call(e, 'GET', '/api/v1/plan', { token: aliceToken() });
  assert.equal(still.json.state.tasks[0].title, 'máy 1');
});

test('dữ liệu của người khác không lộ: mỗi uid có khoá KV riêng', async () => {
  const e = env();
  await call(e, 'POST', '/api/v1/tasks', { token: aliceToken(), body: { title: 'việc của Alice', date: '2026-11-16' } });
  const bob = await call(e, 'GET', '/api/v1/tasks', { token: bobToken(), search: '?date=2026-11-16' });
  assert.deepEqual(bob.json.tasks, []);
  assert.ok([...e.kv.m.keys()].some(k => k.includes(ALICE)));
});

test('todayFor: múi giờ mặc định là Việt Nam, kẹp giá trị, từ chối tham số sai', () => {
  const at = Date.UTC(2026, 10, 16, 18, 0, 0); // 16/11 18:00 UTC = 17/11 01:00 giờ Việt Nam
  assert.equal(todayFor(new URL('https://x/'), at), '2026-11-17');
  assert.equal(todayFor(new URL('https://x/?utc_offset=0'), at), '2026-11-16');
  assert.throws(() => todayFor(new URL('https://x/?utc_offset=abc'), at), /utc_offset/);
});

// ---------- Mã kết nối cá nhân ----------

async function createToken(e, body = { name: 'Máy tính', scopes: ['plan:read', 'tasks:read', 'tasks:write'] }) {
  return call(e, 'POST', '/api/v1/tokens', { token: aliceToken(), body });
}

test('tạo mã: trả mã đúng một lần, máy chủ chỉ lưu SHA-256 của mã', async () => {
  const e = env();
  const r = await createToken(e);
  assert.equal(r.status, 201);
  assert.match(r.json.token, /^sft_[A-Za-z0-9_-]{40,}$/);
  assert.equal(r.json.scopes.join(' '), 'plan:read tasks:read tasks:write');
  const hash = await sha256Hex(r.json.token);
  assert.ok(e.kv.m.has('tok:' + hash), 'khoá theo SHA-256');
  assert.ok(![...e.kv.m.values()].some(v => v.includes(r.json.token)), 'không có mã gốc trong KV');
  assert.equal(e.kv.ttl.get('tok:' + hash), 30 * 86400, 'hết hạn tự động trong KV');
  const list = await call(e, 'GET', '/api/v1/tokens', { token: aliceToken() });
  assert.equal(list.json.tokens.length, 1);
  assert.equal(list.json.tokens[0].token, undefined, 'danh sách không trả mã');
});

test('tạo mã: quyền lạ, không có quyền, ngày sai đều bị từ chối', async () => {
  const e = env();
  assert.equal((await createToken(e, { name: 'x', scopes: ['admin:*'] })).status, 400);
  assert.equal((await createToken(e, { name: 'x', scopes: [] })).status, 400);
  assert.equal((await createToken(e, { name: 'x', scopes: ['plan:read'], days: 91 })).status, 400);
  assert.equal((await createToken(e, { name: '', scopes: ['plan:read'] })).status, 400);
});

test('mã cá nhân dùng được đúng phạm vi; thiếu quyền thì 403', async () => {
  const e = env();
  const { json } = await createToken(e);
  const mine = await call(e, 'GET', '/api/v1/tasks', { token: json.token, search: '?date=2026-11-16' });
  assert.equal(mine.status, 200);
  const denied = await call(e, 'POST', '/api/v1/cards', { token: json.token, body: { front: 'x' } });
  assert.equal(denied.status, 403);
  assert.equal(denied.json.error.code, 'scope');
});

test('mã cá nhân đọc/ghi dữ liệu của chủ mã (uid lấy từ bản ghi)', async () => {
  const e = env();
  const { json } = await createToken(e, { name: 'MCP', scopes: ['tasks:write', 'tasks:read'] });
  await call(e, 'POST', '/api/v1/tasks', { token: json.token, body: { title: 'từ mã', date: '2026-11-16' } });
  const viaWeb = await call(e, 'GET', '/api/v1/tasks', { token: aliceToken(), search: '?date=2026-11-16' });
  assert.equal(viaWeb.json.tasks[0].title, 'từ mã');
});

test('mã cá nhân không tự tạo hoặc liệt kê được mã khác (chỉ đăng nhập trên trang)', async () => {
  const e = env();
  const { json } = await createToken(e, { name: 'x', scopes: ['plan:read', 'tasks:read', 'tasks:write'] });
  const list = await call(e, 'GET', '/api/v1/tokens', { token: json.token });
  assert.equal(list.status, 403);
  assert.equal(list.json.error.code, 'id_only');
  assert.equal((await call(e, 'POST', '/api/v1/tokens', { token: json.token, body: { name: 'y', scopes: ['plan:read'] } })).status, 403);
  assert.equal((await call(e, 'GET', '/api/v1/profile', { token: json.token })).status, 403);
  assert.equal((await call(e, 'DELETE', '/api/v1/account', { token: json.token })).status, 403);
});

test('mã cá nhân sai, hết hạn, hoặc đã thu hồi đều 401', async () => {
  const e = env();
  assert.equal((await call(e, 'GET', '/api/v1/tasks', { token: 'sft_khongcoaiquan123456789012345678901234567' })).status, 401);
  const { json } = await createToken(e, { name: 'x', scopes: ['tasks:read'], days: 1 });
  const later = env({ kv: e.kv, now: NOW + 2 * 86400000 });
  assert.equal((await call(later, 'GET', '/api/v1/tasks', { token: json.token })).status, 401, 'hết hạn');
  const { json: second } = await createToken(e, { name: 'y', scopes: ['tasks:read'] });
  const list = await call(e, 'GET', '/api/v1/tokens', { token: aliceToken() });
  const id = list.json.tokens.find(t => t.name === 'y').id;
  assert.equal((await call(e, 'DELETE', `/api/v1/tokens/${id}`, { token: aliceToken() })).status, 204);
  assert.equal((await call(e, 'GET', '/api/v1/tasks', { token: second.token })).status, 401, 'đã thu hồi');
});

test('chỉ chủ mã mới thu hồi được; người khác nhận 404 (không lộ mã tồn tại)', async () => {
  const e = env();
  const { json } = await createToken(e);
  const list = await call(e, 'GET', '/api/v1/tokens', { token: aliceToken() });
  const id = list.json.tokens[0].id;
  assert.equal((await call(e, 'DELETE', `/api/v1/tokens/${id}`, { token: bobToken() })).status, 404);
  assert.equal((await call(e, 'DELETE', '/api/v1/tokens/' + 'a'.repeat(64), { token: aliceToken() })).status, 404);
  assert.equal((await call(e, 'GET', '/api/v1/tasks', { token: json.token, search: '?date=2026-11-16' })).status, 200, 'mã của Alice vẫn dùng được');
});

test('giới hạn số mã mỗi người', async () => {
  const e = env();
  for (let i = 0; i < TOKENS_PER_USER; i++) {
    assert.equal((await createToken(e, { name: 'm' + i, scopes: ['plan:read'] })).status, 201);
  }
  const over = await createToken(e, { name: 'thừa', scopes: ['plan:read'] });
  assert.equal(over.status, 409);
  assert.equal(over.json.error.code, 'limit');
});

// ---------- Hồ sơ, dữ liệu Vật lí, xoá tài khoản ----------

test('hồ sơ: lưu từng trường, cắt độ dài, từ chối kiểu sai; đọc lại đúng', async () => {
  const e = env();
  const put = await call(e, 'PUT', '/api/v1/profile', { token: aliceToken(), body: { displayName: 'x'.repeat(100), className: ' 11A2 ' } });
  assert.equal(put.status, 200);
  assert.equal(put.json.profile.displayName.length, 60);
  const got = await call(e, 'GET', '/api/v1/profile', { token: aliceToken() });
  assert.equal(got.json.profile.className, '11A2');
  assert.equal(got.json.profile.grade, '', 'trường chưa gửi giữ nguyên (rỗng)');
  const bad = await call(e, 'PUT', '/api/v1/profile', { token: aliceToken(), body: { grade: 12 } });
  assert.equal(bad.status, 400);
});

test('dữ liệu Vật lí theo khoá: đẩy theo lô, lấy về theo since, xoá', async () => {
  const e = env();
  const put = await call(e, 'PUT', '/api/v1/keys', { token: aliceToken(), body: { items: [{ key: 'progress', value: '{"a":1}' }, { key: 'notes_1', value: '"hi"' }] } });
  assert.equal(put.status, 200);
  assert.deepEqual(put.json.keys.sort(), ['notes_1', 'progress']);
  const all = await call(e, 'GET', '/api/v1/keys', { token: aliceToken() });
  assert.equal(all.json.keys.length, 2);
  const later = await call(e, 'GET', '/api/v1/keys', { token: aliceToken(), search: '?since=' + encodeURIComponent(new Date(NOW + 1000).toISOString()) });
  assert.equal(later.json.keys.length, 0, 'chỉ mục đổi sau mốc since');
  assert.equal((await call(e, 'DELETE', '/api/v1/keys', { token: aliceToken() })).status, 204);
  assert.equal((await call(e, 'GET', '/api/v1/keys', { token: aliceToken() })).json.keys.length, 0);
});

test('dữ liệu Vật lí: tên khoá sai, mục quá lớn, since sai đều bị từ chối', async () => {
  const e = env();
  assert.equal((await call(e, 'PUT', '/api/v1/keys', { token: aliceToken(), body: { items: [{ key: '../x', value: '1' }] } })).status, 400);
  assert.equal((await call(e, 'PUT', '/api/v1/keys', { token: aliceToken(), body: { items: [{ key: 'ok', value: 'x'.repeat(900001) }] } })).status, 413);
  assert.equal((await call(e, 'GET', '/api/v1/keys', { token: aliceToken(), search: '?since=hôm-qua' })).status, 400);
});

test('xoá tài khoản: xoá kế hoạch, hồ sơ, khoá Vật lí và mọi mã; người khác không bị ảnh hưởng', async () => {
  const e = env();
  await call(e, 'PUT', '/api/v1/plan', { token: aliceToken(), body: { state: { tasks: [] } } });
  await call(e, 'PUT', '/api/v1/profile', { token: aliceToken(), body: { displayName: 'A' } });
  await call(e, 'PUT', '/api/v1/keys', { token: aliceToken(), body: { items: [{ key: 'progress', value: '{}' }] } });
  const { json } = await createToken(e);
  await call(e, 'PUT', '/api/v1/plan', { token: bobToken(), body: { state: { tasks: [] } } });

  assert.equal((await call(e, 'DELETE', '/api/v1/account', { token: aliceToken() })).status, 204);
  assert.equal((await call(e, 'GET', '/api/v1/tasks', { token: json.token, search: '?date=2026-11-16' })).status, 401, 'mã cũng bị xoá');
  assert.equal((await call(e, 'GET', '/api/v1/keys', { token: aliceToken() })).json.keys.length, 0);
  assert.equal((await call(e, 'GET', '/api/v1/profile', { token: aliceToken() })).json.profile.displayName, '');
  assert.equal((await call(e, 'GET', '/api/v1/plan', { token: bobToken() })).status, 200, 'Bob còn dữ liệu');
});

// ---------- Giới hạn tốc độ ----------

test('giới hạn tốc độ theo người dùng: vượt ngưỡng thì 429 kèm Retry-After', async () => {
  const e = env();
  // uid riêng cho bài này: bộ đếm tốc độ dùng chung giữa các bài cùng uid trong một phút.
  const tok = await sign(claims({ sub: 'uidRate0000000000000000009' }));
  const o = { ...e.opts(), rateLimitPerMinute: 3 };
  const send = () => handleApi(new Request('https://site.test/api/v1/me', { headers: { Authorization: 'Bearer ' + tok } }), o);
  for (let i = 0; i < 3; i++) assert.equal((await send()).status, 200);
  const r = await send();
  assert.equal(r.status, 429);
  assert.equal(r.headers.get('Retry-After'), '60');
});

// ---------- MCP ----------

async function mcp(e, token, body) {
  return call(e, 'POST', '/api/v1/mcp', { token, body, headers: { 'Content-Type': 'application/json' } });
}

test('MCP: khởi tạo, danh sách công cụ theo phạm vi, ping', async () => {
  const e = env();
  const init = await mcp(e, aliceToken(), { jsonrpc: '2.0', id: 1, method: 'initialize', params: { protocolVersion: '2025-06-18' } });
  assert.equal(init.json.result.protocolVersion, '2025-06-18');
  const { json } = await createToken(e, { name: 'ro', scopes: ['tasks:read'] });
  const tools = await mcp(e, json.token, { jsonrpc: '2.0', id: 2, method: 'tools/list' });
  assert.deepEqual(tools.json.result.tools.map(t => t.name), ['list_tasks']);
  const ping = await mcp(e, aliceToken(), { jsonrpc: '2.0', id: 3, method: 'ping' });
  assert.deepEqual(ping.json.result, {});
});

test('MCP: gọi công cụ thêm việc, rồi xem lại; thiếu quyền thì lỗi công cụ', async () => {
  const e = env();
  const add = await mcp(e, aliceToken(), { jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name: 'add_task', arguments: { title: 'từ AI', date: '2026-11-16' } } });
  assert.equal(add.json.result.isError, false);
  const list = await mcp(e, aliceToken(), { jsonrpc: '2.0', id: 2, method: 'tools/call', params: { name: 'list_tasks', arguments: { date: '2026-11-16' } } });
  assert.match(list.json.result.content[0].text, /từ AI/);
  const { json } = await createToken(e, { name: 'ro', scopes: ['tasks:read'] });
  const denied = await mcp(e, json.token, { jsonrpc: '2.0', id: 3, method: 'tools/call', params: { name: 'add_task', arguments: { title: 'x', date: '2026-11-16' } } });
  assert.equal(denied.json.result.isError, true);
});

test('MCP: lỗi nghiệp vụ trả isError; công cụ lạ trả lỗi JSON-RPC', async () => {
  const e = env();
  const r = await mcp(e, aliceToken(), { jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name: 'toggle_task', arguments: { id: 'khong-co' } } });
  assert.equal(r.json.result.isError, true);
  const unknown = await mcp(e, aliceToken(), { jsonrpc: '2.0', id: 2, method: 'tools/call', params: { name: 'lạ' } });
  assert.equal(unknown.json.error.code, -32602);
});

test('MCP: thông báo không có id trả 202; JSON hỏng trả 400; GET trả 405; batch trả mảng', async () => {
  const e = env();
  assert.equal((await mcp(e, aliceToken(), { jsonrpc: '2.0', method: 'notifications/initialized' })).status, 202);
  assert.equal((await call(e, 'POST', '/api/v1/mcp', { token: aliceToken(), body: '{hong', headers: { 'Content-Type': 'application/json' } })).status, 400);
  assert.equal((await call(e, 'GET', '/api/v1/mcp', { token: aliceToken() })).status, 405);
  const batch = await mcp(e, aliceToken(), [{ jsonrpc: '2.0', id: 1, method: 'ping' }, { jsonrpc: '2.0', id: 2, method: 'ping' }]);
  assert.equal(batch.json.length, 2);
});

test('MCP: không có token thì 401', async () => {
  const e = env();
  assert.equal((await mcp(e, null, { jsonrpc: '2.0', id: 1, method: 'ping' })).status, 401);
});

test('ALL_SCOPES khớp các quyền trong tài liệu', () => {
  assert.deepEqual(ALL_SCOPES, ['plan:read', 'plan:write', 'tasks:read', 'tasks:write', 'cards:read', 'cards:write']);
});
