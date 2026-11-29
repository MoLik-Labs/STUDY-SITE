// Pomodoro: logic thuần, không phụ thuộc React hay trình duyệt, nên kiểm thử được.
// Thời điểm kết thúc lưu bằng mốc thời gian (endAt), nên đóng tab rồi mở lại vẫn đúng giờ.
import type { Tint } from './pixel';

export type Phase = 'focus' | 'rest';

export interface PomoConfig {
  /** Ba cặp [phút tập trung, phút nghỉ]. */
  presets: [number, number][];
  /** Chỉ số preset đang dùng. */
  m: number;
  tint: Tint;
  sound: boolean;
}

export const DEFAULT_POMO: PomoConfig = {
  presets: [[25, 5], [50, 10], [15, 3]],
  m: 0,
  tint: 'accent',
  sound: true,
};

export interface PomoState {
  phase: Phase;
  /** Số giây còn lại khi không chạy. */
  left: number;
  /** Mốc kết thúc khi đang chạy; null khi dừng. */
  endAt: number | null;
  /** Số phiên tập trung đã xong (tích luỹ). */
  rounds: number;
}

export const phaseMinutes = (cfg: PomoConfig, phase: Phase): number => {
  const p = cfg.presets[cfg.m] ?? DEFAULT_POMO.presets[0];
  return phase === 'focus' ? p[0] : p[1];
};

export const totalSec = (cfg: PomoConfig, phase: Phase): number => phaseMinutes(cfg, phase) * 60;

export function initialState(cfg: PomoConfig): PomoState {
  return { phase: 'focus', left: totalSec(cfg, 'focus'), endAt: null, rounds: 0 };
}

export function remainingSec(s: PomoState, now: number): number {
  if (s.endAt === null) return s.left;
  return Math.max(0, Math.ceil((s.endAt - now) / 1000));
}

export function start(s: PomoState, now: number): PomoState {
  return s.endAt === null ? { ...s, endAt: now + s.left * 1000 } : s;
}

export function pause(s: PomoState, now: number): PomoState {
  return s.endAt === null ? s : { ...s, endAt: null, left: remainingSec(s, now) };
}

/** Chuyển sang chặng kế tiếp. Chặng tập trung xong được tính một phiên. Đang chạy thì chạy tiếp ở chặng mới. */
export function nextPhase(s: PomoState, cfg: PomoConfig, now: number): { state: PomoState; completed: Phase } {
  const completed = s.phase;
  const phase: Phase = completed === 'focus' ? 'rest' : 'focus';
  const left = totalSec(cfg, phase);
  return {
    completed,
    state: {
      phase,
      left,
      endAt: s.endAt === null ? null : now + left * 1000,
      rounds: completed === 'focus' ? s.rounds + 1 : s.rounds,
    },
  };
}

/** Đặt lại chặng hiện tại về đầy, dừng đồng hồ. */
export function resetPhase(s: PomoState, cfg: PomoConfig): PomoState {
  return { ...s, endAt: null, left: totalSec(cfg, s.phase) };
}

/** Đổi preset: quay về đầu chặng tập trung. */
export function choosePreset(cfg: PomoConfig, m: number): { cfg: PomoConfig; state: PomoState } {
  const next = { ...cfg, m };
  return { cfg: next, state: { phase: 'focus', left: totalSec(next, 'focus'), endAt: null, rounds: 0 } };
}

export function format(sec: number): string {
  const s = Math.max(0, Math.ceil(sec));
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}

/** Đọc cấu hình từ dữ liệu lạ (localStorage). */
export function parseConfig(raw: unknown): PomoConfig {
  const o = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const clamp = (v: unknown, lo: number, hi: number) =>
    typeof v === 'number' && Number.isFinite(v) ? Math.min(hi, Math.max(lo, Math.round(v))) : null;
  const presets: [number, number][] = [];
  if (Array.isArray(o.presets)) {
    for (const p of o.presets.slice(0, 3)) {
      if (Array.isArray(p)) {
        const f = clamp(p[0], 1, 120);
        const r = clamp(p[1], 1, 60);
        if (f !== null && r !== null) presets.push([f, r]);
      }
    }
  }
  while (presets.length < 3) presets.push(DEFAULT_POMO.presets[presets.length]);
  const m = clamp(o.m, 0, 2) ?? 0;
  const tint: Tint = o.tint === 'green' || o.tint === 'ink' ? o.tint : 'accent';
  return { presets: presets as [number, number][], m, tint, sound: o.sound !== false };
}
