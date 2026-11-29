import { useEffect, useMemo, useState } from 'react';
import { allSessions, findSession, physics } from '../../data';
import { href } from '../router';
import { useDone } from '../progress';
import { reviewStore, useReview } from '../lib/stores';
import { buildQueue, summarize, type Order } from '../lib/review';
import type { Mark } from '../lib/review';

const ORDERS: { id: Order; name: string }[] = [
  { id: 'again', name: 'Cần ôn trước' },
  { id: 'day', name: 'Theo lịch' },
  { id: 'random', name: 'Ngẫu nhiên' },
];

export function Review() {
  const marks = useReview();
  const done = useDone();
  const [order, setOrder] = useState<Order>('again');
  const [phase, setPhase] = useState<'all' | 'I' | 'II' | 'III' | 'IV'>('all');
  const [seed, setSeed] = useState(() => Math.floor(Math.random() * 1e9));
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);

  const keys = useMemo(
    () =>
      allSessions
        .filter(s => phase === 'all' || physics.days.find(d => d.n === s.day)?.phase === phase)
        .map(s => s.key),
    [phase],
  );
  const queue = useMemo(() => buildQueue(keys, marks, order, seed), [keys, marks, order, seed]);
  const stat = summarize(keys, marks);
  const current = queue[index % Math.max(1, queue.length)];
  const ref = current ? findSession(...(current.split('.').map(Number) as [number, number])) : null;

  useEffect(() => setIndex(0), [order, phase, seed]);

  const mark = (m: Mark | null) => {
    if (!current) return;
    reviewStore.set(prev => {
      const next = { ...prev };
      if (m === null) delete next[current];
      else next[current] = m;
      return next;
    });
    setFlipped(false);
    setIndex(i => i + 1);
  };
  const go = (d: number) => {
    setFlipped(false);
    setIndex(i => Math.max(0, i + d));
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).tagName === 'INPUT') return;
      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        setFlipped(f => !f);
      } else if (e.key === 'ArrowRight') go(1);
      else if (e.key === 'ArrowLeft') go(-1);
      else if (e.key === '1') mark('known');
      else if (e.key === '2') mark('again');
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const doneHere = keys.filter(k => done[k]).length;

  return (
    <section className="page">
      <nav className="crumbs">
        <a href={href.hub()}>Vật lí</a> <span>/</span> <span>Ôn cấp tốc</span>
      </nav>
      <header className="page-head">
        <h1>Ôn cấp tốc</h1>
        <p className="muted">
          Mỗi thẻ là công thức trọng tâm của một ca. Lật thẻ để xem đáp án, rồi đánh dấu thuộc hoặc cần ôn.
          Phím: Space lật, ← → chuyển, 1 thuộc, 2 cần ôn.
        </p>
      </header>

      <div className="filters">
        <div className="chips" role="group" aria-label="Thứ tự">
          {ORDERS.map(o => (
            <button key={o.id} type="button" className={order === o.id ? 'chip on' : 'chip'} onClick={() => setOrder(o.id)}>
              {o.name}
            </button>
          ))}
        </div>
        <div className="chips" role="group" aria-label="Giai đoạn">
          {(['all', 'I', 'II', 'III', 'IV'] as const).map(p => (
            <button key={p} type="button" className={phase === p ? 'chip on' : 'chip'} onClick={() => setPhase(p)}>
              {p === 'all' ? 'Tất cả' : `Giai đoạn ${p}`}
            </button>
          ))}
        </div>
        {order === 'random' && (
          <button type="button" className="chip" onClick={() => setSeed(Math.floor(Math.random() * 1e9))}>
            Xáo lại
          </button>
        )}
      </div>

      <p className="muted small">
        {stat.total} thẻ · thuộc {stat.known} · cần ôn {stat.again} · chưa xem {stat.fresh} · đã học {doneHere}
      </p>

      {ref ? (
        <article className="card-review" aria-live="polite">
          <p className="small muted">
            Ngày {ref.day.n} · ca {ref.session.n} · {index % queue.length + 1}/{queue.length}
          </p>
          <h2 className="card-title">{ref.session.title}</h2>
          <p className="muted">{ref.session.obj}</p>
          {flipped ? (
            <p className="formula" dangerouslySetInnerHTML={{ __html: ref.session.f }} />
          ) : (
            <button type="button" className="btn wide" onClick={() => setFlipped(true)}>
              Lật thẻ để xem công thức
            </button>
          )}
          {flipped && (
            <div className="toolbar row">
              <button type="button" className="btn ok" onClick={() => mark('known')}>
                Thuộc ✓
              </button>
              <button type="button" className="btn warn" onClick={() => mark('again')}>
                Cần ôn ↺
              </button>
              <button type="button" className="btn ghost" onClick={() => mark(null)}>
                Bỏ đánh dấu
              </button>
            </div>
          )}
          <div className="pager-row">
            <button type="button" className="btn ghost" onClick={() => go(-1)} disabled={index === 0}>
              ← Trước
            </button>
            <a className="small" href={href.lesson(ref.day.n, ref.session.n)}>
              Mở bài học
            </a>
            <button type="button" className="btn ghost" onClick={() => go(1)}>
              Sau →
            </button>
          </div>
        </article>
      ) : (
        <p className="muted">Không còn thẻ nào trong nhóm này.</p>
      )}
    </section>
  );
}
