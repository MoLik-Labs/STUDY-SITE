// Hình vẽ tự động của các bộ tính. Port nguyên văn từ bản cũ (svgCircuit, svgLens,
// svgMeet, svgArch, svgCoil). Chỉ sinh SVG từ số và nhãn cố định, không chèn nội dung người dùng.
import { f2 } from './format';

const ok = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);

export interface CircuitInput {
  topology: string;
  U?: number;
  E?: number;
  r?: number;
  R1?: number;
  R2?: number;
  R3?: number;
}

export function svgCircuit(v: CircuitInput): string {
  const P: string[] = [];
  const wire = (x1: number, y1: number, x2: number, y2: number) =>
    P.push(`<path d="M${x1} ${y1}L${x2} ${y2}" stroke="var(--ink)" stroke-width="1.5" fill="none"/>`);
  const res = (x: number, y: number, w: number, h: number, label: string, val: string) => {
    P.push(`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="var(--paper)" stroke="var(--ink)" stroke-width="1.5"/>`);
    P.push(`<text x="${x + w / 2}" y="${y - 7}" text-anchor="middle" font-family="var(--mono)" font-size="10" fill="var(--ink-2)">${label}</text>`);
    P.push(`<text x="${x + w / 2}" y="${y + h + 14}" text-anchor="middle" font-family="var(--mono)" font-size="10" fill="var(--accent)">${val}</text>`);
  };
  const battery = (x: number, y: number) => {
    P.push(`<rect x="${x - 14}" y="${y - 17}" width="28" height="34" fill="var(--paper)"/>`);
    P.push(`<path d="M${x - 10} ${y - 13}v26M${x + 10} ${y - 8}v16" stroke="var(--ink)" stroke-width="1.8"/>`);
    const uShown = ok(v.U) ? v.U : ok(v.E) ? v.E : null;
    if (uShown !== null) {
      P.push(`<text x="${x + 20}" y="${y + 4}" font-family="var(--mono)" font-size="10" fill="var(--ink-2)">${ok(v.E) && v.U === undefined ? 'E' : 'U'} = ${uShown} V</text>`);
    }
    if (ok(v.r) && v.r > 0) P.push(`<text x="${x}" y="${y - 22}" text-anchor="middle" font-family="var(--mono)" font-size="9" fill="var(--ink-3)">r = ${v.r} Ω</text>`);
  };
  const flow = (x: number, y: number) => P.push(`<path d="M${x} ${y}l-8 -4v8z" fill="var(--accent)"/>`);
  const top = 55, bot = 205, left = 110, right = 470, midY = (top + bot) / 2;
  const W = 100, H = 26;
  const lbl = ['R₁', 'R₂', 'R₃'];
  const val = [v.R1, v.R2, v.R3];

  if (v.topology === 'ser') {
    // Đèn định mức dùng tên trường E/R1/R2 riêng: chỉ vẽ nhãn khi có số thật.
    const n = ok(v.R3) && v.R3 > 0 ? 3 : 2;
    wire(left, top, right, top); wire(left, bot, right, bot);
    wire(left, top, left, bot); wire(right, top, right, bot);
    battery(left, midY);
    const gap = (right - left - n * W) / (n + 1);
    for (let i = 0; i < n; i++) {
      const x = left + gap + i * (W + gap);
      const rv = val[i];
      res(x, top - H / 2, W, H, lbl[i], ok(rv) ? rv + ' Ω' : '');
    }
    flow(320, bot - 5);
    P.push(`<text x="300" y="${bot - 9}" font-family="var(--mono)" font-size="9" fill="var(--accent)">I</text>`);
  }
  if (v.topology === 'par') {
    const n = ok(v.R3) && v.R3 > 0 ? 3 : 2;
    const ys = n === 3 ? [top - 5, midY + 5, bot + 5] : [top, bot];
    wire(left, top - 20, right, top - 20);
    wire(left, bot + 20, right, bot + 20);
    wire(left, top - 20, left, bot + 20); wire(right, top - 20, right, bot + 20);
    battery(left, midY);
    ys.forEach((y, i) => {
      wire(left, y, midY - W / 2, y);
      res(midY - W / 2, y - H / 2, W, H, lbl[i], val[i] + ' Ω');
      wire(midY + W / 2, y, right, y);
    });
  }
  if (v.topology === 'mixA') {
    const l2 = 120, r2 = 480;
    wire(l2, top, r2, top); wire(l2, bot, r2, bot);
    wire(l2, top, l2, bot); wire(r2, top, r2, bot);
    battery(l2, midY);
    wire(l2, top, l2 + 20, top);
    res(l2 + 20, top - H / 2, 90, H, 'R₁', v.R1 + ' Ω');
    wire(l2 + 110, top, l2 + 140, top);
    res(l2 + 140, top - H / 2, 90, H, 'R₂', v.R2 + ' Ω');
    wire(l2 + 230, top, r2, top);
    res(l2 + 60, bot - H / 2, 90, H, 'R₃', v.R3 + ' Ω');
    P.push(`<text x="${(l2 + r2) / 2}" y="${bot + 46}" text-anchor="middle" font-family="var(--mono)" font-size="9" fill="var(--ink-3)">R₃ mắc song song với cả nhánh (R₁ nt R₂)</text>`);
  }
  if (v.topology === 'mixB') {
    const node1 = 290, node2 = 500;
    wire(left, top, right, top); wire(left, bot, right, bot);
    wire(left, top, left, bot); wire(right, top, right, bot);
    battery(left, midY);
    res(left + 20, top - H / 2, 90, H, 'R₁', v.R1 + ' Ω');
    wire(left + 110, top, node1, top);
    wire(node1, top, node1, 140);
    res(node1 + 20, top - H / 2, 100, H, 'R₂', v.R2 + ' Ω');
    wire(node1 + 120, top, node2, top);
    res(node1 + 20, 140 - H / 2, 100, H, 'R₃', v.R3 + ' Ω');
    wire(node1, 140, node1 + 20, 140); wire(node1 + 120, 140, node2, 140);
    wire(node2, top, node2, 140);
    wire(node2, top, right, top);
    P.push(`<text x="${(left + right) / 2}" y="${bot + 40}" text-anchor="middle" font-family="var(--mono)" font-size="9" fill="var(--ink-3)">R₁ nối tiếp với cụm (R₂ // R₃)</text>`);
  }
  return `<svg viewBox="0 0 600 260" class="calc-svg" role="img" aria-label="Sơ đồ mạch điện">${P.join('')}</svg>`;
}

export function svgLens(f: number, d: number, h: number, kind: string): string {
  const Lx = 330, Ay = 165, W = 660, Hh = 300;
  const dp = (d * f) / (d - f);
  const k = -dp / d, hp = k * h;
  const real = dp > 0;
  const span = Math.max(d, Math.abs(dp), Math.abs(f) * 2, 5) * 1.2;
  const sc = (Lx - 45) / span;
  const sy = 95 / Math.max(h, Math.abs(hp) || 0.001);
  const X = (cm: number) => Lx + cm * sc, Y = (cm: number) => Ay - cm * sy;
  const out: string[] = [];
  out.push(`<path d="M12 ${Ay}H648" stroke="var(--rule-2)" stroke-width="1"/>`);
  const lh = 112;
  if (kind !== 'div') {
    out.push(`<path d="M${Lx} ${Ay - lh}c30 36 30 ${2 * lh - 36} 0 ${2 * lh}" fill="none" stroke="var(--ink)" stroke-width="1.6"/>`);
    out.push(`<path d="M${Lx} ${Ay - lh}c-30 36 -30 ${2 * lh - 36} 0 ${2 * lh}" fill="none" stroke="var(--ink)" stroke-width="1.6"/>`);
  } else {
    out.push(`<path d="M${Lx} ${Ay - lh}c-22 36 -22 ${2 * lh - 36} 0 ${2 * lh}" fill="none" stroke="var(--ink)" stroke-width="1.6"/>`);
    out.push(`<path d="M${Lx} ${Ay - lh}c22 36 22 ${2 * lh - 36} 0 ${2 * lh}" fill="none" stroke="var(--ink)" stroke-width="1.6"/>`);
  }
  ([[-Math.abs(f), 'F'], [Math.abs(f), "F'"]] as [number, string][]).forEach(([fv, lab]) => {
    const x = X(fv);
    if (x > 16 && x < 644) {
      out.push(`<circle cx="${x}" cy="${Ay}" r="3.2" fill="var(--accent)"/>`);
      out.push(`<text x="${x}" y="${Ay + 18}" text-anchor="middle" font-family="var(--mono)" font-size="9" fill="var(--accent)">${lab}</text>`);
    }
  });
  out.push(`<circle cx="${Lx}" cy="${Ay}" r="3" fill="var(--ink)"/><text x="${Lx + 7}" y="${Ay - 9}" font-family="var(--mono)" font-size="9" fill="var(--ink-3)">O</text>`);
  // vật
  const bx = X(-d), by = Y(h);
  out.push(`<path d="M${bx} ${Ay}V${by}" stroke="var(--ink)" stroke-width="2.6"/>`);
  out.push(`<path d="M${bx - 5} ${by + 10}l5 -10 5 10z" fill="var(--ink)"/>`);
  out.push(`<text x="${bx}" y="${Ay + 30}" text-anchor="middle" font-family="var(--mono)" font-size="9" fill="var(--ink)">A</text>`);
  out.push(`<text x="${bx - 11}" y="${by + 4}" text-anchor="end" font-family="var(--mono)" font-size="9" fill="var(--ink)">B</text>`);
  // tia sáng
  const far = span * 1.02;
  out.push(`<path d="M${bx} ${by}H${Lx}L${X(far)} ${Y(h - (h * far) / f)}" fill="none" stroke="var(--green)" stroke-width="1.1" opacity=".85"/>`);
  out.push(`<path d="M${bx} ${by}L${X(far)} ${Y(-(h * far) / d)}" fill="none" stroke="var(--green)" stroke-width="1.1" opacity=".85"/>`);
  if (!real) {
    out.push(`<path d="M${Lx} ${by}L${X(dp)} ${Y(hp)}" stroke="var(--green)" stroke-width="1" stroke-dasharray="4 4" opacity=".7" fill="none"/>`);
    out.push(`<path d="M${Lx} ${Ay}L${X(dp)} ${Y(hp)}" stroke="var(--green)" stroke-width="1" stroke-dasharray="4 4" opacity=".7" fill="none"/>`);
  }
  // ảnh
  const ix = X(dp), iy = Y(hp);
  if (ix > 8 && ix < 652) {
    out.push(`<path d="M${ix} ${Ay}V${iy}" stroke="var(--accent)" stroke-width="2.2"${real ? '' : ' stroke-dasharray="6 4"'}/>`);
    out.push(`<path d="M${ix - 5} ${iy + (hp > 0 ? 10 : -10)}l5 ${hp > 0 ? -10 : 10} 5 ${hp > 0 ? 10 : -10}z" fill="var(--accent)"/>`);
    out.push(`<text x="${ix}" y="${Ay + 30}" text-anchor="middle" font-family="var(--mono)" font-size="9" fill="var(--accent)">A'</text>`);
    out.push(`<text x="${ix + 9}" y="${iy + 4}" font-family="var(--mono)" font-size="9" fill="var(--accent)">B'</text>`);
  }
  out.push(`<text x="${(bx + Lx) / 2}" y="${Ay + 62}" text-anchor="middle" font-family="var(--mono)" font-size="9" fill="var(--ink-3)">d = ${f2(d)} cm</text>`);
  if (Number.isFinite(dp)) out.push(`<text x="${(Lx + ix) / 2}" y="${Ay + 62}" text-anchor="middle" font-family="var(--mono)" font-size="9" fill="var(--accent)">d' = ${f2(dp)} cm</text>`);
  return `<svg viewBox="0 0 ${W} ${Hh}" class="calc-svg" role="img" aria-label="Dựng ảnh qua thấu kính">${out.join('')}</svg>`;
}

export function svgMeet(x1: number, x2: number, v1: number, v2: number, same: boolean, t: number, pos: number): string {
  const W = 660, Ay = 110, left = 40, right = 620;
  const lo = Math.min(x1, x2, pos) - 5, hi = Math.max(x1, x2, pos) + 5;
  const X = (m: number) => left + ((m - lo) / (hi - lo)) * (right - left);
  const out: string[] = [];
  out.push(`<path d="M${left} ${Ay}H${right}" stroke="var(--rule-2)" stroke-width="1"/>`);
  [x1, x2, pos].forEach((m, i) => {
    if (!ok(m)) return;
    const x = X(m);
    out.push(`<circle cx="${x}" cy="${Ay}" r="${i === 2 ? 6 : 5}" fill="${i === 2 ? 'var(--accent)' : 'var(--ink)'}"/>`);
    out.push(`<text x="${x}" y="${Ay - 14}" text-anchor="middle" font-family="var(--mono)" font-size="10" fill="${i === 2 ? 'var(--accent)' : 'var(--ink-2)'}">${i === 2 ? 'gặp · ' + f2(m, 1) + ' m' : 'x' + (i + 1) + ' = ' + f2(m, 1) + ' m'}</text>`);
  });
  if (ok(pos)) out.push(`<path d="M${X(pos)} ${Ay + 8}v16" stroke="var(--accent)" stroke-width="1"/>`);
  if (!same) {
    out.push(`<path d="M${X(x1)} ${Ay + 34}h26M${X(x1) + 22} ${Ay + 30}l5 4-5 4" stroke="var(--ink)" stroke-width="1.2" fill="none"/>`);
    out.push(`<path d="M${X(x2)} ${Ay + 34}h-26M${X(x2) - 22} ${Ay + 30}l-5 4 5 4" stroke="var(--ink)" stroke-width="1.2" fill="none"/>`);
  } else {
    out.push(`<path d="M${X(x1)} ${Ay + 34}h34M${X(x1) + 30} ${Ay + 30}l5 4-5 4" stroke="var(--ink)" stroke-width="1.2" fill="none"/>`);
    out.push(`<path d="M${X(x2)} ${Ay + 34}h34M${X(x2) + 30} ${Ay + 30}l5 4-5 4" stroke="var(--ink)" stroke-width="1.2" fill="none"/>`);
  }
  out.push(`<text x="${left}" y="${Ay + 66}" font-family="var(--mono)" font-size="9" fill="var(--ink-3)">v₁ = ${v1} m/s · v₂ = ${v2} m/s · gặp sau ${f2(t, 2)} s</text>`);
  return `<svg viewBox="0 0 ${W} 190" class="calc-svg" role="img" aria-label="Sơ đồ chuyển động">${out.join('')}</svg>`;
}

export function svgArch(sub: number, state: string, P?: number, FA?: number): string {
  const out: string[] = [];
  const wl = 120, bx = 235, bw = 80, bh = 80;
  out.push(`<rect x="140" y="${wl}" width="370" height="105" fill="var(--card-2)" stroke="var(--rule-2)"/>`);
  out.push(`<path d="M140 ${wl}H510" stroke="var(--accent)" stroke-width="1" stroke-dasharray="4 3"/>`);
  out.push(`<text x="146" y="${wl - 7}" font-family="var(--mono)" font-size="9" fill="var(--accent)">mặt nước</text>`);
  const yTop = wl - bh * (1 - sub);
  out.push(`<rect x="${bx}" y="${yTop}" width="${bw}" height="${bh}" fill="var(--card)" stroke="var(--ink)" stroke-width="1.5"/>`);
  const cx = bx + bw / 2;
  // trọng lực: mũi tên hướng xuống, đặt dưới đáy vật
  out.push(`<path d="M${cx} ${yTop + bh + 8}V${yTop + bh + 46}" stroke="var(--ink)" stroke-width="1.4"/>`);
  out.push(`<path d="M${cx - 5} ${yTop + bh + 40}l5 6 5-6z" fill="var(--ink)"/>`);
  out.push(`<text x="${cx + 10}" y="${yTop + bh + 34}" font-family="var(--mono)" font-size="10" fill="var(--ink)">P${P !== undefined ? ' = ' + f2(P) + ' N' : ''}</text>`);
  // lực đẩy: mũi tên hướng lên, đặt trên đỉnh vật
  out.push(`<path d="M${cx} ${yTop - 8}V${yTop - 46}" stroke="var(--accent)" stroke-width="1.4"/>`);
  out.push(`<path d="M${cx - 5} ${yTop - 40}l5 -6 5 6z" fill="var(--accent)"/>`);
  out.push(`<text x="${cx + 10}" y="${yTop - 30}" font-family="var(--mono)" font-size="10" fill="var(--accent)">F_A${FA !== undefined ? ' = ' + f2(FA) + ' N' : ''}</text>`);
  out.push(`<text x="522" y="${wl + 40}" font-family="var(--mono)" font-size="10" fill="var(--ink-2)">${state}</text>`);
  out.push(`<text x="146" y="${wl + 96}" font-family="var(--mono)" font-size="9" fill="var(--ink-3)">phần chìm ${f2(sub * 100, 0)}% thể tích</text>`);
  return `<svg viewBox="0 0 660 250" class="calc-svg" role="img" aria-label="Sơ đồ lực đẩy Archimedes">${out.join('')}</svg>`;
}

export function svgCoil(n1: number, n2: number): string {
  const out: string[] = [];
  out.push(`<rect x="120" y="60" width="120" height="120" fill="none" stroke="var(--ink)" stroke-width="1.4"/>`);
  out.push(`<rect x="330" y="85" width="90" height="90" fill="none" stroke="var(--ink)" stroke-width="1.4"/>`);
  for (let i = 0; i < 6; i++) out.push(`<path d="M${132 + i * 18} 60v-16" stroke="var(--ink-2)" stroke-width="1"/>`);
  for (let i = 0; i < 4; i++) out.push(`<path d="M${342 + i * 18} 85v-12" stroke="var(--ink-2)" stroke-width="1"/>`);
  out.push(`<text x="180" y="130" text-anchor="middle" font-family="var(--mono)" font-size="11" fill="var(--ink)">n₁ = ${n1}</text>`);
  out.push(`<text x="375" y="135" text-anchor="middle" font-family="var(--mono)" font-size="11" fill="var(--ink)">n₂ = ${n2}</text>`);
  out.push(`<path d="M240 120h90" stroke="var(--ink-2)" stroke-width="1" stroke-dasharray="4 3"/>`);
  return `<svg viewBox="0 0 520 220" class="calc-svg" role="img" aria-label="Máy biến áp">${out.join('')}</svg>`;
}
