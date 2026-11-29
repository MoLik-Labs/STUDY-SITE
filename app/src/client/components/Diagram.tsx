import type { Draw } from '../lib/solver/types';
import { svgArch, svgCircuit, svgCoil, svgLens, svgMeet } from '../lib/solver/svg';

const num = (v: unknown): number | undefined => (typeof v === 'number' && Number.isFinite(v) ? v : undefined);

/** Hình vẽ tự động. Chuỗi SVG chỉ chứa số và nhãn cố định nên an toàn khi chèn trực tiếp. */
export function Diagram({ draw, vals }: { draw: Draw; vals: Record<string, number | string> }) {
  let svg = '';
  if (draw.type === 'circuit') {
    // Số liệu riêng của dạng bài (U, r, R1, R2) được ưu tiên hơn số ô nhập.
    const merged = {
      topology: draw.topology,
      U: num(draw.U) ?? num(vals.U),
      E: num(vals.E),
      r: num(draw.r) ?? num(vals.r),
      R1: num(draw.R1) ?? num(vals.R1),
      R2: num(draw.R2) ?? num(vals.R2),
      R3: num(vals.R3),
    };
    svg = svgCircuit(merged);
  } else if (draw.type === 'lens') {
    svg = svgLens(draw.f, draw.d, draw.h, draw.kind);
  } else if (draw.type === 'meet') {
    svg = svgMeet(draw.x1, draw.x2, draw.v1, draw.v2, draw.same, draw.t, draw.pos);
  } else if (draw.type === 'arch') {
    svg = svgArch(draw.sub, draw.state, draw.P, draw.FA);
  } else if (draw.type === 'coil') {
    svg = svgCoil(draw.n1, draw.n2);
  }
  return (
    <div className="calc-fig">
      <div className="kicker">Hình vẽ tự động</div>
      <div dangerouslySetInnerHTML={{ __html: svg }} />
    </div>
  );
}
