// Danh mục nhạc nền dùng chung cho Worker (/api/music/presets) và giao diện.
// Âm thanh được TẠO TRONG TRÌNH DUYỆT (Web Audio), không có tệp nhạc đóng gói sẵn.
// Muốn nghe nhạc của chính bạn, dùng mục "Phát tệp của bạn" trong trang Nhạc.

export type MusicKind = 'noise' | 'rain' | 'pad' | 'lofi';

export interface MusicPreset {
  id: string;
  name: string;
  kind: MusicKind;
  note: string;
}

export const MUSIC_PRESETS: readonly MusicPreset[] = [
  { id: 'brown', name: 'Tiếng ồn nâu', kind: 'noise', note: 'Trầm và êm, che tiếng xung quanh' },
  { id: 'rain', name: 'Mưa nhẹ', kind: 'rain', note: 'Tiếng mưa tổng hợp, có nhịp chậm' },
  { id: 'pad', name: 'Nền ấm', kind: 'pad', note: 'Hợp âm chậm, không có nhịp' },
  { id: 'lofi', name: 'Lo-fi chậm', kind: 'lofi', note: 'Hợp âm chậm kèm nhịp nhẹ và tiếng hiss' },
];

export const MUSIC_KINDS: readonly MusicKind[] = ['noise', 'rain', 'pad', 'lofi'];

export function presetById(id: string): MusicPreset | undefined {
  return MUSIC_PRESETS.find(p => p.id === id);
}
