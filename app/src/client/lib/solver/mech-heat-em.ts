import { f2, f3 } from './format';
import type { Calc, CalcResult, Step } from './types';

const num = (v: unknown) => Number(v) || 0;
const sgn = (x: number) => (x > 0 ? '>' : x < 0 ? '<' : '=');

export const coIncline: Calc = {
  id: 'co_incline', cat: 'co', name: 'Mặt phẳng nghiêng: lực, hiệu suất', tag: 'H = A_ci / A_tp',
  desc: 'Nhập khối lượng, chiều cao, chiều dài dốc và lực kéo thực tế.',
  fields: [{ k: 'm', l: 'Khối lượng', u: 'kg', v: 50 }, { k: 'h', l: 'Chiều cao dốc', u: 'm', v: 1.5 }, { k: 'l', l: 'Chiều dài dốc', u: 'm', v: 6 }, { k: 'F', l: 'Lực kéo thực tế', u: 'N', v: 150 }],
  run(v) {
    const m = num(v.m), h = num(v.h), l = num(v.l), F = num(v.F);
    const P = 10 * m, Ac = P * h, At = F * l, H = At ? (Ac / At) * 100 : 0, Fms = (At - Ac) / l;
    return {
      out: [{ l: 'Trọng lượng', v: P, u: 'N' }, { l: 'Công có ích', v: Ac, u: 'J' }, { l: 'Công toàn phần', v: At, u: 'J' }, { l: 'Hiệu suất', v: H, u: '%' }, { l: 'Lực ma sát', v: Fms, u: 'N' }],
      steps: [
        { h: 'Bước 1 · Trọng lượng', f: 'P = 10m', c: `P = 10 · ${m} = ${f2(P)} N` },
        { h: 'Bước 2 · Công có ích', f: 'A_ci = P·h', c: `A_ci = ${f2(P)} · ${h} = ${f2(Ac)} J` },
        { h: 'Bước 3 · Công toàn phần', f: 'A_tp = F·l', c: `A_tp = ${F} · ${l} = ${f2(At)} J` },
        { h: 'Bước 4 · Hiệu suất', f: 'H = A_ci/A_tp', c: `H = ${f2(Ac)}/${f2(At)} = ${f2(H, 1)}%` },
        { h: 'Bước 5 · Lực ma sát', f: 'F_ms = (A_tp − A_ci)/l', c: `F_ms = ${f2(Fms)} N` },
      ],
    };
  },
};

export const coArch: Calc = {
  id: 'co_arch', cat: 'co', name: 'Lực đẩy Archimedes: chìm, nổi, lơ lửng', tag: 'F_A = d_lỏng·V',
  desc: 'Nhập thể tích, trọng lượng riêng của vật và của chất lỏng: xét trạng thái vật.',
  fields: [{ k: 'V', l: 'Thể tích vật', u: 'cm³', v: 500 }, { k: 'dv', l: 'Trọng lượng riêng của vật', u: 'N/m³', v: 7800 }, { k: 'dl', l: 'Trọng lượng riêng chất lỏng', u: 'N/m³', v: 10000 }],
  run(v) {
    const Vcm = num(v.V), dv = num(v.dv), dl = num(v.dl);
    const V = Vcm / 1e6, P = dv * V, FA = dl * V;
    const state = P > FA ? 'vật chìm xuống' : P < FA ? 'vật nổi' : 'lơ lửng';
    const st: Step[] = [
      { h: 'Bước 1 · Đổi thể tích', f: 'V = cm³ / 10⁶', c: `V = ${Vcm} cm³ = ${f3(V)} m³` },
      { h: 'Bước 2 · Trọng lượng', f: 'P = d_vật·V', c: `P = ${dv}·${f3(V)} = ${f2(P)} N` },
      { h: 'Bước 3 · Lực đẩy', f: 'F_A = d_lỏng·V', c: `F_A = ${dl}·${f3(V)} = ${f2(FA)} N` },
      { h: 'Bước 4 · So sánh', f: 'P với F_A', c: `P ${sgn(P - FA)} F_A ⇒ ${state}` },
    ];
    if (P < FA) st.push({ h: 'Bước 5 · Phần chìm', f: 'V_chìm = P/d_lỏng', c: `V_chìm = ${f2((P / dl) * 1e6)} cm³ (${f2((P / FA) * 100, 1)}% thể tích)` });
    const sub = Math.min(1, dv / dl);
    return {
      draw: { type: 'arch', sub, state, P, FA },
      out: [{ l: 'Trọng lượng P', v: P, u: 'N' }, { l: 'Lực đẩy F_A', v: FA, u: 'N' }, { l: 'Trạng thái', v: state, u: '', text: true }, { l: 'Lực cần giữ thêm', v: Math.abs(P - FA), u: 'N' }],
      steps: st,
    };
  },
};

export const coPress: Calc = {
  id: 'co_press', cat: 'co', name: 'Áp suất chất rắn và chất lỏng', tag: 'p = F/S · p = d·h',
  desc: 'Áp suất do vật đè lên mặt sàn, hoặc áp suất tại độ sâu h trong chất lỏng.',
  fields: [{ k: 'F', l: 'Áp lực', u: 'N', v: 400 }, { k: 'S', l: 'Diện tích tiếp xúc', u: 'cm²', v: 80 }, { k: 'd', l: 'Trọng lượng riêng chất lỏng', u: 'N/m³', v: 10000 }, { k: 'h', l: 'Độ sâu', u: 'm', v: 0.8 }],
  run(v) {
    const Scm = num(v.S), F = num(v.F), d = num(v.d), h = num(v.h);
    const S = Scm / 1e4, p = F / S, pl = d * h;
    return {
      out: [{ l: 'Áp suất rắn p', v: p, u: 'Pa' }, { l: 'Áp suất lỏng tại h', v: pl, u: 'Pa' }, { l: 'Tổng', v: p + pl, u: 'Pa' }],
      steps: [
        { h: 'Bước 1 · Đổi diện tích', f: 'S = cm² / 10⁴', c: `S = ${Scm} cm² = ${f3(S)} m²` },
        { h: 'Bước 2 · Áp suất chất rắn', f: 'p = F/S', c: `p = ${F}/${f3(S)} = ${f2(p)} Pa` },
        { h: 'Bước 3 · Áp suất chất lỏng', f: 'p = d·h', c: `p = ${d}·${h} = ${f2(pl)} Pa` },
      ],
    };
  },
};

export const nhietQ: Calc = {
  id: 'nhiet_q', cat: 'nhiet', name: 'Nhiệt lượng thu vào / toả ra', tag: 'Q = m·c·Δt',
  desc: 'Nhập khối lượng, nhiệt dung riêng và độ tăng nhiệt độ.',
  fields: [{ k: 'm', l: 'Khối lượng', u: 'kg', v: 2 }, { k: 'c', l: 'Nhiệt dung riêng', u: 'J/kg.K', v: 4200 }, { k: 't1', l: 'Nhiệt độ đầu', u: '°C', v: 25 }, { k: 't2', l: 'Nhiệt độ cuối', u: '°C', v: 100 }],
  run(v) {
    const m = num(v.m), c = num(v.c), t1 = num(v.t1), t2 = num(v.t2);
    const dt = t2 - t1, Q = m * c * dt;
    return {
      out: [{ l: 'Δt', v: dt, u: 'K' }, { l: 'Nhiệt lượng |Q|', v: Math.abs(Q), u: 'J' }, { l: 'Đổi ra', v: Math.abs(Q) / 1000, u: 'kJ' }],
      steps: [
        { h: 'Bước 1 · Độ biến thiên nhiệt độ', f: 'Δt = t₂ − t₁', c: `Δt = ${t2} − ${t1} = ${f2(dt)} K` },
        { h: 'Bước 2 · Nhiệt lượng', f: 'Q = m·c·Δt', c: `Q = ${m}·${c}·${f2(dt)} = ${f2(Math.abs(Q))} J` },
        { h: 'Bước 3 · Kết luận', f: 'Thu hay toả', c: Q > 0 ? 'Vật thu nhiệt (nóng lên)' : 'Vật toả nhiệt (nguội đi)' },
      ],
    };
  },
};

export const nhietMix: Calc = {
  id: 'nhiet_mix', cat: 'nhiet', name: 'Cân bằng nhiệt hai chất', tag: 'm₁c₁Δt₁ = m₂c₂Δt₂',
  desc: 'Trộn hai lượng nước (hoặc hai chất): giải phương trình cân bằng nhiệt.',
  fields: [
    { k: 'm1', l: 'Khối lượng 1', u: 'kg', v: 0.5 }, { k: 't1', l: 'Nhiệt độ 1', u: '°C', v: 100 }, { k: 'c1', l: 'Nhiệt dung riêng 1', u: 'J/kg.K', v: 4200 },
    { k: 'm2', l: 'Khối lượng 2', u: 'kg', v: 1 }, { k: 't2', l: 'Nhiệt độ 2', u: '°C', v: 20 }, { k: 'c2', l: 'Nhiệt dung riêng 2', u: 'J/kg.K', v: 4200 },
  ],
  run(v) {
    const m1 = num(v.m1), t1 = num(v.t1), c1 = num(v.c1), m2 = num(v.m2), t2 = num(v.t2), c2 = num(v.c2);
    const t = (m1 * c1 * t1 + m2 * c2 * t2) / (m1 * c1 + m2 * c2);
    return {
      out: [{ l: 'Nhiệt độ cân bằng', v: t, u: '°C' }, { l: 'Nhiệt toả ra', v: m1 * c1 * Math.abs(t1 - t), u: 'J' }, { l: 'Nhiệt thu vào', v: m2 * c2 * Math.abs(t - t2), u: 'J' }],
      steps: [
        { h: 'Bước 1 · Phương trình cân bằng', f: 'm₁c₁(t₁ − t) = m₂c₂(t − t₂)', c: `${m1}·${c1}(${t1} − t) = ${m2}·${c2}(t − ${t2})` },
        { h: 'Bước 2 · Giải', f: 't = (m₁c₁t₁ + m₂c₂t₂)/(m₁c₁ + m₂c₂)', c: `t = ${f2(t)} °C` },
        { h: 'Bước 3 · Kiểm tra', f: 'Q_toả = Q_thu', c: `Q = ${f2(m1 * c1 * Math.abs(t1 - t))} J` },
      ],
    };
  },
};

export const nhietFuel: Calc = {
  id: 'nhiet_fuel', cat: 'nhiet', name: 'Đốt nhiên liệu đun nước', tag: 'Q = q·m ; H = Q_ci/Q_tp',
  desc: 'Nhập lượng nước, độ tăng nhiệt, năng suất toả nhiệt và hiệu suất bếp.',
  fields: [{ k: 'm', l: 'Khối lượng nước', u: 'kg', v: 3 }, { k: 'dt', l: 'Độ tăng nhiệt', u: 'K', v: 80 }, { k: 'q', l: 'Năng suất toả nhiệt', u: 'J/kg', v: 44000000 }, { k: 'H', l: 'Hiệu suất', u: '%', v: 40 }],
  run(v) {
    const m = num(v.m), dt = num(v.dt), q = num(v.q), H = num(v.H);
    const Qi = m * 4200 * dt, Qt = Qi / (H / 100), mf = Qt / q;
    return {
      out: [{ l: 'Nhiệt có ích', v: Qi, u: 'J' }, { l: 'Nhiệt toàn phần', v: Qt, u: 'J' }, { l: 'Khối lượng nhiên liệu', v: mf, u: 'kg' }, { l: 'Đổi ra', v: mf * 1000, u: 'g' }],
      steps: [
        { h: 'Bước 1 · Nhiệt có ích', f: 'Q_ci = m·c·Δt', c: `Q_ci = ${m}·4200·${dt} = ${f2(Qi)} J` },
        { h: 'Bước 2 · Nhiệt toàn phần', f: 'Q_tp = Q_ci/H', c: `Q_tp = ${f2(Qi)}/${H / 100} = ${f2(Qt)} J` },
        { h: 'Bước 3 · Nhiên liệu', f: 'm = Q_tp/q', c: `m = ${f2(Qt)}/${q} = ${f3(mf)} kg` },
      ],
    };
  },
};

export const nhietJoule: Calc = {
  id: 'nhiet_joule', cat: 'nhiet', name: 'Điện năng biến thành nhiệt', tag: 'Q = I²·R·t',
  desc: 'Nhiệt lượng dây dẫn toả ra và lượng nước đun được trong thời gian t.',
  fields: [{ k: 'I', l: 'Cường độ dòng điện', u: 'A', v: 2 }, { k: 'R', l: 'Điện trở dây', u: 'Ω', v: 50 }, { k: 't', l: 'Thời gian', u: 'phút', v: 10 }, { k: 'm', l: 'Khối lượng nước', u: 'kg', v: 1 }],
  run(v) {
    const I = num(v.I), R = num(v.R), t = num(v.t) * 60, m = num(v.m);
    const Q = I * I * R * t, dT = Q / (m * 4200);
    return {
      out: [{ l: 'Nhiệt lượng', v: Q, u: 'J' }, { l: 'Nước tăng thêm', v: dT, u: '°C' }, { l: 'Công suất toả', v: I * I * R, u: 'W' }],
      steps: [
        { h: 'Bước 1 · Công suất toả nhiệt', f: 'P = I²R', c: `P = ${I}²·${R} = ${f2(I * I * R)} W` },
        { h: 'Bước 2 · Nhiệt lượng', f: 'Q = P·t = I²Rt', c: `Q = ${f2(I * I * R)}·${f2(t)} = ${f2(Q)} J` },
        { h: 'Bước 3 · Nếu dùng đun nước', f: 'Δt = Q/(m·c)', c: `Δt = ${f2(dT)} °C (bỏ qua hao phí)` },
      ],
    };
  },
};

export const tuTrans: Calc = {
  id: 'tu_trans', cat: 'tu', name: 'Máy biến áp', tag: 'U₁/U₂ = n₁/n₂',
  desc: 'Hiệu điện thế và số vòng hai cuộn: ra hiệu điện thế thứ cấp và dòng điện.',
  fields: [{ k: 'U1', l: 'Hiệu điện thế cuộn sơ cấp', u: 'V', v: 220 }, { k: 'n1', l: 'Số vòng sơ cấp', u: 'vòng', v: 4400 }, { k: 'n2', l: 'Số vòng thứ cấp', u: 'vòng', v: 220 }, { k: 'P', l: 'Công suất (bỏ trống nếu không cần)', u: 'W', v: 0 }],
  run(v) {
    const U1 = num(v.U1), n1 = num(v.n1), n2 = num(v.n2), P = num(v.P);
    const U2 = (U1 * n2) / n1;
    const out: CalcResult['out'] = [{ l: 'U₂', v: U2, u: 'V' }, { l: 'Tỉ số', v: n1 / n2, u: 'lần' }, { l: 'Máy', v: n1 > n2 ? 'hạ thế' : 'tăng thế', u: '', text: true }];
    const st: Step[] = [
      { h: 'Bước 1 · Công thức', f: 'U₁/U₂ = n₁/n₂', c: `${U1}/U₂ = ${n1}/${n2}` },
      { h: 'Bước 2 · Suy ra U₂', f: 'U₂ = U₁·n₂/n₁', c: `U₂ = ${U1}·${n2}/${n1} = ${f2(U2)} V` },
      { h: 'Bước 3 · Kết luận', f: 'So sánh n₁, n₂', c: `n₁ ${sgn(n1 - n2)} n₂ ⇒ máy ${n1 > n2 ? 'hạ thế' : 'tăng thế'}` },
    ];
    if (P > 0) {
      out.push({ l: 'I₁', v: P / U1, u: 'A' }, { l: 'I₂', v: P / U2, u: 'A' });
      st.push({ h: 'Bước 4 · Dòng điện (lý tưởng)', f: 'P = U₁I₁ = U₂I₂', c: `I₁ = ${f3(P / U1)} A · I₂ = ${f3(P / U2)} A` });
    }
    return { out, steps: st, draw: { type: 'coil', n1, n2 } };
  },
};

export const tuLoss: Calc = {
  id: 'tu_loss', cat: 'tu', name: 'Hao phí truyền tải điện', tag: 'P_hp = P²·R/U²',
  desc: 'Công suất truyền đi, hiệu điện thế đường dây, điện trở dây: ra công suất hao phí.',
  fields: [{ k: 'P', l: 'Công suất truyền đi', u: 'kW', v: 100 }, { k: 'U', l: 'Hiệu điện thế đường dây', u: 'kV', v: 10 }, { k: 'R', l: 'Điện trở dây dẫn', u: 'Ω', v: 5 }],
  run(v) {
    const P = num(v.P) * 1000, U = num(v.U) * 1000, R = num(v.R);
    const hp = (P * P * R) / (U * U);
    return {
      out: [{ l: 'Công suất hao phí', v: hp, u: 'W' }, { l: 'Tỉ lệ hao phí', v: (hp / P) * 100, u: '%' }, { l: 'Hiệu suất truyền tải', v: (1 - hp / P) * 100, u: '%' }],
      steps: [
        { h: 'Bước 1 · Đổi đơn vị', f: '1 kW = 1000 W ; 1 kV = 1000 V', c: `P = ${f2(P)} W · U = ${f2(U)} V` },
        { h: 'Bước 2 · Công suất hao phí', f: 'P_hp = P²R/U²', c: `P_hp = ${f2(P)}²·${R}/${f2(U)}² = ${f2(hp)} W` },
        { h: 'Bước 3 · Hiệu suất', f: 'H = 1 − P_hp/P', c: `H = ${f2((1 - hp / P) * 100, 2)}%` },
        { h: 'Bước 4 · Nhận xét', f: 'Tăng U gấp k ⇒ hao phí giảm k²', c: 'Muốn giảm hao phí, tăng hiệu điện thế truyền tải là cách hiệu quả nhất.' },
      ],
    };
  },
};

export const tuForce: Calc = {
  id: 'tu_force', cat: 'tu', name: 'Lực điện từ lên đoạn dây', tag: 'F = B·I·l·sin α',
  desc: 'Cảm ứng từ, dòng điện, chiều dài đoạn dây và góc hợp.',
  fields: [{ k: 'B', l: 'Cảm ứng từ', u: 'T', v: 0.5 }, { k: 'I', l: 'Cường độ dòng điện', u: 'A', v: 2 }, { k: 'l', l: 'Chiều dài đoạn dây', u: 'cm', v: 10 }, { k: 'a', l: 'Góc hợp', u: '°', v: 90 }],
  run(v) {
    const B = num(v.B), I = num(v.I), lcm = num(v.l), a = num(v.a);
    const l = lcm / 100, F = B * I * l * Math.sin((a * Math.PI) / 180);
    return {
      out: [{ l: 'Chiều dài', v: l, u: 'm' }, { l: 'Lực điện từ F', v: F, u: 'N' }],
      steps: [
        { h: 'Bước 1 · Đổi chiều dài', f: 'l = cm/100', c: `l = ${lcm} cm = ${f2(l)} m` },
        { h: 'Bước 2 · Lực điện từ', f: 'F = B·I·l·sin α', c: `F = ${B}·${I}·${f2(l)}·sin ${a}° = ${f3(F)} N` },
        { h: 'Bước 3 · Chiều lực', f: 'Quy tắc bàn tay trái', c: 'Đặt bàn tay trái sao cho đường sức xuyên vào lòng bàn tay, chiều từ cổ tay đến ngón tay là chiều dòng điện, ngón tay cái choãi 90° chỉ chiều lực.' },
      ],
    };
  },
};
