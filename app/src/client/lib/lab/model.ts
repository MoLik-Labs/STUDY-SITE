// Phòng thí nghiệm ảo: trạng thái, bộ giải của bốn bàn, cảnh báo và sổ ghi chép (port từ lab.js).

export type LabTab = 'dc' | 'opt' | 'arch' | 'heat';
export type DcMode = 'A' | 'B' | 'C';

export interface LabRec {
  U: number;
  I: number;
  mode: DcMode;
}
export interface LabLogRow {
  st: string;
  at: number;
  cells: string[];
}
export interface LabState {
  st: LabTab;
  mode: DcMode;
  E: number;
  Rv: number;
  sw: boolean;
  rec: LabRec[];
  lensF: number;
  dObj: number;
  dScr: number;
  depth: number;
  liq: string;
  mat: string;
  log: LabLogRow[];
  m1: number;
  t1: number;
  m2: number;
  t2: number;
  mixed: boolean;
}

export const LAB_DEFAULT: LabState = {
  st: 'dc',
  mode: 'A',
  E: 6,
  Rv: 8,
  sw: true,
  rec: [],
  lensF: 12,
  dObj: 30,
  dScr: 20,
  depth: 0,
  liq: 'nuoc',
  mat: 'nhom',
  log: [],
  m1: 0.2,
  t1: 80,
  m2: 0.3,
  t2: 20,
  mixed: false,
};

export const LAB_TABS: [LabTab, string, string][] = [
  ['dc', 'Điện', 'Vôn–ampe · nối tiếp · song song'],
  ['opt', 'Quang', 'Thấu kính hội tụ'],
  ['arch', 'Cơ', 'Lực kế · Archimedes'],
  ['heat', 'Nhiệt', 'Nhiệt lượng kế'],
];

export const LAB_NAME: Record<string, string> = {
  dc: 'Bàn 1 · Điện',
  opt: 'Bàn 2 · Quang',
  arch: 'Bàn 3 · Cơ',
  heat: 'Bàn 4 · Nhiệt',
  sim: 'Băng thí nghiệm',
};
export const NUOC_D: Record<string, number> = { nuoc: 1000, dau: 800, ruou: 790, muoi: 1100 };
export const NUOC_N: Record<string, string> = { nuoc: 'nước', dau: 'dầu', ruou: 'rượu', muoi: 'nước muối' };
export const LAB_MAT: Record<string, [string, number]> = {
  nhom: ['nhôm', 2700],
  sat: ['sắt', 7800],
  dong: ['đồng', 8900],
  da: ['đá', 2500],
  go: ['gỗ', 700],
};

/** Số thập phân: làm tròn n chữ số, bỏ số 0 thừa, giữ nguyên số nguyên (7800 không thành 78). */
export function float(x: number, n = 2): string {
  const s = (+x).toFixed(n);
  if (s.indexOf('.') < 0) return s;
  const t = s.replace(/0+$/, '').replace(/\.$/, '');
  return t === '-0' ? '0' : t;
}

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
const num = (v: unknown, d: number, lo: number, hi: number): number =>
  typeof v === 'number' && Number.isFinite(v) ? clamp(v, lo, hi) : d;
const modeOf = (v: unknown): DcMode => (v === 'B' || v === 'C' ? v : 'A');

export function parseLab(raw: unknown): LabState {
  const o = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const st: LabTab = (['dc', 'opt', 'arch', 'heat'] as LabTab[]).includes(o.st as LabTab)
    ? (o.st as LabTab)
    : 'dc';
  const rec: LabRec[] = Array.isArray(o.rec)
    ? o.rec
        .filter((x): x is Record<string, unknown> => !!x && typeof x === 'object')
        .map(x => ({ U: num(x.U, 0, 0, 1e3), I: num(x.I, 0, 0, 1e3), mode: modeOf(x.mode) }))
        .filter(x => x.I > 0)
        .slice(-200)
    : [];
  const log: LabLogRow[] = Array.isArray(o.log)
    ? o.log
        .filter((x): x is Record<string, unknown> => !!x && typeof x === 'object' && typeof x.at === 'number')
        .map(x => ({
          st: typeof x.st === 'string' ? x.st.slice(0, 20) : 'dc',
          at: x.at as number,
          cells: Array.isArray(x.cells) ? x.cells.filter((c): c is string => typeof c === 'string').slice(0, 12) : [],
        }))
        .slice(-300)
    : [];
  return {
    st,
    mode: modeOf(o.mode),
    E: num(o.E, LAB_DEFAULT.E, 1.5, 12),
    Rv: num(o.Rv, LAB_DEFAULT.Rv, 0, 20),
    sw: o.sw !== false,
    rec,
    lensF: num(o.lensF, LAB_DEFAULT.lensF, 8, 24),
    dObj: num(o.dObj, LAB_DEFAULT.dObj, 8, 70),
    dScr: num(o.dScr, LAB_DEFAULT.dScr, 6, 90),
    depth: num(o.depth, 0, 0, 100),
    liq: typeof o.liq === 'string' && o.liq in NUOC_D ? o.liq : 'nuoc',
    mat: typeof o.mat === 'string' && o.mat in LAB_MAT ? o.mat : 'nhom',
    log,
    m1: num(o.m1, LAB_DEFAULT.m1, 0.05, 0.6),
    t1: num(o.t1, LAB_DEFAULT.t1, 5, 95),
    m2: num(o.m2, LAB_DEFAULT.m2, 0.05, 0.6),
    t2: num(o.t2, LAB_DEFAULT.t2, 5, 95),
    mixed: o.mixed === true,
  };
}

/* ---------- bàn 1 · điện ---------- */
export interface DcSol {
  I: number;
  U: number;
  U1: number;
  U2: number;
  I1: number;
  I2: number;
  Req: number;
}
export function dcSolve(L: LabState): DcSol {
  const E = L.E;
  const r = 0.4;
  const R1 = 6;
  const R2 = 12;
  const R = 10;
  if (L.mode === 'A') {
    const I = L.sw ? E / (R + L.Rv + r) : 0;
    return { I, U: I * R, U1: 0, U2: 0, I1: 0, I2: 0, Req: R + L.Rv };
  }
  if (L.mode === 'B') {
    const I = L.sw ? E / (R1 + R2 + L.Rv + r) : 0;
    return { I, U: I * (R1 + R2), U1: I * R1, U2: I * R2, I1: I, I2: I, Req: R1 + R2 };
  }
  const Rp = (R1 * R2) / (R1 + R2);
  const I = L.sw ? E / (Rp + L.Rv + r) : 0;
  const U = I * Rp;
  return { I, U, U1: U, U2: U, I1: U / R1, I2: U / R2, Req: Rp };
}

/* ---------- bàn 2 · quang ---------- */
export const OPT = { y: 176, cx: 372, scale: 5.1, h: 5 };
export interface OptSol {
  f: number;
  d: number;
  dp: number;
  k: number;
  real: boolean;
  hi: number;
}
export function optSolve(L: LabState): OptSol {
  const f = L.lensF;
  const d = L.dObj;
  const dp = (d * f) / (d - f); // âm khi d < f: ảnh ảo
  const k = -(dp / d);
  return { f, d, dp, k, real: d > f, hi: k * OPT.h };
}

/* ---------- bàn 3 · cơ ---------- */
export interface ArchSol {
  m: number;
  P: number;
  FA: number;
  F: number;
  D: number;
  V: number;
  f: number;
  Dv: number;
  matName: string;
  scale: number;
  base: number;
  full: boolean;
}
export function archSolve(L: LabState): ArchSol {
  const V = 216e-6;
  const g = 10;
  const mat = LAB_MAT[L.mat] ?? LAB_MAT.nhom;
  const Dv = mat[1];
  const m = Dv * V;
  const P = m * g;
  const D = NUOC_D[L.liq] ?? 1000;
  const f = L.depth / 100;
  const FA = D * g * V * f;
  const base = 0.35;
  const scale = base + FA / g;
  return { m, P, FA, F: P - FA, D, V, f, Dv, matName: mat[0], scale, base, full: f >= 0.999 };
}

/* ---------- bàn 4 · nhiệt ---------- */
export interface HeatSol {
  c: number;
  teq: number;
  Q: number;
  Q1: number;
  Q2: number;
  hot: 1 | 2;
  dt1: number;
  dt2: number;
}
export function heatSolve(L: LabState): HeatSol {
  const c = 4200;
  const { m1, m2, t1, t2 } = L;
  const teq = (m1 * c * t1 + m2 * c * t2) / ((m1 + m2) * c);
  const Q1 = Math.abs(m1 * c * (t1 - teq));
  const Q2 = Math.abs(m2 * c * (t2 - teq));
  return { c, teq, Q: Q1, Q1, Q2, hot: t1 >= t2 ? 1 : 2, dt1: Math.abs(t1 - teq), dt2: Math.abs(t2 - teq) };
}

/* ---------- cảnh báo bàn điện ---------- */
export interface LabAlert {
  k: 'hở' | 'quá' | 'nóng';
  text: string;
}
export function dcAlerts(L: LabState, r: DcSol): LabAlert[] {
  const w: LabAlert[] = [];
  if (!L.sw) {
    w.push({ k: 'hở', text: 'Khoá K đang mở — mạch hở, I = 0. Đóng K để có dòng.' });
    return w;
  }
  if (r.I > 1)
    w.push({
      k: 'quá',
      text: `I = ${float(r.I, 2)} A vượt thang ampe kế 1 A: kim chạm cữ, số đọc không còn đúng. Tăng điện trở biến trở hoặc giảm E.`,
    });
  if (r.U > 15) w.push({ k: 'quá', text: `U = ${float(r.U, 1)} V vượt thang vôn kế 15 V.` });
  const PR = L.mode === 'A' ? r.I * r.I * 10 : L.mode === 'B' ? r.I * r.I * 6 : r.I1 * r.I1 * 6;
  if (PR > 2)
    w.push({
      k: 'nóng',
      text: `Công suất trên điện trở ${float(PR, 2)} W > định mức 2 W — điện trở nóng lên, giá trị R trôi theo nhiệt độ, dây có thể cháy.`,
    });
  return w;
}

/** Hồi quy tuyến tính có hệ số chặn: hệ số góc k của đồ thị I theo U. */
export function fitLine(pts: { U: number; I: number }[]): { k: number; n: number } {
  const n = pts.length;
  const sx = pts.reduce((a, p) => a + p.U, 0);
  const sy = pts.reduce((a, p) => a + p.I, 0);
  const sxx = pts.reduce((a, p) => a + p.U * p.U, 0);
  const sxy = pts.reduce((a, p) => a + p.U * p.I, 0);
  const k = (n * sxy - sx * sy) / (n * sxx - sx * sx || 1e-9);
  return { k, n };
}

/* ---------- sổ ghi chép ---------- */
export function logCsv(log: LabLogRow[]): string {
  const rows: string[][] = [['ban', 'gio', 'so_lieu']];
  for (const x of log) rows.push([LAB_NAME[x.st] ?? x.st, new Date(x.at).toISOString(), x.cells.join(' | ')]);
  return '\ufeff' + rows.map(r => r.map(c => `"${c.replace(/"/g, '""')}"`).join(',')).join('\n');
}
