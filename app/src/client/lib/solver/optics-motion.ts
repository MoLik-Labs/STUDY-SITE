import { f2 } from './format';
import type { Calc, Step } from './types';

const push = (arr: Step[], h: string, f: string, c: string) => arr.push({ h, f, c });
const num = (v: unknown) => Number(v) || 0;
const ok = (x: number) => Number.isFinite(x);

export const quangLens: Calc = {
  id: 'quang_lens', cat: 'quang', name: 'Thấu kính: ảnh cách bao xa, cao bao nhiêu', tag: 'd′ = df/(d − f)',
  desc: 'Chọn thấu kính, nhập f, d, chiều cao vật: máy dựng ảnh.',
  fields: [
    { k: 'type', l: 'Loại thấu kính', opts: [['conv', 'Hội tụ (f > 0)'], ['div', 'Phân kì (f < 0)']], v: 'conv' },
    { k: 'f', l: 'Tiêu cự |f|', u: 'cm', v: 12 },
    { k: 'd', l: 'Khoảng cách vật – kính d', u: 'cm', v: 30 },
    { k: 'h', l: 'Chiều cao vật', u: 'cm', v: 3 },
  ],
  run(v) {
    const f = v.type === 'div' ? -Math.abs(num(v.f)) : Math.abs(num(v.f));
    const d = num(v.d), h = num(v.h);
    const dp = (d * f) / (d - f), k = -dp / d, hp = k * h;
    const real = dp > 0;
    const st: Step[] = [], out = [];
    push(st, 'Bước 1 · Công thức thấu kính', '1/f = 1/d + 1/d′', `1/${f2(f)} = 1/${f2(d)} + 1/d′`);
    push(st, 'Bước 2 · Giải ra d′', 'd′ = d·f/(d − f)', `d′ = ${f2(d)}·${f2(f)}/(${f2(d)} − ${f2(f)}) = ${f2(dp)} cm`);
    push(st, 'Bước 3 · Độ phóng đại', '|k| = |d′|/d', `|k| = ${f2(Math.abs(dp))}/${f2(d)} = ${f2(Math.abs(k))}`);
    push(st, 'Bước 4 · Chiều cao ảnh', 'h′ = |k|·h', `h′ = ${f2(Math.abs(k))} · ${f2(h)} = ${f2(Math.abs(hp))} cm`);
    push(st, 'Bước 5 · Kết luận', 'Tính chất ảnh', real
      ? 'Ảnh thật, ngược chiều với vật, hứng được trên màn'
      : f > 0 ? 'Ảnh ảo, cùng chiều, lớn hơn vật (vật trong tiêu cự)' : 'Ảnh ảo, cùng chiều, nhỏ hơn vật');
    out.push({ l: 'd′', v: dp, u: 'cm' }, { l: 'h′', v: Math.abs(hp), u: 'cm' }, { l: 'Độ phóng đại |k|', v: Math.abs(k), u: '×' },
      { l: 'Tính chất', v: real ? 'thật, ngược chiều' : 'ảo, cùng chiều', u: '', text: true });
    return {
      out, steps: st,
      draw: { type: 'lens', f, d, h, kind: v.type === 'div' ? 'div' : 'conv' },
      note: real ? 'Ảnh thật nằm cùng phía bên kia kính so với vật.' : 'Ảnh ảo cùng phía với vật — vẽ bằng nét đứt.',
    };
  },
};

export const quangFindF: Calc = {
  id: 'quang_findf', cat: 'quang', name: 'Tìm tiêu cự khi biết vật và ảnh', tag: '1/f = 1/d + 1/d′',
  desc: 'Nhập khoảng cách vật và ảnh (ảnh ảo nhập d′ âm) để ra tiêu cự và độ phóng đại.',
  fields: [{ k: 'd', l: 'd (vật → kính)', u: 'cm', v: 30 }, { k: 'dp', l: 'd′ (kính → ảnh, ảo thì nhập số âm)', u: 'cm', v: 20 }, { k: 'h', l: 'Chiều cao vật', u: 'cm', v: 2 }],
  run(v) {
    const d = num(v.d), dp = num(v.dp), h = num(v.h);
    const f = 1 / (1 / d + 1 / dp), k = -dp / d;
    return {
      out: [{ l: 'Tiêu cự f', v: f, u: 'cm' }, { l: 'Loại kính', v: f > 0 ? 'hội tụ' : 'phân kì', u: '', text: true }, { l: '|k|', v: Math.abs(k), u: '×' }, { l: 'h′', v: Math.abs(k * h), u: 'cm' }],
      steps: [
        { h: 'Bước 1 · Công thức', f: '1/f = 1/d + 1/d′', c: `1/f = 1/${d} + 1/${dp}` },
        { h: 'Bước 2 · Tính f', f: 'f = d·d′/(d + d′)', c: `f = ${f2(f)} cm ⇒ ${f > 0 ? 'thấu kính hội tụ' : 'thấu kính phân kì'}` },
        { h: 'Bước 3 · Độ phóng đại', f: '|k| = |d′|/d', c: `|k| = ${f2(Math.abs(k))} ⇒ h′ = ${f2(Math.abs(k * h))} cm` },
      ],
      draw: { type: 'lens', f, d, h, kind: f > 0 ? 'conv' : 'div' },
    };
  },
};

export const coMeet: Calc = {
  id: 'co_meet', cat: 'co', name: 'Hai vật chuyển động gặp nhau', tag: 'cùng chiều · ngược chiều',
  desc: 'Nhập vị trí xuất phát và tốc độ: thời điểm gặp và quãng đường mỗi vật.',
  fields: [
    { k: 'mode', l: 'Chiều chuyển động', opts: [['opp', 'Ngược chiều'], ['same', 'Cùng chiều (đuổi nhau)']], v: 'opp' },
    { k: 'x1', l: 'Vị trí vật 1', u: 'm', v: 0 },
    { k: 'x2', l: 'Vị trí vật 2', u: 'm', v: 120 },
    { k: 'v1', l: 'Tốc độ vật 1', u: 'm/s', v: 6 },
    { k: 'v2', l: 'Tốc độ vật 2', u: 'm/s', v: 4 },
  ],
  run(v) {
    const same = v.mode === 'same';
    const x1 = num(v.x1), x2 = num(v.x2), v1 = num(v.v1), v2 = num(v.v2);
    const rel = same ? Math.abs(v2 - v1) : v1 + v2;
    const gap = Math.abs(x2 - x1);
    const t = rel > 0 ? gap / rel : Infinity;
    const s1 = v1 * t, s2 = v2 * t;
    const meet = same ? x1 + s1 : x1 < x2 ? x1 + s1 : x1 - s1;
    const st: Step[] = [];
    push(st, 'Bước 1 · Khoảng cách ban đầu', 'Δx = |x₂ − x₁|', `Δx = ${f2(gap)} m`);
    push(st, 'Bước 2 · Tốc độ tương đối', same ? 'v_rel = |v₂ − v₁|' : 'v_rel = v₁ + v₂',
      `v_rel = ${same ? `|${v2} − ${v1}|` : `${v1} + ${v2}`} = ${f2(rel)} m/s`);
    push(st, 'Bước 3 · Thời gian gặp', 't = Δx / v_rel',
      `t = ${f2(gap)} / ${f2(rel)} = ${f2(t, 2)} s${ok(t) && t > 90 ? ` ≈ ${f2(t / 60, 1)} phút` : ''}`);
    push(st, 'Bước 4 · Chỗ gặp', 'x_gặp = x₁ ± v₁·t',
      `x_gặp = ${f2(meet, 1)} m · vật 1 đi ${f2(s1, 1)} m, vật 2 đi ${f2(s2, 1)} m`);
    return {
      out: [{ l: 'Thời gian gặp', v: t, u: 's' }, { l: 'Chỗ gặp', v: meet, u: 'm' }, { l: 'Quãng đường vật 1', v: s1, u: 'm' }, { l: 'Quãng đường vật 2', v: s2, u: 'm' }],
      steps: st,
      draw: { type: 'meet', x1, x2, v1, v2, same, t, pos: meet },
    };
  },
};

export const coAvg: Calc = {
  id: 'co_avg', cat: 'co', name: 'Tốc độ trung bình nhiều đoạn', tag: 'v_tb = Σs / Σt',
  desc: 'Nhập quãng đường và thời gian của hai đoạn: tốc độ trung bình cả hành trình.',
  fields: [{ k: 's1', l: 'Quãng đường 1', u: 'm', v: 300 }, { k: 't1', l: 'Thời gian 1', u: 's', v: 60 }, { k: 's2', l: 'Quãng đường 2', u: 'm', v: 600 }, { k: 't2', l: 'Thời gian 2', u: 's', v: 120 }],
  run(v) {
    const s1 = num(v.s1), t1 = num(v.t1), s2 = num(v.s2), t2 = num(v.t2);
    const s = s1 + s2, t = t1 + t2, avg = s / t;
    return {
      out: [{ l: 'Tổng quãng đường', v: s, u: 'm' }, { l: 'Tổng thời gian', v: t, u: 's' }, { l: 'Tốc độ trung bình', v: avg, u: 'm/s' }, { l: 'Đổi ra', v: avg * 3.6, u: 'km/h' }],
      steps: [
        { h: 'Bước 1 · Cộng quãng đường', f: 's = s₁ + s₂', c: `s = ${s1} + ${s2} = ${f2(s)} m` },
        { h: 'Bước 2 · Cộng thời gian', f: 't = t₁ + t₂', c: `t = ${t1} + ${t2} = ${f2(t)} s` },
        { h: 'Bước 3 · Tốc độ trung bình', f: 'v_tb = s/t', c: `v_tb = ${f2(avg, 2)} m/s = ${f2(avg * 3.6, 2)} km/h` },
      ],
      note: 'Tốc độ trung bình không phải trung bình cộng của hai tốc độ.',
    };
  },
};

export const coWork: Calc = {
  id: 'co_work', cat: 'co', name: 'Công và công suất', tag: 'A = F·s·cos α',
  desc: 'Nhập lực, quãng đường, góc hợp và thời gian để ra công, công suất.',
  fields: [{ k: 'F', l: 'Lực kéo', u: 'N', v: 50 }, { k: 's', l: 'Quãng đường', u: 'm', v: 20 }, { k: 'a', l: 'Góc so với phương chuyển động', u: '°', v: 0 }, { k: 't', l: 'Thời gian', u: 's', v: 10 }],
  run(v) {
    const F = num(v.F), s = num(v.s), a = num(v.a), t = num(v.t);
    const A = F * s * Math.cos((a * Math.PI) / 180), P = A / t;
    return {
      out: [{ l: 'Công A', v: A, u: 'J' }, { l: 'Công suất P', v: P, u: 'W' }, { l: 'Công suất', v: P / 1000, u: 'kW' }],
      steps: [
        { h: 'Bước 1 · Công', f: 'A = F·s·cos α', c: `A = ${F} · ${s} · cos ${a}° = ${f2(A)} J` },
        { h: 'Bước 2 · Công suất', f: 'P = A/t', c: `P = ${f2(A)} / ${t} = ${f2(P)} W` },
      ],
    };
  },
};
