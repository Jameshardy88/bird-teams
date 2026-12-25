// Shapes for the walking map that aren't plain blocks: leafy trees, mossy boulders, logs, wheat, crystals and roof tiles.
// Each is made once and drawn many times. Their colours are painted onto the corners of the shape, so they need no pictures.
import * as THREE from '../vendor/three.module.min.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z), C = (c) => new THREE.Color(c);
const hash = (x, y, z) => { const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return s - Math.floor(s); };
const ease = (t) => t * t * (3 - 2 * t); export const step = (a, b, x) => ease(Math.min(1, Math.max(0, (x - a) / (b - a))));
export function noise(x, y, z) {
  const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z), u = ease(x - X), v = ease(y - Y), w = ease(z - Z), L = (a, b, t) => a + (b - a) * t;
  const at = (i, j, k) => hash(X + i, Y + j, Z + k);
  return L(L(L(at(0, 0, 0), at(1, 0, 0), u), L(at(0, 1, 0), at(1, 1, 0), u), v), L(L(at(0, 0, 1), at(1, 0, 1), u), L(at(0, 1, 1), at(1, 1, 1), u), v), w);
}
// Rounded shading, with no lines where the shape's own seams are.
export function smooth(geo) {
  geo.computeVertexNormals();
  const p = geo.attributes.position, n = geo.attributes.normal, sum = new Map(), key = (i) => `${Math.round(p.getX(i) * 500)},${Math.round(p.getY(i) * 500)},${Math.round(p.getZ(i) * 500)}`;
  for (let i = 0; i < p.count; i++) { const k = key(i), s = sum.get(k) || V(0, 0, 0); s.x += n.getX(i); s.y += n.getY(i); s.z += n.getZ(i); sum.set(k, s); }
  for (const s of sum.values()) s.normalize();
  for (let i = 0; i < p.count; i++) { const s = sum.get(key(i)); n.setXYZ(i, s.x, s.y, s.z); }
  return geo;
}
// Paint every corner: how(position, normal, colour to fill in).
export function paint(geo, how) {
  const p = geo.attributes.position, n = geo.attributes.normal, out = new Float32Array(p.count * 3), c = C('#fff'), a = V(), b = V();
  for (let i = 0; i < p.count; i++) { how(a.fromBufferAttribute(p, i), b.fromBufferAttribute(n, i), c); c.toArray(out, i * 3); }
  geo.setAttribute('color', new THREE.BufferAttribute(out, 3));
  return geo;
}
const reshape = (geo, f) => { const p = geo.attributes.position, a = V(); for (let i = 0; i < p.count; i++) { a.fromBufferAttribute(p, i); f(a); p.setXYZ(i, a.x, a.y, a.z); } return geo; };
const once = (f) => { const made = new Map(); return (...k) => { const q = k.join(); if (!made.has(q)) made.set(q, f(...k)); return made.get(q); }; };

// How far a crown's clumps reach in one direction (a unit vector), to hang things on its leaves.
export function crownReach(kind, d) {
  let r = .3;
  for (const [x, y, z, q] of CLUMPS[kind]) { const b = d.x * x + d.y * y + d.z * z, k = b * b - (x * x + y * y + z * z) + q * q; if (k > 0) r = Math.max(r, b + Math.sqrt(k)); }
  return r;
}
// A leafy crown about 1 across from its middle: several rounded clumps run together. White to grey, to be tinted.
const CLUMPS = {
  round: [[0, .12, 0, .8], [.45, -.05, .2, .52], [-.42, 0, .28, .54], [.05, -.08, -.5, .5], [-.2, .45, -.1, .5], [.3, .38, .12, .46], [0, -.1, .5, .46]],
  wide: [[0, 0, 0, .74], [.6, -.1, .05, .46], [-.58, -.04, .1, .48], [.12, .05, .56, .46], [-.1, 0, -.58, .46], [.24, .36, -.12, .42], [-.28, .32, .16, .4]],
  tall: [[0, -.15, 0, .66], [.12, .5, .05, .5], [-.1, .95, 0, .36], [.34, .05, .18, .42], [-.34, .12, -.1, .42], [0, 0, .4, .4]],
  puff: [[0, 0, 0, 1]],
  bush: [[0, 0, 0, .62], [.5, -.12, .1, .48], [-.46, -.1, .2, .5], [.05, -.1, -.45, .46], [.1, .2, .25, .42]],
};
export const crown = once((kind) => {
  if (kind === 'pine') {
    // three skirts of branches, one above the other
    const pts = [[0, -1.0], [.98, -.92], [.46, -.2], [.78, -.18], [.32, .5], [.54, .5], [0, 1.5]].map(([x, y]) => new THREE.Vector2(x, y));
    const g = reshape(new THREE.LatheGeometry(pts, 11), (p) => { const r = Math.hypot(p.x, p.z), a = Math.atan2(p.z, p.x), k = r > .5 ? 1 + .13 * Math.cos(a * 5.5 + p.y * 3) : 1; p.x *= k; p.z *= k; });
    return paint(smooth(g.toNonIndexed()), (p, n, c) => c.setScalar(.66 + .34 * step(.3, .98, Math.hypot(p.x, p.z)) + .16 * Math.max(0, n.y)));
  }
  const g = reshape(new THREE.IcosahedronGeometry(1, 3), (d) => {
    d.multiplyScalar(crownReach(kind, d) * (.95 + .12 * noise(d.x * 5 + 9, d.y * 5, d.z * 5)));
  });
  let m = 0; const p0 = g.attributes.position, a = V(); for (let i = 0; i < p0.count; i++) m = Math.max(m, a.fromBufferAttribute(p0, i).length());
  smooth(g);
  // sunlit tops, dark undersides and creases
  return paint(g, (p, n, c) => { const out = p.length() / m; c.setScalar(.62 + .30 * step(-.7, .8, p.y) + .24 * step(.5, .95, out) + .12 * (noise(p.x * 7, p.y * 7, p.z * 7) - .5)); });
});
export const trunk = once(() => paint(smooth(reshape(new THREE.CylinderGeometry(.34, .5, 1, 8, 3).translate(0, .5, 0), (p) => { const k = 1 + .75 * step(.32, 0, p.y); p.x *= k; p.z *= k; }).toNonIndexed()), (p, n, c) => c.setScalar(.72 + .4 * noise(Math.atan2(p.z, p.x) * 5, p.y * 2, 1))));
// Little leaves to break up the crowns up close. White, so it only shades.
export const leafMap = once(() => {
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); g.fillStyle = '#dedede'; g.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 420; i++) {
    const x = hash(i, 1, 0) * 128, y = hash(i, 2, 0) * 128, a = hash(i, 3, 0) * 6.3, v = hash(i, 4, 0); g.fillStyle = v < .4 ? 'rgba(120,120,120,.5)' : 'rgba(255,255,255,.8)';
    for (const dx of [-128, 0, 128]) for (const dy of [-128, 0, 128]) { if (x + dx < -8 || x + dx > 136 || y + dy < -8 || y + dy > 136) continue; g.beginPath(); g.ellipse(x + dx, y + dy, 5, 2.4, a, 0, 6.3); g.fill(); }
  }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(5, 3); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
});
// Rows of rounded roof tiles, 4 m across: grey on white, tinted by each roof's colour. The bottom left corner is plain.
export const tileMap = once(() => {
  const N = 128, rows = 4, cols = 4, c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d'); g.fillStyle = '#a8a8a8'; g.fillRect(0, 0, N, N);
  const h = N / rows, w = N / cols;
  for (let r = -1; r <= rows; r++) for (let q = -1; q <= cols; q++) {
    const x = (q + (((r % 2) + 2) % 2) * .5) * w, y = r * h, v = 226 + Math.round(29 * hash((q + cols) % cols, (r + rows) % rows, 5));
    g.fillStyle = 'rgba(60,30,20,.34)'; g.beginPath(); g.roundRect(x + 1, y - h * .4, w - 1, h * 1.36, [0, 0, w * .38, w * .38]); g.fill();
    g.fillStyle = `rgb(${v},${v},${v})`; g.beginPath(); g.roundRect(x + 1, y - h * .4, w - 2, h * 1.26, [0, 0, w * .38, w * .38]); g.fill();
    g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(x + w * .24, y + h * .1, w * .12, h * .5);
  }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
});

const MOSS = C('#8fae3e');
const boulder = once((seed, a = '#8d8a86', b = '#c3beb4', moss = 1, detail = 3) => {
  const g = smooth(reshape(new THREE.IcosahedronGeometry(1, detail), (p) => { const n = noise(p.x * 1.4 + seed * 7, p.y * 1.4, p.z * 1.4 + seed), m = noise(p.x * 4 + seed, p.y * 4, p.z * 4); p.multiplyScalar(.72 + .42 * n + .1 * m); p.y = Math.max(-.35, p.y * .86); }));
  const A = C(a), B = C(b);
  return paint(g, (p, n, c) => { c.copy(A).lerp(B, step(-.4, .8, p.y) * .75 + .35 * (noise(p.x * 6 + seed, p.y * 6, p.z * 6) - .3)); c.lerp(MOSS, moss * step(.55, .85, n.y) * step(.42, .6, noise(p.x * 3 + seed * 3, 2, p.z * 3))); });
});
const pebble = (seed) => boulder(seed, '#8d8a86', '#c3beb4', 1, 1); // small ones can be simpler
const RINGS = [C('#f0cf96'), C('#c99a5c')], BARK = [C('#5d3b22'), C('#9a6a40')];
const log = once(() => {
  const side = paint(smooth(new THREE.CylinderGeometry(1, 1, 1, 12, 3, true).toNonIndexed()), (p, n, c) => c.copy(BARK[0]).lerp(BARK[1], noise(Math.atan2(p.z, p.x) * 4, p.y * 1.5, 3)));
  const ends = [1, -1].map((s) => paint(new THREE.RingGeometry(0, 1, 12, 5).toNonIndexed().rotateX(-s * Math.PI / 2).translate(0, s * .5, 0), (p, n, c) => { const r = Math.hypot(p.x, p.z); if (r > .93) c.copy(BARK[0]); else c.copy(RINGS[Math.round(r * 5) % 2]); }));
  return [side, ...ends];
});
const crystal = once((seed) => {
  const g = new THREE.CylinderGeometry(.8, 1, .74, 6, 1, true).translate(0, .37, 0).toNonIndexed(), t = new THREE.ConeGeometry(.8, .26, 6, 1, true).translate(0, .87, 0).toNonIndexed();
  const lo = C('#1f8fc4'), hi = C('#c9f6ff');
  for (const q of [g, t]) { q.computeVertexNormals(); paint(q, (p, n, c) => { const f = .5 + .5 * Math.sin(Math.atan2(n.z, n.x) * 3 + seed * 2); c.copy(lo).lerp(hi, .25 + .4 * p.y + .35 * f); }); }
  return [g, t];
});
const sheaf = once(() => {
  const pts = [[.62, 0], [.5, .16], [.27, .42], [.25, .47], [.42, .7], [.6, .84], [0, .9]].map(([x, y]) => new THREE.Vector2(x, y)), a = C('#a8761f'), b = C('#ecc45c');
  return paint(smooth(new THREE.LatheGeometry(pts, 14).toNonIndexed()), (p, n, c) => { c.copy(a).lerp(b, .25 + .75 * hash(Math.round(Math.atan2(p.z, p.x) * 6.4), 3, 1)); c.multiplyScalar(.75 + .3 * p.y); });
});
const ear = once(() => paint(smooth(new THREE.SphereGeometry(1, 5, 3).toNonIndexed()), (p, n, c) => c.set('#c98d1e').lerp(C('#ffdb74'), step(-1, 1, p.y))));
const sack = once(() => {
  const pts = [[0, 0], [.8, .02], [.98, .25], [.95, .55], [.76, .82], [.7, .9], [.84, .98], [.8, 1.04], [.66, .97]].map(([x, y]) => new THREE.Vector2(x, y)), a = C('#a37a48'), b = C('#e2c08a');
  return paint(smooth(reshape(new THREE.LatheGeometry(pts, 16), (p) => { const k = 1 + .1 * (noise(p.x * 3, p.y * 3, p.z * 3) - .5); p.x *= k; p.z *= k; }).toNonIndexed()), (p, n, c) => c.copy(a).lerp(b, .3 + .5 * p.y + .4 * (noise(p.x * 9, p.y * 9, p.z * 9) - .3)));
});
// The patch of ground an outpost stands on: a low grassy mound with worn earth in the middle.
export const mound = once((earth, grass) => {
  const pts = [[0, 1], [.3, 1], [.55, .92], [.78, .66], [.93, .28], [1, 0]].map(([x, y]) => new THREE.Vector2(x, y)).reverse(), E = C(earth), G = C(grass), D = C(grass).multiplyScalar(.8);
  return seeThrough(paint(smooth(reshape(new THREE.LatheGeometry(pts, 24), (p) => { const a = Math.atan2(p.z, p.x), k = .93 + .12 * noise(Math.cos(a) * 2 + 5, Math.sin(a) * 2 + 5, 1); p.x *= k; p.z *= k; }).toNonIndexed()), (p, n, c) => { const r = Math.hypot(p.x, p.z), q = noise(p.x * 5, 1, p.z * 5); c.copy(D).lerp(G, .4 + .6 * q).lerp(E, step(.62, .4, r + .25 * (q - .5))); }));
});
// A mound thins out towards its rim, so it melts into the land instead of ending in a line.
function seeThrough(geo) {
  const P = geo.attributes.position, K = geo.attributes.color, a = new Float32Array(P.count * 4);
  for (let i = 0; i < P.count; i++) a.set([K.getX(i), K.getY(i), K.getZ(i), step(.02, .62, P.getY(i))], i * 4);
  geo.setAttribute('color', new THREE.BufferAttribute(a, 4)); return geo;
}
export const MOUND = new THREE.MeshLambertMaterial({ vertexColors: true, transparent: true, depthWrite: false, userData: { flat: true } });

export const PAINTED = new THREE.MeshLambertMaterial({ vertexColors: true });
const plain = once((c) => new THREE.MeshLambertMaterial({ color: c }));
const GEO = { box: new THREE.BoxGeometry(1, 1, 1), pole: new THREE.CylinderGeometry(1, 1, 1, 8), spike: new THREE.ConeGeometry(1, 1, 7), ball: new THREE.SphereGeometry(1, 12, 8) };
function put(o, geo, size, at, turn = [0, 0, 0], material = PAINTED) {
  const g = new THREE.Group(); g.position.set(...at); g.rotation.set(...turn); g.scale.set(...(Array.isArray(size) ? size : [size, size, size])); o.add(g);
  for (const q of Array.isArray(geo) ? geo : [geo]) g.add(new THREE.Mesh(q, material));
  return g;
}
const wheat = (o, x, z, h) => {
  put(o, sheaf(), [h * .42, h, h * .42], [x, 0, z]); put(o, GEO.pole, [h * .125, h * .07, h * .125], [x, h * .445, z], [0, 0, 0], plain('#a5522a'));
  for (let i = 0; i < 14; i++) { const a = i * 2.4, r = h * .062 * Math.sqrt(i), l = .16 + .1 * Math.sqrt(i / 14); put(o, ear(), [h * .04, h * .12, h * .04], [x + Math.cos(a) * r, h * (.98 - .1 * (i / 14)), z + Math.sin(a) * r], [Math.sin(a) * l * 2, 0, -Math.cos(a) * l * 2]); }
};
export const tuft = (o, x, z, k = 1) => { for (let i = 0; i < 4; i++) { const a = i * 1.7 + x; put(o, GEO.spike, [.55 * k, 4.2 * k, .55 * k], [x + Math.cos(a) * k, 1.6 * k, z + Math.sin(a) * k], [Math.sin(a) * .35, 0, -Math.cos(a) * .35], plain(i % 2 ? '#7fae3f' : '#5f9336')); } };
const gems = (o, x, z, k, list) => list.forEach(([dx, dz, h, w, tx, tz], i) => put(o, crystal(i), [w * k, h * k, w * k], [x + dx * k, 0, z + dz * k], [tx, i, tz]));
const CLUSTER = [[0, 0, 25, 3.6, 0, 0], [5, 1, 17, 2.8, .1, -.32], [-5, 1.5, 18, 2.9, .12, .3], [2, 5, 11, 2.2, .4, -.12], [-2.6, 5, 10, 2, .42, .22], [7.5, 4, 9, 1.8, .25, -.6], [-8, 4, 9, 1.8, .25, .6]];
const HANDLE = '#b5743a', STEEL = '#aab4bd';
function woodScene(o) {
  put(o, trunk(), [4.6, 17, 4.6], [-13, 0, -9], [0, 0, 0], BROWN); put(o, crown('round'), [12.5, 12, 12.5], [-13, 25, -9], [0, 1, 0], LEAFY);
  logs(o, 13, 7, 1); stump(o, -9, 13);
}
const BROWN = new THREE.MeshLambertMaterial({ vertexColors: true, color: '#9a6a42' }), LEAFY = new THREE.MeshLambertMaterial({ vertexColors: true, color: '#7dbb48' });
const logs = (o, x, z, k) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = -.5; g.scale.setScalar(k); o.add(g); for (const [y, dz] of [[3.4, -3.5], [3.4, 3.5], [9.2, 0]]) put(g, log(), [3.5, 19, 3.5], [0, y, dz], [0, 0, Math.PI / 2]); };
const stump = (o, x, z, k = 1) => {
  put(o, log(), [4.4 * k, 6 * k, 4.4 * k], [x, 3 * k, z]);
  const g = new THREE.Group(); g.position.set(x, 6 * k, z); g.rotation.set(0, .5, .62); g.scale.setScalar(k); o.add(g); // an axe left in it
  put(g, GEO.pole, [.6, 14, .6], [0, 7.5, 0], [0, 0, 0], plain(HANDLE)); put(g, GEO.box, [6, 3.6, 1.1], [-1.4, 1.3, 0], [0, 0, 0], plain(STEEL));
};
const pick = (o, x, z, k = 1) => {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.set(-.3, .3, -.12); g.scale.setScalar(k); o.add(g);
  put(g, GEO.pole, [.8, 21, .8], [0, 10.5, 0], [0, 0, 0], plain(HANDLE)); put(g, GEO.box, [3, 2.2, 2.2], [0, 20, 0], [0, 0, 0], plain('#7d8790'));
  for (const s of [-1, 1]) put(g, GEO.spike, [1.1, 8.5, 1.1], [s * 5, 19.3, 0], [0, 0, -s * 1.75], plain(STEEL));
};
const blocks = (o, x, z, k) => { for (const [dx, y, dz, r] of [[-3.7, 2.6, 0, .1], [3.6, 2.6, .8, -.1], [0, 7.8, .3, .3]]) put(o, GEO.box, [6.8 * k, 5 * k, 6 * k], [x + dx * k, y * k, z + dz * k], [0, r, 0], plain(y > 5 ? '#d9d1c0' : '#c6bca9')); };

const LAND = { wood: ['#c19c6a', '#9cc458'], grain: ['#d3a95c', '#b9c45c'], stone: ['#bdb4a2', '#a0be66'], diamonds: ['#8a83a0', '#93b184'] };
const SCENES = {
  wood: woodScene,
  grain(o) { wheat(o, -13, -2, 27); wheat(o, 14, -8, 22); put(o, sack(), [6.4, 11, 6.4], [11, 1, 12]); put(o, GEO.ball, [4.6, 2.4, 4.6], [11, 11.6, 12], [0, 0, 0], plain('#f0c24b')); },
  stone(o) { put(o, boulder(1), [12.5, 14, 11], [-12, 4, -5], [0, .4, 0]); put(o, boulder(2), [8.5, 9, 8.5], [14, 3, -9]); put(o, boulder(3, '#8d8a86', '#c3beb4', 1, 2), [5, 5, 5], [-15, 1.6, 12]); blocks(o, 13, 10, 1); pick(o, -4, 9, 1); },
  diamonds(o) {
    const dark = ['#4f4860', '#8a8099', .55, 2]; put(o, boulder(4, ...dark), [12, 9, 10], [-12, 2, -5]); put(o, boulder(5, ...dark), [9, 8, 8], [14, 2, -7]); put(o, boulder(6, ...dark), [4.5, 4, 4.5], [-16, 1, 11]);
    gems(o, -10, 1, 1, CLUSTER); gems(o, 13, 5, .62, CLUSTER);
  },
};
// The whole scene round an outpost's banner. Everything is about 27 across from the middle and stays below the cloth.
export function outpostScene(o, res) {
  const kind = SCENES[res] ? res : 'grain', [earth, grass] = LAND[kind];
  put(o, mound(earth, grass), [29, 3, 29], [0, 0, 0], [0, 0, 0], MOUND);
  const top = new THREE.Group(); top.position.y = 1.6; o.add(top);
  SCENES[kind](top);
  for (let i = 0; i < 9; i++) { const a = i * .698 + .3, r = 23.4 + (i % 3) * .7; if (i % 3 === 1) put(o, pebble(7 + (i % 4)), 2.6 + (i % 2), [Math.cos(a) * r, .8, Math.sin(a) * r]); else tuft(o, Math.cos(a) * r, Math.sin(a) * r, 1); }
  for (let i = 0; i < 5; i++) { const a = i * 1.257; put(o, pebble(8 + i), [3.6, 3.4, 3.6], [Math.cos(a) * 3.4, 3.4, Math.sin(a) * 3.4]); } // stones holding the pole up
}
// A smaller pile beside a landmark (a church, a pub), so you can see what it gives too.
export function outpostPile(o, res, x, z) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(.72); o.add(g);
  if (res === 'wood') { logs(g, 0, 0, 1); stump(g, 1, 13); }
  else if (res === 'stone') { put(g, boulder(1), [9, 10, 8], [-4, 3, -3]); blocks(g, 5, 7, .9); pick(g, -4, 7, .9); }
  else if (res === 'diamonds') { put(g, boulder(5, '#4f4860', '#8a8099', .55), [10, 6, 9], [0, 1, -3]); gems(g, 0, 1, .85, CLUSTER); }
  else { wheat(g, -4, -2, 22); put(g, sack(), [5.6, 9.6, 5.6], [6, 0, 7]); put(g, GEO.ball, [4, 2.1, 4], [6, 9.3, 7], [0, 0, 0], plain('#f0c24b')); }
}
// What turns above an outpost, to spot it from further off.
export function outpostToken(o, res) {
  if (res === 'wood') for (const [y, z] of [[-3, -3.2], [-3, 3.2], [2.6, 0]]) put(o, log(), [3.3, 15, 3.3], [0, y, z], [0, 0, Math.PI / 2]);
  else if (res === 'grain') { const g = new THREE.Group(); g.position.y = -9; o.add(g); wheat(g, 0, 0, 20); }
  else if (res === 'stone') { put(o, boulder(1), [8, 8, 7], [-1, 0, 0]); put(o, pebble(2), [4.4, 4.4, 4.4], [5.5, -3, 3]); }
  else if (res === 'diamonds') { const g = new THREE.Group(); g.position.y = -9; o.add(g); gems(g, 0, 0, .8, CLUSTER.slice(0, 3)); }
}

// ---- Wood: bark for trees, grain for beams and sticks, boards for floors and walls. Grey on white, tinted by each piece's own colour. ----
const tileOf = (w, h, draw) => {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); draw(g, w, h);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
};
// Wavy lines running up the picture, which joins up with itself on every side.
const streaks = (g, w, h, n, seed, x0, x1, look) => {
  for (let i = 0; i < n; i++) {
    const x = x0 + hash(i, seed, 1) * (x1 - x0), a = 1 + hash(i, seed, 2) * 3, p = hash(i, seed, 3) * 6.28, k = 1 + Math.floor(hash(i, seed, 4) * 2); look(i);
    for (const d of x0 === 0 && x1 === w ? [-w, 0, w] : [0]) { g.beginPath(); for (let y = -4; y <= h + 4; y += 8) g.lineTo(x + d + Math.sin((y / h) * 6.2832 * k + p) * a, y); g.stroke(); }
  }
};
const knot = (g, x, y, r) => { for (let i = 4; i > 0; i--) { g.strokeStyle = `rgba(70,45,25,${.16 + .1 * (4 - i)})`; g.lineWidth = 1.6; g.beginPath(); g.ellipse(x, y, r * i * .3, r * i * .55, 0, 0, 6.3); g.stroke(); } g.fillStyle = 'rgba(60,36,18,.55)'; g.beginPath(); g.ellipse(x, y, r * .25, r * .42, 0, 0, 6.3); g.fill(); };
const WOOD_PICS = {
  grain: () => tileOf(128, 256, (g, w, h) => {
    g.fillStyle = '#e6e0d8'; g.fillRect(0, 0, w, h);
    streaks(g, w, h, 46, 11, 0, w, (i) => { g.strokeStyle = i % 3 ? `rgba(84,54,30,${.14 + .22 * hash(i, 5, 5)})` : 'rgba(255,250,236,.55)'; g.lineWidth = 1 + 2.4 * hash(i, 6, 5); });
    knot(g, 40, 90, 13); knot(g, 96, 200, 9);
  }),
  boards: () => tileOf(256, 256, (g, w, h) => {
    const n = 4, b = w / n;
    for (let i = 0; i < n; i++) {
      const cut = [70, 190, 20, 140][i];
      for (const [y0, y1, q] of [[cut - h, cut, 0], [cut, cut + h, 1]]) {
        const v = 206 + Math.round(44 * hash(i, q, 9)); g.save(); g.beginPath(); g.rect(i * b, y0, b, y1 - y0); g.clip();
        if (q === 0) { g.fillStyle = `rgb(${v},${v - 5},${v - 12})`; g.fillRect(i * b, 0, b, h); streaks(g, w, h, 13, 20 + i, i * b + 3, i * b + b - 3, (j) => { g.strokeStyle = j % 3 ? `rgba(84,54,30,${.12 + .2 * hash(j, i, 5)})` : 'rgba(255,250,236,.45)'; g.lineWidth = 1 + 2 * hash(j, i, 6); }); }
        else { g.fillStyle = `rgb(${v},${v - 5},${v - 12})`; g.fillRect(i * b, 0, b, h); streaks(g, w, h, 13, 40 + i, i * b + 3, i * b + b - 3, (j) => { g.strokeStyle = j % 3 ? `rgba(84,54,30,${.12 + .2 * hash(j, i, 7)})` : 'rgba(255,250,236,.45)'; g.lineWidth = 1 + 2 * hash(j, i, 8); }); }
        g.restore();
      }
      g.fillStyle = 'rgba(48,28,14,.72)'; g.fillRect(i * b, 0, 4, h); g.fillRect(i * b, cut - 2, b, 4); g.fillStyle = 'rgba(255,248,230,.5)'; g.fillRect(i * b + 4, 0, 2.5, h);
      g.fillStyle = 'rgba(48,30,18,.7)'; for (const y of [cut - 11, cut + 12]) for (const x of [15, b - 11]) { g.beginPath(); g.arc(i * b + x, y, 2.6, 0, 6.3); g.fill(); }
    }
    knot(g, 100, 100, 11); knot(g, 226, 60, 9);
  }),
  bark: () => tileOf(256, 256, (g, w, h) => {
    g.fillStyle = '#aba091'; g.fillRect(0, 0, w, h);
    // long plates of bark with dark cracks between them, each lit down its left side
    for (let c = 0; c < 9; c++) for (let r = 0; r < 3; r++) {
      const W = w / 9, H = h / 3, x = c * W + 2 + 4 * hash(c, r, 3), y = r * H + (c % 2) * H * .5 + 14 * hash(c, r, 4), bw = W - 5 - 5 * hash(c, r, 5), bh = H - 6 - 8 * hash(c, r, 6), v = 205 + Math.round(45 * hash(c, r, 7)), s = 3 * (hash(c, r, 8) - .5);
      for (const dx of [-w, 0, w]) for (const dy of [-h, 0]) {
        g.save(); g.translate(x + dx, y + dy);
        const plate = () => { g.beginPath(); g.moveTo(bw * .45, 0); g.quadraticCurveTo(bw * 1.05, bh * .1, bw + s, bh * .5); g.quadraticCurveTo(bw, bh * .9, bw * .6, bh); g.quadraticCurveTo(-1, bh * .9, s, bh * .5); g.quadraticCurveTo(0, bh * .12, bw * .45, 0); };
        plate(); g.fillStyle = `rgb(${v},${v - 6},${v - 14})`; g.fill(); g.clip();
        g.strokeStyle = 'rgba(255,250,235,.7)'; g.lineWidth = 5; g.beginPath(); g.moveTo(3 + s, bh * .15); g.quadraticCurveTo(1 + s, bh * .5, 5, bh * .85); g.stroke();
        g.strokeStyle = 'rgba(70,46,28,.32)'; g.lineWidth = 2; for (let i = 0; i < 3; i++) { const q = bw * (.35 + .22 * i); g.beginPath(); g.moveTo(q, bh * (.12 + .1 * i)); g.quadraticCurveTo(q + 4, bh * .5, q - 1, bh * (.9 - .08 * i)); g.stroke(); }
        g.restore();
      }
    }
  }),
};
// Courses of cut stone, each block a slightly different shade with a lit top edge and a mossy joint here and there.
WOOD_PICS.stone = () => tileOf(256, 256, (g, w, h) => {
  g.fillStyle = '#94897a'; g.fillRect(0, 0, w, h); const rows = 6, H = h / rows;
  for (let r = 0; r < rows; r++) {
    const cuts = [0, .22 + .08 * hash(r, 1, 4), .52 + .08 * hash(r, 2, 4), .76 + .06 * hash(r, 3, 4), 1], off = (r % 2 ? .13 : 0) * w;
    for (let i = 0; i < 4; i++) {
      const x = cuts[i] * w + off, bw = (cuts[i + 1] - cuts[i]) * w, v = 214 + Math.round(36 * hash(r, i, 6)), warm = 6 + 10 * hash(r, i, 7), y = r * H;
      for (const dx of [-w, 0]) {
        g.save(); g.beginPath(); g.roundRect(x + dx + 2, y + 2, bw - 4, H - 4, 6); g.fillStyle = `rgb(${v},${v - warm * .5},${v - warm})`; g.fill(); g.clip();
        g.fillStyle = 'rgba(255,252,240,.6)'; g.fillRect(x + dx, y + 2, bw, 4); g.fillStyle = 'rgba(80,62,45,.24)'; g.fillRect(x + dx, y + H - 8, bw, 8);
        for (let k = 0; k < 9; k++) { g.fillStyle = k % 2 ? 'rgba(90,72,54,.16)' : 'rgba(255,255,255,.3)'; g.beginPath(); g.ellipse(x + dx + hash(r * 9 + i, k, 8) * bw, y + hash(r * 9 + i, k, 9) * H, 2 + 5 * hash(k, i, r), 1.6 + 2 * hash(k, r, i), 0, 0, 6.3); g.fill(); }
        g.restore();
      }
      if (hash(r, i, 12) < .3) { g.fillStyle = 'rgba(122,150,62,.55)'; for (let k = 0; k < 6; k++) { g.beginPath(); g.arc(((x + bw * .2 + k * 6) % w), y + 2 + 3 * hash(k, r, 13), 2 + 2 * hash(k, i, 14), 0, 6.3); g.fill(); } }
    }
  }
});
const WOOD_SIZE = { stone: [18, 18], grain: [9, 18], boards: [14, 26], bark: [22, 22] }; // how much of a model one picture covers, across and along
const wooden = once((kind) => new THREE.MeshLambertMaterial({ vertexColors: true, map: WOOD_PICS[kind](), userData: { join: true, skin: kind } }));
// A material is marked by the colour lists in models.js: 1 for cut wood, 2 for bark, 3 for stone. Broad pieces of cut wood get boards.
const span = (m, out) => { const g = m.geometry; if (!g.boundingBox) g.computeBoundingBox(); const e = m.matrixWorld.elements; g.boundingBox.getSize(out); return out.set(out.x * Math.hypot(e[0], e[1], e[2]), out.y * Math.hypot(e[4], e[5], e[6]), out.z * Math.hypot(e[8], e[9], e[10])); };
const SPAN = V();
const woodKind = (m) => { const w = m.material.userData.wood; if (!w || m.material.map || m.material.transparent) return null; if (w === 2) return 'bark'; if (w === 3) return /Box|Cylinder/.test(m.geometry.type) ? 'stone' : null; const s = span(m, SPAN).toArray().sort((a, b) => b - a); return s[1] > 5 ? 'boards' : 'grain'; };
// Where each corner of a piece falls on the picture, with the grain running along its longest side.
function woodUv(m, kind) {
  const g = m.geometry, P = g.attributes.position, Q = g.attributes.normal, uv = g.attributes.uv, [tu, tv] = WOOD_SIZE[kind], s = span(m, SPAN).toArray(), box = g.boundingBox.getSize(V()).toArray().map((x, i) => (x ? s[i] / x : 1));
  const e = m.matrixWorld.elements, ou = hash(e[12], e[13], e[14]), ov = hash(e[14], e[12], e[13]);
  if (g.userData.limb) { const { len, r } = g.userData.limb, n = Math.max(1, Math.round((6.283 * r) / tu)); return (j) => [uv.getY(j) * n + ou, (uv.getX(j) * len) / tv + ov]; }
  const round = /Cylinder|Cone/.test(g.type), L = kind === 'stone' ? 1 : s.indexOf(Math.max(...s)), a = V(); // stone is always laid in level rows
  const n = round ? Math.max(1, Math.round((3.1416 * Math.max(s[0], s[2])) / tu)) : 1;
  return (j) => {
    a.fromBufferAttribute(Q, j); const d = [Math.abs(a.x) / box[0], Math.abs(a.y) / box[1], Math.abs(a.z) / box[2]], N = d.indexOf(Math.max(...d)), p = [P.getX(j) * box[0], P.getY(j) * box[1], P.getZ(j) * box[2]];
    if (round && Math.abs(a.y) < .95) return [uv.getX(j) * n + ou, p[1] / tv + ov];
    const along = N === L ? (L + 1) % 3 : L, over = 3 - N - along; return [p[over] / tu + ou, p[along] / tv + ov];
  };
}

// ---- Joining up: hundreds of small pieces become one or two shapes, so the phone has far less to draw. ----
// Anything that moves (userData.move) stays separate, and is joined up within itself. Cloth, glass and glowing parts keep their own look.
const WHITE = C('#fff'), JOINED = new Map(); // key -> { n: models using it, geos }
const canPaint = (m) => m.isMeshLambertMaterial && !m.name && !m.map && !m.transparent && m.side === THREE.FrontSide && m.emissive.getHex() === 0;
const FOOT = new THREE.Box3();
const tallEnough = (m, M) => { FOOT.copy(m.geometry.boundingBox).applyMatrix4(M); return FOOT.max.y - FOOT.min.y > 5; }; // not flat things lying on the ground
function merge(list, root, colour, kind, foot = false) {
  const own = list[0].material, skin = kind || (!colour && own.map) ? [] : null, K0 = !kind && !colour && own.vertexColors; colour ||= K0 || !!kind;
  let n = 0; const inv = root.matrixWorld.clone().invert(), M = new THREE.Matrix4(), N = new THREE.Matrix3(), a = V(), b = V(), c = V();
  for (const m of list) n += m.geometry.index ? m.geometry.index.count : m.geometry.attributes.position.count;
  const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), col = colour ? new Float32Array(n * 3) : null; let at = 0;
  for (const m of list) {
    const g = m.geometry, ix = g.index, P = g.attributes.position, Q = g.attributes.normal, K = m.material.vertexColors ? g.attributes.color : null, k = ix ? ix.count : P.count, raw = kind && m.material.userData.wood, flat = !raw && m.material.flatShading, tint = m.material.color, from = at, at2 = raw ? woodUv(m, kind) : null, up = raw === 2, dim = foot && !K && P.count > 0 && span(m, SPAN) && tallEnough(m, M);
    M.multiplyMatrices(inv, m.matrixWorld); N.getNormalMatrix(M);
    for (let i = 0; i < k; i++, at++) {
      const j = ix ? ix.getX(i) : i;
      a.fromBufferAttribute(P, j).applyMatrix4(M).toArray(pos, at * 3);
      if (!flat) b.fromBufferAttribute(Q, j).applyMatrix3(N).normalize().toArray(nor, at * 3);
      if (at2) skin.push(...at2(j)); else if (skin) skin.push(g.attributes.uv.getX(j), g.attributes.uv.getY(j));
      if (col) { const T = K0 ? WHITE : tint; col[at * 3] = T.r * (K ? K.getX(j) : 1); col[at * 3 + 1] = T.g * (K ? K.getY(j) : 1); col[at * 3 + 2] = T.b * (K ? K.getZ(j) : 1);
        if (dim) { const f = 1 - .3 * (1 - step(0, 9, pos[at * 3 + 1])); for (let q = 0; q < 3; q++) col[at * 3 + q] *= f; } // a little darker where it meets the ground
        if (raw) { // the pictures darken what they cover, so start lighter; bark gathers moss on top and near the ground
          const x = pos[at * 3], y = pos[at * 3 + 1], z = pos[at * 3 + 2]; for (let q = 0; q < 3; q++) col[at * 3 + q] *= up ? 1.75 : 1.4;
          const ms = up ? .8 * step(.4, .62, noise(x * .16 + 4, y * .1, z * .16)) * Math.max(step(.3, .85, nor[at * 3 + 1]), .8 * step(15, 2, y)) : 0;
          if (ms) { c.set(MOSS.r * 1.5, MOSS.g * 1.5, MOSS.b * 1.5); for (let q = 0; q < 3; q++) col[at * 3 + q] += (c.getComponent(q) - col[at * 3 + q]) * ms; }
        }
      }
    }
    if (flat) for (let i = from; i < at; i += 3) { // one direction for each face keeps the crisp edges
      a.fromArray(pos, i * 3); b.fromArray(pos, i * 3 + 3).sub(a); c.fromArray(pos, i * 3 + 6).sub(a); b.cross(c).normalize();
      for (let q = 0; q < 3; q++) b.toArray(nor, (i + q) * 3);
    }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); if (col) g.setAttribute('color', new THREE.BufferAttribute(col, 3)); if (skin) g.setAttribute('uv', new THREE.Float32BufferAttribute(skin, 2));
  return g;
}
// Join pieces that share a material, keeping that material (for the spotlights round a model).
export function joinSame(root) {
  root.updateMatrixWorld(true); const by = new Map();
  root.traverse((m) => { if (m.isMesh && !m.isInstancedMesh) { if (!by.has(m.material)) by.set(m.material, []); by.get(m.material).push(m); } });
  const out = [...by].map(([m, list]) => new THREE.Mesh(merge(list, root, false), m)); root.clear(); root.add(...out);
}
// key: models with the same key are identical, so they share the joined shapes. Returns a function to call when the model goes.
export function joinUp(group, key, leave) {
  group.updateMatrixWorld(true);
  const known = JOINED.get(key), entry = known || { n: 0, geos: [] }; let at = 0;
  const work = (root) => {
    const by = new Map(), next = [];
    const walk = (o) => { for (const k of o.children) { if (k.userData.move) { next.push(k); continue; } if (k.isMesh && !k.isInstancedMesh && !leave(k)) { const w = woodKind(k), m = w ? wooden(w) : canPaint(k.material) ? PAINTED : k.material; if (!by.has(m)) by.set(m, []); by.get(m).push(k); } walk(k); } };
    walk(root);
    for (const [m, list] of by) {
      if (list.length < 2 && m !== PAINTED && !m.userData.skin) continue;
      const geo = known ? known.geos[at++] : merge(list, root, m === PAINTED, m.userData.skin, root === group); if (!known) entry.geos.push(geo);
      for (const k of list) k.removeFromParent();
      root.add(new THREE.Mesh(geo, m));
    }
    for (const k of next) work(k);
  };
  work(group);
  entry.n++; JOINED.set(key, entry);
  return () => { if (--entry.n < 1 && JOINED.get(key) === entry) { JOINED.delete(key); for (const g of entry.geos) g.dispose(); } };
}
