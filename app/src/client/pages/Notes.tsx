import { physics } from '../../data';
import { href } from '../router';

export function Notes() {
  return (
    <section className="page">
      <nav className="crumbs">
        <a href={href.hub()}>Vật lí</a> <span>/</span> <span>Sổ tay công thức</span>
      </nav>
      <header className="page-head">
        <h1>Sổ tay công thức</h1>
        <p className="muted">Tra nhanh theo chương. Công thức dùng chỉ số trên và dưới như trong sách.</p>
      </header>
      {physics.notes.map(n => (
        <section className="sec" key={n.n}>
          <h2>
            {n.n}. {n.name} <span className="small muted">· {n.grade}</span>
          </h2>
          <table className="notes">
            <tbody>
              {n.rows.map(([k, v], i) => (
                <tr key={i}>
                  <th scope="row">{k}</th>
                  <td dangerouslySetInnerHTML={{ __html: v }} />
                </tr>
              ))}
            </tbody>
          </table>
          {n.foot && <p className="small muted">{n.foot}</p>}
        </section>
      ))}
    </section>
  );
}
