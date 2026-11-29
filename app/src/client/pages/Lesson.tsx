import { findSession, allSessions, sessionKey } from '../../data';
import { href } from '../router';
import { setDone, type DoneMap } from '../progress';

const watch = (id: string) => `https://www.youtube.com/watch?v=${encodeURIComponent(id)}`;

export function Lesson({ day, session, done }: { day: number; session: number; done: DoneMap }) {
  const found = findSession(day, session);
  if (!found) return <p className="page">Không có ca học này.</p>;
  const { day: d, session: s } = found;
  const key = sessionKey(d.n, s.n);
  const isDone = !!done[key];
  const idx = allSessions.findIndex(x => x.key === key);
  const prev = idx > 0 ? allSessions[idx - 1] : null;
  const next = idx < allSessions.length - 1 ? allSessions[idx + 1] : null;

  return (
    <article className="page lesson">
      <nav className="crumbs">
        <a href={href.hub()}>Vật lí</a> <span>/</span> <a href={href.day(d.n)}>Ngày {d.n}</a>
      </nav>
      <header className="page-head">
        <p className="muted small">
          {s.label} · {s.time}
        </p>
        <h1>{s.title}</h1>
      </header>

      <section className="sec">
        <h2>Mục tiêu</h2>
        <p>{s.obj}</p>
      </section>

      <section className="sec">
        <h2>Công thức trọng tâm</h2>
        {/* Nội dung tĩnh của app (không đến từ người dùng), có chỉ số trên/dưới. */}
        <p className="formula" dangerouslySetInnerHTML={{ __html: s.f }} />
      </section>

      {s.v.length > 0 && (
        <section className="sec">
          <h2>Video</h2>
          <ul className="videos">
            {s.v.map((id, i) => (
              <li key={id}>
                <a href={watch(id)} target="_blank" rel="noopener noreferrer">
                  Video {i + 1} ↗
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}

      <div className="toolbar">
        <button
          type="button"
          className={isDone ? 'btn primary' : 'btn'}
          onClick={() => setDone(key, !isDone)}
          aria-pressed={isDone}
        >
          {isDone ? 'Đã xong ✓' : 'Đánh dấu đã xong'}
        </button>
      </div>

      <nav className="pager">
        {prev ? (
          <a href={href.lesson(prev.day, prev.session)}>
            <span className="small muted">← Ca trước</span>
            <span>{prev.title}</span>
          </a>
        ) : (
          <span />
        )}
        {next && (
          <a className="r" href={href.lesson(next.day, next.session)}>
            <span className="small muted">Ca tiếp →</span>
            <span>{next.title}</span>
          </a>
        )}
      </nav>
    </article>
  );
}
