// Thống kê thư viện: đủ bài hay không, chương nào thiếu video. Logic thuần, kiểm thử được.
import type { PhysicsData } from '../../data/types';
import { topicsOfTheme } from './exam';

export interface TopicStat {
  id: number;
  name: string;
  lectures: number;
  picked: number;
  papers: number;
  sessions: number;
  sessionsWithVideo: number;
  /** Mức đủ: 'ổn' nếu có ít nhất 15 bài và ít nhất một bài chọn lọc, 'mỏng' nếu dưới 15, 'thiếu' nếu không có bài. */
  level: 'ổn' | 'mỏng' | 'thiếu';
}

export function topicStats(data: PhysicsData): TopicStat[] {
  return data.topics.map(t => {
    const lectures = data.lectures.filter(l => l.topic === t.id);
    const days = data.days.filter(d => topicsOfTheme(d.theme).includes(t.id));
    const sessions = days.flatMap(d => d.sessions);
    const papers = data.papers.filter(p => p.tags.includes(t.id));
    const picked = lectures.filter(l => !!l.pick).length;
    const level: TopicStat['level'] =
      lectures.length === 0 ? 'thiếu' : lectures.length < 15 || picked === 0 ? 'mỏng' : 'ổn';
    return {
      id: t.id,
      name: t.name,
      lectures: lectures.length,
      picked,
      papers: papers.length,
      sessions: sessions.length,
      sessionsWithVideo: sessions.filter(s => s.v.length > 0).length,
      level,
    };
  });
}

export function videoStats(data: PhysicsData) {
  const ids = data.days.flatMap(d => d.sessions.flatMap(s => s.v));
  const unique = new Set(ids);
  const sessions = data.days.flatMap(d => d.sessions);
  return {
    sessions: sessions.length,
    sessionsWithVideo: sessions.filter(s => s.v.length > 0).length,
    videoRefs: ids.length,
    uniqueVideos: unique.size,
    repeatedRefs: ids.length - unique.size,
    lectures: data.lectures.length,
    picked: data.lectures.filter(l => !!l.pick).length,
  };
}
