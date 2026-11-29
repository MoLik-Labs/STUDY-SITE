import { f2, f3 } from './format';
import type { Calc, Step } from './types';

const num = (v: unknown) => Number(v) || 0;

export const elLamp: Calc = {
  id: 'el_lamp', cat: 'el', name: 'Đèn sáng bình thường — tìm biến trở', tag: 'Đèn + biến trở + nguồn có r',
  desc: 'Nguồn (E, r) và số ghi trên đèn: dòng định mức, điện trở đèn, biến trở cần mắc.',
  fields: [
    { k: 'E', l: 'Suất điện động', u: 'V', v: 12 },
    { k: 'r', l: 'Điện trở trong', u: 'Ω', v: 1 },
    { k: 'Ud', l: 'Hiệu điện thế định mức của đèn', u: 'V', v: 6 },
    { k: 'Pd', l: 'Công suất định mức của đèn', u: 'W', v: 3 },
  ],
  run(v) {
    const E = num(v.E), r = num(v.r), Ud = num(v.Ud), Pd = num(v.Pd);
    const Id = Pd / Ud, Rd = (Ud * Ud) / Pd;
    const Ur = Id * r;
    const Ub = E - Ud - Ur;
    const Rb = Ub / Id;
    const Pb = Id * Id * Rb;
    const eff = ((Ud * Id) / (E * Id)) * 100;
    const steps: Step[] = [
      { h: 'Bước 1 · Dòng và điện trở định mức', f: 'I_đm = P/U ; R_đ = U²/P', c: `I = ${f2(Pd)}/${f2(Ud)} = ${f3(Id)} A · R = ${f2(Ud)}²/${f2(Pd)} = ${f2(Rd)} Ω` },
      { h: 'Bước 2 · Sụt áp trên điện trở trong', f: 'U_r = I·r', c: `U_r = ${f3(Id)} · ${f2(r)} = ${f3(Ur)} V` },
      { h: 'Bước 3 · Định luật Ôm cho toàn mạch', f: 'E = U_đ + U_b + U_r', c: `U_b = ${f2(E)} − ${f2(Ud)} − ${f3(Ur)} = ${f3(Ub)} V` },
      { h: 'Bước 4 · Biến trở và công suất tiêu hao', f: 'R_b = U_b/I ; P_b = I²R_b', c: `R_b = ${f3(Ub)}/${f3(Id)} = ${f2(Rb)} Ω · P_b = ${f3(Id)}²·${f2(Rb)} = ${f2(Pb)} W` },
      { h: 'Bước 5 · Kiểm tra', f: 'P_nguồn = P_đ + P_b + P_r', c: `${f2(E * Id)} W = ${f2(Ud * Id)} + ${f2(Pb)} + ${f2(Id * Id * r)} — khớp.` },
    ];
    if (Ub <= 0) steps.push({ h: 'Lưu ý', f: 'U_b ≤ 0', c: 'Nguồn không đủ áp cho đèn sáng bình thường — phải tăng E hoặc giảm r/đổi đèn.' });
    return {
      out: [
        { l: 'Dòng định mức', v: Id, u: 'A' }, { l: 'Điện trở đèn', v: Rd, u: 'Ω' }, { l: 'Sụt áp trên r', v: Ur, u: 'V' },
        { l: 'Biến trở cần mắc', v: Rb, u: 'Ω' }, { l: 'Công suất trên biến trở', v: Pb, u: 'W' },
        { l: 'Công suất nguồn', v: E * Id, u: 'W' }, { l: 'Hiệu suất (phần đèn dùng)', v: eff, u: '%' },
      ],
      steps,
      draw: { type: 'circuit', topology: 'ser', U: E, r, R1: Number(Rd.toFixed(2)), R2: Number(Rb.toFixed(2)) },
    };
  },
};

export const elRho: Calc = {
  id: 'el_rho', cat: 'el', name: 'Điện trở dây dẫn theo vật liệu', tag: 'R = ρ·l/S',
  desc: 'Điện trở suất, chiều dài, tiết diện: ra điện trở và nhận xét khi kéo dài dây.',
  fields: [
    { k: 'rho', l: 'Điện trở suất ρ', u: 'Ω·m', v: 1.7e-8 },
    { k: 'l', l: 'Chiều dài', u: 'm', v: 100 },
    { k: 'S', l: 'Tiết diện', u: 'mm²', v: 0.5 },
    { k: 'U', l: 'Hiệu điện thế đặt vào', u: 'V', v: 220 },
  ],
  run(v) {
    const rho = num(v.rho), l = num(v.l), Smm = num(v.S), U = num(v.U);
    const S1 = Smm * 1e-6, R = (rho * l) / S1, I = U / R, P = U * I;
    return {
      out: [
        { l: 'Điện trở dây', v: R, u: 'Ω' }, { l: 'Dòng điện', v: I, u: 'A' },
        { l: 'Công suất toả nhiệt', v: P, u: 'W' }, { l: 'Nhiệt trong 1 giờ', v: (P * 3600) / 1000, u: 'kJ' },
      ],
      steps: [
        { h: 'Bước 1 · Đổi tiết diện', f: '1 mm² = 10⁻⁶ m²', c: `S = ${Smm} mm² = ${S1.toExponential(2)} m²` },
        { h: 'Bước 2 · Công thức', f: 'R = ρ·l/S', c: `R = ${rho.toExponential(2)} × ${l} / ${S1.toExponential(2)} = ${f2(R)} Ω` },
        { h: 'Bước 3 · Dòng và công suất', f: 'I = U/R ; P = U·I', c: `I = ${f2(U)}/${f2(R)} = ${f3(I)} A · P = ${f2(P)} W` },
        { h: 'Bước 4 · Nhận xét', f: 'R ~ l ; R ~ 1/S', c: 'Kéo dây dài gấp đôi mà tiết diện giảm một nửa (thể tích không đổi) thì điện trở tăng 4 lần.' },
      ],
    };
  },
};

export const elMax: Calc = {
  id: 'el_max', cat: 'el', name: 'Công suất trên biến trở cực đại', tag: 'P_max = E²/4r khi R = r',
  desc: 'Suất điện động và điện trở trong: biến trở cho công suất lớn nhất, kèm hiệu suất.',
  fields: [{ k: 'E', l: 'Suất điện động', u: 'V', v: 12 }, { k: 'r', l: 'Điện trở trong', u: 'Ω', v: 2 }],
  run(v) {
    const E = num(v.E), r = num(v.r);
    const Pmax = (E * E) / (4 * r), I = E / (2 * r), U = E / 2;
    const rows = [0.5, 1, 2, 3, 5].map(k => {
      const RR = r * k, II = E / (RR + r);
      return { l: `R = ${f2(RR)} Ω ⇒ P`, v: II * II * RR };
    });
    return {
      out: [{ l: 'Biến trở để P max', v: r, u: 'Ω' }, { l: 'Công suất cực đại', v: Pmax, u: 'W' }, { l: 'Dòng khi đó', v: I, u: 'A' }, { l: 'U hai đầu biến trở', v: U, u: 'V' }, { l: 'Hiệu suất nguồn', v: 50, u: '%' }],
      steps: [
        { h: 'Bước 1 · Viết công suất theo R', f: 'P = E²R/(R+r)²', c: 'Chia cả tử và mẫu cho R được P = E²/(R + 2r + r²/R).' },
        { h: 'Bước 2 · Cực trị', f: 'R + r²/R ≥ 2r', c: 'Theo bất đẳng thức Cauchy, mẫu nhỏ nhất khi R = r.' },
        { h: 'Bước 3 · Giá trị cực đại', f: 'P_max = E²/(4r)', c: `P_max = ${f2(E)}²/(4·${f2(r)}) = ${f2(Pmax)} W` },
        { h: 'Bước 4 · Bảng kiểm tra', f: 'P tại vài giá trị R', c: rows.map(x => `${x.l} = ${f2(x.v)} W`).join(' · ') },
        { h: 'Bước 5 · Nhận xét', f: 'Hiệu suất chỉ 50%', c: 'Công suất ra lớn nhất nhưng một nửa năng lượng rơi trên điện trở trong — thực tế người ta chọn R ≫ r.' },
      ],
    };
  },
};

export const elCauday: Calc = {
  id: 'el_cauday', cat: 'el', name: 'Mạch cầu dây — vị trí cân bằng', tag: 'R₁/R₂ = l₁/l₂',
  desc: 'Biến trở con chạy trên dây đồng chất: vị trí con chạy khi cầu cân bằng.',
  fields: [
    { k: 'R1', l: 'Điện trở nhánh trái R₁', u: 'Ω', v: 6 },
    { k: 'R2', l: 'Điện trở nhánh phải R₂', u: 'Ω', v: 4 },
    { k: 'L', l: 'Chiều dài toàn dây', u: 'cm', v: 100 },
  ],
  run(v) {
    const R1 = num(v.R1), R2 = num(v.R2), L = num(v.L);
    const l1 = (L * R1) / (R1 + R2), l2 = L - l1;
    return {
      out: [
        { l: 'Chiều dài đoạn trái l₁', v: l1, u: 'cm' }, { l: 'Chiều dài đoạn phải l₂', v: l2, u: 'cm' },
        { l: 'Tỉ số l₁/l₂', v: l1 / l2, u: '' }, { l: 'Kiểm tra R₁/R₂', v: R1 / R2, u: '' },
      ],
      steps: [
        { h: 'Bước 1 · Điều kiện cầu cân bằng', f: 'R₁/R₂ = l₁/l₂', c: 'Dây đồng chất tiết diện đều nên điện trở tỉ lệ với chiều dài.' },
        { h: 'Bước 2 · Dùng l₁ + l₂ = L', f: 'l₁ = L·R₁/(R₁+R₂)', c: `l₁ = ${f2(L)}·${f2(R1)}/(${f2(R1)}+${f2(R2)}) = ${f2(l1)} cm` },
        { h: 'Bước 3 · Đoạn còn lại', f: 'l₂ = L − l₁', c: `l₂ = ${f2(L)} − ${f2(l1)} = ${f2(l2)} cm` },
        { h: 'Bước 4 · Ứng dụng', f: 'Đo điện trở chưa biết', c: 'Biết R₁ và tỉ số hai đoạn dây suy ra R₂ — đây là nguyên lý cầu Wheatstone dạng dây, hay gặp trong đề thực nghiệm.' },
      ],
    };
  },
};
