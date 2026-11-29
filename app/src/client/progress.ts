// Tiến độ học: những ca đã đánh dấu xong, lưu trên trình duyệt (localStorage).
// Dùng useSyncExternalStore nên mọi màn đọc cùng một nguồn và cập nhật ngay khi đổi.

import { useSyncExternalStore } from 'react';

const KEY = 'physics.done.v1';
export type DoneMap = Readonly<Record<string, true>>;

function read(): DoneMap {
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return {};
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
    const out: Record<string, true> = {};
    for (const [k, v] of Object.entries(parsed)) if (v === true && /^\d+\.\d+$/.test(k)) out[k] = true;
    return out;
  } catch {
    return {};
  }
}

let snapshot: DoneMap = read();
const listeners = new Set<() => void>();

function emit(next: DoneMap) {
  snapshot = next;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // Bộ nhớ đầy hoặc bị chặn: tiến độ vẫn có trong phiên này.
  }
  listeners.forEach(l => l());
}

export function setDone(key: string, done: boolean): void {
  const next = { ...snapshot };
  if (done) next[key] = true;
  else delete next[key];
  emit(next);
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) {
      snapshot = read();
      cb();
    }
  };
  window.addEventListener('storage', onStorage);
  return () => {
    listeners.delete(cb);
    window.removeEventListener('storage', onStorage);
  };
}

export function useDone(): DoneMap {
  return useSyncExternalStore(subscribe, () => snapshot, () => ({}));
}

/** Thay toàn bộ tiến độ (dùng khi nhập tệp sao lưu). Chỉ nhận khoá dạng "day.session" và giá trị true. */
export function replaceDone(next: Readonly<Record<string, unknown>>): number {
  const clean: Record<string, true> = {};
  for (const [k, v] of Object.entries(next)) if (v === true && /^\d+\.\d+$/.test(k)) clean[k] = true;
  emit(clean);
  return Object.keys(clean).length;
}
