// Vẽ sơ đồ bảng mạch (port từ cirSvgBody của bản cũ). Chuỗi SVG chỉ chứa số và nhãn cố định.
import { f2 } from '../solver/format';
import { CIR_KIND, cirR, cirMeasure, type CirLeaf, type CirModel, type CirNode, type CirSol } from './model';

export const bdNum = (x: number): string => {
  if (!Number.isFinite(x)) return '∞';
  return f2(Math.abs(x) < 5e-4 ? 0 : x, 2);
};

export interface RungItem {
  id: string;
  index: number;
  x: number;
  w: number;
  cy: number;
  h: number;
  group?: boolean;
}
export interface Rung {
  chainId: string;
  x: number;
  y: number;
  w: number;
  h: number;
  items: RungItem[];
  leafIds: string[];
  single?: boolean;
}
export interface BoardGeo {
  rungs: Rung[];
  W: number;
  H: number;
  x0: number;
  y0: number;
  rootBox: { x: number; y: number; w: number; h: number; cy: number };
}

interface Info {
  rg?: Rung;
  idx?: number;
  direct?: boolean;
  rootLevel?: boolean;
}

export function boardSvg(model: CirModel, sol: CirSol, sel: string | null): { svg: string; geo: BoardGeo } {
  const m = cirMeasure(model.root);
  const W = Math.max(560, m.w + 300);
  const H = 52 + m.h + 132;
  const x0 = Math.round((W - m.w) / 2);
  const y0 = 52;
  const cyR = y0 + m.h / 2;

  const out: string[] = [];
  const flow: string[] = [];
  const flowLeaves: { x: number; w: number; cy: number; I: number }[] = [];
  const geo: BoardGeo = { rungs: [], W, H, x0, y0, rootBox: { x: x0, y: y0, w: m.w, h: m.h, cy: cyR } };

  const WIRE = 'stroke="var(--ink)" stroke-width="1.6" fill="none" stroke-linejoin="round" stroke-linecap="round"';
  const line = (xa: number, ya: number, xb: number, yb: number) => out.push(`<path d="M${xa} ${ya}L${xb} ${yb}" ${WIRE}/>`);
  const path = (d: string) => out.push(`<path d="${d}" ${WIRE}/>`);
  const txt = (x: number, y: number, s: string, cls: string, anchor = 'middle') =>
    out.push(`<text x="${x}" y="${y}" text-anchor="${anchor}" class="${cls}">${s}</text>`);

  function drawLeaf(n: CirLeaf, x: number, y: number, w: number, h: number, info?: Info): void {
    const cy = y + h / 2;
    const cx = x + w / 2;
    const half = 30;
    const bh = 24;
    const row = sol.byId[n.id] || { U: 0, I: 0, P: 0, R: cirR(n) };
    const Rr = row.R;
    out.push(`<g class="bd-part${sel === n.id ? ' sel' : ''}" data-leaf="${n.id}">`);
    out.push(
      `<title>${n.name} · ${CIR_KIND[n.k].label}${isFinite(Rr) ? ' · R = ' + bdNum(Rr) + ' Ω' : ' · hở mạch'} · I = ${bdNum(row.I)} A · U = ${bdNum(row.U)} V</title>`,
    );
    out.push(`<rect class="bd-hit" x="${x + 1}" y="${cy - 23}" width="${w - 2}" height="46" fill="transparent"/>`);
    line(x, cy, cx - half, cy);
    line(cx + half, cy, x + w, cy);

    if (n.k === 'R') {
      out.push(
        `<rect x="${cx - half}" y="${cy - bh / 2}" width="${half * 2}" height="${bh}" rx="2" fill="var(--paper)" stroke="var(--ink)" stroke-width="1.7"/>`,
      );
      out.push(
        `<path d="M${cx - half + 6} ${cy - bh / 2}v${bh}M${cx + half - 6} ${cy - bh / 2}v${bh}" stroke="var(--rule-2)" stroke-width="1"/>`,
      );
    } else if (n.k === 'L') {
      const glow = Math.max(0, Math.min(1.5, Math.abs(row.U) / 6));
      out.push(
        `<circle cx="${cx}" cy="${cy}" r="${19 + 11 * glow}" fill="url(#bdglow)" opacity="${(glow * 0.85).toFixed(2)}"/>`,
      );
      out.push(`<circle cx="${cx}" cy="${cy}" r="14" fill="var(--paper)" stroke="var(--ink)" stroke-width="1.7"/>`);
      out.push(
        `<path d="M${cx - 9.9} ${cy - 9.9}L${cx + 9.9} ${cy + 9.9}M${cx + 9.9} ${cy - 9.9}L${cx - 9.9} ${cy + 9.9}" stroke="var(--ink)" stroke-width="1.3"/>`,
      );
    } else if (n.k === 'K') {
      out.push(`<circle cx="${cx - 22}" cy="${cy}" r="2.6" fill="var(--ink)"/>`);
      out.push(`<circle cx="${cx + 22}" cy="${cy}" r="2.6" fill="var(--ink)"/>`);
      line(cx - 22, cy, cx - 3, cy);
      line(cx + 22, cy, cx + 3, cy);
      if (n.closed)
        out.push(
          `<path d="M${cx - 22} ${cy}L${cx + 20} ${cy}" stroke="var(--ink)" stroke-width="2.6" stroke-linecap="round"/>`,
        );
      else
        out.push(
          `<path d="M${cx - 20} ${cy - 1}L${cx + 18} ${cy - 16}" stroke="var(--ink)" stroke-width="2.6" stroke-linecap="round"/>`,
        );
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
      out.push(
        `<path d="M${x + 8} ${cy}v${yv - cy}H${x + w - 8}V${cy}" fill="none" stroke="var(--accent)" stroke-width="1.2" stroke-dasharray="3 3"/>`,
      );
      out.push(`<circle cx="${cx}" cy="${yv}" r="11" fill="var(--paper)" stroke="var(--accent)" stroke-width="1.5"/>`);
      txt(cx, yv + 3.6, 'V', 'bd-letter acc');
      txt(cx + 17, yv + 3.6, bdNum(row.U) + ' V', 'bd-val acc', 'start');
    }
    out.push('</g>');

    flowLeaves.push({ x, w, cy, I: row.I });
    if (info && info.rg) {
      info.rg.leafIds.push(n.id);
      if (info.direct) info.rg.items.push({ id: n.id, index: info.idx ?? 0, x, w, cy, h });
    }
  }

  function draw(n: CirNode, x: number, y: number, info?: Info): void {
    const mm = cirMeasure(n);
    const cy = y + mm.h / 2;
    if (n.t === 'e') {
      drawLeaf(n, x, y, mm.w, mm.h, info);
      return;
    }
    if (n.t === 's') {
      let cx = x;
      n.kids.forEach((c, i) => {
        const cm = cirMeasure(c);
        const childInfo: Info | undefined =
          info && info.rg
            ? c.t === 'e'
              ? { rg: info.rg, idx: i, direct: !!info.direct }
              : { rg: info.rg, idx: i, direct: false }
            : undefined;
        if (c.t !== 'e' && info && info.rg && info.direct) {
          info.rg.items.push({ id: c.id, index: i, x: cx, w: cm.w, cy, h: cm.h, group: true });
        }
        draw(c, cx, cy - cm.h / 2, childInfo);
        if (i < n.kids.length - 1) line(cx + cm.w, cy, cx + cm.w + 26, cy);
        cx += cm.w + 26;
      });
      return;
    }
    const busL = x + 30;
    const busR = x + mm.w - 30;
    let yy = y;
    const centers: number[] = [];
    n.kids.forEach(c => {
      const cm = cirMeasure(c);
      centers.push(yy + cm.h / 2);
      yy += cm.h + 24;
    });
    const last = centers[centers.length - 1];
    line(busL, centers[0], busL, last);
    line(busR, centers[0], busR, last);
    line(x, cy, busL, cy);
    line(busR, cy, x + mm.w, cy);
    if (centers.length > 1) {
      for (const [bx, by] of [
        [busL, centers[0]],
        [busR, centers[0]],
        [busL, last],
        [busR, last],
      ])
        out.push(`<circle cx="${bx}" cy="${by}" r="2" fill="var(--ink)"/>`);
    }
    yy = y;
    n.kids.forEach((c, i) => {
      const cm = cirMeasure(c);
      const cxm = x + (mm.w - cm.w) / 2;
      if (info && info.rootLevel) {
        const rg: Rung = { chainId: c.id, items: [], leafIds: [], x: cxm, y: yy, w: cm.w, h: cm.h };
        geo.rungs.push(rg);
        if (c.t === 'e') draw(c, cxm, yy, { rg, idx: 0, direct: true });
        else if (c.t === 's') draw(c, cxm, yy, { rg, direct: true });
        else {
          rg.items.push({ id: c.id, index: 0, x: cxm, w: cm.w, cy: yy + cm.h / 2, h: cm.h, group: true });
          draw(c, cxm, yy, { rg, direct: false });
        }
      } else {
        draw(c, cxm, yy, info && info.rg ? { rg: info.rg, direct: false } : undefined);
      }
      line(busL, centers[i], cxm, centers[i]);
      line(cxm + cm.w, centers[i], busR, centers[i]);
      yy += cm.h + 24;
    });
  }

  if (model.root.t === 'p') {
    draw(model.root, x0, y0, { rootLevel: true });
  } else {
    const rg: Rung = { chainId: model.root.id, items: [], leafIds: [], x: x0, y: y0, w: m.w, h: m.h, single: true };
    geo.rungs.push(rg);
    draw(model.root, x0, y0, { rg, direct: true });
  }

  /* ---- nguồn ---- */
  const sx0 = x0 - 66;
  const sx1 = x0 + m.w + 66;
  const yB = y0 + m.h + 66;
  const batX = (sx0 + sx1) / 2;
  path(`M${x0} ${cyR}H${sx0}V${yB}`);
  path(`M${sx1} ${yB}V${cyR}H${x0 + m.w}`);
  const gen = model.gen;
  const gU = model.U;
  if (gen.kind === 'ac') {
    line(sx0, yB, batX - 19, yB);
    line(batX + 19, yB, sx1, yB);
    out.push(`<circle cx="${batX}" cy="${yB}" r="19" fill="var(--paper)" stroke="var(--ink)" stroke-width="1.7"/>`);
    out.push(
      `<path class="bd-ac" d="M${batX - 11} ${yB}q5.5 -11 11 0t11 0" fill="none" stroke="var(--accent)" stroke-width="1.7" stroke-linecap="round"/>`,
    );
    txt(batX, yB + 32, 'U = ' + bdNum(gU) + ' V ~ ' + gen.f + ' Hz', 'bd-src');
  } else if (gen.kind === 'supply') {
    const bw = 74;
    const bh = 38;
    line(sx0, yB, batX - bw / 2, yB);
    line(batX + bw / 2, yB, sx1, yB);
    out.push(
      `<rect x="${batX - bw / 2}" y="${yB - bh / 2}" width="${bw}" height="${bh}" rx="3" fill="var(--paper)" stroke="var(--ink)" stroke-width="1.7"/>`,
    );
    out.push(
      `<rect x="${batX - bw / 2 + 8}" y="${yB - 10}" width="30" height="15" rx="1.5" fill="var(--ink)" opacity=".08"/>`,
    );
    txt(batX - bw / 2 + 23, yB + 2, bdNum(gU) + 'V', 'bd-src');
    out.push(
      `<circle cx="${batX + 22}" cy="${yB}" r="7" fill="var(--card)" stroke="var(--ink-2)" stroke-width="1.4"/>`,
    );
    out.push(
      `<path d="M${batX + 22} ${yB}v-5" stroke="var(--ink-2)" stroke-width="1.6" stroke-linecap="round"/>`,
    );
    txt(batX, yB - bh / 2 - 8, 'nguồn điều chỉnh', 'bd-plate');
    txt(batX, yB + 30, 'U = ' + bdNum(gU) + ' V', 'bd-src');
  } else {
    const cells = gen.kind === 'battery' ? Math.max(1, Math.min(6, gen.n || 2)) : 1;
    const cw = 13;
    const span = cells * cw;
    line(sx0, yB, batX - span / 2, yB);
    line(batX + span / 2, yB, sx1, yB);
    for (let i = 0; i < cells; i++) {
      const cx = batX - span / 2 + cw * i + cw / 2;
      out.push(
        `<path d="M${cx - 4} ${yB - 14}v28" stroke="var(--ink)" stroke-width="2.2" stroke-linecap="round"/>`,
      );
      out.push(
        `<path d="M${cx + 4} ${yB - 8}v16" stroke="var(--ink)" stroke-width="2.2" stroke-linecap="round"/>`,
      );
    }
    txt(batX - span / 2 - 8, yB - 18, '+', 'bd-plate');
    txt(batX + span / 2 + 8, yB - 18, '−', 'bd-plate');
    txt(batX, yB + 30, (cells > 1 ? cells + ' pin · ' : '') + 'U = ' + bdNum(gU) + ' V', 'bd-src');
  }
  if (model.r > 0) {
    const ry = (cyR + yB) / 2;
    out.push(
      `<rect x="${sx0 - 11}" y="${ry - 17}" width="22" height="34" rx="2" fill="var(--paper)" stroke="var(--ink)" stroke-width="1.6"/>`,
    );
    txt(sx0 - 18, ry + 4, 'r ' + bdNum(model.r) + ' Ω', 'bd-val', 'end');
  }

  /* ---- dòng điện chạy ---- */
  const spd = (v: number) => Math.max(0.3, Math.min(4.5, 0.6 / (0.06 + Math.abs(v))));
  const cur = sol.I;
  if (cur > 1e-6) {
    const d1 = spd(cur);
    flow.push(
      `<path class="bd-cur" style="--d:${d1}s" d="M${batX - 13} ${yB}H${sx0}V${cyR}H${x0 + 2}"/>`,
    );
    flow.push(
      `<path class="bd-cur" style="--d:${d1}s" d="M${x0 + m.w - 2} ${cyR}H${sx1}V${yB}H${batX + 13}"/>`,
    );
    const ax = batX + (sx1 - batX) * 0.5;
    out.push(`<path d="M${ax + 8} ${yB}l-7 -4v8z" fill="var(--accent)"/>`);
    txt(ax + 14, yB - 9, 'I = ' + bdNum(cur) + ' A', 'bd-src acc', 'start');
  }
  flowLeaves.forEach(lf => {
    if (Math.abs(lf.I) < 1e-6) return;
    const xa = Math.max(x0 + 2, lf.x - 16);
    const xb = Math.min(x0 + m.w - 2, lf.x + lf.w + 16);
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

/** Biểu tượng linh kiện cho hộp linh kiện và hình kéo thả. */
export function toolIcon(k: string): string {
  const W = 58;
  const H = 26;
  const cy = 13;
  const ink = 'var(--ink)';
  const lead = (a: number, b: number) => `<path d="M${a} ${cy}H${b}" stroke="${ink}" stroke-width="1.5" stroke-linecap="round"/>`;
  let body = '';
  if (k === 'R') {
    body = lead(2, 16) + lead(42, 56) + `<rect x="16" y="6" width="26" height="14" rx="2" fill="var(--paper)" stroke="${ink}" stroke-width="1.6"/>`;
  } else if (k === 'L') {
    body =
      lead(2, 20) +
      lead(38, 56) +
      `<circle cx="29" cy="13" r="9.5" fill="var(--paper)" stroke="${ink}" stroke-width="1.6"/>
      <path d="M22.5 6.5l13 13M35.5 6.5l-13 13" stroke="${ink}" stroke-width="1.2"/>`;
  } else if (k === 'K') {
    body =
      lead(2, 20) +
      lead(38, 56) +
      `<circle cx="20" cy="13" r="2.4" fill="${ink}"/><circle cx="38" cy="13" r="2.4" fill="${ink}"/>
      <path d="M22 12L38 3" stroke="${ink}" stroke-width="2" stroke-linecap="round"/>`;
  } else {
    body =
      lead(2, 18) +
      lead(40, 56) +
      `<circle cx="29" cy="13" r="11" fill="var(--paper)" stroke="${ink}" stroke-width="1.6"/>
      <text x="29" y="17" text-anchor="middle" font-family="var(--mono)" font-size="10" fill="${ink}">${k}</text>`;
  }
  return `<svg viewBox="0 0 ${W} ${H}" aria-hidden="true">${body}</svg>`;
}
