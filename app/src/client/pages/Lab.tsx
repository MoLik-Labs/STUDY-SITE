import { useState, type PointerEvent as RPointerEvent } from 'react';
import { href } from '../router';
import { labAddLog, labStore, useLab } from '../lib/stores';
import {
  LAB_MAT,
  LAB_NAME,
  LAB_TABS,
  NUOC_D,
  NUOC_N,
  archSolve,
  dcAlerts,
  dcSolve,
  float,
  fitLine,
  heatSolve,
  logCsv,
  optSolve,
  type DcMode,
  type LabAlert,
  type LabState,
  type LabTab,
} from '../lib/lab/model';
import { archBenchSvg, dcBenchSvg, heatBenchSvg, ivGraphSvg, optBenchSvg } from '../lib/lab/svg';

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
const patch = (p: Partial<LabState>) => labStore.set(prev => ({ ...prev, ...p }));

/** Phiếu thực hành: mục đích, dụng cụ, các bước và câu hỏi gợi ý. */
function Sheet(props: { title: string; aim: string; tools: string; steps: string[]; ask: string }) {
  return (
    <details className="lab-sheet">
      <summary>Phiếu thực hành · {props.title}</summary>
      <div className="sheet-grid">
        <div>
          <span className="kicker">Mục đích</span>
          <p>{props.aim}</p>
        </div>
        <div>
          <span className="kicker">Dụng cụ</span>
          <p>{props.tools}</p>
        </div>
      </div>
      <ol className="sheet-steps">
        {props.steps.map(s => (
          <li key={s}>{s}</li>
        ))}
      </ol>
      <p className="sheet-ask">{props.ask}</p>
    </details>
  );
}

/** Thanh chỉnh thông số, có nhãn hiển thị giá trị bên phải. */
function Slider(props: { label: string; min: number; max: number; step: number; value: number; shown: string; onChange: (v: number) => void }) {
  return (
    <label>
      {props.label}{' '}
      <input type="range" min={props.min} max={props.max} step={props.step} value={props.value} onChange={e => props.onChange(Number(e.target.value))} />
      <span>{props.shown}</span>
    </label>
  );
}

const ALERT_TITLE: Record<LabAlert['k'], string> = { hở: 'Mạch hở', quá: 'Quá thang', nóng: 'Quá công suất' };

function LabAlerts({ alerts }: { alerts: LabAlert[] }) {
  if (!alerts.length) return <div className="lab-ok">Mạch kín, mọi đại lượng nằm trong thang đo — số đọc tin được.</div>;
  return (
    <div className="lab-alerts">
      {alerts.map((a, i) => (
        <div key={i} className={`lab-alert ${a.k}`}>
          <b>{ALERT_TITLE[a.k]}</b>
          {a.text}
        </div>
      ))}
    </div>
  );
}

/* ---------- sổ ghi chép dùng chung ---------- */
function Notebook({ L, onNotice }: { L: LabState; onNotice: (s: string) => void }) {
  const total = L.log.length;
  const rows = L.log.map((x, i) => ({ x, i })).slice(-14).reverse();
  const exportCsv = () => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([logCsv(L.log)], { type: 'text/csv;charset=utf-8' }));
    a.download = 'so-thi-nghiem.csv';
    a.click();
    URL.revokeObjectURL(a.href);
    onNotice('Đã xuất sổ ra CSV');
  };
  return (
    <div className="lab-panel lab-wide lab-book">
      <div className="lab-book-h">
        <span className="kicker">Sổ ghi chép thí nghiệm · {total} dòng</span>
        <span className="lab-book-acts">
          <button className="btn ghost sm" onClick={exportCsv} disabled={total === 0}>
            Xuất CSV
          </button>
          <button
            className="btn ghost sm"
            disabled={total === 0}
            onClick={() => {
              patch({ log: [] });
              onNotice('Đã xoá sổ');
            }}
          >
            Xoá sổ
          </button>
        </span>
      </div>
      {total ? (
        <div className="tbl-wrap">
          <table className="tbl lab-book-t">
            <thead>
              <tr>
                <th>#</th>
                <th>Bàn</th>
                <th>Giờ</th>
                <th>Số liệu</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {rows.map(({ x, i }) => (
                <tr key={`${x.at}-${i}`}>
                  <td className="mono">{i + 1}</td>
                  <td>{LAB_NAME[x.st] ?? x.st}</td>
                  <td className="mono">{new Date(x.at).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}</td>
                  <td className="mono">{x.cells.join(' · ')}</td>
                  <td>
                    <button className="log-del" aria-label={`Xoá dòng ${i + 1}`} onClick={() => patch({ log: L.log.filter((_, j) => j !== i) })}>
                      ×
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="dim" style={{ fontSize: 12, padding: '4px 0 2px' }}>
          Chưa ghi dòng nào. Ở mỗi bàn, chỉnh thông số rồi bấm <b>Ghi số liệu</b> — cả bốn bàn dùng chung một sổ, xuất được ra CSV để đưa vào báo cáo.
        </p>
      )}
    </div>
  );
}

/* ---------- bàn 1 · điện ---------- */
function DcBench({ L, onNotice }: { L: LabState; onNotice: (s: string) => void }) {
  const r = dcSolve(L);
  const rec = L.rec.filter(x => x.mode === L.mode);
  const fit = rec.length > 1 ? fitLine(rec) : null;
  const modes: [DcMode, string][] = [
    ['A', 'R + biến trở'],
    ['B', 'Nối tiếp'],
    ['C', 'Song song'],
  ];
  const record = () => {
    if (!L.sw || r.I <= 0) {
      onNotice('Đóng khoá K trước đã');
      return;
    }
    patch({ rec: [...L.rec, { U: r.U, I: r.I, mode: L.mode }] });
    labAddLog('dc', [L.mode + ': U=' + float(r.U, 2) + ' V', 'I=' + float(r.I, 3) + ' A', 'R=' + float(r.U / r.I, 1) + ' Ω', 'Rv=' + float(L.Rv, 0) + ' Ω']);
    onNotice('Đã ghi điểm thứ ' + (rec.length + 1));
  };
  const clear = () => {
    patch({ rec: L.rec.filter(x => x.mode !== L.mode) });
  };
  return (
    <>
      <div className="lab-grid">
        <div className="lab-stage">
          <div className="lab-title">
            <span className="kicker">Bàn 01 · Điện</span>
            <div className="lab-modes">
              {modes.map(([k, t]) => (
                <button key={k} className={L.mode === k ? 'on' : ''} onClick={() => patch({ mode: k })}>
                  {t}
                </button>
              ))}
            </div>
          </div>
          <svg className="lab-svg" viewBox="64 92 610 312" role="img" aria-label="Bàn thí nghiệm điện" dangerouslySetInnerHTML={{ __html: dcBenchSvg(L) }} />
          <div className="lab-hint">
            Kéo <b>con chạy biến trở</b> trên hình hoặc bấm <b>khoá K</b>. Số chỉ lấy từ hai đồng hồ kim; sai số đọc là nửa vạch chia nhỏ nhất.
          </div>
        </div>
        <aside className="lab-side">
          <div className="lab-panel">
            <span className="kicker">Số đọc tức thời</span>
            <div className="lab-read">
              <div>
                <b>{L.sw ? float(r.U, 2) : '0'}</b>
                <span>V · vôn kế</span>
              </div>
              <div>
                <b>{L.sw ? float(r.I, 3) : '0'}</b>
                <span>A · ampe kế</span>
              </div>
              <div>
                <b>{float(r.Req, 1)}</b>
                <span>Ω · R tương đương</span>
              </div>
            </div>
            <div className="lab-note">
              {L.mode === 'A'
                ? 'R cố định 10 Ω. Đổi con chạy cho U hai đầu R thay đổi, ghi cặp (U, I) — hệ số góc đồ thị chính là R.'
                : L.mode === 'B'
                  ? `U = U₁ + U₂ = ${float(r.U1, 2)} + ${float(r.U2, 2)} = ${float(r.U, 2)} V — đo riêng rồi cộng lại để kiểm chứng.`
                  : `I = I₁ + I₂ = ${float(r.I1, 3)} + ${float(r.I2, 3)} = ${float(r.I, 3)} A, U hai nhánh bằng nhau ${float(r.U, 2)} V.`}
            </div>
          </div>
          <LabAlerts alerts={dcAlerts(L, r)} />
          <div className="lab-panel">
            <span className="kicker">Bảng số liệu · {rec.length} điểm</span>
            <table className="lab-tbl">
              <thead>
                <tr>
                  <th>#</th>
                  <th>U (V)</th>
                  <th>I (A)</th>
                  <th>R = U/I</th>
                </tr>
              </thead>
              <tbody>
                {rec.length ? (
                  rec.map((x, i) => (
                    <tr key={i}>
                      <td>{i + 1}</td>
                      <td>{float(x.U, 2)}</td>
                      <td>{float(x.I, 3)}</td>
                      <td>{float(x.U / x.I, 1)}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={4} className="dim">
                      Chưa có số liệu — bấm “Ghi số liệu”.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          <Sheet
            title="Xác định điện trở bằng vôn kế và ampe kế"
            aim="Đo U và I trên cùng một điện trở, dựng đồ thị I–U, từ hệ số góc suy ra R."
            tools="nguồn một chiều, biến trở, điện trở cần đo, ampe kế, vôn kế, khoá K, dây nối."
            steps={[
              'Mắc ampe kế nối tiếp với R, vôn kế song song với R (đúng chiều dương của đồng hồ).',
              'Đóng K, điều chỉnh con chạy để U nhận 5 giá trị khác nhau, mỗi lần ghi (U, I).',
              'Dựng đồ thị I theo U, vẽ đường thẳng gần các điểm nhất, tính hệ số góc.',
              'Lấy R = 1/hệ số góc, so với giá trị ghi trên điện trở, nêu nguyên nhân sai lệch.',
            ]}
            ask="Vì sao phải đổi con chạy mà không lấy một điểm duy nhất? Vì một điểm chỉ cho một tỉ số, còn nhiều điểm mới loại được sai số đọc kim."
          />
        </aside>
      </div>
      <div className="lab-ctl">
        <span className="lab-ctl-h">Bảng điều khiển</span>
        <Slider label="Suất điện động" min={1.5} max={12} step={0.5} value={L.E} shown={`${float(L.E, 1)} V`} onChange={v => patch({ E: v })} />
        {L.mode === 'A' && <Slider label="Con chạy" min={0} max={20} step={0.5} value={L.Rv} shown={`${float(L.Rv, 0)} Ω`} onChange={v => patch({ Rv: v })} />}
        <button className="btn sm" onClick={record}>
          Ghi số liệu
        </button>
        <button className="btn ghost sm" onClick={clear}>
          Xoá bảng
        </button>
      </div>
      <div className="lab-panel lab-wide">
        <span className="kicker">Đồ thị I–U dựng từ chính số liệu bạn ghi</span>
        {fit ? (
          <div className="lab-fit">
            Hệ số góc = {float(fit.k, 3)} A/V → R đo được ≈ <b>{float(1 / fit.k, 1)} Ω</b>
          </div>
        ) : (
          <div className="dim" style={{ fontSize: 12, margin: '6px 0 10px' }}>
            Ghi ít nhất 2 điểm, tốt nhất 5 điểm rải đều thì đồ thị mới có nghĩa.
          </div>
        )}
        <svg className="lab-graph" viewBox="0 0 640 240" role="img" aria-label="Đồ thị I theo U" dangerouslySetInnerHTML={{ __html: ivGraphSvg(rec, fit && fit.k > 0 ? fit : null) }} />
      </div>
    </>
  );
}

/* ---------- bàn 2 · quang ---------- */
function OptBench({ L, onNotice }: { L: LabState; onNotice: (s: string) => void }) {
  const o = optSolve(L);
  const sharp = o.real && Math.abs(L.dScr - o.dp) < 1.2;
  const record = () => {
    labAddLog('opt', ['f=' + o.f + ' cm', 'd=' + float(o.d, 1) + ' cm', 'd′=' + float(o.dp, 1) + ' cm', 'k=' + float(Math.abs(o.k), 2), o.real ? 'ảnh thật' : 'ảnh ảo']);
    onNotice('Đã ghi vào sổ thí nghiệm');
  };
  const autoScreen = () => {
    if (!o.real) {
      onNotice('Vật trong tiêu cự — ảnh ảo, màn không hứng được');
      return;
    }
    patch({ dScr: clamp(Math.round(o.dp), 6, 90) });
    onNotice('Màn đặt tại ' + clamp(Math.round(o.dp), 6, 90) + ' cm · ảnh rõ nét');
  };
  return (
    <>
      <div className="lab-grid">
        <div className="lab-stage">
          <div className="lab-title">
            <span className="kicker">Bàn 02 · Quang hình</span>
            <div className="lab-modes">
              <span className="lab-tag">kéo nến · kéo màn</span>
            </div>
          </div>
          <svg className="lab-svg" viewBox="0 20 760 320" role="img" aria-label="Băng quang học" dangerouslySetInnerHTML={{ __html: optBenchSvg(L) }} />
          <div className="lab-hint">
            Kéo <b>cây nến</b> hoặc <b>tấm màn</b> theo phương ngang. Khi màn đứng đúng vị trí ảnh, vệt sáng thu lại thành ảnh ngược chiều rõ nét.
          </div>
        </div>
        <aside className="lab-side">
          <div className="lab-panel">
            <span className="kicker">Số đo</span>
            <div className="lab-read">
              <div>
                <b>{float(o.d, 1)}</b>
                <span>cm · d</span>
              </div>
              <div>
                <b>{float(o.dp, 1)}</b>
                <span>cm · d′</span>
              </div>
              <div>
                <b>{float(Math.abs(o.k), 2)}</b>
                <span>× · phóng đại</span>
              </div>
            </div>
            <div className="lab-note">
              {!o.real
                ? 'Vật trong tiêu cự: ảnh ảo, cùng chiều, lớn hơn vật, không hứng được trên màn.'
                : sharp
                  ? 'Màn đúng vị trí ảnh: ảnh thật, ngược chiều, rõ nét. Đây là vị trí chốt số đo.'
                  : 'Màn lệch ' + float(Math.abs(L.dScr - o.dp), 1) + ' cm so với vị trí ảnh nên ảnh nhoè.'}
            </div>
            <div className="lab-formula">
              1/f = 1/d + 1/d′ ⇒ 1/{float(o.d, 0)} + 1/{float(o.dp, 1)} = 1/{o.f}
            </div>
          </div>
          <Sheet
            title="Đo tiêu cự thấu kính hội tụ"
            aim="Dịch vật và màn đến khi ảnh rõ nét, ghi d và d′, tính f rồi so với giá trị danh định."
            tools="thấu kính hội tụ, nến, màn ảnh, giá quang học có thước chia đến mm."
            steps={[
              'Đặt vật cách thấu kính một khoảng lớn hơn 2f, dời màn đến khi ảnh rõ.',
              'Ghi d, d′. Lặp lại với ba vị trí khác nhau của vật.',
              'Tính f theo 1/f = 1/d + 1/d′ cho từng lần, lấy trung bình.',
              'Nhận xét: ảnh thật luôn ngược chiều; khi d giảm về f thì d′ tăng rất nhanh.',
            ]}
            ask="Nếu chỉ có một vị trí của màn cho ảnh rõ, vì sao vẫn nên đo ba lần? Vì mỗi lần đều có sai số đọc thước, ba lần cho giá trị trung bình đáng tin hơn."
          />
        </aside>
      </div>
      <div className="lab-ctl">
        <span className="lab-ctl-h">Bảng điều khiển</span>
        <Slider label="Tiêu cự f" min={8} max={24} step={1} value={L.lensF} shown={`${L.lensF} cm`} onChange={v => patch({ lensF: v })} />
        <Slider label="Khoảng cách vật d" min={8} max={70} step={1} value={L.dObj} shown={`${L.dObj} cm`} onChange={v => patch({ dObj: v })} />
        <Slider label="Vị trí màn" min={6} max={90} step={1} value={L.dScr} shown={`${L.dScr} cm`} onChange={v => patch({ dScr: v })} />
        <button className="btn sm" onClick={autoScreen}>
          Dời màn tới ảnh
        </button>
        <button className="btn ghost sm" onClick={record}>
          Ghi số liệu
        </button>
      </div>
    </>
  );
}

/* ---------- bàn 3 · cơ ---------- */
function ArchBench({ L, onNotice }: { L: LabState; onNotice: (s: string) => void }) {
  const a = archSolve(L);
  const record = () => {
    labAddLog('arch', [NUOC_N[L.liq], 'ngập ' + L.depth + '%', 'P=' + float(a.P, 2) + ' N', 'F=' + float(a.F, 2) + ' N', 'F_A=' + float(a.FA, 2) + ' N', 'cân=' + float(a.scale, 2) + ' kg']);
    onNotice('Đã ghi vào sổ thí nghiệm');
  };
  return (
    <>
      <div className="lab-grid">
        <div className="lab-stage">
          <div className="lab-title">
            <span className="kicker">Bàn 03 · Cơ học</span>
            <div className="lab-modes">
              <span className="lab-tag">lực kế lò xo · cốc chất lỏng</span>
            </div>
          </div>
          <svg className="lab-svg" viewBox="88 24 430 392" role="img" aria-label="Lực kế và bình chất lỏng" dangerouslySetInnerHTML={{ __html: archBenchSvg(L) }} />
          <div className="lab-hint">
            Hạ dần vật vào chất lỏng: số chỉ lực kế giảm đúng bằng lực đẩy Archimedes. Khi vật đã ngập hoàn toàn, hạ sâu thêm cũng không đổi số chỉ.
          </div>
        </div>
        <aside className="lab-side">
          <div className="lab-panel">
            <span className="kicker">Số đọc</span>
            <div className="lab-read">
              <div>
                <b>{float(a.F, 2)}</b>
                <span>N · lực kế</span>
              </div>
              <div>
                <b>{float(a.FA, 2)}</b>
                <span>
                  N · F<sub>A</sub>
                </span>
              </div>
              <div>
                <b>{float(a.P, 2)}</b>
                <span>N · trọng lượng</span>
              </div>
            </div>
            <div className="lab-read lab-read-2">
              <div>
                <b>{float(a.scale, 2)}</b>
                <span>kg · cân dưới bình</span>
              </div>
              <div>
                <b>{float(a.m / a.V, 0)}</b>
                <span>kg/m³ · D suy ra</span>
              </div>
            </div>
            <div className="lab-note">
              Vật <b>{a.matName}</b> · V = 216 cm³ · m = P/g = {float(a.m, 3)} kg → D = m/V = {float(a.m / a.V, 0)} kg/m³. Cân dưới bình tăng thêm đúng F<sub>A</sub>/g ={' '}
              {float(a.FA / 10, 3)} kg so với khi vật chưa chạm nước.
            </div>
            <div className="lab-formula">
              F<sub>A</sub> = d·V<sub>chìm</sub> = {a.D}·10·{float(a.V * a.f * 1e6, 0)}·10⁻⁶ = {float(a.FA, 2)} N
            </div>
            <div className="lab-formula">
              số chỉ = P − F<sub>A</sub> = {float(a.P, 2)} − {float(a.FA, 2)} = <b>{float(a.F, 2)} N</b>
            </div>
            {a.full && <div className="lab-note">Vật đã chìm hoàn toàn: lực đẩy không đổi dù hạ sâu thêm, vì thể tích chiếm chỗ không tăng.</div>}
          </div>
          <Sheet
            title="Đo lực đẩy Archimedes bằng lực kế"
            aim="Treo vật vào lực kế, hạ vào chất lỏng, so số chỉ trong không khí và trong chất lỏng để suy ra F_A."
            tools="lực kế 0–5 N, vật kim loại đồng chất, cốc nước, cốc dầu ăn, dây treo."
            steps={[
              'Treo vật, đọc số chỉ P khi còn trong không khí.',
              'Hạ vật ngập hoàn toàn, đọc số chỉ F. Tính F_A = P − F.',
              'Làm lại với chất lỏng khác, so F_A hai lần để thấy F_A phụ thuộc khối lượng riêng chất lỏng.',
              'Từ F_A = d·V suy ra thể tích vật, kết hợp P suy ra khối lượng riêng của kim loại.',
            ]}
            ask="Vì sao F_A không tăng khi vật chìm sâu hơn? Vì V chìm đã đạt cực đại bằng thể tích vật, độ sâu không còn làm tăng thể tích chiếm chỗ."
          />
        </aside>
      </div>
      <div className="lab-ctl">
        <span className="lab-ctl-h">Bảng điều khiển</span>
        <Slider label="Độ ngập" min={0} max={100} step={1} value={L.depth} shown={`${L.depth}%`} onChange={v => patch({ depth: v })} />
        <label>
          Chất lỏng{' '}
          <select value={L.liq} onChange={e => patch({ liq: e.target.value })}>
            {Object.keys(NUOC_D).map(k => (
              <option key={k} value={k}>
                {NUOC_N[k]} · {NUOC_D[k]} kg/m³
              </option>
            ))}
          </select>
        </label>
        <label>
          Vật liệu{' '}
          <select value={L.mat} onChange={e => patch({ mat: e.target.value })}>
            {Object.keys(LAB_MAT).map(k => (
              <option key={k} value={k}>
                {LAB_MAT[k][0]} · {LAB_MAT[k][1]} kg/m³
              </option>
            ))}
          </select>
        </label>
        <button className="btn ghost sm" onClick={record}>
          Ghi số liệu
        </button>
      </div>
    </>
  );
}

/* ---------- bàn 4 · nhiệt ---------- */
function HeatBench({ L, onNotice }: { L: LabState; onNotice: (s: string) => void }) {
  const h = heatSolve(L);
  const hotQ = h.hot === 1 ? h.Q1 : h.Q2;
  const coldQ = h.hot === 1 ? h.Q2 : h.Q1;
  const ratio = hotQ > 0 ? (coldQ / hotQ) * 100 : 100;
  const mix = () => {
    patch({ mixed: true });
    onNotice('Đã đổ chung · nhiệt độ cân bằng ' + float(heatSolve({ ...L, mixed: true }).teq, 1) + '°C');
  };
  const record = () => {
    if (!L.mixed) {
      onNotice('Bấm “Đổ chung” trước khi ghi');
      return;
    }
    labAddLog('heat', [
      'm₁=' + float(L.m1 * 1000, 0) + ' g',
      't₁=' + L.t1 + '°C',
      'm₂=' + float(L.m2 * 1000, 0) + ' g',
      't₂=' + L.t2 + '°C',
      't=' + float(h.teq, 1) + '°C',
      'Q=' + float(h.Q / 1000, 1) + ' kJ',
    ]);
    onNotice('Đã ghi vào sổ thí nghiệm');
  };
  const changed = (p: Partial<LabState>) => patch({ ...p, mixed: false });
  return (
    <>
      <div className="lab-grid">
        <div className="lab-stage">
          <div className="lab-title">
            <span className="kicker">Bàn 04 · Nhiệt</span>
            <div className="lab-modes">
              <span className="lab-tag">nhiệt lượng kế lý tưởng</span>
            </div>
          </div>
          <svg className="lab-svg" viewBox="130 20 480 390" role="img" aria-label="Nhiệt lượng kế" dangerouslySetInnerHTML={{ __html: heatBenchSvg(L) }} />
          <div className="lab-hint">
            Đặt khối lượng và nhiệt độ hai lượng nước, bấm <b>Đổ chung</b> để xem nhiệt độ cân bằng và kiểm tra Q toả = Q thu.
          </div>
        </div>
        <aside className="lab-side">
          <div className="lab-panel">
            <span className="kicker">Kết quả</span>
            <div className="lab-read">
              <div>
                <b>{L.mixed ? float(h.teq, 1) : '—'}</b>
                <span>°C · cân bằng</span>
              </div>
              <div>
                <b>{L.mixed ? float(h.Q / 1000, 1) : '—'}</b>
                <span>kJ · Q trao đổi</span>
              </div>
              <div>
                <b>{float(Math.abs(L.t1 - L.t2), 0)}</b>
                <span>°C · chênh lệch</span>
              </div>
            </div>
            {L.mixed ? (
              <div className="qbars">
                <div className="qbar">
                  <span>Q toả (nước {h.hot === 1 ? 'nóng' : 'nguội'})</span>
                  <i style={{ width: '100%' }} />
                  <b>{float(hotQ / 1000, 1)} kJ</b>
                </div>
                <div className="qbar thu">
                  <span>Q thu (nước {h.hot === 1 ? 'nguội' : 'nóng'})</span>
                  <i style={{ width: `${ratio}%` }} />
                  <b>{float(coldQ / 1000, 1)} kJ</b>
                </div>
                <p className="qnote">Q toả = Q thu — nhiệt lượng kế lí tưởng không hao phí. Thực tế Q thu luôn nhỏ hơn vì cốc và môi trường hấp thụ một phần.</p>
                <div className="lab-formula">
                  t = (m₁t₁ + m₂t₂)/(m₁ + m₂) = {float(h.teq, 2)} °C
                </div>
                <div className="lab-formula">
                  Q toả = Q thu = m·c·Δt = <b>{float(h.Q / 1000, 1)} kJ</b>
                </div>
              </div>
            ) : (
              <div className="lab-note">Trước khi trộn, hai lượng nước tách riêng — chưa có cân bằng nhiệt.</div>
            )}
          </div>
          <Sheet
            title="Xác định nhiệt độ cân bằng"
            aim="Trộn hai lượng nước khác nhiệt độ, đo nhiệt độ cân bằng và kiểm tra phương trình cân bằng nhiệt."
            tools="nhiệt lượng kế, nhiệt kế, cốc chia độ, nước nóng, nước nguội."
            steps={[
              'Đong m₁, đo t₁; đong m₂, đo t₂.',
              'Đổ m₂ vào nhiệt lượng kế rồi từ từ đổ m₁, khuấy nhẹ.',
              'Theo dõi nhiệt kế đến khi cột thuỷ ngân đứng yên, ghi t.',
              'So t đo được với t tính theo công thức, giải thích sai lệch do hao phí và nhiệt dung của cốc.',
            ]}
            ask="Vì sao phải khuấy khi trộn? Để nhiệt độ đồng đều trong toàn khối nước, nếu không nhiệt kế chỉ nhiệt độ cục bộ."
          />
        </aside>
      </div>
      <div className="lab-ctl">
        <span className="lab-ctl-h">Bảng điều khiển</span>
        <Slider label="m₁" min={50} max={600} step={10} value={Math.round(L.m1 * 1000)} shown={`${float(L.m1 * 1000, 0)} g`} onChange={v => changed({ m1: v / 1000 })} />
        <Slider label="t₁" min={5} max={95} step={1} value={L.t1} shown={`${L.t1}°C`} onChange={v => changed({ t1: v })} />
        <Slider label="m₂" min={50} max={600} step={10} value={Math.round(L.m2 * 1000)} shown={`${float(L.m2 * 1000, 0)} g`} onChange={v => changed({ m2: v / 1000 })} />
        <Slider label="t₂" min={5} max={95} step={1} value={L.t2} shown={`${L.t2}°C`} onChange={v => changed({ t2: v })} />
        <button className="btn sm" onClick={mix}>
          Đổ chung
        </button>
        <button className="btn ghost sm" onClick={record}>
          Ghi số liệu
        </button>
      </div>
    </>
  );
}

/* ---------- trang ---------- */
export function Lab() {
  const L = useLab();
  const [notice, setNotice] = useState<string | null>(null);

  const setTab = (st: LabTab) => {
    setNotice(null);
    patch({ st });
  };

  // Kéo trực tiếp trên hình: con chạy biến trở, cây nến, tấm màn; bấm khoá K.
  const onStagePointer = (e: RPointerEvent<HTMLDivElement>) => {
    const host = e.currentTarget;
    const target = (e.target as Element).closest('[data-drag],[data-act]');
    if (!target) return;
    if (target.getAttribute('data-act') === 'switch') {
      patch({ sw: !labStore.get().sw });
      return;
    }
    const kind = target.getAttribute('data-drag');
    if (!kind) return;
    e.preventDefault();
    const start = e.clientX;
    const v0 = kind === 'obj' ? labStore.get().dObj : kind === 'scr' ? labStore.get().dScr : labStore.get().Rv;
    const move = (ev: PointerEvent) => {
      const svg = host.querySelector('svg.lab-svg');
      if (!svg) return;
      const box = svg.getBoundingClientRect();
      if (box.width === 0) return;
      const vb = (svg as SVGSVGElement).viewBox.baseVal;
      if (kind === 'knob') {
        // Hệ toạ độ hình biến trở: viewBox rộng 610 từ x = 64; con chạy đi từ 354 (0 Ω) tới 492 (20 Ω).
        const x = vb.x + (ev.clientX - box.left) * (vb.width / box.width);
        const rv = clamp(((x - 354) * 20) / 138, 0, 20);
        patch({ Rv: Math.round(rv * 2) / 2 });
        return;
      }
      const k = box.width / vb.width;
      const dx = (ev.clientX - start) / k;
      if (kind === 'obj') patch({ dObj: Math.round(clamp(v0 - dx, 8, 70)) });
      else if (kind === 'scr') patch({ dScr: Math.round(clamp(v0 + dx, 6, 90)) });
    };
    const up = () => {
      document.removeEventListener('pointermove', move);
      document.removeEventListener('pointerup', up);
    };
    document.addEventListener('pointermove', move);
    document.addEventListener('pointerup', up);
  };

  return (
    <section className="page wide lab-page">
      <nav className="crumbs">
        <a href={href.hub()}>Vật lí</a> <span>/</span> <span>Phòng thí nghiệm</span>
      </nav>
      <header className="page-head">
        <h1>Phòng thí nghiệm ảo · 4 bàn thực hành</h1>
        <p className="muted">
          Dựng bằng hình vẽ, đo bằng số thật. Kéo trực tiếp trên hình: con chạy biến trở, cây nến, tấm màn. Mỗi bàn có phiếu thực hành, số liệu ghi lại được và phần kiểm tra
          công thức ngay dưới.
        </p>
      </header>
      <div className="lab-tabs">
        {LAB_TABS.map(([k, t, s]) => (
          <button key={k} className={L.st === k ? 'on' : ''} onClick={() => setTab(k)}>
            <b>{t}</b>
            <span>{s}</span>
          </button>
        ))}
      </div>
      <div onPointerDown={onStagePointer}>
        {L.st === 'dc' && <DcBench L={L} onNotice={setNotice} />}
        {L.st === 'opt' && <OptBench L={L} onNotice={setNotice} />}
        {L.st === 'arch' && <ArchBench L={L} onNotice={setNotice} />}
        {L.st === 'heat' && <HeatBench L={L} onNotice={setNotice} />}
      </div>
      <p className="ok-msg lab-notice" role="status">
        {notice ?? ''}
      </p>
      <Notebook L={L} onNotice={setNotice} />
    </section>
  );
}
