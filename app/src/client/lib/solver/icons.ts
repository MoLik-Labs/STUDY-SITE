// Biểu tượng của thẻ dạng bài (port từ bản cũ). Chuỗi cố định, không chứa dữ liệu người dùng.
export const ICONS: Record<string, string> = {
  circ: '<svg viewBox="0 0 40 24"><path d="M2 12h7M31 12h7" stroke="currentColor" stroke-width="1.4" fill="none"/><rect x="9" y="8" width="8" height="8" fill="none" stroke="currentColor" stroke-width="1.2"/><rect x="23" y="8" width="8" height="8" fill="none" stroke="currentColor" stroke-width="1.2"/><path d="M19 8v8" stroke="currentColor" stroke-width="1.2"/></svg>',
  lens: '<svg viewBox="0 0 40 24"><path d="M20 2c4 4 4 16 0 20-4-4-4-16 0-20Z" fill="none" stroke="currentColor" stroke-width="1.3"/><path d="M2 12h36" stroke="currentColor" stroke-width=".8" stroke-dasharray="2 2"/><circle cx="28" cy="12" r="1.2" fill="currentColor"/></svg>',
  move: '<svg viewBox="0 0 40 24"><path d="M3 18h34" stroke="currentColor" stroke-width="1"/><circle cx="8" cy="11" r="2" fill="currentColor"/><path d="M13 11h13M22 7l5 4-5 4" fill="none" stroke="currentColor" stroke-width="1.3"/></svg>',
  heat: '<svg viewBox="0 0 40 24"><rect x="17" y="2" width="6" height="20" rx="3" fill="none" stroke="currentColor" stroke-width="1.3"/><rect x="19" y="12" width="2" height="8" fill="currentColor"/><path d="M28 6v12M32 9v6" stroke="currentColor" stroke-width="1.1"/></svg>',
  coil: '<svg viewBox="0 0 40 24"><path d="M6 18c0-8 6-8 6 0s6 8 6 0 6-8 6 0 6 8 6 0" fill="none" stroke="currentColor" stroke-width="1.3"/><path d="M2 6h36" stroke="currentColor" stroke-width=".8"/></svg>',
};

/** Biểu tượng theo nhóm dạng bài. */
export const iconFor = (cat: string): string =>
  ICONS[cat === 'el' ? 'circ' : cat === 'quang' ? 'lens' : cat === 'co' ? 'move' : cat === 'nhiet' ? 'heat' : 'coil'];
