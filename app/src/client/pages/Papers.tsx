import { useMemo, useState } from 'react';
import { physics } from '../../data';
import { href } from '../router';

/** Mã tệp Google Drive chỉ gồm chữ, số, gạch dưới và gạch ngang; mã khác bị bỏ. */
const driveUrl = (id: string | undefined) =>
  id && /^[A-Za-z0-9_-]+$/.test(id) ? `https://drive.google.com/file/d/${id}/view` : null;
const watch = (id: string) => `https://www.youtube.com/watch?v=${encodeURIComponent(id)}`;

export function Papers() {
  const [kind, setKind] = useState<string>('all');
  const kinds = Object.entries(physics.paperKinds);
  const list = useMemo(
    () =>
      physics.papers
        .filter(p => kind === 'all' || p.kind === kind)
        .sort((a, b) => b.y - a.y || a.reg.localeCompare(b.reg, 'vi')),
    [kind],
  );

  return (
    <section className="page">
      <nav className="crumbs">
        <a href={href.hub()}>Vật lí</a> <span>/</span> <span>Ngân hàng đề</span>
      </nav>
      <header className="page-head">
        <h1>Ngân hàng đề</h1>
        <p className="muted">{physics.papers.length} đề, từ nguồn công khai. Mỗi đề ghi rõ nguồn.</p>
      </header>
      <div className="filters" role="group" aria-label="Lọc theo loại đề">
        <button type="button" className={kind === 'all' ? 'chip on' : 'chip'} onClick={() => setKind('all')}>
          Tất cả
        </button>
        {kinds.map(([k, label]) => (
          <button
            type="button"
            key={k}
            className={kind === k ? 'chip on' : 'chip'}
            onClick={() => setKind(k)}
          >
            {label}
          </button>
        ))}
      </div>
      <ul className="papers">
        {list.map((p, i) => {
          const drive = driveUrl(p.drive);
          return (
            <li key={`${p.reg}-${p.y}-${i}`}>
              <div>
                <span className="paper-t">
                  {p.star ? <span className="star" aria-label="nổi bật">★ </span> : null}
                  {p.reg} · {p.y}
                </span>
                <span className="small muted">
                  {physics.paperKinds[p.kind] ?? p.kind} · {p.note}
                </span>
                <span className="small muted">{p.src}</span>
              </div>
              <div className="paper-links">
                {p.vid && (
                  <a href={watch(p.vid)} target="_blank" rel="noopener noreferrer">
                    Xem lời giải ↗
                  </a>
                )}
                {drive && (
                  <a href={drive} target="_blank" rel="noopener noreferrer">
                    Tải đề ↗
                  </a>
                )}
              </div>
            </li>
          );
        })}
      </ul>
      {list.length === 0 && <p className="muted">Chưa có đề nào trong loại này.</p>}
    </section>
  );
}
