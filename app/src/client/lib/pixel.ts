// Đồng hồ cát pixel: sprite vẽ trên lưới 26×32 ô. Logic thuần, trả về danh sách ô để vẽ bằng SVG.
// Cát trên rút dần lên, cát dưới đầy dần; hạt rơi ở cổ khi đang chạy.

export interface Cell { x: number; y: number; w: number; h: number; fill: string }
export type Tint = 'accent' | 'green' | 'ink';

/** Nửa chiều rộng thân bình theo từng hàng (7–24). */
const HW: Record<number, number> = { 7: 6, 8: 6, 9: 5, 10: 5, 11: 4, 12: 4, 13: 3, 14: 2, 15: 1, 16: 1, 17: 2, 18: 3, 19: 4, 20: 4, 21: 5, 22: 5, 23: 6, 24: 6 };

export function sandColors(tint: Tint, rest: boolean): [string, string, string] {
  const t = rest ? 'green' : tint;
  if (t === 'green') return ['#3f8f57', '#7fd396', '#2a5c3a'];
  if (t === 'ink') return ['#4d4d59', '#8b8b9e', '#292932'];
  return ['#e0483a', '#f0796b', '#a32a20'];
}

const FRAME = {
  dark: '#3a2030', woodD: '#8c4433', wood: '#c8694a', woodH: '#ec9a72', woodL: '#e08a63',
  glass: '#d6eef7', glassE: '#9cc9dc', shine: '#ffffff',
};

const row = (y: number, a: number, b: number, fill: string): Cell => ({ x: a, y, w: b - a + 1, h: 1, fill });
const dot = (x: number, y: number, fill: string): Cell => ({ x, y, w: 1, h: 1, fill });

/** Khung gỗ và đế; không đổi theo thời gian. */
export function frame(): Cell[] {
  const F = FRAME;
  const out: Cell[] = [
    row(0, 8, 17, F.dark), row(1, 6, 19, F.dark), row(2, 5, 20, F.woodD), row(3, 4, 21, F.wood),
    row(4, 4, 21, F.woodH), row(5, 5, 20, F.wood), row(6, 6, 19, F.woodD),
  ];
  for (let r = 7; r <= 24; r++) {
    out.push(row(r, 5, 5, F.woodH), row(r, 6, 6, F.woodD), row(r, 19, 19, F.woodD), row(r, 20, 20, F.woodL));
  }
  out.push(
    row(25, 6, 19, F.woodD), row(26, 5, 20, F.wood), row(27, 4, 21, F.woodH), row(28, 4, 21, F.wood),
    row(29, 5, 20, F.woodD), row(30, 6, 19, F.dark), row(31, 8, 17, F.dark),
  );
  return out;
}

/**
 * Thuỷ tinh và cát.
 * @param frac phần thời gian còn lại, 0–1
 * @param running đang chạy (mới có hạt rơi)
 * @param rest đang nghỉ (đổi sang màu xanh)
 */
export function glassSand(frac: number, running: boolean, rest: boolean, tint: Tint): Cell[] {
  const [sand, sandH, sandS] = sandColors(tint, rest);
  const out: Cell[] = [];
  const f = Math.max(0, Math.min(1, Number.isFinite(frac) ? frac : 1));

  for (let r = 7; r <= 24; r++) out.push(row(r, 13 - HW[r], 12 + HW[r], FRAME.glass));
  out.push(row(8, 9, 9, FRAME.shine), row(9, 9, 10, FRAME.shine), row(10, 9, 9, FRAME.shine));
  out.push(row(22, 15, 15, FRAME.shine), row(23, 15, 15, FRAME.shine));

  // Cát bình trên: đầy khi còn nhiều thời gian, rút dần lên trên.
  const topFull = Math.round(f * 9);
  for (let i = 0; i < topFull; i++) {
    const r = 15 - i;
    if (r < 7) break;
    out.push(row(r, 13 - HW[r] + 1, 12 + HW[r] - 1, i === 0 ? sandH : sand));
  }
  if (topFull > 0) {
    const r = 15 - topFull + 1;
    if (r >= 7) out.push(row(r, 12, 13, sandS));
  }

  // Cát bình dưới: đống hình nón, đỉnh nhọn.
  const bot = Math.round((1 - f) * 9);
  for (let i = 0; i < bot; i++) {
    const r = 24 - i;
    if (r < 16) break;
    const hw = Math.max(1, Math.min(HW[r] - 1, bot - i));
    out.push(row(r, 13 - hw, 12 + hw, sand));
  }
  if (bot > 0) {
    const rTop = 24 - bot;
    if (rTop >= 16) out.push(row(rTop, 12, 13, sandH));
    out.push(row(24, 11, 14, sandH));
  }

  // Dòng hạt rơi ở cổ bình.
  if (running && f > 0.004 && f < 0.996) {
    const top = 24 - bot;
    for (let r = 16; r <= Math.max(16, top); r++) out.push(dot(12 + (r % 2), r, sandH));
  }

  // Thành bình vẽ sau cùng để cát nằm gọn bên trong.
  for (let r = 7; r <= 24; r++) {
    out.push(dot(13 - HW[r], r, FRAME.glassE), dot(12 + HW[r], r, FRAME.glassE));
  }
  return out;
}
