import { useEffect, useMemo, useRef, useState } from 'react';
import { frame, glassSand, type Cell, type Tint } from '../lib/pixel';

const FRAME: Cell[] = frame();

interface Props {
  /** Phần thời gian còn lại, 0–1. */
  frac: number;
  running: boolean;
  rest: boolean;
  tint: Tint;
  /** Đổi giá trị này để lật bình (ví dụ khi sang chặng mới). */
  flipKey: number;
  size?: number;
}

/** Đồng hồ cát pixel. Cát được vẽ lại theo thời gian còn lại; lật bằng hiệu ứng CSS. */
export function Hourglass({ frac, running, rest, tint, flipKey, size = 104 }: Props) {
  const sand = useMemo(() => glassSand(frac, running, rest, tint), [frac, running, rest, tint]);
  const [flipping, setFlipping] = useState(false);
  const first = useRef(true);

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    setFlipping(true);
    const id = window.setTimeout(() => setFlipping(false), 620);
    return () => window.clearTimeout(id);
  }, [flipKey]);

  return (
    <div className={flipping ? 'px-box flip' : 'px-box'} style={{ width: size }} aria-hidden="true">
      <svg viewBox="0 0 26 32" shapeRendering="crispEdges" className="pxg">
        {FRAME.map((c, i) => (
          <rect key={`f${i}`} x={c.x} y={c.y} width={c.w} height={c.h} fill={c.fill} />
        ))}
        {sand.map((c, i) => (
          <rect key={`s${i}`} x={c.x} y={c.y} width={c.w} height={c.h} fill={c.fill} />
        ))}
      </svg>
    </div>
  );
}
