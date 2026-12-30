// Drawings used on the map and in the menus. All plain SVG so they're easy to swap for real art later.

// Team emblems, drawn in a 40 x 40 box.
export const EMBLEM = {
  owl: '<ellipse cx="20" cy="23" rx="11" ry="12" fill="#8a6a4a"/><path d="M10 14 L13 7 L17 13 M30 14 L27 7 L23 13" fill="#8a6a4a"/><ellipse cx="20" cy="27" rx="7" ry="7" fill="#d9c3a0"/><circle cx="15.5" cy="18" r="4.6" fill="#fff"/><circle cx="24.5" cy="18" r="4.6" fill="#fff"/><circle cx="15.5" cy="18" r="2.2" fill="#1f2937"/><circle cx="24.5" cy="18" r="2.2" fill="#1f2937"/><path d="M18.5 21 L20 24.5 L21.5 21 Z" fill="#f59e0b"/>',
  eagle: '<path d="M8 33 Q10 20 18 16 L30 15 Q34 20 30 33 Z" fill="#6b4423"/><path d="M14 20 Q16 8 26 9 Q33 10 32 17 Q29 22 22 22 Q17 22 14 20 Z" fill="#fff"/><path d="M28 12 Q37 12 36 18 Q35 21 32 19 Q33 16 29 16 Z" fill="#f5b700"/><circle cx="26" cy="13.5" r="1.6" fill="#1f2937"/>',
  flamingo: '<path d="M22 34 Q14 30 15 24 Q16 18 22 20 Q29 22 27 28 Q25 33 22 34 Z" fill="#f472b6"/><path d="M19 21 Q15 14 18 9 Q21 5 25 7" stroke="#f472b6" stroke-width="3.2" fill="none" stroke-linecap="round"/><circle cx="25" cy="8" r="3.2" fill="#f472b6"/><path d="M27 8 L31 10 L28.5 12 Z" fill="#1f2937"/><circle cx="25.5" cy="7.3" r="0.9" fill="#1f2937"/>',
  robin: '<ellipse cx="19" cy="23" rx="12" ry="10" fill="#7c4a26"/><ellipse cx="22" cy="25" rx="7.5" ry="7" fill="#e2452f"/><circle cx="27" cy="15" r="6.5" fill="#7c4a26"/><circle cx="28" cy="17" r="4" fill="#e2452f"/><circle cx="28.5" cy="13.5" r="1.4" fill="#1f2937"/><path d="M33 14.5 L37 15.5 L33 17 Z" fill="#f59e0b"/><path d="M8 22 L3 18 L6 26 Z" fill="#5a3418"/>',
  pigeon: '<ellipse cx="19" cy="24" rx="12" ry="9" fill="#94a3b8"/><circle cx="27" cy="15" r="6" fill="#64748b"/><path d="M22 19 Q27 22 31 18" stroke="#34d399" stroke-width="2" fill="none"/><circle cx="28.5" cy="14" r="1.4" fill="#f97316"/><path d="M32.5 15 L36 16 L32.5 17.5 Z" fill="#f59e0b"/><path d="M8 24 L3 20 L5 28 Z" fill="#64748b"/>',
};
export function emblemSvg(key, size = 40) {
  return `<svg width="${size}" height="${size}" viewBox="0 0 40 40" aria-hidden="true">${EMBLEM[key] || EMBLEM.pigeon}</svg>`;
}

// Resource symbols (24 x 24).
// Bold shapes, one dark outline and light from the top left, so they still read at 13 px.
export const RES_ICON = {
  wood: '<path d="M9.2 6.0 L13.6 8.6" stroke="#3e2310" stroke-width="10.4" stroke-linecap="round"/><path d="M9.2 6.0 L13.6 8.6" stroke="#bd7638" stroke-width="7.8" stroke-linecap="round"/><path d="M8.4 3.6 L12.2 5.8" stroke="#e6ad6c" stroke-width="1.3" stroke-linecap="round"/><circle cx="13.6" cy="8.6" r="4.3" fill="#f3cf94" stroke="#3e2310" stroke-width="1.3"/><circle cx="13.6" cy="8.6" r="1.7" fill="none" stroke="#b9773a" stroke-width="1.2"/><path d="M5.2 14.6 L9.6 17.2" stroke="#3e2310" stroke-width="10.4" stroke-linecap="round"/><path d="M5.2 14.6 L9.6 17.2" stroke="#bd7638" stroke-width="7.8" stroke-linecap="round"/><path d="M4.4 12.2 L8.2 14.4" stroke="#e6ad6c" stroke-width="1.3" stroke-linecap="round"/><circle cx="9.6" cy="17.2" r="4.3" fill="#f3cf94" stroke="#3e2310" stroke-width="1.3"/><circle cx="9.6" cy="17.2" r="1.7" fill="none" stroke="#b9773a" stroke-width="1.2"/><path d="M13.8 14.6 L18.2 17.2" stroke="#3e2310" stroke-width="10.4" stroke-linecap="round"/><path d="M13.8 14.6 L18.2 17.2" stroke="#a9652c" stroke-width="7.8" stroke-linecap="round"/><path d="M13.0 12.2 L16.8 14.4" stroke="#d79a58" stroke-width="1.3" stroke-linecap="round"/><circle cx="18.2" cy="17.2" r="4.3" fill="#f3cf94" stroke="#3e2310" stroke-width="1.3"/><circle cx="18.2" cy="17.2" r="1.7" fill="none" stroke="#b9773a" stroke-width="1.2"/>',
  grain: '<g transform="rotate(-27 12 21)"><path d="M12 .8 C15.6 3.4 16.2 9.6 12 14.6 C7.8 9.6 8.4 3.4 12 .8Z" fill="#f9cd3f" stroke="#3e2310" stroke-width="1.3" stroke-linejoin="round"/><path d="M9.9 5.4 L12 7.4 L14.1 5.4 M9.8 9 L12 11.2 L14.2 9" stroke="#bd7a12" stroke-width="1.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g><g transform="rotate(27 12 21)"><path d="M12 .8 C15.6 3.4 16.2 9.6 12 14.6 C7.8 9.6 8.4 3.4 12 .8Z" fill="#f9cd3f" stroke="#3e2310" stroke-width="1.3" stroke-linejoin="round"/><path d="M9.9 5.4 L12 7.4 L14.1 5.4 M9.8 9 L12 11.2 L14.2 9" stroke="#bd7a12" stroke-width="1.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g><path d="M9 13 L10 17 L6 23.1 H18 L14 17 L15 13Z" fill="#dba02a" stroke="#3e2310" stroke-width="1.3" stroke-linejoin="round"/><path d="M10.6 19 L9.4 22.4 M13.4 19 L14.6 22.4" stroke="#a8690f" stroke-width="1.1" stroke-linecap="round"/><g transform="rotate(0 12 21)"><path d="M12 .8 C15.6 3.4 16.2 9.6 12 14.6 C7.8 9.6 8.4 3.4 12 .8Z" fill="#f9cd3f" stroke="#3e2310" stroke-width="1.3" stroke-linejoin="round"/><path d="M9.9 5.4 L12 7.4 L14.1 5.4 M9.8 9 L12 11.2 L14.2 9" stroke="#bd7a12" stroke-width="1.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g><rect x="8.2" y="14.8" width="7.6" height="3.6" rx="1.5" fill="#c8402c" stroke="#3e2310" stroke-width="1.2"/>',
  stone: '<path d="M1.8 17.6 L4.4 8.4 L11 3.6 L18.6 6 L22.2 14.6 L19 20.4 L5.6 20.8Z" fill="#a9b4c0" stroke="#3e2310" stroke-width="1.5" stroke-linejoin="round"/><path d="M4.4 8.4 L11 3.6 L18.6 6 L12.4 10.8Z" fill="#dde4ea"/><path d="M12.4 10.8 L18.6 6 L22.2 14.6 L19 20.4 L13.4 20.6Z" fill="#7d8996"/><path d="M4.4 8.4 L12.4 10.8 L18.6 6 M12.4 10.8 L13.4 20.5" stroke="#5d6875" stroke-width="1" fill="none" stroke-linejoin="round"/><path d="M3.2 12.8 C3.4 10 4.2 8 6.2 7 L10.4 4 C9.8 6.4 10.4 7.6 8.6 9 C7.2 10 7.6 11.8 5.8 12 C4.8 12.1 4.6 13.6 3.2 12.8Z" fill="#7fae3c"/><path d="M1.8 17.6 L4.4 8.4 L11 3.6 L18.6 6 L22.2 14.6 L19 20.4 L5.6 20.8Z" fill="none" stroke="#3e2310" stroke-width="1.5" stroke-linejoin="round"/>',
  gold: '<circle cx="12" cy="12" r="10.4" fill="#c9861a" stroke="#3e2310" stroke-width="1.5"/><circle cx="12" cy="11.6" r="8.3" fill="#ffd23c" stroke="#8f5a0c" stroke-width="1"/><path d="M5.9 9.4 A6.7 6.7 0 0 1 11 5" stroke="#fff6cf" stroke-width="1.6" stroke-linecap="round" fill="none"/><path d="M12 6.8 L13.6 10.2 L17.2 10.6 L14.5 13.1 L15.2 16.7 L12 14.9 L8.8 16.7 L9.5 13.1 L6.8 10.6 L10.4 10.2Z" fill="#fff3b0" stroke="#a8690f" stroke-width="1" stroke-linejoin="round"/>',
  diamonds: '<path d="M1.9 9.2 L6.6 3 H17.4 L22.1 9.2 L12 22Z" fill="#8fe0fb"/><path d="M1.9 9.2 L6.6 3 L8.6 9.2Z M12 3 L8.6 9.2 H15.4Z" fill="#effcff"/><path d="M17.4 3 L22.1 9.2 H15.4Z" fill="#5cc0ea"/><path d="M8.6 9.2 H15.4 L12 22Z" fill="#5cc8f0"/><path d="M15.4 9.2 H22.1 L12 22Z" fill="#2f97cb"/><path d="M2 9.2 H22 M6.6 3 L8.6 9.2 L12 3 L15.4 9.2 L17.4 3 M8.6 9.2 L12 21.6 L15.4 9.2" stroke="#1f7dac" stroke-width=".9" fill="none" stroke-linejoin="round"/><path d="M1.9 9.2 L6.6 3 H17.4 L22.1 9.2 L12 22Z" fill="none" stroke="#3e2310" stroke-width="1.5" stroke-linejoin="round"/><path d="M5.6 10.8 L8 14.4" stroke="#fff" stroke-width="1.5" stroke-linecap="round"/><path d="M19.6 .4 L20.5 2.9 L23 3.8 L20.5 4.7 L19.6 7.2 L18.7 4.7 L16.2 3.8 L18.7 2.9Z" fill="#fff" stroke="#3e2310" stroke-width=".5"/>',
};
export function resIcon(k, size = 22) {
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true">${RES_ICON[k] || ''}</svg>`;
}

// A team banner on a pole over a little stone base: outposts.
export function bannerPin({ team, color, res, count, kind }) {
  const cloth = color;
  const badge = kind === 'defence'
    ? '<path d="M0 -6 L6 -3.5 L6 1 Q6 5 0 7.5 Q-6 5 -6 1 L-6 -3.5 Z" fill="#1e3a8a" stroke="#fff" stroke-width="1"/>'
    : `<g transform="translate(-9 -9) scale(0.75)">${RES_ICON[res] || ''}</g>`;
  return `<svg width="58" height="80" viewBox="0 0 58 80" aria-hidden="true">
  <ellipse cx="29" cy="74" rx="22" ry="5.5" fill="rgba(0,0,0,.22)"/>
  <path d="M10 72 L13 62 L45 62 L48 72 Z" fill="#a8a29e"/><path d="M13 62 L16 56 L42 56 L45 62 Z" fill="#d6d3d1"/>
  <path d="M15 66 L21 66 M26 66 L33 66 M38 66 L44 66" stroke="#78716c" stroke-width="1.5"/>
  <rect x="27.5" y="4" width="3" height="54" rx="1.5" fill="#7a4a22"/>
  <rect x="9" y="7" width="40" height="3.5" rx="1.75" fill="#7a4a22"/><circle cx="29" cy="4" r="3" fill="#f5c400"/>
  <path d="M11 10.5 L47 10.5 L47 48 L29 41 L11 48 Z" fill="${cloth}" stroke="#fff" stroke-width="2" stroke-linejoin="round"/>
  <g transform="translate(13 11) scale(0.8)">${EMBLEM[team] || EMBLEM.pigeon}</g>
  <g transform="translate(46 58)"><circle r="10" fill="#fff" stroke="${cloth}" stroke-width="2"/>${badge}</g>
  </svg><span class="count" style="background:${cloth}">${count}</span>`;
}

// You, seen from behind, in your team's hoodie. Legs swing while walking.
export function personSvg(color) {
  return `<svg class="person" width="46" height="70" viewBox="0 0 46 70" aria-hidden="true">
  <ellipse cx="23" cy="66" rx="13" ry="3.5" fill="rgba(0,0,0,.28)"/>
  <g class="leg l"><rect x="15" y="44" width="6" height="18" rx="3" fill="#f2c29b"/><rect x="13.5" y="58" width="9" height="6" rx="3" fill="#1f2937"/></g>
  <g class="leg r"><rect x="25" y="44" width="6" height="18" rx="3" fill="#f2c29b"/><rect x="23.5" y="58" width="9" height="6" rx="3" fill="#1f2937"/></g>
  <rect x="13" y="38" width="20" height="11" rx="3" fill="#1e3a5f"/>
  <path d="M10 24 Q10 18 16 17 L30 17 Q36 18 36 24 L36 41 Q23 44 10 41 Z" fill="${color}"/>
  <rect x="6" y="22" width="6" height="16" rx="3" fill="${color}" class="arm l"/><rect x="34" y="22" width="6" height="16" rx="3" fill="${color}" class="arm r"/>
  <rect x="15" y="21" width="16" height="16" rx="4" fill="#e5e7eb" stroke="#94a3b8" stroke-width="1"/>
  <path d="M19 26 Q23 22 27 26 Q23 33 19 26 Z" fill="${color}" opacity=".85"/>
  <circle cx="23" cy="11" r="9" fill="#7a4a22"/><path d="M14 10 Q16 1 23 2 Q31 1 32 10 Q28 6 23 7 Q18 6 14 10 Z" fill="#5a3418"/>
  <circle cx="14.5" cy="12" r="2" fill="#f2c29b"/><circle cx="31.5" cy="12" r="2" fill="#f2c29b"/>
  </svg>`;
}

// Face for the profile badge.
export function faceSvg(color, size = 46, look = {}) {
  return `<svg width="${size}" height="${size}" viewBox="0 0 46 46" aria-hidden="true">
  <circle cx="23" cy="23" r="23" fill="#9fd3f5"/>
  <path d="M6 46 Q8 33 23 32 Q38 33 40 46 Z" fill="${color}"/>
  <circle cx="23" cy="20" r="10" fill="${look?.skin || '#f2c29b'}"/>
  <path d="M12 18 Q12 7 23 7 Q35 7 34 19 Q31 12 23 13 Q17 12 12 18 Z" fill="${look?.hair || '#7a4a22'}"/>
  <circle cx="19" cy="21" r="1.4" fill="#1f2937"/><circle cx="27" cy="21" r="1.4" fill="#1f2937"/>
  <path d="M19.5 25.5 Q23 28 26.5 25.5" stroke="#9a3412" stroke-width="1.4" fill="none" stroke-linecap="round"/>
  </svg>`;
}

// A small flying bird for birds in the air.
export function birdSvg(color, size = 30) {
  return `<svg width="${size}" height="${size}" viewBox="0 0 60 60" aria-hidden="true"><ellipse cx="30" cy="34" rx="17" ry="15" fill="${color}"/><ellipse cx="30" cy="38" rx="10" ry="9" fill="#fff" opacity=".85"/><circle cx="30" cy="19" r="11" fill="${color}"/><circle cx="34" cy="17" r="3" fill="#fff"/><circle cx="35" cy="17" r="1.5" fill="#111"/><path d="M40 19 L48 21 L40 24 Z" fill="#f59e0b"/></svg>`;
}

// A bird in flight with both wings up, round 0,0 and facing right; and one standing, for a single bird.
const GULL = (t, body = '#f5c400') => `<g transform="${t}"><path d="M-1 1.6 C-3 -3 -7 -5.6 -11 -5 C-8.4 -3.4 -6.6 -.6 -5.4 2 C-7 2.4 -8.6 3.4 -9.4 4.8 C-6 5.6 -1.6 5.6 2 4.2 C4.4 3.4 6.2 2.4 8.4 2.2 L10.6 1.6 L8.2 .6 C7.4 -.6 5.6 -.8 4.4 .2 C3 1.6 1 2.2 -1 1.6 Z" fill="${body}"/><path d="M-1 1.6 C.4 -2 .8 -6 .6 -10 C3.8 -7.6 5.2 -4 4.4 .2 C3 1.6 1 2.2 -1 1.6 Z" fill="#c77d12"/></g>`;
export const PERCHED = (body = '#f5c400', wing = '#c77d12') => `<path d="M12.6 17.6 V21.8 M15 17 V21.8" stroke="#f97316" stroke-width="1.3" stroke-linecap="round"/><path d="M1.6 19.8 L8 14.6 C8.4 9.6 11.4 7.4 13.4 6.6 C14 3.8 16 2.6 18 2.8 C19.8 3 20.8 4.2 21 5.4 L21 7.6 C20.8 9.4 20.6 10.4 20.2 11.6 C19 16 15.4 18.4 11.4 18.2 L4 21.6 Z" fill="${body}"/><path d="M21 5.4 L23.8 6.6 L21 7.7 Z" fill="#f97316"/><path d="M16 9.4 C12.4 9.4 9.4 11.6 7.4 16.6 C11.6 17 15.8 15 16 9.4 Z" fill="${wing}"/><circle cx="18.3" cy="5.4" r="1" fill="#4a2f1b"/>`;
// Tab bar icons (24 x 24, gold).
export const TAB_ICON = {
  feedback: '<path d="M4 3 H20 A2.5 2.5 0 0 1 22.500 5.500 V14 A2.500 2.500 0 0 1 20 16.500 H12.500 L6.500 22 V16.500 H4 A2.500 2.500 0 0 1 1.500 14 V5.500 A2.500 2.500 0 0 1 4 3 Z" fill="#f5c400"/><path d="M6 7.600 H18 M6 11.800 H14" stroke="#92400e" stroke-width="2" stroke-linecap="round"/>',
  roost: '<path d="M5 9 L8 11.4 L12 4.6 L16 11.4 L19 9 L18 14 L6 14 Z" fill="#f5c400" stroke="#8a5607" stroke-width="1.2" stroke-linejoin="round"/><path d="M2.6 14 Q12 17.5 21.4 14 Q20 21 12 21 Q4 21 2.6 14Z" fill="#a06a35" stroke="#4d2c12" stroke-width="1.3"/><path d="M5 17 L11 19 M9 16.4 L16 19 M14 17 L19 16.6" stroke="#4d2c12" stroke-width="1.1"/>',
  map: '<path d="M12 22 Q5 14 5 9.5 A7 7 0 0 1 19 9.5 Q19 14 12 22 Z" fill="#f5c400"/><circle cx="12" cy="9.5" r="3" fill="#4a2f1b"/>',
  nest: '<path d="M1 20.6 Q12 17.6 23 19.4" stroke="#c77d12" stroke-width="2.6" stroke-linecap="round" fill="none"/><path d="M19 19 Q19.4 14.6 23.4 14.4 Q23.4 18.6 19 19 Z M4 20.4 Q4.6 23.8 8.6 23.4 Q8 20 4 20.4 Z" fill="#8fbf5a"/><ellipse cx="8.2" cy="7.4" rx="2.8" ry="4" fill="#ffe9a3"/><ellipse cx="15.8" cy="7.4" rx="2.8" ry="4" fill="#ffe9a3"/><ellipse cx="12" cy="6.4" rx="3" ry="4.4" fill="#fff6d6"/><path d="M2.4 10 H21.6 Q21 18.8 12 18.8 Q3 18.8 2.4 10 Z" fill="#f5c400"/><path d="M0.8 8.6 L7 11 M23.2 8.4 L16.5 11.2 M1 12.6 L5 12.2 M23 12.8 L19 12.2" stroke="#f5c400" stroke-width="1.7" stroke-linecap="round"/><path d="M5 12.4 L11.5 14.6 M9 12 L16 13.6 M18.8 12.6 L12.5 16.2 M6.6 15.2 L10 16.6" stroke="#92400e" stroke-width="1.2" stroke-linecap="round"/>',
  birds: GULL('translate(14 12.4) scale(.86)') + GULL('translate(5.6 6) scale(.46)', '#ffe08a') + GULL('translate(8.6 20.4) scale(.5)', '#ffe08a'),
  build: '<g transform="translate(.4 1.4) scale(.94) rotate(-38 12 12) translate(24 0) scale(-1 1)"><rect x="10" y="7" width="4" height="16.4" rx="1.7" fill="#d9822b"/><path d="M2.6 1.8 H6.4 V3 H14 C17.6 3 20.4 4.4 22.4 8 C19.4 6.8 17.2 7.4 15.4 9.4 H6.4 V10.6 H2.6 Z" fill="#f5c400"/></g>',
  defence: '<path d="M12 2 L20.5 5 V11 C20.5 16.5 17 20.4 12 22.5 C7 20.4 3.5 16.5 3.5 11 V5 Z" fill="#f5c400"/><path d="M12 5 L17.8 7 V11 C17.8 14.8 15.5 17.7 12 19.4 Z" fill="#92400e"/>',
  journal: '<path d="M2 5 Q7 3 12 6 Q17 3 22 5 L22 20 Q17 18 12 20.5 Q7 18 2 20 Z" fill="#f5c400"/><path d="M12 6 L12 20.5" stroke="#92400e" stroke-width="1.5"/>',
  teams: '<path d="M6 3 L18 3 L18 9 Q18 15 12 15 Q6 15 6 9 Z" fill="#f5c400"/><path d="M6 5 L3 5 Q3 10 7 11 M18 5 L21 5 Q21 10 17 11" stroke="#f5c400" stroke-width="1.8" fill="none"/><rect x="10.5" y="15" width="3" height="4" fill="#f5c400"/><rect x="7" y="19" width="10" height="2.5" rx="1" fill="#f5c400"/>',
};
// The town map's views, in the same gold as the tab bar.
export const VIEW_ICON = {
  tags: '<path d="M3 4 H12 L21.5 13.5 L13.5 21.5 L3 12 Z" fill="#f5c400"/><path d="M12 4 L21.5 13.5 L13.5 21.5 L10.5 18.6 Z" fill="#92400e"/><circle cx="7" cy="8" r="1.9" fill="#4a2f1b"/>',
  all: '<path d="M2 6 L8.5 3.5 L15.5 6 L22 3.5 V18 L15.5 20.5 L8.5 18 L2 20.5 Z" fill="#f5c400"/><path d="M8.5 3.5 L15.5 6 V20.5 L8.5 18 Z" fill="#92400e"/>',
  danger: TAB_ICON.defence,
  targets: '<circle cx="11" cy="13" r="9" fill="#f5c400"/><circle cx="11" cy="13" r="6" fill="#92400e"/><circle cx="11" cy="13" r="3" fill="#f5c400"/><path d="M11 13 L18.5 5.5" stroke="#4a2f1b" stroke-width="4"/><path d="M11 13 L19 5" stroke="#ffe9a3" stroke-width="2" stroke-linecap="round"/><path d="M17 7 L17.4 3.6 L20.4 1 L20.8 3.2 L23 3.6 L20.4 6.6 Z" fill="#ffe9a3"/>',
  convoys: '<path d="M3 8 L12 4 L21 8 V18 L12 22 L3 18 Z" fill="#f5c400"/><path d="M12 12 L21 8 V18 L12 22 Z" fill="#92400e"/><path d="M7.3 6.1 L16.4 10.1 V13.4" stroke="#4a2f1b" stroke-width="1.8" fill="none"/><path d="M3 8 L12 12 L21 8 M12 12 V22" stroke="#4a2f1b" stroke-width="1.1" fill="none"/>',
  badges: '<path d="M6 2 H10.5 L13 9 L9 11 Z M18 2 H13.5 L11 9 L15 11 Z" fill="#92400e"/><circle cx="12" cy="15" r="7.2" fill="#f5c400"/><path d="M12 10.6 L13.4 13.5 L16.5 13.9 L14.2 16.1 L14.8 19.2 L12 17.7 L9.2 19.2 L9.8 16.1 L7.5 13.9 L10.6 13.5 Z" fill="#92400e"/>',
  links: '<path d="M6 17 L12 6 L18.5 16 Z" stroke="#c77d12" stroke-width="3" fill="none" stroke-linejoin="round"/><circle cx="12" cy="6" r="4" fill="#f5c400"/><circle cx="5.5" cy="17.5" r="4" fill="#f5c400"/><circle cx="18.5" cy="17.5" r="4" fill="#f5c400"/>',
  earnings: '<g stroke="#4a2f1b" stroke-width="1"><path d="M2.5 17 V19.5 A6 2.6 0 0 0 14.5 19.5 V17 Z" fill="#92400e"/><ellipse cx="8.5" cy="17" rx="6" ry="2.6" fill="#f5c400"/><path d="M2.5 13 V15.5 A6 2.6 0 0 0 14.5 15.5 V13 Z" fill="#92400e"/><ellipse cx="8.5" cy="13" rx="6" ry="2.6" fill="#f5c400"/></g><circle cx="16.5" cy="7.5" r="5.5" fill="#f5c400"/><circle cx="16.5" cy="7.5" r="3.3" fill="none" stroke="#92400e" stroke-width="1.5"/>',
  team: `<g transform="translate(-.5 -.6) scale(.7)">${PERCHED('#b8701a', '#7a4310')}</g><g transform="translate(5.6 5.2) scale(.77)">${PERCHED()}</g>`,
  king: '<path d="M3 7.5 L7.6 11.6 L12 4.2 L16.4 11.6 L21 7.5 L19.2 18.6 L4.8 18.6 Z" fill="#f5c400" stroke="#c77d12" stroke-width="1.4" stroke-linejoin="round"/><circle cx="12" cy="14.4" r="1.8" fill="#d5304a"/>',
  routes: '<path d="M4.6 18.6 L9.6 8.4 L16 14.6 L20 5.6" stroke="#c77d12" stroke-width="2.4" fill="none" stroke-linejoin="round"/><g fill="#f5c400" stroke="#c77d12" stroke-width="1.2"><circle cx="4.6" cy="18.6" r="3"/><circle cx="9.6" cy="8.4" r="3"/><circle cx="16" cy="14.6" r="3"/><circle cx="20" cy="5.6" r="3"/></g>',
  plan: '<path d="M4.5 19.5 C10 21.5 13 18 11 14.5 C9.5 11.5 12 9.5 15 10.5" stroke="#c77d12" stroke-width="2.2" stroke-dasharray="2.6 2.2" fill="none"/><circle cx="4.5" cy="19.5" r="3" fill="#f5c400"/><path d="M15.5 13 V2.5" stroke="#ffe9a3" stroke-width="2" stroke-linecap="round"/><path d="M16.3 2.5 L23 5 L16.3 8 Z" fill="#f5c400"/>',
  history: '<g stroke="#f5c400" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" fill="none"><path transform="translate(7 16) rotate(-8)" d="M0 5.5 V-6 M0 1.5 L-4.2 -3.6 M0 1.5 L4.2 -3.6"/><path transform="translate(17 8) rotate(12)" d="M0 5.5 V-6 M0 1.5 L-4.2 -3.6 M0 1.5 L4.2 -3.6"/></g>',
  more: '<rect x="3" y="3" width="8" height="8" rx="2" fill="#f5c400"/><rect x="13" y="3" width="8" height="8" rx="2" fill="#92400e"/><rect x="3" y="13" width="8" height="8" rx="2" fill="#92400e"/><rect x="13" y="13" width="8" height="8" rx="2" fill="#f5c400"/>',
};
// Where your birds are, for the Your flock page.
Object.assign(VIEW_ICON, {
  home: TAB_ICON.nest,
  howto: '<path d="M2 5 Q7 3 12 6 Q17 3 22 5 L22 20 Q17 18 12 20.5 Q7 18 2 20 Z" fill="#f5c400"/><path d="M12 6 V20.5" stroke="#92400e" stroke-width="1.5"/><path d="M14.6 9.4 Q17 7.2 18.8 9 Q20 10.8 17 12.4 V14" stroke="#4a2f1b" stroke-width="1.8" stroke-linecap="round" fill="none"/><circle cx="17" cy="16.6" r="1.2" fill="#4a2f1b"/><path d="M4.6 9 L9.6 9.8 M4.6 12.2 L9.6 13 M4.6 15.4 L9.6 16.2" stroke="#92400e" stroke-width="1.4" stroke-linecap="round"/>',
  outposts: '<path d="M5 2 V21" stroke="#ffe9a3" stroke-width="2.2" stroke-linecap="round"/><path d="M6 3.4 H21 L17.6 8.6 L21 13.8 H6 Z" fill="#f5c400"/><path d="M6 10.6 H19 L21 13.8 H6 Z" fill="#92400e"/><path d="M1.6 22.4 Q5 18.4 8.6 22.4 Z" fill="#c77d12"/>',
  tower: '<path d="M7.6 11 L5 22.4 M16.4 11 L19 22.4" stroke="#f5c400" stroke-width="2.4" stroke-linecap="round"/><path d="M7 14.4 L18 20 M17 14.4 L6 20" stroke="#c77d12" stroke-width="1.7" stroke-linecap="round"/><rect x="5" y="6.6" width="14" height="5.4" rx="1" fill="#f5c400"/><rect x="9.8" y="7.8" width="4.4" height="4.2" fill="#4a2f1b"/><path d="M3 7.2 L12 1 L21 7.2 Z" fill="#92400e" stroke="#f5c400" stroke-width="1.3" stroke-linejoin="round"/>',
  tree: '<path d="M10.4 22.4 L10.9 13 H13.1 L13.6 22.4 Z" fill="#c77d12"/><circle cx="7.6" cy="11.4" r="5" fill="#8fbf5a"/><circle cx="16.4" cy="11.4" r="5" fill="#8fbf5a"/><circle cx="12" cy="7" r="5.6" fill="#a9d374"/><g fill="#f5c400"><circle cx="7" cy="12" r="1.3"/><circle cx="16.8" cy="11" r="1.3"/><circle cx="12.4" cy="6.6" r="1.3"/></g>',
  flying: '<path d="M1.4 12.4 L8 13.2 L6 18.2 Z" fill="#c77d12"/><ellipse cx="12.4" cy="14.6" rx="6.6" ry="4.2" fill="#f5c400"/><circle cx="18.2" cy="11.6" r="3.5" fill="#f5c400"/><path d="M21.2 10.6 L23.8 12 L21 13 Z" fill="#f97316"/><circle cx="19" cy="10.9" r="0.9" fill="#4a2f1b"/><path d="M15.6 14.4 C15.4 8 11.6 3 4.4 1.4 C4.8 7.6 6.8 12.6 10.6 15.4 Z" fill="#ffe9a3" stroke="#4a2f1b" stroke-width="0.8"/><path d="M7 4.8 C10 6.8 12 9.6 13 13 M7 8.6 C8.8 9.8 10.2 11.6 11 13.8" stroke="#c77d12" stroke-width="1.1" stroke-linecap="round" fill="none"/>',
});
export const viewIcon = (k, size = 26) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true">${VIEW_ICON[k] || ''}</svg>`;

// Where you're being guided to: a brass pin with a red flag on parchment, to stand out on the map. Its point is the middle of its bottom edge.
export const guidePinSvg = (h = 44) => `<svg width="${(h * 34) / 44}" height="${h}" viewBox="0 0 34 44" aria-hidden="true"><path d="M17 42.6 C14 34.5 1.6 28 1.6 16.6 A15.4 15.4 0 0 1 32.4 16.6 C32.4 28 20 34.5 17 42.6Z" fill="#e0a43a" stroke="#3e2310" stroke-width="2" stroke-linejoin="round"/><path d="M29.6 21 C27 28 20 32.5 17 39.5 C16 37 14.6 35 12.6 33 C20 32 27 28 29.6 21Z" fill="#a86d1c"/><path d="M4.6 14 A12.7 12.7 0 0 1 17 4" stroke="#fff0b8" stroke-width="2" stroke-linecap="round" fill="none"/><circle cx="17" cy="16.8" r="11" fill="#fff6dc" stroke="#3e2310" stroke-width="1.6"/><path d="M12.6 9.4 V24.6" stroke="#5b3518" stroke-width="2.6" stroke-linecap="round"/><path d="M13.6 9.2 L25 13.9 L13.6 18.8Z" fill="#d8392b" stroke="#5e130b" stroke-width="1" stroke-linejoin="round"/></svg>`;

// The weather, drawn as a round backdrop for the compass. Detail stays near the edges, clear of the needle.
// The wa-* classes move gently (see style.css); with animation off, everything rests where it is drawn.
export function weatherFace(kind, night) {
  const [top, low] = night ? { clear: ['#101a44', '#35407c'], fog: ['#3d4560', '#747b90'] }[kind] || ['#1c2340', '#454d6b']
    : { clear: ['#5dbcec', '#c9ecfa'], cloudy: ['#8fb4c8', '#d5e2e8'], fog: ['#b9c3c8', '#e9edee'], snow: ['#a3b8c9', '#e6eef4'], storm: ['#454d63', '#7d869a'] }[kind] || ['#6f8799', '#b3c2cc'];
  const cloud = (x, y, s, fill) => `<path transform="translate(${x} ${y}) scale(${s})" fill="${fill}" d="M5 14a5 5 0 0 1 .6-9.9A7 7 0 0 1 19 5.6 4.3 4.3 0 0 1 19 14z"/>`;
  const pale = night ? '#a9b2cc' : '#fff', dark = night ? '#7b86a6' : kind === 'storm' ? '#a5adbd' : '#e8eef2';
  const g = (cls, delay, inner) => `<g class="${cls}" style="animation-delay:${delay}s">${inner}</g>`;
  const clouds = g('wa-drift', 0, cloud(1, 9, 0.95, pale)) + g('wa-drift', -6, cloud(28, 15, 0.9, dark));
  const fall = (cls, secs, list, draw) => list.map((d, i) => g(cls, -(i * secs * 0.37 % secs).toFixed(2), draw(d))).join('');
  const streak = ([x, y]) => `<path d="M${x} ${y}l-1.5 4"/>`;
  const drops = [[9, 28], [15, 34], [36, 32], [42, 36], [12, 40], [37, 42]];
  const art = {
    clear: night ? '<path d="M41 9a8 8 0 1 0 4 12 7 7 0 0 1-4-12z" fill="#ffeeb0"/><g fill="#fff">' + [[11, 17, 1.2], [16, 9, 0.9], [8, 30, 0.9], [42, 34, 1]].map(([x, y, rad], i) => g('wa-twinkle', -i * 1.3, `<circle cx="${x}" cy="${y}" r="${rad}"/>`)).join('') + '</g>'
      : '<circle class="wa-glow" cx="39" cy="14" r="11" fill="#ffe27a" opacity=".5"/><circle cx="39" cy="14" r="7" fill="#ffc928"/>',
    cloudy: clouds + g('wa-drift', -3, cloud(3, 29, 0.7, dark)),
    rain: clouds + `<g stroke="${night ? '#8cc4f5' : '#2673b8'}" stroke-width="2" stroke-linecap="round">${fall('wa-rain', 1.3, drops, streak)}</g>`,
    snow: clouds + `<g fill="#fff">${fall('wa-snow', 4.5, drops, ([x, y]) => `<circle cx="${x}" cy="${y}" r="1.8"/>`)}</g>`,
    storm: '<path class="wa-flash" d="M0 0h52v52H0z" fill="#dfe8ff" opacity="0"/>' + clouds + '<path class="wa-bolt" d="M40 27l-6 8h4l-2 7 7-9h-4l3-6z" fill="#ffd23f"/><g stroke="#9fd0f7" stroke-width="2" stroke-linecap="round">' + fall('wa-rain', 1.3, [[10, 28], [15, 34]], streak) + '</g>',
    fog: `<g stroke="${night ? '#b4bacb' : '#fff'}" stroke-width="3" stroke-linecap="round">${g('wa-drift', 0, '<path d="M6 15h22M34 15h10M8 33h26M40 33h5"/>')}${g('wa-drift', -7, '<path d="M4 24h12M22 24h26M14 42h22"/>')}</g>`,
  }[kind] || '';
  const id = `wxg-${kind}${night ? 'n' : ''}`;
  return `<svg viewBox="0 0 52 52" aria-hidden="true"><defs><linearGradient id="${id}" x2="0" y2="1"><stop stop-color="${top}"/><stop offset="1" stop-color="${low}"/></linearGradient></defs><path d="M0 0h52v52H0z" fill="url(#${id})"/>${art}</svg>`;
}

// Each team's own look on the pop-up pages: the ribbon behind the title, its pattern, and the little banners on the frame.
// Eagle's is gold, as its brown is lost against the wood. Patterns are drawn 34 tall, to fit the ribbon.
const FEATHER = (t, f) => `<g transform="${t}"><path d="M0 -10 C5 -6 5 2 0 9 C-5 2 -5 -6 0 -10 Z" fill="${f}"/><path d="M0 -7 V12" stroke="#7a4a08" stroke-width="1.1" stroke-linecap="round"/><path d="M0 -2 L3 -4.4 M0 2 L3 -.4 M0 -2 L-3 -4.4 M0 2 L-3 -.4" stroke="#7a4a08" stroke-width=".8"/></g>`;
const STAR = (x, y, r, f) => `<path transform="translate(${x} ${y}) scale(${r})" d="M0 -1 L.27 -.32 L1 -.27 L.44 .2 L.62 .9 L0 .52 L-.62 .9 L-.44 .2 L-1 -.27 L-.27 -.32 Z" fill="${f}"/>`;
const LOOK = {
  eagle: { rib: '#e8a51c', w: 30, pat: FEATHER('translate(9 16) rotate(18) scale(.95)', '#fff0b8') + FEATHER('translate(24 18) rotate(18) scale(.72)', '#fff0b8cc'), mark: FEATHER('translate(9 24) rotate(16) scale(.72)', '#fffaf0') },
  owl: { rib: '#2563eb', w: 44, pat: STAR(8, 11, 4.6, '#ffe08a') + STAR(20, 25, 3, '#dbe7ff') + '<path d="M34 8 A8 8 0 1 0 39 22 A7 7 0 0 1 34 8 Z" fill="#ffe08a"/>', mark: '<path d="M8.4 16.5 A6.6 6.6 0 1 0 14.6 27 A6 6 0 0 1 8.4 16.5 Z" fill="#ffe08a"/>' + STAR(13, 19, 2.4, '#fff') },
  robin: { rib: '#ea580c', w: 36, pat: '<path d="M9 8 Q15 10 18 17 M27 8 Q22 10 18 17" stroke="#5d2c06" stroke-width="1.5" fill="none"/><path d="M18 17 C18 10 25 8 31 11 C28 17 23 19 18 17 Z" fill="#ffd9a0"/><circle cx="9" cy="12" r="4.4" fill="#b3160c"/><circle cx="14" cy="22" r="4.4" fill="#b3160c"/><circle cx="7.8" cy="10.6" r="1.2" fill="#ffc9b8"/><circle cx="12.8" cy="20.6" r="1.2" fill="#ffc9b8"/>', mark: '<path d="M6.5 24 Q8 18 12 16 Q12.6 19 12 22" stroke="#5d2c06" stroke-width="1.2" fill="none"/><path d="M12 16 C9 13.6 6 14 4.4 16 C7 18 10 18 12 16 Z" fill="#ffd9a0"/><circle cx="6.4" cy="25" r="2.9" fill="#b3160c"/><circle cx="12" cy="23.4" r="2.9" fill="#b3160c"/>' },
  flamingo: { rib: '#db2777', w: 32, pat: '<path d="M0 11 Q8 4 16 11 T32 11 M0 19 Q8 12 16 19 T32 19 M0 27 Q8 20 16 27 T32 27" stroke="#ffd3e6" stroke-width="2.3" fill="none" stroke-opacity=".85"/>', mark: '<path d="M2.6 18 Q5.8 14.6 9 18 T15.4 18 M2.6 22.6 Q5.8 19.2 9 22.6 T15.4 22.6 M2.6 27.2 Q5.8 23.8 9 27.2 T15.4 27.2" stroke="#ffe3ef" stroke-width="1.9" fill="none" stroke-linecap="round"/>' },
};
const art = (w, h, body) => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${body}</svg>`)}")`;
// { rib, pat, banner } as CSS values, made the first time they're asked for.
const looks = {};
// The same colours and pattern for the 3D banners on the map.
export const teamCloth = (team) => LOOK[team] || null;
export function teamLook(team) {
  const l = LOOK[team]; if (!l) return null;
  return (looks[team] ||= { rib: l.rib, pat: art(l.w, 34, l.pat), banner: art(18, 46, `<path d="M1.5 7 H16.5 V43 L9 36.5 L1.5 43 Z" fill="${l.rib}" stroke="#3a2110" stroke-width="1.5" stroke-linejoin="round"/><path d="M3.6 10.6 H14.4" stroke="#fffaf0" stroke-opacity=".7" stroke-width="1.3"/>${l.mark}<rect x="0" y="4.4" width="18" height="4.2" rx="2.1" fill="#8a5a2b" stroke="#3a2110" stroke-width="1"/><circle cx="9" cy="5" r="4.2" fill="#e0a43a" stroke="#6b4410" stroke-width=".8"/><circle cx="7.8" cy="3.8" r="1.3" fill="#fff0b8"/>`) });
}
