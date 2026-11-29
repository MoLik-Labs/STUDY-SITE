// Chọn mục ôn / thi: lọc theo chương, loại đề và bài chọn lọc. Logic thuần, kiểm thử được.
import type { PhysicsData, Day, Lecture, Paper } from '../../data/types';

/**
 * Chủ đề (số chương) của một ngày, đọc từ nhãn như "Chủ đề 2 → 3", "Chủ đề 8–9 · ngoài giới hạn",
 * "Chủ đề 10–12 · tổng duyệt". Nhãn "Tổng ôn" không gắn chương nào nên trả về [].
 */
export function topicsOfTheme(theme: string): number[] {
  const head = theme.split('·')[0];
  if (!/chủ đề/i.test(head)) return [];
  const out: number[] = [];
  const re = /(\d+)(?:\s*[–-]\s*(\d+))?/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(head))) {
    const a = Number(m[1]);
    const b = m[2] ? Number(m[2]) : a;
    for (let x = Math.min(a, b); x <= Math.max(a, b); x++) out.push(x);
  }
  return [...new Set(out)];
}

export interface ExamChoice {
  /** Chương được chọn (id = số chương, 1–12). Rỗng nghĩa là tất cả. */
  topics: number[];
  /** Loại đề được chọn. Rỗng nghĩa là tất cả. */
  kinds: string[];
  /** Chỉ lấy bài giảng được chọn lọc. */
  pickOnly: boolean;
}

export interface ExamPlan {
  days: Day[];
  lectures: Lecture[];
  papers: Paper[];
  sessionCount: number;
}

export function buildPlan(data: PhysicsData, c: ExamChoice): ExamPlan {
  const want = new Set(c.topics);
  const all = want.size === 0;
  const dayMatches = (d: Day) => all || topicsOfTheme(d.theme).some(t => want.has(t));

  const days = data.days.filter(dayMatches);
  const lectures = data.lectures.filter(l => (all || want.has(l.topic)) && (!c.pickOnly || !!l.pick));
  const papers = data.papers.filter(
    p =>
      (c.kinds.length === 0 || c.kinds.includes(p.kind)) &&
      (all || p.tags.some(t => want.has(t))),
  );
  return {
    days,
    lectures,
    papers,
    sessionCount: days.reduce((a, d) => a + d.sessions.length, 0),
  };
}
