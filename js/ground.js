// The ground on the walking map: grass, woodland floor, lawns, wheat, worn earth, cobbles and verges.
// Each is one picture that repeats without a seam, drawn once at double size so it stays crisp on phones.
const TAU = Math.PI * 2;
const rand = (seed) => { let x = seed; return () => ((x = (x * 16807) % 2147483647) / 2147483647); };
export const GROUND_TILES = ['grass', 'lawn', 'forest', 'wheat', 'grit', 'cobbles', 'verge', 'pebbles'];

function canvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c.getContext('2d'), w, h]; }
// Draw something at x, y and again over every edge it crosses, so the picture repeats cleanly.
function wrap(g, W, H, x, y, r, f) {
  for (const dx of [-W, 0, W]) for (const dy of [-H, 0, H]) {
    const X = x + dx, Y = y + dy; if (X < -r || X > W + r || Y < -r || Y > H + r) continue;
    g.save(); g.translate(X, Y); f(); g.restore();
  }
}
const blob = (g, r, color) => { const s = g.createRadialGradient(0, 0, 0, 0, 0, r); s.addColorStop(0, color); s.addColorStop(1, color.replace(/[\d.]+\)$/, '0)')); g.fillStyle = s; g.fillRect(-r, -r, r * 2, r * 2); };
const blades = (g, q, n, len, color) => {
  g.strokeStyle = color; g.lineCap = 'round';
  for (let i = 0; i < n; i++) { const a = (i / Math.max(1, n - 1) - 0.5) * 1.5 + (q() - 0.5) * 0.3, l = len * (0.7 + q() * 0.5); g.lineWidth = len * 0.17; g.beginPath(); g.moveTo(i - n / 2, 0); g.quadraticCurveTo(i - n / 2 + Math.sin(a) * l * 0.3, -l * 0.6, i - n / 2 + Math.sin(a) * l, -Math.cos(a) * l); g.stroke(); }
};
const flower = (g, r, petal, eye) => { g.fillStyle = petal; for (let i = 0; i < 5; i++) { const a = (i / 5) * TAU; g.beginPath(); g.arc(Math.cos(a) * r, Math.sin(a) * r, r * 0.72, 0, TAU); g.fill(); } g.fillStyle = eye; g.beginPath(); g.arc(0, 0, r * 0.62, 0, TAU); g.fill(); };
// An uneven rounded stone with a lit top and a shaded foot.
function stone(g, q, w, h, top, foot) {
  const path = (k, dy) => { g.beginPath(); for (let i = 0; i <= 8; i++) { const a = (i / 8) * TAU + 0.3, sq = 1 / Math.max(Math.abs(Math.cos(a)) ** 0.6, Math.abs(Math.sin(a)) ** 0.6) ** 0.55; g.lineTo(Math.cos(a) * w * k * sq * 0.5, Math.sin(a) * h * k * sq * 0.5 + dy); } g.closePath(); };
  g.lineJoin = 'round'; path(1, h * 0.09); g.fillStyle = foot; g.fill(); path(0.92, -h * 0.03); g.fillStyle = top; g.fill();
}

const MAKE = {
  grassy(name, { base, dark, light, tufts, flowers, bands }) {
    const [g, W, H] = canvas(320, 320), q = rand(name.length * 977 + 13);
    g.fillStyle = base; g.fillRect(0, 0, W, H);
    if (bands) for (let i = 0; i < 4; i++) { g.fillStyle = i % 2 ? bands : 'rgba(255,255,255,0)'; g.fillRect(i * 80, 0, 80, H); } // mown stripes
    for (let i = 0; i < 16; i++) { const r = 36 + q() * 50, c = i % 2 ? dark : light; wrap(g, W, H, q() * W, q() * H, r, () => blob(g, r, c)); }
    for (let i = 0; i < tufts.n; i++) { const c = tufts.c[Math.floor(q() * tufts.c.length)], n = 2 + Math.floor(q() * 3), l = tufts.len * (0.6 + q() * 0.7), s = 1 + Math.floor(q() * 1e6); wrap(g, W, H, q() * W, q() * H, 24, () => blades(g, rand(s), n, l, c)); }
    for (let i = 0; i < flowers; i++) { // little drifts of flowers rather than an even sprinkle
      const x = q() * W, y = q() * H, k = Math.floor(q() * 3);
      for (let j = 0; j < 3 + q() * 3; j++) { const fx = x + (q() - 0.5) * 46, fy = y + (q() - 0.5) * 34, r = 1.7 + q() * 0.9; wrap(g, W, H, fx, fy, 8, () => flower(g, r, ['#fffaf0', '#ffe27a', '#f6b9cf'][k], k === 1 ? '#e8a93a' : '#ffd24d')); }
    }
    return g;
  },
  grass: () => MAKE.grassy('grass', { base: '#b0d983', dark: 'rgba(118,178,84,.5)', light: 'rgba(208,238,150,.6)', tufts: { n: 210, len: 10, c: ['#8cc766', '#7dba58', '#c6e999', '#9dd274'] }, flowers: 5 }),
  lawn: () => MAKE.grassy('lawn', { base: '#a0d97c', dark: 'rgba(112,184,86,.35)', light: 'rgba(196,238,146,.45)', bands: 'rgba(255,255,220,.17)', tufts: { n: 150, len: 6, c: ['#83c462', '#bce893', '#8fce6d'] }, flowers: 3 }),
  forest() {
    const g = MAKE.grassy('forest', { base: '#86bf68', dark: 'rgba(66,124,58,.5)', light: 'rgba(160,212,112,.45)', tufts: { n: 170, len: 12, c: ['#5fa04e', '#79b85f', '#a0d07a', '#539246'] }, flowers: 0 }), q = rand(515);
    for (let i = 0; i < 46; i++) { const a = q() * TAU, c = ['#c98f4a', '#b57a3c', '#dcae5c', '#9c6a38'][i % 4]; wrap(g, 320, 320, q() * 320, q() * 320, 9, () => { g.rotate(a); g.fillStyle = c; g.beginPath(); g.ellipse(0, 0, 4.4, 2.2, 0, 0, TAU); g.fill(); }); } // fallen leaves
    return g;
  },
  wheat() {
    const [g, W, H] = canvas(256, 256), q = rand(4711); g.fillStyle = '#e9c471'; g.fillRect(0, 0, W, H);
    for (let y = 0; y < H; y += 32) { const s = g.createLinearGradient(0, y, 0, y + 32); s.addColorStop(0, '#f3d68a'); s.addColorStop(0.6, '#ecca7a'); s.addColorStop(0.88, '#dcb563'); s.addColorStop(1, '#e8c574'); g.fillStyle = s; g.fillRect(0, y, W, 32); }
    for (let i = 0; i < 520; i++) {
      const x = q() * W, y = Math.floor(q() * 8) * 32 + 14 + q() * 12, t = (q() - 0.5) * 5, c = ['#fbe7a8', '#ddb25c', '#f4d88c', '#d0a14c'][i % 4];
      wrap(g, W, H, x, y, 20, () => { g.strokeStyle = c; g.lineWidth = 1.6; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, 0); g.lineTo(t, -12); g.stroke(); g.fillStyle = c; g.beginPath(); g.ellipse(t, -13, 1.8, 4, t * 0.06, 0, TAU); g.fill(); });
    }
    return g;
  },
  // Trodden earth in towns: see-through, so it lies over whatever colour the area has.
  grit() {
    const [g, W, H] = canvas(384, 384), q = rand(8123);
    for (let i = 0; i < 14; i++) { const r = 40 + q() * 60, c = i % 2 ? 'rgba(196,146,84,.20)' : 'rgba(255,246,214,.4)'; wrap(g, W, H, q() * W, q() * H, r, () => blob(g, r, c)); }
    for (let i = 0; i < 9; i++) { // grass growing back in patches
      const x = q() * W, y = q() * H, r = 26 + q() * 26; wrap(g, W, H, x, y, r, () => blob(g, r, 'rgba(150,200,96,.6)'));
      for (let j = 0; j < 13; j++) { const a = q() * TAU, d = Math.sqrt(q()) * r * 0.8, s = 1 + Math.floor(q() * 1e6), c = ['#8cc261', '#a9d67c', '#78b052'][j % 3]; wrap(g, W, H, x + Math.cos(a) * d, y + Math.sin(a) * d * 0.8, 20, () => blades(g, rand(s), 3, 8, c)); }
    }
    for (let i = 0; i < 70; i++) { const w = 3 + q() * 4, s = 1 + Math.floor(q() * 1e6), c = ['#e6d3ac', '#d8c096', '#efe2c4'][i % 3]; wrap(g, W, H, q() * W, q() * H, 10, () => stone(g, rand(s), w, w * 0.8, c, 'rgba(140,100,58,.55)')); }
    return g;
  },
  // Rows of cobbles across a road, see-through between the stones. Wet and snowy roads change colour underneath.
  cobbles() {
    const [g, W, H] = canvas(256, 128), q = rand(2718), cols = 12, w = W / cols;
    for (let i = 0; i < cols; i++) {
      const rows = 6, h = H / rows, off = (i % 2) * h * 0.5;
      for (let j = -1; j <= rows; j++) { const a = 0.4 + q() * 0.35, tint = q() < 0.5 ? `rgba(255,252,236,${a})` : `rgba(236,214,170,${a})`, sw = w * (0.8 + q() * 0.1), sh = h * (0.8 + q() * 0.1); wrap(g, W, 1e6, i * w + w / 2, j * h + off + h / 2, 20, () => stone(g, q, sw, sh, tint, 'rgba(178,136,82,.34)')); }
    }
    return g;
  },
  // Grass creeping over the edge of a road.
  verge() {
    const [g, W, H] = canvas(256, 28), q = rand(1618);
    for (let i = 0; i < 74; i++) { const x = (i / 74) * W + q() * 5, y = H * (0.45 + 0.4 * q()), s = 1 + Math.floor(q() * 1e6), c = ['#8ac463', '#a5d67b', '#74b04f', '#bfe594'][i % 4], thin = Math.sin((x / W) * TAU * 3) + q() < -0.35; if (!thin) wrap(g, W, 1e6, x, y, 20, () => blades(g, rand(s), 3, 10, c)); }
    for (let i = 0; i < 9; i++) { const s = 1 + Math.floor(q() * 1e6), w = 5 + q() * 4; wrap(g, W, 1e6, q() * W, H * (0.4 + q() * 0.3), 10, () => stone(g, rand(s), w, w * 0.75, '#e4d6b8', 'rgba(130,96,58,.6)')); }
    return g;
  },
  // Small stones and scuffs along a footpath.
  pebbles() {
    const [g, W, H] = canvas(256, 32), q = rand(3141);
    for (let i = 0; i < 18; i++) { const r = 8 + q() * 12; wrap(g, W, 1e6, q() * W, q() * H, r, () => blob(g, r, 'rgba(176,124,66,.32)')); }
    for (let i = 0; i < 44; i++) { const w = 2.5 + q() * 3.5, s = 1 + Math.floor(q() * 1e6), c = i % 2 ? '#fff3d2' : '#dcc193'; wrap(g, W, 1e6, q() * W, 4 + q() * (H - 8), 8, () => stone(g, rand(s), w, w * 0.8, c, 'rgba(140,98,54,.5)')); }
    return g;
  },
};
export function groundTile(name) { const g = MAKE[name](); return g.getImageData(0, 0, g.canvas.width, g.canvas.height); }

// Widths (in pixels) at each zoom, shared so edges, stones and verges always line up.
const ROAD = [12, 0.8, 15, 5, 18, 24], wide = (stops, add = 0) => ['interpolate', ['exponential', 1.6], ['zoom'], ...stops.map((v, i) => (i % 2 ? v + add : v))];
const ROADS = ['all', ['==', ['geometry-type'], 'LineString'], ['!', ['in', ['get', 'class'], ['literal', ['rail', 'transit', 'path', 'ferry']]]]];
const PATHS = ['==', ['get', 'class'], 'path'], round = { 'line-cap': 'round', 'line-join': 'round' }, from = { type: 'line', source: 'omt', 'source-layer': 'transportation' };
const fade = (z0, z1, o) => ['interpolate', ['linear'], ['zoom'], z0, 0, z1, o];
// Tufts along the edge of woods and wheat fields.
export const fieldEdge = { id: 'field-tufts', type: 'line', source: 'omt', 'source-layer': 'landcover', minzoom: 15.5, filter: ['in', ['get', 'class'], ['literal', ['wood', 'farmland']]], layout: { 'line-join': 'round' }, paint: { 'line-pattern': 'verge', 'line-width': 14, 'line-opacity': fade(15.5, 16.3, 1) } };
const verge = (side) => ({ id: `verge-${side < 0 ? 'l' : 'r'}`, ...from, minzoom: 15.5, filter: ROADS, layout: { 'line-join': 'round' },
  paint: { 'line-pattern': 'verge', 'line-width': 14, 'line-offset': ['interpolate', ['exponential', 1.6], ['zoom'], 15, side * 4.2, 18, side * 15.5, 19, side * 23], 'line-opacity': fade(15.5, 16.3, 1) } });
const TOWN = ['in', ['get', 'class'], ['literal', ['residential', 'commercial', 'retail', 'industrial', 'school']]], town = { source: 'omt', 'source-layer': 'landuse' };
export const townLayers = [{ id: 'grit', type: 'fill', ...town, minzoom: 14.5, filter: TOWN, paint: { 'fill-pattern': 'grit', 'fill-opacity': fade(14.5, 15.5, 1) } },
  // where the town's earth meets the grass: a soft green edge with tufts growing over it, so there are no ruled lines
  { id: 'town-edge', type: 'line', ...town, minzoom: 14.5, filter: TOWN, layout: { 'line-join': 'round' }, paint: { 'line-color': '#b4da88', 'line-width': ['interpolate', ['exponential', 1.6], ['zoom'], 15, 6, 18, 26], 'line-blur': ['interpolate', ['exponential', 1.6], ['zoom'], 15, 5, 18, 22], 'line-opacity': fade(14.5, 15.5, 0.85) } },
  { id: 'town-tufts', type: 'line', ...town, minzoom: 15.5, filter: TOWN, layout: { 'line-join': 'round' }, paint: { 'line-pattern': 'verge', 'line-width': 14, 'line-opacity': fade(15.5, 16.3, 1) } }];
export const roadLayers = (C) => [
  // footpaths first, so roads cross over them: a soft worn edge, the trodden middle, then small stones
  { id: 'path-edge', ...from, filter: PATHS, layout: round, paint: { 'line-color': C.pathEdge, 'line-width': ['interpolate', ['linear'], ['zoom'], 14, 1.6, 18, 11], 'line-blur': ['interpolate', ['linear'], ['zoom'], 14, 0.6, 18, 4], 'line-opacity': 0.75 } },
  { id: 'path', ...from, filter: PATHS, layout: round, paint: { 'line-color': C.path, 'line-width': ['interpolate', ['linear'], ['zoom'], 14, 0.8, 18, 6.5], 'line-blur': ['interpolate', ['linear'], ['zoom'], 14, 0.2, 18, 1.6] } },
  { id: 'path-stones', ...from, minzoom: 15.5, filter: PATHS, layout: { 'line-join': 'round' }, paint: { 'line-pattern': 'pebbles', 'line-width': ['interpolate', ['linear'], ['zoom'], 15.5, 3, 18, 8], 'line-opacity': fade(15.5, 16.5, 0.9) } },
  { id: 'road-edge', ...from, filter: ROADS, layout: round, paint: { 'line-color': C.roadEdge, 'line-width': wide([12, 1.5, 15, 7, 18, 30]) } },
  verge(-1), verge(1),
  { id: 'road', ...from, filter: ROADS, layout: round, paint: { 'line-color': C.road, 'line-width': wide(ROAD) } },
  { id: 'road-stones', ...from, minzoom: 15.2, filter: ROADS, layout: round, paint: { 'line-pattern': 'cobbles', 'line-width': wide(ROAD, -0.6), 'line-opacity': fade(15.2, 16.2, 0.9) } },
];
// For phones that can't keep up: leave out the finishing touches (the grass, roads and paths themselves stay).
export function plainGround(m) { for (const id of ['grit', 'field-tufts', 'town-edge', 'town-tufts', 'verge-l', 'verge-r', 'road-stones', 'path-stones']) if (m.getLayer(id)) m.setLayoutProperty(id, 'visibility', 'none'); }
// Snow buries the stones, the grit and the grass at the edges.
export function snowGround(m, snow) {
  const k = 1 - snow * 0.85, set = (id, prop, z0, z1, o) => m.getLayer(id) && m.setPaintProperty(id, prop, fade(z0, z1, o * k));
  set('field-tufts', 'line-opacity', 15.5, 16.3, 1); set('town-edge', 'line-opacity', 14.5, 15.5, 0.85); set('town-tufts', 'line-opacity', 15.5, 16.3, 1);
  set('road-stones', 'line-opacity', 15.2, 16.2, 0.9); set('verge-l', 'line-opacity', 15.5, 16.3, 1); set('verge-r', 'line-opacity', 15.5, 16.3, 1); set('path-stones', 'line-opacity', 15.5, 16.5, 0.9);
}
