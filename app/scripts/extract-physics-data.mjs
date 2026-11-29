// Sinh app/src/data/physics.generated.json từ bundle dữ liệu Vật lí đã dựng.
//
// Nguồn: dist/physic/js/02-data.js (tạo bởi `npm run build` ở thư mục gốc, từ src/base.html
// và src/papers.js). Script đánh giá bundle đó trong vm, không thực thi phần khác của app.
// Sau đó áp đúng thứ tự lịch học như app.js (SCHEDULE) và KIỂM TRA số lượng. Nếu nguồn đổi
// mà số lượng lệch, script dừng lại thay vì xuất dữ liệu sai.

import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const HERE = dirname(fileURLToPath(import.meta.url));
const APP = resolve(HERE, '..');
const ROOT = resolve(APP, '..');
const SRC = resolve(ROOT, 'dist/physic/js/02-data.js');
const OUT = resolve(APP, 'src/data/physics.generated.json');

let code;
try {
  code = readFileSync(SRC, 'utf8');
} catch {
  console.error(`Thiếu ${SRC}. Chạy "npm run build" ở thư mục gốc repo trước.`);
  process.exit(1);
}

const ctx = { window: {}, console };
vm.createContext(ctx);
vm.runInContext(
  code + `
;globalThis.__out = {
  WHO, TOPICS, LIB, PLAN, EXT, MORE, PHASES, NOTES,
  PAPER_BANK, PAPER_KINDS
};`,
  ctx,
  { filename: 'physics-data.js' },
);
const d = ctx.__out;

// Thứ tự lịch học: đúng như SCHEDULE trong src/app.js.
const order = [d.PLAN[0], d.PLAN[1], d.PLAN[2], d.PLAN[3], d.EXT[0], d.EXT[1], d.PLAN[6], d.PLAN[4], d.PLAN[5], d.MORE[0], d.MORE[1], d.MORE[2], d.MORE[3]];
const phaseOf = i => (i <= 6 ? 'I' : i <= 8 ? 'II' : i <= 10 ? 'III' : 'IV');
const DAYS = order.map((day, i) => ({ ...day, n: i + 1, phase: phaseOf(i) }));

// Ghi lại các trường chỉ có trong app: giữ nguyên dữ liệu nguồn, không đổi nội dung.
const LIB = Object.entries(d.LIB).map(([id, v]) => ({ id, ...v }));

const problems = [];
const expect = (label, got, want) => { if (got !== want) problems.push(`${label}: ${got} (cần ${want})`); };
expect('chủ đề', d.TOPICS.length, 12);
expect('ngày học', DAYS.length, 13);
expect('ca học', DAYS.reduce((a, x) => a + x.sessions.length, 0), 52);
expect('giai đoạn', Object.keys(d.PHASES).length, 4);
expect('bài giảng', LIB.length, 236);
expect('đề thi', d.PAPER_BANK.length, 54);
for (const day of DAYS) {
  for (const s of day.sessions) {
    if (!s.title) problems.push(`ca ${day.n}.${s.n} thiếu tiêu đề`);
  }
}
const uniq = new Set(DAYS.flatMap(x => x.sessions.map(s => `${x.n}.${s.n}`)));
expect('mã ca duy nhất', uniq.size, 52);
if (problems.length) {
  console.error('Dữ liệu không đạt kiểm tra:\n  - ' + problems.join('\n  - '));
  process.exit(1);
}

// Giải mã thực thể HTML trong chuỗi văn bản thuần (không có thẻ). Chuỗi có thẻ (công thức,
// ghi chú chỉ số trên/dưới) giữ nguyên vì đó là HTML có chủ ý.
const ENTITIES = { '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&#39;': "'", '&nbsp;': ' ' };
const decodePlain = str => (/<[a-zA-Z/]/.test(str) ? str : str.replace(/&(amp|lt|gt|quot|nbsp);|&#39;/g, m => ENTITIES[m]));
const walk = v => {
  if (typeof v === 'string') return decodePlain(v);
  if (Array.isArray(v)) return v.map(walk);
  if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, walk(x)]));
  return v;
};

const out = walk({
  who: d.WHO,
  topics: d.TOPICS,
  phases: d.PHASES,
  days: DAYS,
  notes: d.NOTES,
  lectures: LIB,
  papers: d.PAPER_BANK,
  paperKinds: d.PAPER_KINDS,
});
mkdirSync(dirname(OUT), { recursive: true });
writeFileSync(OUT, JSON.stringify(out) + '\n');
console.log(`physics data: ${DAYS.length} ngày, 52 ca, ${LIB.length} bài giảng, ${d.PAPER_BANK.length} đề → ${OUT.replace(ROOT + '/', '')}`);
