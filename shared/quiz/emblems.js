// Decorative line emblems (gold on indigo). They mark the kind of story, never depict a
// real person, place or object, and are hidden from screen readers.

const P = {
  quill: '<path d="M46 8C30 12 20 26 16 46l4 2c6-16 14-26 28-34"/><path d="M16 46l-4 10"/><path d="M22 38c6-2 12-6 16-12"/>',
  torch: '<path d="M26 30h12l-3 22h-6z"/><path d="M24 30h16"/><path d="M32 26c-6-4-5-10 0-16 5 6 6 12 0 16z"/><path d="M28 56h8"/>',
  ship: '<path d="M10 42h44l-6 10H16z"/><path d="M32 10v32"/><path d="M32 12c10 6 12 16 12 26H32"/><path d="M32 16c-8 6-10 14-10 22h10"/><path d="M6 56c6-3 10-3 16 0s10 3 16 0 10-3 16 0"/>',
  arch: '<path d="M14 56V30a18 18 0 0 1 36 0v26"/><path d="M20 56V31a12 12 0 0 1 24 0v25"/><path d="M10 56h44"/><path d="M32 8v5"/>',
  lamp: '<path d="M32 6v10"/><path d="M20 16h24"/><path d="M22 16l-4 18h28l-4-18"/><path d="M18 34c0 8 6 12 14 12s14-4 14-12"/><path d="M32 46v8M26 56h12"/>',
  book: '<path d="M8 14c8-2 16-1 24 4v36c-8-5-16-6-24-4z"/><path d="M56 14c-8-2-16-1-24 4v36c8-5 16-6 24-4z"/><path d="M14 24c4 0 8 1 12 3M14 32c4 0 8 1 12 3M38 27c4-2 8-3 12-3M38 35c4-2 8-3 12-3"/>',
  key: '<circle cx="20" cy="22" r="10"/><circle cx="20" cy="22" r="4"/><path d="M27 29l22 22"/><path d="M42 44l6-6M47 49l5-5"/>',
  scales: '<path d="M32 8v44"/><path d="M14 18h36"/><path d="M14 18l-8 18h16z"/><path d="M50 18l-8 18h16z"/><path d="M22 54h20"/>',
  palette: '<path d="M32 8C18 8 8 18 8 30c0 12 10 22 22 22 4 0 6-2 6-5 0-4-4-5-4-9s4-6 8-6h6c6 0 10-4 10-10C56 14 44 8 32 8z"/><circle cx="20" cy="26" r="3"/><circle cx="28" cy="17" r="3"/><circle cx="40" cy="17" r="3"/><circle cx="47" cy="27" r="3"/>',
  fish: '<path d="M8 32c10-12 26-14 38 0-12 14-28 12-38 0z"/><path d="M46 32l10-8v16z"/><circle cx="18" cy="30" r="2"/><path d="M28 24c2 5 2 11 0 16"/>',
  scroll: '<path d="M16 12h30a6 6 0 0 1 0 12H16"/><path d="M16 12a6 6 0 0 0 0 12v28a6 6 0 0 0 12 0V24"/><path d="M28 52h22a6 6 0 0 0 0-12H28"/><path d="M34 30h12M34 36h8"/>',
  mic: '<rect x="24" y="8" width="16" height="28" rx="8"/><path d="M18 30c0 8 6 14 14 14s14-6 14-14"/><path d="M32 44v8M24 56h16"/>',
  star:'<path d="M32 6l7 16 16 3-12 11 4 18-15-9-15 9 4-18L9 25l16-3z"/>',
};

export function emblem(name, cls = 'emblem') {
  const body = P[name] || P.star;
  return `<svg class="${cls}" viewBox="0 0 64 64" aria-hidden="true" focusable="false"
    fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;
}

/** An eight-pointed star rosette, used as a divider and as the discoveries mark. */
export function rosette(cls = 'rosette') {
  return `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
    <path d="M12 1l2.6 4.7L20 4l-1.7 5.4L23 12l-4.7 2.6L20 20l-5.4-1.7L12 23l-2.6-4.7L4 20l1.7-5.4L1 12l4.7-2.6L4 4l5.4 1.7z" fill="currentColor"/>
    <circle cx="12" cy="12" r="3.2" fill="var(--indigo, #1c2452)"/></svg>`;
}

export const EMBLEM_NAMES = Object.keys(P);
