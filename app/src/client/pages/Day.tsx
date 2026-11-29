import { physics, sessionKey } from '../../data';
import { href } from '../router';
import { setDone, type DoneMap } from '../progress';

export function Day({ day, done }: { day: number; done: DoneMap }) {
  const d = physics.days.find(x => x.n === day);
  if (!d) return <p className="page">Không có ngày này.</p>;
  const got = d.sessions.filter(s => done[sessionKey(d.n, s.n)]).length;
  return (
    <section className="page">
      <nav className="crumbs">
        <a href={href.hub()}>Vật lí</a> <span>/</span> <span>Ngày {d.n}</span>
      </nav>
      <header className="page-head">
        <h1>{d.title}</h1>
        <p className="muted">{d.desc}</p>
        <p className="muted small">
          {d.theme} · {got}/{d.sessions.length} ca xong
        </p>
      </header>
      <ol className="sessions">
        {d.sessions.map(s => {
          const key = sessionKey(d.n, s.n);
          const isDone = !!done[key];
          return (
            <li key={s.n} className={isDone ? 'session done' : 'session'}>
              <label className="check">
                <input
                  type="checkbox"
                  checked={isDone}
                  onChange={e => setDone(key, e.target.checked)}
                  aria-label={`Đánh dấu xong: ${s.title}`}
                />
              </label>
              <a href={href.lesson(d.n, s.n)} className="session-body">
                <span className="small muted">
                  {s.label} · {s.time}
                </span>
                <span className="session-title">{s.title}</span>
              </a>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
