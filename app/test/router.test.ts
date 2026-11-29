import { describe, expect, it } from 'vitest';
import { parseRoute, href } from '../src/client/router';

describe('định tuyến hash', () => {
  it('trang chính, kể cả đường dẫn cũ #/physics', () => {
    expect(parseRoute('')).toEqual({ name: 'hub' });
    expect(parseRoute('#/')).toEqual({ name: 'hub' });
    expect(parseRoute('#/physics')).toEqual({ name: 'hub' });
  });

  it('bài học và ngày học', () => {
    expect(parseRoute('#/lesson/3/2')).toEqual({ name: 'lesson', day: 3, session: 2 });
    expect(parseRoute('#/day/5')).toEqual({ name: 'day', day: 5 });
    expect(parseRoute('#/lesson/3')).toEqual({ name: 'notfound', path: '/lesson/3' });
  });

  it('chặn số không hợp lệ và đường dẫn lạ', () => {
    expect(parseRoute('#/lesson/abc/1').name).toBe('notfound');
    expect(parseRoute('#/lesson/1/99999').name).toBe('notfound');
    expect(parseRoute('#/read/12').name).toBe('notfound');
    expect(parseRoute('#/subjects').name).toBe('notfound');
  });

  it('thư viện, đề, sổ tay; dấu / cuối và tham số ?q= được bỏ qua', () => {
    expect(parseRoute('#/library/')).toEqual({ name: 'library' });
    expect(parseRoute('#/papers?kind=hsg')).toEqual({ name: 'papers' });
    expect(parseRoute('#/notes')).toEqual({ name: 'notes' });
  });

  it('liên kết tạo ra đúng hash mà bộ định tuyến đọc được', () => {
    expect(parseRoute(href.lesson(4, 1))).toEqual({ name: 'lesson', day: 4, session: 1 });
    expect(parseRoute(href.day(2))).toEqual({ name: 'day', day: 2 });
  });
});
