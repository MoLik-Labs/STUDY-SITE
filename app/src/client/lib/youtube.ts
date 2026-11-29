// Phân tích link YouTube do người dùng dán: video, danh sách phát, hoặc chỉ mã 11 ký tự.
// Nhúng qua youtube-nocookie (không đặt cookie theo dõi).

export interface Track {
  /** Mã video (11 ký tự), hoặc null nếu chỉ có danh sách. */
  id: string | null;
  /** Mã danh sách phát, hoặc null. */
  list: string | null;
  /** Nhãn hiển thị: người dùng đặt, hoặc mặc định theo mã. */
  label: string;
}

export function parseYouTube(raw: string): Omit<Track, 'label'> | null {
  const s = String(raw || '').trim();
  if (!s) return null;
  const list = s.match(/[?&]list=([\w-]+)/)?.[1] ?? null;
  const id = s.match(/(?:[?&]v=|youtu\.be\/|\/shorts\/|\/embed\/|\/live\/)([\w-]{11})/)?.[1] ?? null;
  if (id) return { id, list };
  if (/^[\w-]{11}$/.test(s)) return { id: s, list: null };
  if (list) return { id: null, list };
  return null;
}

/** Địa chỉ nhúng. Lặp một video bằng tham số playlist=<id>. */
export function embedUrl(t: Track, autoplay: boolean, loop: boolean): string {
  const ap = autoplay ? 1 : 0;
  const common = 'rel=0&modestbranding=1&iv_load_policy=3&playsinline=1&enablejsapi=1';
  if (t.id) {
    const lp = loop ? `&loop=1&playlist=${t.id}` : '';
    return `https://www.youtube-nocookie.com/embed/${t.id}?autoplay=${ap}&${common}${lp}`;
  }
  return `https://www.youtube-nocookie.com/embed/videoseries?list=${t.list}&autoplay=${ap}&${common}`;
}

/** Tạo một bài từ chuỗi người dùng nhập; null nếu không nhận ra. */
export function makeTrack(raw: string, label?: string): Track | null {
  const p = parseYouTube(raw);
  if (!p) return null;
  const fallback = p.id ? `Video ${p.id}` : `Danh sách ${p.list}`;
  return { ...p, label: (label || '').trim().slice(0, 80) || fallback };
}
