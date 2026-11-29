import { describe, expect, it } from 'vitest';
import { physics, allSessions, TOTAL_SESSIONS } from '../src/data';

describe('dữ liệu Vật lí', () => {
  it('đủ số lượng: 12 chủ đề, 13 ngày, 52 ca, 4 giai đoạn', () => {
    expect(physics.topics).toHaveLength(12);
    expect(physics.days).toHaveLength(13);
    expect(TOTAL_SESSIONS).toBe(52);
    expect(Object.keys(physics.phases)).toHaveLength(4);
  });

  it('mã ca duy nhất và đánh số liên tục', () => {
    const keys = new Set(allSessions.map(s => s.key));
    expect(keys.size).toBe(52);
    physics.days.forEach((d, i) => expect(d.n).toBe(i + 1));
  });

  it('giai đoạn của ngày khớp quy tắc 7 / 2 / 2 / 2 ngày', () => {
    const count = (ph: string) => physics.days.filter(d => d.phase === ph).length;
    expect([count('I'), count('II'), count('III'), count('IV')]).toEqual([7, 2, 2, 2]);
  });

  it('bài giảng tham chiếu đúng chủ đề và có đủ 236 bài', () => {
    const topicIds = new Set(physics.topics.map(t => t.id));
    expect(physics.lectures).toHaveLength(236);
    for (const l of physics.lectures) expect(topicIds.has(l.topic)).toBe(true);
  });

  it('công thức và ghi chú chỉ dùng thẻ an toàn (chỉ số trên/dưới, xuống dòng, in đậm, in nghiêng)', () => {
    const allowed = new Set(['sup', 'sub', 'br', 'b', 'i', 'em', 'strong', 'span']);
    const texts = [
      ...physics.days.flatMap(d => d.sessions.map(s => s.f)),
      ...physics.notes.flatMap(n => n.rows.map(r => r[1])),
    ];
    for (const html of texts) {
      for (const m of html.matchAll(/<\/?([a-zA-Z][a-zA-Z0-9]*)\b/g)) {
        expect(allowed.has(m[1].toLowerCase()), `thẻ lạ: ${m[0]}`).toBe(true);
      }
      expect(html).not.toMatch(/on\w+\s*=|javascript:/i);
    }
  });

  it('mã tệp Google Drive của đề chỉ chứa ký tự an toàn (dựng URL https từ mã)', () => {
    for (const p of physics.papers) {
      if (p.drive) expect(p.drive).toMatch(/^[A-Za-z0-9_-]+$/);
    }
  });
});
