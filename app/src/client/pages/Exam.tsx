import { useEffect, useMemo, useState } from 'react';
import { physics } from '../../data';
import { href } from '../router';
import { examStore, useExam } from '../lib/stores';
import { buildPlan, type ExamChoice } from '../lib/exam';
import { format } from '../lib/pomodoro';
import { useDone } from '../progress';

const toggle = <T,>(list: T[], v: T): T[] => (list.includes(v) ? list.filter(x => x !== v) : [...list, v]);
const watch = (id: string) => `https://www.youtube.com/watch?v=${encodeURIComponent(id)}`;

export function Exam() {
  const { choice, minutes } = useExam();
  const done = useDone();
  const plan = useMemo(() => buildPlan(physics, choice), [choice]);
  const kinds = Object.entries(physics.paperKinds);

  const setChoice = (c: ExamChoice) => examStore.set(prev => ({ ...prev, choice: c }));
  const [left, setLeft] = useState<number | null>(null);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setLeft(s => {
        if (s === null || s <= 1) {
          setRunning(false);
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [running]);

  const sessionsDone = plan.days.reduce((a, d) => a + d.sessions.filter(s => done[`${d.n}.${s.n}`]).length, 0);

  return (
    <section className="page">
      <nav className="crumbs">
        <a href={href.hub()}>Vật lí</a> <span>/</span> <span>Chọn mục ôn</span>
      </nav>
      <header className="page-head">
        <h1>Chọn mục ôn và thi thử</h1>
        <p className="muted">
          Chọn chương, loại đề và phạm vi bài giảng. Trang sẽ gom đúng ngày học, bài giảng và đề cho lựa chọn đó.
        </p>
      </header>

      <section className="sec">
        <h2>Chương</h2>
        <div className="chips">
          {physics.topics.map(t => (
            <button
              key={t.id}
              type="button"
              className={choice.topics.includes(t.id) ? 'chip on' : 'chip'}
              aria-pressed={choice.topics.includes(t.id)}
              onClick={() => setChoice({ ...choice, topics: toggle(choice.topics, t.id) })}
            >
              {t.n}. {t.name}
            </button>
          ))}
        </div>
        <p className="small muted">Không chọn chương nào nghĩa là lấy tất cả.</p>
      </section>

      <section className="sec">
        <h2>Loại đề</h2>
        <div className="chips">
          {kinds.map(([k, label]) => (
            <button
              key={k}
              type="button"
              className={choice.kinds.includes(k) ? 'chip on' : 'chip'}
              aria-pressed={choice.kinds.includes(k)}
              onClick={() => setChoice({ ...choice, kinds: toggle(choice.kinds, k) })}
            >
              {label}
            </button>
          ))}
        </div>
      </section>

      <section className="sec">
        <h2>Phạm vi và thời gian</h2>
        <div className="filters">
          <label className="check-inline">
            <input
              type="checkbox"
              checked={choice.pickOnly}
              onChange={e => setChoice({ ...choice, pickOnly: e.target.checked })}
            />
            Chỉ bài giảng chọn lọc
          </label>
          <label className="check-inline">
            Thời gian làm bài (phút)
            <input
              type="number"
              min={10}
              max={240}
              value={minutes}
              onChange={e => examStore.set(prev => ({ ...prev, minutes: Math.min(240, Math.max(10, Number(e.target.value) || 90)) }))}
              className="num"
            />
          </label>
          <button type="button" className="chip" onClick={() => examStore.set({ choice: { topics: [], kinds: [], pickOnly: false }, minutes })}>
            Xoá lựa chọn
          </button>
        </div>
      </section>

      <section className="sec">
        <h2>Kế hoạch cho lựa chọn này</h2>
        <p>
          <b>{plan.days.length}</b> ngày học · <b>{plan.sessionCount}</b> ca ({sessionsDone} đã xong) ·{' '}
          <b>{plan.lectures.length}</b> bài giảng · <b>{plan.papers.length}</b> đề
        </p>
        {plan.days.length === 0 && plan.papers.length === 0 && <p className="muted">Không có nội dung khớp. Thử bỏ bớt lựa chọn.</p>}

        <h3 className="sub">Ngày học</h3>
        <ul className="plain">
          {plan.days.map(d => (
            <li key={d.n}>
              <a href={href.day(d.n)}>
                Ngày {d.n} · {d.title}
              </a>
            </li>
          ))}
        </ul>

        <h3 className="sub">Đề</h3>
        <ul className="papers">
          {plan.papers.slice(0, 40).map((p, i) => (
            <li key={`${p.reg}-${p.y}-${i}`}>
              <div>
                <span className="paper-t">
                  {p.reg} · {p.y}
                </span>
                <span className="small muted">{physics.paperKinds[p.kind] ?? p.kind} · {p.note}</span>
              </div>
              {p.vid && (
                <a className="small" href={watch(p.vid)} target="_blank" rel="noopener noreferrer">
                  Lời giải ↗
                </a>
              )}
            </li>
          ))}
        </ul>
        {plan.papers.length > 40 && <p className="small muted">Hiển thị 40 / {plan.papers.length} đề. Thu hẹp lựa chọn để xem hết.</p>}

        <h3 className="sub">Bài giảng ({plan.lectures.length})</h3>
        <ul className="lectures">
          {plan.lectures.slice(0, 40).map(l => (
            <li key={l.id}>
              <a href={watch(l.id)} target="_blank" rel="noopener noreferrer">
                {l.pick ? <span className="star">★ </span> : null}
                {l.t}
              </a>
              <span className="small muted">{l.d}</span>
            </li>
          ))}
        </ul>
        {plan.lectures.length > 40 && <p className="small muted">Hiển thị 40 / {plan.lectures.length} bài.</p>}
      </section>

      <section className="sec">
        <h2>Đồng hồ làm bài</h2>
        <div className="timer">
          <span className="big-time">{format(left ?? minutes * 60)}</span>
          <div className="chips">
            {!running ? (
              <button
                type="button"
                className="btn primary"
                onClick={() => {
                  setLeft(prev => (prev === null || prev === 0 ? minutes * 60 : prev));
                  setRunning(true);
                }}
              >
                {left === null || left === 0 ? 'Bắt đầu' : 'Tiếp tục'}
              </button>
            ) : (
              <button type="button" className="btn" onClick={() => setRunning(false)}>
                Tạm dừng
              </button>
            )}
            <button type="button" className="btn ghost" onClick={() => { setRunning(false); setLeft(null); }}>
              Đặt lại
            </button>
          </div>
        </div>
        {left === 0 && <p className="ok-msg">Hết giờ làm bài.</p>}
        <p className="small muted">Đồng hồ chỉ chạy khi trang này đang mở.</p>
      </section>
    </section>
  );
}
