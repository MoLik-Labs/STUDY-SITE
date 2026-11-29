import raw from './physics.generated.json';
import type { PhysicsData } from './types';

/** Dữ liệu Vật lí tĩnh, đã kiểm tra số lượng lúc sinh (xem scripts/extract-physics-data.mjs). */
export const physics = raw as unknown as PhysicsData;

/** Tất cả ca học theo thứ tự lịch, kèm ngày chứa nó. */
export interface SessionRef {
  key: string;
  day: number;
  session: number;
  title: string;
  dayTitle: string;
}

export const sessionKey = (day: number, session: number): string => `${day}.${session}`;

export const allSessions: SessionRef[] = physics.days.flatMap(d =>
  d.sessions.map(s => ({
    key: sessionKey(d.n, s.n),
    day: d.n,
    session: s.n,
    title: s.title,
    dayTitle: d.title,
  })),
);

export const TOTAL_SESSIONS = allSessions.length;

export function findSession(day: number, session: number) {
  const d = physics.days.find(x => x.n === day);
  const s = d?.sessions.find(x => x.n === session);
  return d && s ? { day: d, session: s } : null;
}
