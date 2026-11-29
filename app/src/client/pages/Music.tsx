import { useEffect, useMemo, useRef, useState } from 'react';
import { href } from '../router';
import { MUSIC_PRESETS, type MusicPreset } from '../../shared/music';
import { musicQueueStore, synthStore, useMusicQueue, useSynth } from '../lib/stores';
import { playKind, setVolume, stopMusic } from '../lib/audio';
import { embedUrl, makeTrack, parseYouTube } from '../lib/youtube';

/** Điều khiển iframe YouTube bằng postMessage (cần enablejsapi=1). */
function ytCommand(frame: HTMLIFrameElement | null, func: string, args: unknown[] = []) {
  frame?.contentWindow?.postMessage(JSON.stringify({ event: 'command', func, args }), '*');
}

export function Music() {
  const q = useMusicQueue();
  const synth = useSynth();
  const [presets, setPresets] = useState<readonly MusicPreset[]>(MUSIC_PRESETS);
  const [source, setSource] = useState<'server' | 'local'>('local');
  const [draft, setDraft] = useState('');
  const [label, setLabel] = useState('');
  const [err, setErr] = useState<string | null>(null);
  const [playing, setPlaying] = useState(false);
  const frameRef = useRef<HTMLIFrameElement | null>(null);

  useEffect(() => {
    let alive = true;
    fetch('/api/music/presets')
      .then(r => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((body: { items: MusicPreset[] }) => {
        if (alive && Array.isArray(body.items) && body.items.length > 0) {
          setPresets(body.items);
          setSource('server');
        }
      })
      .catch(() => undefined);
    return () => {
      alive = false;
    };
  }, []);

  const current = q.tracks[q.index] ?? null;
  const src = useMemo(() => (current && playing ? embedUrl(current, true, q.loop && q.tracks.length === 1) : null), [current, playing, q.loop, q.tracks.length]);

  const next = (delta = 1) => {
    if (q.tracks.length === 0) return;
    const last = q.index === q.tracks.length - 1;
    if (delta > 0 && last && !q.loop && !q.shuffle) {
      stopAll();
      return;
    }
    let i: number;
    if (q.shuffle && q.tracks.length > 1) {
      do i = Math.floor(Math.random() * q.tracks.length);
      while (i === q.index);
    } else i = (q.index + delta + q.tracks.length) % q.tracks.length;
    musicQueueStore.set(prev => ({ ...prev, index: i }));
  };

  // Khi video kết thúc (trạng thái 0) thì sang bài kế tiếp.
  useEffect(() => {
    const onMsg = (e: MessageEvent) => {
      if (typeof e.origin !== 'string' || !e.origin.includes('youtube')) return;
      let d: unknown = e.data;
      if (typeof d === 'string') {
        try {
          d = JSON.parse(d);
        } catch {
          return;
        }
      }
      const o = d as { event?: string; info?: unknown };
      if (o?.event === 'onStateChange' && o.info === 0) next(1);
    };
    window.addEventListener('message', onMsg);
    return () => window.removeEventListener('message', onMsg);
  });

  useEffect(() => {
    setVolume(q.volume / 100);
    ytCommand(frameRef.current, 'setVolume', [q.volume]);
  }, [q.volume, src]);

  const add = () => {
    const t = makeTrack(draft, label);
    if (!t) {
      setErr('Không nhận ra link. Dán link video hoặc danh sách YouTube.');
      return;
    }
    if (q.tracks.length >= 100) {
      setErr('Đã đủ 100 bài. Xoá bớt để thêm.');
      return;
    }
    musicQueueStore.set(prev => ({ ...prev, tracks: [...prev.tracks, t] }));
    setDraft('');
    setLabel('');
    setErr(null);
  };
  const remove = (i: number) =>
    musicQueueStore.set(prev => {
      const tracks = prev.tracks.filter((_, j) => j !== i);
      const index = Math.min(prev.index, Math.max(0, tracks.length - 1));
      return { ...prev, tracks, index: i < prev.index ? prev.index - 1 : index };
    });

  const playQueue = (i: number) => {
    musicQueueStore.set(prev => ({ ...prev, index: i }));
    stopMusic();
    synthStore.set({ kind: null, playing: false });
    setPlaying(true);
  };
  const playPreset = (p: MusicPreset) => {
    setPlaying(false);
    const ok = playKind(p.kind);
    synthStore.set({ kind: p.kind, playing: ok });
  };
  const stopAll = () => {
    stopMusic();
    synthStore.set({ kind: null, playing: false });
    setPlaying(false);
  };

  const parsedOk = draft.trim() === '' || parseYouTube(draft) !== null;
  const synthOn = synth.playing;

  return (
    <section className="page">
      <nav className="crumbs">
        <a href={href.hub()}>Vật lí</a> <span>/</span> <span>Nhạc học</span>
      </nav>
      <header className="page-head">
        <h1>Nhạc học</h1>
        <p className="muted">
          Dán link YouTube của bạn để tạo hàng đợi, hoặc chọn âm thanh tổng hợp có sẵn. Chỉ phát một nguồn tại một thời điểm.
        </p>
      </header>

      <section className="sec">
        <h2>Hàng đợi của bạn</h2>
        <form
          className="add-track"
          onSubmit={e => {
            e.preventDefault();
            add();
          }}
        >
          <input
            value={draft}
            onChange={e => setDraft(e.target.value)}
            placeholder="Dán link video hoặc danh sách YouTube"
            aria-label="Link YouTube"
            spellCheck={false}
          />
          <input
            value={label}
            onChange={e => setLabel(e.target.value)}
            placeholder="Tên (không bắt buộc)"
            aria-label="Tên bài"
            maxLength={80}
          />
          <button type="submit" className="btn primary" disabled={draft.trim() === ''}>
            Thêm
          </button>
        </form>
        {!parsedOk && <p className="warn-msg small">Link chưa đúng định dạng YouTube.</p>}
        {err && <p className="warn-msg small" role="alert">{err}</p>}

        {q.tracks.length === 0 ? (
          <p className="muted">Chưa có bài nào. Thêm link để bắt đầu.</p>
        ) : (
          <ol className="queue">
            {q.tracks.map((t, i) => (
              <li key={`${t.id ?? t.list}-${i}`} className={i === q.index ? 'cur' : ''}>
                <button type="button" className="btn ghost" onClick={() => playQueue(i)} aria-label={`Phát ${t.label}`}>
                  {i === q.index && playing ? 'II' : '▶'}
                </button>
                <span className="qt">{t.label}</span>
                <button type="button" className="btn ghost small" onClick={() => remove(i)} aria-label={`Xoá ${t.label}`}>
                  Xoá
                </button>
              </li>
            ))}
          </ol>
        )}

        <div className="chips">
          <button type="button" className="chip" onClick={() => next(-1)} disabled={q.tracks.length < 2}>
            ◀ Trước
          </button>
          <button type="button" className="chip" onClick={() => next(1)} disabled={q.tracks.length < 2}>
            Sau ▶
          </button>
          <label className="check-inline">
            <input type="checkbox" checked={q.loop} onChange={e => musicQueueStore.set(p => ({ ...p, loop: e.target.checked }))} />
            Lặp lại danh sách
          </label>
          <label className="check-inline">
            <input type="checkbox" checked={q.shuffle} onChange={e => musicQueueStore.set(p => ({ ...p, shuffle: e.target.checked }))} />
            Trộn bài
          </label>
          {playing && (
            <button type="button" className="btn" onClick={stopAll}>
              Dừng
            </button>
          )}
        </div>

        {src && (
          <div className="yt-stage">
            <iframe
              ref={frameRef}
              src={src}
              title="Trình phát nhạc"
              allow="autoplay; encrypted-media; picture-in-picture"
              referrerPolicy="strict-origin-when-cross-origin"
              loading="lazy"
            />
          </div>
        )}
        <p className="small muted">Mở đường nối nhúng qua youtube-nocookie, không đặt cookie theo dõi. Đóng trang thì nhạc dừng.</p>
      </section>

      <section className="sec">
        <h2>Âm nền có sẵn</h2>
        <ul className="music-list">
          {presets.map(p => {
            const on = synthOn && synth.kind === p.kind;
            return (
              <li key={p.id} className={on ? 'track on' : 'track'}>
                <div>
                  <span className="name">{p.name}</span>
                  <span className="need">{p.note}</span>
                </div>
                {on ? (
                  <button type="button" className="btn" onClick={stopAll}>
                    Dừng
                  </button>
                ) : (
                  <button type="button" className="btn primary" onClick={() => playPreset(p)}>
                    Phát
                  </button>
                )}
              </li>
            );
          })}
        </ul>
        <p className="small muted">Danh mục: {source === 'server' ? 'từ máy chủ' : 'đóng gói sẵn'}. Âm được tạo ngay trong trình duyệt.</p>
      </section>

      <section className="sec">
        <h2>Âm lượng</h2>
        <input
          type="range"
          min={0}
          max={100}
          value={q.volume}
          onChange={e => musicQueueStore.set(p => ({ ...p, volume: Number(e.target.value) }))}
          aria-label="Âm lượng"
          className="range"
        />
      </section>
    </section>
  );
}
