// Các kho trạng thái của ứng dụng: giao diện, Pomodoro, ôn cấp tốc, chọn mục thi, nhạc.
import { createStore, useStore } from './store';
import { parseReading, type Reading } from './theme';
import {
  DEFAULT_POMO,
  initialState,
  nextPhase,
  parseConfig,
  pause,
  remainingSec,
  resetPhase,
  start,
  choosePreset,
  type PomoConfig,
  type PomoState,
  totalSec,
} from './pomodoro';
import type { Mark } from './review';
import type { ExamChoice } from './exam';
import { chime } from './audio';
import { type MusicKind, MUSIC_KINDS } from '../../shared/music';
import type { Track } from './youtube';
import { SIM_DEF, parseSim, type SimState } from './sim/model';
import { defaultBoard, parseBoard, type CirModel } from './board/model';
import { parseBuild, defaultBuild, type BuildModel } from './builder/model';
import { LAB_DEFAULT, parseLab, type LabState } from './lab/model';

// ---------- giao diện ----------
export const readingStore = createStore<Reading>('physics.reading.v2', parseReading({}), parseReading);
export const useReading = () => useStore(readingStore);

// ---------- pomodoro ----------
export interface PomoStore {
  cfg: PomoConfig;
  state: PomoState;
  /** Số phiên tập trung đã xong trong ngày (theo giờ địa phương). */
  today: { date: string; focus: number };
}

const dayKey = (now = Date.now()) => {
  const d = new Date(now);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

const parsePomo = (raw: unknown): PomoStore => {
  const o = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const cfg = parseConfig(o.cfg);
  const st = (o.state && typeof o.state === 'object' ? o.state : {}) as Record<string, unknown>;
  const phase = st.phase === 'rest' ? 'rest' : 'focus';
  const left = typeof st.left === 'number' && st.left >= 0 ? Math.floor(st.left) : totalSec(cfg, phase);
  const endAt = typeof st.endAt === 'number' ? st.endAt : null;
  const rounds = typeof st.rounds === 'number' && st.rounds >= 0 ? Math.floor(st.rounds) : 0;
  const td = (o.today && typeof o.today === 'object' ? o.today : {}) as Record<string, unknown>;
  const sameDay = td.date === dayKey();
  return {
    cfg,
    state: { phase, left, endAt, rounds },
    today: { date: dayKey(), focus: sameDay && typeof td.focus === 'number' ? Math.floor(td.focus) : 0 },
  };
};

export const pomoStore = createStore<PomoStore>(
  'physics.pomo.v2',
  { cfg: DEFAULT_POMO, state: initialState(DEFAULT_POMO), today: { date: dayKey(), focus: 0 } },
  parsePomo,
);
export const usePomo = () => useStore(pomoStore);

let timer: number | null = null;

function stopTimer(): void {
  if (timer !== null) window.clearInterval(timer);
  timer = null;
}

/** Mỗi giây: hết chặng thì chuyển chặng, báo chuông (nếu bật) và thông báo (nếu được cấp quyền). */
function tick(): void {
  const s = pomoStore.get();
  if (s.state.endAt === null) return stopTimer();
  const now = Date.now();
  if (remainingSec(s.state, now) > 0) return;
  const { state, completed } = nextPhase(s.state, s.cfg, now);
  pomoStore.set(prev => ({
    ...prev,
    state,
    today: completed === 'focus' ? { date: dayKey(now), focus: prev.today.focus + 1 } : prev.today,
  }));
  if (s.cfg.sound) chime();
  if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
    new Notification(completed === 'focus' ? 'Hết giờ tập trung' : 'Hết giờ nghỉ', {
      body: completed === 'focus' ? 'Nghỉ một chút rồi vào phiên tiếp.' : 'Vào phiên tiếp khi bạn sẵn sàng.',
    });
  }
}

function ensureTimer(): void {
  if (timer === null && typeof window !== 'undefined') timer = window.setInterval(tick, 1000);
}

export function pomoToggle(): void {
  const s = pomoStore.get();
  const now = Date.now();
  if (s.state.endAt === null) {
    pomoStore.set({ ...s, state: start(s.state, now) });
    ensureTimer();
  } else {
    pomoStore.set({ ...s, state: pause(s.state, now) });
    stopTimer();
  }
}

export function pomoSkip(): void {
  const s = pomoStore.get();
  const { state } = nextPhase(s.state, s.cfg, Date.now());
  pomoStore.set({ ...s, state });
  if (state.endAt !== null) ensureTimer();
  else stopTimer();
}

export function pomoReset(): void {
  const s = pomoStore.get();
  pomoStore.set({ ...s, state: resetPhase(s.state, s.cfg) });
  stopTimer();
}

export function pomoPreset(m: number): void {
  const s = pomoStore.get();
  const { cfg, state } = choosePreset(s.cfg, m);
  pomoStore.set({ ...s, cfg, state });
  stopTimer();
}

export function pomoSetConfig(next: Partial<PomoConfig>): void {
  const s = pomoStore.get();
  const cfg = { ...s.cfg, ...next };
  pomoStore.set({ ...s, cfg, state: s.state.endAt === null ? { ...s.state, left: totalSec(cfg, s.state.phase) } : s.state });
}

/** Khi mở lại trang và đồng hồ đang chạy, tiếp tục đếm. */
export function resumePomo(): void {
  if (pomoStore.get().state.endAt !== null) {
    ensureTimer();
    tick();
  }
}


// ---------- ôn cấp tốc ----------
export const reviewStore = createStore<Record<string, Mark>>('physics.review.v1', {}, raw => {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  const out: Record<string, Mark> = {};
  for (const [k, v] of Object.entries(raw)) if (/^\d+\.\d+$/.test(k) && (v === 'known' || v === 'again')) out[k] = v;
  return out;
});
export const useReview = () => useStore(reviewStore);

// ---------- chọn mục thi ----------
export interface ExamStore {
  choice: ExamChoice;
  minutes: number;
}
export const examStore = createStore<ExamStore>(
  'physics.exam.v1',
  { choice: { topics: [], kinds: [], pickOnly: false }, minutes: 90 },
  raw => {
    const o = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
    const c = (o.choice && typeof o.choice === 'object' ? o.choice : {}) as Record<string, unknown>;
    const nums = (v: unknown) => (Array.isArray(v) ? v.filter((x): x is number => typeof x === 'number' && x >= 1 && x <= 12) : []);
    const strs = (v: unknown) => (Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string').slice(0, 10) : []);
    const minutes = typeof o.minutes === 'number' ? Math.min(240, Math.max(10, Math.round(o.minutes))) : 90;
    return { choice: { topics: [...new Set(nums(c.topics))], kinds: strs(c.kinds), pickOnly: c.pickOnly === true }, minutes };
  },
);
export const useExam = () => useStore(examStore);

// ---------- nhạc ----------
/** Hàng đợi link YouTube do người dùng dán (lưu trên máy). */
export interface MusicQueue {
  tracks: Track[];
  index: number;
  loop: boolean;
  shuffle: boolean;
  volume: number;
}
export const musicQueueStore = createStore<MusicQueue>(
  'physics.music.queue.v1',
  { tracks: [], index: 0, loop: true, shuffle: false, volume: 35 },
  raw => {
    const o = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
    const tracks: Track[] = [];
    if (Array.isArray(o.tracks)) {
      for (const t of o.tracks.slice(0, 100)) {
        const x = (t && typeof t === 'object' ? t : {}) as Record<string, unknown>;
        const id = typeof x.id === 'string' && /^[\w-]{11}$/.test(x.id) ? x.id : null;
        const list = typeof x.list === 'string' && /^[\w-]+$/.test(x.list) ? x.list : null;
        if (!id && !list) continue;
        const label = typeof x.label === 'string' ? x.label.trim().slice(0, 80) : '';
        tracks.push({ id, list, label: label || (id ? `Video ${id}` : `Danh sách ${list}`) });
      }
    }
    const index = typeof o.index === 'number' && o.index >= 0 && o.index < tracks.length ? Math.floor(o.index) : 0;
    const volume = typeof o.volume === 'number' ? Math.min(100, Math.max(0, Math.round(o.volume))) : 35;
    return { tracks, index, loop: o.loop !== false, shuffle: o.shuffle === true, volume };
  },
);
export const useMusicQueue = () => useStore(musicQueueStore);

/** Phát tổng hợp trong trình duyệt: trạng thái chỉ ở bộ nhớ, vì cần thao tác mới phát lại được. */
export interface SynthStore {
  kind: MusicKind | null;
  playing: boolean;
}
export const synthStore = createStore<SynthStore>(
  'physics.music.synth',
  { kind: null, playing: false },
  raw => {
    const o = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
    return { kind: MUSIC_KINDS.includes(o.kind as MusicKind) ? (o.kind as MusicKind) : null, playing: o.playing === true };
  },
  false,
);
export const useSynth = () => useStore(synthStore);

// ---------- máy giải (Giải đề) ----------
/** Giá trị ô nhập được lưu dạng chuỗi (để người dùng xoá trắng ô mà không bị điền lại ngay). */
export type CalcRaw = Record<string, string>;
export interface CalcBookEntry {
  id: string;
  name: string;
  vals: CalcRaw;
  /** Tóm tắt kết quả để xem lại trong phiếu. */
  out: string;
  at: number;
}
export interface CalcStore {
  cat: string;
  id: string;
  vals: Record<string, CalcRaw>;
  book: CalcBookEntry[];
}

const asStr = (v: unknown): v is string => typeof v === 'string';
const parseRaw = (v: unknown): CalcRaw => {
  if (!v || typeof v !== 'object') return {};
  const out: CalcRaw = {};
  for (const [k, x] of Object.entries(v as Record<string, unknown>)) if (asStr(x)) out[k] = x;
  return out;
};
const parseCalc = (raw: unknown): CalcStore => {
  const o = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const vals: Record<string, CalcRaw> = {};
  if (o.vals && typeof o.vals === 'object') {
    for (const [id, v] of Object.entries(o.vals as Record<string, unknown>)) vals[id] = parseRaw(v);
  }
  const book: CalcBookEntry[] = Array.isArray(o.book)
    ? o.book
        .filter((b): b is Record<string, unknown> => !!b && typeof b === 'object')
        .filter(b => asStr(b.id) && asStr(b.name) && asStr(b.out))
        .slice(0, 30)
        .map(b => ({ id: b.id as string, name: b.name as string, vals: parseRaw(b.vals), out: b.out as string, at: typeof b.at === 'number' ? b.at : 0 }))
    : [];
  return {
    cat: asStr(o.cat) ? o.cat : 'el',
    id: asStr(o.id) ? o.id : 'el_circuit',
    vals,
    book,
  };
};

export const calcStore = createStore<CalcStore>('physics.calc.v1', { cat: 'el', id: 'el_circuit', vals: {}, book: [] }, parseCalc);
export const useCalc = () => useStore(calcStore);

// ---------- băng thí nghiệm (mô phỏng) ----------
export const simStore = createStore<SimState>('physics.sim.v1', SIM_DEF, parseSim);
export const useSim = () => useStore(simStore);

// ---------- bảng mạch và trình dựng mạch ----------
export const boardStore = createStore<CirModel>('physics.board.v1', defaultBoard(), parseBoard);
export const useBoard = () => useStore(boardStore);

export const buildStore = createStore<BuildModel>('physics.build.v1', defaultBuild(), parseBuild);
export const useBuild = () => useStore(buildStore);

// ---------- phòng thí nghiệm (sổ ghi chép dùng chung) ----------
export const labStore = createStore<LabState>('physics.lab.v1', LAB_DEFAULT, parseLab);
export const useLab = () => useStore(labStore);

/** Thêm một dòng vào sổ thí nghiệm dùng chung; giữ tối đa 300 dòng. */
export function labAddLog(st: string, cells: string[]): void {
  labStore.set(prev => ({ ...prev, log: [...prev.log, { st, at: Date.now(), cells }].slice(-300) }));
}
