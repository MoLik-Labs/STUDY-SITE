// Trình dựng mạch: nhóm nối tiếp/song song lồng nhau đến độ sâu tuỳ ý (port từ builder.js).

export type BType = 'R' | 'series' | 'parallel';
export interface BNode {
  id: string;
  type: BType;
  v?: number;
  children?: BNode[];
}
export interface BuildModel {
  root: BNode;
  U: number;
  r: number;
}

let uidN = 0;
export const bUid = (): string => 'n' + ++uidN + '_' + Math.random().toString(36).slice(2, 7);
export const bR = (v: number): BNode => ({ id: bUid(), type: 'R', v });
export const bGroup = (type: 'series' | 'parallel', children: BNode[]): BNode => ({ id: bUid(), type, children });

export const defaultBuild = (): BuildModel => ({
  root: bGroup('series', [bR(6), bR(12), bGroup('parallel', [bR(8), bR(24)])]),
  U: 12,
  r: 0,
});

const SUB = '₀₁₂₃₄₅₆₇₈₉';
export const subscript = (k: number): string => String(k).replace(/\d/g, d => SUB[+d]);

/** Điện trở tương đương của một nút (Ω). */
export function reqOf(n: BNode): number {
  if (n.type === 'R') return Math.max(0, +(n.v ?? 0) || 0);
  const kids = n.children ?? [];
  if (n.type === 'series') return kids.reduce((a, c) => a + reqOf(c), 0);
  const s = kids.reduce((a, c) => a + 1 / Math.max(reqOf(c), 1e-9), 0);
  return s > 0 ? 1 / s : 0;
}

export interface BuildRow {
  id: string;
  n: string;
  R: number;
  U: number;
  I: number;
  P: number;
  depth: number;
}
export interface BuildSolve {
  Req: number;
  I: number;
  U: number;
  r: number;
  Rtot: number;
  rows: BuildRow[];
  Uext: number;
  P: number;
  Pload: number;
}

export function buildSolve(cfg: BuildModel): BuildSolve {
  const Req = reqOf(cfg.root);
  const U = Math.max(0, +cfg.U || 0);
  const r = Math.max(0, +cfg.r || 0);
  const Rtot = Req + r;
  const I = Rtot > 0 ? U / Rtot : 0;
  const rows: BuildRow[] = [];
  let k = 0;
  const walk = (n: BNode, u: number, i: number, depth: number): void => {
    if (n.type === 'R') {
      k++;
      rows.push({ id: n.id, n: 'R' + subscript(k), R: +(n.v ?? 0) || 0, U: u, I: i, P: u * i, depth });
      return;
    }
    const kids = n.children ?? [];
    if (n.type === 'series') kids.forEach(c => walk(c, i * reqOf(c), i, depth + 1));
    else kids.forEach(c => walk(c, u, reqOf(c) > 0 ? u / reqOf(c) : 0, depth + 1));
  };
  walk(cfg.root, I * Req, I, 0);
  return { Req, I, U, r, Rtot, rows, Uext: I * Req, P: U * I, Pload: I * I * Req };
}

export function findNode(root: BNode, id: string): { node: BNode; parent: BNode | null; index: number } | null {
  if (root.id === id) return { node: root, parent: null, index: -1 };
  for (let i = 0; i < (root.children ?? []).length; i++) {
    const c = root.children![i];
    if (c.id === id) return { node: c, parent: root, index: i };
    const hit = findNode(c, id);
    if (hit) return hit;
  }
  return null;
}

/** Dữ liệu lưu có thể hỏng: cây không hợp lệ thì thay bằng mẫu mặc định. */
function valid(n: unknown, depth: number): n is BNode {
  if (!n || typeof n !== 'object' || depth > 24) return false;
  const o = n as Record<string, unknown>;
  if (typeof o.id !== 'string') return false;
  if (o.type === 'R') return typeof o.v === 'number' && Number.isFinite(o.v);
  if (o.type !== 'series' && o.type !== 'parallel') return false;
  return Array.isArray(o.children) && o.children.length > 0 && o.children.every(c => valid(c, depth + 1));
}

export function parseBuild(raw: unknown): BuildModel {
  const o = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const d = defaultBuild();
  const U = typeof o.U === 'number' && Number.isFinite(o.U) ? Math.max(0, o.U) : d.U;
  const r = typeof o.r === 'number' && Number.isFinite(o.r) ? Math.max(0, o.r) : d.r;
  const root = valid(o.root, 0) ? (o.root as BNode) : d.root;
  return { root, U, r };
}

/** Các phép thao tác (trả về cây mới). */
export function mapNode(root: BNode, id: string, fn: (n: BNode) => BNode | null): BNode {
  if (root.id === id) return fn(root) ?? root;
  if (!root.children) return root;
  const kids: BNode[] = [];
  for (const c of root.children) {
    const next = c.id === id ? fn(c) : mapNode(c, id, fn);
    if (next) kids.push(next);
  }
  return { ...root, children: kids };
}

export function moveSibling(root: BNode, id: string, dir: -1 | 1): BNode {
  const hit = findNode(root, id);
  if (!hit || !hit.parent) return root;
  return mapNode(root, hit.parent.id, p => {
    const kids = [...(p.children ?? [])];
    const k = hit.index + dir;
    if (k < 0 || k >= kids.length) return p;
    [kids[hit.index], kids[k]] = [kids[k], kids[hit.index]];
    return { ...p, children: kids };
  });
}

export function removeNode(root: BNode, id: string): BNode {
  const hit = findNode(root, id);
  if (!hit || !hit.parent) return root;
  return mapNode(root, hit.parent.id, p => {
    const kids = (p.children ?? []).filter(c => c.id !== id);
    if (!kids.length) kids.push(bR(10));
    return { ...p, children: kids };
  });
}

export function addChild(root: BNode, parentId: string, child: BNode): BNode {
  return mapNode(root, parentId, p => (p.type === 'R' ? p : { ...p, children: [...(p.children ?? []), child] }));
}

export function setValue(root: BNode, id: string, v: number): BNode {
  return mapNode(root, id, n => (n.type === 'R' ? { ...n, v: Math.max(0, Number.isFinite(v) ? v : 0) } : n));
}

export const sampleBuilds: Record<'bridge' | 'mixed' | 'balanced', BuildModel> = {
  bridge: {
    root: bGroup('series', [bR(6), bGroup('parallel', [bR(12), bR(12)])]),
    U: 12,
    r: 0,
  },
  mixed: {
    root: bGroup('parallel', [bR(6), bGroup('series', [bR(4), bR(8)]), bR(12)]),
    U: 24,
    r: 1,
  },
  balanced: {
    root: bGroup('series', [
      bR(10),
      bGroup('parallel', [bGroup('series', [bR(20), bR(30)]), bGroup('series', [bR(30), bR(20)])]),
    ]),
    U: 12,
    r: 0,
  },
};
