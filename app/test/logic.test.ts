import { describe, expect, it } from 'vitest';
import {
  DEFAULT_POMO, choosePreset, format, initialState, nextPhase, parseConfig, pause, remainingSec, resetPhase, start, totalSec,
} from '../src/client/lib/pomodoro';
import { buildQueue, rng, summarize } from '../src/client/lib/review';
import { buildPlan, topicsOfTheme } from '../src/client/lib/exam';
import { topicStats, videoStats } from '../src/client/lib/library';
import { physics } from '../src/data';
import { THEMES, ACCENTS, isThemeId, parseReading, DEFAULT_READING, swatchOf } from '../src/client/lib/theme';
import { glassSand, frame, sandColors } from '../src/client/lib/pixel';
import { MUSIC_PRESETS, MUSIC_KINDS, presetById } from '../src/shared/music';
import { parseYouTube, embedUrl, makeTrack } from '../src/client/lib/youtube';

describe('pomodoro (ba cặp thời gian, luân phiên tập trung/nghỉ)', () => {
  it('đếm ngược theo mốc thời gian, tạm dừng giữ đúng số giây còn lại', () => {
    let s = initialState(DEFAULT_POMO);
    s = start(s, 1_000_000);
    expect(remainingSec(s, 1_000_000)).toBe(25 * 60);
    expect(remainingSec(s, 1_000_000 + 60_000)).toBe(24 * 60);
    s = pause(s, 1_000_000 + 60_000);
    expect(s.left).toBe(24 * 60);
    expect(remainingSec(s, 9_999_999)).toBe(24 * 60);
  });

  it('tập trung xong thì nghỉ, nghỉ xong thì tập trung; chỉ chặng tập trung được tính phiên', () => {
    let s = initialState(DEFAULT_POMO);
    const seq: string[] = [];
    for (let i = 0; i < 3; i++) {
      const a = nextPhase(s, DEFAULT_POMO, 0);
      seq.push(a.completed);
      s = a.state;
      const b = nextPhase(s, DEFAULT_POMO, 0);
      seq.push(b.completed);
      s = b.state;
    }
    expect(seq).toEqual(['focus', 'rest', 'focus', 'rest', 'focus', 'rest']);
    expect(s.phase).toBe('focus');
    expect(s.rounds).toBe(3);
  });

  it('đang chạy thì chuyển chặng vẫn chạy tiếp với thời lượng mới', () => {
    const s = start(initialState(DEFAULT_POMO), 1000);
    const { state } = nextPhase(s, DEFAULT_POMO, 1000);
    expect(state.phase).toBe('rest');
    expect(state.endAt).toBe(1000 + 5 * 60 * 1000);
  });

  it('đổi cặp về đầu chặng tập trung; đặt lại giữ nguyên chặng', () => {
    const { cfg, state } = choosePreset(DEFAULT_POMO, 1);
    expect(cfg.m).toBe(1);
    expect(state.left).toBe(50 * 60);
    expect(resetPhase({ ...state, phase: 'rest', left: 1 }, cfg).left).toBe(10 * 60);
  });

  it('cấu hình hỏng bị kẹp và điền đủ ba cặp', () => {
    const c = parseConfig({ presets: [[9999, -4]], m: 7, tint: 'lạ', sound: 0 });
    expect(c.presets[0]).toEqual([120, 1]);
    expect(c.presets).toHaveLength(3);
    expect(c.m).toBe(2);
    expect(c.tint).toBe('accent');
    expect(c.sound).toBe(true);
    expect(parseConfig(null)).toEqual(DEFAULT_POMO);
    expect(totalSec(DEFAULT_POMO, 'rest')).toBe(5 * 60);
  });

  it('định dạng mm:ss', () => {
    expect(format(65)).toBe('01:05');
    expect(format(0)).toBe('00:00');
    expect(format(-3)).toBe('00:00');
  });
});

describe('đồng hồ cát pixel', () => {
  it('khung và cát nằm trong lưới 26×32', () => {
    const cells = [...frame(), ...glassSand(0.5, true, false, 'accent'), ...glassSand(0, false, true, 'ink')];
    for (const c of cells) {
      expect(c.x).toBeGreaterThanOrEqual(0);
      expect(c.x + c.w).toBeLessThanOrEqual(26);
      expect(c.y).toBeGreaterThanOrEqual(0);
      expect(c.y + c.h).toBeLessThanOrEqual(32);
    }
  });
  it('cát trên đầy khi còn nhiều thời gian; cát dưới đầy khi đã hết', () => {
    const full = glassSand(1, false, false, 'accent');
    const empty = glassSand(0, false, false, 'accent');
    const [sand] = sandColors('accent', false);
    expect(full.filter(c => c.fill === sand).length).toBeGreaterThan(empty.filter(c => c.fill === sand).length - 5);
    expect(empty.filter(c => c.fill === sand).length).toBeGreaterThan(0);
  });
  it('nghỉ đổi sang màu xanh; hạt rơi chỉ khi đang chạy', () => {
    const [restSand] = sandColors('accent', true);
    expect(glassSand(0.5, false, true, 'accent').some(c => c.fill === restSand)).toBe(true);
    const [sand, sandH] = sandColors('accent', false);
    const running = glassSand(0.5, true, false, 'accent').filter(c => c.fill === sandH && c.w === 1 && c.h === 1);
    const idle = glassSand(0.5, false, false, 'accent').filter(c => c.fill === sandH && c.w === 1 && c.h === 1);
    expect(running.length).toBeGreaterThan(idle.length);
    expect(sand).toBeTruthy();
  });
});

describe('ôn cấp tốc', () => {
  const keys = ['1.1', '1.2', '2.1', '2.2'];
  it('thẻ cần ôn lên đầu, đã thuộc xuống cuối', () => {
    const marks = { '1.1': 'known' as const, '2.2': 'again' as const };
    expect(buildQueue(keys, marks, 'again')).toEqual(['2.2', '1.2', '2.1', '1.1']);
  });
  it('ngẫu nhiên có hạt giống thì tái lập được và vẫn là hoán vị', () => {
    const a = buildQueue(keys, {}, 'random', 42);
    expect(a).toEqual(buildQueue(keys, {}, 'random', 42));
    expect([...a].sort()).toEqual([...keys].sort());
    const r = rng(7);
    for (let i = 0; i < 100; i++) {
      const x = r();
      expect(x >= 0 && x < 1).toBe(true);
    }
  });
  it('tổng hợp đúng số lượng', () => {
    expect(summarize(keys, { '1.1': 'known', '1.2': 'again' })).toEqual({ total: 4, known: 1, again: 1, fresh: 2 });
  });
});

describe('chọn mục thi', () => {
  it('đọc chương từ nhãn ngày học, kể cả khoảng và mũi tên', () => {
    expect(topicsOfTheme('Chủ đề 2 → 3')).toEqual([2, 3]);
    expect(topicsOfTheme('Chủ đề 8–9 · ngoài giới hạn')).toEqual([8, 9]);
    expect(topicsOfTheme('Chủ đề 10–12 · tổng duyệt')).toEqual([10, 11, 12]);
    expect(topicsOfTheme('Tổng ôn')).toEqual([]);
  });
  it('không chọn gì thì lấy tất cả; chọn chương thì chỉ lấy chương đó', () => {
    const all = buildPlan(physics, { topics: [], kinds: [], pickOnly: false });
    expect(all.lectures).toHaveLength(physics.lectures.length);
    const one = buildPlan(physics, { topics: [5], kinds: [], pickOnly: false });
    expect(one.lectures.every(l => l.topic === 5)).toBe(true);
  });
  it('chỉ bài chọn lọc và lọc theo loại đề', () => {
    const picked = buildPlan(physics, { topics: [], kinds: [], pickOnly: true });
    expect(picked.lectures.length).toBe(physics.lectures.filter(l => l.pick).length);
    const kind = physics.papers[0].kind;
    expect(buildPlan(physics, { topics: [], kinds: [kind], pickOnly: false }).papers.every(p => p.kind === kind)).toBe(true);
  });
});

describe('thống kê thư viện', () => {
  it('mỗi chủ đề có mức đủ hợp lệ, và tổng số bài khớp', () => {
    const stats = topicStats(physics);
    expect(stats).toHaveLength(12);
    expect(stats.reduce((a, s) => a + s.lectures, 0)).toBe(physics.lectures.length);
    for (const s of stats) expect(['ổn', 'mỏng', 'thiếu']).toContain(s.level);
  });
  it('thống kê video khớp dữ liệu nguồn', () => {
    const v = videoStats(physics);
    expect(v.sessions).toBe(52);
    expect(v.repeatedRefs).toBe(v.videoRefs - v.uniqueVideos);
    expect(v.lectures).toBe(236);
  });
  it('tên chủ đề không còn thực thể HTML', () => {
    for (const t of physics.topics) expect(t.name).not.toMatch(/&(amp|lt|gt|quot);/);
  });
});

describe('bộ màu, màu nhấn, tuỳ chọn đọc', () => {
  it('có 13 bộ màu với 16 màu mỗi bộ; id duy nhất', () => {
    expect(THEMES).toHaveLength(13);
    expect(new Set(THEMES.map(t => t.id)).size).toBe(13);
    for (const t of THEMES) expect(t.pal).toHaveLength(16);
    expect(isThemeId('night')).toBe(false);
    expect(isThemeId('midnight')).toBe(true);
  });
  it('14 màu nhấn, phần tử đầu là "theo bộ màu"', () => {
    expect(ACCENTS).toHaveLength(14);
    expect(ACCENTS[0]).toBe('');
  });
  it('tuỳ chọn đọc sai bị thay bằng mặc định, số bị kẹp', () => {
    const r = parseReading({ theme: '<x>', accent: 'red', fs: 9, measure: 1, line: 'x', density: 'lạ' });
    expect(r.theme).toBe(DEFAULT_READING.theme);
    expect(r.accent).toBe('');
    expect(r.fs).toBe(1.3);
    expect(r.measure).toBe(45);
    expect(r.line).toBe(DEFAULT_READING.line);
    expect(r.density).toBe('cozy');
  });
  it('xem trước có 4 màu', () => {
    expect(swatchOf(THEMES[0])).toHaveLength(4);
  });
});

describe('nhạc', () => {
  it('danh mục tổng hợp: id duy nhất, kiểu hợp lệ', () => {
    const ids = MUSIC_PRESETS.map(p => p.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const p of MUSIC_PRESETS) expect(MUSIC_KINDS).toContain(p.kind);
    expect(presetById('rain')?.kind).toBe('rain');
  });
  it('nhận đủ kiểu link YouTube', () => {
    expect(parseYouTube('https://www.youtube.com/watch?v=dQw4w9WgXcQ')).toEqual({ id: 'dQw4w9WgXcQ', list: null });
    expect(parseYouTube('https://youtu.be/dQw4w9WgXcQ?t=5')).toEqual({ id: 'dQw4w9WgXcQ', list: null });
    expect(parseYouTube('https://www.youtube.com/playlist?list=PLabc123')).toEqual({ id: null, list: 'PLabc123' });
    expect(parseYouTube('dQw4w9WgXcQ')).toEqual({ id: 'dQw4w9WgXcQ', list: null });
    expect(parseYouTube('không phải link')).toBeNull();
    expect(parseYouTube('')).toBeNull();
  });
  it('địa chỉ nhúng dùng youtube-nocookie và lặp đúng', () => {
    const t = makeTrack('https://youtu.be/dQw4w9WgXcQ', 'Nhạc học')!;
    const u = embedUrl(t, true, true);
    expect(u.startsWith('https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?')).toBe(true);
    expect(u).toContain('loop=1&playlist=dQw4w9WgXcQ');
    expect(t.label).toBe('Nhạc học');
    const pl = makeTrack('https://www.youtube.com/playlist?list=PLabc123')!;
    expect(embedUrl(pl, false, false)).toContain('videoseries?list=PLabc123');
  });
});
