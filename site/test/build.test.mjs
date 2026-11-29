import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readFile, readdir, stat } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const SITE = path.resolve(HERE, '..');
const { buildSite, routesFrom } = await import(pathToFileURL(path.join(SITE, 'build.mjs')).href);

let out;
before(async () => {
  out = await mkdtemp(path.join(os.tmpdir(), 'sf-site-'));
  await buildSite({ out });
});

test('chỉ còn các trang của app: trang chủ, tài khoản, quyền riêng tư (không có trang môn cũ)', () => {
  const routes = routesFrom().map(r => r.path);
  assert.deepEqual(routes, ['/', '/tai-khoan/', '/quyen-rieng-tu/']);
});
test('mỗi đường dẫn xuất hiện đúng một lần; trang chủ có trong danh sách', () => {
  const routes = routesFrom().map(r => r.path);
  assert.ok(routes.includes('/'));
  assert.equal(new Set(routes).size, routes.length);
});

test('mọi trang được sinh ra và không có script inline', async () => {
  for (const r of routesFrom()) {
    const html = await readFile(path.join(out, r.path, 'index.html'), 'utf8');
    assert.match(html, /<script type="module" src="\/assets\/boot\.js"><\/script>/, r.path);
    assert.doesNotMatch(html, /<script(?![^>]*\bsrc=)/, 'không script inline ở ' + r.path);
    assert.ok(html.includes(`data-page="${r.page}"`), r.path);
    assert.doesNotMatch(html, /__(TITLE|DESC|PAGE)__/, 'không còn placeholder');
  }
  await stat(path.join(out, '404.html'));
});

// Bản Vật lí là nhiều tệp: index.html (khung), app.css, js/NN-*.js. Các kiểm tra nội dung đọc toàn bộ JS.
async function physicJs() {
  const dir = path.join(out, 'physic', 'js');
  const files = (await readdir(dir)).filter(f => f.endsWith('.js')).sort();
  const parts = await Promise.all(files.map(f => readFile(path.join(dir, f), 'utf8')));
  return parts.join('\n');
}

test('bản Vật lí có tại /physic/ và chỉ chứa phần vật lí', async () => {
  const html = await readFile(path.join(out, 'physic', 'index.html'), 'utf8');
  assert.match(html, /<title>Vật lí<\/title>/);
  const js = await physicJs();
  assert.ok(js.includes('#/physics'), 'điểm vào mở #/physics');
  // Không kéo theo module trường học, lịch, trò chơi, nhạc.
  for (const fn of ['function seedLessons', 'function gdState', 'function schedState', 'function wkMonday', 'function pomoState', 'function gmState', 'function musicState']) {
    assert.ok(!js.includes(fn), 'không kéo theo: ' + fn);
  }
  for (const f of ['be-vietnam-pro-latin-400-normal.woff2']) {
    await stat(path.join(out, 'physic', 'fonts', f));
  }
});

test('bản Vật lí tách thành nhiều tệp: khung HTML nhỏ, CSS và JS là tệp riêng', async () => {
  const html = await readFile(path.join(out, 'physic', 'index.html'), 'utf8');
  assert.ok(html.length < 40_000, 'khung HTML nhỏ: ' + html.length);
  assert.match(html, /<link rel="stylesheet" href="app\.css">/);
  const scripts = [...html.matchAll(/<script src="(js\/[^"]+)"><\/script>/g)].map(m => m[1]);
  assert.ok(scripts.length >= 5, 'có nhiều tệp JS: ' + scripts.length);
  for (const rel of scripts) await stat(path.join(out, 'physic', rel));
  await stat(path.join(out, 'physic', 'app.css'));
});

test('bản Vật lí không còn khối inline; script-src chỉ cho phép nguồn của trang', async () => {
  const html = await readFile(path.join(out, 'physic', 'index.html'), 'utf8');
  assert.doesNotMatch(html, /<script>/, 'không có <script> nội tuyến');
  assert.doesNotMatch(html, /<style>/, 'không có <style> nội tuyến');
  const headers = await readFile(path.join(out, '_headers'), 'utf8');
  const scriptSrc = /script-src ([^;]+)/.exec(headers)[1];
  assert.doesNotMatch(scriptSrc, /unsafe-inline/, 'script không có unsafe-inline');
  assert.match(scriptSrc, /'self'/);
});

test('CSP header: chống nhúng khung; ngoài YouTube và Firebase/Google không có domain nào khác', async () => {
  const headers = await readFile(path.join(out, '_headers'), 'utf8');
  assert.match(headers, /frame-ancestors 'self'/);
  assert.match(headers, /object-src 'none'/);
  assert.match(headers, /connect-src 'self'/);
  // google.com và gstatic.com: chỉ cho reCAPTCHA (App Check) — script/frame của Google, không phải domain tuỳ ý.
  const allowed = /^https:\/\/([a-z0-9.-]*\.)?(googleapis\.com|firebaseapp\.com|apis\.google\.com|youtube\.com|youtube-nocookie\.com|ytimg\.com)$|^https:\/\/(www\.)?(google\.com|gstatic\.com)$|^https:\/\/\*\.(firebaseapp\.com|ytimg\.com)$/;
  const hosts = [...headers.matchAll(/https:\/\/[^ ;']+/g)].map(m => m[0]);
  const bad = hosts.filter(h => !allowed.test(h));
  assert.deepEqual(bad, [], 'mọi máy chủ ngoài đều phải là Google/Firebase/YouTube');
});

test('app.js của site không dùng innerHTML hay eval', async () => {
  const src = await readFile(path.join(SITE, 'src', 'app.js'), 'utf8');
  assert.doesNotMatch(src, /\.innerHTML\s*=|outerHTML\s*=|insertAdjacentHTML|\beval\(|new Function/);
});

test('mọi tệp trong assets có mặt', async () => {
  const files = (await readdir(path.join(out, 'assets'))).sort();
  // config.js KHÔNG phải tệp tĩnh: Worker phục vụ lúc chạy từ biến môi trường.
  assert.ok(files.includes('boot.js'), 'điểm vào boot.js');
  assert.ok(files.includes('styles.css'), 'styles.css');
  assert.ok(files.some(f => /^chunk-[A-Z0-9]+\.js$/.test(f)), 'chunk tải lười (Firebase, bấm giờ)');
  assert.ok(!files.includes('config.js'), 'config.js không có trong dist');
  // Khách không tải Firebase: boot.js không chứa mã SDK (SDK chỉ nằm trong chunk).
  const boot = await readFile(path.join(out, 'assets', 'boot.js'), 'utf8');
  assert.ok(!boot.includes('identitytoolkit'), 'boot.js không kéo SDK Firebase');
  assert.match(boot, /import\("\.\/config\.js"\)/, 'config.js vẫn tải lúc chạy');
});
