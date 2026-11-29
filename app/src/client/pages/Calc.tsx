import { useState, type DragEvent } from 'react';
import { CALCS, CALC_CATS, calcById } from '../lib/solver';
import { calcStore, useCalc, type CalcRaw, type CalcStore } from '../lib/stores';
import { iconFor } from '../lib/solver/icons';
import { f2 } from '../lib/solver/format';
import type { Calc as CalcDef, CalcResult, Field } from '../lib/solver/types';
import { Diagram } from '../components/Diagram';
import { href } from '../router';

type Nums = Record<string, number | string>;

/** Từ chuỗi ô nhập ra giá trị tính: ô trống hoặc sai thì dùng số mẫu. */
function valueOf(f: Field, raw: string | undefined): number | string {
  if (f.opts) {
    const ok = f.opts.some(([k]) => k === raw);
    return ok && raw !== undefined ? raw : String(f.v);
  }
  if (raw === undefined || raw.trim() === '') return Number(f.v);
  const n = parseFloat(raw.replace(',', '.'));
  return Number.isFinite(n) ? n : Number(f.v);
}

function compute(def: CalcDef, raw: CalcRaw): { nums: Nums; res: CalcResult | null; broken: boolean } {
  const nums: Nums = {};
  for (const f of def.fields) nums[f.k] = valueOf(f, raw[f.k]);
  let res: CalcResult | null = null;
  try {
    res = def.run(nums);
  } catch {
    return { nums, res: null, broken: false };
  }
  const broken = res.out.some(o => !o.text && !Number.isFinite(Number(o.v)));
  return { nums, res, broken };
}

const summaryOf = (res: CalcResult): string =>
  res.out.map(o => `${o.l}: ${o.text ? o.v : f2(Number(o.v))}${o.u ? ' ' + o.u : ''}`).join(' · ').slice(0, 160);

const fmtDate = (t: number) => new Date(t).toLocaleString('vi-VN', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit' });

export function Calc() {
  const cs = useCalc();
  const cat = CALC_CATS.some(c => c.id === cs.cat) ? cs.cat : 'el';
  const list = CALCS.filter(c => c.cat === cat);
  const def = (list.find(c => c.id === cs.id) ?? list[0]) as CalcDef;
  const raw: CalcRaw = cs.vals[def.id] ?? {};
  const { nums, res, broken } = compute(def, raw);
  const [dropHot, setDropHot] = useState(false);

  const patch = (fn: (prev: CalcStore) => CalcStore) => calcStore.set(fn);
  const setField = (k: string, v: string) =>
    patch(prev => ({ ...prev, vals: { ...prev.vals, [def.id]: { ...(prev.vals[def.id] ?? {}), [k]: v } } }));
  const pick = (id: string) => patch(prev => ({ ...prev, cat: calcById(id)?.cat ?? prev.cat, id }));
  const chooseCat = (id: string) => {
    const first = CALCS.find(c => c.cat === id);
    patch(prev => ({ ...prev, cat: id, id: first ? first.id : prev.id }));
  };
  const reset = () =>
    patch(prev => {
      const vals = { ...prev.vals };
      delete vals[def.id];
      return { ...prev, vals };
    });
  const save = () => {
    if (!res || broken) return;
    patch(prev => ({
      ...prev,
      book: [{ id: def.id, name: def.name, vals: { ...raw }, out: summaryOf(res), at: Date.now() }, ...prev.book].slice(0, 30),
    }));
  };
  const drop = (e: DragEvent) => {
    e.preventDefault();
    setDropHot(false);
    const id = e.dataTransfer.getData('text/plain');
    const d = calcById(id);
    if (d) pick(id);
  };

  return (
    <section className="page wide">
      <nav className="crumbs">
        <a href={href.hub()}>Vật lí</a> <span>/</span> <span>Máy giải</span>
      </nav>
      <header className="page-head">
        <h1>Máy giải</h1>
        <p className="muted">Chọn dạng bài (bấm hoặc kéo thẻ vào khung), nhập số liệu: máy tính ngay từng bước và vẽ hình theo tỉ lệ. Kết quả có thể lưu vào phiếu để xem lại.</p>
      </header>

      <div className="calc-tabs" role="tablist">
        {CALC_CATS.map(c => (
          <button key={c.id} role="tab" aria-selected={c.id === cat} className={`calc-tab${c.id === cat ? ' on' : ''}`} onClick={() => chooseCat(c.id)}>
            {c.name}
            <i>{c.note}</i>
          </button>
        ))}
      </div>

      <div className="calc-body">
        <aside className="calc-pick">
          <div className="kicker">Chọn dạng bài</div>
          <div className="tile-list">
            {list.map(c => (
              <button
                key={c.id}
                className={`tile${c.id === def.id ? ' on' : ''}`}
                draggable
                onDragStart={e => e.dataTransfer.setData('text/plain', c.id)}
                onClick={() => pick(c.id)}
              >
                <span className="tile-ic" dangerouslySetInnerHTML={{ __html: iconFor(c.cat) }} />
                <span className="tile-t">{c.name}</span>
                <span className="tile-d">{c.tag}</span>
              </button>
            ))}
          </div>
          <div
            className={`drop-zone${dropHot ? ' hot' : ''}`}
            onDragOver={e => {
              e.preventDefault();
              setDropHot(true);
            }}
            onDragLeave={() => setDropHot(false)}
            onDrop={drop}
          >
            <span className="kicker">Kéo thẻ vào đây</span>
          </div>
        </aside>

        <div className="calc-work">
          <div className="calc-head">
            <div>
              <h2>{def.name}</h2>
              <p>{def.desc}</p>
            </div>
            <span style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <button className="btn ghost sm" onClick={reset}>Số liệu mẫu</button>
            </span>
          </div>

          <div className="calc-form">
            {def.fields.map(f =>
              f.opts ? (
                <div className="cf-row cf-tiles" key={f.k}>
                  <span className="cf-l">{f.l}</span>
                  <div className="cf-opts">
                    {f.opts.map(([k, t]) => (
                      <button
                        key={k}
                        className={`cf-opt${nums[f.k] === k ? ' on' : ''}`}
                        onClick={() => setField(f.k, k)}
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <label className="cf-row" key={f.k}>
                  <span className="cf-l">{f.l}</span>
                  <span className="cf-in">
                    <input
                      type="number"
                      step="any"
                      inputMode="decimal"
                      value={raw[f.k] ?? String(f.v)}
                      onChange={e => setField(f.k, e.target.value)}
                    />
                    <i>{f.u ?? ''}</i>
                  </span>
                </label>
              ),
            )}
          </div>

          {!res || broken ? (
            <div className="calc-bad">
              <b>Trường hợp đặc biệt</b>
              Số liệu này làm mẫu số bằng 0 hoặc không có nghiệm hữu hạn. Đổi một thông số rồi tính lại.
            </div>
          ) : (
            <>
              <div className="calc-out">
                <div className="calc-res">
                  {res.out.map((o, i) => (
                    <div className={`cr${o.text ? ' txt' : ''}`} key={i}>
                      <span className="cr-k">{o.l}</span>
                      <span className="cr-v">
                        {o.text ? o.v : f2(Number(o.v))}
                        <i>{o.u}</i>
                      </span>
                    </div>
                  ))}
                </div>
                {res.note && <p className="calc-note">{res.note}</p>}
              </div>
              {res.draw && <Diagram draw={res.draw} vals={nums} />}
              <div className="calc-steps">
                <div className="kicker" style={{ margin: '22px 0 10px' }}>Lời giải từng bước</div>
                {res.steps.map((s, i) => (
                  <div className="cs" key={i}>
                    <div className="cs-h">
                      <span className="cs-n">{String(i + 1).padStart(2, '0')}</span>
                      {s.h}
                    </div>
                    <div className="cs-f">{s.f}</div>
                    <div className="cs-c">{s.c}</div>
                  </div>
                ))}
              </div>
            </>
          )}

          <div className="calc-actions">
            <button className="btn" onClick={save} disabled={!res || broken}>Lưu vào phiếu của tôi</button>
          </div>

          <section className="sec" aria-labelledby="book-h">
            <h2 id="book-h">Phiếu của tôi</h2>
            {cs.book.length === 0 ? (
              <p className="small muted">Chưa có kết quả nào. Nhập số liệu rồi bấm “Lưu vào phiếu”.</p>
            ) : (
              <ul className="book">
                {cs.book.map((b, i) => (
                  <li key={`${b.at}-${i}`}>
                    <div>
                      <b>{b.name}</b> <span className="small muted">· {fmtDate(b.at)}</span>
                    </div>
                    <div className="small muted">{b.out}</div>
                    <button className="btn ghost sm" onClick={() => patch(prev => ({ ...prev, book: prev.book.filter((_, j) => j !== i) }))}>
                      Xoá
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>
    </section>
  );
}
