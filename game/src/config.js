// Shared constants: canvas size, spice families, act names, palette.
export const W = 1280, H = 800;
export const FAMILIES = {
  cabai:   { name: 'CABAI',   color: '#e63b2e', dark: '#7a160e', icon: '🌶', blend: 'Bakar SEMUA musuh 8' },
  kunyit:  { name: 'KUNYIT',  color: '#f2b705', dark: '#7a5a00', icon: '✦', blend: 'Perisai 12 + sembuh 6' },
  lada:    { name: 'LADA',    color: '#3fae5a', dark: '#14532a', icon: '●', blend: 'Tarik 2 kartu, Lemas semua' },
  cengkeh: { name: 'CENGKEH', color: '#9b5de5', dark: '#3d1a6e', icon: '✿', blend: '+1 BARA, acak ulang hand' },
};
export const ACTS = ['BABAK 1 — Jalur Karang', 'BABAK 2 — Selat Badai', 'BABAK 3 — Kaki Gunung Api'];
export const NODE_LABEL = { fight: 'Pertarungan', elite: 'ELITE', rest: 'Pelabuhan', shop: 'Pasar', event: 'Peristiwa', boss: 'BOSS', treasure: 'Harta' };
export const NODE_ICON = { fight: '✕', elite: '☠', rest: '⚓', shop: '●', event: '?', boss: '▲', treasure: '◆' };
export const NODE_COLOR = { fight: '#e8e3d5', elite: '#ff5a3c', rest: '#4ade80', shop: '#fbbf24', event: '#c084fc', boss: '#ff2e63', treasure: '#22d3ee' };
