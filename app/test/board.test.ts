import { describe, it, expect } from 'vitest';
import {
  cirLeaf,
  cirParseFormula,
  cirSeries,
  cirPar,
  cirSolve,
  cirStr,
  cirLeaves,
  cirFindParent,
  deleteNode,
  insertNew,
  moveLeaf,
  tidy,
  parseBoard,
  defaultBoard,
  type CirModel,
  type CirNode,
} from '../src/client/lib/board/model';
import { buildSolve, sampleBuilds, parseBuild, addChild, bR, bGroup } from '../src/client/lib/builder/model';

const model = (root: CirNode, U = 12, r = 0): CirModel => ({ ...defaultBoard(), U, r, root });

describe('bảng mạch · công thức', () => {
  it('đọc "R1 // R2 nt R3" thành (song song) nối tiếp R3', () => {
    const p = cirParseFormula('R1 // R2 nt R3');
    expect(cirStr(p.root)).toBe('(R1 // R2) nt R3');
  });

  it('đọc số liệu gắn với linh kiện và nguồn U=, r=', () => {
    const p = cirParseFormula('R1 // R2 R1=6 R2=12 U=9 r=1');
    expect(p.U).toBe(9);
    expect(p.r).toBe(1);
    const s = cirSolve(p.root, p.U, p.r);
    expect(s.Req).toBeCloseTo(4, 9);
    expect(s.I).toBeCloseTo(9 / 5, 9);
  });

  it('báo lỗi tiếng Việt khi công thức cụt hoặc có ký tự lạ', () => {
    expect(() => cirParseFormula('R1 nt')).toThrow('Công thức bị cụt');
    expect(() => cirParseFormula('R1 @ R2')).toThrow('Ký tự lạ');
  });

  it('phân biệt Đ (bóng đèn) và K (công tắc) theo chữ đầu', () => {
    const p = cirParseFormula('Đ1 nt K1');
    const names = cirLeaves(p.root).map(l => l.k);
    expect(names).toEqual(['L', 'K']);
  });
});

describe('bảng mạch · bộ giải', () => {
  it('nối tiếp và song song: R = 6 + (6 // 6) = 9 Ω, I = 12/9', () => {
    const root = cirSeries([cirLeaf('R', 6, 'R1'), cirPar([cirLeaf('R', 6, 'R2'), cirLeaf('R', 6, 'R3')])]);
    const s = cirSolve(root, 12, 0);
    expect(s.Req).toBeCloseTo(9, 9);
    expect(s.I).toBeCloseTo(12 / 9, 9);
  });

  it('khoá mở: mạch hở, dòng bằng 0', () => {
    const k = cirLeaf('K', 0, 'K1');
    k.closed = false;
    const s = cirSolve(cirSeries([cirLeaf('R', 6, 'R1'), k]), 12, 0);
    expect(s.open).toBe(true);
    expect(s.I).toBe(0);
  });

  it('ampe kế có điện trở 0; vôn kế mắc nối tiếp chặn dòng', () => {
    const s1 = cirSolve(cirSeries([cirLeaf('R', 6, 'R1'), cirLeaf('A', 0, 'A1')]), 12, 0);
    expect(s1.Req).toBeCloseTo(6, 9);
    const s2 = cirSolve(cirSeries([cirLeaf('R', 6, 'R1'), cirLeaf('V', 0, 'V1')]), 12, 0);
    expect(s2.open).toBe(true);
  });
});

describe('bảng mạch · thao tác', () => {
  it('tidy gộp nhóm lồng và đánh lại tên R1, R2…', () => {
    const root = cirSeries([cirLeaf('R', 1, 'X'), cirSeries([cirLeaf('R', 2, 'Y')])]);
    const t = tidy(model(root));
    expect(t.root.t).toBe('s');
    expect(cirLeaves(t.root).map(l => l.name)).toEqual(['R1', 'R2']);
  });

  it('xoá phần tử cuối nhóm thì nhóm được giữ bằng một điện trở', () => {
    const only = cirLeaf('R', 5, 'R1');
    const root = cirSeries([only, cirLeaf('R', 3, 'R2')]);
    const r1 = deleteNode(model(root), only.id);
    const r2 = deleteNode(r1.model, cirLeaves(r1.model.root)[0].id);
    expect(cirLeaves(r2.model.root).length).toBe(1);
  });

  it('thêm điện trở vào một nhánh bằng chỉ số', () => {
    const a = cirLeaf('R', 1, 'R1');
    const root = cirPar([cirSeries([a, cirLeaf('R', 2, 'R2')]), cirLeaf('R', 4, 'R4')]);
    const r = insertNew(model(root), 'R', { mode: 'item', chainId: root.kids[0].id, index: 1, itemId: a.id });
    const names = (r.model.root as { kids: CirNode[] }).kids[0] as { kids: CirNode[] };
    expect(names.kids.length).toBe(3);
  });

  it('kéo vôn kế lên một điện trở đặt vôn kế song song, không làm mạch hở', () => {
    const r1 = cirLeaf('R', 6, 'R1');
    const root = cirSeries([r1, cirLeaf('R', 6, 'R2')]);
    const r = insertNew(model(root), 'V', { mode: 'item', chainId: root.id, index: 0, itemId: r1.id });
    const hit = cirFindParent(r.model.root, r1.id);
    expect(hit && hit.node.t === 'e' && hit.node.probe).toBe(true);
    expect(cirSolve(r.model.root, 12, 0).open).toBe(false);
  });

  it('chuyển linh kiện thành nhánh song song mới', () => {
    const a = cirLeaf('R', 6, 'R1');
    const root = cirSeries([a, cirLeaf('R', 6, 'R2')]);
    const r = moveLeaf(model(root), a.id, { mode: 'new' });
    // R2 còn lại thành nhóm nối tiếp một phần tử; R1 đứng song song với nó: 6 // 6 = 3 Ω.
    expect(r.model.root.t).toBe('p');
    expect(cirSolve(r.model.root, 12, 0).Req).toBeCloseTo(3, 9);
  });

  it('dữ liệu lưu hỏng được thay bằng mạch mặc định', () => {
    const m = parseBoard({ root: { t: 's', id: 'x', kids: null }, U: 'abc', gen: { kind: 'lạ' } });
    expect(m.root.t).toBe('p');
    expect(m.U).toBe(12);
    expect(m.gen.kind).toBe('battery');
  });
});

describe('trình dựng mạch', () => {
  it('mẫu "mạch hỗn hợp": U=24, r=1 cho I = 6 A', () => {
    const s = buildSolve(sampleBuilds.mixed);
    expect(s.Req).toBeCloseTo(3, 9);
    expect(s.I).toBeCloseTo(6, 9);
  });

  it('mẫu cầu cân bằng: R_tđ = 10 + 25 = 35 Ω', () => {
    expect(buildSolve(sampleBuilds.balanced).Req).toBeCloseTo(35, 9);
  });

  it('đánh số điện trở theo thứ tự vẽ R₁, R₂…', () => {
    const s = buildSolve(sampleBuilds.bridge);
    expect(s.rows.map(r => r.n)).toEqual(['R₁', 'R₂', 'R₃']);
  });

  it('thêm nhóm lồng vào một nhóm rồi tính lại', () => {
    const root = bGroup('series', [bR(10)]);
    const next = addChild(root, root.id, bGroup('parallel', [bR(10), bR(10)]));
    expect(buildSolve({ root: next, U: 10, r: 0 }).Req).toBeCloseTo(15, 9);
  });

  it('parseBuild sửa dữ liệu hỏng', () => {
    const m = parseBuild({ root: { type: 'series', children: [] } });
    expect(m.root.type).toBe('series');
    expect((m.root.children ?? []).length).toBeGreaterThan(0);
  });
});
