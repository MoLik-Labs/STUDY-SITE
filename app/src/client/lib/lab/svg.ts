// Hình vẽ SVG của bốn bàn thí nghiệm. Mỗi hàm trả về phần bên trong của <svg>.
import { NUOC_N, OPT, archSolve, dcSolve, float, heatSolve, optSolve, type LabRec, type LabState } from './model';

const DC = { T: 138, B: 348 };

/** Kim đồng hồ: kim quay từ -52° đến +52°. */
export function dialSvg(cx: number, cy: number, val: number, max: number, label: string, unit: string): string {
  const a = ((-52 + 104 * Math.max(0, Math.min(1, val / max))) * Math.PI) / 180;
  const len = 30;
  const ticks = Array.from({ length: 11 }, (_, i) => {
    const t = ((-52 + (104 * i) / 10) * Math.PI) / 180;
    const big = i % 5 === 0;
    const r1 = 34;
    const r2 = big ? 27 : 30.5;
    return `<line x1="${cx + Math.sin(t) * r1}" y1="${cy - Math.cos(t) * r1}" x2="${cx + Math.sin(t) * r2}" y2="${cy - Math.cos(t) * r2}" stroke="var(--ink-3)" stroke-width="${big ? 1.2 : 0.7}"/>`;
  }).join('');
  const nums = [0, 0.5, 1]
    .map(f => {
      const t = ((-52 + 104 * f) * Math.PI) / 180;
      return `<text x="${cx + Math.sin(t) * 21}" y="${cy - Math.cos(t) * 21 + 3}" text-anchor="middle" font-family="var(--mono)" font-size="7" fill="var(--ink-3)">${float(max * f, 1)}</text>`;
    })
    .join('');
  return `<g class="meter">
    <circle cx="${cx}" cy="${cy}" r="40" fill="var(--card)" stroke="var(--ink-2)" stroke-width="1.4"/>
    <circle cx="${cx}" cy="${cy}" r="35" fill="none" stroke="var(--rule)" stroke-width=".8"/>
    <path d="M${cx - 34} ${cy + 14} A34 34 0 0 1 ${cx + 34} ${cy + 14}Z" fill="var(--paper)" opacity=".55"/>
    ${ticks}${nums}
    <line x1="${cx}" y1="${cy}" x2="${cx + Math.sin(a) * len}" y2="${cy - Math.cos(a) * len}" stroke="var(--accent)" stroke-width="1.8" stroke-linecap="round"/>
    <circle cx="${cx}" cy="${cy}" r="3.4" fill="var(--ink)"/>
    <text x="${cx}" y="${cy + 20}" text-anchor="middle" font-family="var(--mono)" font-size="10" fill="var(--ink-2)">${label}</text>
    <text x="${cx}" y="${cy - 22}" text-anchor="middle" font-family="var(--mono)" font-size="6.5" letter-spacing=".1em" fill="var(--ink-3)">${unit}</text>
  </g>`;
}

function wire(pts: [number, number][], hot = false): string {
  const d = pts.map((p, i) => (i ? 'L' : 'M') + p[0] + ' ' + p[1]).join(' ');
  return `<path d="${d}" fill="none" stroke="${hot ? 'var(--accent)' : 'var(--ink-2)'}" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>`;
}
function term(x: number, y: number): string {
  return `<circle cx="${x}" cy="${y}" r="3.6" fill="var(--card)" stroke="var(--ink)" stroke-width="1.2"/>
          <circle cx="${x}" cy="${y}" r="1.3" fill="var(--ink)"/>`;
}

/** Bàn 1: ắc quy, ampe kế, biến trở, khoá K, điện trở khảo sát và vôn kế. */
export function dcBenchSvg(L: LabState): string {
  const r = dcSolve(L);
  const A = { x: 108 };
  const AMP = { x: 292 };
  const REE = { x0: 346, x1: 500 };
  const SW = { x0: 236, x1: 278 };
  const RS = { x: 604 };
  const ty = DC.T;
  const by = DC.B;
  const midY = (ty + by) / 2;

  let w = '';
  w += wire([[A.x, ty], [A.x, 194]]);
  w += wire([[A.x, 292], [A.x, by]]);
  w += wire([[A.x, ty], [AMP.x - 44, ty]]);
  w += wire([[AMP.x + 44, ty], [RS.x, ty]]);
  w += wire([[RS.x, ty], [RS.x, midY - 62]]);
  w += wire([[RS.x, midY + 62], [RS.x, by]]);
  w += wire([[RS.x, by], [REE.x1, by]]);
  w += wire([[REE.x0, by], [SW.x1, by]]);
  w += wire([[SW.x0, by], [A.x, by]]);

  w += `<g>
    <rect x="${A.x - 26}" y="${midY - 49}" width="52" height="98" rx="2" fill="var(--card-2)" stroke="var(--ink-2)" stroke-width="1.3"/>
    <rect x="${A.x - 21}" y="${midY - 44}" width="42" height="32" fill="var(--accent)" opacity=".14"/>
    <line x1="${A.x - 15}" y1="${midY - 16}" x2="${A.x + 15}" y2="${midY - 16}" stroke="var(--ink)" stroke-width="1.7"/>
    <line x1="${A.x - 7}" y1="${midY + 12}" x2="${A.x + 7}" y2="${midY + 12}" stroke="var(--ink)" stroke-width="1.7"/>
    <text x="${A.x - 33}" y="${midY - 14}" text-anchor="end" font-family="var(--mono)" font-size="10" fill="var(--accent)">+</text>
    <text x="${A.x - 33}" y="${midY + 16}" text-anchor="end" font-family="var(--mono)" font-size="10" fill="var(--ink-2)">−</text>
    <text x="${A.x + 34}" y="${midY + 4}" font-family="var(--mono)" font-size="8.5" fill="var(--ink-3)">NGUỒN</text>
    <text x="${A.x + 34}" y="${midY + 17}" font-family="var(--mono)" font-size="9.5" fill="var(--accent)">${float(L.E, 1)} V</text>
  </g>`;

  w += dialSvg(AMP.x, ty, r.I, 1, 'A', 'AMPE KẾ 0–1 A');
  w += `<text x="${AMP.x}" y="${ty - 46}" text-anchor="middle" font-family="var(--mono)" font-size="8" fill="var(--ink-3)">đo I toàn mạch</text>`;

  const rLabel = L.mode === 'A' ? 'R = 10 Ω' : L.mode === 'B' ? 'R₁ + R₂ = 18 Ω' : 'R₁ ∥ R₂ = 4 Ω';
  w += `<g>
    <rect x="${RS.x - 19}" y="${midY - 62}" width="38" height="124" fill="var(--card)" stroke="var(--ink)" stroke-width="1.5"/>
    <path d="M${RS.x - 9} ${midY - 40} l9 9 l-9 9 l9 9 l-9 9 l9 9 l-9 9" fill="none" stroke="var(--ink-2)" stroke-width="1.4"/>
    <text x="${RS.x}" y="${midY - 74}" text-anchor="middle" font-family="var(--mono)" font-size="8.5" fill="var(--ink-2)">${rLabel}</text>
  </g>`;

  const VX = RS.x - 112;
  w += wire([[RS.x, midY - 62], [VX, midY - 62]]);
  w += wire([[VX, midY - 62], [VX, midY - 40]]);
  w += wire([[VX, midY + 40], [VX, midY + 62]]);
  w += wire([[VX, midY + 62], [RS.x, midY + 62]]);
  w += dialSvg(VX, midY, r.U, 15, 'V', 'VÔN KẾ 0–15 V');
  w += `<text x="${VX}" y="${midY + 54}" text-anchor="middle" font-family="var(--mono)" font-size="7.5" fill="var(--ink-3)">mắc song song với R</text>`;

  w += `<g data-act="switch" style="cursor:pointer">
    <line x1="${SW.x0}" y1="${by}" x2="${SW.x1}" y2="${by}" stroke="var(--paper)" stroke-width="7"/>
    <line x1="${SW.x0}" y1="${by}" x2="${SW.x1}" y2="${by}" stroke="var(--ink-2)" stroke-width="2.2" style="transform:rotate(${L.sw ? 0 : -24}deg);transform-origin:${SW.x0}px ${by}px;transition:transform .15s"/>
    ${term(SW.x0, by)}${term(SW.x1, by)}
    <text x="${(SW.x0 + SW.x1) / 2}" y="${by + 20}" text-anchor="middle" font-family="var(--mono)" font-size="8" fill="${L.sw ? 'var(--ink-3)' : 'var(--accent)'}">K · ${L.sw ? 'đóng' : 'mở'}</text>
  </g>`;

  const knobX = REE.x0 + 8 + ((REE.x1 - REE.x0 - 16) * L.Rv) / 20;
  const coils = Array.from({ length: 15 }, (_, i) => `<line x1="${REE.x0 + 9 + i * 10}" y1="${by - 9}" x2="${REE.x0 + 9 + i * 10}" y2="${by + 9}" stroke="var(--rule-2)" stroke-width="1.5"/>`).join('');
  w += `<rect x="${REE.x0}" y="${by - 15}" width="${REE.x1 - REE.x0}" height="30" fill="var(--card)" stroke="var(--ink-2)" stroke-width="1.3"/>
    ${coils}
    <g data-drag="knob" style="cursor:grab">
      <rect x="${knobX - 8}" y="${by - 24}" width="16" height="22" fill="var(--accent)" opacity=".92"/>
      <rect x="${knobX - 11}" y="${by - 29}" width="22" height="7" fill="var(--ink)"/>
    </g>
    ${term(REE.x0, by)}${term(REE.x1, by)}
    <text x="${(REE.x0 + REE.x1) / 2}" y="${by + 30}" text-anchor="middle" font-family="var(--mono)" font-size="8" fill="var(--ink-3)">BIẾN TRỞ ${float(L.Rv, 0)}/20 Ω · kéo con chạy</text>`;
  return w;
}

/** Đồ thị I theo U dựng từ các điểm đã ghi, kèm đường hồi quy nếu có. */
export function ivGraphSvg(pts: LabRec[], fit: { k: number } | null): string {
  const W = 640;
  const H = 240;
  const P = { l: 46, r: 16, t: 14, b: 30 };
  const maxU = Math.max(15, ...pts.map(p => p.U));
  const maxI = Math.max(0.6, ...pts.map(p => p.I));
  const X = (u: number) => P.l + (u / maxU) * (W - P.l - P.r);
  const Y = (i: number) => H - P.b - (i / maxI) * (H - P.t - P.b);
  const grid = [0, 1, 2, 3, 4, 5]
    .map(k => {
      const y = Y((maxI * k) / 5);
      return `<line x1="${P.l}" y1="${y}" x2="${W - P.r}" y2="${y}" stroke="var(--rule)" stroke-width=".7"/>
      <text x="${P.l - 6}" y="${y + 3}" text-anchor="end" font-family="var(--mono)" font-size="7.5" fill="var(--ink-3)">${float((maxI * k) / 5, 2)}</text>`;
    })
    .join('');
  const gx = [0, 1, 2, 3, 4, 5]
    .map(k => {
      const x = X((maxU * k) / 5);
      return `<line x1="${x}" y1="${H - P.b}" x2="${x}" y2="${P.t}" stroke="var(--rule)" stroke-width=".4" opacity=".6"/>
      <text x="${x}" y="${H - P.b + 13}" text-anchor="middle" font-family="var(--mono)" font-size="7.5" fill="var(--ink-3)">${float((maxU * k) / 5, 0)}</text>`;
    })
    .join('');
  let line = '';
  if (fit && fit.k > 0) {
    const uEnd = Math.min(maxU, (maxI / fit.k) * 0.98);
    line = `<line x1="${X(0)}" y1="${Y(0)}" x2="${X(uEnd)}" y2="${Y(fit.k * uEnd)}" stroke="var(--accent)" stroke-width="1.4" stroke-dasharray="5 4"/>`;
  }
  const dots = pts
    .map((p, i) => `<g>
      <circle cx="${X(p.U)}" cy="${Y(p.I)}" r="4.2" fill="var(--card)" stroke="var(--accent)" stroke-width="1.6"/>
      <text x="${X(p.U) + 7}" y="${Y(p.I) - 6}" font-family="var(--mono)" font-size="7" fill="var(--ink-3)">${i + 1}</text>
    </g>`)
    .join('');
  return `${grid}${gx}
    <line x1="${P.l}" y1="${H - P.b}" x2="${W - P.r}" y2="${H - P.b}" stroke="var(--ink-2)" stroke-width="1.1"/>
    <line x1="${P.l}" y1="${P.t}" x2="${P.l}" y2="${H - P.b}" stroke="var(--ink-2)" stroke-width="1.1"/>
    ${line}${dots}
    <text x="${W - P.r}" y="${H - 8}" text-anchor="end" font-family="var(--mono)" font-size="8" fill="var(--ink-3)">U (V)</text>
    <text x="${P.l + 6}" y="${P.t + 4}" font-family="var(--mono)" font-size="8" fill="var(--ink-3)">I (A)</text>`;
}

function candle(x: number, y: number, h: number, px: number, cls: string, inv: boolean): string {
  const hh = h * px * (inv ? -1 : 1);
  return `<g class="${cls}">
    <rect x="${x - 4}" y="${y - hh}" width="8" height="${hh}" fill="${inv ? 'var(--accent)' : 'var(--card-2)'}" stroke="var(--ink-2)" stroke-width="1"/>
    <path d="M${x} ${y - hh} c4 -7 3 -12 0 -16 c-3 4 -4 9 0 16" fill="${inv ? 'var(--accent)' : '#d08b2a'}" opacity="${inv ? 0.75 : 1}"/>
  </g>`;
}

/** Bàn 2: băng quang học — nến (vật), thấu kính và màn có thể kéo. */
export function optBenchSvg(L: LabState): string {
  const o = optSolve(L);
  const px = OPT.scale;
  const cx = OPT.cx;
  const y = OPT.y;
  const xo = cx - o.d * px;
  const xs = cx + L.dScr * px;
  const xi = cx + o.dp * px;
  const blur = Math.min(16, Math.abs(L.dScr - o.dp) * 1.8);
  const sharp = Math.abs(L.dScr - o.dp) < 1.2;
  const hPx = OPT.h * px;
  return `
        <defs>
          <filter id="blurImg"><feGaussianBlur stdDeviation="${blur.toFixed(1)}"/></filter>
          <linearGradient id="lensG" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stop-color="#dfe7ea"/><stop offset=".5" stop-color="#f7f9f9"/><stop offset="1" stop-color="#dfe7ea"/>
          </linearGradient>
        </defs>
        <rect width="760" height="340" fill="var(--paper)"/>
        ${Array.from({ length: 25 }, (_, i) => `<line x1="${20 + i * 30}" y1="302" x2="${20 + i * 30}" y2="310" stroke="var(--rule-2)" stroke-width="1"/>`).join('')}
        <line x1="20" y1="311" x2="740" y2="311" stroke="var(--ink-2)" stroke-width="1.1"/>
        <text x="24" y="326" font-family="var(--mono)" font-size="7" fill="var(--ink-3)">0</text>
        <text x="736" y="326" text-anchor="end" font-family="var(--mono)" font-size="7" fill="var(--ink-3)">băng quang học · đơn vị cm</text>
        <line x1="24" y1="${y}" x2="736" y2="${y}" stroke="var(--ink-3)" stroke-width=".7" stroke-dasharray="6 5"/>
        <text x="28" y="${y - 6}" font-family="var(--mono)" font-size="7" fill="var(--ink-3)">trục chính</text>

        <g id="optLens">
          <path d="M${cx} ${y - 66} q28 66 0 132 q-28 -66 0 -132" fill="url(#lensG)" stroke="var(--ink-2)" stroke-width="1.3"/>
          <line x1="${cx}" y1="${y - 74}" x2="${cx}" y2="${y + 74}" stroke="var(--rule-2)" stroke-width=".8"/>
          <circle cx="${cx - o.f * px}" cy="${y}" r="2.6" fill="var(--accent)"/>
          <circle cx="${cx + o.f * px}" cy="${y}" r="2.6" fill="var(--accent)"/>
          <text x="${cx - o.f * px}" y="${y + 16}" text-anchor="middle" font-family="var(--mono)" font-size="8" fill="var(--accent)">F</text>
          <text x="${cx + o.f * px}" y="${y + 16}" text-anchor="middle" font-family="var(--mono)" font-size="8" fill="var(--accent)">F′</text>
          <text x="${cx}" y="${y + 96}" text-anchor="middle" font-family="var(--mono)" font-size="7.5" fill="var(--ink-3)">THẤU KÍNH · f = ${o.f} cm</text>
        </g>

        ${
          o.real
            ? `
          <line x1="${xo}" y1="${y - hPx}" x2="${cx}" y2="${y - hPx}" stroke="var(--accent)" stroke-width=".9" opacity=".6"/>
          <line x1="${cx}" y1="${y - hPx}" x2="${xi}" y2="${y - o.hi * px}" stroke="var(--accent)" stroke-width=".9" opacity=".6"/>
          <line x1="${xo}" y1="${y - hPx}" x2="${cx}" y2="${y}" stroke="var(--green)" stroke-width=".9" opacity=".5"/>
          <line x1="${cx}" y1="${y}" x2="${xi}" y2="${y - o.hi * px}" stroke="var(--green)" stroke-width=".9" opacity=".5"/>
          <line x1="${xo}" y1="${y}" x2="${cx}" y2="${y - hPx}" stroke="var(--rule-2)" stroke-width=".7" opacity=".8"/>
          <line x1="${cx}" y1="${y - hPx}" x2="${xi}" y2="${y - o.hi * px}" stroke="var(--rule-2)" stroke-width=".7" opacity=".55"/>
        `
            : `
          <line x1="${xo}" y1="${y - hPx}" x2="${cx}" y2="${y - hPx}" stroke="var(--accent)" stroke-width=".9" opacity=".55"/>
          <line x1="${cx}" y1="${y - hPx}" x2="${xi}" y2="${y - o.hi * px}" stroke="var(--green)" stroke-width=".9" opacity=".5" stroke-dasharray="4 3"/>
          <line x1="${xo}" y1="${y - hPx}" x2="${xi}" y2="${y - o.hi * px}" stroke="var(--rule-2)" stroke-width=".7" opacity=".6" stroke-dasharray="3 3"/>
        `
        }

        <g data-drag="obj" style="cursor:grab">
          ${candle(xo, y, OPT.h, px, '', false)}
          <rect x="${xo - 16}" y="${y - 70}" width="32" height="82" fill="transparent"/>
          <text x="${xo}" y="${y + 20}" text-anchor="middle" font-family="var(--mono)" font-size="8" fill="var(--ink-3)">vật · ${float(o.d, 0)} cm</text>
        </g>

        <g opacity=".6">
          <line x1="${xi}" y1="${y}" x2="${xi}" y2="${y - o.hi * px}" stroke="${o.real ? 'var(--accent)' : 'var(--green)'}" stroke-width="1" stroke-dasharray="4 3"/>
          <text x="${xi}" y="${y + (o.real ? 52 : 20)}" text-anchor="middle" font-family="var(--mono)" font-size="8" fill="${o.real ? 'var(--accent)' : 'var(--green)'}">
            ${o.real ? 'ảnh · ' + float(o.dp, 1) + ' cm' : 'ảnh ảo · ' + float(-o.dp, 1) + ' cm'}</text>
        </g>

        <g data-drag="scr" style="cursor:grab">
          <rect x="${xs - 4}" y="${y - 92}" width="8" height="184" fill="var(--card)" stroke="var(--ink)" stroke-width="1.2"/>
          <rect x="${xs - 4}" y="${y - 92}" width="8" height="184" fill="var(--ink)" opacity=".05"/>
          <rect x="${xs - 14}" y="${y - 96}" width="28" height="192" fill="transparent"/>
          <g filter="url(#blurImg)">
            ${o.real ? `<rect x="${xs - Math.max(3, blur * 0.8)}" y="${y}" width="${Math.max(6, blur * 1.6)}" height="${Math.max(2, Math.abs(o.hi) * px)}" fill="var(--accent)" opacity="${(0.9 - Math.min(0.65, blur / 22)).toFixed(2)}"/>` : ''}
          </g>
          ${
            o.real && sharp
              ? `<path d="M${xs - 6} ${y} L${xs} ${y - Math.abs(o.hi) * px} L${xs + 6} ${y}" fill="var(--accent)" opacity=".9"/>
            <circle cx="${xs}" cy="${y - Math.abs(o.hi) * px}" r="1.8" fill="var(--ink)"/>`
              : ''
          }
          <line x1="${xs}" y1="${y + 92}" x2="${xs}" y2="${y + 104}" stroke="var(--ink-3)" stroke-width="1"/>
          <text x="${xs}" y="${y - 100}" text-anchor="middle" font-family="var(--mono)" font-size="8" fill="var(--ink-3)">màn · ${float(L.dScr, 0)} cm</text>
        </g>`;
}

/** Bàn 3: lực kế và bình chất lỏng, vật hạ dần vào nước. */
export function archBenchSvg(L: LabState): string {
  const a = archSolve(L);
  const S = 300;
  const H = 54;
  const surfY = S;
  const blockTop = S - H + (L.depth / 100) * H;
  const blockCy = blockTop + H / 2;
  const hookY = 196;
  const springTop = hookY;
  const springBot = blockTop - 4;
  const springH = Math.max(12, springBot - springTop);
  const zz = Array.from({ length: 6 }, () => `l9 ${(springH / 12).toFixed(1)} l-9 ${(springH / 12).toFixed(1)}`).join(' ');
  return `
        <rect width="620" height="440" fill="var(--paper)"/>
        <line x1="120" y1="40" x2="440" y2="40" stroke="var(--ink-2)" stroke-width="3"/>
        <line x1="130" y1="40" x2="130" y2="404" stroke="var(--ink-2)" stroke-width="3"/>
        <line x1="100" y1="404" x2="162" y2="404" stroke="var(--ink-2)" stroke-width="3"/>
        <g>
          <rect x="250" y="52" width="46" height="120" rx="4" fill="var(--card)" stroke="var(--ink)" stroke-width="1.5"/>
          ${Array.from({ length: 11 }, (_, i) => `<line x1="252" y1="${60 + i * 10}" x2="${i % 5 === 0 ? 266 : 259}" y2="${60 + i * 10}" stroke="var(--ink-3)" stroke-width="${i % 5 === 0 ? 1 : 0.7}"/>
            ${i % 5 === 0 ? `<text x="299" y="${63 + i * 10}" font-family="var(--mono)" font-size="6.5" fill="var(--ink-3)">${i === 0 ? '6' : i === 5 ? '3' : '0'}</text>` : ''}`).join('')}
          <line x1="252" y1="${60 + (a.F / 6) * 100}" x2="292" y2="${60 + (a.F / 6) * 100}" stroke="var(--accent)" stroke-width="2.2"/>
          <circle cx="273" cy="52" r="2.6" fill="var(--ink)"/>
          <text x="273" y="188" text-anchor="middle" font-family="var(--mono)" font-size="7.5" fill="var(--ink-3)">LỰC KẾ · 0–6 N</text>
          <line x1="273" y1="172" x2="273" y2="${hookY}" stroke="var(--ink-3)" stroke-width="1.2"/>
        </g>
        <path d="M273 ${springTop} ${zz}" fill="none" stroke="var(--ink-3)" stroke-width="1.4"/>
        <line x1="273" y1="${springBot}" x2="273" y2="${blockTop}" stroke="var(--ink-3)" stroke-width="1.2"/>
        <g>
          <rect x="${273 - 34}" y="${blockTop}" width="68" height="${H}" fill="var(--card-2)" stroke="var(--ink)" stroke-width="1.5"/>
          <rect x="${273 - 34}" y="${Math.max(blockTop, surfY)}" width="68" height="${Math.max(0, blockTop + H - Math.max(blockTop, surfY))}" fill="#4f7f96" opacity=".22"/>
          <text x="273" y="${blockCy + 3}" text-anchor="middle" font-family="var(--mono)" font-size="7.5" fill="var(--ink-2)">6×6×6 cm</text>
          <text x="273" y="${blockTop - 8}" text-anchor="middle" font-family="var(--mono)" font-size="7" fill="var(--ink-3)">ngập ${L.depth}%</text>
        </g>
        <g>
          <path d="M196 268 L196 388 Q196 396 204 396 L342 396 Q350 396 350 388 L350 268" fill="none" stroke="var(--ink)" stroke-width="1.8"/>
          <clipPath id="liqClip"><path d="M197 268 L349 268 L349 388 Q349 395 342 395 L204 395 Q197 395 197 388Z"/></clipPath>
          <rect x="197" y="${surfY}" width="152" height="${395 - surfY}" fill="#cfdbe4" opacity=".55" clip-path="url(#liqClip)"/>
          <line x1="197" y1="${surfY}" x2="349" y2="${surfY}" stroke="#7f97a8" stroke-width="1.3"/>
          <text x="356" y="${surfY + 4}" font-family="var(--mono)" font-size="8" fill="#4f6a7a">${NUOC_N[L.liq]}</text>
          <text x="356" y="${surfY + 17}" font-family="var(--mono)" font-size="8" fill="var(--ink-3)">D = ${a.D} kg/m³</text>
        </g>
        <defs>
          <marker id="arrB" markerWidth="7" markerHeight="7" refX="5" refY="3" orient="auto"><path d="M0 0 L6 3 L0 6" fill="var(--ink-2)"/></marker>
          <marker id="arrG" markerWidth="7" markerHeight="7" refX="5" refY="3" orient="auto"><path d="M0 0 L6 3 L0 6" fill="var(--green)"/></marker>
        </defs>
        <line x1="273" y1="${blockCy}" x2="273" y2="${blockCy + 36}" stroke="var(--ink-2)" stroke-width="1.7" marker-end="url(#arrB)"/>
        <text x="278" y="${blockCy + 42}" font-family="var(--mono)" font-size="7.5" fill="var(--ink-2)">P = ${float(a.P, 1)} N</text>
        ${
          a.f > 0.02
            ? `<line x1="318" y1="${blockCy}" x2="318" y2="${blockCy - 40 * a.f}" stroke="var(--green)" stroke-width="1.7" marker-end="url(#arrG)"/>
          <text x="323" y="${blockCy - 36 * a.f}" font-family="var(--mono)" font-size="7.5" fill="var(--green)">F_A = ${float(a.FA, 2)} N</text>`
            : ''
        }`;
}

/** Bàn 4: nhiệt lượng kế với hai cốc nước. */
export function heatBenchSvg(L: LabState): string {
  const h = heatSolve(L);
  const col = (t: number) => (t > 50 ? 'var(--accent)' : t > 32 ? '#b08b3a' : '#5f7f94');
  return `
        <rect width="620" height="400" fill="var(--paper)"/>
        <g>
          <path d="M150 130 L150 330 Q150 340 160 340 L280 340 Q290 340 290 330 L290 130" fill="none" stroke="var(--ink)" stroke-width="1.6"/>
          <path d="M152 ${340 - (L.t1 - 5) * 1.9} L288 ${340 - (L.t1 - 5) * 1.9} L288 330 Q288 338 280 338 L160 338 Q152 338 152 330Z" fill="${col(L.t1)}" opacity=".32"/>
          <line x1="152" y1="${340 - (L.t1 - 5) * 1.9}" x2="288" y2="${340 - (L.t1 - 5) * 1.9}" stroke="${col(L.t1)}" stroke-width="1.4"/>
          <rect x="208" y="56" width="24" height="140" rx="10" fill="var(--card)" stroke="var(--ink-2)" stroke-width="1.2"/>
          <rect x="213" y="${176 - (L.t1 - 5) * 1.25}" width="14" height="${(L.t1 - 5) * 1.25}" rx="7" fill="${col(L.t1)}"/>
          <circle cx="220" cy="196" r="11" fill="${col(L.t1)}" stroke="var(--ink-2)" stroke-width="1"/>
          <text x="220" y="38" text-anchor="middle" font-family="var(--mono)" font-size="10" fill="var(--ink-2)">${float(L.t1, 0)}°C</text>
          <text x="220" y="362" text-anchor="middle" font-family="var(--mono)" font-size="8.5" fill="var(--ink-3)">m₁ = ${float(L.m1 * 1000, 0)} g · c = 4200 J/kg.K</text>
        </g>
        <g>
          <path d="M350 160 L350 330 Q350 340 360 340 L480 340 Q490 340 490 330 L490 160" fill="none" stroke="var(--ink)" stroke-width="1.6"/>
          <path d="M352 ${340 - (L.t2 - 5) * 1.9} L488 ${340 - (L.t2 - 5) * 1.9} L488 330 Q488 338 480 338 L360 338 Q352 338 352 330Z" fill="${col(L.t2)}" opacity=".32"/>
          <line x1="352" y1="${340 - (L.t2 - 5) * 1.9}" x2="488" y2="${340 - (L.t2 - 5) * 1.9}" stroke="${col(L.t2)}" stroke-width="1.4"/>
          <text x="420" y="152" text-anchor="middle" font-family="var(--mono)" font-size="10" fill="var(--ink-2)">${float(L.t2, 0)}°C</text>
          <text x="420" y="362" text-anchor="middle" font-family="var(--mono)" font-size="8.5" fill="var(--ink-3)">m₂ = ${float(L.m2 * 1000, 0)} g</text>
        </g>
        <g opacity="${L.mixed ? 1 : 0.3}">
          <line x1="292" y1="250" x2="346" y2="250" stroke="var(--accent)" stroke-width="1.4" stroke-dasharray="5 4"/>
          <path d="M342 246 l6 4 l-6 4" fill="none" stroke="var(--accent)" stroke-width="1.4"/>
          <text x="319" y="240" text-anchor="middle" font-family="var(--mono)" font-size="7.5" fill="var(--accent)">đổ chung</text>
        </g>
        <g>
          <rect x="520" y="150" width="80" height="190" fill="var(--card)" stroke="${L.mixed ? 'var(--ink)' : 'var(--rule-2)'}" stroke-width="1.2" stroke-dasharray="${L.mixed ? 0 : '4 4'}"/>
          <rect x="523" y="${340 - (h.teq - 5) * 1.9}" width="74" height="${Math.max(0, (h.teq - 5) * 1.9)}" fill="${col(h.teq)}" opacity="${L.mixed ? 0.45 : 0.12}"/>
          <text x="560" y="142" text-anchor="middle" font-family="var(--mono)" font-size="9" fill="var(--ink-2)">${L.mixed ? float(h.teq, 1) + '°C' : '— °C'}</text>
          <text x="560" y="356" text-anchor="middle" font-family="var(--mono)" font-size="7.5" fill="var(--ink-3)">nhiệt độ cân bằng</text>
        </g>`;
}

