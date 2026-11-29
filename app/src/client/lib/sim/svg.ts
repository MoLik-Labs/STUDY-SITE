// Hình vẽ của băng thí nghiệm, port từ bản cũ (simRefrBody, simShadowBody, simEnergyBody).
// Chuỗi chỉ chứa số, nhãn cố định và thuộc tính cố định. Phần kéo vật cản đánh dấu bằng data-drag.
import { SHADOW, ENERGY, energySolve, refrGeom, shadowGeom, simNum, type SimState } from './model';

const D2R = Math.PI / 180;

export function refrSvg(S: SimState): string {
  const W = 720, H = 430, cy = 210, cx = 372, L = 175;
  const th1 = Math.max(0, Math.min(89, S.th1));
  const n1 = Math.max(1, Math.min(2.5, S.n1)), n2 = Math.max(1, Math.min(2.5, S.n2));
  const { tir, th2, crit } = refrGeom(S);
  const R = (a: number, side: number) => ({ x: cx + side * Math.sin(a * D2R) * L, y: cy - Math.cos(a * D2R) * L });
  const R2 = (a: number, side: number) => ({ x: cx + side * Math.sin(a * D2R) * L, y: cy + Math.cos(a * D2R) * L });
  const inc = R(th1, -1);
  const ref = R(th1, 1);
  const refr = tir ? null : R2(th2, 1);
  const nm = (a: number) => simNum(a, 0);
  const fmt = (v: number) => v.toFixed(2).replace('.', ',');
  const nameOf = (n: number) => (Math.abs(n - 1) < 0.02 ? 'không khí' : n < 1.4 ? 'nước' : n < 1.8 ? 'thuỷ tinh' : 'kim cương');
  const arc = (a: number, side: number, up: boolean, col: string) => {
    const r = 62, t = a * D2R;
    const ex = cx + side * Math.sin(t) * r, ey = cy - (up ? 1 : -1) * Math.cos(t) * r;
    const sweep = side > 0 ? (up ? 1 : 0) : up ? 0 : 1;
    return `<path d="M${cx} ${cy - (up ? r : -r)} A${r} ${r} 0 0 ${sweep} ${ex} ${ey}" fill="none" stroke="${col}" stroke-width="1.1" opacity=".65"/>`;
  };
  const lbl = (a: number, side: number, up: boolean, text: string, cls: string) => {
    const r = 86, t = Math.min(60, a / 2) * D2R;
    const y = cy + (up ? -1 : 1) * Math.max(34, Math.cos(t) * r);
    const x = cx + (side < 0 ? -40 : 40);
    return `<text x="${x}" y="${y}" text-anchor="${side < 0 ? 'end' : 'start'}" class="${cls}">${text}</text>`;
  };

  return `<svg viewBox="0 0 ${W} ${H}" class="sim-svg" role="img" aria-label="Khúc xạ ánh sáng">
    <defs>
      <linearGradient id="simWaterG" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#4b93b6" stop-opacity=".20"/>
        <stop offset="1" stop-color="#4b93b6" stop-opacity=".07"/>
      </linearGradient>
      <marker id="mkInk" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="var(--ink)"/></marker>
      <marker id="mkAcc" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="var(--accent)"/></marker>
      <marker id="mkDim" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="var(--ink-3)"/></marker>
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
    <line x1="${cx}" y1="${cy}" x2="${ref.x}" y2="${ref.y}" stroke="var(--ink-2)" stroke-width="1.6" stroke-dasharray="${tir ? '0' : '6 4'}" marker-end="url(#mkDim)"/>
    <text x="${ref.x + 6}" y="${ref.y - 6}" class="sim-tag dim">tia phản xạ${tir ? ' toàn phần' : ''}</text>
    ${refr ? `<line x1="${cx}" y1="${cy}" x2="${refr.x}" y2="${refr.y}" stroke="var(--accent)" stroke-width="2" marker-end="url(#mkAcc)"/>
    <text x="${refr.x + 8}" y="${refr.y + 4}" class="sim-tag acc">tia khúc xạ</text>` : ''}
    <circle cx="${cx}" cy="${cy}" r="4.2" fill="var(--ink)"/>
    <circle cx="${cx}" cy="${cy}" r="8" fill="none" stroke="var(--ink)" stroke-width=".8" opacity=".35"/>
    ${tir
      ? `<text x="${W / 2}" y="${H - 18}" text-anchor="middle" class="sim-warn">i &gt; góc giới hạn ${simNum(crit ?? 0, 1)}° ⇒ phản xạ toàn phần, không có tia khúc xạ</text>`
      : crit !== null ? `<text x="${W - 18}" y="${H - 18}" text-anchor="end" class="sim-lab">góc giới hạn ≈ ${simNum(crit, 1)}°</text>` : ''}
  </svg>`;
}

export function shadowSvg(S: SimState): string {
  const { W, H, cy, xs, xScr, scale } = SHADOW;
  const g = shadowGeom(S);
  const rs = g.rs;
  const pts: [number, number][] = [[cy - rs, cy - g.ho], [cy + rs, cy + g.ho], [cy + rs, cy - g.ho], [cy - rs, cy + g.ho]];
  const t = (xScr - xs) / (g.xo - xs);
  const rays = pts.map(([a, b], i) => {
    const yEnd = a + (b - a) * t;
    return `<line x1="${xs}" y1="${a}" x2="${xScr}" y2="${yEnd}" stroke="var(--accent)" stroke-width=".9" opacity="${i === 2 ? 0.55 : 0.38}"/>`;
  }).join('');
  const clipped = (v: number) => Math.max(40, Math.min(H - 40, v));
  const umbraH = Math.max(2, clipped(g.umB) - clipped(g.umT));
  const penH = Math.max(2, clipped(g.penB) - clipped(g.penT));
  const penumbra = `<rect x="${xScr + 1}" y="${clipped(g.penT)}" width="14" height="${penH}" fill="var(--ink)" opacity=".16"/>`;
  const umbra = g.hasUmBra
    ? `<rect x="${xScr + 1}" y="${clipped(g.umT)}" width="14" height="${umbraH}" fill="var(--ink)" opacity=".85"/>`
    : `<rect x="${xScr + 1}" y="${clipped(g.penT)}" width="14" height="${penH}" fill="var(--ink)" opacity=".85"/>`;
  const umbraCm = simNum((g.umB - g.umT) * scale, 1);

  return `<svg viewBox="0 0 ${W} ${H}" class="sim-svg" role="img" aria-label="Bóng tối và bóng nửa tối">
    <rect width="${W}" height="${H}" fill="var(--paper)"/>
    <rect x="${xScr}" y="26" width="16" height="${H - 52}" fill="var(--card)" stroke="var(--ink-2)" stroke-width="1.3"/>
    <text x="${xScr + 8}" y="20" text-anchor="middle" class="sim-lab">màn</text>
    ${rays}
    ${g.hasUmBra ? penumbra : ''}
    ${umbra}
    <defs><radialGradient id="simLampG"><stop offset="0" stop-color="#ffd88a" stop-opacity=".85"/><stop offset="1" stop-color="#ffd88a" stop-opacity="0"/></radialGradient></defs>
    <g>
      <circle cx="${xs}" cy="${cy}" r="${rs + 7}" fill="url(#simLampG)"/>
      <line x1="${xs}" y1="${cy - rs}" x2="${xs}" y2="${cy + rs}" stroke="var(--ink)" stroke-width="2.6" stroke-linecap="round"/>
      <text x="${xs}" y="${cy - rs - 14}" text-anchor="middle" class="sim-lab">nguồn sáng</text>
    </g>
    <g data-drag="blocker" style="cursor:grab">
      <rect x="${g.xo - 5}" y="${cy - g.ho}" width="10" height="${g.ho * 2}" fill="var(--ink)" stroke="var(--accent)" stroke-width="1.4"/>
      <rect x="${g.xo - 22}" y="${cy - g.ho - 10}" width="44" height="${g.ho * 2 + 20}" fill="transparent"/>
      <text x="${g.xo}" y="${cy + g.ho + 22}" text-anchor="middle" class="sim-tag">vật cản · kéo ngang</text>
    </g>
    <line x1="${xScr - 12}" y1="${clipped(g.umT)}" x2="${xScr - 12}" y2="${clipped(g.umB)}" stroke="var(--ink)" stroke-width="1"/>
    <text x="${xScr - 20}" y="${(clipped(g.umT) + clipped(g.umB)) / 2 + 3}" text-anchor="end" class="sim-tag">${umbraCm} cm</text>
    <line x1="${xScr - 12}" y1="${clipped(g.penT)}" x2="${xScr - 12}" y2="${clipped(g.umT)}" stroke="var(--ink-3)" stroke-width="1" stroke-dasharray="3 3"/>
    <text x="${xScr - 20}" y="${clipped(g.penT) - 5}" text-anchor="end" class="sim-lab">bóng nửa tối</text>
  </svg>`;
}

export function energySvg(S: SimState): string {
  const p = energySolve(S);
  const B = ENERGY;
  const s = Math.max(0, Math.min(S.s || 0, p.sStop));
  const st = p.stateAt(s);
  const x0 = B.x0, y1 = B.y1, y0 = y1 - p.h0 * B.px;
  const x1 = x0 + p.d1 * B.px, x2 = x1 + p.L2 * B.px;
  const W = Math.round(x2 + 44), H = 420;
  const pt = s <= p.L1
    ? { x: x0 + (x1 - x0) * (s / p.L1), y: y0 + (y1 - y0) * (s / p.L1) }
    : { x: x1 + (s - p.L1) * B.px, y: y1 };
  const bx = 56, by = 30, barW = Math.round(Math.min(430, W - 150));
  const tot = Math.max(0.001, p.E0);
  const w1 = Math.max(0, st.ek / tot) * barW, w2 = Math.max(0, st.et / tot) * barW, w3 = Math.max(0, st.wf / tot) * barW;
  const ang = (Math.atan2(p.h0, p.d1) * 180) / Math.PI;

  return `<svg viewBox="0 0 ${W} ${H}" class="sim-svg" role="img" aria-label="Động năng và thế năng trên dốc">
    <rect width="${W}" height="${H}" fill="var(--paper)"/>
    <path d="M${x0} ${y0}L${x1} ${y1}H${x2}V${y1 + 34}H${x0}Z" fill="var(--rule)" opacity=".38"/>
    <path d="M${x0} ${y0}L${x1} ${y1}H${x2}" fill="none" stroke="var(--ink)" stroke-width="2"/>
    <line x1="${x0}" y1="${y0}" x2="${x0}" y2="${y1}" stroke="var(--ink-3)" stroke-width="1" stroke-dasharray="4 4"/>
    <text x="${x0 - 10}" y="${(y0 + y1) / 2}" text-anchor="end" class="sim-tag">h₀ = ${simNum(p.h0, 1)} m</text>
    <text x="${(x0 + x1) / 2 - 34}" y="${(y0 + y1) / 2 - 12}" class="sim-lab">dốc ${simNum(ang, 0)}°</text>
    <line x1="${x1}" y1="${y1 + 12}" x2="${x2}" y2="${y1 + 12}" stroke="var(--rule-2)" stroke-width="1"/>
    <text x="${(x1 + x2) / 2}" y="${y1 + 26}" text-anchor="middle" class="sim-lab">mặt ngang ${simNum(p.L2, 1)} m</text>
    <line x1="${pt.x}" y1="${pt.y}" x2="${pt.x}" y2="${y1 + 44}" stroke="var(--rule-2)" stroke-width="1" stroke-dasharray="3 3"/>
    <g>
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
    <text x="${bx}" y="${by + 40}" class="sim-tag acc">■ động năng ${simNum(st.ek, 1)} J</text>
    <text x="${bx + 196}" y="${by + 40}" class="sim-tag" fill="var(--green)">■ thế năng ${simNum(st.et, 1)} J</text>
    <text x="${bx}" y="${by + 57}" class="sim-tag dim">■ mất do ma sát ${simNum(st.wf, 1)} J</text>
    <text x="${bx + 196}" y="${by + 57}" class="sim-tag">v = ${simNum(st.v, 2)} m/s</text>
    ${p.offEnd ? `<text x="${W - 16}" y="${H - 14}" text-anchor="end" class="sim-warn">ma sát nhỏ quá — bóng chạy hết băng</text>` : ''}
  </svg>`;
}

