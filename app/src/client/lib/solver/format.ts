// Định dạng số kiểu Việt Nam (dấu phẩy thập phân) và chỉ số dưới.
export const f2 = (x: number, d = 2): string => {
  if (!Number.isFinite(x)) return '—';
  let s = x.toFixed(d).replace(/\.?0+$/, '');
  if (s === '' || s === '-0') s = '0';
  return s.replace('.', ',');
};
export const f3 = (x: number): string => f2(x, 3);
export const sub = (n: number | string): string =>
  String(n).replace(/1/g, '₁').replace(/2/g, '₂').replace(/3/g, '₃');
