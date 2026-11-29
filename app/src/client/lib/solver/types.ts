export type Vals = Record<string, number | string>;
export interface Out {
  l: string;
  v: number | string;
  u: string;
  text?: boolean;
}
export interface Step {
  h: string;
  f: string;
  c: string;
}
/** Dữ liệu hình vẽ tự động; `Diagram` đọc đúng các trường này. */
export type Draw =
  | { type: 'circuit'; topology: string; U?: number; r?: number; R1?: number; R2?: number }
  | { type: 'lens'; f: number; d: number; h: number; kind: string }
  | { type: 'meet'; x1: number; x2: number; v1: number; v2: number; same: boolean; t: number; pos: number }
  | { type: 'arch'; sub: number; state: string; P?: number; FA?: number }
  | { type: 'coil'; n1: number; n2: number };
export interface CalcResult {
  out: Out[];
  steps: Step[];
  note?: string;
  draw?: Draw;
}
export interface Field {
  k: string;
  l: string;
  u?: string;
  v: number | string;
  /** Ô chọn một trong các lựa chọn (thay vì nhập số). */
  opts?: [string, string][];
}
export interface Calc {
  id: string;
  cat: string;
  name: string;
  tag: string;
  desc: string;
  fields: Field[];
  run(v: Vals): CalcResult;
}
