import { f2, f3 } from './format';
import type { Calc, Step } from './types';

const num = (v: unknown) => Number(v) || 0;

export const tnArch: Calc = {
  id: 'tn_arch', cat: 'co', name: 'Thực nghiệm · đo D bằng lực kế', tag: 'P trong không khí − F trong nước',
  desc: 'Số chỉ lực kế ngoài không khí và khi ngập hoàn toàn: ra thể tích, khối lượng, khối lượng riêng và sai số tương đối.',
  fields: [
    { k: 'P', l: 'Số chỉ lực kế ngoài không khí', u: 'N', v: 5.4 },
    { k: 'F', l: 'Số chỉ khi ngập hoàn toàn', u: 'N', v: 3.24 },
    { k: 'd', l: 'Trọng lượng riêng chất lỏng', u: 'N/m³', v: 10000 },
  ],
  run(v) {
    const P = num(v.P), F = num(v.F), d = num(v.d);
    const FA = P - F, V = FA / d, m = P / 10, D = m / V;
    const dP = 0.05, dF = 0.05, relD = ((dP + dF) / FA) * 100;
    return {
      out: [
        { l: 'Lực đẩy Archimedes', v: FA, u: 'N' },
        { l: 'Thể tích vật', v: V * 1e6, u: 'cm³' },
        { l: 'Khối lượng', v: m, u: 'kg' },
        { l: 'Khối lượng riêng', v: D, u: 'kg/m³' },
        { l: 'Sai số tương đối (ΔF = 0,05 N)', v: relD, u: '%' },
      ],
      steps: [
        { h: 'Bước 1 · Lực đẩy Archimedes', f: 'F_A = P − F', c: `F_A = ${f2(P)} − ${f2(F)} = ${f3(FA)} N` },
        { h: 'Bước 2 · Thể tích vật', f: 'V = F_A/d', c: `V = ${f3(FA)}/${f2(d)} = ${V.toExponential(2)} m³ = ${f2(V * 1e6)} cm³` },
        { h: 'Bước 3 · Khối lượng', f: 'm = P/g (g = 10)', c: `m = ${f2(P)}/10 = ${f3(m)} kg` },
        { h: 'Bước 4 · Khối lượng riêng', f: 'D = m/V', c: `D = ${f3(m)}/${V.toExponential(2)} = ${f2(D)} kg/m³` },
        { h: 'Bước 5 · Sai số', f: 'ΔD/D ≈ (ΔP + ΔF)/F_A', c: `(${dP} + ${dF})/${f3(FA)} ≈ ${f2(relD, 1)}% — vật càng nhẹ, F_A càng nhỏ, sai số càng lớn.` },
        { h: 'Bước 6 · Nhận xét', f: 'So với bảng khối lượng riêng', c: 'Đối chiếu kết quả với bảng để đoán kim loại; nếu lệch nhiều, kiểm tra vật có lỗ rỗng hoặc chưa ngập hết.' },
      ],
    };
  },
};

export const tnBessel: Calc = {
  id: 'tn_bessel', cat: 'quang', name: 'Thực nghiệm · tiêu cự theo Bessel', tag: 'f = (L² − Δ²)/4L',
  desc: 'Giữ vật và màn cố định cách nhau L, dịch thấu kính thấy hai vị trí cho ảnh rõ cách nhau Δ: suy ra tiêu cự mà không cần đo d, d′.',
  fields: [
    { k: 'L', l: 'Khoảng cách vật – màn', u: 'cm', v: 90 },
    { k: 'D', l: 'Khoảng cách hai vị trí thấu kính', u: 'cm', v: 30 },
  ],
  run(v) {
    const L = num(v.L), D = num(v.D);
    const f = (L * L - D * D) / (4 * L);
    const okv = D * D < L * L;
    const d1 = (L - D) / 2, d2 = (L + D) / 2;
    return {
      out: [
        { l: 'Tiêu cự f', v: f, u: 'cm' },
        { l: 'Vị trí 1: d = d′', v: d1, u: 'cm' },
        { l: 'Vị trí 2', v: d2, u: 'cm' },
        { l: 'Độ phóng đại ở vị trí 2', v: d1 / d2, u: '×' },
      ],
      steps: [
        { h: 'Bước 1 · Điều kiện có hai vị trí', f: 'L > 4f', c: okv ? 'Với số liệu này L² > Δ² nên có nghiệm hợp lệ.' : 'Số liệu không hợp lệ: phải có Δ < L.' },
        { h: 'Bước 2 · Lập phương trình', f: '1/f = 1/d + 1/(L−d)', c: 'Rút gọn thành d² − Ld + Lf = 0, hai nghiệm là hai vị trí thấu kính.' },
        { h: 'Bước 3 · Hiệu hai nghiệm', f: 'Δ = √(L² − 4Lf)', c: 'Δ² = L² − 4Lf ⇒ f = (L² − Δ²)/(4L)' },
        { h: 'Bước 4 · Thay số', f: 'f = (L² − Δ²)/(4L)', c: `f = (${f2(L)}² − ${f2(D)}²)/(4·${f2(L)}) = (${f2(L * L)} − ${f2(D * D)})/${f2(4 * L)} = ${f2(f)} cm` },
        { h: 'Bước 5 · Vị trí thấu kính', f: 'd = (L ∓ Δ)/2', c: `d₁ = ${f2(d1)} cm · d₂ = ${f2(d2)} cm — đo lại bằng thước để kiểm tra.` },
      ],
      draw: { type: 'lens', f, d: d1, h: 4, kind: 'converging' },
    };
  },
};

export const quangAo: Calc = {
  id: 'quang_ao', cat: 'quang', name: 'Ảnh ảo: biết độ phóng đại và khoảng cách', tag: 'Tìm d, d′, f',
  desc: 'Vật trong tiêu cự cho ảnh ảo cùng chiều. Nhập độ phóng đại k và khoảng cách vật–ảnh: máy tìm d, d′, f.',
  fields: [
    { k: 'k', l: 'Ảnh cao gấp k lần vật', u: '×', v: 3 },
    { k: 'l', l: 'Khoảng cách vật – ảnh', u: 'cm', v: 20 },
  ],
  run(v) {
    const k = num(v.k), l = num(v.l);
    const d = l / (k - 1), dp = -k * d;
    const f = 1 / (1 / d + 1 / dp);
    const inside = d < f;
    return {
      out: [
        { l: 'Khoảng cách vật d', v: d, u: 'cm' },
        { l: 'Ảnh ảo cách kính', v: -dp, u: 'cm' },
        { l: 'Tiêu cự f', v: f, u: 'cm' },
        { l: 'Kiểm tra d < f', v: inside ? 'đúng' : 'sai', u: '', text: true },
      ],
      steps: [
        { h: 'Bước 1 · Quan hệ độ phóng đại', f: 'ảnh ảo: d′ = −k·d', c: `|d′| = ${f2(k)}d` },
        { h: 'Bước 2 · Khoảng cách vật – ảnh', f: '|d′| − d = ℓ', c: `${f2(k)}d − d = ${f2(l)} ⇒ d = ${f2(d)} cm` },
        { h: 'Bước 3 · Vị trí ảnh', f: 'd′ = −k·d', c: `d′ = −${f2(k)}·${f2(d)} = ${f2(dp)} cm (cùng phía vật)` },
        { h: 'Bước 4 · Tiêu cự', f: '1/f = 1/d + 1/d′', c: `1/f = 1/${f2(d)} − 1/${f2(-dp)} = 1/${f2(f)} ⇒ f = ${f2(f)} cm` },
        { h: 'Bước 5 · Kiểm tra điều kiện', f: 'd < f', c: `${f2(d)} < ${f2(f)} — ${inside ? 'đúng, nên ảnh là ảnh ảo cùng chiều.' : 'sai, số liệu không khớp ảnh ảo.'}` },
      ],
      draw: { type: 'lens', f, d, h: 4, kind: 'converging' },
    };
  },
};

export const nhietHieusuat: Calc = {
  id: 'nhiet_hieusuat', cat: 'nhiet', name: 'Hiệu suất bếp — thời gian & nhiên liệu', tag: 'H = Q_ci/Q_tp',
  desc: 'Đun m kg nước từ t₁ lên t₂ bằng bếp có công suất P và hiệu suất H: nhiệt lượng, thời gian đun, lượng nhiên liệu.',
  fields: [
    { k: 'm', l: 'Khối lượng nước', u: 'kg', v: 2 },
    { k: 't1', l: 'Nhiệt độ đầu', u: '°C', v: 20 },
    { k: 't2', l: 'Nhiệt độ cuối', u: '°C', v: 100 },
    { k: 'c', l: 'Nhiệt dung riêng', u: 'J/kg·K', v: 4200 },
    { k: 'P', l: 'Công suất bếp', u: 'W', v: 1000 },
    { k: 'H', l: 'Hiệu suất bếp', u: '%', v: 80 },
    { k: 'q', l: 'Năng suất toả nhiệt của nhiên liệu', u: 'J/kg', v: 44000000 },
  ],
  run(v) {
    const m = num(v.m), c = num(v.c), dt = num(v.t2) - num(v.t1), P = num(v.P), H = num(v.H) / 100, q = num(v.q);
    const Qci = m * c * dt, Qtp = Qci / H, t = Qtp / P, mfuel = Qtp / q;
    const steps: Step[] = [
      { h: 'Bước 1 · Nhiệt lượng có ích', f: 'Q_ci = mcΔt', c: `Q_ci = ${f2(m)}·${f2(c)}·${f2(dt)} = ${f2(Qci)} J` },
      { h: 'Bước 2 · Hiệu suất', f: 'H = Q_ci/Q_tp ⇒ Q_tp = Q_ci/H', c: `Q_tp = ${f2(Qci)}/${f2(H)} = ${f2(Qtp)} J` },
      { h: 'Bước 3 · Thời gian đun', f: 'Q_tp = P·t', c: `t = ${f2(Qtp)}/${f2(P)} = ${f2(t)} s = ${f2(t / 60)} phút` },
      { h: 'Bước 4 · Nếu đốt nhiên liệu', f: 'Q_tp = q·m_nl', c: `m_nl = ${f2(Qtp)}/${q.toExponential(2)} = ${f2(mfuel * 1000)} g` },
      { h: 'Bước 5 · Nhận xét', f: 'Phần hao phí', c: `Hao phí ${f2((1 - H) * 100)}% — giảm bằng nắp kín, bếp có thành dày, đun lượng nước vừa đủ.` },
    ];
    return {
      out: [
        { l: 'Nhiệt lượng có ích', v: Qci / 1000, u: 'kJ' },
        { l: 'Nhiệt lượng phải cấp', v: Qtp / 1000, u: 'kJ' },
        { l: 'Thời gian đun', v: t, u: 's' },
        { l: 'Thời gian (phút)', v: t / 60, u: 'phút' },
        { l: 'Nhiên liệu cần đốt', v: mfuel * 1000, u: 'g' },
        { l: 'Nhiệt hao phí', v: (Qtp - Qci) / 1000, u: 'kJ' },
      ],
      steps,
    };
  },
};

export const coShare: Calc = {
  id: 'co_share', cat: 'co', name: 'Rơi tự do & bảo toàn cơ năng', tag: 'v = √(2gh) · W = mgh',
  desc: 'Khối lượng và độ cao: thế năng, vận tốc chạm đất, thời gian rơi, vận tốc ở độ cao bất kỳ.',
  fields: [
    { k: 'm', l: 'Khối lượng', u: 'kg', v: 2 },
    { k: 'h', l: 'Độ cao ban đầu', u: 'm', v: 5 },
    { k: 'g', l: 'Gia tốc trọng trường', u: 'm/s²', v: 10 },
    { k: 'h2', l: 'Độ cao cần tính vận tốc', u: 'm', v: 2 },
  ],
  run(v) {
    const m = num(v.m), h = num(v.h), g = num(v.g), h2 = Math.min(num(v.h2), h);
    const W = m * g * h, vg = Math.sqrt(2 * g * h), t = Math.sqrt((2 * h) / g);
    const v2 = Math.sqrt(2 * g * (h - h2));
    const Wt2 = m * g * h2, Wd2 = 0.5 * m * v2 * v2;
    return {
      out: [
        { l: 'Thế năng ban đầu', v: W, u: 'J' },
        { l: 'Vận tốc chạm đất', v: vg, u: 'm/s' },
        { l: 'Thời gian rơi', v: t, u: 's' },
        { l: `Vận tốc ở độ cao ${f2(h2)} m`, v: v2, u: 'm/s' },
        { l: 'Động năng tại đó', v: Wd2, u: 'J' },
        { l: 'Thế năng tại đó', v: Wt2, u: 'J' },
      ],
      steps: [
        { h: 'Bước 1 · Cơ năng ban đầu', f: 'W₁ = mgh', c: `W₁ = ${f2(m)}·${f2(g)}·${f2(h)} = ${f2(W)} J` },
        { h: 'Bước 2 · Chạm đất', f: 'mgh = ½mv²', c: `v = √(2gh) = √(2·${f2(g)}·${f2(h)}) = ${f2(vg)} m/s` },
        { h: 'Bước 3 · Thời gian rơi', f: 'h = ½gt²', c: `t = √(2h/g) = ${f2(t)} s` },
        { h: 'Bước 4 · Ở độ cao h₂', f: 'mgh = mgh₂ + ½mv₂²', c: `v₂ = √(2g(h−h₂)) = ${f2(v2)} m/s` },
        { h: 'Bước 5 · Kiểm tra bảo toàn', f: 'W_đ + W_t = W', c: `${f2(Wd2)} + ${f2(Wt2)} = ${f2(W)} J — khớp với cơ năng ban đầu.` },
      ],
    };
  },
};

export const coDongnuoc: Calc = {
  id: 'co_dongnuoc', cat: 'co', name: 'Thuyền xuôi – ngược dòng', tag: 'v_xuôi = v + b',
  desc: 'Vận tốc thuyền khi nước lặng, vận tốc dòng và quãng đường: thời gian xuôi, ngược và vận tốc trung bình cả đi lẫn về.',
  fields: [
    { k: 'v', l: 'Vận tốc thuyền khi nước lặng', u: 'km/h', v: 12 },
    { k: 'b', l: 'Vận tốc dòng nước', u: 'km/h', v: 3 },
    { k: 's', l: 'Quãng đường một chiều', u: 'km', v: 30 },
  ],
  run(v) {
    const vv = num(v.v), b = num(v.b), s = num(v.s);
    const vx = vv + b, vn = vv - b;
    const tx = s / vx, tn = s / vn, vt = (2 * s) / (tx + tn);
    return {
      out: [
        { l: 'Vận tốc xuôi dòng', v: vx, u: 'km/h' },
        { l: 'Vận tốc ngược dòng', v: vn, u: 'km/h' },
        { l: 'Thời gian xuôi', v: tx, u: 'giờ' },
        { l: 'Thời gian ngược', v: tn, u: 'giờ' },
        { l: 'Vận tốc trung bình cả đi và về', v: vt, u: 'km/h' },
      ],
      steps: [
        { h: 'Bước 1 · Xuôi dòng', f: 'v_xuôi = v + b', c: `${f2(vv)} + ${f2(b)} = ${f2(vx)} km/h` },
        { h: 'Bước 2 · Ngược dòng', f: 'v_ngược = v − b', c: `${f2(vv)} − ${f2(b)} = ${f2(vn)} km/h` },
        { h: 'Bước 3 · Thời gian', f: 't = s/v', c: `xuôi ${f2(tx)} h · ngược ${f2(tn)} h` },
        { h: 'Bước 4 · Vận tốc trung bình', f: 'v_tb = 2s/(t₁+t₂)', c: `v_tb = ${f2(vt)} km/h, không phải ${f2(vv)} km/h.` },
        { h: 'Bước 5 · Nhận xét', f: 'Nước càng chảy mạnh', c: 'Thời gian ngược tăng nhanh hơn mức thời gian xuôi giảm, nên tổng thời gian luôn tăng.' },
      ],
    };
  },
};
