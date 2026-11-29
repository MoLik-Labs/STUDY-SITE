import { f2, f3, sub } from './format';
import type { Calc, Step } from './types';

const push = (arr: Step[], h: string, f: string, c: string) => arr.push({ h, f, c });
const num = (v: unknown) => Number(v) || 0;

export const elCircuit: Calc = {
  id: 'el_circuit', cat: 'el', name: 'Mạch điện: tính I, U, P', tag: 'Nối tiếp · song song · hỗn hợp',
  desc: 'Chọn sơ đồ, nhập số liệu: điện trở tương đương, dòng qua từng nhánh, công suất.',
  fields: [
    { k: 'topology', l: 'Sơ đồ mạch', opts: [['ser', 'Nối tiếp'], ['par', 'Song song'], ['mixA', '(R₁ nt R₂) // R₃'], ['mixB', 'R₁ nt (R₂ // R₃)']], v: 'ser' },
    { k: 'U', l: 'Hiệu điện thế nguồn', u: 'V', v: 12 },
    { k: 'r', l: 'Điện trở trong (bỏ trống = 0)', u: 'Ω', v: 0 },
    { k: 'R1', l: 'R₁', u: 'Ω', v: 6 },
    { k: 'R2', l: 'R₂', u: 'Ω', v: 6 },
    { k: 'R3', l: 'R₃ (chỉ dùng cho sơ đồ có R₃)', u: 'Ω', v: 6 },
  ],
  run(v) {
    const t = String(v.topology), r = num(v.r), U = num(v.U);
    const R1 = num(v.R1), R2 = num(v.R2), R3 = num(v.R3);
    const out: { l: string; v: number; u: string }[] = [];
    const st: Step[] = [];
    if (t === 'ser') {
      const R = R3 > 0 ? R1 + R2 + R3 : R1 + R2;
      const Rt = R + r;
      push(st, 'Bước 1 · Điện trở tương đương', (R3 > 0 ? 'R = R₁ + R₂ + R₃' : 'R = R₁ + R₂') + (r ? ' + r' : ''),
        `R = ${R3 > 0 ? `${R1} + ${R2} + ${R3}` : `${R1} + ${R2}`}${r ? ` + ${r}` : ''} = ${f2(Rt)} Ω`);
      const I = U / Rt;
      push(st, 'Bước 2 · Cường độ dòng điện', 'I = U / R', `I = ${U} / ${f2(Rt)} = ${f3(I)} A`);
      (R3 > 0 ? [R1, R2, R3] : [R1, R2]).forEach((Ri, i) => {
        out.push({ l: `U${sub(i + 1)}`, v: I * Ri, u: 'V' }, { l: `P${sub(i + 1)}`, v: I * I * Ri, u: 'W' });
      });
      if (r) push(st, 'Bước 3 · Độ giảm thế trên nguồn', 'U_nguồn = I·r',
        `${f3(I)} · ${r} = ${f3(I * r)} V · hiệu suất ${f2((I * (Rt - r)) / U * 100, 1)}%`);
      out.unshift({ l: 'R tương đương', v: Rt, u: 'Ω' }, { l: 'I toàn mạch', v: I, u: 'A' }, { l: 'Công suất toàn mạch', v: U * I, u: 'W' });
      return { out, steps: st, draw: { type: 'circuit', topology: t } };
    }
    if (t === 'par') {
      const list = R3 > 0 ? [R1, R2, R3] : [R1, R2];
      const Rp = 1 / list.reduce((a, Ri) => a + 1 / Ri, 0);
      const Rt = Rp + r;
      push(st, 'Bước 1 · Điện trở tương đương', list.length === 3 ? '1/R = 1/R₁ + 1/R₂ + 1/R₃' : '1/R = 1/R₁ + 1/R₂',
        `1/R = ${list.map(Ri => `1/${Ri}`).join(' + ')} ⇒ R = ${f2(Rp)} Ω`);
      const I = U / Rt, Up = I * Rp;
      push(st, 'Bước 2 · Dòng toàn mạch', 'I = U / (R + r)', `I = ${U} / ${f2(Rt)} = ${f3(I)} A`);
      push(st, 'Bước 3 · Hiệu điện thế hai đầu mạch song song', 'U‖ = I·R', `U = ${f3(I)} · ${f2(Rp)} = ${f3(Up)} V`);
      list.forEach((Ri, i) => out.push({ l: `I${sub(i + 1)}`, v: Up / Ri, u: 'A' }));
      out.unshift({ l: 'R tương đương', v: Rt, u: 'Ω' }, { l: 'I toàn mạch', v: I, u: 'A' }, { l: 'U hai nhánh', v: Up, u: 'V' });
      return { out, steps: st, draw: { type: 'circuit', topology: t } };
    }
    if (t === 'mixA') { // (R1 nt R2) // R3
      const R12 = R1 + R2;
      const Rp = (R12 * R3) / (R12 + R3);
      const Rt = Rp + r;
      push(st, 'Bước 1 · Nhánh trên mắc nối tiếp', 'R₁₂ = R₁ + R₂', `R₁₂ = ${R1} + ${R2} = ${f2(R12)} Ω`);
      push(st, 'Bước 2 · Hai nhánh song song', 'R = R₁₂·R₃ / (R₁₂ + R₃)', `R = ${f2(R12)}·${R3} / (${f2(R12)} + ${R3}) = ${f2(Rp)} Ω`);
      const I = U / Rt, Up = I * Rp;
      push(st, 'Bước 3 · Dòng và hiệu điện thế', 'I = U/R_tđ ; U‖ = I·R', `I = ${f3(I)} A · U‖ = ${f3(Up)} V`);
      const I12 = Up / R12, I3 = Up / R3;
      out.push({ l: 'R tương đương', v: Rt, u: 'Ω' }, { l: 'I toàn mạch', v: I, u: 'A' }, { l: 'U hai nhánh', v: Up, u: 'V' },
        { l: 'I qua R₁ = I qua R₂', v: I12, u: 'A' }, { l: 'I qua R₃', v: I3, u: 'A' },
        { l: 'U₁', v: I12 * R1, u: 'V' }, { l: 'U₂', v: I12 * R2, u: 'V' }, { l: 'P toàn mạch', v: U * I, u: 'W' });
      return { out, steps: st, draw: { type: 'circuit', topology: t } };
    }
    // mixB: R1 nt (R2 // R3)
    const R23 = (R2 * R3) / (R2 + R3);
    const Rt = R1 + R23 + r;
    push(st, 'Bước 1 · Nhánh song song', 'R₂₃ = R₂·R₃/(R₂+R₃)', `R₂₃ = ${R2}·${R3}/(${R2}+${R3}) = ${f2(R23)} Ω`);
    push(st, 'Bước 2 · Điện trở toàn mạch', 'R = R₁ + R₂₃' + (r ? ' + r' : ''), `R = ${R1} + ${f2(R23)}${r ? ` + ${r}` : ''} = ${f2(Rt)} Ω`);
    const I = U / Rt, U23 = I * R23;
    push(st, 'Bước 3 · Dòng và hiệu điện thế', 'I = U/R ; U₂₃ = I·R₂₃', `I = ${f3(I)} A · U₂₃ = ${f3(U23)} V`);
    out.push({ l: 'R tương đương', v: Rt, u: 'Ω' }, { l: 'I toàn mạch', v: I, u: 'A' }, { l: 'U₁', v: I * R1, u: 'V' },
      { l: 'U₂ = U₃', v: U23, u: 'V' }, { l: 'I₂', v: U23 / R2, u: 'A' }, { l: 'I₃', v: U23 / R3, u: 'A' },
      { l: 'P toàn mạch', v: U * I, u: 'W' });
    return { out, steps: st, draw: { type: 'circuit', topology: t } };
  },
};

export const elPower: Calc = {
  id: 'el_power', cat: 'el', name: 'Công suất · điện năng · nhiệt lượng', tag: 'P = I²R, A = P·t, Q = I²Rt',
  desc: 'Nhập R, I, thời gian: công suất, điện năng tiêu thụ và nhiệt lượng toả ra.',
  fields: [{ k: 'R', l: 'Điện trở', u: 'Ω', v: 20 }, { k: 'I', l: 'Cường độ dòng điện', u: 'A', v: 1.5 }, { k: 't', l: 'Thời gian', u: 'phút', v: 30 }],
  run(v) {
    const t = num(v.t) * 60, P = num(v.I) ** 2 * num(v.R), A = P * t, Q = A;
    return {
      out: [{ l: 'Công suất', v: P, u: 'W' }, { l: 'Điện năng A', v: A, u: 'J' }, { l: 'Điện năng', v: A / 3600000, u: 'kWh' }, { l: 'Nhiệt lượng', v: Q, u: 'J' }],
      steps: [
        { h: 'Bước 1 · Công suất', f: 'P = I²·R', c: `P = ${f2(num(v.I))}² · ${v.R} = ${f2(P)} W` },
        { h: 'Bước 2 · Đổi thời gian', f: 't = phút × 60', c: `t = ${v.t} · 60 = ${f2(t)} s` },
        { h: 'Bước 3 · Điện năng', f: 'A = P·t = U·I·t', c: `A = ${f2(P)} · ${f2(t)} = ${f2(A)} J = ${f3(A / 3600000)} kWh` },
        { h: 'Bước 4 · Nhiệt lượng', f: 'Q = I²Rt', c: `Q = ${f2(Q)} J` },
      ],
    };
  },
};

export const elCost: Calc = {
  id: 'el_cost', cat: 'el', name: 'Tiền điện hằng tháng', tag: 'kWh · đơn giá',
  desc: 'Nhập công suất và số giờ dùng mỗi ngày để ra số kWh và số tiền.',
  fields: [{ k: 'P', l: 'Công suất thiết bị', u: 'W', v: 1000 }, { k: 'h', l: 'Số giờ/ngày', u: 'h', v: 4 }, { k: 'n', l: 'Số ngày', u: 'ngày', v: 30 }, { k: 'price', l: 'Đơn giá', u: 'đ/kWh', v: 3500 }],
  run(v) {
    const P = num(v.P), h = num(v.h), n = num(v.n), price = num(v.price);
    const kwh = (P / 1000) * h * n, money = kwh * price;
    return {
      out: [{ l: 'Điện năng', v: kwh, u: 'kWh' }, { l: 'Số tiền', v: money, u: 'đ' }, { l: 'Mỗi ngày', v: (P / 1000) * h * price, u: 'đ' }],
      steps: [
        { h: 'Bước 1 · Điện năng mỗi ngày', f: 'A = P·t', c: `A = ${f2(P / 1000)} kW · ${h} h = ${f3((P / 1000) * h)} kWh` },
        { h: 'Bước 2 · Cả chu kỳ', f: 'A_tổng = A·n', c: `${f3((P / 1000) * h)} · ${n} = ${f2(kwh)} kWh` },
        { h: 'Bước 3 · Tiền', f: 'T = A · đơn giá', c: `${f2(kwh)} · ${price} = ${Math.round(money).toLocaleString('vi-VN')} đ` },
      ],
    };
  },
};
