import { useEffect, useState, type PointerEvent as RPointerEvent } from 'react';
import { href } from '../router';
import { labAddLog, simStore, useSim } from '../lib/stores';
import { SIM_MED, SIM_TABS, energySolve, shadowGeom, simNum, simRecordCells, SHADOW, type SimState, type SimTab } from '../lib/sim/model';
import { energySvg, refrSvg, shadowSvg } from '../lib/sim/svg';

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
const patch = (p: Partial<SimState>) => simStore.set(prev => ({ ...prev, ...p }));

function stageSvg(S: SimState): string {
  if (S.st === 'refr') return refrSvg(S);
  if (S.st === 'shadow') return shadowSvg(S);
  return energySvg(S);
}

function Slider(props: { label: string; min: number; max: number; step: number; value: number; shown: string; onChange: (v: number) => void }) {
  return (
    <label className="sim-row">
      <span>{props.label}</span>
      <input type="range" min={props.min} max={props.max} step={props.step} value={props.value} onChange={e => props.onChange(Number(e.target.value))} />
      <b>{props.shown}</b>
    </label>
  );
}

function RefrControls({ S }: { S: SimState }) {
  const chip = (key: 'n1' | 'n2', v: number, name: string) => (
    <button key={`${key}-${v}`} className={Math.abs(S[key] - v) < 0.01 ? 'on' : ''} onClick={() => patch({ [key]: v } as Partial<SimState>)}>
      {name} · {simNum(v, 2)}
    </button>
  );
  return (
    <div className="sim-panel">
      <span className="kicker">Thay đổi</span>
      <Slider label="Góc tới i" min={0} max={89} step={1} value={S.th1} shown={`${S.th1}°`} onChange={v => patch({ th1: v })} />
      <div className="kicker" style={{ marginTop: 14 }}>Môi trường trên (tia tới đi ra từ đây)</div>
      <div className="sim-chips">{SIM_MED.map(([n, v]) => chip('n1', v, n))}</div>
      <div className="kicker" style={{ marginTop: 14 }}>Môi trường dưới</div>
      <div className="sim-chips">{SIM_MED.map(([n, v]) => chip('n2', v, n))}</div>
    </div>
  );
}

function ShadowControls({ S }: { S: SimState }) {
  const g = shadowGeom(S);
  const { scale } = SHADOW;
  return (
    <div className="sim-panel">
      <span className="kicker">Thay đổi</span>
      <Slider label="Bề rộng nguồn" min={1} max={60} step={1} value={S.rs} shown={`${S.rs} px`} onChange={v => patch({ rs: v })} />
      <Slider label="Cao vật cản" min={12} max={110} step={1} value={S.ho} shown={`${S.ho} px`} onChange={v => patch({ ho: v })} />
      <Slider label="Vị trí vật" min={180} max={560} step={1} value={S.xo} shown={String(S.xo)} onChange={v => patch({ xo: v })} />
      <div className="sim-stats">
        <div><b>{g.hasUmBra ? simNum((g.umB - g.umT) * scale, 1) : '0'}</b><span>cm · bóng tối</span></div>
        <div><b>{simNum((g.penB - g.penT) * scale, 1)}</b><span>cm · bóng nửa tối</span></div>
      </div>
      <div className="sim-note">
        Nguồn càng rộng hoặc vật càng gần màn thì <b>bóng tối nhỏ lại</b> và vùng nửa tối loe ra. Kéo nguồn về 1 px là có nguồn điểm — lúc đó chỉ còn bóng tối sắc cạnh.
      </div>
    </div>
  );
}

function EnergyControls({ S }: { S: SimState }) {
  const p = energySolve(S);
  return (
    <div className="sim-panel">
      <span className="kicker">Thay đổi</span>
      <Slider label="Khối lượng m" min={0.1} max={2} step={0.05} value={S.m} shown={`${simNum(S.m, 2)} kg`} onChange={v => patch({ m: v })} />
      <Slider label="Độ cao h₀" min={0.4} max={2} step={0.05} value={S.h0} shown={`${simNum(S.h0, 2)} m`} onChange={v => patch({ h0: v })} />
      <Slider label="Ma sát μ" min={0} max={0.6} step={0.01} value={S.mu} shown={simNum(S.mu, 2)} onChange={v => patch({ mu: v })} />
      <div className="sim-btns">
        <button className="btn sm" onClick={() => patch({ run: !S.run })}>{S.run ? 'II Dừng' : '▶ Thả bóng'}</button>
        <button className="btn ghost sm" onClick={() => patch({ s: 0, run: false })}>Về đỉnh dốc</button>
      </div>
      <div className="sim-stats">
        <div><b>{simNum(p.E0, 1)}</b><span>J · năng lượng ban đầu</span></div>
        <div><b>{simNum(p.sStop - p.L1, 1)}</b><span>m · quãng đường trên mặt ngang</span></div>
      </div>
      <div className="sim-note">
        Thả bóng: thế năng đổi dần thành động năng, nên <b>v lớn nhất ở chân dốc</b>. Phần bị ma sát “lấy đi” hiện màu xám — bật μ = 0 thì bóng chạy mãi.
      </div>
    </div>
  );
}

export function Sim() {
  const S = useSim();
  const [saved, setSaved] = useState(false);

  const record = () => {
    labAddLog('sim', simRecordCells(simStore.get()));
    setSaved(true);
  };

  // Thả bóng: mỗi 40 ms đi thêm một đoạn theo vận tốc hiện tại, dừng ở điểm ma sát ăn hết động năng.
  useEffect(() => {
    if (!S.run || S.st !== 'energy') return;
    const id = window.setInterval(() => {
      const cur = simStore.get();
      const p = energySolve(cur);
      const vNow = p.stateAt(clamp(cur.s, 0, p.sStop)).v;
      let s = cur.s + Math.max(0.02, vNow * 0.055);
      const done = s >= p.sStop;
      if (done) s = p.sStop;
      patch({ s, run: !done });
    }, 40);
    return () => window.clearInterval(id);
  }, [S.run, S.st]);

  const switchTab = (st: SimTab) => patch({ st, run: false, s: 0 });

  // Kéo vật cản trên hình (chỉ bàn bóng tối). Toạ độ quy về hệ 720 đơn vị của hình.
  const onStagePointer = (e: RPointerEvent<HTMLDivElement>) => {
    const target = (e.target as Element).closest('[data-drag="blocker"]');
    if (!target || S.st !== 'shadow') return;
    e.preventDefault();
    // Hình được vẽ lại sau mỗi lần kéo, nên luôn tìm SVG hiện tại (không giữ tham chiếu cũ).
    const host = e.currentTarget as HTMLElement;
    const move = (ev: PointerEvent) => {
      const svg = host.querySelector('svg');
      if (!svg) return;
      const box = svg.getBoundingClientRect();
      if (box.width === 0) return;
      const x = (ev.clientX - box.left) * (SHADOW.W / box.width);
      patch({ xo: clamp(Math.round(x), 180, 560) });
    };
    const up = () => {
      document.removeEventListener('pointermove', move);
      document.removeEventListener('pointerup', up);
    };
    document.addEventListener('pointermove', move);
    document.addEventListener('pointerup', up);
  };

  return (
    <section className="page wide sim-page">
      <nav className="crumbs">
        <a href={href.hub()}>Vật lí</a> <span>/</span> <span>Băng thí nghiệm</span>
      </nav>
      <header className="page-head">
        <h1>Băng thí nghiệm · ánh sáng và chuyển động</h1>
        <p className="muted">
          Ba bàn tương tác như phòng thí nghiệm ảo: khúc xạ qua mặt nước, bóng tối – bóng nửa tối, và bóng lăn trên dốc với động năng – thế năng.
          Mọi hình đều tự căn lại theo số liệu bạn đặt.
        </p>
      </header>

      <div className="lab-tabs sim-tabs">
        {SIM_TABS.map(([k, t, s]) => (
          <button key={k} className={S.st === k ? 'on' : ''} onClick={() => switchTab(k)}>
            <b>{t}</b>
            <span>{s}</span>
          </button>
        ))}
      </div>

      <div className="sim-grid">
        <div className="sim-stage" onPointerDown={onStagePointer} dangerouslySetInnerHTML={{ __html: stageSvg(S) }} />
        <div>
          {S.st === 'refr' && <RefrControls S={S} />}
          {S.st === 'shadow' && <ShadowControls S={S} />}
          {S.st === 'energy' && <EnergyControls S={S} />}
          <div className="sim-btns">
            <button className="btn ghost sm" onClick={record}>
              Ghi vào sổ thí nghiệm
            </button>
            <span className="ok-msg" role="status">
              {saved ? 'Đã ghi vào sổ thí nghiệm — xem ở trang Phòng thí nghiệm.' : ''}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
