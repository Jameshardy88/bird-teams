// The game's own drawings in place of the phone's emoji. Write an emoji anywhere on the page as usual ('🌩 Ambushes') and
// it's drawn from this table instead, so everything matches and looks the same on every phone. Anything not listed stays
// as it is. All drawn in a 24 x 24 box.
import { PERCHED, TAB_ICON, VIEW_ICON, RES_ICON } from './art.js?v=310';

const G = '#f5c400', B = '#92400e', D = '#4a2f1b', C = '#c77d12', L = '#ffe9a3', P = '#8fbf5a', M = '#b6c0cc', R = '#d9473a', W = '#fffaf0';
const p = (d, fill, more = '') => `<path d="${d}" fill="${fill}" ${more}/>`;
const line = (d, c, w = 2) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const dot = (x, y, r, c) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
const oval = (x, y, a, b, c, more = '') => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${c}" ${more}/>`;
const box = (x, y, w, h, c, r = 0, more = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}" ${more}/>`;

const FLAG = VIEW_ICON.outposts, FLAME = p('M12 1.5 C13 6 19.5 8.4 19.5 15 A7.5 7.5 0 0 1 4.5 15 C4.5 11.4 6.6 9.8 7.6 7.4 C8.8 8.4 9.4 9.4 9.6 10.6 C11.4 8.4 12.4 5.4 12 1.5 Z', '#f97316') + p('M12.2 10.6 C12.8 13.2 16 14.2 16 17.4 A4 4 0 0 1 8 17.4 C8 14.8 11.2 13.8 12.2 10.6 Z', G);
const lock = (open) => line(open ? 'M7.5 11 V7.5 A4.5 4.5 0 0 1 16 5.4' : 'M7.5 11 V7.5 A4.5 4.5 0 0 1 16.5 7.5 V11', C, 2.6) + box(4, 10.5, 16, 11.5, G, 2.5) + dot(12, 15.2, 1.9, D) + box(11.1, 15.6, 1.8, 3.6, D, 0.9);
const sword = (t) => `<g transform="${t}">${p('M-1.5 5 V-8.6 L0 -11 L1.5 -8.6 V5 Z', '#e4eaf0')}${p('M0 5 V-11 L1.5 -8.6 V5 Z', M)}${box(-4, 4.6, 8, 2.1, G, 1)}${box(-1.1, 6.6, 2.2, 3.6, B)}${dot(0, 10.8, 1.5, G)}</g>`;
const plume = (a, b, c) => p('M3 21.5 C5 13 9 5 21 2 C22 11 16.5 17.5 7.5 17.6 Z', a) + p('M21 2 C22 11 16.5 17.5 7.5 17.6 Z', b) + line('M2.6 22 L16 7.6', c, 1.5);
const SCOPE = line('M12 14 L6.5 22 M12 14 L17.5 22 M12 14 V21', C, 2) + `<g transform="rotate(-28 12 10)">${box(1, 7.8, 6, 4.6, B, 1)}${box(6, 6.8, 9, 6.6, G)}${box(14.4, 5.4, 7.6, 9.4, C, 1.2)}${box(20.6, 5.4, 1.8, 9.4, L, 0.8)}</g>`;

const ART = {
  // birds and places
  '🐦': PERCHED(), '🕊️': VIEW_ICON.flying, '🐦‍⬛': oval(11, 14, 7, 6, '#39424e') + dot(16, 8.5, 4.5, '#39424e') + p('M20 8 L23 9 L20 10.5 Z', G) + dot(17, 7.5, 1, W) + p('M1 11 L7 12 L5 17 Z', '#252c35'),
  '🪺': TAB_ICON.nest, '🏠': TAB_ICON.nest, '🚩': FLAG, '⚑': FLAG, '🗼': VIEW_ICON.tower, '🌳': VIEW_ICON.tree, '🪶': plume('#dbe7f3', '#8fa9c4', '#4d6680'),
  '🐣': p('M4 13 L7 11 L9.5 13.5 L12 11 L14.5 13.5 L17 11 L20 13 C20 18.6 16.6 22 12 22 C7.4 22 4 18.6 4 13 Z', W, `stroke="${C}" stroke-width="1"`) + p('M6 12 A6 6.6 0 0 1 18 12 L17 11 L14.5 13.5 L12 11 L9.5 13.5 L7 11 Z', G) + dot(9.8, 8.4, 1, D) + dot(14.2, 8.4, 1, D) + p('M10.8 9.6 H13.2 L12 11.4 Z', '#f97316'),
  '⛺': p('M12 3 L22.5 21 H1.5 Z', G) + p('M12 3 L22.5 21 H16 Z', C) + p('M12 9.4 L16 21 H8 Z', D) + line('M12 3 L10.4 1 M12 3 L13.6 1', C, 1.6),
  '🛖': p('M4.6 11 H19.4 V21.4 H4.6 Z', C) + p('M12 2 L23 12.4 H1 Z', G) + line('M12 3 L7 11.4 M12 3 L17 11.4 M12 3 V11.4', B, 1.2) + p('M9 21.4 V16.6 A3 3 0 0 1 15 16.6 V21.4 Z', D),
  '📍': TAB_ICON.map, '🗺️': VIEW_ICON.all, '📖': TAB_ICON.journal, '🏆': TAB_ICON.teams,
  '🧭': dot(12, 12, 10.5, G) + dot(12, 12, 8, D) + p('M12 4.8 L14.4 12 H9.6 Z', R) + p('M12 19.2 L9.6 12 H14.4 Z', W) + dot(12, 12, 1.5, G),
  // fighting
  '⚔️': sword('translate(12 12) rotate(45)') + sword('translate(12 12) rotate(-45)'), '🛡️': TAB_ICON.defence,
  '💥': p('M12 1 L14.6 6.8 L20.6 4 L18.6 10 L23.4 13 L18 15 L19.6 21 L13.8 18.4 L10.6 23 L9 17.6 L2.8 19.6 L5.4 14 L0.8 10.4 L6.6 9.2 L5.2 3.4 L10 6.6 Z', '#f97316') + p('M12 6.4 L13.6 10 L17 9.2 L15.8 12.4 L18 14 L14.6 14.6 L14.4 17.4 L11.8 15.6 L9 16.6 L9.2 13.6 L6.6 12 L9.6 11 L9.6 8.4 L11.4 9.6 Z', G),
  '⚠': p('M12 2 L23 21.4 H1 Z', G, `stroke="${G}" stroke-width="1.6" stroke-linejoin="round"`) + p('M10.6 8.6 H13.4 L12.9 15.4 H11.1 Z', D) + dot(12, 18.2, 1.5, D),
  '🌩': dot(7, 10, 5, '#8795a8') + dot(13, 7.4, 6, '#9aa8ba') + dot(18.2, 11, 4.4, '#8795a8') + box(5, 9.6, 14.4, 5.6, '#8795a8', 2.6) + p('M13.6 11.4 L8 18 H11.4 L9.6 23.4 L16.4 16 H12.8 L15 11.4 Z', G),
  '🔥': FLAME, '🪓': `<g transform="rotate(38 12 12)">${box(10.9, 2, 2.4, 21, C, 1.1)}${p('M13 3 H16 C19 3.6 20.6 5.6 21 8 C19.4 10.4 17.6 11 13 10.6 Z', M)}${p('M16 3 C19 3.6 20.6 5.6 21 8 C19.4 10.4 17.6 10.9 16 10.8 C18 8.6 18 5.4 16 3 Z', '#e4eaf0')}${box(8.4, 4, 3, 5.4, '#94a3b8', 0.8)}</g>`,
  '🤝': p('M1 7 L6 5 L8.6 14 L4 16.4 Z', C) + p('M23 7 L18 5 L15.4 14 L20 16.4 Z', B) + p('M6 6.4 L11 7.4 L15 6 L18 6.4 L18.8 13.4 L13 19 C12 20 10.8 19.8 10 19 L6 14.6 Z', '#ffd9a8') + p('M11 7.4 L15 6 L18 6.4 L18.8 13.4 L17 15 L12.6 11 L10.6 12.4 C9.4 13 8.2 11.8 9 10.6 Z', '#f0b878') + line('M10.4 18.6 L8.4 16.4 M12.8 18.6 L10.4 15.8 M15 16.8 L12.4 14', C, 1),
  // tools, buildings and rewards
  // the sky battle's moves, and the Roost's upgrades
  '⬇️': p('M12 22 L3.5 12.5 H8.4 V2 H15.6 V12.5 H20.5 Z', G, `stroke="${D}" stroke-width="1.4" stroke-linejoin="round"`),
  '↩️': line('M8 8.5 H14.5 A5.2 5.2 0 0 1 14.5 19 H8.5', D, 6) + p('M10 1.8 V15.2 L1.6 8.5 Z', G, `stroke="${D}" stroke-width="1.4" stroke-linejoin="round"`) + line('M8 8.5 H14.5 A5.2 5.2 0 0 1 14.5 19 H8.5', G, 3.4),
  '💨': line('M2 8 H13.5 A3.2 3.2 0 1 0 10.6 3.6 M2 12.6 H19 A3 3 0 1 0 16.4 8.2 M2 17.2 H12.5 A2.8 2.8 0 1 1 10 21', D, 4.4) + line('M2 8 H13.5 A3.2 3.2 0 1 0 10.6 3.6 M2 12.6 H19 A3 3 0 1 0 16.4 8.2 M2 17.2 H12.5 A2.8 2.8 0 1 1 10 21', W, 2),
  '🩹': `<g transform="rotate(-40 12 12)">${box(0.8, 7.4, 22.4, 9.2, '#e8b27c', 4.6, `stroke="${B}" stroke-width="1.2"`)}${box(7.6, 7.4, 8.8, 9.2, L, 0, `stroke="${B}" stroke-width="1"`)}${dot(10.2, 10.4, 0.9, B)}${dot(13.8, 10.4, 0.9, B)}${dot(10.2, 13.6, 0.9, B)}${dot(13.8, 13.6, 0.9, B)}</g>`,
  '🎃': line('M12 10 V23 M2.5 13.4 H21.5', B, 2.4) + p('M6 11.4 H18 L16.6 20 H7.4 Z', R) + box(10.4, 14, 3.4, 3.4, G, 0.4) + dot(12, 7.6, 4, L) + p('M4.6 5.6 H19.4 L15.6 4.4 L13.4 0.8 L8.8 4.4 Z', C) + dot(10.6, 7.8, 0.7, D) + dot(13.4, 7.8, 0.7, D) + line('M10.6 9.8 Q12 10.8 13.4 9.8', D, 0.8),
  '📦': VIEW_ICON.convoys, '🏷️': VIEW_ICON.tags, '🔭': SCOPE, '🔒': lock(false), '🔓': lock(true), '💎': RES_ICON.diamonds, '🌾': RES_ICON.grain,
  '🔍': line('M15.2 15.2 L21.4 21.4', C, 3.6) + dot(10, 10, 8.4, G) + dot(10, 10, 5.8, '#cfeefa') + line('M6.8 9.4 A3.6 3.6 0 0 1 9.6 6.6', W, 1.5),
  '🔨': TAB_ICON.build,
  '🥾': p('M5 2.4 H13 L13.6 11 C17 12.4 21.6 12.8 21.8 17.6 H5 Z', C) + p('M5 2.4 H13 L13.2 5 H5 Z', L) + p('M4 17.4 H22.4 V20 C22.4 21 21.8 21.6 20.8 21.6 H13 L11.8 20.2 H10 V21.6 H4 Z', D) + line('M9.6 7.6 H13 M10 10.4 H13.4 M11.6 13 L14.6 12', G, 1.4),
  '🌱': line('M12 22 V11', '#6e8c4c', 2.2) + p('M12 12.6 C5.6 13 2.6 9.4 2.4 4.4 C8.4 4 12 7 12 12.6 Z', P) + p('M12 10.4 C12 5 15.4 2 21.6 2.4 C21.6 8 18 10.8 12 10.4 Z', '#a9d374') + p('M5 22.6 Q12 17.6 19 22.6 Z', C),
  '📯': p('M2 9 L4 8 L15 10.6 V13.4 L4 14 L2 13 Z', C) + p('M14 10.6 C18 10 20 7.6 22.6 4 V20 C20 16.4 18 14 14 13.4 Z', G) + oval(22, 12, 1.5, 8, B) + line('M6 13.6 C6 19.6 13 19.6 13 13.4', G, 1.9),
  '🛏️': p('M1.6 20 L8.4 7.6 L15.2 20 Z', G) + p('M8.4 7.6 L15.2 20 H11 Z', C) + p('M8.4 12.6 L11 20 H5.8 Z', D) + p('M13.4 12.4 L16.4 7.6 L22.6 20 H17.4 Z', L) + p('M16.4 7.6 L22.6 20 H19 Z', C),
  '🎒': line('M8.4 6 V4.4 A3.6 2.8 0 0 1 15.6 4.4 V6', C, 2) + box(1.8, 12, 4, 7.4, '#416a3e', 1.6) + box(18.2, 12, 4, 7.4, '#416a3e', 1.6) + box(4, 5.4, 16, 17, '#5f8c58', 4.4) + p('M4 11.6 V9.8 A4.4 4.4 0 0 1 8.4 5.4 H15.6 A4.4 4.4 0 0 1 20 9.8 V11.6 Z', '#416a3e') + box(7, 14, 10, 6.4, '#7fae74', 1.6) + box(10.8, 9.8, 2.4, 6, G, 0.8),
  '⭐': p('M12 1.4 L15.2 8.4 L22.8 9.2 L17.1 14.3 L18.7 21.8 L12 18 L5.3 21.8 L6.9 14.3 L1.2 9.2 L8.8 8.4 Z', G) + p('M12 1.4 L15.2 8.4 L22.8 9.2 L17.1 14.3 L18.7 21.8 L12 18 Z', C),
  '✅': dot(12, 12, 10.6, '#4c7d24') + line('M7 12.6 L10.6 16.2 L17.2 8.4', W, 2.8), '☑': box(2.4, 2.4, 19.2, 19.2, '#4c7d24', 4.4) + line('M7 12.6 L10.6 16.2 L17.2 8.4', W, 2.8), '☐': box(3.4, 3.4, 17.2, 17.2, W, 3.8, `stroke="${C}" stroke-width="2"`),
  '⬆️': p('M12 2 L21.6 12.4 H16 V22 H8 V12.4 H2.4 Z', G) + p('M12 2 L21.6 12.4 H16 V22 H12 Z', C),
  '⏳': box(4, 1.6, 16, 3, C, 1.2) + box(4, 19.4, 16, 3, C, 1.2) + p('M6 4.6 H18 C18 9 14 10.6 14 12 C14 13.4 18 15 18 19.4 H6 C6 15 10 13.4 10 12 C10 10.6 6 9 6 4.6 Z', W) + p('M8 7.4 H16 C15 9.6 12.6 10.4 12 12 C11.4 10.4 9 9.6 8 7.4 Z M7 19.4 C7.4 17 11 16.6 12 14.6 C13 16.6 16.6 17 17 19.4 Z', G),
  '🎁': box(3, 10, 18, 12, G, 1.4) + box(1.8, 6.4, 20.4, 5, C, 1.2) + box(10, 6.4, 4, 15.6, R) + line('M12 6.2 C9 6.4 5.6 5 7 2.8 C8.6 0.8 11.4 3.6 12 6.2 C12.6 3.6 15.4 0.8 17 2.8 C18.4 5 15 6.4 12 6.2', R, 1.9),
  '🎉': p('M2 22 L7.6 8.4 L15.6 16.4 Z', G) + p('M4 17.2 L6 12.4 L11.6 18 L6.8 20 Z', B) + line('M11.6 8.4 C11 5 13.6 5 12.6 2 M15.6 12.4 C19 13 19 10.4 22 11.4 M13.6 10.4 L18.6 5.4', C, 1.7) + dot(16.6, 2.8, 1.4, R) + dot(21.2, 6.6, 1.4, P) + dot(8.4, 3.8, 1.3, '#5aa9e6') + dot(20, 16.6, 1.4, '#5aa9e6'),
  // what expeditions bring home
  '🫒': line('M12 7 C12 4 14 2.4 17 2', '#6e8c4c', 1.8) + p('M14 4 C17 1.6 20.6 2.4 22.4 5 C19 6.8 16 6.6 14 4 Z', P) + oval(8, 14, 5, 6.6, '#7c9440') + oval(16.4, 15.6, 4.6, 6, '#5f7430') + dot(8, 8.8, 1.2, R),
  '\uE001': p('M11.2 2 H12.8 C13 9 15 16 20 22 H15.6 C15 18.6 9 18.6 8.4 22 H4 C9 16 11 9 11.2 2 Z', C) + box(8.6, 9.6, 6.8, 1.8, G) + box(6.6, 15, 10.8, 1.9, G),
  '🪙': dot(12, 12, 10.4, C) + dot(12, 12, 8.2, G) + p('M9 17.6 C9.4 15.4 8 14.4 8.4 11 C8.8 7.6 11 6 13.4 6.6 C15.6 7.2 15.6 9.4 16.4 11 L15 11.8 C15.4 14 13.6 14 13.6 17.6 Z', B) + line('M8.2 9.8 C9.6 6.8 12.4 6 14.6 7.2', L, 1.4),
  '🪨': RES_ICON.stone, '📿': `<circle cx="12" cy="11" r="7.6" fill="none" stroke="${C}" stroke-width="1.2"/>` + [0, 1, 2, 3, 4, 5, 6, 7].map((i) => dot((12 + 7.6 * Math.sin(i * 0.785)).toFixed(1), (11 - 7.6 * Math.cos(i * 0.785)).toFixed(1), 2.3, ['#3f7fb5', G][i % 2])).join('') + dot(12, 20.4, 2.8, R),
  '🌷': line('M12 22 V11', '#6e8c4c', 2) + p('M12 21 C7 20 4.6 16.6 4.6 13 C9 13.6 11.6 16.4 12 21 Z M12 21 C17 20 19.4 16.6 19.4 13 C15 13.6 12.4 16.4 12 21 Z', P) + p('M6.6 2.6 L9.8 5 L12 1.6 L14.2 5 L17.4 2.6 C18.4 8.4 16.4 12 12 12 C7.6 12 5.6 8.4 6.6 2.6 Z', '#e0567a') + p('M12 1.6 L14.2 5 C14.6 8 14 10.6 12 12 C10 10.6 9.4 8 9.8 5 Z', '#f58aa6'),
  '🌶️': p('M15.6 6 C20 7.6 20.6 11.6 18 15.4 C14.6 20.4 8 22.4 2 21 C8 19 9.4 15.4 10.4 11 C11.2 7.4 13 5.4 15.6 6 Z', R) + p('M12 7.4 C14.4 4.6 18.4 5 19.6 8.4 C17 8 14.6 8.8 12.6 10 Z', '#6e8c4c') + line('M16.4 6 C16.4 4 17.6 2.6 19.6 2', '#6e8c4c', 1.8),
  '🏜️': dot(18, 6, 3, G) + p('M9 6 L20 20 H1 Z', '#e3b45c') + p('M9 6 L20 20 H12 Z', C) + p('M0.8 20 Q8 16.6 14 19.4 T23.2 19.4 V22.4 H0.8 Z', L),
  '🪲': line('M7 9 L3 6.6 M6 13.4 H1.8 M7 17.6 L3.4 20.6 M17 9 L21 6.6 M18 13.4 H22.2 M17 17.6 L20.6 20.6', D, 1.6) + dot(12, 5.6, 3.4, '#1f6f78') + oval(12, 14, 6.8, 8, '#2f9aa3') + line('M12 7 V22', '#1f6f78', 1.4) + line('M6 11 Q12 14 18 11', G, 1.4),
  '🏺': line('M8 5.6 C3.6 5.6 4 11.4 7 11.4 M16 5.6 C20.4 5.6 20 11.4 17 11.4', '#c2603a', 1.9) + p('M8 2 H16 V4 L14.6 6 C20 9 19.6 16 15 20 V22 H9 V20 C4.4 16 4 9 9.4 6 L8 4 Z', '#dd7d52') + line('M6.6 11.4 H17.4 M6.8 15 H17.2', L, 1.5),
  '💧': p('M12 1.6 C16 7.6 19.6 11 19.6 15 A7.6 7.6 0 0 1 4.4 15 C4.4 11 8 7.6 12 1.6 Z', '#5aa9e6') + line('M8 15.4 A4 4 0 0 0 11 18.8', '#dff2ff', 1.8),
  '🦁': dot(12, 12, 10.6, C) + dot(12, 12.6, 7, G) + dot(9.2, 11, 1.1, D) + dot(14.8, 11, 1.1, D) + p('M10.2 13.6 H13.8 L12 15.8 Z', D) + line('M12 15.8 V17 M8 14.6 L3 13.6 M8 16 L3.6 17 M16 14.6 L21 13.6 M16 16 L20.4 17', W, 1),
  '🍵': line('M9 6 C7.6 4.6 10 3.6 9 1.8 M13 6 C11.6 4.6 14 3.6 13 1.8', M, 1.5) + line('M18 11 C22.6 10.6 22.4 16.6 17.4 16.4', '#6e8c4c', 1.9) + p('M3 8.6 H19 C19 15 17 19 11 19 C5 19 3 15 3 8.6 Z', P) + oval(11, 8.8, 8, 2.2, '#c9dd9a') + box(4.6, 20, 12.8, 2, C, 1),
  '🧱': box(1.6, 4.4, 20.8, 15.6, L, 1.4) + [[2.6, 5.4, 9], [12.6, 5.4, 8.8], [2.6, 10.4, 4.4], [8, 10.4, 8.6], [17.6, 10.4, 3.8], [2.6, 15.2, 9], [12.6, 15.2, 8.8]].map(([x, y, w]) => box(x, y, w, 3.9, '#b4573a', 0.6)).join(''),
  '🏮': line('M12 1 V4 M12 19.6 V23', C, 1.7) + oval(12, 12, 8.6, 7.4, R) + line('M12 4.6 V19.4 M7.6 5.8 C5.6 10 5.6 14 7.6 18.2 M16.4 5.8 C18.4 10 18.4 14 16.4 18.2', '#ff9a7a', 1.1) + box(8, 3.6, 8, 2.2, G, 0.9) + box(8, 18.4, 8, 2.2, G, 0.9),
  '🌸': [0, 72, 144, 216, 288].map((a) => `<path transform="rotate(${a} 12 12)" d="M12 12 C7.4 8.4 8.6 2.6 10.8 1.8 L12 3.6 L13.2 1.8 C15.4 2.6 16.6 8.4 12 12 Z" fill="#f7a8c4"/>`).join('') + dot(12, 12, 2.6, '#e0567a') + dot(12, 12, 1.1, G),
  '🪷': p('M12 19 C4 19.6 1 14.6 1.2 10.4 C6 10.6 10 13.4 12 19 Z M12 19 C20 19.6 23 14.6 22.8 10.4 C18 10.6 14 13.4 12 19 Z', '#e0789c') + p('M12 19 C6.4 16 5 10 6.6 6 C10 8 12 12.4 12 19 Z M12 19 C17.6 16 19 10 17.4 6 C14 8 12 12.4 12 19 Z', '#f2a0bc') + p('M12 19 C8.4 14 8.8 7.6 12 3.4 C15.2 7.6 15.6 14 12 19 Z', '#fbd0de') + line('M5 21.6 H19', '#6e8c4c', 2),
  '💚': p('M5 9 C6.6 4.6 12 3 16.6 5 C21.4 7.4 22 14 18.4 17.8 C14.4 21.8 7 21 4.4 16.6 C3 14 4 11.4 5 9 Z', '#3f9a6a') + p('M8 9.6 C9.6 7.4 12.6 6.8 15 7.6', 'none', 'stroke="#c4f0d6" stroke-width="1.9" stroke-linecap="round"') + p('M18.4 17.8 C14.4 21.8 7 21 4.4 16.6 C9 18.6 15 17.4 19.8 10 C20.8 13 20.2 15.8 18.4 17.8 Z', '#2c7350'),
  '🫘': `<g transform="rotate(-24 9 10)">${oval(9, 10, 7, 4.8, '#8a4f2a')}${line('M3.4 10 Q9 7.6 14.6 10', '#5a3018', 1.3)}</g><g transform="rotate(18 15 17)">${oval(15, 17, 6.8, 4.6, '#a5633a')}${line('M9.6 17 Q15 14.6 20.4 17', '#6b3c1f', 1.3)}</g>`,
  '🗽': line('M17 11 L19 5', '#5fa08c', 2.4) + p('M19.4 0.6 C21.6 2.6 21 5 19.2 5 C17.4 5 17.4 2.8 19.4 0.6 Z', G) + p('M8 10 H15 L17 22 H6 Z', '#6fb39d') + p('M8 10 H11 L10 22 H6 Z', '#5fa08c') + dot(11.4, 7.6, 3, '#6fb39d') + line('M8.4 5.8 L6.6 4 M10 4.8 L9.2 2.4 M12.6 4.8 L13.2 2.4 M14.2 5.8 L15.8 4.2', '#5fa08c', 1.3) + box(5.6, 13, 4, 5, L, 0.6),
  '🦴': `<g transform="rotate(-42 12 12)">${box(5, 10, 14, 4, W)}${[[4.6, 9.6], [4.6, 14.4], [19.4, 9.6], [19.4, 14.4]].map(([x, y]) => dot(x, y, 3, W)).join('')}${line('M7 13 H17', '#e0d2b0', 1.4)}</g>`,
  '🦙': p('M7 22 V14 C5 13 5 10 7.4 9 L8 5 L6.8 1.6 L9.6 3.2 L12.4 1.6 L12 4 C15 4.4 16 6.4 15.6 8.4 L12.4 9 C12.6 11 13 11.6 15 12 C20 12.6 20.6 15 20 22 H17 V18.4 H10.4 V22 Z', '#f2e2c2') + p('M9 14.6 Q14 12.6 18.6 14.8 L18 17.8 H9.6 Z', R) + line('M9.4 16.2 H18.2', G, 1.2) + dot(11.6, 6.2, 0.9, D),
  '🦜': plume('#39424e', R, G), '🍁': p('M12 1.4 L14 5.8 L17 4.4 L16.4 9.6 L20 7.6 L20.8 10 L23 10.6 L18.6 15 L19 17 L12.8 16.2 V22.4 H11.2 V16.2 L5 17 L5.4 15 L1 10.6 L3.2 10 L4 7.6 L7.6 9.6 L7 4.4 L10 5.8 Z', '#d9562a') + line('M12 6 V16 M12 13 L17.4 10.6 M12 13 L6.6 10.6', '#f7a35c', 1),
  '🥥': dot(12, 12.4, 10, '#7a4f2b') + oval(12, 10.4, 8.4, 6.6, W) + oval(12, 10.8, 6, 4.4, '#dff2f5') + line('M5 18 L7 16.6 M10 21 L10.8 18.8 M16.6 20 L15.8 18.2', C, 1.2),
  '🐚': p('M12 21 C3 18 1 12 2.4 7.4 C5 3.4 9 2.4 12 2.4 C15 2.4 19 3.4 21.6 7.4 C23 12 21 18 12 21 Z', '#fbe3cf') + line('M12 20 V3.4 M12 20 L6.8 4.6 M12 20 L17.2 4.6 M12 20 L3.2 9 M12 20 L20.8 9', '#dd8f66', 1.4) + box(8.6, 19, 6.8, 3.2, '#dd8f66', 1.4),
  '🪸': line('M12 22 V9 M12 16 C7 16 6 13 6 8 M12 14 C17 14 18 11 18 6 M6 11 L3 8.6 M18 9.6 L21 7.4 M12 9 L9.6 4 M12 9 L14 3', '#ee6f62', 2.9) + p('M4 22.6 Q12 18.4 20 22.6 Z', '#e3b45c'),
  '🦘': oval(12, 16.6, 4.8, 5, C) + oval(7, 9, 1.9, 4, C, 'transform="rotate(-18 7 9)"') + oval(12, 6.4, 2.1, 5, C) + oval(17, 9, 1.9, 4, C, 'transform="rotate(18 17 9)"'),
  '🐧': plume('#e4eaf0', '#39424e', '#94a3b8'), '🥝': plume('#b98a5a', '#7a5636', L),
};
const bare = (s) => s.replace(/\uFE0F/g, ''), TABLE = new Map(Object.entries(ART).map(([k, v]) => [bare(k), v]));
const ANY = new RegExp(`(?:${[...TABLE.keys()].sort((a, b) => b.length - a.length).join('|')})\\uFE0F?`, 'gu');
const SKIP = new Set(['SCRIPT', 'STYLE', 'TEXTAREA', 'OPTION', 'TITLE', 'text', 'tspan']);

// Amounts too: "300 wood, 20 gold" is drawn as an icon and a number for each. ("2 diamond mines" and the like stay as words.)
const RES_WORD = { wood: 'wood', grain: 'grain', stone: 'stone', gold: 'gold', diamond: 'diamonds', diamonds: 'diamonds', feather: 'feathers', feathers: 'feathers' };
const AMOUNT = /([+\u2212-]?\d[\d,.]*k?) (wood|grain|stone|gold|diamonds?|feathers?)\b(?! mines?\b| outposts?\b)(?:,(?= [+\u2212-]?\d[\d,.]*k? (?:wood|grain|stone|gold|diamonds?|feathers?)\b))?/g;
function amount(n, word) {
  const s = document.createElement('span'), k = RES_WORD[word], pic = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  s.className = 'amt'; pic.setAttribute('class', 'emo'); pic.setAttribute('viewBox', '0 0 24 24'); pic.setAttribute('role', 'img'); pic.setAttribute('aria-label', word);
  pic.innerHTML = k === 'feathers' ? TABLE.get('🪶') : RES_ICON[k]; s.append(pic, n);
  return s;
}
function drawing(ch) {
  const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  s.setAttribute('class', 'emo'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true'); s.innerHTML = TABLE.get(bare(ch));
  return s;
}
// Both kinds in one go, so a message is only taken apart once.
const EITHER = `${ANY.source}|${AMOUNT.source}`, FIND = new RegExp(EITHER, 'u'), ALL = new RegExp(EITHER, 'gu'), has = (v) => FIND.test(v);
function swapText(t) {
  const v = t.nodeValue;
  if (!v || !t.parentNode || SKIP.has(t.parentNode.nodeName) || !has(v)) return;
  const out = document.createDocumentFragment(); let at = 0;
  for (const m of v.matchAll(ALL)) { if (m.index > at) out.append(v.slice(at, m.index)); out.append(m[1] ? amount(m[1], m[2]) : drawing(m[0])); at = m.index + m[0].length; }
  if (at < v.length) out.append(v.slice(at));
  t.replaceWith(out);
}
function swapAll(node) {
  if (node.nodeType === 3) return swapText(node);
  if (node.nodeType !== 1 || SKIP.has(node.nodeName) || !has(node.textContent)) return;
  const w = document.createTreeWalker(node, NodeFilter.SHOW_TEXT), list = []; while (w.nextNode()) list.push(w.currentNode);
  list.forEach(swapText);
}
// Draw them now, and in anything added to the page later. This runs before the screen is painted, so the emoji never show.
export function drawEmoji(root = document.body) {
  swapAll(root);
  new MutationObserver((list) => { for (const m of list) if (m.type === 'characterData') swapText(m.target); else m.addedNodes.forEach(swapAll); })
    .observe(root, { childList: true, subtree: true, characterData: true });
}
