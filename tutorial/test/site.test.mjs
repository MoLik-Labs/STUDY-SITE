// Kiểm tra SAU KHI DỰNG web hướng dẫn: chạy `astro build` vào thư mục tạm rồi kiểm từng trang.
// Bắt: liên kết gãy, thiếu tiền tố /STUDY-SITE/, neo #mục không tồn tại, thiếu palette, thiếu tìm kiếm.
import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, readdirSync, statSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const BASE = '/STUDY-SITE/';
const ASTRO = path.join(ROOT, 'node_modules', 'astro', 'bin', 'astro.mjs');
let out = null;
let buildError = null;

before(() => {
  out = mkdtempSync(path.join(os.tmpdir(), 'sf-docs-'));
  try {
    execFileSync(process.execPath, [ASTRO, 'build', '--root', path.join(ROOT, 'tutorial'), '--outDir', out], {
      cwd: ROOT, stdio: 'pipe', timeout: 240000, encoding: 'utf8',
    });
  } catch (e) {
    buildError = `astro build lỗi (mã ${e.status}):\n${(e.stdout || '') + (e.stderr || '')}`.split('\n').slice(-40).join('\n');
  }
});

function walk(dir, rel = '') {
  const res = [];
  for (const name of readdirSync(path.join(dir, rel))) {
    const r = path.join(rel, name);
    if (statSync(path.join(dir, r)).isDirectory()) res.push(...walk(dir, r));
    else res.push(r);
  }
  return res;
}
const pages = () => walk(out).filter(f => f.endsWith('.html'));
const html = f => readFileSync(path.join(out, f), 'utf8');
const idsOf = s => new Set([...s.matchAll(/\sid="([^"]+)"/g)].map(m => m[1]));

// Chuyển href nội bộ thành tệp trên đĩa (có tiền tố base).
function targetFile(href) {
  let p = href.slice(BASE.length).replace(/[?#].*$/, '');
  if (p === '' || p.endsWith('/')) return path.join(out, p, 'index.html');
  const direct = path.join(out, p);
  if (existsSync(direct) && statSync(direct).isFile()) return direct;
  return path.join(out, p, 'index.html');
}

test('dựng thành công bằng astro build (không lỗi)', () => {
  assert.equal(buildError, null, buildError ?? '');
});

test('trang 404 là nội dung tiếng Việt (không phải trang mặc định "404"), có lối về trang chính', () => {
  assert.ok(!buildError, buildError);
  const s = html('404.html');
  const title = (s.match(/<title>([^<]*)<\/title>/) || [])[1] || '';
  assert.match(title, /Không tìm thấy trang/);
  assert.match(s, /<h1[^>]*>Không tìm thấy trang<\/h1>/);
  assert.ok(/href="\/STUDY-SITE\/"/.test(s) || /href="\.\.\/"/.test(s) || /href="\/STUDY-SITE\/guide\//.test(s), 'trang 404 thiếu liên kết quay lại');
});

test('có đủ trang: tổng quan, 12 chương, trang 404; có sitemap và tìm kiếm Pagefind', () => {
  assert.ok(!buildError, buildError);
  const list = pages();
  assert.ok(list.includes('index.html'));
  assert.ok(list.includes('404.html'));
  const chapters = list.filter(f => /^guide\/\d{2}-[^/]+\/index\.html$/.test(f));
  assert.equal(chapters.length, 12, 'số chương');
  assert.ok(walk(out).includes('sitemap-index.xml'), 'thiếu sitemap-index.xml');
  assert.ok(walk(out).some(f => f.startsWith('pagefind' + path.sep) && f.endsWith('pagefind.js')), 'thiếu chỉ mục Pagefind');
});

test('mỗi trang: lang="vi", đúng một h1, có canonical, có script chọn bảng màu trước khi vẽ', () => {
  assert.ok(!buildError, buildError);
  for (const f of pages()) {
    const s = html(f);
    assert.match(s, /<html[^>]*\slang="vi"/, `${f}: thiếu lang="vi"`);
    assert.equal((s.match(/<h1[\s>]/g) || []).length, 1, `${f}: phải có đúng một h1`);
    assert.match(s, /rel="canonical"/, `${f}: thiếu canonical`);
    assert.ok(s.includes('sf.theme.v1'), `${f}: thiếu script bảng màu`);
  }
});

test('mọi liên kết nội bộ có tiền tố /STUDY-SITE/ và trỏ tới tệp có thật', () => {
  assert.ok(!buildError, buildError);
  const broken = [];
  for (const f of pages()) {
    for (const m of html(f).matchAll(/\shref="(\/[^"]*)"/g)) {
      const href = m[1];
      if (href.startsWith('//')) continue;
      if (!href.startsWith(BASE)) { broken.push(`${f} → ${href} (thiếu ${BASE})`); continue; }
      if (!existsSync(targetFile(href))) broken.push(`${f} → ${href} (không có tệp)`);
    }
    for (const m of html(f).matchAll(/\shref="((?!https?:|mailto:|#)[^"/][^"]*)"/g)) {
      // liên kết tương đối (ví dụ ./guide/...): kiểm trên đĩa theo thư mục của trang
      const dir = path.dirname(path.join('/', f));
      const abs = path.posix.normalize(path.posix.join(dir, m[1].replace(/[?#].*$/, '')));
      const rel = abs.endsWith('/') ? abs + 'index.html' : abs;
      const candidates = [path.join(out, rel), path.join(out, rel, 'index.html')];
      if (!candidates.some(c => existsSync(c) && statSync(c).isFile())) broken.push(`${f} → ${m[1]} (tương đối, không có tệp)`);
    }
  }
  assert.deepEqual(broken, []);
});

test('mọi neo #mục trong liên kết nội bộ có id tương ứng trên trang đích', () => {
  assert.ok(!buildError, buildError);
  const missing = [];
  for (const f of pages()) {
    for (const m of html(f).matchAll(/\shref="(\/STUDY-SITE\/[^"#]*)#([^"]+)"/g)) {
      const file = targetFile(m[1]);
      if (!existsSync(file)) continue;
      if (!idsOf(readFileSync(file, 'utf8')).has(m[2])) missing.push(`${f} → ${m[1]}#${m[2]}`);
    }
  }
  assert.deepEqual(missing, []);
});

test('neo cùng trang (#mục, ví dụ mục lục bên phải) trỏ tới id có thật trên chính trang đó', () => {
  assert.ok(!buildError, buildError);
  const missing = [];
  let checked = 0;
  for (const f of pages()) {
    const s = html(f);
    const ids = idsOf(s);
    for (const m of s.matchAll(/\shref="#([^"]+)"/g)) {
      checked++;
      if (!ids.has(m[1])) missing.push(`${f} → #${m[1]}`);
    }
  }
  assert.ok(checked > 0, 'không tìm thấy neo cùng trang nào để kiểm (regex sai?)');
  assert.deepEqual(missing, []);
});

test('bảng màu: bộ CSS đã dựng có đủ 5 bảng (latte, mocha, forest, nord, gruvbox)', () => {
  assert.ok(!buildError, buildError);
  const css = walk(out).filter(f => f.endsWith('.css')).map(f => readFileSync(path.join(out, f), 'utf8')).join('\n');
  for (const id of ['latte', 'mocha', 'forest', 'nord', 'gruvbox']) {
    assert.ok(css.includes(`[data-palette=${id}]`) || css.includes(`[data-palette='${id}']`) || css.includes(`[data-palette="${id}"]`), `thiếu bảng ${id} trong CSS đã dựng`);
  }
});

test('khối cảnh báo được dựng thành aside của Starlight (có nhãn tiếng Việt)', () => {
  assert.ok(!buildError, buildError);
  const page = html('guide/01-chuan-bi/index.html');
  assert.match(page, /class="starlight-aside/, 'không thấy khối cảnh báo');
  assert.match(page, /Mẹo/, 'thiếu nhãn Mẹo');
});
