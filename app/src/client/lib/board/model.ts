// Bảng mạch: cây nối tiếp / song song, bộ phân tích công thức, bộ giải và các thao tác thuần.
// Mọi thao tác trả về mô hình MỚI (không sửa tại chỗ) để hoàn tác và kiểm thử dễ hơn.

export type CirKind = 'R' | 'L' | 'K' | 'A' | 'V';
export const CIR_KIND: Record<CirKind, { label: string; short: string; letter: string; val: number }> = {
  R: { label: 'Điện trở', short: 'Điện trở', letter: 'R', val: 10 },
  L: { label: 'Bóng đèn', short: 'Đèn', letter: 'Đ', val: 6 },
  K: { label: 'Công tắc', short: 'Công tắc', letter: 'K', val: 0 },
  A: { label: 'Ampe kế', short: 'Ampe kế', letter: 'A', val: 0 },
  V: { label: 'Vôn kế', short: 'Vôn kế', letter: 'V', val: 0 },
};
export const CIR_KIND_ORDER: CirKind[] = ['R', 'L', 'K', 'A', 'V'];

export type GenKind = 'pin' | 'battery' | 'supply' | 'ac';
export const CIR_GEN: Record<GenKind, { name: string; note: string; u: number; r: number }> = {
  pin: { name: 'Pin', note: '1 cell 1,5 V', u: 1.5, r: 0.2 },
  battery: { name: 'Bộ pin', note: 'n cell nối tiếp', u: 1.5, r: 0.2 },
  supply: { name: 'Nguồn điều chỉnh', note: '0–24 V, vặn liên tục', u: 12, r: 0 },
  ac: { name: 'Nguồn xoay chiều', note: '12 V · 50 Hz', u: 12, r: 0 },
};

export interface CirLeaf {
  t: 'e';
  id: string;
  k: CirKind;
  name: string;
  v: number;
  closed: boolean;
  probe: boolean;
}
export interface CirGroup {
  t: 's' | 'p';
  id: string;
  kids: CirNode[];
}
export type CirNode = CirLeaf | CirGroup;
export interface CirGen {
  kind: GenKind;
  n: number;
  f: number;
}
export interface CirModel {
  U: number;
  r: number;
  gen: CirGen;
  root: CirNode;
}

let uidN = 0;
export const cirUid = (): string => 'q' + (++uidN).toString(36) + Math.random().toString(36).slice(2, 4);
export const cirLeaf = (k: CirKind, v?: number, name = ''): CirLeaf => ({
  t: 'e',
  id: cirUid(),
  k,
  name,
  v: v === undefined ? CIR_KIND[k].val : v,
  closed: true,
  probe: false,
});
export const cirSeries = (kids: CirNode[]): CirGroup => ({ t: 's', id: cirUid(), kids });
export const cirPar = (kids: CirNode[]): CirGroup => ({ t: 'p', id: cirUid(), kids });

export function cirDefaultRoot(): CirNode {
  return cirPar([cirSeries([cirLeaf('R', 6, 'R1'), cirLeaf('L', 6, 'Đ1')]), cirLeaf('R', 12, 'R2')]);
}

export const clone = <T>(x: T): T => JSON.parse(JSON.stringify(x)) as T;

/* ---------- duyệt cây ---------- */
export function cirWalk(
  n: CirNode,
  fn: (n: CirNode, parent: CirGroup | null, idx: number) => void,
  parent: CirGroup | null = null,
  idx = 0,
): void {
  fn(n, parent, idx);
  if (n.t !== 'e') n.kids.forEach((c, i) => cirWalk(c, fn, n, i));
}
export function cirLeaves(n: CirNode): CirLeaf[] {
  const out: CirLeaf[] = [];
  cirWalk(n, x => {
    if (x.t === 'e') out.push(x);
  });
  return out;
}
export interface Hit {
  node: CirNode;
  parent: CirGroup | null;
  index: number;
}
export function cirFindParent(root: CirNode, id: string): Hit | null {
  let hit: Hit | null = null;
  cirWalk(root, (n, p, i) => {
    if (n.id === id) hit = { node: n, parent: p, index: i };
  });
  return hit;
}
export function cirNextName(root: CirNode, k: CirKind, skipId?: string): string {
  let max = 0;
  cirLeaves(root).forEach(l => {
    if (l.k !== k || l.id === skipId) return;
    const m = String(l.name).match(/(\d+)$/);
    if (m) max = Math.max(max, Number(m[1]));
  });
  return CIR_KIND[k].letter + (max + 1);
}

/* ---------- 1 · bộ phân tích công thức: "R1 // R2 nt R3", "U=12 r=1" ---------- */
type Tok = { k: '(' | ')' | 'nt' | '//' | 'eof' } | { k: 'id'; v: string } | { k: 'num'; v: number };

function cirLex(s: string): Tok[] {
  const out: Tok[] = [];
  let i = 0;
  while (i < s.length) {
    const c = s[i];
    const c2 = s.slice(i, i + 2);
    if (/\s/.test(c)) {
      i++;
      continue;
    }
    if (c === '(' || c === ')') {
      out.push({ k: c });
      i++;
      continue;
    }
    if (c === '+') {
      out.push({ k: 'nt' });
      i++;
      continue;
    }
    if (c === '|' || c === '∥') {
      out.push({ k: '//' });
      i++;
      continue;
    }
    if (c2 === '//') {
      out.push({ k: '//' });
      i += 2;
      continue;
    }
    if (/[A-Za-zĐđ]/.test(c)) {
      let j = i;
      while (j < s.length && /[A-Za-zĐđ0-9_]/.test(s[j])) j++;
      const w = s.slice(i, j);
      const lw = w.toLowerCase();
      if (lw === 'nt' || lw === 'noitiep' || lw === 'seri' || lw === 'ser') out.push({ k: 'nt' });
      else if (lw === 'ss' || lw === 'song' || lw === 'par') out.push({ k: '//' });
      else out.push({ k: 'id', v: w });
      i = j;
      continue;
    }
    if (/[0-9]/.test(c)) {
      let j = i;
      while (j < s.length && /[0-9.,]/.test(s[j])) j++;
      const num = parseFloat(s.slice(i, j).replace(',', '.'));
      if (!isFinite(num)) throw new Error('Số không hợp lệ: ' + s.slice(i, j));
      out.push({ k: 'num', v: num });
      i = j;
      continue;
    }
    if (c === 'Ω' || c === '=' || c === ':' || c === '·') {
      i++;
      continue;
    }
    throw new Error('Ký tự lạ: “' + c + '”');
  }
  return out;
}

function cirKindOf(name: string): CirKind {
  const c = name[0];
  if (c === 'Đ' || c === 'đ' || c === 'D' || c === 'd') return 'L';
  if (c === 'A' || c === 'a') return 'A';
  if (c === 'V' || c === 'v') return 'V';
  if (c === 'K' || c === 'k' || c === 'S' || c === 's') return 'K';
  return 'R';
}
function cirPrettyName(name: string, k: CirKind): string {
  const rest = name.replace(/^[^0-9]+/, '');
  return CIR_KIND[k].letter + (rest || '');
}

export function cirParseFormula(src: string): { root: CirNode; U: number; r: number } {
  let s = String(src || '');
  s = s
    .replace(/mắc\s*nối\s*tiếp/gi, ' nt ')
    .replace(/mắc\s*song\s*song/gi, ' // ')
    .replace(/nối\s*tiếp/gi, ' nt ')
    .replace(/song\s*song/gi, ' // ');

  const vals: Record<string, number> = {};
  s = s.replace(/([A-Za-zĐđ][A-Za-zĐđ0-9]*)\s*=\s*(\d+(?:[.,]\d+)?)\s*(?:Ω|ohm|V|A|W)?/g, (_m, name: string, num: string) => {
    const v = parseFloat(num.replace(',', '.'));
    vals[name] = v;
    vals[name.toLowerCase()] = v;
    return ' ';
  });

  const toks = cirLex(s);
  if (!toks.length) throw new Error('Chưa có gì để vẽ');
  let i = 0;
  const peek = (): Tok => toks[i] || { k: 'eof' };

  const leafFrom = (name: string, forced?: number): CirLeaf => {
    const k = cirKindOf(name);
    const nm = cirPrettyName(name, k);
    const key = name in vals ? name : name.toLowerCase() in vals ? name.toLowerCase() : null;
    const v = forced !== undefined ? forced : key ? vals[key] : undefined;
    return cirLeaf(k, v, nm);
  };

  function parseAtom(): CirNode {
    const t = peek();
    if (t.k === '(') {
      i++;
      const e = parseExpr();
      if (peek().k !== ')') throw new Error('Thiếu dấu “)”');
      i++;
      return e;
    }
    if (t.k === 'id') {
      i++;
      let forced: number | undefined;
      const nx = peek();
      if (nx.k === 'num') {
        forced = nx.v;
        i++;
      }
      return leafFrom(t.v, forced);
    }
    if (t.k === 'num') {
      i++;
      return leafFrom('R', t.v);
    }
    if (t.k === 'eof') throw new Error('Công thức bị cụt — thiếu linh kiện');
    throw new Error('Chỗ này cần tên linh kiện (R1, Đ1, A1…) hoặc dấu “(”');
  }
  function parseTerm(): CirNode {
    let left = parseAtom();
    while (peek().k === '//') {
      i++;
      left = cirPar([left, parseAtom()]);
    }
    return left;
  }
  function parseExpr(): CirNode {
    let left = parseTerm();
    while (peek().k === 'nt') {
      i++;
      left = cirSeries([left, parseTerm()]);
    }
    return left;
  }

  const root = parseExpr();
  if (peek().k !== 'eof') throw new Error('Thừa ký tự ở cuối công thức');

  const flat = (n: CirNode): CirNode => {
    if (n.t === 'e') return n;
    n.kids = n.kids.map(flat);
    const merged: CirNode[] = [];
    n.kids.forEach(c => {
      if (c.t === n.t) merged.push(...(c as CirGroup).kids);
      else merged.push(c);
    });
    n.kids = merged;
    return n.kids.length === 1 ? n.kids[0] : n;
  };
  const clean = flat(root);

  const U = vals.U !== undefined ? vals.U : vals.u !== undefined ? vals.u : 12;
  const r = vals.r !== undefined ? vals.r : 0;
  return { root: clean, U: Math.max(0, U), r: Math.max(0, r) };
}

/** Công thức đầy đủ (dùng cho dòng “Máy hiểu”). */
export function cirFull(n: CirNode): string {
  if (n.t === 'e') return n.name;
  return '(' + n.kids.map(cirFull).join(n.t === 'p' ? ' // ' : ' nt ') + ')';
}
/** Công thức rút gọn: chỉ bọc ngoặc khi nhóm khác phép với cha. */
export function cirStr(n: CirNode, parentT?: 's' | 'p'): string {
  if (n.t === 'e') return n.name;
  const s = n.kids.map(k => cirStr(k, n.t)).join(n.t === 'p' ? ' // ' : ' nt ');
  return parentT && parentT !== n.t ? '(' + s + ')' : s;
}

/* ---------- 2a · kích thước vẽ (đơn vị hình) ---------- */
const CIR_LEAF_W = 96;
export function cirMeasure(n: CirNode): { w: number; h: number } {
  if (n.t === 'e') return { w: CIR_LEAF_W, h: n.probe ? 92 : 46 };
  const ms = n.kids.map(cirMeasure);
  if (n.t === 's') {
    return {
      w: ms.reduce((a, m) => a + m.w, 0) + Math.max(0, ms.length - 1) * 26,
      h: Math.max(46, ...ms.map(m => m.h)),
    };
  }
  return {
    w: Math.max(70, ...ms.map(m => m.w)) + 60,
    h: ms.reduce((a, m) => a + m.h, 0) + Math.max(0, ms.length - 1) * 24,
  };
}

/* ---------- 2 · vật lí ---------- */
/** Điện trở tương đương của một nút. Ω; Infinity là hở mạch. */
export function cirR(n: CirNode): number {
  if (n.t === 'e') {
    if (n.k === 'K') return n.closed ? 0 : Infinity;
    if (n.k === 'A') return 0;
    if (n.k === 'V') return Infinity;
    return Math.max(0, +n.v || 0);
  }
  if (n.t === 's') {
    let sum = 0;
    for (const c of n.kids) {
      const r = cirR(c);
      if (r === Infinity) return Infinity;
      sum += r;
    }
    return sum;
  }
  let inv = 0;
  let anyFinite = false;
  for (const c of n.kids) {
    const r = cirR(c);
    if (r === Infinity) continue;
    anyFinite = true;
    if (r <= 1e-12) return 0;
    inv += 1 / r;
  }
  if (!anyFinite) return Infinity;
  return inv > 0 ? 1 / inv : Infinity;
}

export interface CirRow {
  id: string;
  name: string;
  k: CirKind;
  R: number;
  U: number;
  I: number;
  P: number;
}
export interface CirSol {
  Req: number;
  Rt: number;
  I: number;
  Uext: number;
  r: number;
  open: boolean;
  shorted: boolean;
  byId: Record<string, CirRow>;
  rows: CirRow[];
  P: number;
}

export function cirSolve(root: CirNode, U: number, rInside: number): CirSol {
  const Req = cirR(root);
  const r = Math.max(0, +rInside || 0);
  const open = Req === Infinity;
  const shorted = !open && Req === 0 && r === 0;
  const Rt = open ? Infinity : Req + r;
  const I = open ? 0 : Rt > 0 ? U / Rt : 0;
  const Uext = open ? 0 : I * Req;
  const byId: Record<string, CirRow> = {};
  const rows: CirRow[] = [];

  const walk = (n: CirNode, u: number, i: number): void => {
    if (n.t === 'e') {
      const R = cirR(n);
      const row: CirRow = { id: n.id, name: n.name, k: n.k, R, U: u, I: i, P: u * i };
      byId[n.id] = row;
      rows.push(row);
      return;
    }
    if (n.t === 's') {
      n.kids.forEach(c => {
        const R = cirR(c);
        let Uc = i * (R === Infinity ? 0 : R);
        if (i === 0 && R === Infinity) Uc = u;
        walk(c, Uc, i);
      });
      return;
    }
    n.kids.forEach(c => {
      const R = cirR(c);
      const Ic = R === Infinity || R <= 0 ? 0 : u / R;
      walk(c, u, Ic);
    });
  };
  walk(root, Uext, I);
  return { Req, Rt, I, Uext, r, open, shorted, byId, rows, P: Uext * I };
}

/* ---------- 3 · kiểm tra dữ liệu lưu (localStorage có thể hỏng) ---------- */
function cirValidNode(n: unknown, depth: number): n is CirNode {
  if (!n || typeof n !== 'object') return false;
  if (depth > 24) return false;
  const o = n as Record<string, unknown>;
  if (o.t === 'e') return typeof o.k === 'string' && o.k in CIR_KIND;
  if (o.t !== 's' && o.t !== 'p') return false;
  if (!Array.isArray(o.kids) || !o.kids.length) return false;
  return o.kids.every(k => cirValidNode(k, depth + 1));
}

export function parseBoard(raw: unknown): CirModel {
  const o = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const num = (v: unknown, d: number) => (typeof v === 'number' && Number.isFinite(v) ? Math.max(0, v) : d);
  const g = (o.gen && typeof o.gen === 'object' ? o.gen : {}) as Record<string, unknown>;
  const kind: GenKind = (Object.keys(CIR_GEN) as GenKind[]).includes(g.kind as GenKind) ? (g.kind as GenKind) : 'battery';
  const gen: CirGen = {
    kind,
    n: typeof g.n === 'number' && g.n >= 1 && g.n <= 6 ? Math.round(g.n) : 2,
    f: typeof g.f === 'number' && g.f >= 1 && g.f <= 100 ? Math.round(g.f) : 50,
  };
  const root = cirValidNode(o.root, 0) ? (o.root as CirNode) : cirDefaultRoot();
  return { U: num(o.U, 12), r: num(o.r, 0), gen, root };
}

/* ---------- 4 · thao tác (thuần) ---------- */
export type Target =
  | { mode: 'new' }
  | { mode: 'trash' }
  | { mode: 'out' }
  | { mode: 'rung'; chainId: string; index: number }
  | { mode: 'item'; chainId: string; index: number; itemId: string };

export interface OpResult {
  model: CirModel;
  sel: string | null;
  msg: string;
}

/** Nhóm nối tiếp/song song để chèn vào; nhánh chỉ có một linh kiện thì tự bọc thành chuỗi. */
export function cirNodeById(root: CirNode, id: string): CirNode | null {
  if (root.id === id) return root;
  if (root.t === 'e') return null;
  for (const k of root.kids) {
    const hit = cirNodeById(k, id);
    if (hit) return hit;
  }
  return null;
}

function chainFor(root: CirNode, chainId: string | undefined): { root: CirNode; chain: CirGroup | null } {
  const c = chainId ? cirNodeById(root, chainId) : null;
  if (!c) {
    const pick = root.t === 'e' ? null : root.t === 's' ? root : root.kids[0];
    return { root, chain: pick && pick.t !== 'e' ? pick : null };
  }
  if (c.t !== 'e') return { root, chain: c };
  const hit = cirFindParent(root, c.id);
  const wrap = cirSeries([c]);
  if (hit && hit.parent) {
    hit.parent.kids[hit.index] = wrap;
    return { root, chain: wrap };
  }
  return { root: wrap, chain: wrap };
}

export function insertNew(m: CirModel, kind: CirKind, t: Target): OpResult {
  let root = clone(m.root);
  const leaf = cirLeaf(kind, CIR_KIND[kind].val, cirNextName(root, kind));
  const done = (r: CirNode, sel: string | null, msg: string): OpResult => ({ model: { ...m, root: r }, sel, msg });

  if (kind === 'V' && t.mode === 'item') {
    const hit = cirFindParent(root, t.itemId);
    if (hit && hit.node.t === 'e') {
      hit.node.probe = !hit.node.probe;
      return done(root, hit.node.id, hit.node.probe ? 'Đã mắc vôn kế song song với ' + hit.node.name : 'Đã gỡ vôn kế khỏi ' + hit.node.name);
    }
  }
  if (t.mode === 'new') {
    if (root.t === 'p') root.kids.push(leaf);
    else root = cirPar([root, leaf]);
    return done(root, leaf.id, 'Đã thêm nhánh song song mới');
  }
  const place = t.mode === 'item' || t.mode === 'rung' ? t : null;
  const found = chainFor(root, place ? place.chainId : undefined);
  root = found.root;
  const chain = found.chain;
  const msgV = kind === 'V' ? 'Vôn kế mắc nối tiếp sẽ chặn dòng — thả lên một linh kiện để đo song song' : '';
  if (!chain || !place) return done(root, null, msgV || 'Không chèn được ở đây');
  const idx = Math.max(0, Math.min(chain.kids.length, place.index > 1e6 ? chain.kids.length : place.index));
  chain.kids.splice(idx, 0, leaf);
  return done(root, leaf.id, msgV || 'Đã chèn ' + leaf.name);
}

export function moveLeaf(m: CirModel, leafId: string, t: Target): OpResult {
  const root = clone(m.root);
  const hit = cirFindParent(root, leafId);
  const none = (msg = ''): OpResult => ({ model: m, sel: leafId, msg });
  if (!hit || !hit.parent) return none();
  const node = hit.node;
  const from = hit.parent;
  const fromIdx = hit.index;

  if (t.mode === 'new') {
    if (from === root && root.t === 'p' && root.kids.length === 1) return none();
    from.kids.splice(fromIdx, 1);
    if (!from.kids.length) from.kids.push(cirLeaf('R', 10, cirNextName(root, 'R')));
    let next: CirNode = root;
    if (root.t === 'p') root.kids.push(node);
    else next = cirPar([root, node]);
    return { model: { ...m, root: next }, sel: node.id, msg: '' };
  }
  const place = t.mode === 'item' || t.mode === 'rung' ? t : null;
  const found = chainFor(root, place ? place.chainId : undefined);
  const chain = found.chain;
  if (!chain || !place) return none();
  let idx = place.index > 1e6 ? chain.kids.length : place.index;
  if (chain === from && idx > fromIdx) idx--;
  from.kids.splice(fromIdx, 1);
  if (!from.kids.length) {
    if (from === found.root) from.kids.push(cirLeaf('R', 10, 'R1'));
    else from.kids.push(cirLeaf('R', 10, cirNextName(found.root, 'R')));
  }
  idx = Math.max(0, Math.min(chain.kids.length, idx));
  chain.kids.splice(idx, 0, node);
  return { model: { ...m, root: found.root }, sel: node.id, msg: '' };
}

export function deleteNode(m: CirModel, id: string): OpResult {
  const root = clone(m.root);
  const hit = cirFindParent(root, id);
  if (!hit || !hit.parent) return { model: m, sel: id, msg: 'Không xoá được phần tử gốc' };
  hit.parent.kids.splice(hit.index, 1);
  if (!hit.parent.kids.length) {
    hit.parent.kids.push(cirLeaf('R', 10, hit.parent === root ? 'R1' : cirNextName(root, 'R')));
  }
  return { model: { ...m, root }, sel: null, msg: 'Đã xoá linh kiện' };
}

export function moveSibling(m: CirModel, id: string, dir: -1 | 1): OpResult {
  const root = clone(m.root);
  const hit = cirFindParent(root, id);
  if (!hit || !hit.parent) return { model: m, sel: id, msg: '' };
  const k = hit.index + dir;
  if (k < 0 || k >= hit.parent.kids.length) return { model: m, sel: id, msg: 'Đã ở đầu/cuối nhánh' };
  const arr = hit.parent.kids;
  [arr[hit.index], arr[k]] = [arr[k], arr[hit.index]];
  return { model: { ...m, root }, sel: id, msg: '' };
}

/** Đổi loại linh kiện: đặt lại giá trị mặc định và đánh tên mới. */
export function setKind(m: CirModel, id: string, k: CirKind): OpResult {
  const root = clone(m.root);
  const hit = cirFindParent(root, id);
  if (!hit || hit.node.t !== 'e' || hit.node.k === k) return { model: m, sel: id, msg: '' };
  const n = hit.node;
  n.k = k;
  n.v = CIR_KIND[k].val;
  n.name = cirNextName(root, k, n.id);
  n.probe = false;
  return { model: { ...m, root }, sel: id, msg: '' };
}

export function setLeafValue(m: CirModel, id: string, v: number): CirModel {
  const root = clone(m.root);
  const hit = cirFindParent(root, id);
  if (hit && hit.node.t === 'e') hit.node.v = Math.max(0, Number.isFinite(v) ? v : 0);
  return { ...m, root };
}

export function toggleSwitch(m: CirModel, id: string): CirModel {
  const root = clone(m.root);
  const hit = cirFindParent(root, id);
  if (hit && hit.node.t === 'e') hit.node.closed = !hit.node.closed;
  return { ...m, root };
}

/** Tự căn lại: gộp nhóm cùng phép, bỏ nhóm rỗng, bọc nhánh một phần tử; đánh lại tên R1, R2… */
export function tidy(m: CirModel): CirModel {
  const clean = (n: CirNode): CirNode => {
    if (n.t === 'e') return n;
    n.kids = n.kids.map(clean);
    const merged: CirNode[] = [];
    n.kids.forEach(k => {
      if (k.t === n.t && k.kids.length) merged.push(...k.kids);
      else merged.push(k);
    });
    n.kids = merged;
    let cur: CirNode = n;
    while (cur.t !== 'e' && cur.kids.length === 1) cur = cur.kids[0];
    return cur;
  };
  let root = clean(clone(m.root));
  if (root.t !== 'e' && !root.kids.length) root = cirLeaf('R', 10, 'R1');
  const counters: Partial<Record<CirKind, number>> = {};
  cirWalk(root, n => {
    if (n.t !== 'e') return;
    counters[n.k] = (counters[n.k] || 0) + 1;
    n.name = CIR_KIND[n.k].letter + counters[n.k];
  });
  return { ...m, root };
}

export const defaultBoard = (): CirModel => ({ U: 12, r: 0, gen: { kind: 'battery', n: 2, f: 50 }, root: cirDefaultRoot() });
