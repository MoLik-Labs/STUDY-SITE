import { describe, it, expect } from 'vitest';
import { SIM_DEF, energySolve, parseSim, refrGeom, shadowGeom, simNum, type SimState } from '../src/client/lib/sim/model';

const S = (p: Partial<SimState>): SimState => ({ ...SIM_DEF, ...p });

describe('băng thí nghiệm · mô hình', () => {
  it('khúc xạ: định luật Snell (1 → 1,33 tại 42°)', () => {
    const g = refrGeom(S({ th1: 42, n1: 1, n2: 1.33 }));
    expect(g.tir).toBe(false);
    expect(g.th2).toBeCloseTo((Math.asin(Math.sin((42 * Math.PI) / 180) / 1.33) * 180) / Math.PI, 6);
  });

  it('khúc xạ: phản xạ toàn phần khi đi từ môi trường chiết quang lớn ra nhỏ', () => {
    const g = refrGeom(S({ th1: 60, n1: 1.33, n2: 1 }));
    expect(g.tir).toBe(true);
    expect(g.crit).toBeCloseTo((Math.asin(1 / 1.33) * 180) / Math.PI, 6);
  });

  it('bóng tối: có vùng tối khi nguồn nhỏ và vật gần nguồn', () => {
    expect(shadowGeom(S({ rs: 22, ho: 62, xo: 330 })).hasUmBra).toBe(true);
  });

  it('bóng tối: không có vùng tối khi nguồn rộng và vật cao', () => {
    expect(shadowGeom(S({ rs: 60, ho: 12, xo: 330 })).hasUmBra).toBe(false);
  });

  it('động năng: không ma sát thì cơ năng bảo toàn đến cuối dốc', () => {
    const p = energySolve(S({ mu: 0, m: 1, h0: 1.5 }));
    expect(p.sStop).toBeCloseTo(p.L1 + p.L2, 6);
    for (const s of [0, p.L1 / 2, p.L1]) {
      const st = p.stateAt(s);
      expect(st.ek + st.et).toBeCloseTo(p.E0, 6);
    }
  });

  it('động năng: có ma sát thì bóng dừng trước khi hết băng', () => {
    const p = energySolve(S({ mu: 0.6, m: 0.2, h0: 0.5 }));
    expect(p.sStop).toBeLessThan(p.L1 + p.L2);
    expect(p.offEnd).toBe(false);
  });

  it('đọc dữ liệu lạ: giá trị sai rơi về mặc định, luôn tắt chế độ thả', () => {
    const r = parseSim({ st: 'nope', th1: 'x', run: true, n1: 99 });
    expect(r.st).toBe(SIM_DEF.st);
    expect(r.th1).toBe(SIM_DEF.th1);
    expect(r.n1).toBe(2.5);
    expect(r.run).toBe(false);
  });

  it('số kiểu Việt: dấu phẩy, bỏ số 0 thừa', () => {
    expect(simNum(1.5)).toBe('1,5');
    expect(simNum(2)).toBe('2');
    expect(simNum(-0.0001, 2)).toBe('0');
    expect(simNum(NaN)).toBe('—');
  });
});
