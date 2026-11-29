import { describe, it, expect } from 'vitest';
import {
  LAB_DEFAULT,
  archSolve,
  dcAlerts,
  dcSolve,
  float,
  fitLine,
  heatSolve,
  logCsv,
  optSolve,
  parseLab,
  type LabState,
} from '../src/client/lib/lab/model';
import { simRecordCells, SIM_DEF } from '../src/client/lib/sim/model';

const L = (p: Partial<LabState>): LabState => ({ ...LAB_DEFAULT, ...p });

describe('bàn điện · dcSolve', () => {
  it('chế độ A: R + biến trở, I = E/(R + Rv + r)', () => {
    const r = dcSolve(L({ mode: 'A', E: 6, Rv: 8 }));
    expect(r.I).toBeCloseTo(6 / 18.4, 9);
    expect(r.U).toBeCloseTo((6 / 18.4) * 10, 9);
    expect(r.Req).toBe(18);
  });

  it('chế độ B: nối tiếp R1 = 6 Ω, R2 = 12 Ω, U = U1 + U2', () => {
    const r = dcSolve(L({ mode: 'B', E: 6, Rv: 8 }));
    expect(r.I).toBeCloseTo(6 / 26.4, 9);
    expect(r.U1 + r.U2).toBeCloseTo(r.U, 9);
    expect(r.Req).toBe(18);
  });

  it('chế độ C: song song, 6 ∥ 12 = 4 Ω, I = I1 + I2', () => {
    const r = dcSolve(L({ mode: 'C', E: 6, Rv: 8 }));
    expect(r.Req).toBeCloseTo(4, 9);
    expect(r.I).toBeCloseTo(6 / 12.4, 9);
    expect(r.I1 + r.I2).toBeCloseTo(r.I, 9);
    expect(r.U1).toBeCloseTo(r.U2, 9);
  });

  it('khoá K mở: không có dòng', () => {
    const r = dcSolve(L({ sw: false, mode: 'B' }));
    expect(r.I).toBe(0);
    expect(r.U).toBe(0);
  });

  it('cảnh báo: mạch hở, quá thang ampe kế, quá công suất', () => {
    expect(dcAlerts(L({ sw: false }), dcSolve(L({ sw: false }))).map(a => a.k)).toEqual(['hở']);
    const hot = L({ mode: 'A', E: 12, Rv: 0 });
    const kinds = dcAlerts(hot, dcSolve(hot)).map(a => a.k);
    expect(kinds).toEqual(['quá', 'nóng']);
    expect(dcAlerts(L({}), dcSolve(L({}))).length).toBe(0);
  });

  it('hồi quy: hệ số góc của điểm nằm trên đường thẳng qua gốc', () => {
    const fit = fitLine([
      { U: 1, I: 0.5 },
      { U: 2, I: 1 },
      { U: 3, I: 1.5 },
    ]);
    expect(fit.k).toBeCloseTo(0.5, 9);
    expect(fit.n).toBe(3);
    const noisy = fitLine([
      { U: 1, I: 0.52 },
      { U: 2, I: 0.98 },
      { U: 3, I: 1.51 },
    ]);
    expect(noisy.k).toBeGreaterThan(0.48);
    expect(noisy.k).toBeLessThan(0.52);
  });
});

describe('bàn quang · optSolve', () => {
  it('vật ngoài tiêu cự: 1/f = 1/d + 1/d′ (f = 12, d = 30 ⇒ d′ = 20)', () => {
    const o = optSolve(L({ lensF: 12, dObj: 30 }));
    expect(o.real).toBe(true);
    expect(o.dp).toBeCloseTo(20, 9);
    expect(o.k).toBeCloseTo(-20 / 30, 9);
  });

  it('vật trong tiêu cự: ảnh ảo, d′ âm, phóng đại lớn hơn 1', () => {
    const o = optSolve(L({ lensF: 12, dObj: 10 }));
    expect(o.real).toBe(false);
    expect(o.dp).toBeCloseTo(-60, 9);
    expect(Math.abs(o.k)).toBeCloseTo(6, 9);
  });
});

describe('bàn cơ · archSolve', () => {
  it('nhôm, chưa ngập: số chỉ lực kế bằng trọng lượng', () => {
    const a = archSolve(L({ mat: 'nhom', depth: 0 }));
    expect(a.m).toBeCloseTo(2700 * 216e-6, 9);
    expect(a.FA).toBe(0);
    expect(a.F).toBeCloseTo(a.P, 9);
    expect(a.full).toBe(false);
  });

  it('ngập hoàn toàn trong nước: F_A = d·g·V = 2,16 N, số chỉ = P − F_A', () => {
    const a = archSolve(L({ mat: 'nhom', liq: 'nuoc', depth: 100 }));
    expect(a.FA).toBeCloseTo(2.16, 9);
    expect(a.F).toBeCloseTo(a.P - 2.16, 9);
    expect(a.full).toBe(true);
    expect(a.scale).toBeCloseTo(0.35 + 0.216, 9);
  });

  it('dầu nhẹ hơn nước: lực đẩy nhỏ hơn', () => {
    const w = archSolve(L({ depth: 100, liq: 'nuoc' }));
    const o = archSolve(L({ depth: 100, liq: 'dau' }));
    expect(o.FA).toBeLessThan(w.FA);
  });
});

describe('bàn nhiệt · heatSolve', () => {
  it('mặc định 200 g ở 80 °C và 300 g ở 20 °C ⇒ 44 °C, Q toả = Q thu', () => {
    const h = heatSolve(L({}));
    expect(h.teq).toBeCloseTo(44, 9);
    expect(h.Q1).toBeCloseTo(30240, 6);
    expect(h.Q2).toBeCloseTo(30240, 6);
    expect(h.hot).toBe(1);
  });
});

describe('định dạng số và trạng thái đã lưu', () => {
  it('float giữ số nguyên lớn và bỏ số 0 thừa', () => {
    expect(float(7800, 0)).toBe('7800');
    expect(float(0.5, 2)).toBe('0.5');
    expect(float(1.23, 2)).toBe('1.23');
    expect(float(-0.001, 2)).toBe('0');
  });

  it('parseLab rơi về mặc định với dữ liệu hỏng và kẹp khoảng giá trị', () => {
    expect(parseLab(null).st).toBe('dc');
    expect(parseLab({ st: 'sim' }).st).toBe('dc');
    expect(parseLab({ E: 99 }).E).toBe(12);
    expect(parseLab({ mode: 'Z' }).mode).toBe('A');
    expect(parseLab({ liq: 'xăng' }).liq).toBe('nuoc');
  });

  it('parseLab bỏ điểm đo không hợp lệ và dòng sổ thiếu thời gian', () => {
    const p = parseLab({
      rec: [{ U: 2, I: 0.2, mode: 'C' }, { U: 2, I: 0, mode: 'A' }, 'rác'],
      log: [{ st: 'dc', at: 1, cells: ['a'] }, { st: 'dc', cells: [] }],
    });
    expect(p.rec).toEqual([{ U: 2, I: 0.2, mode: 'C' }]);
    expect(p.log.length).toBe(1);
  });

  it('logCsv: có BOM, có tên bàn tiếng Việt và thoát dấu ngoặc kép', () => {
    const csv = logCsv([{ st: 'dc', at: 0, cells: ['R="10"'] }]);
    expect(csv.startsWith('\ufeff')).toBe(true);
    expect(csv).toContain('"Bàn 1 · Điện"');
    expect(csv).toContain('"R=""10"""');
  });

  it('dòng ghi từ băng thí nghiệm: khúc xạ có đủ n₁, n₂, i, r', () => {
    const cells = simRecordCells({ ...SIM_DEF, st: 'refr', n1: 1, n2: 1.33, th1: 42 });
    expect(cells[0]).toContain('khúc xạ');
    expect(cells.length).toBe(3);
    expect(cells[2].startsWith('r=')).toBe(true);
  });
});

import { parseRoute, href } from '../src/client/router';
describe('định tuyến phòng thí nghiệm', () => {
  it('#/lab mở trang phòng thí nghiệm và có liên kết', () => {
    expect(parseRoute('#/lab')).toEqual({ name: 'lab' });
    expect(href.lab()).toBe('#/lab');
  });
});
