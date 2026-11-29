import { describe, it, expect } from 'vitest';
import { CALCS, calcById } from '../src/client/lib/solver/index';

const val = (r: { out: { l: string; v: number | string }[] }, label: string) => {
  const o = r.out.find(x => x.l === label);
  if (!o) throw new Error(`thiếu dòng kết quả: ${label}`);
  return o.v;
};

describe('bộ tính', () => {
  it('đủ 28 bộ, id duy nhất', () => {
    expect(CALCS).toHaveLength(28);
    expect(new Set(CALCS.map(c => c.id)).size).toBe(28);
  });

  it('mọi bộ chạy được với giá trị mặc định', () => {
    for (const c of CALCS) {
      const vals: Record<string, number | string> = {};
      for (const f of c.fields) vals[f.k] = f.opts ? f.opts[0][0] : Number(f.v);
      const r = c.run(vals);
      expect(r.out.length, c.id).toBeGreaterThan(0);
      expect(r.steps.length, c.id).toBeGreaterThan(0);
    }
  });

  it('điện trở dây theo ρ, l, S (đổi đơn vị mm² → m² đúng)', () => {
    const r = calcById('el_rho')!.run({ rho: 1.7e-8, l: 100, S: 0.5, U: 220 });
    expect(val(r, 'Điện trở dây')).toBeCloseTo(3.4, 6);
    expect(r.steps[0].c).toContain('5.00e-7 m²');
  });

  it('thấu kính hội tụ: ảnh thật', () => {
    const r = calcById('quang_lens')!.run({ type: 'conv', f: 12, d: 30, h: 3 });
    expect(val(r, 'd′')).toBeCloseTo(20, 6);
    expect(val(r, 'h′')).toBeCloseTo(2, 6);
    expect(val(r, 'Tính chất')).toBe('thật, ngược chiều');
  });

  it('mạch nối tiếp: tổng điện trở và dòng', () => {
    const r = calcById('el_circuit')!.run({ topology: 'ser', U: 12, r: 0, R1: 6, R2: 6, R3: 6 });
    expect(val(r, 'R tương đương')).toBeCloseTo(18, 6);
    expect(val(r, 'I toàn mạch')).toBeCloseTo(12 / 18, 6);
  });

  it('cầu dây: vị trí con chạy', () => {
    const r = calcById('el_cauday')!.run({ R1: 6, R2: 4, L: 100 });
    expect(val(r, 'Chiều dài đoạn trái l₁')).toBeCloseTo(60, 6);
  });

  it('hiệu suất bếp: thời gian đun', () => {
    const r = calcById('nhiet_hieusuat')!.run({ m: 2, t1: 20, t2: 100, c: 4200, P: 1000, H: 80, q: 44000000 });
    // Q_ci = 2·4200·80 = 672000 J; Q_tp = 840000 J; t = 840 s
    expect(val(r, 'Thời gian đun')).toBeCloseTo(840, 6);
  });
});
