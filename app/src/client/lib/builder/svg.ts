// Vẽ sơ đồ trình dựng (port từ svgBuild / drawNode của bản cũ).
import { f2, f3 } from '../solver/format';
import { buildSolve, type BNode, type BuildModel } from './model';

const measure = (n: BNode): { w: number; h: number } => {
  if (n.type === 'R') return { w: 86, h: 34 };
  const kids = n.children ?? [];
  const ms = kids.map(measure);
  if (n.type === 'series') {
    return {
      w: ms.reduce((a, m) => a + m.w, 0) + Math.max(0, ms.length - 1) * 30,
      h: Math.max(34, ...ms.map(m => m.h)) + 20,
    };
  }
  return {
    w: Math.max(70, ...ms.map(m => m.w)) + 56,
    h: ms.reduce((a, m) => a + m.h, 0) + Math.max(0, ms.length - 1) * 18,
  };
};

function drawNode(n: BNode, x: number, y: number, out: string[], names: Map<string, string>): void {
  const m = measure(n);
  const cy = y + m.h / 2;
  const L = (x1: number, y1: number, x2: number, y2: number) =>
    out.push(`<path d="M${x1} ${y1}L${x2} ${y2}" stroke="var(--ink)" stroke-width="1.5" fill="none"/>`);

  if (n.type === 'R') {
    const bw = 66;
    const bh = 26;
    out.push(
      `<rect x="${x + (m.w - bw) / 2}" y="${cy - bh / 2}" width="${bw}" height="${bh}" fill="var(--paper)" stroke="var(--ink)" stroke-width="1.5"/>`,
    );
    L(x, cy, x + (m.w - bw) / 2, cy);
    L(x + (m.w + bw) / 2, cy, x + m.w, cy);
    out.push(
      `<text x="${x + m.w / 2}" y="${cy - 6}" text-anchor="middle" font-family="var(--mono)" font-size="10" fill="var(--ink-2)">${names.get(n.id) ?? 'R'}</text>`,
    );
    out.push(
      `<text x="${x + m.w / 2}" y="${cy + 18}" text-anchor="middle" font-family="var(--mono)" font-size="9.5" fill="var(--accent)">${f2(n.v ?? 0)} Ω</text>`,
    );
    return;
  }
  const kids = n.children ?? [];
  if (n.type === 'series') {
    let cx = x;
    kids.forEach((c, i) => {
      const cm = measure(c);
      drawNode(c, cx, y + (m.h - cm.h) / 2, out, names);
      if (i < kids.length - 1) L(cx + cm.w, cy, cx + cm.w + 30, cy);
      cx += cm.w + 30;
    });
    return;
  }
  const left = x + 14;
  const right = x + m.w - 14;
  let yy = y;
  const cys: number[] = [];
  kids.forEach(c => {
    const cm = measure(c);
    cys.push(yy + cm.h / 2);
    yy += cm.h + 18;
  });
  L(left, cys[0], left, cys[cys.length - 1]);
  L(right, cys[0], right, cys[cys.length - 1]);
  L(x, cy, left, cy);
  L(right, cy, x + m.w, cy);
  yy = y;
  kids.forEach((c, i) => {
    const cm = measure(c);
    const cx = x + (m.w - cm.w) / 2;
    drawNode(c, cx, yy, out, names);
    L(left, cys[i], cx, cys[i]);
    L(cx + cm.w, cys[i], right, cys[i]);
    yy += cm.h + 18;
  });
}

export function buildSvg(cfg: BuildModel): string {
  const res = buildSolve(cfg);
  const m = measure(cfg.root);
  const padX = 150;
  const padY = 46;
  const bottom = 86;
  const W = m.w + padX + 76;
  const H = m.h + padY + bottom;
  const x0 = padX;
  const y0 = padY;
  const cy = y0 + m.h / 2;
  const out: string[] = [];
  const L = (x1: number, y1: number, x2: number, y2: number) =>
    out.push(`<path d="M${x1} ${y1}L${x2} ${y2}" stroke="var(--ink)" stroke-width="1.5" fill="none"/>`);

  const names = new Map<string, string>();
  res.rows.forEach(r => names.set(r.id, r.n));
  drawNode(cfg.root, x0, y0, out, names);

  const bx = x0 - 58;
  const railY = y0 + m.h + 58;
  const x1 = x0 + m.w;
  L(x0, cy, bx, cy);
  const byBat = cy + (railY - cy) / 2;
  L(bx, cy, bx, byBat - 16);
  L(bx, byBat + 16, bx, railY);
  out.push(
    `<path d="M${bx - 11} ${byBat - 15}v30M${bx + 11} ${byBat - 9}v18" stroke="var(--ink)" stroke-width="1.8"/>`,
  );
  out.push(
    `<text x="${bx - 18}" y="${byBat + 4}" text-anchor="end" font-family="var(--mono)" font-size="10" fill="var(--ink-2)">U = ${f2(cfg.U)} V</text>`,
  );
  if (cfg.r > 0)
    out.push(
      `<text x="${bx - 18}" y="${byBat + 18}" text-anchor="end" font-family="var(--mono)" font-size="9" fill="var(--ink-3)">r = ${f2(cfg.r)} Ω</text>`,
    );
  L(bx, railY, x1 + 44, railY);
  L(x1 + 44, railY, x1 + 44, cy);
  L(x1, cy, x1 + 44, cy);
  out.push(`<path d="M${(bx + x1) / 2} ${railY}l-8 -4v8z" fill="var(--accent)"/>`);
  out.push(
    `<text x="${(bx + x1) / 2 + 12}" y="${railY - 8}" font-family="var(--mono)" font-size="9.5" fill="var(--accent)">I = ${f3(res.I)} A</text>`,
  );
  return `<svg viewBox="0 0 ${Math.max(520, W)} ${Math.max(240, H)}" class="calc-svg" role="img" aria-label="Sơ đồ mạch tự dựng">${out.join('')}</svg>`;
}

