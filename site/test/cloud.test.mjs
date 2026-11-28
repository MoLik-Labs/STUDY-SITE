import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createCloud, decideSync, friendlyError, HINT_KEY, LINK_KEY, PENDING_KEY, MIN_PASSWORD } from '../src/cloud.js';

const UID = 'AbC123_uid-000000000000000001';
const CFG = { apiKey: 'AIzaTEST0123456789012345678901234567', authDomain: 'proj.firebaseapp.com', projectId: 'proj', appId: '1:2:web:abc' };
const REDIRECT = 'https://site.test/tai-khoan/';
const NOW = Date.parse('2026-11-18T10:00:00Z');   // giờ của MÁY trong test
const SERVER_MS = NOW + 3 * 3600 * 1000;           // giờ của MÁY CHỦ: máy này chậm 3 tiếng

function memStorage(init = {}) {
  const m = new Map(Object.entries(init));
  return {
    getItem: k => (m.has(k) ? m.get(k) : null),
    setItem: (k, v) => m.set(k, String(v)),
    removeItem: k => m.delete(k),
    dump: () => Object.fromEntries(m),
  };
}

// SDK giả: ghi lại lời gọi, trả về dữ liệu theo kịch bản.
function fakeSdk(over = {}) {
  const calls = [];
  const docs = {};
  const rec = name => (...args) => { calls.push([name, ...args]); return over[name] ? over[name](...args) : Promise.resolve(); };
  const sdk = {
    calls,
    docs,
    onUser: rec('onUser'),
    authReady: over.authReady || (() => Promise.resolve(null)),
    isEmailLink: href => !!href && href.includes('oobCode='),
    completeEmailLink: over.completeEmailLink || (async (email) => ({ uid: UID, email })),
    sendEmailLink: rec('sendEmailLink'),
    startGoogle: rec('startGoogle'),
    signUpWithPassword: (...args) => { calls.push(['signUpWithPassword', ...args]); return over.signUpWithPassword ? over.signUpWithPassword(...args) : Promise.resolve({ uid: UID, email: args[0] }); },
    signInWithPassword: (...args) => { calls.push(['signInWithPassword', ...args]); return over.signInWithPassword ? over.signInWithPassword(...args) : Promise.resolve({ uid: UID, email: args[0] }); },
    sendPasswordReset: (...args) => { calls.push(['sendPasswordReset', ...args]); return over.sendPasswordReset ? over.sendPasswordReset(...args) : Promise.resolve(); },
    finishRedirect: over.finishRedirect || (async () => null),
    signOut: rec('signOut'),
    lastSignInMs: () => (over.lastSignInMs !== undefined ? over.lastSignInMs : NOW),
    deleteAuthUser: rec('deleteAuthUser'),
    // Máy chủ giả trong bộ nhớ: plan, profile, dữ liệu theo khoá. Mốc 'updated' là giờ của MÁY CHỦ.
    api: over.api || (async (path, opts = {}) => {
      const method = opts.method || 'GET';
      calls.push(['api', path, method, opts.body]);
      if (path === '/api/v1/plan' && method === 'GET') return { state: docs.plan === undefined ? null : docs.plan };
      if (path === '/api/v1/plan' && method === 'PUT') {
        if (docs.plan && docs.plan.updated && (!opts.body.base || Date.parse(docs.plan.updated) > Date.parse(opts.body.base))) {
          throw Object.assign(new Error('Dữ liệu trên máy chủ mới hơn. Đọc lại rồi thử lại.'), { code: 'conflict', friendly: 'Dữ liệu trên máy chủ mới hơn. Đọc lại rồi thử lại.' });
        }
        docs.plan = { ...opts.body.state, updated: new Date(SERVER_MS).toISOString() };
        return { state: docs.plan };
      }
      if (path === '/api/v1/plan' && method === 'DELETE') { docs.plan = undefined; return null; }
      if (path === '/api/v1/profile' && method === 'GET') return { profile: docs.profile || {} };
      if (path === '/api/v1/profile' && method === 'PUT') { docs.profile = { ...(docs.profile || {}), ...opts.body }; return { profile: docs.profile }; }
      if (path === '/api/v1/account' && method === 'DELETE') { docs.plan = undefined; docs.profile = undefined; return null; }
      if (path.startsWith('/api/v1/keys')) return method === 'GET' ? { keys: [] } : null;
      throw new Error('không có trong máy chủ giả: ' + method + ' ' + path);
    }),
    deleteAuthUser: rec('deleteAuthUser'),
  };
  return sdk;
}

const make = (opts = {}) => {
  const storage = opts.storage || memStorage();
  const sdk = opts.sdk || fakeSdk(opts.over);
  const cloud = createCloud({ config: opts.config === undefined ? CFG : opts.config, sdk, storage, now: () => NOW, redirectTo: REDIRECT, timeoutMs: opts.timeoutMs || 500 });
  return { cloud, sdk, storage };
};

test('decideSync: bên mới hơn thắng, thiếu mốc thì xử lý an toàn', () => {
  assert.equal(decideSync('2026-11-18T10:00:00Z', '2026-11-18T09:00:00Z'), 'push');
  assert.equal(decideSync('2026-11-18T09:00:00Z', '2026-11-18T10:00:00Z'), 'pull');
  assert.equal(decideSync('2026-11-18T09:00:00Z', '2026-11-18T09:00:00Z'), 'none');
  assert.equal(decideSync('2026-11-18T09:00:00Z', ''), 'push');
  assert.equal(decideSync('', '2026-11-18T09:00:00Z'), 'pull');
  assert.equal(decideSync('', ''), 'none');
});

test('decideSync theo mốc server: đồng hồ máy lệch không làm mất thay đổi', () => {
  const B = '2026-11-18T10:00:00Z';                 // mốc server của lần đồng bộ gần nhất
  assert.equal(decideSync(B, B, B), 'none', 'không ai đổi thì không làm gì');
  assert.equal(decideSync('2026-11-18T10:05:00Z', B, B), 'push', 'chỉ máy này sửa');
  assert.equal(decideSync(B, '2026-11-18T10:01:00Z', B), 'pull', 'chỉ đám mây đổi');
  // máy chậm 3 tiếng: lần sửa mới nhất mang giờ 07:30 vẫn phải được đẩy lên
  assert.equal(decideSync('2026-11-18T07:30:00Z', B, B), 'push', 'máy lệch giờ vẫn đẩy được');
});

test('decideSync: cả hai bên cùng đổi (sửa lúc offline) thì bên mới hơn thắng', () => {
  const B = '2026-11-18T10:00:00Z';
  assert.equal(decideSync('2026-11-18T10:05:00Z', '2026-11-18T10:01:00Z', B), 'push');
  assert.equal(decideSync('2026-11-18T10:01:00Z', '2026-11-18T10:05:00Z', B), 'pull');
});

test('decideSync: đã xoá trên đám mây thì không tự phục hồi bản sạch; bản đã sửa vẫn đẩy', () => {
  const B = '2026-11-18T10:00:00Z';
  assert.equal(decideSync(B, '', B), 'none');
  assert.equal(decideSync('2026-11-18T10:05:00Z', '', B), 'push');
});

test('decideSync: lần đầu đồng bộ (chưa có mốc) vẫn an toàn', () => {
  assert.equal(decideSync('2026-11-18T10:00:00Z', '2026-11-18T09:00:00Z', null), 'push');
  assert.equal(decideSync('', '2026-11-18T09:00:00Z', null), 'pull');
  assert.equal(decideSync('', '', null), 'none');
});

test('friendlyError: mã Firebase đổi sang tiếng Việt, mã lạ có câu chung', () => {
  assert.match(friendlyError('auth/too-many-requests'), /Gửi quá nhiều/);
  assert.match(friendlyError('auth/unauthorized-domain'), /Authorized domains/);
  assert.match(friendlyError('conflict'), /sửa ở nơi khác/);
  assert.equal(friendlyError('auth/hoang-gi-do'), 'Có lỗi khi kết nối. Thử lại sau.');
  assert.ok(!/auth\//.test(friendlyError('auth/hoang-gi-do')), 'không hiện mã kỹ thuật');
});

test('không có cấu hình thì enabled=false và init không gọi SDK', async () => {
  const { cloud, sdk } = make({ config: null });
  assert.equal(cloud.enabled, false);
  assert.equal(await cloud.init(''), null);
  assert.equal(sdk.calls.length, 0);
  await assert.rejects(cloud.sendEmailLink('a@b.co'), /chưa được bật/);
});

test('init: đã có phiên thì ghi gợi ý đăng nhập; hết phiên thì xoá gợi ý', async () => {
  const signed = make({ over: { authReady: async () => ({ uid: UID, email: 'a@b.co' }) } });
  await signed.cloud.init('');
  assert.equal(signed.cloud.signedIn(), true);
  assert.equal(signed.cloud.userId(), UID);
  assert.deepEqual(JSON.parse(signed.storage.getItem(HINT_KEY)), { uid: UID, email: 'a@b.co' });

  const gone = make({ storage: memStorage({ [HINT_KEY]: '{"uid":"x"}' }) });
  await gone.cloud.init('');
  assert.equal(gone.cloud.signedIn(), false);
  assert.equal(gone.storage.getItem(HINT_KEY), null);
});

test('liên kết email trên cùng máy: dùng email đã lưu và xoá dấu', async () => {
  const link = 'https://site.test/tai-khoan/?mode=signIn&oobCode=abc';
  const { cloud, storage } = make({ storage: memStorage({ [LINK_KEY]: 'a@b.co' }) });
  const notice = await cloud.init(link);
  assert.equal(notice.ok, true);
  assert.match(notice.text, /a@b\.co/);
  assert.equal(cloud.signedIn(), true);
  assert.equal(storage.getItem(LINK_KEY), null);
});

test('liên kết email trên máy khác: hỏi lại email rồi hoàn tất', async () => {
  const link = 'https://site.test/tai-khoan/?mode=signIn&oobCode=xyz';
  const { cloud } = make();
  const notice = await cloud.init(link);
  assert.equal(notice.needEmail, true);
  assert.equal(cloud.needsEmail(), true);
  const done = await cloud.finishEmailLink('user@x.vn');
  assert.equal(done.ok, true);
  assert.equal(cloud.email(), 'user@x.vn');
  assert.equal(cloud.needsEmail(), false);
});

test('liên kết hết hạn hoặc đã dùng: báo lỗi rõ, không đăng nhập', async () => {
  const { cloud } = make({ storage: memStorage({ [LINK_KEY]: 'a@b.co' }), over: {
    completeEmailLink: async () => { throw Object.assign(new Error('x'), { code: 'auth/expired-action-code' }); },
  } });
  const notice = await cloud.init('https://site.test/?oobCode=old');
  assert.equal(notice.ok, false);
  assert.match(notice.text, /hết hạn/);
  assert.equal(cloud.signedIn(), false);
});

test('sendEmailLink: gửi tới redirect về /tai-khoan/ và nhớ email; email rỗng bị từ chối trước khi gọi mạng', async () => {
  const { cloud, sdk, storage } = make();
  await assert.rejects(cloud.sendEmailLink('  '), /Hãy nhập email/);
  assert.equal(sdk.calls.length, 0);
  await cloud.sendEmailLink(' a@b.co ');
  assert.deepEqual(sdk.calls.find(c => c[0] === 'sendEmailLink'), ['sendEmailLink', 'a@b.co', REDIRECT]);
  assert.equal(storage.getItem(LINK_KEY), 'a@b.co');
});

test('Google: đánh dấu chờ chuyển hướng; quay lại thì nhận kết quả và xoá dấu', async () => {
  const { cloud, sdk, storage } = make();
  await cloud.signInWithGoogle();
  assert.equal(storage.getItem(PENDING_KEY), 'google');
  assert.equal(sdk.calls.find(c => c[0] === 'startGoogle')[1], REDIRECT);

  const back = make({ storage: memStorage({ [PENDING_KEY]: 'google' }), over: { finishRedirect: async () => ({ uid: UID, email: 'g@gmail.com' }) } });
  const notice = await back.cloud.init('');
  assert.equal(notice.ok, true);
  assert.match(notice.text, /g@gmail\.com/);
  assert.equal(back.storage.getItem(PENDING_KEY), null);
});

test('Google: lỗi khi chuyển hướng thì xoá dấu và báo lỗi', async () => {
  const { cloud, storage } = make({ over: { startGoogle: async () => { throw Object.assign(new Error('x'), { code: 'auth/unauthorized-domain' }); } } });
  await assert.rejects(cloud.signInWithGoogle(), /Authorized domains/);
  assert.equal(storage.getItem(PENDING_KEY), null);
});

test('pullPlan / pushPlan: kiểm định uid trước, gọi đúng đường dẫn API, mốc là của máy chủ', async () => {
  const { cloud, sdk } = make();
  await assert.rejects(cloud.pullPlan('../../etc'), /không hợp lệ/);
  await assert.rejects(cloud.pushPlan('a/b', {}), /không hợp lệ/);
  assert.equal(sdk.calls.length, 0, 'uid sai không gọi mạng');

  assert.equal(await cloud.pullPlan(UID), null, 'chưa có dữ liệu thì null');
  const at = await cloud.pushPlan(UID, { tasks: [1] }, null);
  assert.equal(at, new Date(SERVER_MS).toISOString(), 'mốc do MÁY CHỦ ghi (không phải đồng hồ máy)');
  const back = await cloud.pullPlan(UID);
  assert.deepEqual(back.state.tasks, [1]);
  assert.equal(back.updated_at, at);
  assert.deepEqual(sdk.calls.filter(c => c[0] === 'api').map(c => [c[1], c[2]]), [
    ['/api/v1/plan', 'GET'], ['/api/v1/plan', 'PUT'], ['/api/v1/plan', 'GET'],
  ]);
});

test('pushPlan: gửi kèm base; máy chủ mới hơn thì báo xung đột, không ghi đè', async () => {
  const { cloud, sdk } = make();
  sdk.docs.plan = { tasks: [], updated: new Date(SERVER_MS).toISOString() };
  await assert.rejects(cloud.pushPlan(UID, { tasks: [9] }, new Date(NOW).toISOString()), err => err.code === 'conflict');
  assert.deepEqual(sdk.docs.plan.tasks, [], 'không ghi đè');
  const at = await cloud.pushPlan(UID, { tasks: [9] }, new Date(SERVER_MS).toISOString());
  assert.equal(typeof at, 'string');
});

test('pushPlan: không đọc được mốc từ máy chủ thì trả null, không bịa mốc từ đồng hồ máy', async () => {
  const { cloud } = make({ over: { api: async () => ({ state: { a: 1 } }) } });
  assert.equal(await cloud.pushPlan(UID, { a: 1 }, null), null);
});

test('pushPlan: từ chối kế hoạch quá lớn trước khi gọi mạng', async () => {
  const { cloud, sdk } = make();
  await assert.rejects(cloud.pushPlan(UID, { big: 'x'.repeat(950000) }, null), /quá lớn/);
  assert.equal(sdk.calls.length, 0);
});

test('pullPlan: máy chủ trả dữ liệu không phải đối tượng thì coi như chưa có, không ghi đè', async () => {
  const { cloud } = make({ over: { api: async () => ({ state: 'hong' }) } });
  assert.equal(await cloud.pullPlan(UID), null);
});

test('hồ sơ: cắt độ dài, gọi PUT /api/v1/profile; đọc lại đúng tên trường', async () => {
  const { cloud, sdk } = make();
  await cloud.saveProfile(UID, { displayName: 'x'.repeat(100), className: ' 11A2 ' });
  const call = sdk.calls.find(c => c[0] === 'api' && c[1] === '/api/v1/profile' && c[2] === 'PUT');
  assert.equal(call[3].displayName.length, 60);
  assert.deepEqual(await cloud.getProfile(UID), { displayName: 'x'.repeat(60), className: ' 11A2 ' });
});

test('signOut: xoá phiên, gợi ý và dấu liên kết dù mạng lỗi', async () => {
  const { cloud, storage } = make({
    storage: memStorage({ [HINT_KEY]: '{"uid":"x"}', [LINK_KEY]: 'a@b.co' }),
    over: { signOut: async () => { throw new Error('mạng'); } },
    authReady: undefined,
  });
  await assert.rejects(cloud.signOut(), /mạng|Có lỗi/);
  assert.equal(storage.getItem(HINT_KEY), null);
  assert.equal(storage.getItem(LINK_KEY), null);
});

test('deletePlan: gọi DELETE /api/v1/plan', async () => {
  const { cloud, sdk } = make();
  await cloud.deletePlan(UID);
  assert.deepEqual(sdk.calls.filter(c => c[0] === 'api').map(c => [c[1], c[2]]), [['/api/v1/plan', 'DELETE']]);
});

test('deleteAccount: xoá dữ liệu trên máy chủ trước, rồi xoá tài khoản Firebase', async () => {
  const { cloud, sdk, storage } = make({ storage: memStorage({ [HINT_KEY]: '{"uid":"x"}' }) });
  sdk.authReady = async () => ({ uid: UID, email: 'a@b.co', lastSignInMs: NOW });
  await cloud.init('');
  await cloud.deleteAccount();
  const order = sdk.calls.filter(c => (c[0] === 'api' && c[2] === 'DELETE') || c[0] === 'deleteAuthUser').map(c => c[0] === 'api' ? c[1] : c[0]);
  assert.deepEqual(order, ['/api/v1/account', 'deleteAuthUser']);
  assert.equal(cloud.signedIn(), false);
  assert.equal(storage.getItem(HINT_KEY), null);
});

test('deleteAccount: đăng nhập quá lâu thì từ chối TRƯỚC khi xoá gì', async () => {
  const { cloud, sdk } = make({ over: { authReady: async () => ({ uid: UID, email: 'a@b.co' }) }, lastSignInMs: NOW - 60 * 60 * 1000 });
  sdk.lastSignInMs = () => NOW - 60 * 60 * 1000;
  await cloud.init('');
  await assert.rejects(cloud.deleteAccount(), /đăng nhập lại/);
  assert.equal(sdk.calls.filter(c => c[0] === 'api' || c[0].startsWith('delete')).length, 0, 'không xoá dữ liệu khi chưa xác thực lại');
});

test('deleteAccount: không có người dùng thì báo chưa đăng nhập', async () => {
  const { cloud } = make();
  await assert.rejects(cloud.deleteAccount(), /Chưa đăng nhập/);
});

test('mạng treo: thao tác quá thời gian chờ báo lỗi, không treo giao diện', async () => {
  const { cloud } = make({ timeoutMs: 20, over: { api: () => new Promise(() => {}) } });
  await assert.rejects(cloud.getProfile(UID), /Quá thời gian chờ/);
});

test('getBase/setBase: mốc gắn với uid, tài khoản khác không dùng nhầm; xoá được', async () => {
  const { getBase, setBase, clearStorage } = await import('../src/store.js');
  const st = memStorage();
  assert.equal(getBase(st, UID), null, 'chưa có mốc');
  setBase(st, UID, '2026-11-18T10:00:00Z');
  assert.equal(getBase(st, UID), '2026-11-18T10:00:00Z');
  assert.equal(getBase(st, 'uid-khac'), null, 'uid khác không thấy mốc của UID');
  setBase(st, UID, '');
  assert.equal(getBase(st, UID), null, 'at rỗng thì xoá mốc');
  setBase(st, UID, '2026-11-18T11:00:00Z');
  clearStorage(st);
  assert.equal(getBase(st, UID), null, 'xoá dữ liệu học thì xoá cả mốc');
});

test('email + mật khẩu: mã lỗi đổi sang tiếng Việt; sai email hay sai mật khẩu đều cùng một câu', () => {
  assert.equal(friendlyError('auth/invalid-credential'), 'Email hoặc mật khẩu chưa đúng.');
  assert.equal(friendlyError('auth/wrong-password'), friendlyError('auth/invalid-credential'));
  assert.equal(friendlyError('auth/user-not-found'), friendlyError('auth/invalid-credential'), 'không tiết lộ email có tồn tại');
  assert.match(friendlyError('auth/weak-password'), /8 ký tự/);
  assert.match(friendlyError('auth/email-already-in-use'), /đăng nhập/);
  assert.equal(MIN_PASSWORD, 8);
  assert.match(friendlyError('auth/quota-exceeded'), /ngày mai/);
});

test('signUpWithPassword: tạo tài khoản, gửi redirect, nhớ phiên; mật khẩu ngắn bị từ chối trước khi gọi mạng', async () => {
  const seen = [];
  const { cloud, sdk } = make({ over: { signUpWithPassword: async (e, p, url) => { seen.push([e, p, url]); return { uid: UID, email: e }; } } });
  const r = await cloud.signUpWithPassword('  an@example.com ', 'matkhau123');
  assert.equal(r.ok, true);
  assert.deepEqual(seen[0], ['an@example.com', 'matkhau123', REDIRECT]);
  assert.equal(cloud.signedIn(), true);
  assert.equal(cloud.userId(), UID);
  // mật khẩu 7 ký tự: không gọi SDK
  const n = sdk.calls.length;
  await assert.rejects(cloud.signUpWithPassword('an@example.com', '1234567'), e => e.code === 'auth/weak-password');
  assert.equal(sdk.calls.length, n, 'không gọi mạng khi mật khẩu yếu');
  await assert.rejects(cloud.signUpWithPassword('', 'matkhau123'), e => e.code === 'auth/missing-email');
});

test('signUpWithPassword: email đã có tài khoản báo lỗi rõ và không đăng nhập', async () => {
  const { cloud } = make({ over: { signUpWithPassword: async () => { throw Object.assign(new Error('x'), { code: 'auth/email-already-in-use' }); } } });
  await assert.rejects(cloud.signUpWithPassword('an@example.com', 'matkhau123'), e => e.code === 'auth/email-already-in-use' && /đăng nhập/.test(e.message));
  assert.equal(cloud.signedIn(), false);
});

test('signInWithPassword: đúng thì đăng nhập; sai thì không đăng nhập và giữ mã lỗi', async () => {
  const { cloud } = make({ over: { signInWithPassword: async (e) => ({ uid: UID, email: e }) } });
  const ok = await cloud.signInWithPassword('an@example.com', 'matkhau123');
  assert.match(ok.text, /Đã đăng nhập bằng an@example\.com/);
  assert.equal(cloud.email(), 'an@example.com');

  const bad = make({ over: { signInWithPassword: async () => { throw Object.assign(new Error('x'), { code: 'auth/invalid-credential' }); } } });
  await assert.rejects(bad.cloud.signInWithPassword('an@example.com', 'sai'), e => e.code === 'auth/invalid-credential' && e.message === 'Email hoặc mật khẩu chưa đúng.');
  assert.equal(bad.cloud.signedIn(), false);
  await assert.rejects(bad.cloud.signInWithPassword('an@example.com', ''), e => e.code === 'auth/missing-password');
});

test('sendPasswordReset: luôn cùng một thông báo (không tiết lộ email có tồn tại); lỗi quá nhiều lần báo rõ', async () => {
  const { cloud, sdk } = make({});
  const r = await cloud.sendPasswordReset('an@example.com');
  assert.equal(r.text, 'Nếu email này đã đăng ký, thư đặt lại mật khẩu đã được gửi.');
  const sent = sdk.calls.find(c => c[0] === 'sendPasswordReset');
  assert.deepEqual([sent[1], sent[2]], ['an@example.com', REDIRECT]);
  const limited = make({ over: { sendPasswordReset: async () => { throw Object.assign(new Error('x'), { code: 'auth/too-many-requests' }); } } });
  await assert.rejects(limited.cloud.sendPasswordReset('an@example.com'), e => e.code === 'auth/too-many-requests');
});

test('email + mật khẩu: khi không bật đám mây thì từ chối, không gọi SDK', async () => {
  const { cloud, sdk } = make({ config: null });
  await assert.rejects(cloud.signInWithPassword('a@b.co', 'matkhau123'), /chưa được bật/);
  await assert.rejects(cloud.signUpWithPassword('a@b.co', 'matkhau123'), /chưa được bật/);
  await assert.rejects(cloud.sendPasswordReset('a@b.co'), /chưa được bật/);
  assert.equal(sdk.calls.length, 0);
});
