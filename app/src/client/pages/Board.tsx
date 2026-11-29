import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type MouseEvent as RMouseEvent,
  type PointerEvent as RPointerEvent,
  type ReactNode,
} from 'react';
import { createPortal } from 'react-dom';
import { href } from '../router';
import { boardStore, calcStore, useBoard } from '../lib/stores';
import {
  CIR_GEN,
  CIR_KIND,
  CIR_KIND_ORDER,
  cirFindParent,
  cirFull,
  cirLeaves,
  cirParseFormula,
  cirSeries,
  cirLeaf,
  cirSolve,
  cirStr,
  deleteNode,
  insertNew,
  moveLeaf,
  moveSibling,
  parseBoard,
  setKind,
  setLeafValue,
  tidy,
  toggleSwitch,
  type CirKind,
  type CirModel,
  type GenKind,
  type OpResult,
  type Target,
} from '../lib/board/model';
import { bdNum, boardSvg, toolIcon, type BoardGeo, type RungItem } from '../lib/board/svg';

const SAMPLES = ['R1 // R2 nt R3', '(R1 nt R2) // R3', 'R1 // (R2 nt R3)', 'R1 nt R2 nt R3', '(R1 // R2) nt (R3 // R4)'];

// Lịch sử hoàn tác giữ trong bộ nhớ của trang (không lưu), giống bản cũ.
const hist: string[] = [];
const future: string[] = [];
function pushHist(cur: CirModel): void {
  hist.push(JSON.stringify(cur));
  if (hist.length > 40) hist.shift();
  future.length = 0;
}

interface Drag {
  mode: 'new' | 'move';
  kind: CirKind;
  label: string;
  leafId?: string;
  x0: number;
  y0: number;
  moved: boolean;
  ghost: HTMLDivElement;
  onMove: (e: PointerEvent) => void;
  onUp: (e: PointerEvent) => void;
}

/** Ô số: giữ chuỗi đang gõ (để gõ “1,” không bị đổi ngay), đồng bộ lại khi giá trị đổi từ ngoài. */
function NumInput(props: { value: number; onCommit: (n: number) => void; step?: string; min?: number; max?: number; onFocus?: () => void; id?: string }) {
  const [text, setText] = useState(String(props.value));
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (document.activeElement !== ref.current) setText(String(props.value));
  }, [props.value]);
  return (
    <input
      id={props.id}
      ref={ref}
      type="number"
      step={props.step ?? 'any'}
      min={props.min}
      max={props.max}
      value={text}
      onFocus={props.onFocus}
      onChange={e => {
        setText(e.target.value);
        const n = parseFloat(e.target.value.replace(',', '.'));
        if (Number.isFinite(n)) props.onCommit(n);
      }}
    />
  );
}

export function Board() {
  const model = useBoard();
  const [sel, setSel] = useState<string | null>(null);
  const [popId, setPopId] = useState<string | null>(null);
  const [draft, setDraft] = useState<string | null>(null);
  const [err, setErr] = useState('');
  const [msg, setMsg] = useState('');
  const [trashOn, setTrashOn] = useState(false);
  const [pop, setPop] = useState<{ left: number; top: number } | null>(null);

  const canvasRef = useRef<HTMLDivElement>(null);
  const boardRef = useRef<HTMLDivElement>(null);
  const trashRef = useRef<HTMLDivElement>(null);
  const caretRef = useRef<HTMLDivElement>(null);
  const popRef = useRef<HTMLDivElement>(null);
  const geoRef = useRef<BoardGeo | null>(null);
  const dragRef = useRef<Drag | null>(null);
  const focusPopRef = useRef(false);
  const formulaSnapRef = useRef(false);
  const selRef = useRef<string | null>(sel);
  selRef.current = sel;

  const sol = cirSolve(model.root, model.U, model.r);
  const { svg, geo } = boardSvg(model, sol, sel);
  geoRef.current = geo;

  const flashTimer = useRef<number>(0);
  const flash = (text: string) => {
    setMsg(text);
    window.clearTimeout(flashTimer.current);
    flashTimer.current = window.setTimeout(() => setMsg(''), 2600);
  };

  /** Áp một thao tác lên mô hình. Mặc định đóng bảng sửa nhanh; `keepPop` giữ lại. */
  const apply = (fn: (m: CirModel) => OpResult, opt: { keepPop?: boolean } = {}) => {
    const cur = boardStore.get();
    const r = fn(cur);
    pushHist(cur);
    boardStore.set(r.model);
    setSel(r.sel);
    if (!opt.keepPop) setPopId(null);
    if (r.msg) flash(r.msg);
  };

  const openPop = (id: string) => {
    setSel(id);
    setPopId(id);
  };
  const closePop = () => {
    setPopId(null);
    setSel(null);
  };

  const undo = () => {
    const prev = hist.pop();
    if (prev === undefined) return flash('Không còn gì để hoàn tác');
    future.push(JSON.stringify(boardStore.get()));
    boardStore.set(parseBoard(JSON.parse(prev)));
    closePop();
  };
  const redo = () => {
    const next = future.pop();
    if (next === undefined) return flash('Không có bước nào để làm lại');
    hist.push(JSON.stringify(boardStore.get()));
    boardStore.set(parseBoard(JSON.parse(next)));
    closePop();
  };

  /* ---------- công thức ---------- */
  const shownFormula = draft ?? cirStr(model.root);
  const tryFormula = (text: string, commitDraft: boolean) => {
    try {
      const p = cirParseFormula(text);
      const cur = boardStore.get();
      if (!formulaSnapRef.current) {
        pushHist(cur);
        formulaSnapRef.current = true;
      }
      boardStore.set({ ...cur, U: p.U, r: p.r, root: p.root });
      setErr('');
      if (commitDraft) setDraft(null);
      setSel(null);
      setPopId(null);
    } catch (e) {
      setErr('⚠ ' + (e instanceof Error ? e.message : 'Công thức chưa đúng'));
    }
  };

  /* ---------- vị trí bảng sửa nhanh ---------- */
  useLayoutEffect(() => {
    if (!popId) {
      setPop(null);
      return;
    }
    const el = canvasRef.current?.querySelector(`[data-leaf="${popId}"]`);
    if (!el) {
      setPop(null);
      return;
    }
    const r = el.getBoundingClientRect();
    const pw = popRef.current?.offsetWidth ?? 262;
    const ph = popRef.current?.offsetHeight ?? 220;
    const left = Math.min(r.left, window.innerWidth - pw - 10);
    let top = r.bottom + 8;
    if (top + ph > window.innerHeight - 10) top = Math.max(10, r.top - ph - 8);
    setPop({ left: Math.max(10, left), top });
  }, [popId, model]);

  useEffect(() => {
    if (pop && focusPopRef.current) {
      focusPopRef.current = false;
      const input = document.getElementById('bdVn') as HTMLInputElement | null;
      input?.focus();
      input?.select();
    }
  }, [pop]);

  /* ---------- phím tắt và bấm ra ngoài để đóng bảng ---------- */
  useEffect(() => {
    const onDocDown = (e: PointerEvent) => {
      const t = e.target as Element | null;
      if (!popRef.current || !t) return;
      if (popRef.current.contains(t) || t.closest?.('[data-leaf]') || t.closest?.('.bd-tool')) return;
      if (popId) closePop();
    };
    document.addEventListener('pointerdown', onDocDown, true);
    return () => document.removeEventListener('pointerdown', onDocDown, true);
  }, [popId]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tgt = e.target as Element | null;
      if (tgt && /INPUT|TEXTAREA|SELECT/.test(tgt.tagName)) return;
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        if (e.shiftKey) redo();
        else undo();
      } else if ((e.key === 'Delete' || e.key === 'Backspace') && selRef.current) {
        e.preventDefault();
        const id = selRef.current;
        apply(m => deleteNode(m, id));
      } else if (e.key === 'Escape') {
        closePop();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
    // apply/undo/redo chỉ dùng kho và setter ổn định.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* ---------- kéo thả ---------- */
  const inBoard = (x: number, y: number): boolean => {
    const r = boardRef.current?.getBoundingClientRect();
    return !!r && x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
  };
  const svgPoint = (x: number, y: number): { x: number; y: number; ctm: DOMMatrix } | null => {
    const svgEl = canvasRef.current?.querySelector('svg');
    if (!svgEl) return null;
    const ctm = svgEl.getScreenCTM();
    if (!ctm) return null;
    const p = svgEl.createSVGPoint();
    p.x = x;
    p.y = y;
    const q = p.matrixTransform(ctm.inverse());
    return { x: q.x, y: q.y, ctm };
  };

  const hitTest = (x: number, y: number, trashActive: boolean): Target => {
    if (trashActive) {
      const r = trashRef.current?.getBoundingClientRect();
      if (r && x >= r.left && x <= r.right && y >= r.top && y <= r.bottom) return { mode: 'trash' };
    }
    const sp = svgPoint(x, y);
    const g = geoRef.current;
    if (!sp || !g || !inBoard(x, y)) return { mode: 'out' };
    let best: Target | null = null;
    let bestDy = 1e9;
    for (const rg of g.rungs) {
      const band = Math.abs(sp.y - (rg.y + rg.h / 2));
      if (band > rg.h / 2 + 22) continue;
      if (sp.x < rg.x - 70 || sp.x > rg.x + rg.w + 70) continue;
      if (band > bestDy) continue;
      let pick: RungItem | null = null;
      let dist = 1e9;
      for (const it of rg.items) {
        const d = Math.abs(sp.x - (it.x + it.w / 2));
        if (d < dist) {
          dist = d;
          pick = it;
        }
      }
      bestDy = band;
      if (pick) {
        const before = sp.x < pick.x + pick.w / 2;
        best = { mode: 'item', chainId: rg.chainId, index: pick.index + (before ? 0 : 1), itemId: pick.id };
      } else {
        best = { mode: 'rung', chainId: rg.chainId, index: 1e9 };
      }
    }
    return best ?? { mode: 'new' };
  };

  const showCaret = (t: Target | null, moved: boolean) => {
    const caret = caretRef.current;
    if (!caret) return;
    const hide = () => {
      caret.style.display = 'none';
    };
    const svgEl = canvasRef.current?.querySelector('svg');
    const g = geoRef.current;
    if (!t || !moved || t.mode === 'out' || t.mode === 'trash' || !svgEl || !g) return hide();
    const ctm = svgEl.getScreenCTM();
    if (!ctm) return hide();
    const pt = (x: number, y: number) => {
      const p = svgEl.createSVGPoint();
      p.x = x;
      p.y = y;
      return p.matrixTransform(ctm);
    };
    let q: { x: number; y: number };
    let h: number;
    if (t.mode === 'item') {
      const rg = g.rungs.find(r => r.chainId === t.chainId);
      const it = rg?.items.find(i => i.id === t.itemId);
      if (!it) return hide();
      q = pt(t.index <= it.index ? it.x - 2 : it.x + it.w + 2, it.cy);
      h = Math.max(40, it.h);
    } else if (t.mode === 'rung') {
      const rg = g.rungs.find(r => r.chainId === t.chainId);
      if (!rg) return hide();
      q = pt(rg.x + rg.w + 4, rg.y + rg.h / 2);
      h = rg.h;
    } else {
      q = pt(g.x0 + g.rootBox.w / 2, g.y0 + g.rootBox.h + 34);
      h = 34;
    }
    caret.style.display = 'block';
    caret.style.left = q.x - 1 + 'px';
    caret.style.top = q.y - h / 2 + 'px';
    caret.style.height = h + 'px';
  };

  const endDrag = () => {
    const d = dragRef.current;
    if (!d) return;
    d.ghost.remove();
    dragRef.current = null;
    document.body.classList.remove('bd-dragging');
    setTrashOn(false);
    if (caretRef.current) caretRef.current.style.display = 'none';
    window.removeEventListener('pointermove', d.onMove);
    window.removeEventListener('pointerup', d.onUp);
    window.removeEventListener('pointercancel', d.onUp);
  };

  const firstRungId = (): string => geoRef.current?.rungs[0]?.chainId ?? '';

  const startDrag = (e: { clientX: number; clientY: number }, info: { mode: 'new' | 'move'; kind: CirKind; label: string; leafId?: string }) => {
    if (dragRef.current) endDrag();
    const ghost = document.createElement('div');
    ghost.className = 'bd-ghost';
    ghost.innerHTML = toolIcon(info.kind) + `<span>${info.label}</span>`;
    document.body.appendChild(ghost);
    const moveGhost = (x: number, y: number) => {
      ghost.style.left = x + 'px';
      ghost.style.top = y + 'px';
    };
    const onMove = (ev: PointerEvent) => {
      const d = dragRef.current;
      if (!d) return;
      if (Math.hypot(ev.clientX - d.x0, ev.clientY - d.y0) > 5) d.moved = true;
      moveGhost(ev.clientX, ev.clientY);
      const canTrash = d.moved && d.mode === 'move' && inBoard(ev.clientX, ev.clientY);
      setTrashOn(canTrash);
      const t = hitTest(ev.clientX, ev.clientY, canTrash);
      showCaret(t, d.moved);
    };
    const onUp = (ev: PointerEvent) => {
      const d = dragRef.current;
      if (!d) return;
      const trashActive = d.moved && d.mode === 'move' && inBoard(ev.clientX, ev.clientY);
      const t = hitTest(ev.clientX, ev.clientY, trashActive);
      if (!d.moved) {
        endDrag();
        if (d.mode === 'move' && d.leafId) openPop(d.leafId);
        else if (d.mode === 'new') {
          const kind = d.kind;
          apply(m => insertNew(m, kind, { mode: 'rung', chainId: firstRungId(), index: 1e9 }));
        }
        return;
      }
      if (t.mode === 'trash') {
        endDrag();
        if (d.mode === 'move' && d.leafId) {
          const id = d.leafId;
          apply(m => deleteNode(m, id));
        }
        return;
      }
      endDrag();
      if (t.mode !== 'item' && t.mode !== 'rung' && t.mode !== 'new') return;
      if (d.mode === 'new') {
        const kind = d.kind;
        apply(m => insertNew(m, kind, t));
      } else if (d.leafId) {
        const id = d.leafId;
        apply(m => moveLeaf(m, id, t));
      }
    };
    dragRef.current = { ...info, x0: e.clientX, y0: e.clientY, moved: false, ghost, onMove, onUp };
    moveGhost(e.clientX, e.clientY);
    document.body.classList.add('bd-dragging');
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
  };

  const onCanvasDown = (e: RPointerEvent<HTMLDivElement>) => {
    const g = (e.target as Element).closest('[data-leaf]');
    if (!g) return;
    const id = g.getAttribute('data-leaf') ?? '';
    const hit = cirFindParent(boardStore.get().root, id);
    if (!hit || hit.node.t !== 'e') return;
    e.preventDefault();
    startDrag(e.nativeEvent, { mode: 'move', leafId: id, kind: hit.node.k, label: hit.node.name });
  };
  const onCanvasDouble = (e: RMouseEvent<HTMLDivElement>) => {
    const g = (e.target as Element).closest('[data-leaf]');
    if (!g) return;
    e.preventDefault();
    focusPopRef.current = true;
    openPop(g.getAttribute('data-leaf') ?? '');
  };

  /* ---------- lưu, xuất ---------- */
  const exportSvg = () => {
    const el = canvasRef.current?.querySelector('svg');
    if (!el) return;
    const clone = el.cloneNode(true) as SVGElement;
    clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    clone.setAttribute('width', '900');
    clone.setAttribute('height', String(Math.round(900 * ((geo.H || 1) / (geo.W || 1)))));
    const css = `text{font-family:'JetBrains Mono',ui-monospace,monospace}
.bd-name{font-size:10px;fill:#6b6a63}.bd-val{font-size:9.5px;fill:#b3402f}
.bd-letter{font-size:11px;fill:#17150f;font-weight:600}.bd-src{font-size:10px;fill:#17150f}
.bd-plate{font-size:9px;fill:#6b6a63}.bd-warn{font-size:10px;fill:#b3402f}
.bd-cur{display:none}.bd-hit{display:none}`;
    clone.insertAdjacentHTML('afterbegin', `<style>${css}</style>`);
    const text = new XMLSerializer().serializeToString(clone);
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([text], { type: 'image/svg+xml' }));
    a.download = 'mach-' + Date.now() + '.svg';
    a.click();
    window.setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    flash('Đã tải hình SVG');
  };

  const saveBook = () => {
    const cur = boardStore.get();
    const s = cirSolve(cur.root, cur.U, cur.r);
    const n = cirLeaves(cur.root).length;
    calcStore.set(prev => ({
      ...prev,
      book: [
        {
          id: 'board',
          name: 'Bảng mạch · ' + n + ' linh kiện',
          vals: { U: String(cur.U), r: String(cur.r), R: String(s.Req) },
          out: cirStr(cur.root) + ' — R_tđ = ' + bdNum(s.Req) + ' Ω · I = ' + bdNum(s.I) + ' A',
          at: Date.now(),
        },
        ...prev.book,
      ].slice(0, 30),
    }));
    flash('Đã lưu vào phiếu của tôi');
  };

  /* ---------- nguồn ---------- */
  const setGen = (k: GenKind) => {
    const cur = boardStore.get();
    pushHist(cur);
    const g = { ...cur.gen, kind: k };
    let U = cur.U;
    let r = cur.r;
    if (k === 'pin') {
      U = 1.5;
      r = 0.2;
    }
    if (k === 'battery') {
      U = +(1.5 * g.n).toFixed(2);
      r = +(0.2 * g.n).toFixed(2);
    }
    if (k === 'supply') {
      U = Math.min(24, U || 12);
      r = 0;
    }
    if (k === 'ac') {
      U = 12;
      r = 0;
    }
    boardStore.set({ ...cur, gen: g, U, r });
    flash(CIR_GEN[k].name + ' · U = ' + bdNum(U) + ' V');
  };

  const cells = sol.rows.filter(r => r.k !== 'V');
  const probeRows = cirLeaves(model.root)
    .filter(l => l.probe && l.k !== 'V')
    .map(l => ({ id: 'pv_' + l.id, name: 'V kế ' + l.name, k: 'V' as CirKind, R: Infinity, U: sol.byId[l.id]?.U ?? 0, I: 0, P: 0 }));
  const tableRows = [...cells, ...probeRows];

  const notes: ReactNode[] = [];
  if (sol.open) notes.push('Mạch hở: có công tắc mở hoặc vôn kế mắc nối tiếp nên dòng điện bằng 0.');
  if (sol.shorted) notes.push('Ngắn mạch: điện trở tương đương bằng 0 — thực tế sẽ cháy nguồn, đừng làm thật.');
  const overload: ReactNode[] = [];
  for (const l of cirLeaves(model.root)) {
    if (l.k !== 'L') continue;
    const rr = sol.byId[l.id];
    if (rr && Math.abs(rr.U) > 1.15 * 6)
      overload.push(
        <>
          <b>{l.name}</b> chịu {bdNum(rr.U)} V — quá định mức 6 V, bóng dễ cháy.
        </>,
      );
  }

  const popHit = popId ? cirFindParent(model.root, popId) : null;
  const popNode = popHit && popHit.node.t === 'e' ? popHit.node : null;

  const kpis = [
    { l: 'R tương đương', v: sol.Req, u: 'Ω' },
    { l: 'I toàn mạch', v: sol.I, u: 'A' },
    { l: 'U hai đầu mạch', v: sol.Uext, u: 'V' },
    { l: 'Công suất', v: sol.P, u: 'W' },
  ];

  const gen = model.gen;

  return (
    <section className="page wide bd-page">
      <nav className="crumbs">
        <a href={href.hub()}>Vật lí</a> <span>/</span> <a href={href.calc()}>Máy giải</a> <span>/</span> <span>Bảng mạch</span>
      </nav>
      <header className="page-head">
        <h1>Bảng mạch · gõ công thức hay kéo thả</h1>
        <p className="muted">
          Gõ như trong vở — <b>nt</b> là nối tiếp, <b>//</b> là song song, ngoặc tròn để nhóm, U= và r= cho nguồn. Hoặc kéo linh kiện từ ô bên trái thả vào bảng; bấm vào linh kiện để sửa giá trị ngay trên hình.
        </p>
      </header>

      <div className="bd-formula">
        <div className="kicker">Công thức mạch</div>
        <div className={`bd-fbox${err ? ' err' : ''}`}>
          <input
            id="bdF"
            value={shownFormula}
            spellCheck={false}
            autoComplete="off"
            autoCapitalize="off"
            placeholder="R1 // R2 nt R3"
            aria-label="Công thức mạch điện"
            onFocus={() => {
              formulaSnapRef.current = false;
            }}
            onBlur={() => {
              setDraft(null);
              formulaSnapRef.current = false;
            }}
            onChange={e => {
              setDraft(e.target.value);
              tryFormula(e.target.value, false);
            }}
            onKeyDown={e => {
              if (e.key === 'Enter') {
                e.preventDefault();
                tryFormula((e.target as HTMLInputElement).value, true);
                (e.target as HTMLInputElement).blur();
              }
            }}
          />
          <button
            className="btn sm"
            onClick={() => {
              tryFormula(draft ?? cirStr(model.root), true);
            }}
          >
            Vẽ
          </button>
        </div>
        <div className="bd-hint">
          <span className="bd-read">
            Máy hiểu: <b>{cirFull(model.root)}</b>
          </span>
          <span className="bd-eg">
            Thử:{' '}
            {SAMPLES.map(s => (
              <button
                key={s}
                onClick={() => {
                  setDraft(null);
                  tryFormula(s, true);
                }}
              >
                {s}
              </button>
            ))}
          </span>
        </div>
        <div className="bd-err" role="status">
          {err}
        </div>
      </div>

      <div className="bd-grid">
        <aside className="bd-pal" aria-label="Hộp linh kiện">
          <div className="kicker">Kéo xuống bảng</div>
          <div className="bd-tools">
            {CIR_KIND_ORDER.map(k => (
              <button
                key={k}
                className="bd-tool"
                title={`Kéo ${CIR_KIND[k].label.toLowerCase()} vào bảng`}
                onPointerDown={e => {
                  e.preventDefault();
                  startDrag(e.nativeEvent, { mode: 'new', kind: k, label: CIR_KIND[k].label });
                }}
                onClick={e => {
                  // Bàn phím (Enter): thêm vào cuối nhánh đầu.
                  if (e.detail !== 0) return;
                  apply(m => insertNew(m, k, { mode: 'rung', chainId: firstRungId(), index: 1e9 }));
                }}
              >
                <span dangerouslySetInnerHTML={{ __html: toolIcon(k) }} />
                <span>{CIR_KIND[k].label}</span>
              </button>
            ))}
          </div>

          <div className="kicker" style={{ marginTop: 16 }}>
            Nguồn điện
          </div>
          <div className="bd-gens">
            {(Object.keys(CIR_GEN) as GenKind[]).map(k => (
              <button key={k} className={gen.kind === k ? 'on' : ''} title={CIR_GEN[k].note} onClick={() => setGen(k)}>
                {CIR_GEN[k].name}
              </button>
            ))}
          </div>
          <label className="bd-field">
            <span>U</span>
            <NumInput
              id="bdU"
              value={model.U}
              min={0}
              onCommit={n => {
                const cur = boardStore.get();
                boardStore.set({ ...cur, U: Math.max(0, n) });
              }}
            />
            <i>V</i>
          </label>
          <label className="bd-field">
            <span>r</span>
            <NumInput
              id="bdRin"
              value={model.r}
              min={0}
              onCommit={n => {
                const cur = boardStore.get();
                boardStore.set({ ...cur, r: Math.max(0, n) });
              }}
            />
            <i>Ω</i>
          </label>
          <div className="bd-genx">
            {gen.kind === 'battery' && (
              <>
                <label className="bd-field">
                  <span>n</span>
                  <NumInput
                    value={gen.n}
                    step="1"
                    min={1}
                    max={6}
                    onCommit={n => {
                      const cur = boardStore.get();
                      const k = Math.max(1, Math.min(6, Math.round(n || 1)));
                      boardStore.set({ ...cur, gen: { ...cur.gen, n: k }, U: +(1.5 * k).toFixed(2) });
                    }}
                  />
                  <i>pin</i>
                </label>
                <p className="bd-gentip">
                  {gen.n} pin nối tiếp ⇒ {bdNum(1.5 * gen.n)} V. Đổi n là U tự nhảy theo.
                </p>
              </>
            )}
            {gen.kind === 'ac' && (
              <>
                <label className="bd-field">
                  <span>f</span>
                  <NumInput
                    value={gen.f}
                    step="1"
                    min={1}
                    max={100}
                    onCommit={n => {
                      const cur = boardStore.get();
                      boardStore.set({ ...cur, gen: { ...cur.gen, f: Math.max(1, Math.min(100, Math.round(n || 50))) } });
                    }}
                  />
                  <i>Hz</i>
                </label>
                <p className="bd-gentip">Điện xoay chiều: số đo là giá trị hiệu dụng, đèn sáng nhấp nháy theo tần số.</p>
              </>
            )}
            {gen.kind === 'pin' && <p className="bd-gentip">Một pin 1,5 V. Muốn nhiều pin thì chọn “Bộ pin”.</p>}
            {gen.kind === 'supply' && (
              <p className="bd-gentip">Vặn U từ 0 đến 24 V, r từ 0 đến 2 Ω — đúng như nguồn trong phòng thực hành.</p>
            )}
          </div>
          <div className="bd-tips">
            Mẹo: kéo <b>V</b> thả lên một điện trở để mắc vôn kế song song. Bấm vào công tắc để đóng/mở.
          </div>
        </aside>

        <div className="bd-stage">
          <div className="bd-board" ref={boardRef}>
            <div
              ref={canvasRef}
              className="bd-canvas"
              onPointerDown={onCanvasDown}
              onDoubleClick={onCanvasDouble}
              dangerouslySetInnerHTML={{ __html: svg }}
            />
            <div ref={trashRef} className={`bd-trash${trashOn ? ' on' : ''}`} aria-hidden="true">
              <svg viewBox="0 0 24 24" width="18" height="18">
                <path d="M5 7h14M10 7V5h4v2M7 7l1 13h8l1-13" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
              </svg>
              <span>Thả để xoá</span>
            </div>
          </div>
          <div className="bd-toolbar">
            <button className="bd-btn" onClick={undo} title="Hoàn tác (Ctrl+Z)">
              ↶ Hoàn tác
            </button>
            <button className="bd-btn" onClick={redo} title="Làm lại">
              ↷
            </button>
            <button
              className="bd-btn"
              onClick={() => {
                const cur = boardStore.get();
                pushHist(cur);
                boardStore.set({ ...cur, root: cirSeries([cirLeaf('R', 10, 'R1')]) });
                closePop();
                flash('Đã xoá về một điện trở');
              }}
            >
              Xoá hết
            </button>
            <button
              className="bd-btn"
              title="Tự căn lại sơ đồ cho gọn"
              onClick={() => {
                const cur = boardStore.get();
                pushHist(cur);
                const next = tidy(cur);
                boardStore.set(next);
                closePop();
                flash('Đã căn lại: ' + cirLeaves(next.root).length + ' linh kiện, tên đánh lại từ đầu');
              }}
            >
              Tự căn lại
            </button>
            <span className="bd-sp" />
            <button className="bd-btn" onClick={exportSvg}>
              Tải hình SVG
            </button>
            <button className="bd-btn" onClick={saveBook}>
              Lưu vào phiếu
            </button>
            <a className="bd-btn" href="#/builder" title="Dựng mạch lồng nhau không giới hạn độ sâu">
              Mạch lồng nhau →
            </a>
          </div>
          {msg && (
            <p className="bd-msg" role="status">
              {msg}
            </p>
          )}
        </div>
      </div>

      <div className="bd-outs">
        {kpis.map(o => (
          <div className="bd-kpi" key={o.l}>
            <span>{o.l}</span>
            <b>
              {Number.isFinite(o.v) ? bdNum(o.v) : '∞'}
              <i>{o.u}</i>
            </b>
          </div>
        ))}
      </div>

      <div className="bd-tablewrap">
        <div className="kicker">Từng linh kiện</div>
        <div className="tbl-wrap">
          <table className="tbl">
            <thead>
              <tr>
                <th>Linh kiện</th>
                <th>R (Ω)</th>
                <th>I (A)</th>
                <th>U (V)</th>
                <th>P (W)</th>
                <th>Số chỉ</th>
              </tr>
            </thead>
            <tbody>
              {tableRows.map(r => (
                <tr key={r.id}>
                  <td>
                    <b>{r.name}</b> <span className="bd-kind">{CIR_KIND[r.k].short}</span>
                  </td>
                  <td className="mono">{Number.isFinite(r.R) ? bdNum(r.R) : '∞'}</td>
                  <td className="mono">{bdNum(r.I)}</td>
                  <td className="mono">{bdNum(r.U)}</td>
                  <td className="mono">{bdNum(r.P)}</td>
                  <td className="mono">{r.k === 'A' ? bdNum(r.I) + ' A' : r.k === 'V' ? bdNum(r.U) + ' V' : '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="bd-notes">
        {[...notes, ...overload].map((n, i) => (
          <p className="bd-note" key={i}>
            {n}
          </p>
        ))}
      </div>

      <div ref={caretRef} className="bd-caret" style={{ display: 'none' }} />

      {popNode &&
        pop &&
        createPortal(
          <div ref={popRef} className="bd-pop" style={{ left: pop.left, top: pop.top }} id="bdPop">
            <div className="bd-pop-h">
              <b>{popNode.name}</b>
              <span>{CIR_KIND[popNode.k].label}</span>
              <button className="bd-x" aria-label="Đóng" onClick={closePop}>
                ×
              </button>
            </div>
            <div className="bd-kinds">
              {CIR_KIND_ORDER.map(k => (
                <button
                  key={k}
                  className={k === popNode.k ? 'on' : ''}
                  onClick={() => {
                    if (k === popNode.k) return;
                    const id = popNode.id;
                    apply(m => setKind(m, id, k), { keepPop: true });
                  }}
                >
                  {CIR_KIND[k].label}
                </button>
              ))}
            </div>
            {(popNode.k === 'R' || popNode.k === 'L') && (
              <div className="bd-slide">
                <input
                  type="range"
                  min={0.5}
                  max={100}
                  step={0.5}
                  value={popNode.v}
                  onPointerDown={() => pushHist(boardStore.get())}
                  onChange={e => {
                    const v = Number(e.target.value);
                    boardStore.set(setLeafValue(boardStore.get(), popNode.id, v));
                  }}
                />
                <NumInput
                  id="bdVn"
                  value={popNode.v}
                  min={0}
                  onFocus={() => pushHist(boardStore.get())}
                  onCommit={v => boardStore.set(setLeafValue(boardStore.get(), popNode.id, v))}
                />
                <i>Ω</i>
              </div>
            )}
            {popNode.k === 'K' && (
              <button
                className={`bd-switch ${popNode.closed ? 'on' : ''}`}
                onClick={() => {
                  const id = popNode.id;
                  apply(m => ({ model: toggleSwitch(m, id), sel: id, msg: '' }), { keepPop: true });
                }}
              >
                {popNode.closed ? 'Đang ĐÓNG — bấm để mở' : 'Đang MỞ — bấm để đóng'}
              </button>
            )}
            {popNode.k === 'V' && (
              <p className="bd-pophint">Vôn kế mắc nối tiếp sẽ chặn dòng. Kéo nó lên một điện trở để đo song song.</p>
            )}
            <div className="bd-pop-f">
              <button onClick={() => apply(m => moveSibling(m, popNode.id, -1), { keepPop: true })}>◀</button>
              <button onClick={() => apply(m => moveSibling(m, popNode.id, 1), { keepPop: true })}>▶</button>
              <button className="danger" onClick={() => apply(m => deleteNode(m, popNode.id))}>
                Xoá
              </button>
            </div>
          </div>,
          document.body,
        )}
    </section>
  );
}
