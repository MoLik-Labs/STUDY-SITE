// Ôn cấp tốc: thứ tự thẻ và đánh dấu thuộc / cần ôn. Logic thuần, kiểm thử được.

export type Mark = 'known' | 'again';
export type Order = 'again' | 'day' | 'random';

/** Bộ sinh số giả ngẫu nhiên có hạt giống (mulberry32), để thứ tự ngẫu nhiên tái lập được. */
export function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Xếp hàng thẻ.
 * - again: thẻ "cần ôn" trước, rồi thẻ chưa đánh dấu, cuối cùng thẻ "đã thuộc" (mỗi nhóm giữ thứ tự ngày).
 * - day: đúng thứ tự lịch học.
 * - random: xáo trộn có hạt giống.
 */
export function buildQueue(
  keys: readonly string[],
  marks: Readonly<Record<string, Mark | undefined>>,
  order: Order,
  seed = 1,
): string[] {
  if (order === 'day') return [...keys];
  if (order === 'random') {
    const out = [...keys];
    const r = rng(seed);
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(r() * (i + 1));
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  }
  const again = keys.filter(k => marks[k] === 'again');
  const fresh = keys.filter(k => marks[k] === undefined);
  const known = keys.filter(k => marks[k] === 'known');
  return [...again, ...fresh, ...known];
}

export function summarize(keys: readonly string[], marks: Readonly<Record<string, Mark | undefined>>) {
  let known = 0;
  let again = 0;
  for (const k of keys) {
    if (marks[k] === 'known') known++;
    else if (marks[k] === 'again') again++;
  }
  return { total: keys.length, known, again, fresh: keys.length - known - again };
}
