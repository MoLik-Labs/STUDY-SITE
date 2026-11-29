import { useEffect, useState } from 'react';
import { href } from '../router';
import { format, phaseMinutes, remainingSec, totalSec, type Phase } from '../lib/pomodoro';
import {
  pomoPreset,
  pomoReset,
  pomoSetConfig,
  pomoSkip,
  pomoToggle,
  usePomo,
} from '../lib/stores';
import { Hourglass } from '../components/Hourglass';
import type { Tint } from '../lib/pixel';

const TINTS: { id: Tint; name: string }[] = [
  { id: 'accent', name: 'Nhấn' },
  { id: 'green', name: 'Lục' },
  { id: 'ink', name: 'Mực' },
];

export function Pomodoro() {
  const { cfg, state, today } = usePomo();
  const [now, setNow] = useState(() => Date.now());
  const running = state.endAt !== null;

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => setNow(Date.now()), 250);
    return () => window.clearInterval(id);
  }, [running]);

  const left = remainingSec(state, running ? now : 0);
  const total = totalSec(cfg, state.phase as Phase);
  const frac = total ? left / total : 1;
  const rest = state.phase === 'rest';
  const [draft, setDraft] = useState(cfg.presets);
  useEffect(() => setDraft(cfg.presets), [cfg.presets]);

  const setPair = (i: number, k: 0 | 1, v: string) => {
    const n = Math.round(Number(v));
    if (!Number.isFinite(n)) return;
    setDraft(d => d.map((p, j) => (j === i ? (k === 0 ? [n, p[1]] : [p[0], n]) : p)) as typeof d);
  };
  const savePresets = () => pomoSetConfig({ presets: draft.map(p => [clampI(p[0], 1, 120), clampI(p[1], 1, 60)]) as typeof draft });

  return (
    <section className="page pomo-page">
      <nav className="crumbs">
        <a href={href.hub()}>Vật lí</a> <span>/</span> <span>Pomodoro</span>
      </nav>
      <header className="page-head">
        <h1>Pomodoro</h1>
        <p className="muted">Đồng hồ cát pixel. Tập trung xong thì nghỉ, nghỉ xong vào phiên mới. Đóng trang vẫn đúng giờ.</p>
      </header>

      <div className="pomo-card">
        <Hourglass frac={frac} running={running} rest={rest} tint={cfg.tint} flipKey={state.rounds * 2 + (rest ? 1 : 0)} size={130} />
        <div className="pomo-time" role="timer" aria-label={`${rest ? 'Nghỉ' : 'Tập trung'}, còn ${format(left)}`}>
          {format(left)}
        </div>
        <p className="pomo-phase">
          {rest ? 'Đang nghỉ' : 'Đang tập trung'} · {phaseMinutes(cfg, state.phase as Phase)} phút
        </p>
        <div className="chips center">
          <button type="button" className="btn primary big" onClick={pomoToggle}>
            {running ? 'Tạm dừng' : state.left < total && !running ? 'Tiếp tục' : 'Bắt đầu'}
          </button>
          <button type="button" className="btn ghost" onClick={pomoSkip} title="Sang chặng khác">
            Bỏ qua chặng
          </button>
          <button type="button" className="btn ghost" onClick={pomoReset}>
            Đặt lại
          </button>
        </div>
        <div className="dots" aria-label={`Đã xong ${state.rounds} phiên`}>
          {Array.from({ length: Math.min(8, state.rounds % 8) }).map((_, i) => (
            <i key={i} />
          ))}
          <span className="small muted">{state.rounds} phiên · hôm nay {today.focus}</span>
        </div>
      </div>

      <section className="sec">
        <h2>Chọn cặp thời gian</h2>
        <div className="chips">
          {cfg.presets.map((p, i) => (
            <button
              key={i}
              type="button"
              className={cfg.m === i ? 'chip on' : 'chip'}
              aria-pressed={cfg.m === i}
              onClick={() => pomoPreset(i)}
            >
              {p[0]} / {p[1]} phút
            </button>
          ))}
        </div>
        <form
          className="cfg"
          onSubmit={e => {
            e.preventDefault();
            savePresets();
          }}
        >
          {draft.map((p, i) => (
            <fieldset key={i} className="pair">
              <legend>Cặp {i + 1}</legend>
              <label>
                Tập trung
                <input type="number" min={1} max={120} value={p[0]} onChange={e => setPair(i, 0, e.target.value)} />
              </label>
              <label>
                Nghỉ
                <input type="number" min={1} max={60} value={p[1]} onChange={e => setPair(i, 1, e.target.value)} />
              </label>
            </fieldset>
          ))}
          <button type="submit" className="btn">
            Lưu cặp thời gian
          </button>
        </form>
      </section>

      <section className="sec">
        <h2>Tuỳ chọn</h2>
        <div className="chips">
          <span className="small muted">Màu cát:</span>
          {TINTS.map(t => (
            <button
              key={t.id}
              type="button"
              className={cfg.tint === t.id ? 'chip on' : 'chip'}
              aria-pressed={cfg.tint === t.id}
              onClick={() => pomoSetConfig({ tint: t.id })}
            >
              {t.name}
            </button>
          ))}
        </div>
        <label className="check-inline sp">
          <input type="checkbox" checked={cfg.sound} onChange={e => pomoSetConfig({ sound: e.target.checked })} />
          Có tiếng chuông khi hết giờ
        </label>
        {typeof Notification !== 'undefined' && Notification.permission === 'default' && (
          <p>
            <button type="button" className="chip" onClick={() => void Notification.requestPermission()}>
              Bật thông báo khi hết giờ
            </button>
          </p>
        )}
        <p className="small muted">Đổi cặp thời gian sẽ đặt lại chặng hiện tại.</p>
      </section>
    </section>
  );
}

function clampI(v: number, lo: number, hi: number): number {
  return Math.min(hi, Math.max(lo, Math.round(v) || lo));
}
