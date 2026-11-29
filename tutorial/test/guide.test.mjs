// Kiểm tra NGUỒN nội dung web hướng dẫn (tutorial/src/content/docs), không cần dựng trang.
// Quy tắc lấy cảm hứng từ bộ kiểm tra nội dung của Nimbus (nimbus/single-h1, heading-hierarchy,
// code-block-lang, bare-url, internal-link, frontmatter-shape), viết lại cho Starlight.
// Kiểm tra dựng trang và liên kết sau khi build: tutorial/test/site.test.mjs.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const DOCS = path.join(ROOT, 'tutorial', 'src', 'content', 'docs');
const GUIDE = path.join(DOCS, 'guide');
const chapters = readdirSync(GUIDE).filter(f => /^\d{2}-.+\.md$/.test(f)).sort();
const read = f => readFileSync(path.join(GUIDE, f), 'utf8');
const CONTAINERS = ['tip', 'note', 'caution', 'danger'];

// Dòng nằm ngoài khối mã (```/~~~).
function outsideFences(text) {
  let fence = false;
  return text.split('\n').map((line, i) => {
    if (/^(```|~~~)/.test(line)) { fence = !fence; return null; }
    return fence ? null : { line, n: i + 1 };
  }).filter(Boolean);
}

test('đánh số chương liên tục từ 00 và đủ 12 chương', () => {
  assert.deepEqual(chapters.map(f => Number(f.slice(0, 2))), chapters.map((_, i) => i));
  assert.equal(chapters.length, 12);
});

test('frontmatter: có title không rỗng, không có tiêu đề # trong nội dung (Starlight tự hiện tiêu đề)', () => {
  for (const f of chapters) {
    const m = read(f).match(/^---\n([\s\S]*?)\n---\n/);
    assert.ok(m, `${f}: thiếu frontmatter`);
    const title = m[1].match(/^title:\s*"?(.+?)"?$/m);
    assert.ok(title && title[1].trim(), `${f}: thiếu title`);
    const h1 = outsideFences(read(f).slice(m[0].length)).filter(x => /^# /.test(x.line));
    assert.deepEqual(h1.map(x => x.n), [], `${f}: còn tiêu đề # ở dòng ${h1.map(x => x.n).join(', ')}`);
    assert.match(read(f), /^## /m, `${f}: cần ít nhất một mục ##`);
  }
});

test('thứ tự tiêu đề không nhảy cấp (chỉ ## và ###, không ####)', () => {
  for (const f of chapters) {
    for (const { line, n } of outsideFences(read(f))) {
      const h = line.match(/^(#{2,})\s/);
      if (!h) continue;
      assert.ok(h[1].length <= 3, `${f}:${n}: tiêu đề cấp ${h[1].length} (chỉ dùng ## và ###)`);
    }
  }
});

test('mọi khối mã đều ghi ngôn ngữ (```bash, ```text, ...)', () => {
  for (const f of chapters) {
    let fence = false;
    read(f).split('\n').forEach((line, i) => {
      const m = line.match(/^(```|~~~)(.*)$/);
      if (!m) return;
      if (!fence) {
        assert.ok(m[2].trim().length > 0, `${f}:${i + 1}: khối mã thiếu ngôn ngữ (dùng \`\`\`text nếu không có)`);
      }
      fence = !fence;
    });
  }
});

test('khối cảnh báo dùng cú pháp Starlight (:::tip, :::note, :::caution, :::danger) và đóng cân bằng', () => {
  for (const f of [...chapters.map(c => path.join(GUIDE, c)), path.join(DOCS, 'index.md')]) {
    const name = path.relative(DOCS, f);
    const text = existsSync(f) ? readFileSync(f, 'utf8') : '';
    let depth = 0;
    for (const { line, n } of outsideFences(text)) {
      const open = line.match(/^:::(\S+?)(\[.*\])?$/);
      if (open && open[1] !== '') {
        assert.ok(CONTAINERS.includes(open[1]), `${name}:${n}: loại khối lạ "${open[1]}" (cú pháp không được Starlight hỗ trợ?)`);
        depth++;
      } else if (/^:::\s*$/.test(line)) {
        depth--;
        assert.ok(depth >= 0, `${name}:${n}: đóng khối thừa`);
      }
    }
    assert.equal(depth, 0, `${name}: khối chưa đóng`);
  }
});

test('liên kết giữa các chương trỏ tới chương có thật (không còn .md hay .html)', () => {
  for (const f of chapters) {
    for (const m of read(f).matchAll(/\]\(([^)\s]+)\)/g)) {
      const target = m[1];
      assert.doesNotMatch(target, /\.(md|html)(#|$)/, `${f}: liên kết còn đuôi tệp: ${target}`);
      const local = target.match(/^\.\.\/(\d{2}-[^/#]+)\/(#.*)?$/);
      if (local) {
        assert.ok(existsSync(path.join(GUIDE, local[1] + '.md')), `${f}: liên kết tới chương không có: ${local[1]}`);
      }
    }
  }
});

test('không có URL trần trong câu chữ (phải bọc trong [chữ](url) hoặc khối mã)', () => {
  for (const f of chapters) {
    for (const { line, n } of outsideFences(read(f))) {
      const stripped = line.replace(/\]\([^)]*\)/g, '](…)').replace(/`[^`]*`/g, '``').replace(/<https?:[^>]*>/g, '');
      assert.doesNotMatch(stripped, /https?:\/\//, `${f}:${n}: URL trần`);
    }
  }
});

test('trang chủ liệt kê đủ các chương bằng liên kết tương đối', () => {
  const idx = readFileSync(path.join(DOCS, 'index.md'), 'utf8');
  assert.match(idx, /^template: splash$/m);
  for (const f of chapters) assert.ok(idx.includes(`./guide/${f.slice(0, -3)}/`), `thiếu trong trang chủ: ${f}`);
});

test('bộ chọn bảng màu đồng bộ data-theme khi tải (không để Starlight dùng sai biến thể sáng/tối)', () => {
  const src = readFileSync(new URL('../src/components/ThemeSelect.astro', import.meta.url), 'utf8');
  assert.match(src, /const initial = readChoice\(\);\s*apply\(initial\);/);
});
