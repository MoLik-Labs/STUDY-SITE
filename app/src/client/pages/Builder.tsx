import { href } from '../router';
import { buildStore, calcStore, useBuild } from '../lib/stores';
import {
  addChild,
  bGroup,
  bR,
  buildSolve,
  defaultBuild,
  moveSibling,
  removeNode,
  sampleBuilds,
  setValue,
  type BNode,
  type BuildModel,
} from '../lib/builder/model';
import { buildSvg } from '../lib/builder/svg';
import { f2, f3 } from '../lib/solver/format';

interface Row {
  n: BNode;
  id: string;
  depth: number;
  index: number;
  count: number;
  hasParent: boolean;
}

/** Duyệt cây theo thứ tự hiển thị; kèm vị trí trong nhóm cha để bật/tắt nút lên/xuống. */
function flatten(root: BNode): Row[] {
  const rows: Row[] = [];
  const walk = (n: BNode, depth: number, index: number, count: number, hasParent: boolean) => {
    rows.push({ n, id: n.id, depth, index, count, hasParent });
    (n.children ?? []).forEach((c, i) => walk(c, depth + 1, i, (n.children ?? []).length, true));
  };
  walk(root, 0, 0, 1, false);
  return rows;
}

const parseNum = (s: string): number => Math.max(0, parseFloat(s.replace(',', '.')) || 0);

export function Builder() {
  const cfg = useBuild();
  const s = buildSolve(cfg);
  const rows = flatten(cfg.root);

  const patch = (fn: (m: BuildModel) => BuildModel) => {
    const cur = buildStore.get();
    buildStore.set(fn(cur));
  };
  const setRoot = (fn: (root: BNode) => BNode) => patch(m => ({ ...m, root: fn(m.root) }));

  const saveBook = () => {
    const sol = buildSolve(cfg);
    calcStore.set(prev => ({
      ...prev,
      book: [
        {
          id: 'build',
          name: `Mạch tự dựng (${sol.rows.length} điện trở)`,
          vals: { U: String(cfg.U), r: String(cfg.r), R: String(sol.Req) },
          out: `R_tđ = ${f2(sol.Req)} Ω · I = ${f3(sol.I)} A · U = ${f2(cfg.U)} V`,
          at: Date.now(),
        },
        ...prev.book,
      ].slice(0, 30),
    }));
  };

  return (
    <section className="page wide">
      <nav className="crumbs">
        <a href={href.hub()}>Vật lí</a> <span>/</span> <a href={href.calc()}>Máy giải</a> <span>/</span> <span>Mạch tự dựng</span>
      </nav>
      <header className="page-head">
        <h1>Mạch tự dựng · thêm bớt R tuỳ ý</h1>
        <p className="muted">
          Dựng mạch bằng cách lồng các nhóm nối tiếp và song song đến bất kỳ độ sâu nào. Máy tính điện trở tương đương, dòng qua từng điện trở và vẽ lại đúng cấu trúc đó. Muốn gõ công thức nhanh hơn, dùng <a href={href.board()}>Bảng mạch</a>.
        </p>
      </header>

      <div className="build-grid">
        <div className="build-left">
          <div className="build-tree" aria-label="Cây mạch">
            {rows.map(r => {
              const isR = r.n.type === 'R';
              const kind = isR ? 'R' : r.n.type === 'series' ? '—' : '∥';
              const label = isR ? 'Điện trở' : r.n.type === 'series' ? 'Nối tiếp' : 'Song song';
              const lim = r.depth >= 5;
              return (
                <div className={`brow${isR ? ' is-r' : ''}`} style={{ paddingLeft: r.depth * 22 }} key={r.id}>
                  <span className="bkind">{kind}</span>
                  <span className="bname">{label}</span>
                  {isR ? (
                    <>
                      <input
                        className="bval"
                        type="number"
                        step="any"
                        min={0}
                        aria-label="Giá trị điện trở (Ω)"
                        value={r.n.v ?? 0}
                        onChange={e => setRoot(root => setValue(root, r.id, parseNum(e.target.value)))}
                      />
                      <span className="bunit">Ω</span>
                    </>
                  ) : (
                    <span className="bcount">{(r.n.children ?? []).length} phần tử</span>
                  )}
                  <span className="bbtns">
                    {!isR && (
                      <>
                        <button title="Thêm điện trở" onClick={() => setRoot(root => addChild(root, r.id, bR(10)))}>
                          +R
                        </button>
                        <button
                          title="Thêm nhóm nối tiếp"
                          disabled={lim}
                          onClick={() => setRoot(root => addChild(root, r.id, bGroup('series', [bR(10), bR(10)])))}
                        >
                          +—
                        </button>
                        <button
                          title="Thêm nhóm song song"
                          disabled={lim}
                          onClick={() => setRoot(root => addChild(root, r.id, bGroup('parallel', [bR(10), bR(10)])))}
                        >
                          +∥
                        </button>
                      </>
                    )}
                    <button title="Lên" disabled={!r.hasParent || r.index <= 0} onClick={() => setRoot(root => moveSibling(root, r.id, -1))}>
                      ↑
                    </button>
                    <button
                      title="Xuống"
                      disabled={!r.hasParent || r.index >= r.count - 1}
                      onClick={() => setRoot(root => moveSibling(root, r.id, 1))}
                    >
                      ↓
                    </button>
                    <button title="Xoá" disabled={!r.hasParent} onClick={() => setRoot(root => removeNode(root, r.id))}>
                      ×
                    </button>
                  </span>
                </div>
              );
            })}
          </div>

          <div className="build-src">
            <label className="cf-row">
              <span className="cf-l">Hiệu điện thế nguồn</span>
              <span className="cf-in">
                <input type="number" step="any" value={cfg.U} onChange={e => patch(m => ({ ...m, U: parseNum(e.target.value) }))} />
                <i>V</i>
              </span>
            </label>
            <label className="cf-row">
              <span className="cf-l">Điện trở trong r</span>
              <span className="cf-in">
                <input type="number" step="any" value={cfg.r} onChange={e => patch(m => ({ ...m, r: parseNum(e.target.value) }))} />
                <i>Ω</i>
              </span>
            </label>
          </div>

          <div className="build-tools">
            <button className="btn ghost sm" onClick={() => buildStore.set(sampleBuilds.bridge)}>
              Mẫu: cầu phân áp
            </button>
            <button className="btn ghost sm" onClick={() => buildStore.set(sampleBuilds.mixed)}>
              Mẫu: 3 nhánh hỗn hợp
            </button>
            <button className="btn ghost sm" onClick={() => buildStore.set(sampleBuilds.balanced)}>
              Mẫu: cầu cân bằng
            </button>
            <button
              className="btn ghost sm"
              onClick={() => buildStore.set({ root: bGroup('series', [bR(10)]), U: cfg.U, r: cfg.r })}
            >
              Xoá về 1 điện trở
            </button>
            <button className="btn ghost sm" onClick={() => buildStore.set(defaultBuild())}>
              Mẫu mặc định
            </button>
          </div>
        </div>

        <div className="build-right">
          <div className="calc-res">
            {[
              { l: 'R tương đương', v: s.Req, u: 'Ω' },
              { l: 'I toàn mạch', v: s.I, u: 'A' },
              { l: 'U hai đầu mạch', v: s.Uext, u: 'V' },
              { l: 'Công suất tiêu thụ', v: s.Pload, u: 'W' },
            ].map(o => (
              <div className="cr" key={o.l}>
                <span className="cr-k">{o.l}</span>
                <span className="cr-v">
                  {f2(o.v)}
                  <i>{o.u}</i>
                </span>
              </div>
            ))}
          </div>
          <div className="calc-fig">
            <div className="kicker">Hình vẽ tự động</div>
            <div dangerouslySetInnerHTML={{ __html: buildSvg(cfg) }} />
          </div>
          <div className="kicker" style={{ margin: '20px 0 8px' }}>
            Từng điện trở
          </div>
          <div className="tbl-wrap">
            <table className="tbl">
              <thead>
                <tr>
                  <th>Điện trở</th>
                  <th>R (Ω)</th>
                  <th>I (A)</th>
                  <th>U (V)</th>
                  <th>P (W)</th>
                </tr>
              </thead>
              <tbody>
                {s.rows.map(r => (
                  <tr key={r.id}>
                    <td>{r.n}</td>
                    <td className="mono">{f2(r.R)}</td>
                    <td className="mono">{f3(r.I)}</td>
                    <td className="mono">{f2(r.U)}</td>
                    <td className="mono">{f2(r.P)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="calc-actions">
            <button className="btn" onClick={saveBook}>
              Lưu vào phiếu của tôi
            </button>
            <a className="btn ghost" href={href.calc()}>
              Các dạng giải khác →
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
