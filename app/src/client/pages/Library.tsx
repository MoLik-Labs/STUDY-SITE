import { useMemo, useState } from 'react';
import { physics } from '../../data';
import { href } from '../router';

const watch = (id: string) => `https://www.youtube.com/watch?v=${encodeURIComponent(id)}`;

export function Library() {
  const [q, setQ] = useState('');
  const [onlyPick, setOnlyPick] = useState(false);

  const groups = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return physics.topics
      .map(t => ({
        topic: t,
        items: physics.lectures.filter(
          l =>
            l.topic === t.id &&
            (!onlyPick || l.pick) &&
            (!needle || l.t.toLowerCase().includes(needle)),
        ),
      }))
      .filter(g => g.items.length > 0);
  }, [q, onlyPick]);

  const shown = groups.reduce((a, g) => a + g.items.length, 0);

  return (
    <section className="page">
      <nav className="crumbs">
        <a href={href.hub()}>Vật lí</a> <span>/</span> <span>Thư viện</span>
      </nav>
      <header className="page-head">
        <h1>Thư viện bài giảng</h1>
        <p className="muted">
          {physics.lectures.length} bài, xếp theo chủ đề. Bài có dấu ★ là bài được chọn lọc.
        </p>
      </header>
      <div className="filters">
        <input
          type="search"
          value={q}
          onChange={e => setQ(e.target.value)}
          placeholder="Tìm theo tên bài"
          aria-label="Tìm bài giảng"
        />
        <label className="check-inline">
          <input type="checkbox" checked={onlyPick} onChange={e => setOnlyPick(e.target.checked)} />
          Chỉ bài chọn lọc
        </label>
        <span className="muted small">{shown} bài</span>
      </div>
      {groups.map(g => (
        <section className="sec" key={g.topic.id}>
          <h2>
            {g.topic.n}. {g.topic.name}
          </h2>
          <ul className="lectures">
            {g.items.map(l => (
              <li key={l.id}>
                <a href={watch(l.id)} target="_blank" rel="noopener noreferrer">
                  {l.pick ? <span className="star" aria-label="chọn lọc">★ </span> : null}
                  {l.t}
                </a>
                <span className="small muted">
                  {physics.who[l.who] ?? l.who} · {l.d}
                </span>
              </li>
            ))}
          </ul>
        </section>
      ))}
      {groups.length === 0 && <p className="muted">Không có bài nào khớp.</p>}
    </section>
  );
}
