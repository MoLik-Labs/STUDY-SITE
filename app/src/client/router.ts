// Định tuyến bằng hash (#/…). Giữ tương thích với đường dẫn của bản cũ:
// #/physics → trang chính, #/lesson/d/s → bài học, #/day/n → ngày học.

export type Route =
  | { name: 'hub' }
  | { name: 'day'; day: number }
  | { name: 'lesson'; day: number; session: number }
  | { name: 'library' }
  | { name: 'papers' }
  | { name: 'notes' }
  | { name: 'review' }
  | { name: 'exam' }
  | { name: 'calc' }
  | { name: 'sim' }
  | { name: 'lab' }
  | { name: 'board' }
  | { name: 'builder' }
  | { name: 'pomodoro' }
  | { name: 'music' }
  | { name: 'settings' }
  | { name: 'notfound'; path: string };

const num = (s: string | undefined): number | null => {
  if (s === undefined || !/^\d{1,3}$/.test(s)) return null;
  return Number(s);
};

export function parseRoute(hash: string): Route {
  const path = hash.replace(/^#/, '').split('?')[0].replace(/\/+$/, '');
  const parts = path.split('/').filter(Boolean);
  const [head, a, b] = parts;
  if (parts.length === 0 || head === 'physics') return { name: 'hub' };
  if (head === 'day') {
    const day = num(a);
    return day ? { name: 'day', day } : { name: 'notfound', path };
  }
  if (head === 'lesson') {
    const day = num(a);
    const session = num(b);
    return day && session ? { name: 'lesson', day, session } : { name: 'notfound', path };
  }
  if (head === 'library') return { name: 'library' };
  if (head === 'papers') return { name: 'papers' };
  if (head === 'notes') return { name: 'notes' };
  if (head === 'review') return { name: 'review' };
  if (head === 'exam') return { name: 'exam' };
  if (head === 'calc') return { name: 'calc' };
  if (head === 'sim') return { name: 'sim' };
  if (head === 'lab') return { name: 'lab' };
  if (head === 'board') return { name: 'board' };
  if (head === 'builder') return { name: 'builder' };
  if (head === 'pomodoro') return { name: 'pomodoro' };
  if (head === 'music') return { name: 'music' };
  if (head === 'settings') return { name: 'settings' };
  return { name: 'notfound', path };
}

export const href = {
  hub: () => '#/',
  day: (n: number) => `#/day/${n}`,
  lesson: (d: number, s: number) => `#/lesson/${d}/${s}`,
  library: () => '#/library',
  papers: () => '#/papers',
  notes: () => '#/notes',
  review: () => '#/review',
  exam: () => '#/exam',
  calc: () => '#/calc',
  sim: () => '#/sim',
  lab: () => '#/lab',
  board: () => '#/board',
  builder: () => '#/builder',
  pomodoro: () => '#/pomodoro',
  music: () => '#/music',
  settings: () => '#/settings',
};
