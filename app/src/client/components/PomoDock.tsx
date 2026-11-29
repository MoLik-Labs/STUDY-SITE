import { href } from '../router';
import { format, remainingSec, totalSec, type Phase } from '../lib/pomodoro';
import { pomoToggle, usePomo } from '../lib/stores';
import { Hourglass } from './Hourglass';
import { useEffect, useState } from 'react';

/** Đồng hồ thu gọn ở góc dưới, hiện trên mọi trang. Bấm để mở trang Pomodoro. */
export function PomoDock() {
  const { cfg, state } = usePomo();
  const [now, setNow] = useState(() => Date.now());
  const running = state.endAt !== null;
  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => setNow(Date.now()), 500);
    return () => window.clearInterval(id);
  }, [running]);
  const left = remainingSec(state, running ? now : 0);
  const total = totalSec(cfg, state.phase as Phase);

  return (
    <div className="pomo-dock" role="region" aria-label="Pomodoro">
      <Hourglass frac={total ? left / total : 1} running={running} rest={state.phase === 'rest'} tint={cfg.tint} flipKey={state.rounds * 2 + (state.phase === 'rest' ? 1 : 0)} size={34} />
      <a href={href.pomodoro()} className="pomo-dock-t" aria-label={`Mở Pomodoro, còn ${format(left)}`}>
        {format(left)}
      </a>
      <button type="button" className="pomo-dock-b" onClick={pomoToggle} aria-label={running ? 'Tạm dừng' : 'Bắt đầu'}>
        {running ? 'II' : '▶'}
      </button>
    </div>
  );
}
