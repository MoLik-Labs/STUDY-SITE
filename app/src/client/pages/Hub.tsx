import { physics, allSessions, TOTAL_SESSIONS, sessionKey } from '../../data';
import { href } from '../router';
import type { DoneMap } from '../progress';

export function Hub({ done }: { done: DoneMap }) {
  const doneCount = allSessions.filter(s => done[s.key]).length;
  const pct = TOTAL_SESSIONS ? Math.round((doneCount / TOTAL_SESSIONS) * 100) : 0;
  const next = allSessions.find(s => !done[s.key]);

  return (
    <section className="page hub">
      <header className="page-head">
        <h1>Vật lí</h1>
        <p className="muted">
          Đã học {doneCount} / {TOTAL_SESSIONS} ca · {pct}%
        </p>
        <div className="bar" aria-hidden="true">
          <i style={{ width: `${pct}%` }} />
        </div>
      </header>

      {next ? (
        <a className="next" href={href.lesson(next.day, next.session)}>
          <span className="label">Ca tiếp theo · ngày {String(next.day).padStart(2, '0')}</span>
          <span className="next-title">{next.title}</span>
        </a>
      ) : (
        <p className="next next-done">Đã đánh dấu xong cả lộ trình.</p>
      )}

      <section className="sec">
        <h2>Giai đoạn</h2>
        <ol className="phases">
          {(['I', 'II', 'III', 'IV'] as const).map(ph => {
            const days = physics.days.filter(d => d.phase === ph);
            const all = days.reduce((a, d) => a + d.sessions.length, 0);
            const got = days.reduce(
              (a, d) => a + d.sessions.filter(s => done[sessionKey(d.n, s.n)]).length,
              0,
            );
            const p = all ? Math.round((got / all) * 100) : 0;
            return (
              <li key={ph} className="phase">
                <span className="phase-k">Giai đoạn {ph}</span>
                <span className="phase-d">{physics.phases[ph].s}</span>
                <span className="phase-n">
                  {got}/{all}
                </span>
                <span className="bar thin">
                  <i style={{ width: `${p}%` }} />
                </span>
              </li>
            );
          })}
        </ol>
      </section>

      <section className="sec">
        <h2>Lộ trình 13 ngày</h2>
        <ol className="days">
          {physics.days.map(d => {
            const got = d.sessions.filter(s => done[sessionKey(d.n, s.n)]).length;
            return (
              <li key={d.n}>
                <a href={href.day(d.n)}>
                  <span className="day-n">{String(d.n).padStart(2, '0')}</span>
                  <span className="day-t">{d.title}</span>
                  <span className="day-c">
                    {got}/{d.sessions.length}
                  </span>
                </a>
              </li>
            );
          })}
        </ol>
      </section>

      <section className="sec">
        <h2>Tra cứu và luyện</h2>
        <ul className="tools">
          <li>
            <a href={href.notes()}>
              <span className="name">Sổ tay công thức</span>
              <span className="need">{physics.notes.length} nhóm kiến thức, tra nhanh</span>
            </a>
          </li>
          <li>
            <a href={href.library()}>
              <span className="name">Thư viện bài giảng</span>
              <span className="need">{physics.lectures.length} bài, xếp theo chủ đề</span>
            </a>
          </li>
          <li>
            <a href={href.papers()}>
              <span className="name">Ngân hàng đề</span>
              <span className="need">{physics.papers.length} đề, lọc theo loại</span>
            </a>
          </li>
        </ul>
      </section>
    </section>
  );
}
