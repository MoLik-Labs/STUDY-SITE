// Kho nhỏ lưu trên localStorage, dùng được với useSyncExternalStore.
// Giá trị đọc từ bộ nhớ đi qua `parse`, nên dữ liệu hỏng hoặc sai kiểu sẽ rơi về giá trị mặc định.
import { useSyncExternalStore } from 'react';

export interface Store<T> {
  get(): T;
  set(next: T | ((prev: T) => T)): void;
  subscribe(cb: () => void): () => void;
  readonly key: string;
}

/** `persist: false` giữ trạng thái chỉ trong bộ nhớ (ví dụ đang phát nhạc: cần thao tác mới phát lại được). */
export function createStore<T>(key: string, initial: T, parse: (raw: unknown) => T, persist = true): Store<T> {
  let value: T = initial;
  const listeners = new Set<() => void>();
  const hasStorage = persist && typeof window !== 'undefined' && !!window.localStorage;

  if (hasStorage) {
    try {
      const raw = window.localStorage.getItem(key);
      if (raw !== null) value = parse(JSON.parse(raw));
    } catch {
      value = initial;
    }
  }

  const emit = () => listeners.forEach(l => l());

  const store: Store<T> = {
    key,
    get: () => value,
    set(next) {
      value = typeof next === 'function' ? (next as (p: T) => T)(value) : next;
      if (hasStorage) {
        try {
          window.localStorage.setItem(key, JSON.stringify(value));
        } catch {
          // bộ nhớ đầy hoặc bị chặn: vẫn đúng trong phiên này
        }
      }
      emit();
    },
    subscribe(cb) {
      listeners.add(cb);
      const onStorage = (e: StorageEvent) => {
        if (e.key !== key) return;
        try {
          value = e.newValue === null ? initial : parse(JSON.parse(e.newValue));
        } catch {
          value = initial;
        }
        cb();
      };
      if (hasStorage) window.addEventListener('storage', onStorage);
      return () => {
        listeners.delete(cb);
        if (hasStorage) window.removeEventListener('storage', onStorage);
      };
    },
  };
  return store;
}

export function useStore<T>(s: Store<T>): T {
  return useSyncExternalStore(s.subscribe, s.get, s.get);
}
