/* ---- giải đề ---- */
/* =========================================================
   SOLVER ENGINE
   Pure calculators (no network, no AI) + auto diagram drawing.
   Code in English. All user-facing strings in Vietnamese.
   ========================================================= */

/* ---------- number helpers ---------- */
const f2 = (x, d = 2) => {
  if (!isFinite(x)) return '—';
  let s = (+x).toFixed(d);
  s = s.replace(/\.?0+$/, '');
  if (s === '' || s === '-0') s = '0';
  return s.replace('.', ',');
};
const f3 = x => f2(x, 3);
const ok = v => isFinite(v) && v !== null && v !== undefined;
const sub = n => String(n).replace(/1/g, '₁').replace(/2/g, '₂').replace(/3/g, '₃');

/* ---------- categories & icon set ---------- */
const CATS = [
  { id: 'el', name: 'Điện học', note: 'Mạch điện, công suất, tiền điện' },
  { id: 'quang', name: 'Quang hình', note: 'Thấu kính, dựng ảnh' },
  { id: 'co', name: 'Cơ học', note: 'Chuyển động, lực, công' },
  { id: 'nhiet', name: 'Nhiệt học', note: 'Nhiệt lượng, cân bằng nhiệt' },
  { id: 'tu', name: 'Điện từ', note: 'Máy biến áp, hao phí, lực từ' }
];

const ICO = {
  circ: '<svg viewBox="0 0 40 24"><path d="M2 12h7M31 12h7" stroke="currentColor" stroke-width="1.4" fill="none"/><rect x="9" y="8" width="8" height="8" fill="none" stroke="currentColor" stroke-width="1.2"/><rect x="23" y="8" width="8" height="8" fill="none" stroke="currentColor" stroke-width="1.2"/><path d="M19 8v8" stroke="currentColor" stroke-width="1.2"/></svg>',
  lens: '<svg viewBox="0 0 40 24"><path d="M20 2c4 4 4 16 0 20-4-4-4-16 0-20Z" fill="none" stroke="currentColor" stroke-width="1.3"/><path d="M2 12h36" stroke="currentColor" stroke-width=".8" stroke-dasharray="2 2"/><circle cx="28" cy="12" r="1.2" fill="currentColor"/></svg>',
  move: '<svg viewBox="0 0 40 24"><path d="M3 18h34" stroke="currentColor" stroke-width="1"/><circle cx="8" cy="11" r="2" fill="currentColor"/><path d="M13 11h13M22 7l5 4-5 4" fill="none" stroke="currentColor" stroke-width="1.3"/></svg>',
  heat: '<svg viewBox="0 0 40 24"><rect x="17" y="2" width="6" height="20" rx="3" fill="none" stroke="currentColor" stroke-width="1.3"/><rect x="19" y="12" width="2" height="8" fill="currentColor"/><path d="M28 6v12M32 9v6" stroke="currentColor" stroke-width="1.1"/></svg>',
  coil: '<svg viewBox="0 0 40 24"><path d="M6 18c0-8 6-8 6 0s6 8 6 0 6-8 6 0 6 8 6 0" fill="none" stroke="currentColor" stroke-width="1.3"/><path d="M2 6h36" stroke="currentColor" stroke-width=".8"/></svg>',
  drag: '<svg viewBox="0 0 24 24"><path d="M9 5h.01M15 5h.01M9 12h.01M15 12h.01M9 19h.01M15 19h.01" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>'
};

/* =========================================================
   DRAWING — circuit (600 × 250 canvas)
   ========================================================= */
function svgCircuit(topology, v, r) {
  const P = [];
  const wire = (x1, y1, x2, y2) => P.push(`<path d="M${x1} ${y1}L${x2} ${y2}" stroke="var(--ink)" stroke-width="1.5" fill="none"/>`);
  const res = (x, y, w, h, label, val) => {
    P.push(`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="var(--paper)" stroke="var(--ink)" stroke-width="1.5"/>`);
    P.push(`<text x="${x + w / 2}" y="${y - 7}" text-anchor="middle" font-family="var(--mono)" font-size="10" fill="var(--ink-2)">${label}</text>`);
    P.push(`<text x="${x + w / 2}" y="${y + h + 14}" text-anchor="middle" font-family="var(--mono)" font-size="10" fill="var(--accent)">${val}</text>`);
  };
  const battery = (x, y) => {
    P.push(`<rect x="${x - 14}" y="${y - 17}" width="28" height="34" fill="var(--paper)"/>`);
    P.push(`<path d="M${x - 10} ${y - 13}v26M${x + 10} ${y - 8}v16" stroke="var(--ink)" stroke-width="1.8"/>`);
    const uShown = (typeof v.U === 'number' && isFinite(v.U)) ? v.U
      : ((typeof v.E === 'number' && isFinite(v.E)) ? v.E : null);
    if (uShown !== null) {
      P.push(`<text x="${x + 20}" y="${y + 4}" font-family="var(--mono)" font-size="10" fill="var(--ink-2)">${typeof v.E === 'number' && v.U === undefined ? 'E' : 'U'} = ${uShown} V</text>`);
    }
    if (+v.r > 0) P.push(`<text x="${x}" y="${y - 22}" text-anchor="middle" font-family="var(--mono)" font-size="9" fill="var(--ink-3)">r = ${v.r} Ω</text>`);
  };
  const flow = (x, y) => P.push(`<path d="M${x} ${y}l-8 -4v8z" fill="var(--accent)"/>`);
  const top = 55, bot = 205, left = 110, right = 470, midY = (top + bot) / 2;
  const W = 100, H = 26;

  if (topology === 'ser') {
    /* Một số dạng bài (ví dụ "đèn sáng bình thường") dùng tên trường riêng
       (E, Ud, Pd) chứ không phải R1/R2/R3. Trước đây hình vẽ in thẳng
       `U = ${v.U} V` nên hiện ra "U = undefined V" — đúng loại lỗi làm người
       học mất tin vào lời giải. Chỉ vẽ nhãn khi thật sự có số. */
    const num = x => (typeof x === 'number' && isFinite(x)) ? x : null;
    const n = +v.R3 > 0 ? 3 : 2, lbl = ['R₁', 'R₂', 'R₃'], val = [v.R1, v.R2, v.R3];
    wire(left, top, right, top); wire(left, bot, right, bot);
    wire(left, top, left, bot); wire(right, top, right, bot);
    battery(left, midY);
    const gap = (right - left - n * W) / (n + 1);
    for (let i = 0; i < n; i++) {
      const x = left + gap + i * (W + gap);
      const rv = num(val[i]);
      res(x, top - H / 2, W, H, lbl[i], rv === null ? '' : rv + ' Ω');
    }
    flow(320, bot - 5);
    P.push(`<text x="300" y="${bot - 9}" font-family="var(--mono)" font-size="9" fill="var(--accent)">I</text>`);
  }
  if (topology === 'par') {
    const n = +v.R3 > 0 ? 3 : 2, lbl = ['R₁', 'R₂', 'R₃'], val = [v.R1, v.R2, v.R3];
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
  if (topology === 'mixA') {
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
  if (topology === 'mixB') {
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

/* =========================================================
   DRAWING — lens (660 × 300)
   ========================================================= */
function svgLens(f, d, h, kind) {
  const Lx = 330, Ay = 165, W = 660, Hh = 300;
  const dp = d * f / (d - f);
  const k = -dp / d, hp = k * h;
  const real = dp > 0;
  const span = Math.max(d, Math.abs(dp), Math.abs(f) * 2, 5) * 1.2;
  const sc = (Lx - 45) / span;
  const sy = 95 / Math.max(h, Math.abs(hp) || 0.001);
  const X = cm => Lx + cm * sc, Y = cm => Ay - cm * sy;
  const out = [];
  out.push(`<path d="M12 ${Ay}H648" stroke="var(--rule-2)" stroke-width="1"/>`);
  const lh = 112;
  if (kind !== 'div') {
    out.push(`<path d="M${Lx} ${Ay - lh}c30 36 30 ${2 * lh - 36} 0 ${2 * lh}" fill="none" stroke="var(--ink)" stroke-width="1.6"/>`);
    out.push(`<path d="M${Lx} ${Ay - lh}c-30 36 -30 ${2 * lh - 36} 0 ${2 * lh}" fill="none" stroke="var(--ink)" stroke-width="1.6"/>`);
  } else {
    out.push(`<path d="M${Lx} ${Ay - lh}c-22 36 -22 ${2 * lh - 36} 0 ${2 * lh}" fill="none" stroke="var(--ink)" stroke-width="1.6"/>`);
    out.push(`<path d="M${Lx} ${Ay - lh}c22 36 22 ${2 * lh - 36} 0 ${2 * lh}" fill="none" stroke="var(--ink)" stroke-width="1.6"/>`);
  }
  [[-Math.abs(f), 'F'], [Math.abs(f), "F'"]].forEach(([fv, lab]) => {
    const x = X(fv);
    if (x > 16 && x < 644) {
      out.push(`<circle cx="${x}" cy="${Ay}" r="3.2" fill="var(--accent)"/>`);
      out.push(`<text x="${x}" y="${Ay + 18}" text-anchor="middle" font-family="var(--mono)" font-size="9" fill="var(--accent)">${lab}</text>`);
    }
  });
  out.push(`<circle cx="${Lx}" cy="${Ay}" r="3" fill="var(--ink)"/><text x="${Lx + 7}" y="${Ay - 9}" font-family="var(--mono)" font-size="9" fill="var(--ink-3)">O</text>`);
  // object
  const bx = X(-d), by = Y(h);
  out.push(`<path d="M${bx} ${Ay}V${by}" stroke="var(--ink)" stroke-width="2.6"/>`);
  out.push(`<path d="M${bx - 5} ${by + 10}l5 -10 5 10z" fill="var(--ink)"/>`);
  out.push(`<text x="${bx}" y="${Ay + 30}" text-anchor="middle" font-family="var(--mono)" font-size="9" fill="var(--ink)">A</text>`);
  out.push(`<text x="${bx - 11}" y="${by + 4}" text-anchor="end" font-family="var(--mono)" font-size="9" fill="var(--ink)">B</text>`);
  // rays
  const far = span * 1.02;
  out.push(`<path d="M${bx} ${by}H${Lx}L${X(far)} ${Y(h - h * far / f)}" fill="none" stroke="var(--green)" stroke-width="1.1" opacity=".85"/>`);
  out.push(`<path d="M${bx} ${by}L${X(far)} ${Y(-h * far / d)}" fill="none" stroke="var(--green)" stroke-width="1.1" opacity=".85"/>`);
  if (!real) {
    out.push(`<path d="M${Lx} ${by}L${X(dp)} ${Y(hp)}" stroke="var(--green)" stroke-width="1" stroke-dasharray="4 4" opacity=".7" fill="none"/>`);
    out.push(`<path d="M${Lx} ${Ay}L${X(dp)} ${Y(hp)}" stroke="var(--green)" stroke-width="1" stroke-dasharray="4 4" opacity=".7" fill="none"/>`);
  }
  // image
  const ix = X(dp), iy = Y(hp);
  if (ix > 8 && ix < 652) {
    out.push(`<path d="M${ix} ${Ay}V${iy}" stroke="var(--accent)" stroke-width="2.2"${real ? '' : ' stroke-dasharray="6 4"'}/>`);
    out.push(`<path d="M${ix - 5} ${iy + (hp > 0 ? 10 : -10)}l5 ${hp > 0 ? -10 : 10} 5 ${hp > 0 ? 10 : -10}z" fill="var(--accent)"/>`);
    out.push(`<text x="${ix}" y="${Ay + 30}" text-anchor="middle" font-family="var(--mono)" font-size="9" fill="var(--accent)">A'</text>`);
    out.push(`<text x="${ix + 9}" y="${iy + 4}" font-family="var(--mono)" font-size="9" fill="var(--accent)">B'</text>`);
  }
  out.push(`<text x="${(bx + Lx) / 2}" y="${Ay + 62}" text-anchor="middle" font-family="var(--mono)" font-size="9" fill="var(--ink-3)">d = ${f2(d)} cm</text>`);
  if (isFinite(dp)) out.push(`<text x="${(Lx + ix) / 2}" y="${Ay + 62}" text-anchor="middle" font-family="var(--mono)" font-size="9" fill="var(--accent)">d' = ${f2(dp)} cm</text>`);
  return `<svg viewBox="0 0 ${W} ${Hh}" class="calc-svg" role="img" aria-label="Dựng ảnh qua thấu kính">${out.join('')}</svg>`;
}

/* ---------- motion diagram ---------- */
function svgMeet(x1, x2, v1, v2, same, t, pos) {
  const W = 660, Ay = 110, left = 40, right = 620;
  const lo = Math.min(x1, x2, pos) - 5, hi = Math.max(x1, x2, pos) + 5;
  const X = m => left + (m - lo) / (hi - lo) * (right - left);
  const out = [];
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

/* ---------- buoyancy diagram ---------- */
function svgArch(sub, state, P, FA) {
  const out = [];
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

/* =========================================================
   SOLVERS
   ========================================================= */
const S = {};

const push = (arr, h, f, c) => arr.push({ h, f, c });

/* ---------- 1. circuit ---------- */
S.el_circuit = {
  cat: 'el', name: 'Mạch điện: tính I, U, P', tag: 'Nối tiếp · song song · hỗn hợp',
  desc: 'Chọn sơ đồ, nhập số liệu — máy tính điện trở tương đương, dòng qua từng nhánh, công suất và vẽ lại mạch.',
  fields: [
    { k: 'topology', l: 'Sơ đồ mạch', type: 'tiles', opts: [['ser', 'Nối tiếp'], ['par', 'Song song'], ['mixA', '(R₁ nt R₂) // R₃'], ['mixB', 'R₁ nt (R₂ // R₃)']], v: 'ser' },
    { k: 'U', l: 'Hiệu điện thế nguồn', u: 'V', v: 12 },
    { k: 'r', l: 'Điện trở trong (bỏ trống = 0)', u: 'Ω', v: 0 },
    { k: 'R1', l: 'R₁', u: 'Ω', v: 6 },
    { k: 'R2', l: 'R₂', u: 'Ω', v: 6 },
    { k: 'R3', l: 'R₃ (chỉ dùng cho sơ đồ có R₃)', u: 'Ω', v: 6 }
  ],
  run(v) {
    const t = v.topology, r = +v.r || 0;
    const R1 = +v.R1, R2 = +v.R2, R3 = +v.R3;
    const out = [], st = [];
    let Rt, branches = [];
    if (t === 'ser') {
      const R = R3 > 0 ? R1 + R2 + R3 : R1 + R2;
      Rt = R + r;
      const fR = (R3 > 0 ? 'R = R₁ + R₂ + R₃' : 'R = R₁ + R₂') + (r ? ' + r' : '');
      push(st, 'Bước 1 · Điện trở tương đương', fR, `R = ${R3 > 0 ? `${R1} + ${R2} + ${R3}` : `${R1} + ${R2}`}${r ? ` + ${r}` : ''} = ${f2(Rt)} Ω`);
      const I = v.U / Rt;
      push(st, 'Bước 2 · Cường độ dòng điện', 'I = U / R', `I = ${v.U} / ${f2(Rt)} = ${f3(I)} A`);
      branches = [{ k: 'I', l: 'Dòng toàn mạch', v: I, u: 'A' }];
      const list = R3 > 0 ? [R1, R2, R3] : [R1, R2];
      list.forEach((R, i) => {
        const U = I * R;
        out.push({ l: `U${sub(i + 1)}`, v: U, u: 'V' });
        out.push({ l: `P${sub(i + 1)}`, v: I * I * R, u: 'W' });
        branches.push({ k: `U${sub(i + 1)}`, l: `Hiệu điện thế R${sub(i + 1)}`, v: U, u: 'V' });
      });
      if (r) push(st, 'Bước 3 · Độ giảm thế trên nguồn', 'U_nguồn = I·r', `${f3(I)} · ${r} = ${f3(I * r)} V · hiệu suất ${f2(I * (Rt - r) / v.U * 100, 1)}%`);
      out.unshift({ l: 'R tương đương', v: Rt, u: 'Ω' }, { l: 'I toàn mạch', v: I, u: 'A' }, { l: 'Công suất toàn mạch', v: v.U * I, u: 'W' });
      return { out, steps: st, draw: { type: 'circuit', topology: t }, branches };
    }
    if (t === 'par') {
      const list = R3 > 0 ? [R1, R2, R3] : [R1, R2];
      const Rp = 1 / list.reduce((a, R) => a + 1 / R, 0);
      Rt = Rp + r;
      push(st, 'Bước 1 · Điện trở tương đương', list.length === 3 ? '1/R = 1/R₁ + 1/R₂ + 1/R₃' : '1/R = 1/R₁ + 1/R₂', `1/R = ${list.map(R => `1/${R}`).join(' + ')} ⇒ R = ${f2(Rp)} Ω`);
      const I = v.U / Rt;
      const Up = I * Rp;
      push(st, 'Bước 2 · Dòng toàn mạch', 'I = U / (R + r)', `I = ${v.U} / ${f2(Rt)} = ${f3(I)} A`);
      push(st, 'Bước 3 · Hiệu điện thế hai đầu mạch song song', 'U' + '‖' + ' = I·R', `U = ${f3(I)} · ${f2(Rp)} = ${f3(Up)} V`);
      list.forEach((R, i) => {
        out.push({ l: `I${sub(i + 1)}`, v: Up / R, u: 'A' });
        branches.push({ k: `I${sub(i + 1)}`, l: `Dòng qua R${sub(i + 1)}`, v: Up / R, u: 'A' });
      });
      out.unshift({ l: 'R tương đương', v: Rt, u: 'Ω' }, { l: 'I toàn mạch', v: I, u: 'A' }, { l: 'U hai nhánh', v: Up, u: 'V' });
      return { out, steps: st, draw: { type: 'circuit', topology: t }, branches };
    }
    if (t === 'mixA') { // (R1 nt R2) // R3
      const R12 = R1 + R2;
      const Rp = R12 * R3 / (R12 + R3);
      Rt = Rp + r;
      push(st, 'Bước 1 · Nhánh trên mắc nối tiếp', 'R₁₂ = R₁ + R₂', `R₁₂ = ${R1} + ${R2} = ${f2(R12)} Ω`);
      push(st, 'Bước 2 · Hai nhánh song song', 'R = R₁₂·R₃ / (R₁₂ + R₃)', `R = ${f2(R12)}·${R3} / (${f2(R12)} + ${R3}) = ${f2(Rp)} Ω`);
      const I = v.U / Rt, Up = I * Rp;
      push(st, 'Bước 3 · Dòng và hiệu điện thế', 'I = U/R_tđ ; U‖ = I·R', `I = ${f3(I)} A · U‖ = ${f3(Up)} V`);
      const I12 = Up / R12, I3 = Up / R3;
      out.push({ l: 'R tương đương', v: Rt, u: 'Ω' }, { l: 'I toàn mạch', v: I, u: 'A' }, { l: 'U hai nhánh', v: Up, u: 'V' },
        { l: 'I qua R₁ = I qua R₂', v: I12, u: 'A' }, { l: 'I qua R₃', v: I3, u: 'A' },
        { l: 'U₁', v: I12 * R1, u: 'V' }, { l: 'U₂', v: I12 * R2, u: 'V' }, { l: 'P toàn mạch', v: v.U * I, u: 'W' });
      branches = [{ k: 'I₁₂', l: 'Nhánh R₁ nt R₂', v: I12, u: 'A' }, { k: 'I₃', l: 'Nhánh R₃', v: I3, u: 'A' }];
      return { out, steps: st, draw: { type: 'circuit', topology: t }, branches };
    }
    // mixB: R1 nt (R2 // R3)
    const R23 = R2 * R3 / (R2 + R3);
    Rt = R1 + R23 + r;
    push(st, 'Bước 1 · Nhánh song song', 'R₂₃ = R₂·R₃/(R₂+R₃)', `R₂₃ = ${R2}·${R3}/(${R2}+${R3}) = ${f2(R23)} Ω`);
    push(st, 'Bước 2 · Điện trở toàn mạch', 'R = R₁ + R₂₃' + (r ? ' + r' : ''), `R = ${R1} + ${f2(R23)}${r ? ` + ${r}` : ''} = ${f2(Rt)} Ω`);
    const I = v.U / Rt, U23 = I * R23;
    push(st, 'Bước 3 · Dòng và hiệu điện thế', 'I = U/R ; U₂₃ = I·R₂₃', `I = ${f3(I)} A · U₂₃ = ${f3(U23)} V`);
    out.push({ l: 'R tương đương', v: Rt, u: 'Ω' }, { l: 'I toàn mạch', v: I, u: 'A' }, { l: 'U₁', v: I * R1, u: 'V' },
      { l: 'U₂ = U₃', v: U23, u: 'V' }, { l: 'I₂', v: U23 / R2, u: 'A' }, { l: 'I₃', v: U23 / R3, u: 'A' },
      { l: 'P toàn mạch', v: v.U * I, u: 'W' });
    branches = [{ k: 'I', l: 'Dòng chính', v: I, u: 'A' }, { k: 'I₂', l: 'Nhánh R₂', v: U23 / R2, u: 'A' }, { k: 'I₃', l: 'Nhánh R₃', v: U23 / R3, u: 'A' }];
    return { out, steps: st, draw: { type: 'circuit', topology: t }, branches };
  }
};

/* ---------- 2. power + energy ---------- */
S.el_power = {
  cat: 'el', name: 'Công suất · điện năng · nhiệt lượng', tag: 'P = I²R, A = P·t, Q = I²Rt',
  desc: 'Nhập R, I, thời gian — tính công suất, điện năng tiêu thụ và nhiệt lượng toả ra.',
  fields: [{ k: 'R', l: 'Điện trở', u: 'Ω', v: 20 }, { k: 'I', l: 'Cường độ dòng điện', u: 'A', v: 1.5 }, { k: 't', l: 'Thời gian', u: 'phút', v: 30 }],
  run(v) {
    const t = v.t * 60, P = v.I * v.I * v.R, A = P * t, Q = A;
    return {
      out: [{ l: 'Công suất', v: P, u: 'W' }, { l: 'Điện năng A', v: A, u: 'J' }, { l: 'Điện năng', v: A / 3600000, u: 'kWh' }, { l: 'Nhiệt lượng', v: Q, u: 'J' }],
      steps: [
        { h: 'Bước 1 · Công suất', f: 'P = I²·R', c: `P = ${f2(v.I)}² · ${v.R} = ${f2(P)} W` },
        { h: 'Bước 2 · Đổi thời gian', f: 't = phút × 60', c: `t = ${v.t} · 60 = ${f2(t)} s` },
        { h: 'Bước 3 · Điện năng', f: 'A = P·t = U·I·t', c: `A = ${f2(P)} · ${f2(t)} = ${f2(A)} J = ${f3(A / 3600000)} kWh` },
        { h: 'Bước 4 · Nhiệt lượng', f: 'Q = I²Rt', c: `Q = ${f2(Q)} J` }
      ]
    };
  }
};

S.el_cost = {
  cat: 'el', name: 'Tiền điện hằng tháng', tag: 'kWh · đơn giá',
  desc: 'Nhập công suất và số giờ dùng mỗi ngày để ra số kWh và số tiền.',
  fields: [{ k: 'P', l: 'Công suất thiết bị', u: 'W', v: 1000 }, { k: 'h', l: 'Số giờ/ngày', u: 'h', v: 4 }, { k: 'n', l: 'Số ngày', u: 'ngày', v: 30 }, { k: 'price', l: 'Đơn giá', u: 'đ/kWh', v: 3500 }],
  run(v) {
    const kwh = v.P / 1000 * v.h * v.n, money = kwh * v.price;
    return {
      out: [{ l: 'Điện năng', v: kwh, u: 'kWh' }, { l: 'Số tiền', v: money, u: 'đ' }, { l: 'Mỗi ngày', v: v.P / 1000 * v.h * v.price, u: 'đ' }],
      steps: [
        { h: 'Bước 1 · Điện năng mỗi ngày', f: 'A = P·t', c: `A = ${f2(v.P / 1000)} kW · ${v.h} h = ${f3(v.P / 1000 * v.h)} kWh` },
        { h: 'Bước 2 · Cả chu kỳ', f: 'A_tổng = A·n', c: `${f3(v.P / 1000 * v.h)} · ${v.n} = ${f2(kwh)} kWh` },
        { h: 'Bước 3 · Tiền', f: 'T = A · đơn giá', c: `${f2(kwh)} · ${v.price} = ${Math.round(money).toLocaleString('vi-VN')} đ` }
      ]
    };
  }
};

/* ---------- 3. lens ---------- */
S.quang_lens = {
  cat: 'quang', name: 'Thấu kính: ảnh cách bao xa, cao bao nhiêu', tag: 'd′ = df/(d − f)',
  desc: 'Chọn thấu kính, nhập f, d, chiều cao vật — máy dựng ảnh và vẽ hình theo tỉ lệ.',
  fields: [
    { k: 'type', l: 'Loại thấu kính', type: 'tiles', opts: [['conv', 'Hội tụ (f > 0)'], ['div', 'Phân kì (f < 0)']], v: 'conv' },
    { k: 'f', l: 'Tiêu cự |f|', u: 'cm', v: 12 },
    { k: 'd', l: 'Khoảng cách vật – kính d', u: 'cm', v: 30 },
    { k: 'h', l: 'Chiều cao vật', u: 'cm', v: 3 }
  ],
  run(v) {
    const f = v.type === 'div' ? -Math.abs(v.f) : Math.abs(v.f);
    const d = v.d, dp = d * f / (d - f), k = -dp / d, hp = k * v.h;
    const real = dp > 0;
    const st = [], out = [];
    push(st, 'Bước 1 · Công thức thấu kính', '1/f = 1/d + 1/d′', `1/${f2(f)} = 1/${f2(d)} + 1/d′`);
    push(st, 'Bước 2 · Giải ra d′', 'd′ = d·f/(d − f)', `d′ = ${f2(d)}·${f2(f)}/(${f2(d)} − ${f2(f)}) = ${f2(dp)} cm`);
    push(st, 'Bước 3 · Độ phóng đại', '|k| = |d′|/d', `|k| = ${f2(Math.abs(dp))}/${f2(d)} = ${f2(Math.abs(k))}`);
    push(st, 'Bước 4 · Chiều cao ảnh', 'h′ = |k|·h', `h′ = ${f2(Math.abs(k))} · ${f2(v.h)} = ${f2(Math.abs(hp))} cm`);
    push(st, 'Bước 5 · Kết luận', 'Tính chất ảnh', real ? 'Ảnh thật, ngược chiều với vật, hứng được trên màn' : (f > 0 ? 'Ảnh ảo, cùng chiều, lớn hơn vật (vật trong tiêu cự)' : 'Ảnh ảo, cùng chiều, nhỏ hơn vật'));
    out.push({ l: 'd′', v: dp, u: 'cm' }, { l: 'h′', v: Math.abs(hp), u: 'cm' }, { l: 'Độ phóng đại |k|', v: Math.abs(k), u: '×' },
      { l: 'Tính chất', v: real ? 'thật, ngược chiều' : 'ảo, cùng chiều', u: '', text: true });
    return { out, steps: st, draw: { type: 'lens', f, d, h: v.h, kind: v.type }, note: real ? 'Ảnh thật nằm cùng phía bên kia kính so với vật.' : 'Ảnh ảo cùng phía với vật — vẽ bằng nét đứt.' };
  }
};

S.quang_findf = {
  cat: 'quang', name: 'Tìm tiêu cự khi biết vật và ảnh', tag: '1/f = 1/d + 1/d′',
  desc: 'Nhập khoảng cách vật và ảnh (ảnh ảo nhập d′ âm) để ra tiêu cự và độ phóng đại.',
  fields: [{ k: 'd', l: 'd (vật → kính)', u: 'cm', v: 30 }, { k: 'dp', l: "d′ (kính → ảnh, ảo thì nhập số âm)", u: 'cm', v: 20 }, { k: 'h', l: 'Chiều cao vật', u: 'cm', v: 2 }],
  run(v) {
    const f = 1 / (1 / v.d + 1 / v.dp), k = -v.dp / v.d;
    return {
      out: [{ l: 'Tiêu cự f', v: f, u: 'cm' }, { l: 'Loại kính', v: f > 0 ? 'hội tụ' : 'phân kì', u: '', text: true }, { l: '|k|', v: Math.abs(k), u: '×' }, { l: 'h′', v: Math.abs(k * v.h), u: 'cm' }],
      steps: [
        { h: 'Bước 1 · Công thức', f: '1/f = 1/d + 1/d′', c: `1/f = 1/${v.d} + 1/${v.dp}` },
        { h: 'Bước 2 · Tính f', f: 'f = d·d′/(d + d′)', c: `f = ${f2(f)} cm ⇒ ${f > 0 ? 'thấu kính hội tụ' : 'thấu kính phân kì'}` },
        { h: 'Bước 3 · Độ phóng đại', f: '|k| = |d′|/d', c: `|k| = ${f2(Math.abs(k))} ⇒ h′ = ${f2(Math.abs(k * v.h))} cm` }
      ],
      draw: { type: 'lens', f, d: v.d, h: v.h, kind: f > 0 ? 'conv' : 'div' }
    };
  }
};

/* ---------- 4. motion ---------- */
S.co_meet = {
  cat: 'co', name: 'Hai vật chuyển động gặp nhau', tag: 'cùng chiều · ngược chiều',
  desc: 'Nhập vị trí xuất phát và tốc độ — máy tính thời điểm gặp, quãng đường mỗi vật, vẽ trục toạ độ.',
  fields: [
    { k: 'mode', l: 'Chiều chuyển động', type: 'tiles', opts: [['opp', 'Ngược chiều'], ['same', 'Cùng chiều (đuổi nhau)']], v: 'opp' },
    { k: 'x1', l: 'Vị trí vật 1', u: 'm', v: 0 },
    { k: 'x2', l: 'Vị trí vật 2', u: 'm', v: 120 },
    { k: 'v1', l: 'Tốc độ vật 1', u: 'm/s', v: 6 },
    { k: 'v2', l: 'Tốc độ vật 2', u: 'm/s', v: 4 }
  ],
  run(v) {
    const same = v.mode === 'same';
    const rel = same ? Math.abs(v.v2 - v.v1) : v.v1 + v.v2;
    const gap = Math.abs(v.x2 - v.x1);
    const t = rel > 0 ? gap / rel : Infinity;
    const s1 = v.v1 * t, s2 = v.v2 * t;
    const meet = same ? v.x1 + s1 : (v.x1 < v.x2 ? v.x1 + s1 : v.x1 - s1);
    const st = [];
    push(st, 'Bước 1 · Khoảng cách ban đầu', 'Δx = |x₂ − x₁|', `Δx = ${f2(gap)} m`);
    push(st, 'Bước 2 · Tốc độ tương đối', same ? 'v_rel = |v₂ − v₁|' : 'v_rel = v₁ + v₂', `v_rel = ${same ? `|${v.v2} − ${v.v1}|` : `${v.v1} + ${v.v2}`} = ${f2(rel)} m/s`);
    push(st, 'Bước 3 · Thời gian gặp', 't = Δx / v_rel', `t = ${f2(gap)} / ${f2(rel)} = ${f2(t, 2)} s${ok(t) && t > 90 ? ` ≈ ${f2(t / 60, 1)} phút` : ''}`);
    push(st, 'Bước 4 · Chỗ gặp', 'x_gặp = x₁ ± v₁·t', `x_gặp = ${f2(meet, 1)} m · vật 1 đi ${f2(s1, 1)} m, vật 2 đi ${f2(s2, 1)} m`);
    return {
      out: [{ l: 'Thời gian gặp', v: t, u: 's' }, { l: 'Chỗ gặp', v: meet, u: 'm' }, { l: 'Quãng đường vật 1', v: s1, u: 'm' }, { l: 'Quãng đường vật 2', v: s2, u: 'm' }],
      steps: st, draw: { type: 'meet', x1: v.x1, x2: v.x2, v1: v.v1, v2: v.v2, same, t, pos: meet }
    };
  }
};

S.co_avg = {
  cat: 'co', name: 'Tốc độ trung bình nhiều đoạn', tag: 'v_tb = Σs / Σt',
  desc: 'Nhập quãng đường và thời gian của hai đoạn — ra tốc độ trung bình cả hành trình.',
  fields: [{ k: 's1', l: 'Quãng đường 1', u: 'm', v: 300 }, { k: 't1', l: 'Thời gian 1', u: 's', v: 60 }, { k: 's2', l: 'Quãng đường 2', u: 'm', v: 600 }, { k: 't2', l: 'Thời gian 2', u: 's', v: 120 }],
  run(v) {
    const s = v.s1 + v.s2, t = v.t1 + v.t2, avg = s / t;
    return {
      out: [{ l: 'Tổng quãng đường', v: s, u: 'm' }, { l: 'Tổng thời gian', v: t, u: 's' }, { l: 'Tốc độ trung bình', v: avg, u: 'm/s' }, { l: 'Đổi ra', v: avg * 3.6, u: 'km/h' }],
      steps: [
        { h: 'Bước 1 · Cộng quãng đường', f: 's = s₁ + s₂', c: `s = ${v.s1} + ${v.s2} = ${f2(s)} m` },
        { h: 'Bước 2 · Cộng thời gian', f: 't = t₁ + t₂', c: `t = ${v.t1} + ${v.t2} = ${f2(t)} s` },
        { h: 'Bước 3 · Tốc độ trung bình', f: 'v_tb = s/t', c: `v_tb = ${f2(avg, 2)} m/s = ${f2(avg * 3.6, 2)} km/h` }
      ],
      note: 'Tốc độ trung bình không phải trung bình cộng của hai tốc độ.'
    };
  }
};

S.co_work = {
  cat: 'co', name: 'Công và công suất', tag: 'A = F·s·cos α',
  desc: 'Nhập lực, quãng đường, góc hợp và thời gian để ra công, công suất.',
  fields: [{ k: 'F', l: 'Lực kéo', u: 'N', v: 50 }, { k: 's', l: 'Quãng đường', u: 'm', v: 20 }, { k: 'a', l: 'Góc so với phương chuyển động', u: '°', v: 0 }, { k: 't', l: 'Thời gian', u: 's', v: 10 }],
  run(v) {
    const rad = v.a * Math.PI / 180, A = v.F * v.s * Math.cos(rad), P = A / v.t;
    return {
      out: [{ l: 'Công A', v: A, u: 'J' }, { l: 'Công suất P', v: P, u: 'W' }, { l: 'Công suất', v: P / 1000, u: 'kW' }],
      steps: [
        { h: 'Bước 1 · Công', f: 'A = F·s·cos α', c: `A = ${v.F} · ${v.s} · cos ${v.a}° = ${f2(A)} J` },
        { h: 'Bước 2 · Công suất', f: 'P = A/t', c: `P = ${f2(A)} / ${v.t} = ${f2(P)} W` }
      ],
      draw: null
    };
  }
};

S.co_incline = {
  cat: 'co', name: 'Mặt phẳng nghiêng: lực, hiệu suất', tag: 'H = A_ci / A_tp',
  desc: 'Nhập khối lượng, chiều cao, chiều dài dốc và lực kéo thực tế.',
  fields: [{ k: 'm', l: 'Khối lượng', u: 'kg', v: 50 }, { k: 'h', l: 'Chiều cao dốc', u: 'm', v: 1.5 }, { k: 'l', l: 'Chiều dài dốc', u: 'm', v: 6 }, { k: 'F', l: 'Lực kéo thực tế', u: 'N', v: 150 }],
  run(v) {
    const P = 10 * v.m, Ac = P * v.h, At = v.F * v.l, H = At ? Ac / At * 100 : 0, Fms = (At - Ac) / v.l;
    return {
      out: [{ l: 'Trọng lượng', v: P, u: 'N' }, { l: 'Công có ích', v: Ac, u: 'J' }, { l: 'Công toàn phần', v: At, u: 'J' }, { l: 'Hiệu suất', v: H, u: '%' }, { l: 'Lực ma sát', v: Fms, u: 'N' }],
      steps: [
        { h: 'Bước 1 · Trọng lượng', f: 'P = 10m', c: `P = 10 · ${v.m} = ${f2(P)} N` },
        { h: 'Bước 2 · Công có ích', f: 'A_ci = P·h', c: `A_ci = ${f2(P)} · ${v.h} = ${f2(Ac)} J` },
        { h: 'Bước 3 · Công toàn phần', f: 'A_tp = F·l', c: `A_tp = ${v.F} · ${v.l} = ${f2(At)} J` },
        { h: 'Bước 4 · Hiệu suất', f: 'H = A_ci/A_tp', c: `H = ${f2(Ac)}/${f2(At)} = ${f2(H, 1)}%` },
        { h: 'Bước 5 · Lực ma sát', f: 'F_ms = (A_tp − A_ci)/l', c: `F_ms = ${f2(Fms)} N` }
      ]
    };
  }
};

S.co_arch = {
  cat: 'co', name: 'Lực đẩy Archimedes: chìm, nổi, lơ lửng', tag: 'F_A = d_lỏng·V',
  desc: 'Nhập thể tích, trọng lượng riêng của vật và của chất lỏng — máy xét trạng thái và vẽ sơ đồ lực.',
  fields: [{ k: 'V', l: 'Thể tích vật', u: 'cm³', v: 500 }, { k: 'dv', l: 'Trọng lượng riêng của vật', u: 'N/m³', v: 7800 }, { k: 'dl', l: 'Trọng lượng riêng chất lỏng', u: 'N/m³', v: 10000 }],
  run(v) {
    const V = v.V / 1e6, P = v.dv * V, FA = v.dl * V;
    const state = P > FA ? 'vật chìm xuống' : (P < FA ? 'vật nổi' : 'lơ lửng');
    const sub = Math.min(1, v.dv / v.dl);
    const st = [
      { h: 'Bước 1 · Đổi thể tích', f: 'V = cm³ / 10⁶', c: `V = ${v.V} cm³ = ${f3(V)} m³` },
      { h: 'Bước 2 · Trọng lượng', f: 'P = d_vật·V', c: `P = ${v.dv}·${f3(V)} = ${f2(P)} N` },
      { h: 'Bước 3 · Lực đẩy', f: 'F_A = d_lỏng·V', c: `F_A = ${v.dl}·${f3(V)} = ${f2(FA)} N` },
      { h: 'Bước 4 · So sánh', f: 'P với F_A', c: `P ${P > FA ? '>' : P < FA ? '<' : '='} F_A ⇒ ${state}` }
    ];
    if (P < FA) st.push({ h: 'Bước 5 · Phần chìm', f: 'V_chìm = P/d_lỏng', c: `V_chìm = ${f2(P / v.dl * 1e6)} cm³ (${f2(P / FA * 100, 1)}% thể tích)` });
    return {
      out: [{ l: 'Trọng lượng P', v: P, u: 'N' }, { l: 'Lực đẩy F_A', v: FA, u: 'N' }, { l: 'Trạng thái', v: state, u: '', text: true }, { l: 'Lực cần giữ thêm', v: Math.abs(P - FA), u: 'N' }],
      steps: st, draw: { type: 'arch', sub, state, P, FA }
    };
  }
};

S.co_press = {
  cat: 'co', name: 'Áp suất chất rắn và chất lỏng', tag: 'p = F/S · p = d·h',
  desc: 'Tính áp suất do một vật đè lên mặt sàn, hoặc áp suất tại độ sâu h trong chất lỏng.',
  fields: [{ k: 'F', l: 'Áp lực', u: 'N', v: 400 }, { k: 'S', l: 'Diện tích tiếp xúc', u: 'cm²', v: 80 }, { k: 'd', l: 'Trọng lượng riêng chất lỏng', u: 'N/m³', v: 10000 }, { k: 'h', l: 'Độ sâu', u: 'm', v: 0.8 }],
  run(v) {
    const S = v.S / 1e4, p = v.F / S, pl = v.d * v.h;
    return {
      out: [{ l: 'Áp suất rắn p', v: p, u: 'Pa' }, { l: 'Áp suất lỏng tại h', v: pl, u: 'Pa' }, { l: 'Tổng', v: p + pl, u: 'Pa' }],
      steps: [
        { h: 'Bước 1 · Đổi diện tích', f: 'S = cm² / 10⁴', c: `S = ${v.S} cm² = ${f3(S)} m²` },
        { h: 'Bước 2 · Áp suất chất rắn', f: 'p = F/S', c: `p = ${v.F}/${f3(S)} = ${f2(p)} Pa` },
        { h: 'Bước 3 · Áp suất chất lỏng', f: 'p = d·h', c: `p = ${v.d}·${v.h} = ${f2(pl)} Pa` }
      ]
    };
  }
};

/* ---------- 5. heat ---------- */
S.nhiet_q = {
  cat: 'nhiet', name: 'Nhiệt lượng thu vào / toả ra', tag: 'Q = m·c·Δt',
  desc: 'Nhập khối lượng, nhiệt dung riêng và độ tăng nhiệt độ.',
  fields: [{ k: 'm', l: 'Khối lượng', u: 'kg', v: 2 }, { k: 'c', l: 'Nhiệt dung riêng', u: 'J/kg.K', v: 4200 }, { k: 't1', l: 'Nhiệt độ đầu', u: '°C', v: 25 }, { k: 't2', l: 'Nhiệt độ cuối', u: '°C', v: 100 }],
  run(v) {
    const dt = v.t2 - v.t1, Q = v.m * v.c * dt;
    return {
      out: [{ l: 'Δt', v: dt, u: 'K' }, { l: 'Nhiệt lượng |Q|', v: Math.abs(Q), u: 'J' }, { l: 'Đổi ra', v: Math.abs(Q) / 1000, u: 'kJ' }],
      steps: [
        { h: 'Bước 1 · Độ biến thiên nhiệt độ', f: 'Δt = t₂ − t₁', c: `Δt = ${v.t2} − ${v.t1} = ${f2(dt)} K` },
        { h: 'Bước 2 · Nhiệt lượng', f: 'Q = m·c·Δt', c: `Q = ${v.m}·${v.c}·${f2(dt)} = ${f2(Math.abs(Q))} J` },
        { h: 'Bước 3 · Kết luận', f: 'Thu hay toả', c: Q > 0 ? 'Vật thu nhiệt (nóng lên)' : 'Vật toả nhiệt (nguội đi)' }
      ]
    };
  }
};

S.nhiet_mix = {
  cat: 'nhiet', name: 'Cân bằng nhiệt hai chất', tag: 'm₁c₁Δt₁ = m₂c₂Δt₂',
  desc: 'Trộn hai lượng nước (hoặc hai chất) — máy giải phương trình cân bằng nhiệt.',
  fields: [{ k: 'm1', l: 'Khối lượng 1', u: 'kg', v: 0.5 }, { k: 't1', l: 'Nhiệt độ 1', u: '°C', v: 100 }, { k: 'c1', l: 'Nhiệt dung riêng 1', u: 'J/kg.K', v: 4200 }, { k: 'm2', l: 'Khối lượng 2', u: 'kg', v: 1 }, { k: 't2', l: 'Nhiệt độ 2', u: '°C', v: 20 }, { k: 'c2', l: 'Nhiệt dung riêng 2', u: 'J/kg.K', v: 4200 }],
  run(v) {
    const t = (v.m1 * v.c1 * v.t1 + v.m2 * v.c2 * v.t2) / (v.m1 * v.c1 + v.m2 * v.c2);
    return {
      out: [{ l: 'Nhiệt độ cân bằng', v: t, u: '°C' }, { l: 'Nhiệt toả ra', v: v.m1 * v.c1 * Math.abs(v.t1 - t), u: 'J' }, { l: 'Nhiệt thu vào', v: v.m2 * v.c2 * Math.abs(t - v.t2), u: 'J' }],
      steps: [
        { h: 'Bước 1 · Phương trình cân bằng', f: 'm₁c₁(t₁ − t) = m₂c₂(t − t₂)', c: `${v.m1}·${v.c1}(${v.t1} − t) = ${v.m2}·${v.c2}(t − ${v.t2})` },
        { h: 'Bước 2 · Giải', f: 't = (m₁c₁t₁ + m₂c₂t₂)/(m₁c₁ + m₂c₂)', c: `t = ${f2(t, 2)} °C` },
        { h: 'Bước 3 · Kiểm tra', f: 'Q_toả = Q_thu', c: `Q = ${f2(v.m1 * v.c1 * Math.abs(v.t1 - t))} J` }
      ]
    };
  }
};

S.nhiet_fuel = {
  cat: 'nhiet', name: 'Đốt nhiên liệu đun nước', tag: 'Q = q·m ; H = Q_ci/Q_tp',
  desc: 'Nhập lượng nước, độ tăng nhiệt, năng suất toả nhiệt và hiệu suất bếp.',
  fields: [{ k: 'm', l: 'Khối lượng nước', u: 'kg', v: 3 }, { k: 'dt', l: 'Độ tăng nhiệt', u: 'K', v: 80 }, { k: 'q', l: 'Năng suất toả nhiệt', u: 'J/kg', v: 44000000 }, { k: 'H', l: 'Hiệu suất', u: '%', v: 40 }],
  run(v) {
    const Qi = v.m * 4200 * v.dt, Qt = Qi / (v.H / 100), mf = Qt / v.q;
    return {
      out: [{ l: 'Nhiệt có ích', v: Qi, u: 'J' }, { l: 'Nhiệt toàn phần', v: Qt, u: 'J' }, { l: 'Khối lượng nhiên liệu', v: mf, u: 'kg' }, { l: 'Đổi ra', v: mf * 1000, u: 'g' }],
      steps: [
        { h: 'Bước 1 · Nhiệt có ích', f: 'Q_ci = m·c·Δt', c: `Q_ci = ${v.m}·4200·${v.dt} = ${f2(Qi)} J` },
        { h: 'Bước 2 · Nhiệt toàn phần', f: 'Q_tp = Q_ci/H', c: `Q_tp = ${f2(Qi)}/${v.H / 100} = ${f2(Qt)} J` },
        { h: 'Bước 3 · Nhiên liệu', f: 'm = Q_tp/q', c: `m = ${f2(Qt)}/${v.q} = ${f3(mf)} kg` }
      ]
    };
  }
};

S.nhiet_joule = {
  cat: 'nhiet', name: 'Điện năng biến thành nhiệt', tag: 'Q = I²·R·t',
  desc: 'Tính nhiệt lượng dây dẫn toả ra và lượng nước đun được trong thời gian t.',
  fields: [{ k: 'I', l: 'Cường độ dòng điện', u: 'A', v: 2 }, { k: 'R', l: 'Điện trở dây', u: 'Ω', v: 50 }, { k: 't', l: 'Thời gian', u: 'phút', v: 10 }, { k: 'm', l: 'Khối lượng nước', u: 'kg', v: 1 }],
  run(v) {
    const t = v.t * 60, Q = v.I * v.I * v.R * t, dT = Q / (v.m * 4200);
    return {
      out: [{ l: 'Nhiệt lượng', v: Q, u: 'J' }, { l: 'Nước tăng thêm', v: dT, u: '°C' }, { l: 'Công suất toả', v: v.I * v.I * v.R, u: 'W' }],
      steps: [
        { h: 'Bước 1 · Công suất toả nhiệt', f: 'P = I²R', c: `P = ${v.I}²·${v.R} = ${f2(v.I * v.I * v.R)} W` },
        { h: 'Bước 2 · Nhiệt lượng', f: 'Q = P·t = I²Rt', c: `Q = ${f2(v.I * v.I * v.R)}·${f2(t)} = ${f2(Q)} J` },
        { h: 'Bước 3 · Nếu dùng đun nước', f: 'Δt = Q/(m·c)', c: `Δt = ${f2(dT)} °C (bỏ qua hao phí)` }
      ]
    };
  }
};

/* ---------- 6. electromagnetism ---------- */
S.tu_trans = {
  cat: 'tu', name: 'Máy biến áp', tag: 'U₁/U₂ = n₁/n₂',
  desc: 'Nhập hiệu điện thế và số vòng hai cuộn — ra hiệu điện thế thứ cấp và dòng điện.',
  fields: [{ k: 'U1', l: 'Hiệu điện thế cuộn sơ cấp', u: 'V', v: 220 }, { k: 'n1', l: 'Số vòng sơ cấp', u: 'vòng', v: 4400 }, { k: 'n2', l: 'Số vòng thứ cấp', u: 'vòng', v: 220 }, { k: 'P', l: 'Công suất (bỏ trống nếu không cần)', u: 'W', v: 0 }],
  run(v) {
    const U2 = v.U1 * v.n2 / v.n1, out = [{ l: 'U₂', v: U2, u: 'V' }, { l: 'Tỉ số', v: v.n1 / v.n2, u: 'lần' }, { l: 'Máy', v: v.n1 > v.n2 ? 'hạ thế' : 'tăng thế', u: '', text: true }];
    const st = [
      { h: 'Bước 1 · Công thức', f: 'U₁/U₂ = n₁/n₂', c: `${v.U1}/U₂ = ${v.n1}/${v.n2}` },
      { h: 'Bước 2 · Suy ra U₂', f: 'U₂ = U₁·n₂/n₁', c: `U₂ = ${v.U1}·${v.n2}/${v.n1} = ${f2(U2)} V` },
      { h: 'Bước 3 · Kết luận', f: 'So sánh n₁, n₂', c: `n₁ ${v.n1 > v.n2 ? '>' : v.n1 < v.n2 ? '<' : '='} n₂ ⇒ máy ${v.n1 > v.n2 ? 'hạ thế' : 'tăng thế'}` }
    ];
    if (v.P > 0) {
      out.push({ l: 'I₁', v: v.P / v.U1, u: 'A' }, { l: 'I₂', v: v.P / U2, u: 'A' });
      st.push({ h: 'Bước 4 · Dòng điện (lý tưởng)', f: 'P = U₁I₁ = U₂I₂', c: `I₁ = ${f3(v.P / v.U1)} A · I₂ = ${f3(v.P / U2)} A` });
    }
    return { out, steps: st, draw: { type: 'coil', n1: v.n1, n2: v.n2 } };
  }
};

S.tu_loss = {
  cat: 'tu', name: 'Hao phí truyền tải điện', tag: 'P_hp = P²·R/U²',
  desc: 'Nhập công suất truyền đi, hiệu điện thế đường dây, điện trở dây — ra công suất hao phí.',
  fields: [{ k: 'P', l: 'Công suất truyền đi', u: 'kW', v: 100 }, { k: 'U', l: 'Hiệu điện thế đường dây', u: 'kV', v: 10 }, { k: 'R', l: 'Điện trở dây dẫn', u: 'Ω', v: 5 }],
  run(v) {
    const P = v.P * 1000, U = v.U * 1000, hp = P * P * v.R / (U * U);
    return {
      out: [{ l: 'Công suất hao phí', v: hp, u: 'W' }, { l: 'Tỉ lệ hao phí', v: hp / P * 100, u: '%' }, { l: 'Hiệu suất truyền tải', v: (1 - hp / P) * 100, u: '%' }],
      steps: [
        { h: 'Bước 1 · Đổi đơn vị', f: '1 kW = 1000 W ; 1 kV = 1000 V', c: `P = ${f2(P)} W · U = ${f2(U)} V` },
        { h: 'Bước 2 · Công suất hao phí', f: 'P_hp = P²R/U²', c: `P_hp = ${f2(P)}²·${v.R}/${f2(U)}² = ${f2(hp)} W` },
        { h: 'Bước 3 · Hiệu suất', f: 'H = 1 − P_hp/P', c: `H = ${f2((1 - hp / P) * 100, 2)}%` },
        { h: 'Bước 4 · Nhận xét', f: 'Tăng U gấp k ⇒ hao phí giảm k²', c: 'Muốn giảm hao phí, tăng hiệu điện thế truyền tải là cách hiệu quả nhất.' }
      ]
    };
  }
};

S.tu_force = {
  cat: 'tu', name: 'Lực điện từ lên đoạn dây', tag: 'F = B·I·l·sin α',
  desc: 'Nhập cảm ứng từ, dòng điện, chiều dài đoạn dây và góc hợp.',
  fields: [{ k: 'B', l: 'Cảm ứng từ', u: 'T', v: 0.5 }, { k: 'I', l: 'Cường độ dòng điện', u: 'A', v: 2 }, { k: 'l', l: 'Chiều dài đoạn dây', u: 'cm', v: 10 }, { k: 'a', l: 'Góc hợp', u: '°', v: 90 }],
  run(v) {
    const l = v.l / 100, F = v.B * v.I * l * Math.sin(v.a * Math.PI / 180);
    return {
      out: [{ l: 'Chiều dài', v: l, u: 'm' }, { l: 'Lực điện từ F', v: F, u: 'N' }],
      steps: [
        { h: 'Bước 1 · Đổi chiều dài', f: 'l = cm/100', c: `l = ${v.l} cm = ${f2(l)} m` },
        { h: 'Bước 2 · Lực điện từ', f: 'F = B·I·l·sin α', c: `F = ${v.B}·${v.I}·${f2(l)}·sin ${v.a}° = ${f3(F)} N` },
        { h: 'Bước 3 · Chiều lực', f: 'Quy tắc bàn tay trái', c: 'Đặt bàn tay trái sao cho đường sức xuyên vào lòng bàn tay, chiều từ cổ tay đến ngón tay là chiều dòng điện, ngón tay cái choãi 90° chỉ chiều lực.' }
      ]
    };
  }
};

/* =========================================================
   UI
   ========================================================= */
const CALC_DEFAULT = { cat: 'el', id: 'el_circuit', vals: {}, saved: false };

function calcState() {
  if (!state.calc) state.calc = JSON.parse(JSON.stringify(CALC_DEFAULT));
  if (!state.calc.vals) state.calc.vals = {};
  return state.calc;
}

function renderCalc() {
  const cs = calcState();
  const cat = cs.cat || 'el';
  const list = Object.keys(S).filter(k => S[k].cat === cat);
  if (!list.includes(cs.id)) cs.id = list[0];
  const sol = S[cs.id];
  const vals = {};
  sol.fields.forEach(f => { vals[f.k] = cs.vals[cs.id] && cs.vals[cs.id][f.k] !== undefined ? cs.vals[cs.id][f.k] : f.v; });

  $('#main').innerHTML = `<section class="wrap wide">
    ${pageHead('Máy giải · nhập số liệu, ra lời giải và hình vẽ', 'Tự giải mọi dạng, không cần mạng',
    'Chọn dạng bài (bấm hoặc kéo thẻ vào khung), nhập số liệu — máy tính ngay từng bước và vẽ hình theo tỉ lệ. Kết quả có thể lưu vào phiếu để in.')}
    <div class="calc-tabs">
      ${CATS.map(c => `<button class="calc-tab${c.id === cat ? ' on' : ''}" data-cat="${c.id}">${c.name}<i>${c.note}</i></button>`).join('')}
    </div>
    <div class="calc-body">
      <aside class="calc-pick">
        <div class="kicker">Chọn dạng bài</div>
        <div class="tile-list" id="tileList">
          ${list.map(id => {
            const s = S[id];
            return `<button class="tile${id === cs.id ? ' on' : ''}" draggable="true" data-id="${id}">
              <span class="tile-ic">${ICO[s.cat === 'el' ? 'circ' : s.cat === 'quang' ? 'lens' : s.cat === 'co' ? 'move' : s.cat === 'nhiet' ? 'heat' : 'coil']}</span>
              <span class="tile-t">${s.name}</span><span class="tile-d">${s.tag}</span></button>`;
          }).join('')}
        </div>
        <div class="drop-zone" id="dropZone"><span class="kicker">Kéo thẻ vào đây</span></div>
      </aside>
      <div class="calc-work">
        <div class="calc-head">
          <div><h2>${sol.name}</h2><p>${sol.desc}</p></div>
          <span style="display:flex;gap:8px;flex-wrap:wrap">
            <a class="btn ghost sm" href="#/build">Bảng mạch →</a>
            <button class="btn ghost sm" id="calcReset">Số liệu mẫu</button>
          </span>
        </div>
        <div class="calc-form" id="calcForm"></div>
        <div class="calc-out" id="calcOut"></div>
        <div class="calc-draw" id="calcDraw"></div>
        <div class="calc-steps" id="calcSteps"></div>
        <div class="calc-actions">
          <button class="btn" id="calcSave">Lưu vào phiếu của tôi</button>
          <a class="btn ghost" href="#/sheet">Mở phiếu & in →</a>
        </div>
      </div>
    </div>
  </section>`;

  const form = $('#calcForm');
  form.innerHTML = sol.fields.map(f => {
    if (f.type === 'tiles') {
      return `<div class="cf-row cf-tiles"><span class="cf-l">${f.l}</span><div class="cf-opts">
        ${f.opts.map(([k, t]) => `<button class="cf-opt${vals[f.k] === k ? ' on' : ''}" data-k="${f.k}" data-v="${k}">${t}</button>`).join('')}</div></div>`;
    }
    return `<label class="cf-row"><span class="cf-l">${f.l}</span>
      <span class="cf-in"><input type="number" step="any" inputmode="decimal" data-k="${f.k}" value="${vals[f.k]}"><i>${f.u || ''}</i></span></label>`;
  }).join('');

  const compute = () => {
    sol.fields.forEach(f => {
      if (f.type === 'tiles') return;
      const el = form.querySelector(`[data-k="${f.k}"]`);
      vals[f.k] = el && el.value !== '' ? parseFloat(String(el.value).replace(',', '.')) : f.v;
      if (!ok(vals[f.k])) vals[f.k] = f.v;
    });
    cs.vals[cs.id] = Object.assign({}, vals);
    save();
    let res;
    try { res = sol.run(vals); } catch (e) { $('#calcOut').innerHTML = '<p class="muted">Số liệu chưa hợp lệ — kiểm tra lại (tránh chia cho 0).</p>'; return; }
    const broken = (res.out || []).filter(o => !o.text && (!isFinite(+o.v) || o.v === undefined));
    if (broken.length) {
      $('#calcOut').innerHTML = `<div class="calc-bad"><b>Trường hợp đặc biệt</b>
        Số liệu này làm mẫu số bằng 0 (ví dụ d = f với thấu kính, hoặc vận tốc riêng bằng vận tốc dòng nước) nên bài toán không có nghiệm hữu hạn.
        Đổi một thông số rồi tính lại.</div>`;
      $('#calcDraw').innerHTML = '';
      $('#calcSteps').innerHTML = '';
      return;
    }
    $('#calcOut').innerHTML = `<div class="calc-res">${res.out.map(o => `<div class="cr${o.text ? ' txt' : ''}">
      <span class="cr-k">${o.l}</span><span class="cr-v">${o.text ? o.v : f2(o.v)}<i>${o.u || ''}</i></span></div>`).join('')}</div>`
      + (res.note ? `<p class="calc-note">${res.note}</p>` : '');
    $('#calcDraw').innerHTML = res.draw ? `<div class="calc-fig"><div class="kicker">Hình vẽ tự động</div>${drawFor(res.draw)}</div>` : '';
    $('#calcSteps').innerHTML = `<div class="kicker" style="margin:22px 0 10px">Lời giải từng bước</div>
      ${res.steps.map((s, i) => `<div class="cs">
        <div class="cs-h"><span class="cs-n">${String(i + 1).padStart(2, '0')}</span>${s.h}</div>
        <div class="cs-f">${s.f}</div><div class="cs-c">${s.c}</div></div>`).join('')}`;
  };

  const drawFor = d => {
    /* hình vẽ có thể mang sẵn số liệu riêng (d.U, d.R1, …) do dạng bài tự
       tính; nếu không thì dùng số người dùng vừa nhập. */
    if (d.type === 'circuit') return svgCircuit(d.topology, Object.assign({}, vals, d), { I: 0 });
    if (d.type === 'lens') return svgLens(d.f, d.d, d.h, d.kind);
    if (d.type === 'meet') return svgMeet(d.x1, d.x2, d.v1, d.v2, d.same, d.t, d.pos);
    if (d.type === 'arch') return svgArch(d.sub, d.state, d.P, d.FA);
    if (d.type === 'coil') return svgCoil(d.n1, d.n2);
    return '';
  };
  window.__drawFor = drawFor;

  form.querySelectorAll('input').forEach(inp => { inp.oninput = compute; });
  form.querySelectorAll('.cf-opt').forEach(b => b.onclick = () => {
    vals[b.dataset.k] = b.dataset.v;
    form.querySelectorAll(`.cf-opt[data-k="${b.dataset.k}"]`).forEach(x => x.classList.toggle('on', x === b));
    compute();
  });
  $('#calcReset').onclick = () => { delete cs.vals[cs.id]; renderCalc(); };

  $$('#tileList .tile').forEach(t => {
    t.onclick = () => { cs.id = t.dataset.id; renderCalc(); };
    t.ondragstart = e => { e.dataTransfer.setData('text/plain', t.dataset.id); };
  });
  const dz = $('#dropZone');
  dz.ondragover = e => { e.preventDefault(); dz.classList.add('hot'); };
  dz.ondragleave = () => dz.classList.remove('hot');
  dz.ondrop = e => {
    e.preventDefault(); dz.classList.remove('hot');
    const id = e.dataTransfer.getData('text/plain');
    if (S[id]) { cs.id = id; renderCalc(); toast('Đã chọn: ' + S[id].name); }
  };
  $$('.calc-tab').forEach(b => b.onclick = () => { cs.cat = b.dataset.cat; cs.id = ''; renderCalc(); });

  $('#calcSave').onclick = () => {
    const name = S[cs.id].name;
    const summary = $('#calcOut').textContent.replace(/\s+/g, ' ').trim().slice(0, 160);
    state.book = state.book || [];
    state.book.unshift({ id: cs.id, name, vals: Object.assign({}, vals), out: summary, at: Date.now() });
    state.book = state.book.slice(0, 30);
    save(); toast('Đã lưu vào phiếu của tôi');
  };

  compute();
}

function svgCoil(n1, n2) {
  const out = [];
  out.push(`<rect x="120" y="60" width="120" height="120" fill="none" stroke="var(--ink)" stroke-width="1.4"/>`);
  out.push(`<rect x="330" y="85" width="90" height="90" fill="none" stroke="var(--ink)" stroke-width="1.4"/>`);
  for (let i = 0; i < 6; i++) out.push(`<path d="M${132 + i * 18} 60v-16" stroke="var(--ink-2)" stroke-width="1"/>`);
  for (let i = 0; i < 4; i++) out.push(`<path d="M${342 + i * 18} 85v-12" stroke="var(--ink-2)" stroke-width="1"/>`);
  out.push(`<text x="180" y="130" text-anchor="middle" font-family="var(--mono)" font-size="11" fill="var(--ink)">n₁ = ${n1}</text>`);
  out.push(`<text x="375" y="135" text-anchor="middle" font-family="var(--mono)" font-size="11" fill="var(--ink)">n₂ = ${n2}</text>`);
  out.push(`<path d="M240 120h90" stroke="var(--ink-2)" stroke-width="1" stroke-dasharray="4 3"/>`);
  return `<svg viewBox="0 0 520 220" class="calc-svg" role="img" aria-label="Máy biến áp">${out.join('')}</svg>`;
}


/* ---- giải đề 2 ---- */
/* =========================================================
   SOLVER — phần mở rộng: 9 dạng mới, trong đó 3 dạng thuần
   thực nghiệm (đo D bằng lực kế, Bessel, đo R bằng vôn–ampe).
   ========================================================= */

/* ---------- 19. Đèn sáng bình thường + biến trở + nguồn có r ---------- */
S.el_lamp = {
  cat: 'el', name: 'Đèn sáng bình thường — tìm biến trở', tag: 'Đèn + biến trở + nguồn có r',
  desc: 'Nhập nguồn (E, r) và số ghi trên đèn — máy tính dòng định mức, điện trở đèn, biến trở cần mắc và công suất tiêu hao.',
  fields: [
    { k: 'E', l: 'Suất điện động', u: 'V', v: 12 },
    { k: 'r', l: 'Điện trở trong', u: 'Ω', v: 1 },
    { k: 'Ud', l: 'Hiệu điện thế định mức của đèn', u: 'V', v: 6 },
    { k: 'Pd', l: 'Công suất định mức của đèn', u: 'W', v: 3 }
  ],
  run(v) {
    const E = +v.E, r = +v.r, Ud = +v.Ud, Pd = +v.Pd;
    const Id = Pd / Ud, Rd = Ud * Ud / Pd;
    const Ur = Id * r;
    const Ub = E - Ud - Ur;
    const Rb = Ub / Id;
    const Pb = Id * Id * Rb;
    const eff = (Ud * Id) / (E * Id) * 100;
    const out = [
      { l: 'Dòng định mức', v: Id, u: 'A' },
      { l: 'Điện trở đèn', v: Rd, u: 'Ω' },
      { l: 'Sụt áp trên r', v: Ur, u: 'V' },
      { l: 'Biến trở cần mắc', v: Rb, u: 'Ω' },
      { l: 'Công suất trên biến trở', v: Pb, u: 'W' },
      { l: 'Công suất nguồn', v: E * Id, u: 'W' },
      { l: 'Hiệu suất (phần đèn dùng)', v: eff, u: '%' }
    ];
    const steps = [
      { h: 'Bước 1 · Dòng và điện trở định mức', f: 'I_đm = P/U ; R_đ = U²/P', c: `I = ${f2(Pd)}/${f2(Ud)} = ${f3(Id)} A · R = ${f2(Ud)}²/${f2(Pd)} = ${f2(Rd)} Ω` },
      { h: 'Bước 2 · Sụt áp trên điện trở trong', f: 'U_r = I·r', c: `U_r = ${f3(Id)} · ${f2(r)} = ${f3(Ur)} V` },
      { h: 'Bước 3 · Định luật Ôm cho toàn mạch', f: 'E = U_đ + U_b + U_r', c: `U_b = ${f2(E)} − ${f2(Ud)} − ${f3(Ur)} = ${f3(Ub)} V` },
      { h: 'Bước 4 · Biến trở và công suất tiêu hao', f: 'R_b = U_b/I ; P_b = I²R_b', c: `R_b = ${f3(Ub)}/${f3(Id)} = ${f2(Rb)} Ω · P_b = ${f3(Id)}²·${f2(Rb)} = ${f2(Pb)} W` },
      { h: 'Bước 5 · Kiểm tra', f: 'P_nguồn = P_đ + P_b + P_r', c: `${f2(E * Id)} W = ${f2(Ud * Id)} + ${f2(Pb)} + ${f2(Id * Id * r)} — khớp.` }
    ];
    if (Ub <= 0) steps.push({ h: 'Lưu ý', f: 'U_b ≤ 0', c: 'Nguồn không đủ áp cho đèn sáng bình thường — phải tăng E hoặc giảm r/đổi đèn.' });
    /* Hình vẽ: đèn (R_đ) nối tiếp biến trở (R_b), nguồn E có điện trở trong r.
       Truyền đúng tên trường mà svgCircuit đọc (U/R1/R2/r) — trước đây chỉ
       truyền topology nên hình in ra "U = undefined V". */
    return { out, steps, draw: { type: 'circuit', topology: 'ser',
      U: E, r: r, R1: +Rd.toFixed(2), R2: +Rb.toFixed(2) } };
  }
};

/* ---------- 20. Điện trở dây dẫn theo ρ, l, S ---------- */
S.el_rho = {
  cat: 'el', name: 'Điện trở dây dẫn theo vật liệu', tag: 'R = ρ·l/S',
  desc: 'Nhập điện trở suất, chiều dài, tiết diện — ra điện trở; kèm phần so sánh khi kéo dài dây (thể tích không đổi).',
  fields: [
    { k: 'rho', l: 'Điện trở suất ρ', u: 'Ω·m', v: 1.7e-8 },
    { k: 'l', l: 'Chiều dài', u: 'm', v: 100 },
    { k: 'S', l: 'Tiết diện', u: 'mm²', v: 0.5 },
    { k: 'U', l: 'Hiệu điện thế đặt vào', u: 'V', v: 220 }
  ],
  run(v) {
    const S1 = +v.S * 1e-6, R = +v.rho * +v.l / S1, I = +v.U / R, P = +v.U * I;
    return {
      out: [
        { l: 'Điện trở dây', v: R, u: 'Ω' },
        { l: 'Dòng điện', v: I, u: 'A' },
        { l: 'Công suất toả nhiệt', v: P, u: 'W' },
        { l: 'Nhiệt trong 1 giờ', v: P * 3600 / 1000, u: 'kJ' }
      ],
      steps: [
        { h: 'Bước 1 · Đổi tiết diện', f: '1 mm² = 10⁻⁶ m²', c: `S = ${v.S} mm² = ${(+v.S).toExponential(2)} m²` },
        { h: 'Bước 2 · Công thức', f: 'R = ρ·l/S', c: `R = ${(+v.rho).toExponential(2)} × ${v.l} / ${S1.toExponential(2)} = ${f2(R)} Ω` },
        { h: 'Bước 3 · Dòng và công suất', f: 'I = U/R ; P = U·I', c: `I = ${f2(+v.U)}/${f2(R)} = ${f3(I)} A · P = ${f2(P)} W` },
        { h: 'Bước 4 · Nhận xét', f: 'R ~ l ; R ~ 1/S', c: 'Kéo dây dài gấp đôi mà tiết diện giảm một nửa (thể tích không đổi) thì điện trở tăng 4 lần.' }
      ]
    };
  }
};

/* ---------- 21. Công suất cực đại trên biến trở ---------- */
S.el_max = {
  cat: 'el', name: 'Công suất trên biến trở cực đại', tag: 'P_max = E²/4r khi R = r',
  desc: 'Nhập suất điện động và điện trở trong — máy tìm giá trị biến trở cho công suất lớn nhất, kèm hiệu suất.',
  fields: [{ k: 'E', l: 'Suất điện động', u: 'V', v: 12 }, { k: 'r', l: 'Điện trở trong', u: 'Ω', v: 2 }],
  run(v) {
    const E = +v.E, r = +v.r;
    const Pmax = E * E / (4 * r), R = r, I = E / (2 * r), U = E / 2;
    const rows = [0.5, 1, 2, 3, 5].map(k => {
      const RR = r * k, II = E / (RR + r), PP = II * II * RR;
      return { l: `R = ${f2(RR)} Ω ⇒ P`, v: PP, u: 'W' };
    });
    return {
      out: [{ l: 'Biến trở để P max', v: R, u: 'Ω' }, { l: 'Công suất cực đại', v: Pmax, u: 'W' }, { l: 'Dòng khi đó', v: I, u: 'A' }, { l: 'U hai đầu biến trở', v: U, u: 'V' }, { l: 'Hiệu suất nguồn', v: 50, u: '%' }],
      steps: [
        { h: 'Bước 1 · Viết công suất theo R', f: 'P = E²R/(R+r)²', c: 'Chia cả tử và mẫu cho R được P = E²/(R + 2r + r²/R).' },
        { h: 'Bước 2 · Cực trị', f: 'R + r²/R ≥ 2r', c: 'Theo bất đẳng thức Cauchy, mẫu nhỏ nhất khi R = r.' },
        { h: 'Bước 3 · Giá trị cực đại', f: 'P_max = E²/(4r)', c: `P_max = ${f2(E)}²/(4·${f2(r)}) = ${f2(Pmax)} W` },
        { h: 'Bước 4 · Bảng kiểm tra', f: 'P tại vài giá trị R', c: rows.map(x => `${x.l} = ${f2(x.v)} W`).join(' · ') },
        { h: 'Bước 5 · Nhận xét', f: 'Hiệu suất chỉ 50%', c: 'Công suất ra lớn nhất nhưng một nửa năng lượng rơi trên điện trở trong — thực tế người ta chọn R ≫ r.' }
      ]
    };
  }
};

/* ---------- 22. Mạch cầu dây — tìm vị trí con chạy ---------- */
S.el_cauday = {
  cat: 'el', name: 'Mạch cầu dây — vị trí cân bằng', tag: 'R₁/R₂ = l₁/l₂',
  desc: 'Mạch cầu dây (biến trở con chạy trên dây đồng chất). Nhập điện trở hai nhánh và chiều dài dây — ra vị trí con chạy khi cầu cân bằng.',
  fields: [
    { k: 'R1', l: 'Điện trở nhánh trái R₁', u: 'Ω', v: 6 },
    { k: 'R2', l: 'Điện trở nhánh phải R₂', u: 'Ω', v: 4 },
    { k: 'L', l: 'Chiều dài toàn dây', u: 'cm', v: 100 }
  ],
  run(v) {
    const R1 = +v.R1, R2 = +v.R2, L = +v.L;
    const l1 = L * R1 / (R1 + R2), l2 = L - l1;
    return {
      out: [
        { l: 'Chiều dài đoạn trái l₁', v: l1, u: 'cm' },
        { l: 'Chiều dài đoạn phải l₂', v: l2, u: 'cm' },
        { l: 'Tỉ số l₁/l₂', v: l1 / l2, u: '' },
        { l: 'Kiểm tra R₁/R₂', v: R1 / R2, u: '' }
      ],
      steps: [
        { h: 'Bước 1 · Điều kiện cầu cân bằng', f: 'R₁/R₂ = l₁/l₂', c: 'Dây đồng chất tiết diện đều nên điện trở tỉ lệ với chiều dài.' },
        { h: 'Bước 2 · Dùng l₁ + l₂ = L', f: 'l₁ = L·R₁/(R₁+R₂)', c: `l₁ = ${f2(L)}·${f2(R1)}/(${f2(R1)}+${f2(R2)}) = ${f2(l1)} cm` },
        { h: 'Bước 3 · Đoạn còn lại', f: 'l₂ = L − l₁', c: `l₂ = ${f2(L)} − ${f2(l1)} = ${f2(l2)} cm` },
        { h: 'Bước 4 · Ứng dụng', f: 'Đo điện trở chưa biết', c: 'Biết R₁ và tỉ số hai đoạn dây suy ra R₂ — đây là nguyên lý cầu Wheatstone dạng dây, hay gặp trong đề thực nghiệm.' }
      ]
    };
  }
};

/* ---------- 23. Thực nghiệm: đo khối lượng riêng bằng lực kế ---------- */
S.tn_arch = {
  cat: 'co', name: 'Thực nghiệm · đo D bằng lực kế', tag: 'P trong không khí − F trong nước',
  desc: 'Treo vật vào lực kế, đọc số chỉ ngoài không khí và khi ngập hoàn toàn trong chất lỏng — máy ra thể tích, khối lượng, khối lượng riêng và sai số tương đối.',
  fields: [
    { k: 'P', l: 'Số chỉ lực kế ngoài không khí', u: 'N', v: 5.4 },
    { k: 'F', l: 'Số chỉ khi ngập hoàn toàn', u: 'N', v: 3.24 },
    { k: 'd', l: 'Trọng lượng riêng chất lỏng', u: 'N/m³', v: 10000 }
  ],
  run(v) {
    const P = +v.P, F = +v.F, d = +v.d;
    const FA = P - F, V = FA / d, m = P / 10, D = m / V;
    const dP = 0.05, dF = 0.05, relD = (dP + dF) / FA * 100;
    return {
      out: [
        { l: 'Lực đẩy Archimedes', v: FA, u: 'N' },
        { l: 'Thể tích vật', v: V * 1e6, u: 'cm³' },
        { l: 'Khối lượng', v: m, u: 'kg' },
        { l: 'Khối lượng riêng', v: D, u: 'kg/m³' },
        { l: 'Sai số tương đối (ΔF = 0,05 N)', v: relD, u: '%' }
      ],
      steps: [
        { h: 'Bước 1 · Lực đẩy Archimedes', f: 'F_A = P − F', c: `F_A = ${f2(P)} − ${f2(F)} = ${f3(FA)} N` },
        { h: 'Bước 2 · Thể tích vật', f: 'V = F_A/d', c: `V = ${f3(FA)}/${f2(d)} = ${(V).toExponential(2)} m³ = ${f2(V * 1e6)} cm³` },
        { h: 'Bước 3 · Khối lượng', f: 'm = P/g (g = 10)', c: `m = ${f2(P)}/10 = ${f3(m)} kg` },
        { h: 'Bước 4 · Khối lượng riêng', f: 'D = m/V', c: `D = ${f3(m)}/${V.toExponential(2)} = ${f2(D)} kg/m³` },
        { h: 'Bước 5 · Sai số', f: 'ΔD/D ≈ (ΔP + ΔF)/F_A', c: `(${dP} + ${dF})/${f3(FA)} ≈ ${f2(relD, 1)}% — vật càng nhẹ, F_A càng nhỏ, sai số càng lớn.` },
        { h: 'Bước 6 · Nhận xét', f: 'So với bảng khối lượng riêng', c: 'Đối chiếu kết quả với bảng để đoán kim loại; nếu lệch nhiều, kiểm tra vật có lỗ rỗng hoặc chưa ngập hết.' }
      ]
    };
  }
};

/* ---------- 24. Thực nghiệm: đo tiêu cự bằng phương pháp Bessel ---------- */
S.tn_bessel = {
  cat: 'quang', name: 'Thực nghiệm · tiêu cự theo Bessel', tag: 'f = (L² − Δ²)/4L',
  desc: 'Giữ vật và màn cố định cách nhau L, dịch thấu kính thấy hai vị trí cho ảnh rõ cách nhau Δ — suy ra tiêu cự mà không cần đo d, d′.',
  fields: [
    { k: 'L', l: 'Khoảng cách vật – màn', u: 'cm', v: 90 },
    { k: 'D', l: 'Khoảng cách hai vị trí thấu kính', u: 'cm', v: 30 }
  ],
  run(v) {
    const L = +v.L, D = +v.D;
    const f = (L * L - D * D) / (4 * L);
    const okv = D * D < L * L;
    const d1 = (L - D) / 2, d2 = (L + D) / 2;
    return {
      out: [
        { l: 'Tiêu cự f', v: f, u: 'cm' },
        { l: 'Vị trí 1: d = d′', v: d1, u: 'cm' },
        { l: 'Vị trí 2', v: d2, u: 'cm' },
        { l: 'Độ phóng đại ở vị trí 2', v: d1 / d2, u: '×' }
      ],
      steps: [
        { h: 'Bước 1 · Điều kiện có hai vị trí', f: 'L > 4f', c: okv ? 'Với số liệu này L² > Δ² nên có nghiệm hợp lệ.' : 'Số liệu không hợp lệ: phải có Δ < L.' },
        { h: 'Bước 2 · Lập phương trình', f: '1/f = 1/d + 1/(L−d)', c: 'Rút gọn thành d² − Ld + Lf = 0, hai nghiệm là hai vị trí thấu kính.' },
        { h: 'Bước 3 · Hiệu hai nghiệm', f: 'Δ = √(L² − 4Lf)', c: `Δ² = L² − 4Lf ⇒ f = (L² − Δ²)/(4L)` },
        { h: 'Bước 4 · Thay số', f: 'f = (L² − Δ²)/(4L)', c: `f = (${f2(L)}² − ${f2(D)}²)/(4·${f2(L)}) = (${f2(L * L)} − ${f2(D * D)})/${f2(4 * L)} = ${f2(f)} cm` },
        { h: 'Bước 5 · Vị trí thấu kính', f: 'd = (L ∓ Δ)/2', c: `d₁ = ${f2(d1)} cm · d₂ = ${f2(d2)} cm — đo lại bằng thước để kiểm tra.` }
      ],
      draw: { type: 'lens', f, d: d1, h: 4, kind: 'converging' }
    };
  }
};

/* ---------- 25. Ảnh ảo cao gấp k lần, cách vật ℓ ---------- */
S.quang_ao = {
  cat: 'quang', name: 'Ảnh ảo: biết độ phóng đại và khoảng cách', tag: 'Tìm d, d′, f',
  desc: 'Vật trong tiêu cự cho ảnh ảo cùng chiều. Nhập độ phóng đại k và khoảng cách vật–ảnh — máy tìm d, d′, f.',
  fields: [
    { k: 'k', l: 'Ảnh cao gấp k lần vật', u: '×', v: 3 },
    { k: 'l', l: 'Khoảng cách vật – ảnh', u: 'cm', v: 20 }
  ],
  run(v) {
    const k = +v.k, l = +v.l;
    const d = l / (k - 1), dp = -k * d;
    const f = 1 / (1 / d + 1 / dp);
    return {
      out: [
        { l: 'Khoảng cách vật d', v: d, u: 'cm' },
        { l: 'Ảnh ảo cách kính', v: -dp, u: 'cm' },
        { l: 'Tiêu cự f', v: f, u: 'cm' },
        { l: 'Kiểm tra d < f', v: d < f ? 1 : 0, text: true, vv: d < f ? 'đúng' : 'sai' }
      ].map(o => o.text ? { l: o.l, v: o.vv, text: true } : o),
      steps: [
        { h: 'Bước 1 · Quan hệ độ phóng đại', f: 'ảnh ảo: d′ = −k·d', c: `|d′| = ${f2(k)}d` },
        { h: 'Bước 2 · Khoảng cách vật – ảnh', f: '|d′| − d = ℓ', c: `${f2(k)}d − d = ${f2(l)} ⇒ d = ${f2(d)} cm` },
        { h: 'Bước 3 · Vị trí ảnh', f: 'd′ = −k·d', c: `d′ = −${f2(k)}·${f2(d)} = ${f2(dp)} cm (cùng phía vật)` },
        { h: 'Bước 4 · Tiêu cự', f: '1/f = 1/d + 1/d′', c: `1/f = 1/${f2(d)} − 1/${f2(-dp)} = 1/${f2(f)} ⇒ f = ${f2(f)} cm` },
        { h: 'Bước 5 · Kiểm tra điều kiện', f: 'd < f', c: `${f2(d)} < ${f2(f)} — đúng, nên ảnh là ảnh ảo cùng chiều.` }
      ],
      draw: { type: 'lens', f, d, h: 4, kind: 'converging' }
    };
  }
};

/* ---------- 26. Bếp / hiệu suất: thời gian hoặc nhiên liệu ---------- */
S.nhiet_hieusuat = {
  cat: 'nhiet', name: 'Hiệu suất bếp — thời gian & nhiên liệu', tag: 'H = Q_ci/Q_tp',
  desc: 'Đun m kg nước từ t₁ lên t₂ bằng bếp có công suất P và hiệu suất H — ra nhiệt lượng, thời gian đun và lượng nhiên liệu.',
  fields: [
    { k: 'm', l: 'Khối lượng nước', u: 'kg', v: 2 },
    { k: 't1', l: 'Nhiệt độ đầu', u: '°C', v: 20 },
    { k: 't2', l: 'Nhiệt độ cuối', u: '°C', v: 100 },
    { k: 'c', l: 'Nhiệt dung riêng', u: 'J/kg·K', v: 4200 },
    { k: 'P', l: 'Công suất bếp', u: 'W', v: 1000 },
    { k: 'H', l: 'Hiệu suất bếp', u: '%', v: 80 },
    { k: 'q', l: 'Năng suất toả nhiệt của nhiên liệu', u: 'J/kg', v: 44000000 }
  ],
  run(v) {
    const m = +v.m, c = +v.c, dt = (+v.t2) - (+v.t1), P = +v.P, H = (+v.H) / 100, q = +v.q;
    const Qci = m * c * dt, Qtp = Qci / H, t = Qtp / P, mfuel = Qtp / q;
    return {
      out: [
        { l: 'Nhiệt lượng có ích', v: Qci / 1000, u: 'kJ' },
        { l: 'Nhiệt lượng phải cấp', v: Qtp / 1000, u: 'kJ' },
        { l: 'Thời gian đun', v: t, u: 's' },
        { l: 'Thời gian (phút)', v: t / 60, u: 'phút' },
        { l: 'Nhiên liệu cần đốt', v: mfuel * 1000, u: 'g' },
        { l: 'Nhiệt hao phí', v: (Qtp - Qci) / 1000, u: 'kJ' }
      ],
      steps: [
        { h: 'Bước 1 · Nhiệt lượng có ích', f: 'Q_ci = mcΔt', c: `Q_ci = ${f2(m)}·${f2(c)}·${f2(dt)} = ${f2(Qci)} J` },
        { h: 'Bước 2 · Hiệu suất', f: 'H = Q_ci/Q_tp ⇒ Q_tp = Q_ci/H', c: `Q_tp = ${f2(Qci)}/${f2(H)} = ${f2(Qtp)} J` },
        { h: 'Bước 3 · Thời gian đun', f: 'Q_tp = P·t', c: `t = ${f2(Qtp)}/${f2(P)} = ${f2(t)} s = ${f2(t / 60)} phút` },
        { h: 'Bước 4 · Nếu đốt nhiên liệu', f: 'Q_tp = q·m_nl', c: `m_nl = ${f2(Qtp)}/${q.toExponential(2)} = ${f2(mfuel * 1000)} g` },
        { h: 'Bước 5 · Nhận xét', f: 'Phần hao phí', c: `Hao phí ${f2((1 - H) * 100)}% — giảm bằng nắp kín, bếp có thành dày, đun lượng nước vừa đủ.` }
      ]
    };
  }
};

/* ---------- 27. Rơi tự do / bảo toàn cơ năng ---------- */
S.co_share = {
  cat: 'co', name: 'Rơi tự do & bảo toàn cơ năng', tag: 'v = √(2gh) · W = mgh',
  desc: 'Nhập khối lượng và độ cao — ra thế năng, vận tốc chạm đất, thời gian rơi, và vận tốc ở độ cao bất kỳ.',
  fields: [
    { k: 'm', l: 'Khối lượng', u: 'kg', v: 2 },
    { k: 'h', l: 'Độ cao ban đầu', u: 'm', v: 5 },
    { k: 'g', l: 'Gia tốc trọng trường', u: 'm/s²', v: 10 },
    { k: 'h2', l: 'Độ cao cần tính vận tốc', u: 'm', v: 2 }
  ],
  run(v) {
    const m = +v.m, h = +v.h, g = +v.g, h2 = Math.min(+v.h2, +v.h);
    const W = m * g * h, vg = Math.sqrt(2 * g * h), t = Math.sqrt(2 * h / g);
    const v2 = Math.sqrt(2 * g * (h - h2));
    const Wt2 = m * g * h2, Wd2 = 0.5 * m * v2 * v2;
    return {
      out: [
        { l: 'Thế năng ban đầu', v: W, u: 'J' },
        { l: 'Vận tốc chạm đất', v: vg, u: 'm/s' },
        { l: 'Thời gian rơi', v: t, u: 's' },
        { l: `Vận tốc ở độ cao ${f2(h2)} m`, v: v2, u: 'm/s' },
        { l: 'Động năng tại đó', v: Wd2, u: 'J' },
        { l: 'Thế năng tại đó', v: Wt2, u: 'J' }
      ],
      steps: [
        { h: 'Bước 1 · Cơ năng ban đầu', f: 'W₁ = mgh', c: `W₁ = ${f2(m)}·${f2(g)}·${f2(h)} = ${f2(W)} J` },
        { h: 'Bước 2 · Chạm đất', f: 'mgh = ½mv²', c: `v = √(2gh) = √(2·${f2(g)}·${f2(h)}) = ${f2(vg)} m/s` },
        { h: 'Bước 3 · Thời gian rơi', f: 'h = ½gt²', c: `t = √(2h/g) = ${f2(t)} s` },
        { h: 'Bước 4 · Ở độ cao h₂', f: 'mgh = mgh₂ + ½mv₂²', c: `v₂ = √(2g(h−h₂)) = ${f2(v2)} m/s` },
        { h: 'Bước 5 · Kiểm tra bảo toàn', f: 'W_đ + W_t = W', c: `${f2(Wd2)} + ${f2(Wt2)} = ${f2(W)} J — khớp với cơ năng ban đầu.` }
      ]
    };
  }
};

/* ---------- 28. Cộng vận tốc: thuyền – dòng nước ---------- */
S.co_dongnuoc = {
  cat: 'co', name: 'Thuyền xuôi – ngược dòng', tag: 'v_xuôi = v + b',
  desc: 'Nhập vận tốc thuyền khi nước lặng, vận tốc dòng và quãng đường — ra thời gian xuôi, ngược và vận tốc trung bình cả đi lẫn về.',
  fields: [
    { k: 'v', l: 'Vận tốc thuyền khi nước lặng', u: 'km/h', v: 12 },
    { k: 'b', l: 'Vận tốc dòng nước', u: 'km/h', v: 3 },
    { k: 's', l: 'Quãng đường một chiều', u: 'km', v: 30 }
  ],
  run(v) {
    const vv = +v.v, b = +v.b, s = +v.s;
    const vx = vv + b, vn = vv - b;
    const tx = s / vx, tn = s / vn, vt = 2 * s / (tx + tn);
    return {
      out: [
        { l: 'Vận tốc xuôi dòng', v: vx, u: 'km/h' },
        { l: 'Vận tốc ngược dòng', v: vn, u: 'km/h' },
        { l: 'Thời gian xuôi', v: tx, u: 'giờ' },
        { l: 'Thời gian ngược', v: tn, u: 'giờ' },
        { l: 'Vận tốc trung bình cả đi và về', v: vt, u: 'km/h' }
      ],
      steps: [
        { h: 'Bước 1 · Xuôi dòng', f: 'v_xuôi = v + b', c: `${f2(vv)} + ${f2(b)} = ${f2(vx)} km/h` },
        { h: 'Bước 2 · Ngược dòng', f: 'v_ngược = v − b', c: `${f2(vv)} − ${f2(b)} = ${f2(vn)} km/h` },
        { h: 'Bước 3 · Thời gian', f: 't = s/v', c: `xuôi ${f2(tx)} h · ngược ${f2(tn)} h` },
        { h: 'Bước 4 · Vận tốc trung bình', f: 'v_tb = 2s/(t₁+t₂)', c: `v_tb = ${f2(vt)} km/h, không phải ${f2(vv)} km/h.` },
        { h: 'Bước 5 · Nhận xét', f: 'Nước càng chảy mạnh', c: 'Thời gian ngược tăng nhanh hơn mức thời gian xuôi giảm, nên tổng thời gian luôn tăng.' }
      ]
    };
  }
};


/* ---- dạy học ---- */
/* =========================================================
   TEACHER / STUDENT SHEET — generate, print, back up
   Everything runs locally: no server, no API.
   ========================================================= */

function seeded(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
  return () => { h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); return ((h ^= h >>> 16) >>> 0) / 4294967296; };
}

const SHEET_TYPES = ['mcq', 'multi', 'tf', 'num', 'pick', 'order'];

function renderSheet() {
  const st = state.sheet || (state.sheet = { n: 12, topics: [], types: ['mcq', 'multi', 'tf', 'num'], key: true, seed: 'VNL9', title: 'Phiếu luyện Vật lí 9' });
  if (!st.topics.length) st.topics = TOPICS.map(t => t.id);

  $('#main').innerHTML = `<section class="wrap wide">
    ${pageHead('Phiếu của tôi · dành cho giáo viên và học sinh', 'Tạo phiếu in từ ngân hàng câu hỏi',
    'Chọn chủ đề, dạng câu, số câu và mã đề. Trang in ra sạch: chỉ câu hỏi, có ô ghi tên và điểm; bản có đáp án in ở trang cuối.')}
    <div class="sheet-grid no-print">
      <div class="sheet-ctrl">
        <label class="cf-row"><span class="cf-l">Tên phiếu</span>
          <span class="cf-in"><input id="shTitle" value="${esc(st.title)}" style="width:100%"></span></label>
        <label class="cf-row"><span class="cf-l">Số câu</span>
          <span class="cf-in"><input type="number" id="shN" min="4" max="40" value="${st.n}"></span></label>
        <label class="cf-row"><span class="cf-l">Mã đề</span>
          <span class="cf-in"><input id="shSeed" value="${esc(st.seed)}" style="width:100%"></span></label>
        <div class="cf-row"><span class="cf-l">Chủ đề</span>
          <div class="chipset" id="shTopics">
            ${TOPICS.map(t => `<button class="chip${st.topics.includes(t.id) ? ' on' : ''}" data-t="${t.id}">${t.id}</button>`).join('')}
            <button class="chip" data-t="all">tất cả</button>
          </div></div>
        <div class="cf-row"><span class="cf-l">Dạng câu</span>
          <div class="chipset" id="shTypes">
            ${SHEET_TYPES.map(k => `<button class="chip${st.types.includes(k) ? ' on' : ''}" data-k="${k}">${TYPE_LABEL[k]}</button>`).join('')}
          </div></div>
        <label class="cf-toggle"><input type="checkbox" id="shKey" ${st.key ? 'checked' : ''}> In kèm đáp án và lời giải</label>
        <div class="sheet-btns">
          <button class="btn" id="shMake">Tạo phiếu</button>
          <button class="btn ghost" id="shPrint">In / lưu PDF</button>
        </div>
        <p class="muted" style="margin-top:12px">Cùng một mã đề luôn ra cùng một phiếu — phát cho cả lớp vẫn công bằng. Đổi mã là ra đề khác.</p>
      </div>
      <div class="sheet-side">
        <div class="kicker">Bài đã lưu từ máy giải (${(state.book || []).length})</div>
        <div class="booklist" id="bookList">
          ${(state.book || []).length ? state.book.map((b, i) => `<div class="bookrow">
            <div><b>${esc(b.name)}</b><span>${esc(b.out || '')}</span></div>
            <button class="x" data-del="${i}" aria-label="Xoá">×</button></div>`).join('') : '<p class="muted">Chưa lưu bài nào. Vào <a href="#/calc">Máy giải</a>, nhập số liệu rồi bấm “Lưu vào phiếu của tôi”.</p>'}
        </div>
        <div class="kicker" style="margin-top:22px">Sao lưu tiến độ</div>
        <div class="sheet-btns">
          <button class="btn ghost sm" id="bkExport">Tải tệp JSON</button>
          <label class="btn ghost sm" style="cursor:pointer">Nhập tệp<input type="file" id="bkImport" accept="application/json" style="display:none"></label>
          <button class="btn ghost sm" id="bkReset">Xoá hết</button>
        </div>
        <p class="muted" style="margin-top:10px;font-size:11.5px">Tệp JSON chứa toàn bộ tiến độ, ghi chú, câu sai và điểm thi. Chuyển máy hoặc đưa cho học sinh khác mà không mất dữ liệu.</p>
      </div>
    </div>
    <div class="sheet-paper" id="sheetPaper"></div>
  </section>`;

  const draw = () => {
    const usable = QUIZ.filter(q => st.topics.includes(q.t) && st.types.includes(q.type || 'mcq'));
    const rnd = seeded(st.seed + '|' + st.n + '|' + st.topics.join(',') + '|' + st.types.join(','));
    const pool = usable.slice();
    const pick = [];
    while (pick.length < st.n && pool.length) {
      pick.push(pool.splice(Math.floor(rnd() * pool.length), 1)[0]);
    }
    const idx = q => pick.indexOf(q) + 1;
    const body = pick.map((q, i) => {
      const t = q.type || 'mcq';
      let ans = '';
      if (t === 'mcq' || t === 'multi') ans = '<div class="pq-opts">' + q.o.map((o, k) => `<div><span>${'ABCD'[k]}.</span> ${o}</div>`).join('') + '</div>';
      if (t === 'tf') ans = '<div class="pq-opts"><div>Đúng / Sai</div></div>';
      if (t === 'num') ans = `<div class="pq-opts"><div>Đáp số: ……… ${q.unit || ''}</div></div>`;
      if (t === 'pick') ans = '<div class="pq-opts"><div>Hình chọn: ………</div></div>';
      if (t === 'order') ans = '<div class="pq-opts"><div>Các bước: ' + q.s.map(() => '……').join(' → ') + '</div></div>';
      return `<div class="pq"><div class="pq-q"><b>${i + 1}.</b> ${q.q}</div>${ans}</div>`;
    }).join('');
    const key = pick.map((q, i) => {
      const t = q.type || 'mcq';
      let a = '';
      if (t === 'mcq') a = 'ABCD'[q.a];
      else if (t === 'multi') a = q.a.map(k => 'ABCD'[k]).join(', ');
      else if (t === 'tf') a = q.a ? 'Đúng' : 'Sai';
      else if (t === 'num') a = f2(q.a) + (q.unit ? ' ' + q.unit : '');
      else if (t === 'pick') a = 'Hình ' + 'ABCD'[q.a];
      else if (t === 'order') a = '1 → ' + q.s.map((_, k) => k + 1).join(' → ');
      return `<div class="pk"><b>${i + 1}.</b> <span>${a}</span>${q.e ? `<i>${q.e}</i>` : ''}</div>`;
    }).join('');
    $('#sheetPaper').innerHTML = `
      <div class="paper-head">
        <div class="kicker">Vật lí 9 · HSG KHTN 1 &amp; Chuyên Lý</div>
        <h1>${esc(st.title)}</h1>
        <div class="paper-meta"><span>Họ tên: …………………………………</span><span>Lớp: …………</span><span>Điểm: ………</span><span>Mã đề: ${esc(st.seed)}</span></div>
      </div>
      <div class="paper-q">${body}</div>
      ${st.key ? `<div class="paper-key"><div class="kicker">Đáp án &amp; lời giải</div>${key}</div>` : ''}
      <div class="paper-foot">Tạo tự động từ ${QUIZ.length} câu hỏi của lớp Vật lí 9 · ${new Date().toLocaleDateString('vi-VN')}</div>`;
    void idx;
  };

  $$('#shTopics .chip').forEach(b => b.onclick = () => {
    const id = b.dataset.t;
    if (id === 'all') st.topics = TOPICS.map(t => t.id);
    else st.topics = st.topics.includes(+id) ? st.topics.filter(x => x !== +id) : st.topics.concat(+id);
    if (!st.topics.length) st.topics = TOPICS.map(t => t.id);
    save(); renderSheet();
  });
  $$('#shTypes .chip').forEach(b => b.onclick = () => {
    const k = b.dataset.k;
    st.types = st.types.includes(k) ? st.types.filter(x => x !== k) : st.types.concat(k);
    if (!st.types.length) st.types = ['mcq'];
    save(); renderSheet();
  });
  $('#shN').onchange = e => { st.n = Math.max(4, Math.min(40, +e.target.value || 12)); save(); draw(); };
  $('#shSeed').onchange = e => { st.seed = e.target.value.trim() || 'VNL9'; save(); draw(); };
  $('#shTitle').onchange = e => { st.title = e.target.value; save(); draw(); };
  $('#shKey').onchange = e => { st.key = e.target.checked; save(); draw(); };
  $('#shMake').onclick = () => { st.seed = 'VNL9-' + Math.floor(Math.random() * 900 + 100); $('#shSeed').value = st.seed; save(); draw(); toast('Đã bốc mã đề mới'); };
  $('#shPrint').onclick = () => window.print();

  $$('#bookList [data-del]').forEach(b => b.onclick = () => {
    state.book.splice(+b.dataset.del, 1); save(); renderSheet();
  });
  $('#bkExport').onclick = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'vat-li-9-tien-do.json';
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1500);
  };
  $('#bkImport').onchange = e => {
    const f = e.target.files[0]; if (!f) return;
    const rd = new FileReader();
    rd.onload = () => {
      try {
        const o = JSON.parse(rd.result);
        state = Object.assign(loadState(), o);
        save(); toast('Đã nhập tiến độ'); render();
      } catch (err) { toast('Tệp không hợp lệ'); }
    };
    rd.readAsText(f);
  };
  $('#bkReset').onclick = () => {
    uiConfirm('Bắt đầu lại từ đầu',
      'Xoá <b>toàn bộ</b> tiến độ, câu sai, ghi chú và điểm thi trên trình duyệt này? Hãy sao lưu trước nếu cần.',
      () => {
        state = { done: {}, watched: {}, ans: {}, mine: [], note: {}, runs: [], days: {}, calc: null, book: [], sheet: state.sheet, pane: 'learn', last: null };
        save(); toast('Đã xoá'); render();
      }, { danger: true, okText: 'Xoá tất cả' });
  };

  draw();
}


/* ---- bảng mạch ---- */
/* =========================================================
   BẢNG MẠCH — gõ công thức là ra hình, kéo thả linh kiện,
   sửa giá trị ngay trên sơ đồ. Chạy offline, không API.
   Code in English, UI in Vietnamese.
   ========================================================= */

let cirUidN = 0;
const cirUid = () => 'q' + (++cirUidN).toString(36) + Math.random().toString(36).slice(2, 4);

const CIR_KIND = {
  R: { label: 'Điện trở', short: 'Điện trở', letter: 'R', val: 10 },
  L: { label: 'Bóng đèn', short: 'Đèn', letter: 'Đ', val: 6 },
  K: { label: 'Công tắc', short: 'Công tắc', letter: 'K', val: 0 },
  A: { label: 'Ampe kế', short: 'Ampe kế', letter: 'A', val: 0 },
  V: { label: 'Vôn kế', short: 'Vôn kế', letter: 'V', val: 0 }
};
const CIR_KIND_ORDER = ['R', 'L', 'K', 'A', 'V'];
const CIR_GEN = {
  pin:     { name: 'Pin', note: '1 cell 1,5 V', u: 1.5, r: 0.2 },
  battery: { name: 'Bộ pin', note: 'n cell nối tiếp', u: 1.5, r: 0.2 },
  supply:  { name: 'Nguồn điều chỉnh', note: '0–24 V, vặn liên tục', u: 12, r: 0 },
  ac:      { name: 'Nguồn xoay chiều', note: '12 V · 50 Hz', u: 12, r: 0 }
};

const cirLeaf = (k, v, name) => ({ t: 'e', id: cirUid(), k, name: name || '', v: v === undefined ? CIR_KIND[k].val : v, closed: true, probe: false });
const cirSeries = kids => ({ t: 's', id: cirUid(), kids });
const cirPar = kids => ({ t: 'p', id: cirUid(), kids });

/* ---------- walk / names ---------- */
function cirWalk(n, fn, parent, idx) {
  fn(n, parent, idx);
  if (n.kids) n.kids.forEach((c, i) => cirWalk(c, fn, n, i));
}
function cirLeaves(n, out) {
  out = out || [];
  cirWalk(n, x => { if (x.t === 'e') out.push(x); });
  return out;
}
function cirFindParent(root, id) {
  let hit = null;
  cirWalk(root, (n, p, i) => { if (n.id === id) hit = { node: n, parent: p, index: i }; });
  return hit;
}
function cirNextName(root, k, skipId) {
  const letter = CIR_KIND[k].letter;
  let max = 0;
  cirLeaves(root).forEach(l => {
    if (l.k !== k || l.id === skipId) return;
    const m = String(l.name).match(/(\d+)$/);
    if (m) max = Math.max(max, +m[1]);
  });
  return letter + (max + 1);
}

/* =========================================================
   1 · PARSER — "R1 // R2 nt R3", "(R1 nt R2) // R3", "U=12 r=1"
   ========================================================= */
function cirLex(s) {
  const out = [];
  let i = 0;
  while (i < s.length) {
    const c = s[i], c2 = s.slice(i, i + 2);
    if (/\s/.test(c)) { i++; continue; }
    if (c === '(' || c === ')') { out.push({ k: c }); i++; continue; }
    if (c === '+') { out.push({ k: 'nt' }); i++; continue; }
    if (c === '|' || c === '∥') { out.push({ k: '//' }); i++; continue; }
    if (c2 === '//') { out.push({ k: '//' }); i += 2; continue; }
    if (/[A-Za-zĐđ]/.test(c)) {
      let j = i;
      while (j < s.length && /[A-Za-zĐđ0-9_]/.test(s[j])) j++;
      const w = s.slice(i, j), lw = w.toLowerCase();
      if (lw === 'nt' || lw === 'noitiep' || lw === 'seri' || lw === 'ser') out.push({ k: 'nt' });
      else if (lw === 'ss' || lw === 'song' || lw === 'par') out.push({ k: '//' });
      else out.push({ k: 'id', v: w });
      i = j; continue;
    }
    if (/[0-9]/.test(c)) {
      let j = i;
      while (j < s.length && /[0-9.,]/.test(s[j])) j++;
      const num = parseFloat(s.slice(i, j).replace(',', '.'));
      if (!isFinite(num)) throw new Error('Số không hợp lệ: ' + s.slice(i, j));
      out.push({ k: 'num', v: num });
      i = j; continue;
    }
    if (c === 'Ω' || c === '=' || c === ':' || c === '·') { i++; continue; }
    throw new Error('Ký tự lạ: “' + c + '”');
  }
  return out;
}

function cirKindOf(name) {
  const c = String(name)[0];
  if (c === 'Đ' || c === 'đ' || c === 'D' || c === 'd') return 'L';
  if (c === 'A' || c === 'a') return 'A';
  if (c === 'V' || c === 'v') return 'V';
  if (c === 'K' || c === 'k' || c === 'S' || c === 's') return 'K';
  return 'R';
}
function cirPrettyName(name, k) {
  const rest = String(name).replace(/^[^0-9]+/, '');
  return CIR_KIND[k].letter + (rest || '');
}

function cirParseFormula(src) {
  let s = String(src || '');
  s = s.replace(/mắc\s*nối\s*tiếp/gi, ' nt ').replace(/mắc\s*song\s*song/gi, ' // ')
    .replace(/nối\s*tiếp/gi, ' nt ').replace(/song\s*song/gi, ' // ');

  const vals = {};
  s = s.replace(/([A-Za-zĐđ][A-Za-zĐđ0-9]*)\s*=\s*(\d+(?:[.,]\d+)?)\s*(?:Ω|ohm|V|A|W)?/g, (m, name, num) => {
    const v = parseFloat(String(num).replace(',', '.'));
    vals[name] = v;
    vals[name.toLowerCase()] = v;
    return ' ';
  });

  const toks = cirLex(s);
  if (!toks.length) throw new Error('Chưa có gì để vẽ');
  let i = 0;
  const peek = () => toks[i] || { k: 'eof' };

  const leafFrom = (name, forced) => {
    const k = cirKindOf(name);
    const nm = cirPrettyName(name, k);
    const key = name in vals ? name : (name.toLowerCase() in vals ? name.toLowerCase() : null);
    const v = forced !== undefined ? forced : (key ? vals[key] : undefined);
    return cirLeaf(k, v, nm);
  };

  function parseAtom() {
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
      let forced;
      if (peek().k === 'num') { forced = peek().v; i++; }
      return leafFrom(t.v, forced);
    }
    if (t.k === 'num') { i++; return leafFrom('R', t.v); }
    if (t.k === 'eof') throw new Error('Công thức bị cụt — thiếu linh kiện');
    throw new Error('Chỗ này cần tên linh kiện (R1, Đ1, A1…) hoặc dấu “(”');
  }
  function parseTerm() {
    let left = parseAtom();
    while (peek().k === '//') { i++; left = cirPar([left, parseAtom()]); }
    return left;
  }
  function parseExpr() {
    let left = parseTerm();
    while (peek().k === 'nt') { i++; left = cirSeries([left, parseTerm()]); }
    return left;
  }

  const root = parseExpr();
  if (peek().k !== 'eof') throw new Error('Thừa ký tự ở cuối công thức');

  const flat = n => {
    if (n.t === 's' || n.t === 'p') {
      n.kids = n.kids.map(flat);
      const merged = [];
      n.kids.forEach(c => { if (c.t === n.t) merged.push(...c.kids); else merged.push(c); });
      n.kids = merged;
      if (n.kids.length === 1) return n.kids[0];
    }
    return n;
  };
  const clean = flat(root);

  const U = vals.U !== undefined ? vals.U : (vals.u !== undefined ? vals.u : 12);
  const r = vals.r !== undefined ? vals.r : 0;
  return { root: clean, U: Math.max(0, U), r: Math.max(0, r) };
}

function cirFull(n) {
  if (n.t === 'e') return n.name;
  const inner = n.kids.map(cirFull).join(n.t === 'p' ? ' // ' : ' nt ');
  return '(' + inner + ')';
}
function cirStr(n, parentT) {
  if (n.t === 'e') return n.name;
  const s = n.kids.map(k => cirStr(k, n.t)).join(n.t === 'p' ? ' // ' : ' nt ');
  /* con khác phép với cha thì bọc ngoặc cho khỏi đọc nhầm */
  return (parentT && parentT !== n.t) ? '(' + s + ')' : s;
}

/* =========================================================
   2 · PHYSICS
   ========================================================= */
function cirR(n) {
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
  let inv = 0, anyFinite = false;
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

function cirSolve(root, U, rInside) {
  const Req = cirR(root);
  const r = Math.max(0, +rInside || 0);
  const open = Req === Infinity;
  const shorted = !open && Req === 0 && r === 0;
  const Rt = open ? Infinity : Req + r;
  const I = open ? 0 : (Rt > 0 ? U / Rt : 0);
  const Uext = open ? 0 : I * Req;
  const byId = {};
  const rows = [];

  const walk = (n, u, i) => {
    if (n.t === 'e') {
      const R = cirR(n);
      const row = { id: n.id, node: n, name: n.name, k: n.k, R, U: u, I: i, P: u * i };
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
      const Ic = (R === Infinity || R <= 0) ? 0 : u / R;
      walk(c, u, Ic);
    });
  };
  walk(root, Uext, I);
  return { Req, Rt, I, Uext, r, open, shorted, byId, rows, P: Uext * I };
}

/* =========================================================
   3 · MEASURE + DRAW
   ========================================================= */
const CIR_LEAF_W = 96;
const cirMeasure = n => {
  if (n.t === 'e') return { w: CIR_LEAF_W, h: n.probe ? 92 : 46 };
  if (n.t === 's') {
    const ms = n.kids.map(cirMeasure);
    return {
      w: ms.reduce((a, m) => a + m.w, 0) + Math.max(0, ms.length - 1) * 26,
      h: Math.max(46, ...ms.map(m => m.h))
    };
  }
  const ms = n.kids.map(cirMeasure);
  return {
    w: Math.max(70, ...ms.map(m => m.w)) + 60,
    h: ms.reduce((a, m) => a + m.h, 0) + Math.max(0, ms.length - 1) * 24
  };
};

function bdNum(x) {
  if (!isFinite(x)) return '∞';
  const v = Math.abs(x) < 5e-4 ? 0 : x;
  return (typeof f2 === 'function' ? f2(v, 2) : String(v));
}

function cirSvgBody(model, sol, opt) {
  opt = opt || {};
  const m = cirMeasure(model.root);
  const W = Math.max(560, m.w + 300);          /* tự co giãn theo mạch */
  const H = 52 + m.h + 132;
  const x0 = Math.round((W - m.w) / 2), y0 = 52;  /* luôn căn giữa */
  const cyR = y0 + m.h / 2;

  const out = [];
  const flow = [];
  const flowLeaves = [];
  const geo = { rungs: [], W, H, x0, y0, rootBox: { x: x0, y: y0, w: m.w, h: m.h, cy: cyR } };

  const WIRE = 'stroke="var(--ink)" stroke-width="1.6" fill="none" stroke-linejoin="round" stroke-linecap="round"';
  const line = (xa, ya, xb, yb) => out.push(`<path d="M${xa} ${ya}L${xb} ${yb}" ${WIRE}/>`);
  const path = d => out.push(`<path d="${d}" ${WIRE}/>`);
  const txt = (x, y, s, cls, anchor) =>
    out.push(`<text x="${x}" y="${y}" text-anchor="${anchor || 'middle'}" class="${cls}">${s}</text>`);

  function drawLeaf(n, x, y, w, h, info) {
    const cy = y + h / 2;
    const cx = x + w / 2;
    const half = 30, bh = 24;
    const row = sol.byId[n.id] || { U: 0, I: 0, P: 0, R: cirR(n) };
    const Rr = row.R;
    const G = `<g class="bd-part${opt.sel === n.id ? ' sel' : ''}" data-leaf="${n.id}">`;
    out.push(G);
    out.push(`<title>${n.name} · ${CIR_KIND[n.k].label}${isFinite(Rr) ? ' · R = ' + bdNum(Rr) + ' Ω' : ' · hở mạch'} · I = ${bdNum(row.I)} A · U = ${bdNum(row.U)} V</title>`);
    out.push(`<rect class="bd-hit" x="${x + 1}" y="${cy - 23}" width="${w - 2}" height="46" fill="transparent"/>`);
    line(x, cy, cx - half, cy);
    line(cx + half, cy, x + w, cy);

    if (n.k === 'R') {
      out.push(`<rect x="${cx - half}" y="${cy - bh / 2}" width="${half * 2}" height="${bh}" rx="2" fill="var(--paper)" stroke="var(--ink)" stroke-width="1.7"/>`);
      out.push(`<path d="M${cx - half + 6} ${cy - bh / 2}v${bh}M${cx + half - 6} ${cy - bh / 2}v${bh}" stroke="var(--rule-2)" stroke-width="1"/>`);
    } else if (n.k === 'L') {
      const glow = Math.max(0, Math.min(1.5, Math.abs(row.U) / 6));
      out.push(`<circle cx="${cx}" cy="${cy}" r="${19 + 11 * glow}" fill="url(#bdglow)" opacity="${(glow * 0.85).toFixed(2)}"/>`);
      out.push(`<circle cx="${cx}" cy="${cy}" r="14" fill="var(--paper)" stroke="var(--ink)" stroke-width="1.7"/>`);
      out.push(`<path d="M${cx - 9.9} ${cy - 9.9}L${cx + 9.9} ${cy + 9.9}M${cx + 9.9} ${cy - 9.9}L${cx - 9.9} ${cy + 9.9}" stroke="var(--ink)" stroke-width="1.3"/>`);
    } else if (n.k === 'K') {
      out.push(`<circle cx="${cx - 22}" cy="${cy}" r="2.6" fill="var(--ink)"/>`);
      out.push(`<circle cx="${cx + 22}" cy="${cy}" r="2.6" fill="var(--ink)"/>`);
      line(cx - 22, cy, cx - 3, cy);
      line(cx + 22, cy, cx + 3, cy);
      if (n.closed) out.push(`<path d="M${cx - 22} ${cy}L${cx + 20} ${cy}" stroke="var(--ink)" stroke-width="2.6" stroke-linecap="round"/>`);
      else out.push(`<path d="M${cx - 20} ${cy - 1}L${cx + 18} ${cy - 16}" stroke="var(--ink)" stroke-width="2.6" stroke-linecap="round"/>`);
    } else {
      out.push(`<circle cx="${cx}" cy="${cy}" r="14" fill="var(--paper)" stroke="var(--ink)" stroke-width="1.7"/>`);
      txt(cx, cy + 4.5, n.k, 'bd-letter');
    }

    txt(cx, cy - bh / 2 - 8, n.name, 'bd-name');
    let val = '';
    if (n.k === 'R' || n.k === 'L') val = bdNum(n.v) + ' Ω';
    else if (n.k === 'K') val = n.closed ? 'đóng' : 'mở';
    else if (n.k === 'A') val = bdNum(row.I) + ' A';
    else if (n.k === 'V') val = isFinite(Rr) ? bdNum(row.U) + ' V' : 'hở';
    txt(cx, cy + bh / 2 + 15, val, 'bd-val');

    if (n.probe) {
      const yv = cy + 46;
      out.push(`<path d="M${x + 8} ${cy}v${yv - cy}H${x + w - 8}V${cy}" fill="none" stroke="var(--accent)" stroke-width="1.2" stroke-dasharray="3 3"/>`);
      out.push(`<circle cx="${cx}" cy="${yv}" r="11" fill="var(--paper)" stroke="var(--accent)" stroke-width="1.5"/>`);
      txt(cx, yv + 3.6, 'V', 'bd-letter acc');
      txt(cx + 17, yv + 3.6, bdNum(row.U) + ' V', 'bd-val acc', 'start');
    }
    out.push('</g>');

    flowLeaves.push({ x, w, cy, I: row.I });
    if (info && info.rg) {
      info.rg.leafIds.push(n.id);
      if (info.direct) info.rg.items.push({ id: n.id, index: info.idx, x, w, cy, h });
    }
  }

  function draw(n, x, y, info) {
    const mm = cirMeasure(n);
    const cy = y + mm.h / 2;
    if (n.t === 'e') { drawLeaf(n, x, y, mm.w, mm.h, info); return; }
    if (n.t === 's') {
      let cx = x;
      n.kids.forEach((c, i) => {
        const cm = cirMeasure(c);
        const childInfo = info && info.rg
          ? (c.t === 'e' ? { rg: info.rg, idx: i, direct: !!info.direct } : { rg: info.rg, idx: i, direct: false })
          : null;
        if (c.t !== 'e' && info && info.rg && info.direct) {
          /* nhóm lồng: ghi một mục để thả trước/sau cả cụm */
          info.rg.items.push({ id: c.id, index: i, x: cx, w: cm.w, cy: cy, h: cm.h, group: true });
        }
        draw(c, cx, cy - cm.h / 2, childInfo);
        if (i < n.kids.length - 1) line(cx + cm.w, cy, cx + cm.w + 26, cy);
        cx += cm.w + 26;
      });
      return;
    }
    const busL = x + 30, busR = x + mm.w - 30;
    let yy = y;
    const centers = [];
    n.kids.forEach(c => { const cm = cirMeasure(c); centers.push(yy + cm.h / 2); yy += cm.h + 24; });
    line(busL, centers[0], busL, centers[centers.length - 1]);
    line(busR, centers[0], busR, centers[centers.length - 1]);
    line(x, cy, busL, cy);
    line(busR, cy, x + mm.w, cy);
    if (centers.length > 1) {
      out.push(`<circle cx="${busL}" cy="${centers[0]}" r="2" fill="var(--ink)"/>`);
      out.push(`<circle cx="${busR}" cy="${centers[0]}" r="2" fill="var(--ink)"/>`);
      out.push(`<circle cx="${busL}" cy="${centers[centers.length - 1]}" r="2" fill="var(--ink)"/>`);
      out.push(`<circle cx="${busR}" cy="${centers[centers.length - 1]}" r="2" fill="var(--ink)"/>`);
    }
    yy = y;
    n.kids.forEach((c, i) => {
      const cm = cirMeasure(c);
      const cxm = x + (mm.w - cm.w) / 2;
      if (info && info.rootLevel) {
        const rg = { chainId: c.id, items: [], leafIds: [], x: cxm, y: yy, w: cm.w, h: cm.h };
        geo.rungs.push(rg);
        if (c.t === 'e') draw(c, cxm, yy, { rg, idx: 0, direct: true });
        else if (c.t === 's') draw(c, cxm, yy, { rg, direct: true });
        else {
          rg.items.push({ id: c.id, index: 0, x: cxm, w: cm.w, cy: yy + cm.h / 2, h: cm.h, group: true });
          draw(c, cxm, yy, { rg, direct: false });
        }
      } else {
        draw(c, cxm, yy, info && info.rg ? { rg: info.rg, direct: false } : null);
      }
      line(busL, centers[i], cxm, centers[i]);
      line(cxm + cm.w, centers[i], busR, centers[i]);
      yy += cm.h + 24;
    });
  }

  const rootIsPar = model.root.t === 'p';
  if (rootIsPar) {
    draw(model.root, x0, y0, { rootLevel: true });
  } else {
    const rg = { chainId: model.root.id, items: [], leafIds: [], x: x0, y: y0, w: m.w, h: m.h, single: true };
    geo.rungs.push(rg);
    draw(model.root, x0, y0, { rg, direct: true });
  }

  /* ---- nguồn ---- */
  const sx0 = x0 - 66, sx1 = x0 + m.w + 66, yB = y0 + m.h + 66;
  const batX = (sx0 + sx1) / 2;
  path(`M${x0} ${cyR}H${sx0}V${yB}`);
  path(`M${sx1} ${yB}V${cyR}H${x0 + m.w}`);
  const gen = model.gen || { kind: 'battery', n: 2 };
  const gU = +model.U;
  if (gen.kind === 'ac') {
    line(sx0, yB, batX - 19, yB);
    line(batX + 19, yB, sx1, yB);
    out.push(`<circle cx="${batX}" cy="${yB}" r="19" fill="var(--paper)" stroke="var(--ink)" stroke-width="1.7"/>`);
    out.push(`<path class="bd-ac" d="M${batX - 11} ${yB}q5.5 -11 11 0t11 0" fill="none" stroke="var(--accent)" stroke-width="1.7" stroke-linecap="round"/>`);
    txt(batX, yB + 32, 'U = ' + bdNum(gU) + ' V ~ ' + (gen.f || 50) + ' Hz', 'bd-src');
  } else if (gen.kind === 'supply') {
    const bw = 74, bh = 38;
    line(sx0, yB, batX - bw / 2, yB);
    line(batX + bw / 2, yB, sx1, yB);
    out.push(`<rect x="${batX - bw / 2}" y="${yB - bh / 2}" width="${bw}" height="${bh}" rx="3" fill="var(--paper)" stroke="var(--ink)" stroke-width="1.7"/>`);
    out.push(`<rect x="${batX - bw / 2 + 8}" y="${yB - 10}" width="30" height="15" rx="1.5" fill="var(--ink)" opacity=".08"/>`);
    txt(batX - bw / 2 + 23, yB + 2, bdNum(gU) + 'V', 'bd-src');
    out.push(`<circle cx="${batX + 22}" cy="${yB}" r="7" fill="var(--card)" stroke="var(--ink-2)" stroke-width="1.4"/>`);
    out.push(`<path d="M${batX + 22} ${yB}v-5" stroke="var(--ink-2)" stroke-width="1.6" stroke-linecap="round"/>`);
    txt(batX, yB - bh / 2 - 8, 'nguồn điều chỉnh', 'bd-plate');
    txt(batX, yB + 30, 'U = ' + bdNum(gU) + ' V', 'bd-src');
  } else {
    const cells = gen.kind === 'battery' ? Math.max(1, Math.min(6, +gen.n || 2)) : 1;
    const cw = 13, span = cells * cw;
    line(sx0, yB, batX - span / 2, yB);
    line(batX + span / 2, yB, sx1, yB);
    for (let i = 0; i < cells; i++) {
      const cx = batX - span / 2 + cw * i + cw / 2;
      out.push(`<path d="M${cx - 4} ${yB - 14}v28" stroke="var(--ink)" stroke-width="2.2" stroke-linecap="round"/>`);
      out.push(`<path d="M${cx + 4} ${yB - 8}v16" stroke="var(--ink)" stroke-width="2.2" stroke-linecap="round"/>`);
    }
    txt(batX - span / 2 - 8, yB - 18, '+', 'bd-plate');
    txt(batX + span / 2 + 8, yB - 18, '−', 'bd-plate');
    txt(batX, yB + 30, (cells > 1 ? cells + ' pin · ' : '') + 'U = ' + bdNum(gU) + ' V', 'bd-src');
  }
  if (+model.r > 0) {
    const ry = (cyR + yB) / 2;
    out.push(`<rect x="${sx0 - 11}" y="${ry - 17}" width="22" height="34" rx="2" fill="var(--paper)" stroke="var(--ink)" stroke-width="1.6"/>`);
    txt(sx0 - 18, ry + 4, 'r ' + bdNum(model.r) + ' Ω', 'bd-val', 'end');
  }

  /* ---- dòng điện chạy ---- */
  const spd = v => Math.max(0.3, Math.min(4.5, 0.6 / (0.06 + Math.abs(v))));
  const cur = sol.I;
  if (cur > 1e-6) {
    const d1 = spd(cur);
    flow.push(`<path class="bd-cur" style="--d:${d1}s" d="M${batX - 13} ${yB}H${sx0}V${cyR}H${x0 + 2}"/>`);
    flow.push(`<path class="bd-cur" style="--d:${d1}s" d="M${x0 + m.w - 2} ${cyR}H${sx1}V${yB}H${batX + 13}"/>`);
    const ax = batX + (sx1 - batX) * 0.5;
    out.push(`<path d="M${ax + 8} ${yB}l-7 -4v8z" fill="var(--accent)"/>`);
    txt(ax + 14, yB - 9, 'I = ' + bdNum(cur) + ' A', 'bd-src acc', 'start');
  }
  flowLeaves.forEach(lf => {
    if (Math.abs(lf.I) < 1e-6) return;
    const xa = Math.max(x0 + 2, lf.x - 16), xb = Math.min(x0 + m.w - 2, lf.x + lf.w + 16);
    flow.push(`<path class="bd-cur" style="--d:${spd(lf.I)}s" d="M${xa} ${lf.cy}H${xb}"/>`);
  });

  if (sol.open) txt(W / 2, H - 12, 'Mạch hở — không có dòng điện', 'bd-warn');

  const svg = `<svg viewBox="0 0 ${W} ${H}" class="bd-svg" role="img" aria-label="Sơ đồ mạch điện">
    <defs><radialGradient id="bdglow">
      <stop offset="0" stop-color="#ffcf6b" stop-opacity=".95"/>
      <stop offset=".55" stop-color="#ffb03a" stop-opacity=".45"/>
      <stop offset="1" stop-color="#ff9c1a" stop-opacity="0"/>
    </radialGradient></defs>
    ${flow.join('')}${out.join('')}
  </svg>`;
  return { svg, geo };
}

/* =========================================================
   4 · STATE
   ========================================================= */
function cirDefaultRoot() {
  return cirPar([
    cirSeries([cirLeaf('R', 6, 'R1'), cirLeaf('L', 6, 'Đ1')]),
    cirLeaf('R', 12, 'R2')
  ]);
}
/* Validate a saved circuit tree before anyone draws or solves it.
   State comes from localStorage, which any interrupted write, old version, or
   hand edit can leave malformed — a group with `kids: null` was enough to make
   #/build throw on open and stay blank. A tree that cannot be repaired is
   replaced, not patched: a wrong circuit is worse than a default one. */
function cirValidNode(n, depth) {
  if (!n || typeof n !== 'object') return false;
  if (depth > 24) return false;
  if (n.t === 'e') {
    return typeof n.k === 'string' && !!CIR_KIND[n.k];
  }
  if (n.t !== 's' && n.t !== 'p') return false;
  if (!Array.isArray(n.kids) || !n.kids.length) return false;
  return n.kids.every(k => cirValidNode(k, depth + 1));
}

function cirModel() {
  if (!state.cir || !state.cir.root) state.cir = { U: 12, r: 0, root: cirDefaultRoot() };
  const c = state.cir;
  if (!isFinite(+c.U)) c.U = 12;
  if (!isFinite(+c.r)) c.r = 0;
  if (!c.gen) c.gen = { kind: 'battery', n: 2, f: 50 };
  if (!CIR_GEN[c.gen.kind]) c.gen.kind = 'battery';
  if (!cirValidNode(c.root, 0)) c.root = cirDefaultRoot();
  return c;
}
let cirSel = null;
let cirGeo = null;
let cirHist = [], cirFuture = [];

function cirSnapshot() {
  const c = cirModel();
  cirHist.push(JSON.stringify({ U: c.U, r: c.r, root: c.root }));
  if (cirHist.length > 40) cirHist.shift();
  cirFuture = [];
}
function cirRestore(json) {
  const o = JSON.parse(json);
  const c = cirModel();
  c.U = o.U; c.r = o.r; c.root = o.root;
  cirSel = null;
  save(); cirPaint();
}

/* =========================================================
   5 · PAGE
   ========================================================= */
function cirToolIcon(k) {
  const W = 58, H = 26, cy = 13, ink = 'var(--ink)';
  const lead = (a, b) => `<path d="M${a} ${cy}H${b}" stroke="${ink}" stroke-width="1.5" stroke-linecap="round"/>`;
  let body = '';
  if (k === 'R') {
    lead(2, 16); lead(42, 56);
    body = `<rect x="16" y="6" width="26" height="14" rx="2" fill="var(--paper)" stroke="${ink}" stroke-width="1.6"/>`;
  } else if (k === 'L') {
    lead(2, 20); lead(38, 56);
    body = `<circle cx="29" cy="13" r="9.5" fill="var(--paper)" stroke="${ink}" stroke-width="1.6"/>
      <path d="M22.5 6.5l13 13M35.5 6.5l-13 13" stroke="${ink}" stroke-width="1.2"/>`;
  } else if (k === 'K') {
    lead(2, 20); lead(38, 56);
    body = `<circle cx="20" cy="13" r="2.4" fill="${ink}"/><circle cx="38" cy="13" r="2.4" fill="${ink}"/>
      <path d="M22 12L38 3" stroke="${ink}" stroke-width="2" stroke-linecap="round"/>`;
  } else {
    lead(2, 18); lead(40, 56);
    body = `<circle cx="29" cy="13" r="11" fill="var(--paper)" stroke="${ink}" stroke-width="1.6"/>
      <text x="29" y="17" text-anchor="middle" font-family="var(--mono)" font-size="10" fill="${ink}">${k}</text>`;
  }
  return `<svg viewBox="0 0 ${W} ${H}" aria-hidden="true">${body}</svg>`;
}

function renderBoard() {
  const c = cirModel();
  const samples = ['R1 // R2 nt R3', '(R1 nt R2) // R3', 'R1 // (R2 nt R3)', 'R1 nt R2 nt R3', '(R1 // R2) nt (R3 // R4)'];

  $('#main').innerHTML = `<section class="wrap wide bd-page">
    ${pageHead('Bảng mạch · gõ công thức hay kéo thả', 'Một dòng công thức, cả sơ đồ hiện ra',
    'Gõ như trong vở — <b>nt</b> là nối tiếp, <b>//</b> là song song, ngoặc tròn để nhóm, U= và r= cho nguồn. Hoặc kéo linh kiện từ ô bên trái thả vào bảng; bấm vào linh kiện để sửa giá trị ngay trên hình.')}

    <div class="bd-formula">
      <div class="kicker">Công thức mạch</div>
      <div class="bd-fbox" id="bdFbox">
        <input id="bdF" value="" spellcheck="false" autocomplete="off" autocapitalize="off"
               placeholder="R1 // R2 nt R3" aria-label="Công thức mạch điện">
        <button class="btn sm" id="bdApply">Vẽ</button>
      </div>
      <div class="bd-hint">
        <span id="bdRead" class="bd-read"></span>
        <span class="bd-eg">Thử: ${samples.map(s => `<button data-eg="${s}">${s}</button>`).join('')}</span>
      </div>
      <div class="bd-err" id="bdErr" role="status"></div>
    </div>

    <div class="bd-grid">
      <aside class="bd-pal" aria-label="Hộp linh kiện">
        <div class="kicker">Kéo xuống bảng</div>
        <div class="bd-tools">
          ${CIR_KIND_ORDER.map(k => `<button class="bd-tool" data-tool="${k}" title="Kéo ${CIR_KIND[k].label.toLowerCase()} vào bảng">
            ${cirToolIcon(k)}<span>${CIR_KIND[k].label}</span></button>`).join('')}
        </div>
        <div class="kicker" style="margin-top:16px">Nguồn điện</div>
        <div class="bd-gens">
          ${Object.keys(CIR_GEN).map(k => `<button data-gen="${k}" class="${(c.gen || {}).kind === k ? 'on' : ''}" title="${CIR_GEN[k].note}">${CIR_GEN[k].name}</button>`).join('')}
        </div>
        <label class="bd-field"><span>U</span><input id="bdU" type="number" step="any" min="0" value="${c.U}"><i>V</i></label>
        <label class="bd-field"><span>r</span><input id="bdRin" type="number" step="any" min="0" value="${c.r}"><i>Ω</i></label>
        <div class="bd-genx" id="bdGenX"></div>
        <div class="bd-tips">Mẹo: kéo <b>V</b> thả lên một điện trở để mắc vôn kế song song. Bấm vào công tắc để đóng/mở.</div>
      </aside>

      <div class="bd-stage">
        <div class="bd-board" id="bdBoard">
          <div id="bdCanvas"></div>
          <div class="bd-trash" id="bdTrash" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="18" height="18"><path d="M5 7h14M10 7V5h4v2M7 7l1 13h8l1-13" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>
            <span>Thả để xoá</span>
          </div>
        </div>
        <div class="bd-toolbar">
          <button class="bd-btn" id="bdUndo" title="Hoàn tác (Ctrl+Z)">↶ Hoàn tác</button>
          <button class="bd-btn" id="bdRedo" title="Làm lại">↷</button>
          <button class="bd-btn" id="bdClear">Xoá hết</button>
          <button class="bd-btn" id="bdTidy" title="Tự căn lại sơ đồ cho gọn">Tự căn lại</button>
          <span class="bd-scrollhint">← vuốt ngang để xem hết sơ đồ →</span>
          <span class="bd-sp"></span>
          <button class="bd-btn" id="bdSvgt">Tải hình SVG</button>
          <button class="bd-btn" id="bdSaveBook">Lưu vào phiếu</button>
          <a class="bd-btn" href="#/builder" title="Dựng mạch lồng nhau không giới hạn độ sâu">Mạch lồng nhau →</a>
        </div>
      </div>
    </div>

    <div class="bd-outs" id="bdOuts"></div>
    <div class="bd-tablewrap"><div class="kicker">Từng linh kiện</div><div class="tbl-wrap"><table class="tbl" id="bdTab"></table></div></div>
    <div class="bd-notes" id="bdNotes"></div>
  </section>`;

  $('#bdF').value = cirStr(c.root);
  cirPaint();
  cirBind();
}

function cirPaint(opt) {
  opt = opt || {};
  const c = cirModel();
  const sol = cirSolve(c.root, c.U, c.r);
  const { svg, geo } = cirSvgBody(c, sol, { sel: cirSel });
  const host = $('#bdCanvas');
  if (!host) return;
  host.innerHTML = svg;
  if (opt.settle) {
    host.classList.remove('settle');
    void host.offsetWidth;
    host.classList.add('settle');
  }
  cirGeo = geo;

  const kpi = [
    { l: 'R tương đương', v: sol.Req, u: 'Ω' },
    { l: 'I toàn mạch', v: sol.I, u: 'A' },
    { l: 'U hai đầu mạch', v: sol.Uext, u: 'V' },
    { l: 'Công suất', v: sol.P, u: 'W' }
  ];
  const outs = $('#bdOuts');
  if (outs) outs.innerHTML = kpi.map(o =>
    `<div class="bd-kpi"><span>${o.l}</span><b>${isFinite(o.v) ? bdNum(o.v) : '∞'}<i>${o.u}</i></b></div>`).join('');

  const tab = $('#bdTab');
  if (tab) {
    const rows = sol.rows.filter(r => r.k !== 'V');
    cirLeaves(c.root).filter(l => l.probe && l.k !== 'V').forEach(l => {
      const rr = sol.byId[l.id];
      if (rr) rows.push({ id: 'pv_' + l.id, name: 'V kế ' + l.name, k: 'V', R: Infinity, U: rr.U, I: 0, P: 0, probe: true });
    });
    tab.innerHTML = `<thead><tr><th>Linh kiện</th><th>R (Ω)</th><th>I (A)</th><th>U (V)</th><th>P (W)</th><th>Số chỉ</th></tr></thead>
      <tbody>${rows.map(r => `<tr><td><b>${r.name}</b> <span class="bd-kind">${CIR_KIND[r.k].short}</span></td>
        <td class="mono">${isFinite(r.R) ? bdNum(r.R) : '∞'}</td>
        <td class="mono">${bdNum(r.I)}</td><td class="mono">${bdNum(r.U)}</td><td class="mono">${bdNum(r.P)}</td>
        <td class="mono">${r.k === 'A' ? bdNum(r.I) + ' A' : r.k === 'V' ? bdNum(r.U) + ' V' : '—'}</td></tr>`).join('')}</tbody>`;
  }

  const read = $('#bdRead');
  if (read) read.innerHTML = 'Máy hiểu: <b>' + cirFull(c.root) + '</b>';
  const fin = $('#bdF');
  if (fin && document.activeElement !== fin) fin.value = cirStr(c.root);

  const notes = [];
  if (sol.open) notes.push('Mạch hở: có công tắc mở hoặc vôn kế mắc nối tiếp nên dòng điện bằng 0.');
  if (sol.shorted) notes.push('Ngắn mạch: điện trở tương đương bằng 0 — thực tế sẽ cháy nguồn, đừng làm thật.');
  cirLeaves(c.root).forEach(l => {
    if (l.k !== 'L') return;
    const rr = sol.byId[l.id];
    if (rr && Math.abs(rr.U) > 1.15 * 6) notes.push(`<b>${l.name}</b> chịu ${bdNum(rr.U)} V — quá định mức 6 V, bóng dễ cháy.`);
  });
  const nn = $('#bdNotes');
  if (nn) nn.innerHTML = notes.map(n => `<p class="bd-note">${n}</p>`).join('');
}

/* =========================================================
   6 · INTERACTION
   ========================================================= */
/* Hàm gỡ listener cấp document của lượt vẽ trước (xem cirBind). */
let bdDocOff = null;

function cirBind() {
  const model = cirModel();
  document.body.classList.remove('bd-live');

  const inp = $('#bdF');
  const apply = () => {
    try {
      const p = cirParseFormula(inp.value);
      cirSnapshot();
      model.root = p.root; model.U = p.U; model.r = p.r;
      $('#bdErr').textContent = '';
      $('#bdFbox').classList.remove('err');
      const uu = $('#bdU'); if (uu) uu.value = model.U;
      const rr = $('#bdRin'); if (rr) rr.value = model.r;
      save(); cirPaint();
    } catch (e) {
      $('#bdErr').textContent = '⚠ ' + e.message;
      $('#bdFbox').classList.add('err');
    }
  };
  inp.oninput = apply;
  inp.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); apply(); inp.blur(); } };
  $('#bdApply').onclick = apply;
  $$('[data-eg]').forEach(b => b.onclick = () => { inp.value = b.dataset.eg; apply(); });

  const updSrc = () => {
    const u = parseFloat(String($('#bdU').value).replace(',', '.'));
    const r = parseFloat(String($('#bdRin').value).replace(',', '.'));
    model.U = isFinite(u) && u >= 0 ? u : 0;
    model.r = isFinite(r) && r >= 0 ? r : 0;
    save(); cirPaint();
  };
  $('#bdU').oninput = updSrc;
  $('#bdRin').oninput = updSrc;

  const paintGenX = () => {
    const host = $('#bdGenX');
    if (!host) return;
    const g = model.gen || (model.gen = { kind: 'battery', n: 2, f: 50 });
    if (g.kind === 'battery') {
      host.innerHTML = `<label class="bd-field"><span>n</span><input id="bdGenN" type="number" step="1" min="1" max="6" value="${g.n || 2}"><i>pin</i></label>
        <p class="bd-gentip">${(g.n || 2)} pin nối tiếp ⇒ ${bdNum(1.5 * (g.n || 2))} V. Đổi n là U tự nhảy theo.</p>`;
      const el = $('#bdGenN');
      if (el) el.oninput = () => {
        g.n = Math.max(1, Math.min(6, Math.round(+el.value || 1)));
        model.U = +(1.5 * g.n).toFixed(2);
        const u = $('#bdU'); if (u) u.value = model.U;
        save(); cirPaint();
        paintGenX();
      };
    } else if (g.kind === 'ac') {
      host.innerHTML = `<label class="bd-field"><span>f</span><input id="bdGenF" type="number" step="1" min="1" max="100" value="${g.f || 50}"><i>Hz</i></label>
        <p class="bd-gentip">Điện xoay chiều: số đo là giá trị hiệu dụng, đèn sáng nhấp nháy theo tần số.</p>`;
      const el = $('#bdGenF');
      if (el) el.oninput = () => {
        g.f = Math.max(1, Math.min(100, Math.round(+el.value || 50)));
        save(); cirPaint();
      };
    } else if (g.kind === 'pin') {
      host.innerHTML = `<p class="bd-gentip">Một pin 1,5 V. Muốn nhiều pin thì chọn “Bộ pin”.</p>`;
    } else {
      host.innerHTML = `<p class="bd-gentip">Vặn U từ 0 đến 24 V, r từ 0 đến 2 Ω — đúng như nguồn trong phòng thực hành.</p>`;
    }
  };
  paintGenX();
  $$('[data-gen]').forEach(b => b.onclick = () => {
    const k = b.dataset.gen;
    if (!CIR_GEN[k]) return;
    cirSnapshot();
    model.gen = model.gen || { n: 2, f: 50 };
    model.gen.kind = k;
    if (k === 'pin') { model.U = 1.5; model.r = 0.2; }
    if (k === 'battery') { model.gen.n = model.gen.n || 2; model.U = +(1.5 * model.gen.n).toFixed(2); model.r = +(0.2 * model.gen.n).toFixed(2); }
    if (k === 'supply') { model.U = Math.min(24, model.U || 12); model.r = 0; }
    if (k === 'ac') { model.U = 12; model.r = 0; }
    $$('[data-gen]').forEach(x => x.classList.toggle('on', x === b));
    const u = $('#bdU'); if (u) u.value = model.U;
    const r = $('#bdRin'); if (r) r.value = model.r;
    save(); cirPaint(); paintGenX();
    toast(CIR_GEN[k].name + ' · U = ' + bdNum(model.U) + ' V');
  });

  $('#bdTidy').onclick = () => {
    cirTidy();
  };

  $$('.bd-tool').forEach(t => {
    t.addEventListener('pointerdown', e => {
      e.preventDefault();
      cirStartDrag(e, { mode: 'new', kind: t.dataset.tool, label: CIR_KIND[t.dataset.tool].label });
    });
    /* bàn phím: Tab tới rồi Enter là thêm vào cuối nhánh đầu */
    t.addEventListener('click', e => {
      if (e.detail !== 0) return;
      cirSnapshot();
      cirInsertNew(t.dataset.tool, { mode: 'rung', chainId: (cirGeo.rungs[0] || {}).chainId, index: 1e9 });
      save(); cirPaint();
    });
  });

  $('#bdCanvas').addEventListener('dblclick', e => {
    const g = e.target.closest('[data-leaf]');
    if (!g) return;
    e.preventDefault();
    cirSelect(g.dataset.leaf);
    const vn = document.querySelector('#bdVn');
    if (vn) { vn.focus(); vn.select(); }
  });
  $('#bdCanvas').addEventListener('pointerdown', e => {
    const g = e.target.closest('[data-leaf]');
    if (!g) return;
    const id = g.dataset.leaf;
    const hit = cirFindParent(model.root, id);
    if (!hit) return;
    e.preventDefault();
    cirStartDrag(e, { mode: 'move', leafId: id, kind: hit.node.k, label: hit.node.name });
  });

  $('#bdUndo').onclick = () => {
    if (!cirHist.length) { toast('Không còn gì để hoàn tác'); return; }
    const c = cirModel();
    cirFuture.push(JSON.stringify({ U: c.U, r: c.r, root: c.root }));
    cirRestore(cirHist.pop());
  };
  $('#bdRedo').onclick = () => {
    if (!cirFuture.length) { toast('Không có bước nào để làm lại'); return; }
    const c = cirModel();
    cirHist.push(JSON.stringify({ U: c.U, r: c.r, root: c.root }));
    cirRestore(cirFuture.pop());
  };
  $('#bdClear').onclick = () => {
    cirSnapshot();
    model.root = cirSeries([cirLeaf('R', 10, 'R1')]);
    cirSel = null;
    save(); cirPaint(); cirClosePop();
    toast('Đã xoá về một điện trở');
  };
  $('#bdSvgt').onclick = () => {
    const svg = $('#bdCanvas svg');
    if (!svg) return;
    const clone = svg.cloneNode(true);
    clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    clone.setAttribute('width', '900');
    clone.setAttribute('height', String(Math.round(900 * (cirGeo.H / cirGeo.W))));
    const css = `text{font-family:'JetBrains Mono',ui-monospace,monospace}
.bd-name{font-size:10px;fill:#6b6a63}.bd-val{font-size:9.5px;fill:#b3402f}
.bd-letter{font-size:11px;fill:#17150f;font-weight:600}.bd-src{font-size:10px;fill:#17150f}
.bd-plate{font-size:9px;fill:#6b6a63}.bd-warn{font-size:10px;fill:#b3402f}
.bd-cur{display:none}.bd-hit{display:none}`;
    clone.insertAdjacentHTML('afterbegin', `<style>${css}</style>`);
    const text = new XMLSerializer().serializeToString(clone);
    const blob = new Blob([text], { type: 'image/svg+xml' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'mach-' + Date.now() + '.svg';
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    toast('Đã tải hình SVG');
  };
  $('#bdSaveBook').onclick = () => {
    const sol = cirSolve(model.root, model.U, model.r);
    state.book = state.book || [];
    state.book.unshift({
      id: 'board', name: 'Bảng mạch · ' + cirLeaves(model.root).length + ' linh kiện',
      vals: { U: model.U, r: model.r, R: sol.Req, I: sol.I },
      out: cirStr(model.root) + ' — R_tđ = ' + bdNum(sol.Req) + ' Ω · I = ' + bdNum(sol.I) + ' A',
      at: Date.now()
    });
    state.book = state.book.slice(0, 30);
    save(); toast('Đã lưu vào phiếu của tôi');
  };

  /* Nghe trên document là đúng (popup phải đóng được khi bấm ra ngoài canvas),
     nhưng listener cũ chưa bao giờ được gỡ: mỗi lần vào #/build lại gắn thêm
     một cái, và cái của lượt trước vẫn chạy trên trang khác. Gỡ cái cũ trước
     khi gắn cái mới, và gỡ hẳn khi rời trang. */
  if (bdDocOff) { try { bdDocOff(); } catch (e) {} bdDocOff = null; }
  const onDocDown = e => {
    const pop = document.querySelector('#bdPop');
    if (!pop) return;
    if (pop.contains(e.target)) return;
    if (e.target.closest && e.target.closest('[data-leaf]')) return;
    if (e.target.closest && e.target.closest('.bd-tool')) return;
    cirClosePop();
  };
  document.addEventListener('pointerdown', onDocDown, true);
  bdDocOff = () => {
    document.removeEventListener('pointerdown', onDocDown, true);
    document.onkeydown = null;
  };

  document.onkeydown = e => {
    if (!document.querySelector('#bdCanvas')) return;
    const tgt = e.target || {};
    if (/INPUT|TEXTAREA|SELECT/.test(tgt.tagName || '')) return;
    if ((e.ctrlKey || e.metaKey) && String(e.key).toLowerCase() === 'z') {
      e.preventDefault();
      (e.shiftKey ? $('#bdRedo') : $('#bdUndo')).click();
    } else if ((e.key === 'Delete' || e.key === 'Backspace') && cirSel) {
      e.preventDefault();
      cirDeleteSelected();
    } else if (e.key === 'Escape') {
      cirClosePop();
    }
  };
}

/* ---------- tự căn lại ---------- */
function cirTidy(silent) {
  const c = cirModel();
  /* 1 · dọn cây: gộp nhóm cùng phép, bỏ nhóm rỗng, bọc nhánh một phần tử */
  /* Collapse a group that holds exactly one child.
     The first version was `while (n.kids.length === 1) n = n.kids[0]`, which
     after one step assigns a LEAF to n — leaves have no `kids`, so the next
     iteration read `.length` off undefined and threw. Reachable in two clicks:
     "Xoá hết" leaves a series with one resistor, then "Tự căn lại" crashes.
     Re-check the type before touching kids at all. */
  const clean = n => {
    if (!n || n.t === 'e') return n;
    n.kids = (n.kids || []).map(clean).filter(Boolean);
    const merged = [];
    n.kids.forEach(k => {
      if (!k) return;
      /* splice a same-type child's children in place, but only if it has any:
         an empty group merged into its parent would still be a group with
         nothing in it, which is the case that produced empty branches. */
      if (k.t === n.t && Array.isArray(k.kids) && k.kids.length) merged.push(...k.kids);
      else merged.push(k);
    });
    n.kids = merged;
    while (n.t !== 'e' && Array.isArray(n.kids) && n.kids.length === 1) n = n.kids[0];
    return n;
  };
  c.root = clean(c.root) || cirLeaf('R', 10, 'R1');
  if (!c.root || (c.root.t !== 'e' && !(c.root.kids && c.root.kids.length))) {
    c.root = cirLeaf('R', 10, 'R1');
  }
  /* 2 · đánh số lại tên cho liền mạch: R1, R2… Đ1… A1… */
  const counters = {};
  cirWalk(c.root, n => {
    if (n.t !== 'e') return;
    const k = n.k;
    counters[k] = (counters[k] || 0) + 1;
    n.name = CIR_KIND[k].letter + counters[k];
  });
  /* 3 · bỏ vôn kế thừa (đã gỡ khỏi mọi điện trở) */
  cirWalk(c.root, (n, p, i) => {
    if (n.t === 'e' && n.k === 'V' && p && !n.probe) {
      /* giữ nguyên: vôn kế nối tiếp vẫn là bài học */
    }
    void p; void i;
  });
  save();
  cirSelectedReset();
  cirPaint({ settle: true });
  if (!silent) toast('Đã căn lại: ' + cirLeaves(c.root).length + ' linh kiện, tên đánh lại từ đầu');
}
function cirSelectedReset() { cirSel = null; const p = $('#bdPop'); if (p) p.remove(); }

/* ---------- chọn + bảng sửa nhanh ---------- */
function cirSelect(id) {
  cirSel = id;
  cirPaint({ sel: id });
  cirOpenPop(id);
}
function cirClosePop() {
  const p = $('#bdPop');
  if (p) p.remove();
  cirSel = null;
  cirPaint();
}
function cirDeleteSelected() {
  const c = cirModel();
  const hit = cirFindParent(c.root, cirSel);
  if (!hit || !hit.parent) { toast('Không xoá được phần tử gốc'); return; }
  cirSnapshot();
  hit.parent.kids.splice(hit.index, 1);
  if (!hit.parent.kids.length) {
    if (hit.parent === c.root) hit.parent.kids.push(cirLeaf('R', 10, 'R1'));
    else hit.parent.kids.push(cirLeaf('R', 10, cirNextName(c.root, 'R')));
  }
  cirSel = null;
  const pop = $('#bdPop'); if (pop) pop.remove();
  save(); cirPaint();
  toast('Đã xoá linh kiện');
}
function cirOpenPop(id) {
  const old = $('#bdPop');
  if (old) old.remove();
  const c = cirModel();
  const hit = cirFindParent(c.root, id);
  if (!hit || hit.node.t !== 'e') return;
  const n = hit.node;

  const g = document.querySelector(`[data-leaf="${id}"]`);
  const rect = g ? g.getBoundingClientRect() : { left: innerWidth / 2, top: innerHeight / 2, bottom: innerHeight / 2 };
  const pop = document.createElement('div');
  pop.className = 'bd-pop';
  pop.id = 'bdPop';
  pop.innerHTML = `
    <div class="bd-pop-h"><b>${n.name}</b><span>${CIR_KIND[n.k].label}</span><button class="bd-x" aria-label="Đóng">×</button></div>
    <div class="bd-kinds">${CIR_KIND_ORDER.map(k => `<button data-k="${k}" class="${k === n.k ? 'on' : ''}">${CIR_KIND[k].label}</button>`).join('')}</div>
    ${(n.k === 'R' || n.k === 'L') ? `
      <div class="bd-slide"><input type="range" min="0.5" max="100" step="0.5" value="${n.v}" id="bdVr"><input type="number" step="any" min="0" value="${n.v}" id="bdVn"><i>Ω</i></div>` : ''}
    ${n.k === 'K' ? `<button class="bd-switch ${n.closed ? 'on' : ''}" id="bdSw">${n.closed ? 'Đang ĐÓNG — bấm để mở' : 'Đang MỞ — bấm để đóng'}</button>` : ''}
    ${n.k === 'V' ? `<p class="bd-pophint">Vôn kế mắc nối tiếp sẽ chặn dòng. Kéo nó lên một điện trở để đo song song.</p>` : ''}
    <div class="bd-pop-f"><button id="bdL">◀</button><button id="bdRt">▶</button><button id="bdDel" class="danger">Xoá</button></div>`;

  document.body.appendChild(pop);
  cirAnchorPop(id, pop);

  pop.querySelector('.bd-x').onclick = cirClosePop;
  pop.querySelectorAll('.bd-kinds button').forEach(b => b.onclick = () => {
    if (b.dataset.k === n.k) return;
    cirSnapshot();
    n.k = b.dataset.k;
    n.v = CIR_KIND[n.k].val;
    n.name = cirNextName(c.root, n.k, n.id);
    n.probe = false;
    save(); cirPaint({ sel: id }); cirOpenPop(id);
  });
  const vr = pop.querySelector('#bdVr'), vn = pop.querySelector('#bdVn');
  if (vr) {
    const setV = v => {
      n.v = Math.max(0, parseFloat(v) || 0);
      vr.value = n.v; if (document.activeElement !== vn) vn.value = n.v;
      save(); cirPaint({ sel: id });
      cirAnchorPop(id, pop);
    };
    vr.onpointerdown = () => cirSnapshot();
    vn.onfocus = () => cirSnapshot();
    vr.oninput = () => setV(vr.value);
    vn.oninput = () => setV(vn.value);
  }
  const sw = pop.querySelector('#bdSw');
  if (sw) sw.onclick = () => {
    cirSnapshot();
    n.closed = !n.closed;
    save(); cirPaint({ sel: id }); cirOpenPop(id);
  };
  pop.querySelector('#bdDel').onclick = cirDeleteSelected;
  pop.querySelector('#bdL').onclick = () => cirMove(id, -1);
  pop.querySelector('#bdRt').onclick = () => cirMove(id, 1);
}
function cirAnchorPop(id, pop) {
  const g = document.querySelector(`[data-leaf="${id}"]`);
  if (!g || !pop) return;
  const r = g.getBoundingClientRect();
  let left = Math.min(r.left, innerWidth - pop.offsetWidth - 10);
  let top = r.bottom + 8;
  if (top + pop.offsetHeight > innerHeight - 10) top = Math.max(10, r.top - pop.offsetHeight - 8);
  pop.style.left = Math.max(10, left) + 'px';
  pop.style.top = top + 'px';
}
function cirMove(id, dir) {
  const c = cirModel();
  const hit = cirFindParent(c.root, id);
  if (!hit || !hit.parent) return;
  const k = hit.index + dir;
  if (k < 0 || k >= hit.parent.kids.length) { toast('Đã ở đầu/cuối nhánh'); return; }
  cirSnapshot();
  const arr = hit.parent.kids;
  [arr[hit.index], arr[k]] = [arr[k], arr[hit.index]];
  save(); cirPaint({ sel: id }); cirOpenPop(id);
}

/* ---------- kéo thả ---------- */
let bdDrag = null;
function cirStartDrag(e, info) {
  if (bdDrag) cirEndDrag();
  const ghost = document.createElement('div');
  ghost.className = 'bd-ghost';
  ghost.innerHTML = cirToolIcon(info.kind) + `<span>${info.label || ''}</span>`;
  document.body.appendChild(ghost);
  bdDrag = Object.assign({ ghost, moved: false, x0: e.clientX, y0: e.clientY }, info);
  cirMoveGhost(e.clientX, e.clientY);
  document.body.classList.add('bd-dragging');
  window.addEventListener('pointermove', cirOnMove);
  window.addEventListener('pointerup', cirOnUp);
  window.addEventListener('pointercancel', cirOnUp);
}
function cirMoveGhost(x, y) {
  if (!bdDrag) return;
  bdDrag.ghost.style.left = x + 'px';
  bdDrag.ghost.style.top = y + 'px';
}
function cirSvgPoint(x, y) {
  const svg = document.querySelector('#bdCanvas svg');
  if (!svg) return null;
  const ctm = svg.getScreenCTM();
  if (!ctm) return null;
  const p = svg.createSVGPoint();
  p.x = x; p.y = y;
  const q = p.matrixTransform(ctm.inverse());
  return { x: q.x, y: q.y, svg, ctm };
}
function cirInBoard(cx, cy) {
  const b = $('#bdBoard');
  if (!b) return false;
  const r = b.getBoundingClientRect();
  return cx >= r.left && cx <= r.right && cy >= r.top && cy <= r.bottom;
}
function cirHitTest(cx, cy) {
  const trash = $('#bdTrash');
  if (trash && trash.classList.contains('on')) {
    const r = trash.getBoundingClientRect();
    if (cx >= r.left && cx <= r.right && cy >= r.top && cy <= r.bottom) return { mode: 'trash' };
  }
  const sp = cirSvgPoint(cx, cy);
  if (!sp || !cirGeo || !cirInBoard(cx, cy)) return { mode: 'out' };
  let best = null, bestDy = 1e9;
  cirGeo.rungs.forEach(rg => {
    const band = Math.abs(sp.y - (rg.y + rg.h / 2));
    if (band > rg.h / 2 + 22) return;
    if (sp.x < rg.x - 70 || sp.x > rg.x + rg.w + 70) return;
    if (band > bestDy) return;
    let pick = null, dist = 1e9;
    (rg.items || []).forEach(it => {
      const d = Math.abs(sp.x - (it.x + it.w / 2));
      if (d < dist) { dist = d; pick = it; }
    });
    bestDy = band;
    if (pick) {
      const before = sp.x < pick.x + pick.w / 2;
      best = { mode: 'item', chainId: rg.chainId, index: pick.index + (before ? 0 : 1), item: pick, rung: rg };
    } else {
      best = { mode: 'rung', chainId: rg.chainId, index: 1e9, rung: rg };
    }
  });
  return best || { mode: 'new', rung: null };
}

function cirOnMove(e) {
  if (!bdDrag) return;
  if (Math.hypot(e.clientX - bdDrag.x0, e.clientY - bdDrag.y0) > 5) bdDrag.moved = true;
  cirMoveGhost(e.clientX, e.clientY);
  const canTrash = !!(bdDrag.moved && bdDrag.mode === 'move' && cirInBoard(e.clientX, e.clientY));
  $('#bdTrash').classList.toggle('on', canTrash);
  const t = cirHitTest(e.clientX, e.clientY);
  bdDrag.target = t;
  cirShowCaret(t);
}
function cirShowCaret(t) {
  let caret = $('#bdCaret');
  if (!caret) {
    caret = document.createElement('div');
    caret.id = 'bdCaret';
    caret.className = 'bd-caret';
    document.body.appendChild(caret);
  }
  const hide = () => { caret.style.display = 'none'; };
  if (!t || !bdDrag || !bdDrag.moved || t.mode === 'out' || t.mode === 'trash') return hide();
  const svg = document.querySelector('#bdCanvas svg');
  if (!svg) return hide();
  const ctm = svg.getScreenCTM();
  let sx, sy, h;
  if (t.mode === 'item' && t.item) {
    const p = svg.createSVGPoint();
    p.x = (t.index <= t.item.index) ? t.item.x - 2 : t.item.x + t.item.w + 2;
    p.y = t.item.cy;
    const q = p.matrixTransform(ctm);
    sx = q.x; sy = q.y; h = Math.max(40, t.item.h);
  } else if (t.mode === 'rung' && t.rung) {
    const p = svg.createSVGPoint();
    p.x = t.rung.x + t.rung.w + 4;
    p.y = t.rung.y + t.rung.h / 2;
    const q = p.matrixTransform(ctm);
    sx = q.x; sy = q.y; h = t.rung.h;
  } else {
    const p = svg.createSVGPoint();
    p.x = cirGeo.x0 + cirGeo.rootBox.w / 2;
    p.y = cirGeo.y0 + cirGeo.rootBox.h + 34;
    const q = p.matrixTransform(ctm);
    sx = q.x; sy = q.y; h = 34;
  }
  caret.style.display = 'block';
  caret.style.left = (sx - 1) + 'px';
  caret.style.top = (sy - h / 2) + 'px';
  caret.style.height = h + 'px';
}
function cirOnUp(e) {
  if (!bdDrag) return;
  const d = bdDrag;
  const t = cirHitTest(e.clientX, e.clientY);
  if (!d.moved) {
    if (d.mode === 'move' && d.leafId) { cirEndDrag(); cirSelect(d.leafId); return; }
    if (d.mode === 'new') {
      cirEndDrag();
      cirSnapshot();
      cirInsertNew(d.kind, { mode: 'rung', chainId: (cirGeo.rungs[0] || {}).chainId, index: 1e9 });
      save(); cirPaint();
      return;
    }
    cirEndDrag();
    return;
  }
  if (t.mode === 'trash') {
    cirEndDrag();
    if (d.mode === 'move') { cirSel = d.leafId; cirDeleteSelected(); }
    return;
  }
  cirEndDrag();
  if (t.mode !== 'item' && t.mode !== 'rung' && t.mode !== 'new') return;
  cirSnapshot();
  if (d.mode === 'new') cirInsertNew(d.kind, t);
  else cirMoveLeaf(d.leafId, t);
  save(); cirPaint();
  const pop = $('#bdPop'); if (pop) pop.remove();
  cirSel = null;
  cirPaint();
}
function cirEndDrag() {
  if (!bdDrag) return;
  bdDrag.ghost.remove();
  bdDrag = null;
  document.body.classList.remove('bd-dragging');
  const tr = $('#bdTrash'); if (tr) tr.classList.remove('on');
  const caret = $('#bdCaret'); if (caret) caret.style.display = 'none';
  window.removeEventListener('pointermove', cirOnMove);
  window.removeEventListener('pointerup', cirOnUp);
  window.removeEventListener('pointercancel', cirOnUp);
}

function cirNodeById(root, id) {
  let found = null;
  cirWalk(root, n => { if (n.id === id) found = n; });
  return found;
}
/* trả về một node SERIES để chèn vào (tự bọc nếu nhánh chỉ có 1 linh kiện) */
function cirChainForInsert(c, t) {
  if (t.mode === 'new') return null;
  const chain = t.chainId ? cirNodeById(c.root, t.chainId) : null;
  if (!chain) return c.root.t === 's' ? c.root : c.root.kids[0];
  if (chain.t === 's' || chain.t === 'p') return chain;
  /* nhánh đang là một linh kiện đơn: bọc thành chuỗi */
  const hit = cirFindParent(c.root, chain.id);
  if (hit && hit.parent) {
    const wrap = cirSeries([chain]);
    hit.parent.kids[hit.index] = wrap;
    return wrap;
  }
  const wrap = cirSeries([chain]);
  c.root = wrap;
  return wrap;
}
function cirInsertNew(kind, t) {
  const c = cirModel();
  const leaf = cirLeaf(kind, CIR_KIND[kind].val, cirNextName(c.root, kind));

  /* thả V lên một linh kiện = mắc vôn kế song song vào linh kiện đó */
  if (kind === 'V' && t.mode === 'item' && t.item) {
    const hit = cirFindParent(c.root, t.item.id);
    if (hit && hit.node.t === 'e') {
      hit.node.probe = !hit.node.probe;
      cirSel = hit.node.id;
      toast(hit.node.probe ? 'Đã mắc vôn kế song song với ' + hit.node.name : 'Đã gỡ vôn kế khỏi ' + hit.node.name);
      return;
    }
  }
  if (kind === 'V') toast('Vôn kế mắc nối tiếp sẽ chặn dòng — thả lên một linh kiện để đo song song');
  if (t.mode === 'new') {
    if (c.root.t === 'p') c.root.kids.push(leaf);
    else c.root = cirPar([c.root, leaf]);
    cirSel = leaf.id;
    toast('Đã thêm nhánh song song mới');
    return;
  }
  const chain = cirChainForInsert(c, t);
  if (!chain || !chain.kids) return;
  const idx = Math.max(0, Math.min(chain.kids.length, t.index === undefined || t.index > 1e6 ? chain.kids.length : t.index));
  chain.kids.splice(idx, 0, leaf);
  cirSel = leaf.id;
  toast('Đã chèn ' + leaf.name);
}
function cirMoveLeaf(leafId, t) {
  const c = cirModel();
  const hit = cirFindParent(c.root, leafId);
  if (!hit || !hit.parent) return;
  const node = hit.node;
  const from = hit.parent, fromIdx = hit.index;

  if (t.mode === 'new') {
    if (from === c.root && c.root.t === 'p' && c.root.kids.length === 1) return;   // đã đứng riêng một nhánh
    from.kids.splice(fromIdx, 1);
    if (!from.kids.length) from.kids.push(cirLeaf('R', 10, cirNextName(c.root, 'R')));
    if (c.root.t === 'p') c.root.kids.push(node);
    else c.root = cirPar([c.root, node]);
    cirSel = node.id;
    return;
  }
  const chain = cirChainForInsert(c, t);
  if (!chain || !chain.kids) return;
  let idx = (t.index === undefined || t.index > 1e6) ? chain.kids.length : t.index;
  if (chain === from && idx > fromIdx) idx--;
  from.kids.splice(fromIdx, 1);
  if (!from.kids.length) {
    if (from === c.root) from.kids.push(cirLeaf('R', 10, 'R1'));
    else from.kids.push(cirLeaf('R', 10, cirNextName(c.root, 'R')));
  }
  idx = Math.max(0, Math.min(chain.kids.length, idx));
  chain.kids.splice(idx, 0, node);
  cirSel = node.id;
}


/* ---- mạch lồng nhau ---- */
/* =========================================================
   CIRCUIT BUILDER — arbitrary series / parallel trees
   Add or remove resistors freely, nested to any depth.
   Code in English, UI in Vietnamese.
   ========================================================= */

let uidN = 0;
const uid = () => 'n' + (++uidN) + '_' + Math.random().toString(36).slice(2, 7);

const BUILD_DEFAULT = () => ({
  root: {
    id: uid(), type: 'series', children: [
      { id: uid(), type: 'R', v: 6 },
      { id: uid(), type: 'R', v: 12 },
      { id: uid(), type: 'parallel', children: [{ id: uid(), type: 'R', v: 8 }, { id: uid(), type: 'R', v: 24 }] }
    ]
  },
  U: 12, r: 0
});

function buildState() {
  if (!state.build) state.build = BUILD_DEFAULT();
  if (!state.build.root) state.build = BUILD_DEFAULT();
  return state.build;
}

/* ---------- tree helpers ---------- */
function nodeAt(root, path) {
  let n = root;
  for (const i of path) { if (!n.children) return null; n = n.children[i]; }
  return n;
}
function parentAt(root, path) { return nodeAt(root, path.slice(0, -1)); }

/* Moving or deleting a node by index assumes the path still points at a group
   with that many children. It does not: every click calls refresh(), which
   re-renders the tree, but a handler already attached to the old button still
   holds the old path — and after one move that path can point at a leaf.
   `par.children` was then undefined and the click threw. Resolve through this
   instead of reaching into `.children` directly. */
function childSlotOf(root, path) {
  const par = parentAt(root, path);
  const i = path[path.length - 1];
  if (!par || !Array.isArray(par.children)) return null;
  if (!(i >= 0 && i < par.children.length)) return null;
  return { par: par, i: i };
}

/* ---------- compute ---------- */
function reqOf(n) {
  if (!n) return 0;
  if (n.type === 'R') return Math.max(0, +n.v || 0);
  if (n.type === 'series') return n.children.reduce((a, c) => a + reqOf(c), 0);
  if (n.type === 'parallel') {
    const s = n.children.reduce((a, c) => a + 1 / Math.max(reqOf(c), 1e-9), 0);
    return s > 0 ? 1 / s : 0;
  }
  return 0;
}

function buildSolve(cfg) {
  const root = cfg.root;
  const Req = reqOf(root);
  const U = Math.max(0, +cfg.U || 0);
  const r = Math.max(0, +cfg.r || 0);
  const Rtot = Req + r;
  const I = Rtot > 0 ? U / Rtot : 0;
  const rows = [];
  let k = 0;
  const walk = (n, u, i, depth) => {
    if (n.type === 'R') {
      k++;
      rows.push({ n: 'R' + String(k).split('').map(d => '₁₂₃₄₅₆₇₈₉'[+d - 1] || d).join(''), R: +n.v || 0, U: u, I: i, P: u * i, depth });
      return;
    }
    if (n.type === 'series') {
      n.children.forEach(c => { const uu = i * reqOf(c); walk(c, uu, i, depth + 1); });
    } else {
      n.children.forEach(c => { const ii = reqOf(c) > 0 ? u / reqOf(c) : 0; walk(c, u, ii, depth + 1); });
    }
  };
  walk(root, I * Req, I, 0);
  return { Req, I, U, r, Rtot, rows, Uext: I * Req, P: U * I, Pload: I * I * Req };
}

/* ---------- measure + draw ---------- */
function measure(n) {
  if (n.type === 'R') return { w: 86, h: 34 };
  if (n.type === 'series') {
    const ms = n.children.map(measure);
    return {
      w: ms.reduce((a, m) => a + m.w, 0) + Math.max(0, ms.length - 1) * 30,
      h: Math.max(34, ...ms.map(m => m.h)) + 20
    };
  }
  const ms = n.children.map(measure);
  return {
    w: Math.max(70, ...ms.map(m => m.w)) + 56,
    h: ms.reduce((a, m) => a + m.h, 0) + Math.max(0, ms.length - 1) * 18
  };
}

function drawNode(n, x, y, out, names) {
  const m = measure(n);
  const cy = y + m.h / 2;
  const L = (x1, y1, x2, y2, extra) => out.push(`<path d="M${x1} ${y1}L${x2} ${y2}" stroke="var(--ink)" stroke-width="1.5" fill="none" ${extra || ''}/>`);

  if (n.type === 'R') {
    const bw = 66, bh = 26;
    out.push(`<rect x="${x + (m.w - bw) / 2}" y="${cy - bh / 2}" width="${bw}" height="${bh}" fill="var(--paper)" stroke="var(--ink)" stroke-width="1.5"/>`);
    L(x, cy, x + (m.w - bw) / 2, cy);
    L(x + (m.w + bw) / 2, cy, x + m.w, cy);
    const nm = names.get(n.id) || 'R';
    out.push(`<text x="${x + m.w / 2}" y="${cy - 6}" text-anchor="middle" font-family="var(--mono)" font-size="10" fill="var(--ink-2)">${nm}</text>`);
    out.push(`<text x="${x + m.w / 2}" y="${cy + 18}" text-anchor="middle" font-family="var(--mono)" font-size="9.5" fill="var(--accent)">${f2(n.v)} Ω</text>`);
    return;
  }

  if (n.type === 'series') {
    let cx = x;
    n.children.forEach((c, i) => {
      const cm = measure(c);
      drawNode(c, cx, y + (m.h - cm.h) / 2, out, names);
      if (i < n.children.length - 1) L(cx + cm.w, cy, cx + cm.w + 30, cy);
      cx += cm.w + 30;
    });
    return;
  }

  // parallel: two vertical buses, children stacked
  const left = x + 14, right = x + m.w - 14;
  let yy = y;
  const cys = [];
  n.children.forEach(c => { const cm = measure(c); cys.push(yy + cm.h / 2); yy += cm.h + 18; });
  L(left, cys[0], left, cys[cys.length - 1]);
  L(right, cys[0], right, cys[cys.length - 1]);
  L(x, cy, left, cy);
  L(right, cy, x + m.w, cy);
  yy = y;
  n.children.forEach((c, i) => {
    const cm = measure(c);
    const cx = x + (m.w - cm.w) / 2;
    drawNode(c, cx, yy, out, names);
    L(left, cys[i], cx, cys[i]);
    L(cx + cm.w, cys[i], right, cys[i]);
    yy += cm.h + 18;
  });
}

function svgBuild(cfg, res) {
  const m = measure(cfg.root);
  const padX = 150, padY = 46, bottom = 86;
  const W = m.w + padX + 76, H = m.h + padY + bottom;
  const x0 = padX, y0 = padY;
  const cy = y0 + m.h / 2;
  const out = [];
  const L = (x1, y1, x2, y2) => out.push(`<path d="M${x1} ${y1}L${x2} ${y2}" stroke="var(--ink)" stroke-width="1.5" fill="none"/>`);

  const names = new Map();
  res.rows.forEach((r, i) => names.set(res.nodes[i], r.n));
  drawNode(cfg.root, x0, y0, out, names);

  // outer loop to the source
  const bx = x0 - 58, railY = y0 + m.h + 58, x1 = x0 + m.w;
  L(x0, cy, bx, cy);
  const byBat = cy + (railY - cy) / 2;
  L(bx, cy, bx, byBat - 16);
  L(bx, byBat + 16, bx, railY);
  out.push(`<path d="M${bx - 11} ${byBat - 15}v30M${bx + 11} ${byBat - 9}v18" stroke="var(--ink)" stroke-width="1.8"/>`);
  out.push(`<text x="${bx - 18}" y="${byBat + 4}" text-anchor="end" font-family="var(--mono)" font-size="10" fill="var(--ink-2)">U = ${f2(cfg.U)} V</text>`);
  if (+cfg.r > 0) out.push(`<text x="${bx - 18}" y="${byBat + 18}" text-anchor="end" font-family="var(--mono)" font-size="9" fill="var(--ink-3)">r = ${f2(cfg.r)} Ω</text>`);
  L(bx, railY, x1 + 44, railY);
  L(x1 + 44, railY, x1 + 44, cy);
  L(x1, cy, x1 + 44, cy);
  out.push(`<path d="M${(bx + x1) / 2} ${railY}l-8 -4v8z" fill="var(--accent)"/>`);
  out.push(`<text x="${(bx + x1) / 2 + 12}" y="${railY - 8}" font-family="var(--mono)" font-size="9.5" fill="var(--accent)">I = ${f3(res.I)} A</text>`);

  return `<svg viewBox="0 0 ${Math.max(520, W)} ${Math.max(240, H)}" class="calc-svg" role="img" aria-label="Sơ đồ mạch tự dựng">${out.join('')}</svg>`;
}

/* =========================================================
   UI
   ========================================================= */
function renderBuild() {
  const cfg = buildState();
  if (!state.buildName) state.buildName = 'Mạch của tôi';

  const rows = [];
  const walk = (n, path, depth) => {
    rows.push({ n, path, depth });
    if (n.children) n.children.forEach((c, i) => walk(c, path.concat(i), depth + 1));
  };
  walk(cfg.root, [], 0);

  $('#main').innerHTML = `<section class="wrap wide">
    ${pageHead('Mạch tự dựng · thêm bớt R tuỳ ý', 'Không gò bó trong bốn sơ đồ mẫu',
    'Dựng mạch bằng cách lồng các nhóm nối tiếp và song song đến bất kỳ độ sâu nào. Máy tính điện trở tương đương, dòng qua từng điện trở và vẽ lại đúng cấu trúc bạn vừa dựng.')}
    <div class="build-grid">
      <div class="build-left">
        <div class="build-tree" id="buildTree"></div>
        <div class="build-src">
          <label class="cf-row"><span class="cf-l">Hiệu điện thế nguồn</span>
            <span class="cf-in"><input type="number" step="any" data-src="U" value="${cfg.U}"><i>V</i></span></label>
          <label class="cf-row"><span class="cf-l">Điện trở trong r</span>
            <span class="cf-in"><input type="number" step="any" data-src="r" value="${cfg.r}"><i>Ω</i></span></label>
        </div>
        <div class="build-tools">
          <button class="btn ghost sm" id="bSample1">Mẫu: cầu phân áp</button>
          <button class="btn ghost sm" id="bSample2">Mẫu: 3 nhánh hỗn hợp</button>
          <button class="btn ghost sm" id="bSample3">Mẫu: cầu cân bằng</button>
          <button class="btn ghost sm" id="bClear">Xoá về 1 điện trở</button>
        </div>
      </div>
      <div class="build-right">
        <div class="calc-res" id="buildRes"></div>
        <div class="calc-fig" id="buildFig"></div>
        <div class="kicker" style="margin:20px 0 8px">Từng điện trở</div>
        <div class="tbl-wrap"><table class="tbl" id="buildTab"></table></div>
        <div class="calc-actions">
          <button class="btn" id="buildSave">Lưu vào phiếu của tôi</button>
          <a class="btn ghost" href="#/calc">Các dạng giải khác →</a>
        </div>
      </div>
    </div>
  </section>`;

  const drawTree = () => {
    const host = $('#buildTree');
    host.innerHTML = rows.map(({ n, path, depth }) => {
      const p = path.join('.');
      const isR = n.type === 'R';
      const kind = isR ? 'R' : (n.type === 'series' ? '—' : '∥');
      const label = isR ? 'Điện trở' : (n.type === 'series' ? 'Nối tiếp' : 'Song song');
      const lim = depth >= 5;
      return `<div class="brow${isR ? ' is-r' : ''}" style="padding-left:${depth * 22}px" data-p="${p}">
        <span class="bkind">${kind}</span>
        <span class="bname">${label}</span>
        ${isR ? `<input class="bval" type="number" step="any" min="0" value="${n.v}" data-v="${p}"><span class="bunit">Ω</span>` : `<span class="bcount">${n.children.length} phần tử</span>`}
        <span class="bbtns">
          ${isR ? '' : `<button data-add-r="${p}" title="Thêm điện trở">+R</button>
          <button data-add-s="${p}" title="Thêm nhóm nối tiếp" ${lim ? 'disabled' : ''}>+—</button>
          <button data-add-p="${p}" title="Thêm nhóm song song" ${lim ? 'disabled' : ''}>+∥</button>`}
          <button data-up="${p}" title="Lên" ${path.length && path[path.length - 1] > 0 ? '' : 'disabled'}>↑</button>
          <button data-dn="${p}" title="Xuống">↓</button>
          <button data-del="${p}" title="Xoá" ${path.length ? '' : 'disabled'}>×</button>
        </span>
      </div>`;
    }).join('');
    wireTree();
  };

  const refresh = () => { save(); renderBuild(); };

  const wireTree = () => {
    $$('#buildTree [data-v]').forEach(inp => inp.onchange = () => {
      const n = nodeAt(cfg.root, inp.dataset.v.split('.').map(Number));
      n.v = Math.max(0, parseFloat(inp.value.replace(',', '.')) || 0);
      refresh();
    });
    $$('#buildTree [data-add-r]').forEach(b => b.onclick = () => {
      const path = b.dataset.addR === '' ? [] : b.dataset.addR.split('.').map(Number);
      nodeAt(cfg.root, path).children.push({ id: uid(), type: 'R', v: 10 });
      refresh();
    });
    $$('#buildTree [data-add-s]').forEach(b => b.onclick = () => {
      const path = b.dataset.addS === '' ? [] : b.dataset.addS.split('.').map(Number);
      nodeAt(cfg.root, path).children.push({ id: uid(), type: 'series', children: [{ id: uid(), type: 'R', v: 10 }, { id: uid(), type: 'R', v: 10 }] });
      refresh();
    });
    $$('#buildTree [data-add-p]').forEach(b => b.onclick = () => {
      const path = b.dataset.addP === '' ? [] : b.dataset.addP.split('.').map(Number);
      nodeAt(cfg.root, path).children.push({ id: uid(), type: 'parallel', children: [{ id: uid(), type: 'R', v: 10 }, { id: uid(), type: 'R', v: 10 }] });
      refresh();
    });
    $$('#buildTree [data-del]').forEach(b => b.onclick = () => {
      const path = b.dataset.del === '' ? [] : b.dataset.del.split('.').map(Number);
      if (!path.length) return;
      const slot = childSlotOf(cfg.root, path);
      if (!slot) return;
      slot.par.children.splice(slot.i, 1);
      if (!slot.par.children.length) {
        /* a group with no children is not a circuit; keep one resistor so the
           solver always has something to read */
        slot.par.children.push({ id: uid(), type: 'R', v: 10 });
      }
      refresh();
    });
    $$('#buildTree [data-up]').forEach(b => b.onclick = () => {
      const path = b.dataset.up.split('.').map(Number);
      const slot = childSlotOf(cfg.root, path);
      if (!slot || slot.i <= 0) return;
      const kids = slot.par.children;
      [kids[slot.i - 1], kids[slot.i]] = [kids[slot.i], kids[slot.i - 1]];
      refresh();
    });
    $$('#buildTree [data-dn]').forEach(b => b.onclick = () => {
      const path = b.dataset.dn.split('.').map(Number);
      const slot = childSlotOf(cfg.root, path);
      if (!slot || slot.i >= slot.par.children.length - 1) return;
      const kids = slot.par.children;
      [kids[slot.i + 1], kids[slot.i]] = [kids[slot.i], kids[slot.i + 1]];
      refresh();
    });
  };
  drawTree();

  $$('[data-src]').forEach(inp => inp.oninput = () => {
    cfg[inp.dataset.src] = Math.max(0, parseFloat(inp.value.replace(',', '.')) || 0);
    save(); update();
  });

  const update = () => {
    const s = buildSolve(cfg);
    $('#buildRes').innerHTML = [
      { l: 'R tương đương', v: s.Req, u: 'Ω' },
      { l: 'I toàn mạch', v: s.I, u: 'A' },
      { l: 'U hai đầu mạch', v: s.Uext, u: 'V' },
      { l: 'Công suất tiêu thụ', v: s.Pload, u: 'W' }
    ].map(o => `<div class="cr"><span class="cr-k">${o.l}</span><span class="cr-v">${f2(o.v)}<i>${o.u}</i></span></div>`).join('');
    $('#buildFig').innerHTML = `<div class="kicker">Hình vẽ tự động</div>${svgBuild(cfg, Object.assign({}, s, { nodes: nodesInOrder(cfg.root) }))}`;
    $('#buildTab').innerHTML = `<thead><tr><th>Điện trở</th><th>R (Ω)</th><th>I (A)</th><th>U (V)</th><th>P (W)</th></tr></thead>
      <tbody>${s.rows.map(r => `<tr><td>${r.n}</td><td class="mono">${f2(r.R)}</td><td class="mono">${f3(r.I)}</td><td class="mono">${f2(r.U)}</td><td class="mono">${f2(r.P)}</td></tr>`).join('')}</tbody>`;
  };
  update();

  const load = (obj) => { state.build = obj; save(); renderBuild(); };
  $('#bSample1').onclick = () => load({
    root: { id: uid(), type: 'series', children: [
      { id: uid(), type: 'R', v: 6 },
      { id: uid(), type: 'parallel', children: [{ id: uid(), type: 'R', v: 12 }, { id: uid(), type: 'R', v: 12 }] }
    ] }, U: 12, r: 0
  });
  $('#bSample2').onclick = () => load({
    root: { id: uid(), type: 'parallel', children: [
      { id: uid(), type: 'R', v: 6 },
      { id: uid(), type: 'series', children: [{ id: uid(), type: 'R', v: 4 }, { id: uid(), type: 'R', v: 8 }] },
      { id: uid(), type: 'R', v: 12 }
    ] }, U: 24, r: 1
  });
  $('#bSample3').onclick = () => load({
    root: { id: uid(), type: 'series', children: [
      { id: uid(), type: 'R', v: 10 },
      { id: uid(), type: 'parallel', children: [
        { id: uid(), type: 'series', children: [{ id: uid(), type: 'R', v: 20 }, { id: uid(), type: 'R', v: 30 }] },
        { id: uid(), type: 'series', children: [{ id: uid(), type: 'R', v: 30 }, { id: uid(), type: 'R', v: 20 }] }
      ] }
    ] }, U: 12, r: 0
  });
  $('#bClear').onclick = () => load({ root: { id: uid(), type: 'series', children: [{ id: uid(), type: 'R', v: 10 }] }, U: cfg.U, r: cfg.r });
  $('#buildSave').onclick = () => {
    const s = buildSolve(cfg);
    state.book = state.book || [];
    state.book.unshift({
      id: 'build', name: 'Mạch tự dựng (' + s.rows.length + ' điện trở)',
      vals: { U: cfg.U, r: cfg.r, R: s.Req },
      out: `R_tđ = ${f2(s.Req)} Ω · I = ${f3(s.I)} A · U = ${f2(cfg.U)} V`, at: Date.now()
    });
    state.book = state.book.slice(0, 30);
    save(); toast('Đã lưu vào phiếu của tôi');
  };
}

/* nodes in drawing order (for labels) */
function nodesInOrder(n, out) {
  out = out || [];
  if (n.type === 'R') { out.push(n.id); return out; }
  n.children.forEach(c => nodesInOrder(c, out));
  return out;
}


/* ---- mô phỏng ---- */
/* =========================================================
   BĂNG THÍ NGHIỆM — 3 bàn tương tác kiểu PhET, tự căn hình
   refr  : khúc xạ · phản xạ toàn phần
   shadow: bóng tối · bóng nửa tối
   energy: động năng · thế năng · ma sát
   Code in English, UI in Vietnamese.
   ========================================================= */

const SIM_DEF = { st: 'refr', th1: 42, n1: 1.0, n2: 1.33, rs: 22, xo: 330, ho: 62, h0: 1.6, m: 0.5, mu: 0.25, run: false, _s: 0 };
function simState() {
  if (!state.sim) state.sim = JSON.parse(JSON.stringify(SIM_DEF));
  const s = state.sim;
  Object.keys(SIM_DEF).forEach(k => { if (s[k] === undefined) s[k] = SIM_DEF[k]; });
  return s;
}
const SIM_TABS = [
  ['refr', 'Khúc xạ', 'Tia sáng đổi hướng khi qua mặt nước'],
  ['shadow', 'Bóng tối', 'Nguồn sáng · vật cản · màn'],
  ['energy', 'Động năng', 'Dốc nghiêng · ma sát · năng lượng']
];
const SIM_MED = [['Không khí', 1.0], ['Nước', 1.33], ['Thuỷ tinh', 1.5], ['Kim cương', 2.42]];

const simNum = (x, n) => {
  if (!isFinite(x)) return '—';
  const k = n === undefined ? 2 : n;
  let t = (+x).toFixed(k);
  if (t.indexOf('.') >= 0) t = t.replace(/0+$/, '').replace(/\.$/, '');
  return t === '-0' ? '0' : t.replace('.', ',');
};

/* =========================================================
   A · KHÚC XẠ
   ========================================================= */
function simRefrBody(S) {
  const W = 720, H = 430, cy = 210, cx = 372;
  const d2r = Math.PI / 180;
  const th1 = Math.max(0, Math.min(89, +S.th1));
  const n1 = Math.max(1, Math.min(2.5, +S.n1)), n2 = Math.max(1, Math.min(2.5, +S.n2));
  const sin2 = n1 * Math.sin(th1 * d2r) / n2;
  const tir = sin2 > 1;
  const th2 = tir ? NaN : Math.asin(Math.min(1, sin2)) / d2r;
  const L = 175;
  const R = (a, side) => ({
    x: cx + side * Math.sin(a * d2r) * L,
    y: cy - Math.cos(a * d2r) * L
  });
  const R2 = (a, side) => ({
    x: cx + side * Math.sin(a * d2r) * L,
    y: cy + Math.cos(a * d2r) * L
  });
  const inc = R(th1, -1);              /* tia tới đi từ trên-trái xuống */
  const ref = R(th1, 1);               /* phản xạ lên trên-phải */
  const refr = tir ? null : R2(th2, 1);
  const nm = a => simNum(a, 0);
  const fmt = v => (+v).toFixed(2).replace('.', ',');
  const nameOf = n => Math.abs(n - 1) < 0.02 ? 'không khí' : n < 1.4 ? 'nước' : n < 1.8 ? 'thuỷ tinh' : 'kim cương';
  const crit = n1 > n2 ? Math.asin(n2 / n1) / d2r : null;
  const arc = (a, side, up, col) => {
    const r = 62, t = a * d2r;
    const ex = cx + side * Math.sin(t) * r, ey = cy - (up ? 1 : -1) * Math.cos(t) * r;
    return `<path d="M${cx} ${cy - (up ? r : -r)} A${r} ${r} 0 0 ${side > 0 ? (up ? 1 : 0) : (up ? 0 : 1)} ${ex} ${ey}" fill="none" stroke="${col}" stroke-width="1.1" opacity=".65"/>`;
  };
  const lbl = (a, side, up, text, cls) => {
    /* như hình trong sách: nhãn nằm sát pháp tuyến, hai bên trục */
    const r = 86, t = Math.min(60, a / 2) * d2r;
    const y = cy + (up ? -1 : 1) * Math.max(34, Math.cos(t) * r);
    const x = cx + (side < 0 ? -40 : 40);
    return `<text x="${x}" y="${y}" text-anchor="${side < 0 ? 'end' : 'start'}" class="${cls}">${text}</text>`;
  };

  return `<div class="sim-stage">
    <svg viewBox="0 0 ${W} ${H}" class="sim-svg" id="simSvg" role="img" aria-label="Khúc xạ ánh sáng">
      <defs>
        <linearGradient id="simWaterG" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#4b93b6" stop-opacity=".20"/>
          <stop offset="1" stop-color="#4b93b6" stop-opacity=".07"/>
        </linearGradient>
        <marker id="mkInk" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M0 0L10 5L0 10z" fill="var(--ink)"/></marker>
        <marker id="mkAcc" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M0 0L10 5L0 10z" fill="var(--accent)"/></marker>
        <marker id="mkDim" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M0 0L10 5L0 10z" fill="var(--ink-3)"/></marker>
      </defs>
      <rect width="${W}" height="${H}" fill="var(--paper)"/>
      <rect x="0" y="${cy}" width="${W}" height="${H - cy}" fill="url(#simWaterG)"/>
      <line x1="0" y1="${cy}" x2="${W}" y2="${cy}" stroke="var(--ink)" stroke-width="1.6"/>
      <text x="18" y="${cy - 14}" class="sim-lab">${nameOf(n1).toUpperCase()} · n₁ = ${fmt(n1)}</text>
      <text x="18" y="${cy + 22}" class="sim-lab">${nameOf(n2).toUpperCase()} · n₂ = ${fmt(n2)}</text>
      <line x1="${cx}" y1="${cy - 168}" x2="${cx}" y2="${cy + 168}" stroke="var(--ink-3)" stroke-width="1" stroke-dasharray="6 5" opacity=".8"/>
      <text x="${cx + 7}" y="${cy - 160}" class="sim-lab">pháp tuyến</text>

      ${arc(th1, -1, true, 'var(--ink-2)')}
      ${tir ? '' : arc(th2, 1, false, 'var(--accent)')}
      ${th1 > 4 ? arc(th1, 1, true, 'var(--ink-3)') : ''}
      ${lbl(th1, -1, true, 'i = ' + nm(th1) + '°', 'sim-val')}
      ${tir ? '' : lbl(th2, 1, false, 'r = ' + simNum(th2, 1) + '°', 'sim-val acc')}

      <line x1="${inc.x}" y1="${inc.y}" x2="${cx}" y2="${cy}" stroke="var(--ink)" stroke-width="2" marker-end="url(#mkInk)"/>
      <text x="${inc.x + 4}" y="${inc.y - 8}" class="sim-tag">tia tới</text>

      <line x1="${cx}" y1="${cy}" x2="${ref.x}" y2="${ref.y}" stroke="var(--ink-2)" stroke-width="1.6"
        stroke-dasharray="${tir ? '0' : '6 4'}" marker-end="url(#mkDim)"/>
      <text x="${ref.x + 6}" y="${ref.y - 6}" class="sim-tag dim">tia phản xạ${tir ? ' toàn phần' : ''}</text>

      ${tir ? '' : `<line x1="${cx}" y1="${cy}" x2="${refr.x}" y2="${refr.y}" stroke="var(--accent)" stroke-width="2" marker-end="url(#mkAcc)"/>
      <text x="${refr.x + 8}" y="${refr.y + 4}" class="sim-tag acc">tia khúc xạ</text>`}

      <circle cx="${cx}" cy="${cy}" r="4.2" fill="var(--ink)"/>
      <circle cx="${cx}" cy="${cy}" r="8" fill="none" stroke="var(--ink)" stroke-width=".8" opacity=".35"/>
      ${tir ? `<text x="${W / 2}" y="${H - 18}" text-anchor="middle" class="sim-warn">i &gt; góc giới hạn ${simNum(crit, 1)}° ⇒ phản xạ toàn phần, không có tia khúc xạ</text>`
      : crit !== null ? `<text x="${W - 18}" y="${H - 18}" text-anchor="end" class="sim-lab">góc giới hạn ≈ ${simNum(crit, 1)}°</text>` : ''}
    </svg>
  </div>`;
}

function simRefrCtl(S) {
  return `<div class="sim-panel">
    <span class="kicker">Thay đổi</span>
    <label class="sim-row"><span>Góc tới i</span><input type="range" id="sTh1" min="0" max="89" step="1" value="${S.th1}"><b id="sTh1V">${S.th1}°</b></label>
    <div class="kicker" style="margin-top:14px">Môi trường trên (tia tới đi ra từ đây)</div>
    <div class="sim-chips">${SIM_MED.map(([n, v]) => `<button data-n1="${v}" class="${Math.abs(S.n1 - v) < 0.01 ? 'on' : ''}">${n} · ${simNum(v, 2)}</button>`).join('')}</div>
    <div class="kicker" style="margin-top:14px">Môi trường dưới</div>
    <div class="sim-chips">${SIM_MED.map(([n, v]) => `<button data-n2="${v}" class="${Math.abs(S.n2 - v) < 0.01 ? 'on' : ''}">${n} · ${simNum(v, 2)}</button>`).join('')}</div>
    <div class="sim-btns"><button class="btn ghost sm" id="sRec">Ghi vào sổ thí nghiệm</button></div>
    <div class="sim-note" id="simNote"></div>
  </div>`;
}

/* =========================================================
   B · BÓNG TỐI
   ========================================================= */
function shadowGeom(S) {
  const W = 720, H = 420, cy = 196, xs = 96, xScr = 652;
  const rs = Math.max(1, +S.rs), xo = Math.max(180, Math.min(560, +S.xo)), ho = Math.max(12, +S.ho);
  const at = (ya, yb) => {                       /* nối (xs, ya) qua (xo, yb) tới màn */
    const t = (xScr - xs) / (xo - xs);
    return ya + (yb - ya) * t;
  };
  /* bóng tối: tia từ mép XA của nguồn qua mép vật. nửa tối: tia từ mép gần. */
  const umT = at(cy - rs, cy - ho), umB = at(cy + rs, cy + ho);
  const penT = at(cy + rs, cy - ho), penB = at(cy - rs, cy + ho);
  const hasUmBra = umT < umB;
  return { W, H, cy, xs, xScr, rs, xo, ho, penT, penB, umT, umB, hasUmBra, scale: 0.4 };
}

function simShadowBody(S) {
  const g = shadowGeom(S);
  const rays = [];
  const pts = [[g.cy - g.rs, g.cy - g.ho], [g.cy + g.rs, g.cy + g.ho], [g.cy + g.rs, g.cy - g.ho], [g.cy - g.rs, g.cy + g.ho]];
  pts.forEach(([a, b], i) => {
    const t = (g.xScr - g.xs) / (g.xo - g.xs);
    const yEnd = a + (b - a) * t;
    rays.push(`<line x1="${g.xs}" y1="${a}" x2="${g.xScr}" y2="${yEnd}" stroke="var(--accent)" stroke-width=".9" opacity="${i === 2 ? .55 : .38}"/>`);
  });
  const clipped = (v) => Math.max(40, Math.min(g.H - 40, v));
  return `<div class="sim-stage">
    <svg viewBox="0 0 ${g.W} ${g.H}" class="sim-svg" id="simSvg" role="img" aria-label="Bóng tối và bóng nửa tối">
      <rect width="${g.W}" height="${g.H}" fill="var(--paper)"/>
      <rect x="${g.xScr}" y="26" width="16" height="${g.H - 52}" fill="var(--card)" stroke="var(--ink-2)" stroke-width="1.3"/>
      <text x="${g.xScr + 8}" y="20" text-anchor="middle" class="sim-lab">màn</text>
      ${rays.join('')}
      ${g.hasUmBra ? `<rect x="${g.xScr + 1}" y="${clipped(g.penT)}" width="14" height="${Math.max(2, clipped(g.penB) - clipped(g.penT))}" fill="var(--ink)" opacity=".16"/>` : ''}
      ${g.hasUmBra ? `<rect x="${g.xScr + 1}" y="${clipped(g.umT)}" width="14" height="${Math.max(2, clipped(g.umB) - clipped(g.umT))}" fill="var(--ink)" opacity=".85"/>` : `<rect x="${g.xScr + 1}" y="${clipped(g.penT)}" width="14" height="${Math.max(2, clipped(g.penB) - clipped(g.penT))}" fill="var(--ink)" opacity=".85"/>`}
      <g id="simLamp">
        <circle cx="${g.xs}" cy="${g.cy}" r="${g.rs + 7}" fill="url(#simLampG)"/>
        <line x1="${g.xs}" y1="${g.cy - g.rs}" x2="${g.xs}" y2="${g.cy + g.rs}" stroke="var(--ink)" stroke-width="2.6" stroke-linecap="round"/>
        <text x="${g.xs}" y="${g.cy - g.rs - 14}" text-anchor="middle" class="sim-lab">nguồn sáng</text>
      </g>
      <defs><radialGradient id="simLampG"><stop offset="0" stop-color="#ffd88a" stop-opacity=".85"/><stop offset="1" stop-color="#ffd88a" stop-opacity="0"/></radialGradient></defs>
      <g id="simBlocker" style="cursor:grab">
        <rect x="${g.xo - 5}" y="${g.cy - g.ho}" width="10" height="${g.ho * 2}" fill="var(--ink)" stroke="var(--accent)" stroke-width="1.4"/>
        <rect x="${g.xo - 22}" y="${g.cy - g.ho - 10}" width="44" height="${g.ho * 2 + 20}" fill="transparent"/>
        <text x="${g.xo}" y="${g.cy + g.ho + 22}" text-anchor="middle" class="sim-tag">vật cản · kéo ngang</text>
      </g>
      <line x1="${g.xScr - 12}" y1="${clipped(g.umT)}" x2="${g.xScr - 12}" y2="${clipped(g.umB)}" stroke="var(--ink)" stroke-width="1"/>
      <text x="${g.xScr - 20}" y="${(clipped(g.umT) + clipped(g.umB)) / 2 + 3}" text-anchor="end" class="sim-tag">${simNum((g.umB - g.umT) * g.scale, 1)} cm</text>
      <line x1="${g.xScr - 12}" y1="${clipped(g.penT)}" x2="${g.xScr - 12}" y2="${clipped(g.umT)}" stroke="var(--ink-3)" stroke-width="1" stroke-dasharray="3 3"/>
      <text x="${g.xScr - 20}" y="${clipped(g.penT) - 5}" text-anchor="end" class="sim-lab">bóng nửa tối</text>
    </svg>
  </div>`;
}

function simShadowCtl(S) {
  const g = shadowGeom(S);
  return `<div class="sim-panel">
    <span class="kicker">Thay đổi</span>
    <label class="sim-row"><span>Bề rộng nguồn</span><input type="range" id="sRs" min="1" max="60" step="1" value="${S.rs}"><b id="sRsV">${S.rs} px</b></label>
    <label class="sim-row"><span>Cao vật cản</span><input type="range" id="sHo" min="12" max="110" step="1" value="${S.ho}"><b id="sHoV">${S.ho} px</b></label>
    <label class="sim-row"><span>Vị trí vật</span><input type="range" id="sXo" min="180" max="560" step="1" value="${S.xo}"><b id="sXoV">${S.xo}</b></label>
    <div class="sim-stats">
      <div><b>${g.hasUmBra ? simNum((g.umB - g.umT) * g.scale, 1) : '0'}</b><span>cm · bóng tối</span></div>
      <div><b>${simNum((g.penB - g.penT) * g.scale, 1)}</b><span>cm · bóng nửa tối</span></div>
    </div>
    <div class="sim-btns"><button class="btn ghost sm" id="sRec">Ghi vào sổ thí nghiệm</button></div>
    <div class="sim-note">Nguồn càng rộng hoặc vật càng gần màn thì <b>bóng tối nhỏ lại</b> và vùng nửa tối loe ra. Kéo nguồn về 1 px là có nguồn điểm — lúc đó chỉ còn bóng tối sắc cạnh.</div>
  </div>`;
}

/* =========================================================
   C · ĐỘNG NĂNG
   ========================================================= */
const SIM_EN = { g: 9.8, px: 85, run: 4.0, flat: 5.2, x0: 84, y1: 292 };

function simEnergySolve(S) {
  const g = SIM_EN.g;
  const h0 = Math.max(0.2, +S.h0);
  const m = Math.max(0.05, +S.m);
  const mu = Math.max(0, +S.mu);
  const d1 = SIM_EN.run;                      /* chạy ngang trên dốc (m) */
  const L1 = Math.sqrt(d1 * d1 + h0 * h0);    /* chiều dài mặt dốc (m) */
  const sinA = h0 / L1, cosA = d1 / L1;
  const L2 = SIM_EN.flat;

  const stateAt = s => {
    const onSlope = s <= L1;
    const wf = mu * m * g * (cosA * Math.min(s, L1) + Math.max(0, s - L1));
    const hh = onSlope ? h0 * (1 - s / L1) : 0;
    const ek = Math.max(0, m * g * h0 - m * g * hh - wf);
    return { s, onSlope, wf, h: hh, v: Math.sqrt(2 * ek / m), ek, et: m * g * hh };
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

function simEnergyBody(S) {
  const p = simEnergySolve(S);
  const B = SIM_EN;
  const s = Math.max(0, Math.min(S._s || 0, p.sStop));
  const st = p.stateAt(s);
  const x0 = B.x0, y1 = B.y1, y0 = y1 - p.h0 * B.px;
  const x1 = x0 + p.d1 * B.px, x2 = x1 + p.L2 * B.px;
  const W = Math.round(x2 + 44), H = 420;

  const pt = (() => {
    if (s <= p.L1) { const k = s / p.L1; return { x: x0 + (x1 - x0) * k, y: y0 + (y1 - y0) * k }; }
    return { x: x1 + (s - p.L1) * B.px, y: y1 };
  })();

  const bx = 56, by = 30, barW = Math.round(Math.min(430, W - 150));
  const tot = Math.max(0.001, p.E0);
  const w1 = Math.max(0, st.ek / tot) * barW, w2 = Math.max(0, st.et / tot) * barW, w3 = Math.max(0, st.wf / tot) * barW;
  const ang = Math.atan2(p.h0, p.d1) * 180 / Math.PI;

  return `<div class="sim-stage">
    <svg viewBox="0 0 ${W} ${H}" class="sim-svg" id="simSvg" role="img" aria-label="Động năng và thế năng trên dốc">
      <rect width="${W}" height="${H}" fill="var(--paper)"/>
      <path d="M${x0} ${y0}L${x1} ${y1}H${x2}V${y1 + 34}H${x0}Z" fill="var(--rule)" opacity=".38"/>
      <path d="M${x0} ${y0}L${x1} ${y1}H${x2}" fill="none" stroke="var(--ink)" stroke-width="2"/>
      <line x1="${x0}" y1="${y0}" x2="${x0}" y2="${y1}" stroke="var(--ink-3)" stroke-width="1" stroke-dasharray="4 4"/>
      <text x="${x0 - 10}" y="${(y0 + y1) / 2}" text-anchor="end" class="sim-tag">h₀ = ${simNum(p.h0, 1)} m</text>
      <text x="${(x0 + x1) / 2 - 34}" y="${(y0 + y1) / 2 - 12}" class="sim-lab">dốc ${simNum(ang, 0)}°</text>
      <line x1="${x1}" y1="${y1 + 12}" x2="${x2}" y2="${y1 + 12}" stroke="var(--rule-2)" stroke-width="1"/>
      <text x="${(x1 + x2) / 2}" y="${y1 + 26}" text-anchor="middle" class="sim-lab">mặt ngang ${simNum(p.L2, 1)} m</text>

      <line x1="${pt.x}" y1="${pt.y}" x2="${pt.x}" y2="${y1 + 44}" stroke="var(--rule-2)" stroke-width="1" stroke-dasharray="3 3"/>
      <g id="simBall">
        <ellipse cx="${pt.x}" cy="${pt.y - 2}" rx="12" ry="3" fill="var(--ink)" opacity=".12"/>
        <circle cx="${pt.x}" cy="${pt.y - 13}" r="13" fill="var(--accent)" opacity=".94"/>
        <circle cx="${pt.x - 4}" cy="${pt.y - 17}" r="4" fill="#fff" opacity=".32"/>
      </g>
      <text x="${pt.x}" y="${y1 + 58}" text-anchor="middle" class="sim-tag">${simNum(s, 2)} m</text>

      <text x="${bx}" y="${by}" class="sim-lab">NĂNG LƯỢNG · cơ năng ban đầu ${simNum(p.E0, 1)} J</text>
      <rect x="${bx}" y="${by + 8}" width="${barW}" height="18" fill="var(--rule)"/>
      <rect x="${bx}" y="${by + 8}" width="${w1}" height="18" fill="var(--accent)"/>
      <rect x="${bx + w1}" y="${by + 8}" width="${w2}" height="18" fill="var(--green)"/>
      <rect x="${bx + w1 + w2}" y="${by + 8}" width="${w3}" height="18" fill="var(--ink-3)" opacity=".55"/>
      <g>
        <text x="${bx}" y="${by + 40}" class="sim-tag acc">■ động năng ${simNum(st.ek, 1)} J</text>
        <text x="${bx + 196}" y="${by + 40}" class="sim-tag" fill="var(--green)">■ thế năng ${simNum(st.et, 1)} J</text>
        <text x="${bx}" y="${by + 57}" class="sim-tag dim">■ mất do ma sát ${simNum(st.wf, 1)} J</text>
        <text x="${bx + 196}" y="${by + 57}" class="sim-tag">v = ${simNum(st.v, 2)} m/s</text>
      </g>
      ${p.offEnd ? `<text x="${W - 16}" y="${H - 14}" text-anchor="end" class="sim-warn">ma sát nhỏ quá — bóng chạy hết băng</text>` : ''}
    </svg>
  </div>`;
}

function simEnergyCtl(S) {
  const p = simEnergySolve(S);
  return `<div class="sim-panel">
    <span class="kicker">Thay đổi</span>
    <label class="sim-row"><span>Khối lượng m</span><input type="range" id="sM" min="0.1" max="2" step="0.05" value="${S.m}"><b id="sMV">${simNum(S.m, 2)} kg</b></label>
    <label class="sim-row"><span>Độ cao h₀</span><input type="range" id="sH0" min="0.4" max="2" step="0.05" value="${S.h0}"><b id="sH0V">${simNum(S.h0, 2)} m</b></label>
    <label class="sim-row"><span>Ma sát μ</span><input type="range" id="sMu" min="0" max="0.6" step="0.01" value="${S.mu}"><b id="sMuV">${simNum(S.mu, 2)}</b></label>
    <div class="sim-btns">
      <button class="btn sm" id="sRun">${S.run ? '❚❚ Dừng' : '▶ Thả bóng'}</button>
      <button class="btn ghost sm" id="sReset">Về đỉnh dốc</button>
    </div>
    <div class="sim-stats">
      <div><b>${simNum(p.E0, 1)}</b><span>J · năng lượng ban đầu</span></div>
      <div><b>${simNum(p.sStop - p.L1, 1)}</b><span>m · quãng đường trên mặt ngang</span></div>
    </div>
    <div class="sim-btns"><button class="btn ghost sm" id="sRec">Ghi vào sổ thí nghiệm</button></div>
    <div class="sim-note">Thả bóng: thế năng đổi dần thành động năng, nên <b>v lớn nhất ở chân dốc</b>. Phần bị ma sát “lấy đi” hiện màu xám — bật μ = 0 thì bóng chạy mãi.</div>
  </div>`;
}

/* =========================================================
   PAGE + BIND
   ========================================================= */
const SIM_BODY = { refr: simRefrBody, shadow: simShadowBody, energy: simEnergyBody };
const SIM_CTL = { refr: simRefrCtl, shadow: simShadowCtl, energy: simEnergyCtl };

function renderSim() {
  const S = simState();
  if (S.run && S.st !== 'energy') S.run = false;
  $('#main').innerHTML = `<section class="wrap wide sim-page">
    ${pageHead('Băng thí nghiệm · ánh sáng và chuyển động', 'Kéo là thấy, số đo hiện ngay',
    'Ba bàn tương tác như phòng thí nghiệm ảo: khúc xạ qua mặt nước, bóng tối – bóng nửa tối, và bóng lăn trên dốc với động năng – thế năng. Mọi hình đều tự căn lại theo số liệu bạn đặt.')}
    <div class="lab-tabs sim-tabs">${SIM_TABS.map(([k, t, s]) => `
      <button data-sim="${k}" class="${S.st === k ? 'on' : ''}"><b>${t}</b><span>${s}</span></button>`).join('')}</div>
    <div class="sim-grid">
      <div id="simStageHost">${SIM_BODY[S.st](S)}</div>
      <div id="simCtlHost">${SIM_CTL[S.st](S)}</div>
    </div>
  </section>`;
  simBind();
}

function simPaint() {
  const S = simState();
  const host = $('#simStageHost');
  if (host) host.innerHTML = SIM_BODY[S.st](S);
  const ctl = $('#simCtlHost');
  if (ctl) ctl.innerHTML = SIM_CTL[S.st](S);
  simBind();
}

let simTimer = null;
function simStopLoop() { if (simTimer) { clearInterval(simTimer); simTimer = null; } }

function simBind() {
  const S = simState();
  simStopLoop();

  $$('.sim-tabs [data-sim]').forEach(b => b.onclick = () => {
    simStopLoop();
    S.st = b.dataset.sim; S.run = false; S._s = 0;
    save(); renderSim();
  });

  const rec = $('#sRec');
  if (rec) rec.onclick = () => {
    const L = (typeof LAB_ST === 'function') ? LAB_ST() : null;
    if (!L) { toast('Chưa mở được sổ thí nghiệm'); return; }
    let cells = [];
    if (S.st === 'refr') {
      const n1 = +S.n1, n2 = +S.n2, th = +S.th1;
      const s2 = n1 * Math.sin(th * Math.PI / 180) / n2;
      cells = ['khúc xạ · n₁=' + simNum(n1, 2) + ' · n₂=' + simNum(n2, 2),
        'i=' + simNum(th, 0) + '°', s2 <= 1 ? 'r=' + simNum(Math.asin(s2) * 180 / Math.PI, 1) + '°' : 'phản xạ toàn phần'];
    } else if (S.st === 'shadow') {
      const g = shadowGeom(S);
      cells = ['bóng · nguồn ' + simNum(S.rs, 0) + ' px', 'vật ở ' + simNum(S.xo, 0),
        'bóng tối=' + simNum((g.umB - g.umT) * g.scale, 1) + ' cm', 'nửa tối=' + simNum((g.penB - g.penT) * g.scale, 1) + ' cm'];
    } else {
      const p = simEnergySolve(S), st = p.stateAt(Math.min(S._s || 0, p.sStop));
      cells = ['dốc · m=' + simNum(S.m, 2) + ' kg', 'h₀=' + simNum(S.h0, 1) + ' m', 'μ=' + simNum(S.mu, 2),
        'Eđ=' + simNum(st.ek, 1) + ' J', 'v=' + simNum(st.v, 2) + ' m/s'];
    }
    cells.unshift('băng thí nghiệm · ' + (S.st === 'refr' ? 'khúc xạ' : S.st === 'shadow' ? 'bóng tối' : 'động năng'));
    if (typeof labAddLog === 'function') labAddLog(L, cells);
    save(); toast('Đã ghi vào sổ thí nghiệm');
  };

  const slider = (id, key, fmt) => {
    const el = $('#' + id);
    if (!el) return;
    el.oninput = () => {
      S[key] = +el.value;
      const lab = $('#' + id + 'V');
      if (lab) lab.textContent = fmt(+el.value);
      save(); simPaint();
    };
  };

  if (S.st === 'refr') {
    slider('sTh1', 'th1', v => v + '°');
    $$('[data-n1]').forEach(b => b.onclick = () => { S.n1 = +b.dataset.n1; save(); simPaint(); });
    $$('[data-n2]').forEach(b => b.onclick = () => { S.n2 = +b.dataset.n2; save(); simPaint(); });
  }

  if (S.st === 'shadow') {
    slider('sRs', 'rs', v => v + ' px');
    slider('sHo', 'ho', v => v + ' px');
    slider('sXo', 'xo', v => String(v));
    /* kéo vật cản trên hình */
    const bl = $('#simBlocker');
    if (bl) {
      bl.onpointerdown = e => {
        e.preventDefault();
        const svg = $('#simSvg');
        const move = ev => {
          const box = svg.getBoundingClientRect();
          const x = (ev.clientX - box.left) * (720 / box.width);
          S.xo = Math.max(180, Math.min(560, Math.round(x)));
          const sl = $('#sXo'); if (sl) sl.value = S.xo;
          const lb = $('#sXoV'); if (lb) lb.textContent = String(S.xo);
          simPaint();
        };
        const up = () => { document.removeEventListener('pointermove', move); document.removeEventListener('pointerup', up); save(); };
        document.addEventListener('pointermove', move);
        document.addEventListener('pointerup', up);
      };
    }
  }

  if (S.st === 'energy') {
    slider('sM', 'm', v => simNum(v, 2) + ' kg');
    slider('sH0', 'h0', v => simNum(v, 2) + ' m');
    slider('sMu', 'mu', v => simNum(v, 2));
    const run = $('#sRun'), reset = $('#sReset');
    if (reset) reset.onclick = () => { S._s = 0; S.run = false; save(); simPaint(); };
    if (run) run.onclick = () => {
      S.run = !S.run;
      if (!S.run) { save(); simPaint(); return; }
      if ((S._s || 0) >= simEnergySolve(S).sStop - 0.01) S._s = 0;
      save(); simPaint();
      const p = simEnergySolve(S);
      simTimer = setInterval(() => {
        if (!document.querySelector('#simSvg')) { simStopLoop(); return; }
        const st = simState();
        const vNow = p.stateAt(Math.max(0, Math.min(st._s || 0, p.sStop))).v;
        let s = (st._s || 0) + Math.max(0.02, vNow * 0.055);
        if (s >= p.sStop) { s = p.sStop; st.run = false; simStopLoop(); }
        st._s = s;
        const host = $('#simStageHost');
        if (host) host.innerHTML = SIM_BODY.energy(st);
        const bar = $('#sRun');
        if (bar && !st.run) bar.textContent = '▶ Thả lại';
      }, 40);
    };
  }
}

/* dọn nhịp khi rời trang */
const __simRoute = window.addEventListener('hashchange', () => {
  if (!/^#\/sim/.test(location.hash)) simStopLoop();
});
void __simRoute;


/* ---- góc vật lí ---- */
/* =========================================================
   GÓC VẬT LÍ  #/special
   ---------------------------------------------------------
   The one page that only makes sense for physics. Four tools:

   1. READ THE PROBLEM — paste a Vietnamese physics problem and the
      engine pulls the numbers out and names the law that fits.
      This is not an AI call; it is a pattern matcher over the
      quantity units a Vietnamese textbook actually uses
      (Ω, V, A, W, J, N, m/s, kg/m³, °C, cal…). Everything runs
      locally, so it works offline and costs nothing.

   2. CONSTANTS + UNITS — the numbers you look up mid-exercise,
      with the SI prefix table, because half of all lost marks in
      physics are unit slips, not physics slips.

   3. SENSE CHECK — order-of-magnitude sanity: is 3000 A through a
      resistor physical? Students memorize formulas but forget that
      answers must be plausible.

   4. MEMORY PALACE — a deliberately tiny spaced-repetition ladder
      for the 12 formula clusters, using the same Leitner boxes as
      the flashcard system, so physics facts survive the exam.
   ========================================================= */

/* ---------- 1. quantity extraction ---------- */
/* Each unit knows: the quantity it measures, its SI factor, and the
   symbols a student might type. Order matters: longer first. */
const SP_UNITS = [
  { u: 'kΩ', q: 'R', f: 1e3 }, { u: 'MΩ', q: 'R', f: 1e6 }, { u: 'Ω', q: 'R', f: 1 },
  { u: 'mV', q: 'U', f: 1e-3 }, { u: 'kV', q: 'U', f: 1e3 }, { u: 'V', q: 'U', f: 1 },
  { u: 'mA', q: 'I', f: 1e-3 }, { u: 'A', q: 'I', f: 1 },
  { u: 'kW', q: 'P', f: 1e3 }, { u: 'W', q: 'P', f: 1 },
  { u: 'kJ', q: 'A', f: 1e3 }, { u: 'J', q: 'A', f: 1 },
  { u: 'km/h', q: 'v', f: 1 / 3.6 }, { u: 'm/s', q: 'v', f: 1 }, { u: 'km', q: 's', f: 1e3 },
  { u: 'cm³', q: 'V', f: 1e-6 }, { u: 'm³', q: 'V', f: 1 }, { u: 'lít', q: 'V', f: 1e-3 },
  { u: 'g/cm³', q: 'D', f: 1e3 }, { u: 'kg/m³', q: 'D', f: 1 },
  { u: 'g', q: 'm', f: 1e-3 }, { u: 'kg', q: 'm', f: 1 },
  { u: 'm', q: 's', f: 1 }, { u: 'cm', q: 's', f: 1e-2 }, { u: 'mm', q: 's', f: 1e-3 },
  { u: 'N', q: 'F', f: 1 }, { u: '°C', q: 't', f: 1 }, { u: 'cal', q: 'Q', f: 4.18 },
  { u: 'phút', q: 't', f: 60 }, { u: 'giây', q: 't', f: 1 }, { u: 'giờ', q: 't', f: 3600 },
  { u: 'Hz', q: 'f', f: 1 }, { u: 'nm', q: 'λ', f: 1e-9 }, { u: 'K', q: 'T', f: 1 },
];

const SP_QNAME = {
  R: 'điện trở', U: 'hiệu điện thế', I: 'cường độ dòng điện', P: 'công suất',
  A: 'công / năng lượng', v: 'vận tốc', s: 'quãng đường / độ dài', V: 'thể tích',
  D: 'khối lượng riêng', m: 'khối lượng', F: 'lực', t: 'nhiệt độ / thời gian',
  Q: 'nhiệt lượng', f: 'tần số', λ: 'bước sóng', T: 'nhiệt độ tuyệt đối',
};

/* Pull "12 Ω", "0,5 A", "1,2 kΩ" out of free text. */
function spParse(text) {
  const out = [];
  const src = String(text || '').replace(/\u00a0/g, ' ');
  /* number, optional space, unit word — longest unit first so kΩ beats Ω */
  const units = SP_UNITS.slice().sort((a, b) => b.u.length - a.u.length);
  units.forEach(({ u, q, f }) => {
    const re = new RegExp('(-?\\d+(?:[.,]\\d+)?)\\s*' + u.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&') +
      '(?![a-zA-ZÀ-ỹ])', 'g');
    let m;
    while ((m = re.exec(src))) {
      const raw = m[1].replace(',', '.');
      const val = parseFloat(raw);
      if (!isFinite(val)) continue;
      /* skip if this match is inside a longer unit already taken */
      if (out.some(o => o.start === m.index && o.unit.length > u.length)) continue;
      out.push({
        start: m.index, end: m.index + m[0].length,
        val, unit: u, qty: q, si: val * f, raw: m[0].trim(),
      });
    }
  });
  /* de-duplicate overlapping hits, keep the longest unit */
  out.sort((a, b) => a.start - b.start || (b.end - b.start) - (a.end - a.start));
  const keep = [];
  let lastEnd = -1;
  out.forEach(o => {
    if (o.start < lastEnd) return;
    keep.push(o);
    lastEnd = o.end;
  });
  return keep;
}

/* Which law fits these quantities? Ranked, with the reason spelled out. */
const SP_LAWS = [
  {
    id: 'ohm', name: 'Định luật Ôm', f: 'I = U / R',
    needs: ['U', 'R'], solve: 'I',
    why: 'Có hiệu điện thế và điện trở → tìm được cường độ dòng điện.',
  },
  {
    id: 'power', name: 'Công suất điện', f: 'P = U × I = I²R = U²/R',
    needs: ['U', 'I'], solve: 'P',
    why: 'Có U và I → công suất (hoặc ngược lại, tìm U khi biết P và I).',
  },
  {
    id: 'joule', name: 'Định luật Jun–Len-xơ', f: 'Q = I² R t',
    needs: ['I', 'R'], solve: 'Q',
    why: 'Có dòng điện, điện trở và thời gian → nhiệt lượng toả ra.',
  },
  {
    id: 'work', name: 'Công cơ học', f: 'A = F × s',
    needs: ['F', 's'], solve: 'A',
    why: 'Có lực và quãng đường → công thực hiện.',
  },
  {
    id: 'speed', name: 'Vận tốc', f: 'v = s / t',
    needs: ['s', 'v'], solve: 't',
    why: 'Có quãng đường và vận tốc → thời gian đi hết quãng đường.',
  },
  {
    id: 'density', name: 'Khối lượng riêng', f: 'D = m / V',
    needs: ['m', 'V'], solve: 'D',
    why: 'Có khối lượng và thể tích → khối lượng riêng.',
  },
  {
    id: 'heat', name: 'Phương trình cân bằng nhiệt', f: 'Q = m c Δt',
    needs: ['m', 't'], solve: 'Q',
    why: 'Có khối lượng và nhiệt độ → nhiệt lượng (cần thêm nhiệt dung riêng c).',
  },
];

function spSolve(text) {
  const qty = spParse(text);
  const have = {};
  qty.forEach(q => { if (!have[q.qty]) have[q.qty] = q; });
  const keys = Object.keys(have);

  const ranked = SP_LAWS.map(l => {
    const hit = l.needs.filter(n => have[n]).length;
    return { law: l, hit, full: hit === l.needs.length };
  }).filter(x => x.hit > 0).sort((a, b) => b.hit - a.hit);

  /* compute a numeric answer when the law is fully satisfied */
  let answer = null;
  const top = ranked.find(x => x.full);
  if (top) {
    const g = k => have[k] ? have[k].si : null;
    try {
      if (top.law.id === 'ohm') answer = { v: g('U') / g('R'), u: 'A', sym: 'I' };
      if (top.law.id === 'power') answer = { v: g('U') * g('I'), u: 'W', sym: 'P' };
      if (top.law.id === 'work') answer = { v: g('F') * g('s'), u: 'J', sym: 'A' };
      if (top.law.id === 'density') answer = { v: g('m') / g('V'), u: 'kg/m³', sym: 'D' };
      if (top.law.id === 'speed' && g('s') && g('v')) answer = { v: g('s') / g('v'), u: 's', sym: 't' };
    } catch (e) { answer = null; }
  }
  return { qty, have, ranked, answer, keys };
}

/* ---------- 2. constants ---------- */
const SP_CONST = [
  { s: 'c', n: 'Tốc độ ánh sáng', v: '3 × 10⁸', u: 'm/s' },
  { s: 'g', n: 'Gia tốc trọng trường', v: '9,8 (≈10)', u: 'm/s²' },
  { s: 'cₙ', n: 'Nhiệt dung riêng của nước', v: '4200', u: 'J/(kg·K)' },
  { s: 'cₙₕ', n: 'Nhiệt dung riêng của nhôm', v: '880', u: 'J/(kg·K)' },
  { s: 'Dₙ', n: 'Khối lượng riêng của nước', v: '1000', u: 'kg/m³' },
  { s: 'ρ', n: 'Điện trở suất của đồng', v: '1,7 × 10⁻⁸', u: 'Ω·m' },
  { s: 'p₀', n: 'Áp suất khí quyển', v: '1,013 × 10⁵', u: 'Pa' },
  { s: 'L', n: 'Nhiệt hoá hơi của nước', v: '2,26 × 10⁶', u: 'J/kg' },
];

const SP_PREFIX = [
  { p: 'k', n: 'kilo', f: '10³', e: 3 },
  { p: 'c', n: 'centi', f: '10⁻²', e: -2 },
  { p: 'm', n: 'mili', f: '10⁻³', e: -3 },
  { p: 'µ', n: 'micro', f: '10⁻⁶', e: -6 },
  { p: 'n', n: 'nano', f: '10⁻⁹', e: -9 },
  { p: 'M', n: 'mega', f: '10⁶', e: 6 },
];

/* ---------- 3. sense check ---------- */
/* Thresholds are deliberately generous — this is a "does this smell
   wrong" filter, not a grader. Every band cites a real textbook case. */
const SP_SENSE = [
  { q: 'I', min: 1e-6, max: 20, u: 'A', why: 'Mạch điện học ở lớp 9 thường dưới 5 A. Cỡ 1000 A là đoản mạch hoặc nhầm đơn vị.' },
  { q: 'U', min: 0.1, max: 1000, u: 'V', why: 'Nguồn pin/acquy trong phòng thí nghiệm 1,5–12 V; mạng điện 220 V.' },
  { q: 'R', min: 0.1, max: 1e6, u: 'Ω', why: 'Điện trở thường 1 Ω – 1 MΩ. Nhỏ hơn 0,1 Ω dễ là nhầm mili-ôhm.' },
  { q: 'P', min: 0.01, max: 3000, u: 'W', why: 'Bóng đèn 3–100 W; ấm điện ~1000 W. 10⁶ W là nhầm kW thành W.' },
  { q: 'v', min: 0.1, max: 100, u: 'm/s', why: 'Xe đạp ~5 m/s, xe máy ~15 m/s, âm thanh 340 m/s.' },
  { q: 'D', min: 100, max: 25000, u: 'kg/m³', why: 'Nước 1000, sắt 7800, chì 11300 kg/m³.' },
  { q: 'm', min: 1e-4, max: 100, u: 'kg', why: 'Dụng cụ thí nghiệm lớp 9 nặng gam đến vài kg.' },
];

function spSense(text) {
  return spParse(text).map(p => {
    const band = SP_SENSE.find(b => b.q === p.qty);
    if (!band) return null;
    const ok = p.si >= band.min && p.si <= band.max;
    return { ...p, ok, band, note: ok ? 'hợp lí' : 'đáng ngờ — ' + band.why };
  }).filter(Boolean);
}

/* ---------- 4. formula clusters for the memory ladder ---------- */
const SP_FORMULAS = [
  { id: 'f-ohm', q: 'I = ?', a: 'U / R', note: 'Định luật Ôm cho đoạn mạch' },
  { id: 'f-ohm2', q: 'R = ?', a: 'U / I', note: 'Từ định luật Ôm' },
  { id: 'f-ser', q: 'R tương đương, mắc nối tiếp?', a: 'R₁ + R₂ + …', note: 'Cùng dòng điện' },
  { id: 'f-par', q: 'R tương đương, mắc song song?', a: '1/R₁ + 1/R₂ + …', note: 'Cùng hiệu điện thế' },
  { id: 'f-p1', q: 'P = ? (theo U, I)', a: 'U × I', note: 'Công suất điện' },
  { id: 'f-p2', q: 'P = ? (theo I, R)', a: 'I² × R', note: 'Dạng toả nhiệt' },
  { id: 'f-p3', q: 'P = ? (theo U, R)', a: 'U² / R', note: 'Dạng dùng khi biết U' },
  { id: 'f-joule', q: 'Q = ? (Jun–Len-xơ)', a: 'I² R t', note: 'Nhiệt lượng toả ra' },
  { id: 'f-work', q: 'A = ? (công cơ học)', a: 'F × s', note: 'Lực cùng phương dịch chuyển' },
  { id: 'f-speed', q: 'v = ?', a: 's / t', note: 'Vận tốc trung bình' },
  { id: 'f-dens', q: 'D = ?', a: 'm / V', note: 'Khối lượng riêng' },
  { id: 'f-heat', q: 'Q = ? (nhiệt lượng)', a: 'm c Δt', note: 'Δt = t₂ − t₁' },
];

/* ---------- the page ---------- */
function renderSpecial() {
  const L = i18nLang();
  const en = L === 'en';

  /* formula ladder state lives in the study store so it shares the
     same Leitner boxes as the flashcard system */
  /* `state.study` is the persisted store key (see SAFE_KEYS in store.js), so the
     ladder keeps its progress across reloads. Read here directly: the old
     accessor lived in study.js, which the physics build does not ship. */
  const S = (state.study = state.study || {});
  S.specialBox = S.specialBox || {};

  $('#main').innerHTML = `<section class="wrap wide sy-page">
    ${pageHead(tl('special_title'),
    en ? 'only-here physics tools' : 'công cụ Vật lí chỉ có ở đây',
    en
      ? 'Paste a problem and the page reads the quantities out of it. Check whether an answer is even physically plausible. Look up constants. Drill the twelve formula clusters until they survive the exam.'
      : 'Dán một đề bài vào và trang tự đọc ra các đại lượng. Kiểm tra xem đáp án có hợp lí về mặt vật lí không. Tra hằng số. Luyện 12 cụm công thức tới khi nhớ được qua kì thi.')}

    <div class="sp-grid">

      <!-- 1. read the problem -->
      <section class="sp-card sp-wide">
        <div class="sp-h"><span class="kicker">01 · ${en ? 'Read the problem' : 'Đọc đề bài'}</span>
          <span class="sp-badge">${en ? 'runs offline' : 'chạy offline'}</span></div>
        <p class="sy-note">${en
      ? 'Paste a Vietnamese physics problem. Units are what make this work — Ω, V, A, W, J, N, m/s, kg/m³.'
      : 'Dán đề Vật lí tiếng Việt vào. Đơn vị chính là thứ làm được việc — Ω, V, A, W, J, N, m/s, kg/m³.'}</p>
        <textarea id="spIn" rows="4" placeholder="${en ? 'e.g. A resistor of 12 Ω is connected to 6 V. Find the current.' :
      'Ví dụ: Một điện trở 12 Ω mắc vào hiệu điện thế 6 V. Tính cường độ dòng điện.'}"></textarea>
        <div class="sy-btnrow">
          <button class="btn" id="spGo">${en ? 'Read it' : 'Đọc đề'}</button>
          <button class="btn ghost sm" id="spDemo">${en ? 'Try an example' : 'Thử ví dụ'}</button>
        </div>
        <div id="spOut" class="sp-out"></div>
      </section>

      <!-- 3. sense check -->
      <section class="sp-card">
        <div class="sp-h"><span class="kicker">02 · ${en ? 'Sense check' : 'Kiểm tra hợp lí'}</span></div>
        <p class="sy-note">${en
      ? 'Formulas do not warn you when an answer is absurd. This does: a 3000 A current through a lab resistor is not a physics result, it is a unit slip.'
      : 'Công thức không cảnh báo khi đáp án vô lí. Chỗ này thì có: dòng 3000 A qua một điện trở phòng thí nghiệm không phải kết quả vật lí, mà là nhầm đơn vị.'}</p>
        <div class="sp-sense-demo">
          ${spSense('I = 3000 A, U = 6 V, R = 12 Ω').map(r => `<div class="sp-sense-r ${r.ok ? 'ok' : 'no'}">
            <b>${r.raw}</b><span>${r.qty ? (SP_QNAME[r.qty] || r.qty) : ''}</span>
            <i>${r.note}</i></div>`).join('')}
        </div>
        <p class="sy-note">${en ? 'Paste your own numbers above to check them.' : 'Dán số của bạn ở ô trên để kiểm tra.'}</p>
      </section>

      <!-- 2. constants -->
      <section class="sp-card">
        <div class="sp-h"><span class="kicker">03 · ${en ? 'Constants' : 'Hằng số'}</span></div>
        <table class="sp-tab">
          <thead><tr><th>${en ? 'Symbol' : 'Kí hiệu'}</th><th>${en ? 'Value' : 'Giá trị'}</th><th>${en ? 'Unit' : 'Đơn vị'}</th></tr></thead>
          <tbody>${SP_CONST.map(c => `<tr><td><b>${c.s}</b> <span>${c.n}</span></td><td class="mono">${c.v}</td><td class="mono">${c.u}</td></tr>`).join('')}</tbody>
        </table>
        <div class="sp-h" style="margin-top:14px"><span class="kicker">${en ? 'SI prefixes' : 'Tiền tố SI'}</span></div>
        <div class="sp-prefix">${SP_PREFIX.map(p => `<span class="sp-pf"><b>${p.p}</b>${p.f}</span>`).join('')}</div>
        <p class="sy-note">${en
      ? 'Most lost marks in physics are unit slips, not physics slips. Convert first, calculate second.'
      : 'Phần lớn điểm mất trong Vật lí là do nhầm đơn vị, không phải do không hiểu. Đổi đơn vị trước, tính sau.'}</p>
      </section>

      <!-- 4. formula ladder -->
      <section class="sp-card sp-wide">
        <div class="sp-h"><span class="kicker">04 · ${en ? 'Formula ladder' : 'Thang công thức'}</span>
          <span class="sp-badge">${Object.keys(S.specialBox).filter(k => (S.specialBox[k] || 0) >= 4).length}/${SP_FORMULAS.length} ${en ? 'mastered' : 'đã thuộc'}</span></div>
        <p class="sy-note">${en
      ? 'Same Leitner boxes as your flashcards: right answer moves a card up a box, wrong answer drops it to box 1. Mastered = box 4 or higher, which means you recalled it three times on separate days.'
      : 'Cùng thang Leitner với thẻ ghi nhớ: đúng thì lên hộp, sai thì về hộp 1. “Đã thuộc” = hộp 4 trở lên, nghĩa là đã nhớ đúng ba lần ở ba ngày khác nhau.'}</p>
        <div class="sp-ladder">
          ${SP_FORMULAS.map(f => {
        const box = S.specialBox[f.id] || 0;
        return `<div class="sp-f" data-f="${f.id}">
              <div class="sp-f-q"><span class="sp-f-b" data-box="${box}">${box ? 'H' + box : '—'}</span>
                <b>${esc(f.q)}</b></div>
              <div class="sp-f-a">${esc(f.a)}</div>
              <i>${esc(f.note)}</i>
            </div>`;
      }).join('')}
        </div>
        <div class="sy-btnrow">
          <button class="btn" id="spDrill">${en ? 'Drill these' : 'Luyện 12 công thức'}</button>
        </div>
        <div id="spDrillOut"></div>
      </section>

    </div>
  </section>`;

  /* ---- read the problem ---- */
  const run = (text) => {
    const r = spSolve(text);
    const out = $('#spOut');
    if (!r.qty.length) {
      out.innerHTML = `<p class="sp-none">${en
        ? 'No quantities found. The engine reads units — try writing “12 Ω”, “0,5 A”, “6 V”.'
        : 'Không tìm thấy đại lượng nào. Máy đọc theo đơn vị — thử viết “12 Ω”, “0,5 A”, “6 V”.'}</p>`;
      return;
    }
    out.innerHTML = `
      <div class="sp-qty">${r.qty.map(q => `<span class="sp-chip"><b>${esc(q.raw)}</b>
        <i>${SP_QNAME[q.qty] || q.qty}</i></span>`).join('')}</div>
      ${r.ranked.length ? `<div class="sp-laws">${r.ranked.slice(0, 3).map(x => `
        <div class="sp-law ${x.full ? 'full' : ''}">
          <div class="sp-law-h"><b>${esc(x.law.name)}</b>
            <span class="mono">${esc(x.law.f)}</span>
            ${x.full ? `<span class="sp-tag">${en ? 'solvable' : 'giải được'}</span>` : ''}</div>
          <p>${esc(x.law.why)}</p>
        </div>`).join('')}</div>` : ''}
      ${r.answer ? `<div class="sp-ans"><span class="kicker">${en ? 'Answer' : 'Đáp số'}</span>
        <b>${r.answer.sym} = ${spFmt(r.answer.v)} ${r.answer.u}</b></div>` : ''}
      ${spSense(text).length ? `<div class="sp-sense">
        ${spSense(text).map(s => `<span class="sp-sense-p ${s.ok ? 'ok' : 'no'}">${esc(s.raw)}</span>`).join('')}
        ${spSense(text).every(s => s.ok) ? `<i class="sp-ok-t">${en ? 'all plausible' : 'đều hợp lí'}</i>`
        : `<i class="sp-no-t">${en ? 'something looks off' : 'có chỗ đáng ngờ'}</i>`}</div>` : ''}`;
  };

  $('#spGo').onclick = () => run($('#spIn').value);
  $('#spDemo').onclick = () => {
    const demo = en
      ? 'A resistor of 12 Ω is connected to a 6 V supply. Find the current.'
      : 'Một điện trở 12 Ω được mắc vào hiệu điện thế 6 V. Tính cường độ dòng điện chạy qua.';
    $('#spIn').value = demo;
    run(demo);
  };

  /* ---- formula drill ---- */
  const drill = $('#spDrill');
  if (drill) drill.onclick = () => {
    const idx = {};
    SP_FORMULAS.forEach(f => { idx[f.id] = f; });
    /* weakest first: box 0 … box 6 */
    const order = SP_FORMULAS.slice().sort((a, b) =>
      (S.specialBox[a.id] || 0) - (S.specialBox[b.id] || 0));
    let i = 0, right = 0;
    const host = $('#spDrillOut');
    const step = () => {
      if (i >= order.length) {
        host.innerHTML = `<div class="sp-done"><b>${right}/${order.length} ${en ? 'correct' : 'đúng'}</b>
          <p class="sy-note">${en ? 'Boxes updated. Come back tomorrow — spacing is the point.'
          : 'Đã cập nhật hộp. Mai quay lại — giãn cách mới là điều tạo ra trí nhớ.'}</p></div>`;
        save();
        return;
      }
      const f = order[i];
      host.innerHTML = `<div class="sp-drill">
        <span class="kicker">${i + 1}/${order.length}</span>
        <p class="sp-drill-q">${esc(f.q)}</p>
        <input id="spDA" type="text" placeholder="${en ? 'formula…' : 'công thức…'}">
        <div class="sy-btnrow"><button class="btn sm" id="spDGo">${en ? 'Check' : 'Kiểm tra'}</button>
          <button class="btn ghost sm" id="spDSee">${en ? 'Show' : 'Xem đáp án'}</button></div>
        <p class="sy-note" id="spDRes"></p>
      </div>`;
      const judge = (showOnly) => {
        const got = showOnly ? '' : $('#spDA').value;
        const ok = !showOnly && spFormulaMatch(got, f.a);
        if (!showOnly) {
          const box = S.specialBox[f.id] || 0;
          S.specialBox[f.id] = ok ? Math.min(6, box + 1) : 1;
          if (ok) right++;
          save();
        }
        $('#spDRes').innerHTML = (showOnly ? '' :
          ok ? `<b class="sp-y">✓ ${en ? 'correct' : 'đúng'}</b>` : `<b class="sp-n">✕ ${en ? 'not quite' : 'chưa đúng'}</b>`)
          + ` <span class="mono">${esc(f.a)}</span>`;
        i++;
        setTimeout(step, showOnly ? 900 : 620);
      };
      $('#spDGo').onclick = () => judge(false);
      $('#spDA').onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); judge(false); } };
      $('#spDSee').onclick = () => judge(true);
      $('#spDA').focus();
    };
    step();
  };
}

/* Format a computed number the way a physics answer should look. */
function spFmt(v) {
  if (!isFinite(v)) return '—';
  const a = Math.abs(v);
  if (a !== 0 && (a < 0.01 || a >= 1e5)) {
    const e = Math.floor(Math.log10(a));
    const m = v / Math.pow(10, e);
    return m.toFixed(2).replace('.', ',') + ' × 10' + spSup(e);
  }
  return (Math.round(v * 1000) / 1000).toString().replace('.', ',');
}
function spSup(n) {
  const map = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
  return String(n).split('').map(c => map[c] || c).join('');
}

/* Formula answers are typed, so be generous: ignore spaces, case,
   and × vs * vs . — the student knows the physics, not the syntax. */
function spFormulaMatch(input, answer) {
  const norm = s => String(s || '').toLowerCase()
    .replace(/[×⋅·*]/g, '').replace(/\s+/g, '').replace(/\./g, '').replace(/,/g, '');
  const a = norm(input), b = norm(answer);
  if (!a) return false;
  if (a === b) return true;
  /* allow "U/R" for "U / R" and "I2Rt" for "I² R t" */
  return a.replace(/²/g, '2').replace(/³/g, '3') === b.replace(/²/g, '2').replace(/³/g, '3');
}


/* ---- mục Vật lí ---- */
/* =========================================================
   TRANG VẬT LÍ · #/physics
   ---------------------------------------------------------
   Trang vào của môn. Chỉ bốn việc, theo thứ tự:
     1. đang ở đâu trong lộ trình, ca tiếp theo là gì
     2. các công cụ, nhóm theo việc cần làm
     3. công thức đã thuộc và chủ đề cần ôn lại
     4. tiến độ từng giai đoạn
   Mọi con số lấy từ trạng thái hiện có; không có số liệu cứng.
   ========================================================= */

/* Danh mục công cụ là dữ liệu, để trang này không lệch khỏi các route thật.
   `need` nói khi nào nên mở công cụ đó. Tên gọi khớp tiêu đề trong từng màn. */
const PH_TOOLS = [
  {
    group: 'Giải bài',
    items: [
      { href: '#/calc', name: 'Máy giải đề', need: 'Nhập số liệu, ra lời giải và hình vẽ' },
      { href: '#/special', name: 'Đọc đề tự động', need: 'Dán nguyên đề, máy tìm đại lượng và định luật' },
      { href: '#/solve', name: 'Bài giải mẫu', need: 'Bài tự luận mở dần theo từng bước' },
    ],
  },
  {
    group: 'Mạch điện',
    items: [
      { href: '#/build', name: 'Bảng mạch', need: 'Gõ công thức hoặc kéo thả linh kiện' },
      { href: '#/builder', name: 'Mạch tự dựng', need: 'Thêm bớt điện trở, nối tiếp hoặc song song' },
    ],
  },
  {
    group: 'Thực hành',
    items: [
      { href: '#/lab', name: 'Phòng thí nghiệm', need: 'Bốn bàn thực hành, đo đạc ngay trên màn hình' },
      { href: '#/sim', name: 'Mô phỏng', need: 'Xem hiện tượng chạy thay vì chỉ đọc công thức' },
    ],
  },
  {
    group: 'Ôn tập',
    items: [
      { href: '#/flash', name: 'Thẻ công thức', need: 'Ôn theo hộp lặp lại cách quãng' },
      { href: '#/review', name: 'Ôn đúng lúc', need: 'Câu đến hạn được hỏi lại trước khi quên' },
      { href: '#/papers', name: 'Luyện đề', need: 'Đề tự tạo, chấm theo chủ đề' },
      { href: '#/exam', name: 'Đề thi thử', need: 'Bốc đề ngẫu nhiên, nộp bài có bảng điểm' },
      { href: '#/qa', name: 'Hỏi đáp', need: 'Ngân hàng câu hỏi có đáp án' },
    ],
  },
  {
    group: 'Tra cứu',
    items: [
      { href: '#/notes', name: 'Sổ tay công thức', need: 'Tra nhanh công thức của cả chương trình' },
      { href: '#/library', name: 'Bài giảng', need: 'Bài giảng chọn lọc, xếp theo chủ đề' },
      { href: '#/sheet', name: 'Phiếu in', need: 'Soạn phiếu bài tập để in' },
      { href: '#/stats', name: 'Thống kê', need: 'Kết quả làm bài và tiến độ' },
    ],
  },
];

/* Chủ đề yếu nhất, tính từ đáp án thật. Dưới ba câu thì chưa đủ dữ liệu để gọi
   là "yếu"; nói khác đi sẽ đưa học sinh đi ôn những thứ họ đã thuộc. */
function phWeakTopics(limit) {
  /* Đáp án lưu theo mã câu hỏi, không kèm chủ đề; chủ đề tra từ ngân hàng câu hỏi. */
  const topicOf = {};
  (typeof QS !== 'undefined' ? QS : []).forEach(q => { topicOf[q.id] = q.t; });
  const stat = {};
  TOPICS.forEach(t => { stat[t.id] = { id: t.id, name: t.name, n: 0, ok: 0 }; });
  Object.keys(state.ans || {}).forEach(k => {
    const a = ansOf(k);
    if (!a) return;
    let tp = topicOf[k];
    if (tp === undefined) {
      /* thẻ công thức có mã bắt đầu bằng số chủ đề */
      const m = String(k).match(/^t(\d+)/);
      if (m) tp = +m[1];
    }
    if (tp === undefined || !stat[tp]) return;
    stat[tp].n++;
    if (a.ok) stat[tp].ok++;
  });
  const rows = Object.keys(stat).map(k => stat[k]).filter(r => r.n >= 3);
  rows.forEach(r => { r.rate = r.ok / r.n; });
  rows.sort((a, b) => a.rate - b.rate || b.n - a.n);
  return rows.slice(0, limit || 3);
}

function renderPhysics() {
  const en = i18nLang() === 'en';
  const T = (vi, e) => (en ? e : vi);
  const dc = doneCount();
  const pct = TOTAL_SESS ? Math.round(dc / TOTAL_SESS * 100) : 0;
  const next = (() => {
    for (const d of DAYS) {
      for (const s of d.sessions) {
        if (!doneMap()[sid(d.n, s.n)]) return { d, s };
      }
    }
    return null;
  })();
  const weak = phWeakTopics(3);
  const cards = (state.cards || []).length;
  const mastered = (state.cards || []).filter(c => (c.box || 0) >= 4).length;

  const phaseRows = ['I', 'II', 'III', 'IV'].map(ph => {
    const days = DAYS.filter(d => d.phase === ph);
    const all = days.reduce((a, d) => a + d.sessions.length, 0);
    const done = days.reduce((a, d) => a + dayDone(d), 0);
    return { ph, all, done, pct: all ? Math.round(done / all * 100) : 0 };
  });

  $('#main').innerHTML = `<section class="wrap hub">
    <header class="hub-head">
      <h1>${T('Vật lí', 'Physics')}</h1>
      <p class="hub-sub">${T(`Đã học ${dc} / ${TOTAL_SESS} ca · ${pct}%`, `${dc} / ${TOTAL_SESS} sessions done · ${pct}%`)}</p>
      <div class="hub-bar" aria-hidden="true"><i style="width:${pct}%"></i></div>
    </header>

    ${next ? `<a class="hub-next" href="${sessionHref(next.d.n, next.s.n)}">
      <span class="hub-label">${T('Ca tiếp theo', 'Next session')} · ${T('ngày', 'day')} ${String(next.d.n).padStart(2, '0')}</span>
      <span class="hub-next-t">${esc(next.s.title)}</span>
    </a>` : `<p class="hub-next hub-next-done">${T('Đã đánh dấu xong cả lộ trình.', 'Every session is marked done.')}</p>`}

    <section class="hub-sec">
      <h2>${T('Lộ trình', 'Plan')}</h2>
      <ol class="hub-phases">
        ${phaseRows.map(r => `<li class="hub-phase">
          <span class="hub-phase-k">${T('Giai đoạn', 'Phase')} ${r.ph}</span>
          <span class="hub-phase-d">${esc(PHASES[r.ph].s)}</span>
          <span class="hub-phase-n">${r.done}/${r.all}</span>
          <span class="hub-phase-bar"><i style="width:${r.pct}%"></i></span>
        </li>`).join('')}
      </ol>
    </section>

    <section class="hub-sec">
      <h2>${T('Công cụ', 'Tools')}</h2>
      <div class="hub-groups">
        ${PH_TOOLS.map(g => `<div class="hub-group">
          <h3>${g.group}</h3>
          <ul>
            ${g.items.map(it => `<li><a href="${it.href}">
              <span class="hub-name">${it.name}</span>
              <span class="hub-need">${it.need}</span>
            </a></li>`).join('')}
          </ul>
        </div>`).join('')}
      </div>
    </section>

    <div class="hub-two">
      <section class="hub-sec">
        <h2>${T('Công thức đã thuộc', 'Formulas learned')}</h2>
        <p class="hub-big">${mastered}<span> / ${cards}</span></p>
        <p class="hub-note">${T('Thẻ được tính là thuộc sau bốn lần trả lời đúng liên tiếp.', 'A card counts as learned after four correct answers in a row.')}</p>
        <a class="hub-link" href="#/flash">${T('Ôn thẻ', 'Review cards')} →</a>
      </section>

      <section class="hub-sec">
        <h2>${T('Cần ôn lại', 'Needs review')}</h2>
        ${weak.length ? `<ul class="hub-weak">${weak.map(w => `<li>
            <span class="hub-name">${esc(w.name)}</span>
            <span class="hub-weak-r">${Math.round(w.rate * 100)}% · ${w.n} ${T('câu', 'questions')}</span>
          </li>`).join('')}</ul>`
        : `<p class="hub-note">${T('Chưa đủ dữ liệu. Sau ba câu trong một chủ đề, chủ đề đó xuất hiện ở đây, yếu nhất trước.', 'Not enough answers yet. After three answers in a topic, it appears here, weakest first.')}</p>`}
      </section>
    </div>
  </section>`;
}
