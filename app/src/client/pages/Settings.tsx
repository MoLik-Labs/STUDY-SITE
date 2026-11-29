import { useRef, useState } from 'react';
import { href } from '../router';
import { ACCENTS, DEFAULT_READING, THEMES, swatchOf, type Reading } from '../lib/theme';
import { readingStore, reviewStore, useReading } from '../lib/stores';
import { replaceDone, useDone } from '../progress';

const set = (patch: Partial<Reading>) => readingStore.set(prev => ({ ...prev, ...patch }));

export function Settings() {
  const r = useReading();
  const done = useDone();
  const [msg, setMsg] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement | null>(null);

  const exportData = () => {
    const payload = { app: 'physics', version: 13, done, review: reviewStore.get(), reading: readingStore.get() };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'vat-li-tien-do.json';
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setMsg('Đã tạo tệp sao lưu.');
  };

  const importData = async (f: File | undefined) => {
    if (!f) return;
    if (f.size > 1_000_000) {
      setMsg('Tệp quá lớn, không phải tệp sao lưu của trang này.');
      return;
    }
    try {
      const data = JSON.parse(await f.text()) as Record<string, unknown>;
      if (data.app !== 'physics' || typeof data.done !== 'object' || data.done === null) {
        setMsg('Tệp không đúng định dạng sao lưu.');
        return;
      }
      const n = replaceDone(data.done as Record<string, unknown>);
      if (data.review && typeof data.review === 'object') {
        const rv = data.review as Record<string, unknown>;
        reviewStore.set(() => {
          const out: Record<string, 'known' | 'again'> = {};
          for (const [k, v] of Object.entries(rv)) if (/^\d+\.\d+$/.test(k) && (v === 'known' || v === 'again')) out[k] = v;
          return out;
        });
      }
      setMsg(`Đã nhập ${n} ca đã xong.`);
    } catch {
      setMsg('Không đọc được tệp.');
    } finally {
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  const resetAll = () => {
    if (!window.confirm('Xoá toàn bộ tiến độ đã đánh dấu trên trình duyệt này? Hãy xuất tệp sao lưu trước nếu cần.')) return;
    replaceDone({});
    reviewStore.set({});
    setMsg('Đã xoá tiến độ.');
  };

  return (
    <section className="page">
      <nav className="crumbs">
        <a href={href.hub()}>Vật lí</a> <span>/</span> <span>Giao diện và dữ liệu</span>
      </nav>
      <header className="page-head">
        <h1>Giao diện và dữ liệu</h1>
      </header>

      <section className="sec">
        <h2>Bộ màu · {THEMES.length}</h2>
        <div className="theme-grid" role="radiogroup" aria-label="Bộ màu">
          {THEMES.map(t => (
            <button
              key={t.id}
              type="button"
              role="radio"
              aria-checked={r.theme === t.id}
              className={r.theme === t.id ? 'theme on' : 'theme'}
              onClick={() => set({ theme: t.id })}
            >
              <span className="swatch" aria-hidden="true">
                {swatchOf(t).map((c, i) => (
                  <i key={i} style={{ background: c }} />
                ))}
              </span>
              <span className="name">{t.name}</span>
              <span className="small muted">{t.note}</span>
            </button>
          ))}
        </div>
      </section>

      <section className="sec">
        <h2>Màu nhấn</h2>
        <div className="acc-row" role="radiogroup" aria-label="Màu nhấn">
          {ACCENTS.map((a, i) => (
            <button
              key={a || 'auto'}
              type="button"
              role="radio"
              aria-checked={r.accent === a}
              aria-label={a ? `Màu nhấn ${i}` : 'Theo bộ màu'}
              className={r.accent === a ? 'acc-dot on' : 'acc-dot'}
              style={{ background: a || 'transparent' }}
              onClick={() => set({ accent: a })}
            >
              {a ? '' : 'Tự'}
            </button>
          ))}
        </div>
      </section>

      <section className="sec">
        <h2>Đọc bài</h2>
        <div className="cfg">
          <label>
            Cỡ chữ · {Math.round(r.fs * 100)}%
            <input type="range" min={0.8} max={1.3} step={0.05} value={r.fs} onChange={e => set({ fs: Number(e.target.value) })} />
          </label>
          <label>
            Độ rộng dòng · {r.measure} ký tự
            <input type="range" min={45} max={90} step={1} value={r.measure} onChange={e => set({ measure: Number(e.target.value) })} />
          </label>
          <label>
            Khoảng cách dòng · {r.line.toFixed(2)}
            <input type="range" min={1.3} max={2.1} step={0.05} value={r.line} onChange={e => set({ line: Number(e.target.value) })} />
          </label>
        </div>
        <div className="chips sp">
          <span className="small muted">Mật độ:</span>
          {(['cozy', 'compact'] as const).map(d => (
            <button key={d} type="button" className={r.density === d ? 'chip on' : 'chip'} onClick={() => set({ density: d })}>
              {d === 'cozy' ? 'Thoáng' : 'Gọn'}
            </button>
          ))}
          <span className="small muted">Góc:</span>
          {(['sharp', 'soft'] as const).map(d => (
            <button key={d} type="button" className={r.radius === d ? 'chip on' : 'chip'} onClick={() => set({ radius: d })}>
              {d === 'sharp' ? 'Vuông' : 'Bo tròn'}
            </button>
          ))}
        </div>
        <div className="chips sp">
          <label className="check-inline">
            <input type="checkbox" checked={r.underline} onChange={e => set({ underline: e.target.checked })} />
            Gạch chân mọi liên kết
          </label>
          <label className="check-inline">
            <input type="checkbox" checked={r.motion} onChange={e => set({ motion: e.target.checked })} />
            Hiệu ứng chuyển động
          </label>
        </div>
        <p>
          <button type="button" className="chip" onClick={() => readingStore.set(DEFAULT_READING)}>
            Khôi phục mặc định
          </button>
        </p>
      </section>

      <section className="sec">
        <h2>Sao lưu và khôi phục</h2>
        <p className="muted small">Tiến độ chỉ lưu trên trình duyệt này. Xuất ra tệp để giữ hoặc chuyển sang máy khác.</p>
        <div className="chips">
          <button type="button" className="btn" onClick={exportData}>
            Xuất tiến độ
          </button>
          <label className="btn file-btn">
            Nhập tiến độ
            <input ref={fileRef} type="file" accept="application/json" onChange={e => void importData(e.target.files?.[0])} hidden />
          </label>
          <button type="button" className="btn warn" onClick={resetAll}>
            Xoá tiến độ
          </button>
        </div>
        {msg && (
          <p className="ok-msg" role="status">
            {msg}
          </p>
        )}
      </section>
    </section>
  );
}
