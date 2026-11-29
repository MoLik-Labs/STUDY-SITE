// Giao diện: 13 bộ màu, 14 màu nhấn, và các tuỳ chọn đọc (cỡ chữ, mật độ, bo góc, độ rộng dòng).
// Biến màu được gán thẳng lên :root, nên không cần một khối CSS riêng cho từng theme.

/** Thứ tự: paper, card, card-2, ink, ink-2, ink-3, rule, rule-2, accent, accent-soft, green, green-soft, heat1–4 */
type Palette = readonly [
  string, string, string, string, string, string, string, string,
  string, string, string, string, string, string, string, string,
];

export interface Theme {
  id: string;
  name: string;
  note: string;
  pal: Palette;
}

export const THEMES: readonly Theme[] = [
  { id: 'paper', name: 'Giấy cũ', note: 'Mặc định · editorial', pal: ['#f4f1ea', '#fbfaf6', '#efeade', '#17150f', '#4f4a41', '#6b6355', '#dbd5c6', '#c6bfae', '#8b2e22', '#f0e3dd', '#3f6b4e', '#e4ece4', '#e6ded0', '#cfc3ae', '#a98f74', '#8b2e22'] },
  { id: 'midnight', name: 'Đêm than', note: 'Nền tối · chữ ngà', pal: ['#12110e', '#1b1a15', '#23211a', '#efeade', '#c3bcae', '#a09a8b', '#2e2b24', '#423d33', '#d98d5b', '#3a2b1c', '#7fb08a', '#1f2c21', '#2a261e', '#3d372b', '#6b5c43', '#d98d5b'] },
  { id: 'moss', name: 'Rêu', note: 'Xanh dịu · dễ chịu', pal: ['#eef0e7', '#f7f8f2', '#e3e7d9', '#1b211a', '#48513f', '#6d7663', '#d3d8c6', '#bcc4ab', '#4a6b3a', '#dfe6d2', '#3f6b4e', '#e0e9db', '#e2e6d6', '#c6cfb2', '#94a67c', '#4a6b3a'] },
  { id: 'slate', name: 'Chì xanh', note: 'Lạnh · tập trung', pal: ['#eef0f3', '#f8f9fb', '#e4e8ee', '#14181f', '#454e5c', '#6c7787', '#d2d8e2', '#b9c2d0', '#2f5f92', '#dbe5f1', '#3c6b5a', '#dfe9e6', '#e2e7ef', '#c3cee0', '#8fa3c2', '#2f5f92'] },
  { id: 'amber', name: 'Hổ phách', note: 'Ấm · như giấy cũ', pal: ['#f7efe0', '#fdf8ec', '#f0e4cd', '#20180e', '#54452f', '#7a684d', '#e2d3b6', '#cdb995', '#a85a1c', '#f3e0c6', '#4c6b3f', '#e6ebd9', '#efe2c9', '#dcc79f', '#bf9d6b', '#a85a1c'] },
  { id: 'pixel', name: 'Pixel giấy', note: 'Ô vuông · viền đậm', pal: ['#f2f2ee', '#fffef8', '#e6e6df', '#111111', '#3b3b3b', '#63635b', '#c9c9bf', '#a3a396', '#1f6f4a', '#dcece2', '#1f6f4a', '#dcece2', '#dfe0d6', '#b9bcab', '#7d9c86', '#1f6f4a'] },
  { id: 'pixelnight', name: 'Pixel đêm', note: 'Ô vuông · nền tối', pal: ['#14161a', '#1c2026', '#262b33', '#eef1f4', '#b9c0c9', '#98a2ae', '#333a44', '#48505c', '#5fd39a', '#1c3329', '#5fd39a', '#1c3329', '#232b26', '#2f4438', '#3f7a5d', '#5fd39a'] },
  { id: 'ivory', name: 'Ngà', note: 'Trắng ngà · vàng cổ', pal: ['#f7f4ec', '#fffdf7', '#efe9dc', '#1a1813', '#4a453a', '#6f6959', '#e0d9c8', '#c9bfa6', '#8a6a2f', '#f0e6cd', '#4a6b45', '#e6ecdd', '#eee8d9', '#ddd2b6', '#c2ad7f', '#8a6a2f'] },
  { id: 'bordeaux', name: 'Rượu vang', note: 'Đỏ trầm · sang', pal: ['#f4ecea', '#fbf6f4', '#ece0dd', '#1e1416', '#503c40', '#7a6266', '#e2d2cf', '#cbb0ab', '#6f2433', '#f0dcdf', '#456b52', '#e2ecdf', '#efe0df', '#dcc2c1', '#bd8f92', '#6f2433'] },
  { id: 'ink', name: 'Mực', note: 'Xanh mực · giấy trắng', pal: ['#eef1f4', '#f9fbfc', '#e3e9ef', '#0f1620', '#3b4a5c', '#657485', '#d3dbe3', '#b8c4d0', '#1d3a5c', '#dde6f0', '#2f6b5a', '#dcebe5', '#e1e7ee', '#c2cfdf', '#8ba1bd', '#1d3a5c'] },
  { id: 'lotus', name: 'Sen', note: 'Hồng phấn · dịu', pal: ['#f6efef', '#fdf8f8', '#efe2e3', '#221a1c', '#544246', '#7e6a6e', '#e4d5d7', '#cfb6b9', '#8c4353', '#f4e0e4', '#4b6b55', '#e4ecdf', '#efe1e2', '#ddc6c9', '#c19ba2', '#8c4353'] },
  { id: 'graphite', name: 'Than chì', note: 'Xám đậm · tối giản', pal: ['#222426', '#2c2f32', '#35393d', '#f3f2ef', '#c6c4bd', '#a3a09a', '#3c4044', '#51565b', '#d9b26a', '#3a3325', '#8fbf9a', '#24312a', '#2f3234', '#454136', '#7a6a45', '#d9b26a'] },
  { id: 'ocean', name: 'Biển', note: 'Xanh sâu · mát', pal: ['#e9eef2', '#f7fafc', '#dde5eb', '#101a1e', '#354a52', '#5e7480', '#cfdae1', '#b2c3cd', '#1e5f6f', '#d5e8ec', '#2b6b5f', '#d9eae7', '#dde7ec', '#bfd3dc', '#87a9b8', '#1e5f6f'] },
];

/** 14 màu nhấn; '' nghĩa là dùng màu của theme. */
export const ACCENTS: readonly string[] = ['', '#8b2e22', '#2f5f92', '#4a6b3a', '#a85a1c', '#7a3f8c', '#0f6b6b', '#b03060', '#6f2433', '#1d3a5c', '#8c4353', '#2b6b4f', '#8a6a2f', '#4b4f8a'];

const VAR_NAMES = [
  '--paper', '--card', '--card-2', '--ink', '--ink-2', '--ink-3', '--rule', '--rule-2',
  '--accent', '--accent-soft', '--green', '--green-soft', '--heat1', '--heat2', '--heat3', '--heat4',
] as const;

export type ThemeId = string;
export const isThemeId = (v: unknown): v is ThemeId => THEMES.some(t => t.id === v);

export interface Reading {
  theme: ThemeId;
  accent: string;
  /** Cỡ chữ gốc = 1 (80–130%). */
  fs: number;
  density: 'cozy' | 'compact';
  radius: 'sharp' | 'soft';
  /** Số ký tự trên một dòng khi đọc bài. */
  measure: number;
  /** Chiều cao dòng. */
  line: number;
  underline: boolean;
  motion: boolean;
}

export const DEFAULT_READING: Reading = {
  theme: 'paper', accent: '', fs: 1, density: 'cozy', radius: 'sharp',
  measure: 68, line: 1.62, underline: false, motion: true,
};

/** Đọc cài đặt từ dữ liệu lạ: giá trị sai rơi về mặc định, số bị kẹp về khoảng hợp lý. */
export function parseReading(raw: unknown): Reading {
  const o = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const num = (v: unknown, lo: number, hi: number, d: number) =>
    typeof v === 'number' && Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : d;
  const d = DEFAULT_READING;
  return {
    theme: isThemeId(o.theme) ? o.theme : d.theme,
    accent: ACCENTS.includes(o.accent as string) ? (o.accent as string) : d.accent,
    fs: num(o.fs, 0.8, 1.3, d.fs),
    density: o.density === 'compact' ? 'compact' : 'cozy',
    radius: o.radius === 'soft' ? 'soft' : 'sharp',
    measure: Math.round(num(o.measure, 45, 90, d.measure)),
    line: Math.round(num(o.line, 1.3, 2.1, d.line) * 100) / 100,
    underline: o.underline === true,
    motion: o.motion !== false,
  };
}

/** Áp lên <html>. Gọi trước lần vẽ đầu để không nháy sai màu. */
export function applyReading(r: Reading): void {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  const theme = THEMES.find(t => t.id === r.theme) ?? THEMES[0];
  theme.pal.forEach((v, i) => root.style.setProperty(VAR_NAMES[i], v));
  if (r.accent) root.style.setProperty('--accent', r.accent);
  root.dataset.theme = theme.id;
  root.dataset.density = r.density;
  root.dataset.radius = r.radius;
  root.dataset.motion = r.motion ? 'on' : 'off';
  root.dataset.underline = r.underline ? 'on' : 'off';
  root.style.setProperty('--fs', String(r.fs));
  root.style.setProperty('--measure', `${r.measure}ch`);
  root.style.setProperty('--lh', String(r.line));
}

/** Bốn màu xem trước: nền, thẻ, nhấn, chữ. */
export const swatchOf = (t: Theme): string[] => [t.pal[0], t.pal[1], t.pal[8], t.pal[3]];
