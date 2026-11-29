// Mô hình toán của băng thí nghiệm (khúc xạ, bóng tối, động năng). Không phụ thuộc giao diện.

export type SimTab = 'refr' | 'shadow' | 'energy';
export interface SimState {
  st: SimTab;
  th1: number;
  n1: number;
  n2: number;
  rs: number;
  xo: number;
  ho: number;
  h0: number;
  m: number;
  mu: number;
  /** Đang thả bóng (chỉ có ý nghĩa ở bàn động năng). */
  run: boolean;
  /** Quãng đường đã đi trên dốc (m). */
  s: number;
}

export const SIM_DEF: SimState = { st: 'refr', th1: 42, n1: 1.0, n2: 1.33, rs: 22, xo: 330, ho: 62, h0: 1.6, m: 0.5, mu: 0.25, run: false, s: 0 };

export const SIM_TABS: [SimTab, string, string][] = [
  ['refr', 'Khúc xạ', 'Tia sáng đổi hướng khi qua mặt nước'],
  ['shadow', 'Bóng tối', 'Nguồn sáng · vật cản · màn'],
  ['energy', 'Động năng', 'Dốc nghiêng · ma sát · năng lượng'],
];
export const SIM_MED: [string, number][] = [['Không khí', 1.0], ['Nước', 1.33], ['Thuỷ tinh', 1.5], ['Kim cương', 2.42]];

/** Số kiểu Việt: dấu phẩy thập phân, bỏ số 0 thừa. */
export function simNum(x: number, n = 2): string {
  if (!Number.isFinite(x)) return '—';
  let t = x.toFixed(n);
  if (t.includes('.')) t = t.replace(/0+$/, '').replace(/\.$/, '');
  return t === '-0' ? '0' : t.replace('.', ',');
}

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

// ---------- A · khúc xạ ----------
export interface RefrGeom {
  tir: boolean;
  th2: number;
  crit: number | null;
  sin2: number;
}
export function refrGeom(S: SimState): RefrGeom {
  const d2r = Math.PI / 180;
  const th1 = clamp(S.th1, 0, 89);
  const n1 = clamp(S.n1, 1, 2.5), n2 = clamp(S.n2, 1, 2.5);
  const sin2 = (n1 * Math.sin(th1 * d2r)) / n2;
  const tir = sin2 > 1;
  const th2 = tir ? NaN : Math.asin(Math.min(1, sin2)) / d2r;
  const crit = n1 > n2 ? Math.asin(n2 / n1) / d2r : null;
  return { tir, th2, crit, sin2 };
}

// ---------- B · bóng tối ----------
export const SHADOW = { W: 720, H: 420, cy: 196, xs: 96, xScr: 652, scale: 0.4 };
export interface ShadowGeom {
  rs: number; xo: number; ho: number;
  penT: number; penB: number; umT: number; umB: number;
  hasUmBra: boolean;
}
export function shadowGeom(S: SimState): ShadowGeom {
  const { cy, xs, xScr } = SHADOW;
  const rs = Math.max(1, S.rs);
  const xo = clamp(S.xo, 180, 560);
  const ho = Math.max(12, S.ho);
  const at = (ya: number, yb: number) => ya + (yb - ya) * ((xScr - xs) / (xo - xs));
  /* bóng tối: tia từ mép xa của nguồn qua mép vật; nửa tối: tia từ mép gần. */
  const umT = at(cy - rs, cy - ho), umB = at(cy + rs, cy + ho);
  const penT = at(cy + rs, cy - ho), penB = at(cy - rs, cy + ho);
  return { rs, xo, ho, penT, penB, umT, umB, hasUmBra: umT < umB };
}

// ---------- C · động năng ----------
export const ENERGY = { g: 9.8, px: 85, run: 4.0, flat: 5.2, x0: 84, y1: 292 };
export interface EnergyPoint { s: number; onSlope: boolean; wf: number; h: number; v: number; ek: number; et: number }
export interface EnergySolve {
  L1: number; L2: number; d1: number; h0: number; m: number; mu: number;
  sinA: number; cosA: number;
  stateAt: (s: number) => EnergyPoint;
  sStop: number; E0: number; offEnd: boolean;
}
export function energySolve(S: SimState): EnergySolve {
  const g = ENERGY.g;
  const h0 = Math.max(0.2, S.h0);
  const m = Math.max(0.05, S.m);
  const mu = Math.max(0, S.mu);
  const d1 = ENERGY.run;
  const L1 = Math.sqrt(d1 * d1 + h0 * h0);
  const sinA = h0 / L1, cosA = d1 / L1;
  const L2 = ENERGY.flat;

  const stateAt = (s: number): EnergyPoint => {
    const onSlope = s <= L1;
    const wf = mu * m * g * (cosA * Math.min(s, L1) + Math.max(0, s - L1));
    const hh = onSlope ? h0 * (1 - s / L1) : 0;
    const ek = Math.max(0, m * g * h0 - m * g * hh - wf);
    return { s, onSlope, wf, h: hh, v: Math.sqrt((2 * ek) / m), ek, et: m * g * hh };
  };
  const total = L1 + L2;
  let sStop = total, started = false;
  for (let s = 0.02; s <= total; s += 0.01) {
    const e = stateAt(s).ek;
    if (e > 0.001) started = true;
    else if (started) { sStop = s; break; }
  }
  if (!started) sStop = 0;
  if (mu === 0) sStop = total;
  return { L1, L2, d1, h0, m, mu, sinA, cosA, stateAt, sStop, E0: m * g * h0, offEnd: sStop >= total - 0.02 };
}

/** Đọc cài đặt từ dữ liệu lạ: giá trị sai rơi về mặc định. Luôn tắt chế độ đang thả. */
export function parseSim(raw: unknown): SimState {
  const o = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const num = (k: 'th1' | 'n1' | 'n2' | 'rs' | 'xo' | 'ho' | 'h0' | 'm' | 'mu' | 's', lo: number, hi: number): number => {
    const v = o[k];
    return typeof v === 'number' && Number.isFinite(v) ? clamp(v, lo, hi) : (SIM_DEF[k] as number);
  };
  const st = SIM_TABS.some(t => t[0] === o.st) ? (o.st as SimTab) : SIM_DEF.st;
  return {
    st,
    th1: num('th1', 0, 89), n1: num('n1', 1, 2.5), n2: num('n2', 1, 2.5),
    rs: num('rs', 1, 60), xo: num('xo', 180, 560), ho: num('ho', 12, 110),
    h0: num('h0', 0.4, 2), m: num('m', 0.1, 2), mu: num('mu', 0, 0.6),
    run: false,
    s: num('s', 0, 50),
  };
}

/** Dòng ghi vào sổ thí nghiệm cho trạng thái hiện tại của băng (port từ sim.js). */
export function simRecordCells(S: SimState): string[] {
  if (S.st === 'refr') {
    const s2 = (S.n1 * Math.sin((S.th1 * Math.PI) / 180)) / S.n2;
    return [
      'khúc xạ · n₁=' + simNum(S.n1, 2) + ' · n₂=' + simNum(S.n2, 2),
      'i=' + simNum(S.th1, 0) + '°',
      s2 <= 1 ? 'r=' + simNum((Math.asin(s2) * 180) / Math.PI, 1) + '°' : 'phản xạ toàn phần',
    ];
  }
  if (S.st === 'shadow') {
    const g = shadowGeom(S);
    return [
      'bóng · nguồn ' + simNum(S.rs, 0) + ' px',
      'vật ở ' + simNum(S.xo, 0),
      'bóng tối=' + simNum((g.umB - g.umT) * SHADOW.scale, 1) + ' cm',
      'nửa tối=' + simNum((g.penB - g.penT) * SHADOW.scale, 1) + ' cm',
    ];
  }
  const p = energySolve(S);
  const st = p.stateAt(clamp(S.s, 0, p.sStop));
  return [
    'động năng · dốc · m=' + simNum(S.m, 2) + ' kg',
    'h₀=' + simNum(S.h0, 1) + ' m',
    'μ=' + simNum(S.mu, 2),
    'Eđ=' + simNum(st.ek, 1) + ' J',
    'v=' + simNum(st.v, 2) + ' m/s',
  ];
}
