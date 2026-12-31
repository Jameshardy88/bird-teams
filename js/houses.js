// Map buildings drawn in the game's own style: plaster or brick walls with windows, and sloping roofs.
// Input: outlines in local metres ([x, z] points, outer ring only) with a wall height and a seed.
import * as THREE from '../vendor/three.module.min.js';
import { hazy } from './haze.js?v=331';
import { tileMap } from './scenery.js?v=331';

// Cream and plaster walls, the odd brick one; mostly soft terracotta roofs with a few slate and mossy ones.
const WALLS = ['#fdf0da', '#f7e3c4', '#fbeed9', '#f3dcb8', '#e0a884', '#f4e2d0', '#ece4d2'].map((c) => new THREE.Color(c));
const ROOFS = ['#dc866a', '#cf9a6a', '#c97a5e', '#e09c74', '#94a7b5', '#d48064', '#abae86', '#c08a68'].map((c) => new THREE.Color(c));
const FLAT = ['#e6dbc5', '#dad4c8', '#d0d8de', '#e8d8bc'].map((c) => new THREE.Color(c));
const BRICK = new THREE.Color('#8a4a35'), CAP = new THREE.Color('#5b3426');

// Wall textures, drawn once. Each comes with a matching glow map so windows light up at night.
// ground: 6.4 m by 3 m with a door and a shuttered window. upper: 3.2 m by 3 m, one shuttered window.
// timber: 3.2 m by 3 m of half-timbering with a small window. Wall colour tints the white parts.
const TEX = {};
function makeTex(kind) {
  if (TEX[kind]) return TEX[kind];
  const W = kind === 'ground' ? 128 : 64, Hh = 64;
  const c = document.createElement('canvas'); c.width = W * 2; c.height = Hh * 2; // drawn at twice the size, to be crisp up close
  const e = document.createElement('canvas'); e.width = W; e.height = Hh;
  const g = c.getContext('2d'), ge = e.getContext('2d'); g.scale(2, 2);
  g.fillStyle = '#ffffff'; g.fillRect(0, 0, W, Hh);
  ge.fillStyle = '#000000'; ge.fillRect(0, 0, W, Hh);
  const window_ = (x, y, w, h, shutters = true) => {
    if (shutters) { g.fillStyle = '#7fa58a'; g.fillRect(x - 7, y, 6, h); g.fillRect(x + w + 1, y, 6, h); g.fillStyle = '#668c72'; for (let k = 3; k < h; k += 4) { g.fillRect(x - 7, y + k, 6, 1); g.fillRect(x + w + 1, y + k, 6, 1); } }
    g.fillStyle = '#f7f1e4'; g.fillRect(x - 2, y - 2, w + 4, h + 4);
    g.fillStyle = '#4f6b80'; g.fillRect(x, y, w, h);
    g.fillStyle = '#86a7bd'; g.fillRect(x, y, w / 2 - 1, h / 2 - 1);
    g.fillStyle = '#f7f1e4'; g.fillRect(x + w / 2 - 1, y, 2, h); g.fillRect(x, y + h / 2 - 1, w, 2);
    g.fillStyle = '#d8cbb0'; g.fillRect(x - 3, y + h + 2, w + 6, 3); // sill
    ge.fillStyle = '#ffd890'; ge.fillRect(x, y, w, h);
  };
  // uneven plaster
  for (let i = 0; i < W * 1.5; i++) { g.fillStyle = i % 2 ? 'rgba(120,85,45,.07)' : 'rgba(255,255,255,.5)'; g.fillRect((i * 37.7) % W, (i * 23.3) % Hh, 3 + (i % 5), 1 + (i % 2)); }
  if (kind === 'ground') {
    // a stone foot to the wall
    g.fillStyle = '#a89a84'; g.fillRect(0, 55, W, 9);
    for (let y = 0; y < 2; y++) for (let x = -1; x < W / 8; x++) { g.fillStyle = ['#cfc2aa', '#bfb197', '#d8ccb6'][(x + y * 2 + 3) % 3]; g.fillRect(x * 8 + y * 4 + .4, 55.4 + y * 4.4, 7.2, 3.7); }
    // door with a frame, a step and a little lamp
    g.fillStyle = '#efe6d2'; g.fillRect(18, 18, 26, 40);
    g.fillStyle = '#7a4a2c'; g.fillRect(21, 21, 20, 37);
    g.fillStyle = '#5e3820'; g.fillRect(23, 24, 7, 14); g.fillRect(32, 24, 7, 14); g.fillRect(23, 41, 7, 14); g.fillRect(32, 41, 7, 14);
    g.fillStyle = '#e0a93a'; g.fillRect(36, 40, 2, 3);
    g.fillStyle = '#b9ad98'; g.fillRect(16, 58, 30, 6);
    g.fillStyle = '#3b3b3b'; g.fillRect(48, 22, 3, 5); ge.fillStyle = '#ffcf7a'; ge.fillRect(48, 22, 3, 5);
    window_(80, 20, 24, 26);
  } else if (kind === 'upper') {
    window_(20, 16, 24, 28);
    g.fillStyle = 'rgba(80,60,40,0.10)'; g.fillRect(0, 62, 64, 2);
  } else {
    // half-timbering: dark oak beams on cream
    g.fillStyle = '#5b3a24';
    g.fillRect(0, 0, 64, 4); g.fillRect(0, 60, 64, 4); g.fillRect(0, 0, 4, 64); g.fillRect(30, 0, 4, 64);
    g.save(); g.lineWidth = 4; g.strokeStyle = '#5b3a24';
    g.beginPath(); g.moveTo(2, 62); g.lineTo(30, 4); g.stroke();
    g.restore();
    g.fillStyle = '#5b3a24'; g.fillRect(34, 30, 30, 4);
    g.fillStyle = '#f7f1e4'; g.fillRect(40, 10, 18, 16);
    g.fillStyle = '#4f6b80'; g.fillRect(42, 12, 14, 12); g.fillStyle = '#86a7bd'; g.fillRect(42, 12, 6, 5);
    ge.fillStyle = '#ffd890'; ge.fillRect(42, 12, 14, 12);
    g.fillStyle = '#4f6b80'; g.fillRect(42, 38, 14, 14); g.fillStyle = '#86a7bd'; g.fillRect(42, 38, 6, 6);
    ge.fillRect(42, 38, 14, 14);
  }
  const t = new THREE.CanvasTexture(c), te = new THREE.CanvasTexture(e);
  for (const x of [t, te]) { x.wrapS = x.wrapT = THREE.RepeatWrapping; x.anisotropy = 4; }
  t.colorSpace = THREE.SRGBColorSpace; te.colorSpace = THREE.SRGBColorSpace;
  return (TEX[kind] = { t, te, w: kind === 'ground' ? 6.4 : 3.2 });
}
// Shared materials, so windows can be lit at night for every house at once.
// Each has a second version that lets you see yourself through it, used only for the houses right by you.
const MATS = {};
let nightGlow = 0; // kept, so houses that arrive after dark have their lights on straight away
function wallMat(kind, see = false) {
  const key = kind + (see ? '-see' : '');
  if (MATS[key]) return MATS[key];
  const x = makeTex(kind);
  return (MATS[key] = hazy(new THREE.MeshLambertMaterial({ vertexColors: true, map: x.t, emissiveMap: x.te, emissive: '#ffffff', emissiveIntensity: nightGlow, side: THREE.DoubleSide }), { merged: true, see }));
}
const SHADE_MAT = hazy(new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide }), { merged: true });
const [ROOF_MAT, ROOF_SEE] = [false, true].map((see) => hazy(new THREE.MeshLambertMaterial({ vertexColors: true, map: tileMap(), flatShading: true, side: THREE.DoubleSide }), { merged: true, see }));
// 0 in daylight, 1 at night: windows glow warm yellow.
export function setHouseNight(k) { nightGlow = Math.max(0, k - 0.25) * 1.1; for (const m of Object.values(MATS)) m.emissiveIntensity = nightGlow; }

function area(r) { let a = 0; for (let i = 0; i < r.length; i++) { const [x1, z1] = r[i], [x2, z2] = r[(i + 1) % r.length]; a += x1 * z2 - x2 * z1; } return a / 2; }

// Drop the repeated closing point, tiny edges and straight-through corners.
function clean(ring) {
  let r = ring.slice();
  if (r.length > 1 && r[0][0] === r[r.length - 1][0] && r[0][1] === r[r.length - 1][1]) r.pop();
  const out = [];
  for (const p of r) { const q = out[out.length - 1]; if (!q || Math.hypot(p[0] - q[0], p[1] - q[1]) > 0.3) out.push(p); }
  if (out.length > 2 && Math.hypot(out[0][0] - out[out.length - 1][0], out[0][1] - out[out.length - 1][1]) < 0.3) out.pop();
  for (let changed = true; changed && out.length > 3;) {
    changed = false;
    for (let i = 0; i < out.length; i++) {
      const a = out[(i + out.length - 1) % out.length], b = out[i], c = out[(i + 1) % out.length];
      const cross = (b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]);
      const len = Math.hypot(b[0] - a[0], b[1] - a[1]) * Math.hypot(c[0] - b[0], c[1] - b[1]);
      if (len === 0 || Math.abs(cross) / len < 0.05) { out.splice(i, 1); changed = true; break; }
    }
  }
  return out;
}

// Move every edge inward by d. Returns null if the shape folds over itself.
function inset(r, d, sign) {
  const n = r.length, lines = [];
  for (let i = 0; i < n; i++) {
    const [x1, z1] = r[i], [x2, z2] = r[(i + 1) % n], L = Math.hypot(x2 - x1, z2 - z1);
    const nx = (-(z2 - z1) / L) * sign, nz = ((x2 - x1) / L) * sign;
    lines.push({ x: x1 + nx * d, z: z1 + nz * d, dx: (x2 - x1) / L, dz: (z2 - z1) / L, nx, nz });
  }
  const q = [];
  for (let i = 0; i < n; i++) {
    const A = lines[(i + n - 1) % n], B = lines[i];
    const den = A.dx * B.dz - A.dz * B.dx;
    if (Math.abs(den) < 1e-6) { q.push([r[i][0] + B.nx * d, r[i][1] + B.nz * d]); continue; }
    const t = ((B.x - A.x) * B.dz - (B.z - A.z) * B.dx) / den;
    q.push([A.x + A.dx * t, A.z + A.dz * t]);
  }
  for (let i = 0; i < n; i++) {
    if (Math.hypot(q[i][0] - r[i][0], q[i][1] - r[i][1]) > Math.abs(d) * 3) return null;
    const j = (i + 1) % n;
    const dot = (q[j][0] - q[i][0]) * (r[j][0] - r[i][0]) + (q[j][1] - q[i][1]) * (r[j][1] - r[i][1]);
    if (dot < -1e-3) return null;
  }
  if (area(q) * sign < -1e-3) return null;
  return q;
}

// How far in the roof slopes before it flattens: a ridge for simple boxes, a hip for other shapes.
function roofShape(r, sign) {
  if (r.length === 4) {
    const e = [0, 1, 2, 3].map((i) => Math.hypot(r[(i + 1) % 4][0] - r[i][0], r[(i + 1) % 4][1] - r[i][1]));
    const w = Math.min(e[0], e[1]);
    if (w < 22) { const q = inset(r, w / 2 - 0.02, sign); if (q) return { d: w / 2 - 0.02, q }; }
  }
  for (const d of [4.5, 3, 2, 1.2]) { const q = inset(r, d, sign); if (q) return { d, q }; }
  return { d: 0, q: null };
}

// Things on big flat roofs: skylights, vents, water tanks and stair huts, lined up with the building and clear of the edges.
const GLASS = new THREE.Color('#9fcbe0'), FRAME = new THREE.Color('#f3ead8'), LEAD = new THREE.Color('#a9b0b4'), HUT = new THREE.Color('#e3cfae'), TANK = new THREE.Color('#b98a5a');
const LEADS = ['#cfc8b8', '#bcc3c6', '#d8cbb0', '#c5bdb0'].map((c) => new THREE.Color(c)); // the flat tops of big old buildings
function roofBits(flat, y, seed, block) {
  let long = 0, ang = 0; for (let i = 0; i < flat.length; i++) { const [x1, z1] = flat[i], [x2, z2] = flat[(i + 1) % flat.length], L = Math.hypot(x2 - x1, z2 - z1); if (L > long) { long = L; ang = Math.atan2(z2 - z1, x2 - x1); } }
  const c = Math.cos(ang), s = Math.sin(ang), turned = flat.map(([x, z]) => [x * c + z * s, z * c - x * s]);
  const xs = turned.map((p) => p[0]), zs = turned.map((p) => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), z0 = Math.min(...zs), z1 = Math.max(...zs);
  const roomAt = (x, z) => { // how far this spot is from the edge, or -1 if it's off the roof
    let inside = false, near = 1e9;
    for (let i = 0, j = turned.length - 1; i < turned.length; j = i++) {
      const [ax, az] = turned[j], [bx, bz] = turned[i], dx = bx - ax, dz = bz - az, L = dx * dx + dz * dz, t = L ? Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / L)) : 0;
      near = Math.min(near, Math.hypot(ax + t * dx - x, az + t * dz - z)); if ((az > z) !== (bz > z) && x < ((bx - ax) * (z - az)) / (bz - az) + ax) inside = !inside;
    }
    return inside ? near : -1;
  };
  const gap = Math.max(8, Math.sqrt(((x1 - x0) * (z1 - z0)) / 14)); let n = 0, hut = false;
  for (let x = x0 + gap / 2; x < x1; x += gap) for (let z = z0 + gap / 2; z < z1 && n < 14; z += gap) {
    const h = ((Math.imul(seed + 1, 2654435761) ^ Math.imul(Math.round((x - x0) * 7) + 31 * Math.round((z - z0) * 7), 1597334677)) >>> 8) % 100, room = roomAt(x, z); if (room < 2.2 || h > 82) continue;
    const at = (w, d, up, col, top, foot = 0) => block([[-w, -d], [w, -d], [w, d], [-w, d]].map(([a, b]) => [(x + a) * c - (z + b) * s, (x + a) * s + (z + b) * c]), y + foot, y + foot + up, col, top);
    if (!hut && room > 4 && h > 50) { hut = true; at(2, 1.6, 2.4, HUT, LEAD); } else if (h < 42) at(1.9, 1.1, 0.5, FRAME, GLASS); else if (h < 66) at(0.8, 0.8, 1.1, LEAD, FRAME); else if (room > 3) at(1.2, 1.2, 1.9, TANK, CAP);
    n++;
  }
}
const PLAIN = [0.3125, 0.625]; // a spot in the middle of one tile, for parts of a roof that aren't tiled
export function buildHouses(list) {
  const W = { ground: { p: [], u: [], c: [], m: [] }, upper: { p: [], u: [], c: [], m: [] }, timber: { p: [], u: [], c: [], m: [] } };
  const sp = [], sc = [], sm = []; // the soft shade on the ground round each house
  const rp = [], ru = [], rc = [], rm = []; // rm, and m in each wall: the middle of the house each corner belongs to (for the distance haze)
  const tri = (P, C, a, b, c, col) => { P.push(...a, ...b, ...c); for (let k = 0; k < 3; k++) C.push(col.r, col.g, col.b); };
  // one band of wall, from height y0 to y1, using a texture
  const band = (r, y0, y1, kind, col) => {
    const B = W[kind], tw = makeTex(kind).w; let run = 0;
    for (let i = 0; i < r.length; i++) {
      const [x1, z1] = r[i], [x2, z2] = r[(i + 1) % r.length], L = Math.hypot(x2 - x1, z2 - z1);
      const u1 = run / tw, u2 = (run + L) / tw, v0 = 0, v1 = (y1 - y0) / 3; run += L;
      B.p.push(x1, y0, z1, x2, y0, z2, x2, y1, z2, x1, y0, z1, x2, y1, z2, x1, y1, z1);
      B.u.push(u1, v0, u2, v0, u2, v1, u1, v0, u2, v1, u1, v1);
      for (let k = 0; k < 6; k++) { const f = y0 === 0 && (k < 2 || k === 3) ? 0.68 : 1; B.c.push(col.r * f, col.g * f, col.b * f * (f < 1 ? 1.06 : 1)); } // darker at the foot
    }
  };
  for (const b of list) {
    const r = clean(b.ring);
    if (r.length < 3) continue;
    const A = area(r); if (Math.abs(A) < 4) continue;
    if (A > 0) r.reverse(); // every outline goes the same way round, so walls and roofs all face outwards (shadows need this)
    const sign = -1, H = b.h;
    const wall = WALLS[b.seed % WALLS.length], roof = ROOFS[(b.seed >> 3) % ROOFS.length];
    const big = Math.abs(A) > 600;
    // a front door and ground-floor windows below, shuttered windows or half-timbering above
    if (H <= 4.6) band(r, 0, H, big ? 'upper' : 'ground', wall);
    else { band(r, 0, 3, big ? 'upper' : 'ground', wall); band(r, 3, H, !big && b.seed % 5 < 2 ? 'timber' : 'upper', !big && b.seed % 5 < 2 ? WALLS[0] : wall); }
    // roof
    const { d, q } = roofShape(r, sign);
    // steeper or shallower roofs from house to house, with eaves that overhang the walls
    const pitch = 0.65 + 0.35 * (((b.seed >> 6) % 8) / 7);
    const rise = Math.min(d * pitch, 5.5), top = H + rise;
    const eave = q ? inset(r, -0.55, sign) || r : r, ey = q ? H - 0.3 : H;
    if (q) {
      const dark = roof.clone().multiplyScalar(0.72);
      for (let i = 0; i < r.length; i++) {
        const j = (i + 1) % r.length;
        const p1 = [eave[i][0], ey, eave[i][1]], p2 = [eave[j][0], ey, eave[j][1]], q1 = [q[i][0], top, q[i][1]], q2 = [q[j][0], top, q[j][1]];
        tri(rp, rc, p1, p2, q2, roof); tri(rp, rc, p1, q2, q1, roof);
        // tiles run along the eaves and up the slope (one picture covers 4 m)
        const ex = p2[0] - p1[0], ez = p2[2] - p1[2], el = Math.hypot(ex, ez) || 1, uv = (p) => { const dx = p[0] - p1[0], dz = p[2] - p1[2], a = (dx * ex + dz * ez) / el; return [a / 4, Math.hypot(dx - (a * ex) / el, dz - (a * ez) / el, p[1] - p1[1]) / 4]; };
        while (ru.length / 2 < rp.length / 3 - 6) ru.push(...PLAIN);
        ru.push(...uv(p1), ...uv(p2), ...uv(q2), ...uv(p1), ...uv(q2), ...uv(q1));
        // a thin darker edge under the eaves
        const w1 = [r[i][0], H, r[i][1]], w2 = [r[j][0], H, r[j][1]];
        tri(rp, rc, w1, w2, p2, dark); tri(rp, rc, w1, p2, p1, dark);
      }
    }
    // a chimney on most pitched roofs
    if (q && rise > 1 && (b.seed % 5) !== 0) {
      const cx = q.reduce((t, p) => t + p[0], 0) / q.length, cz = q.reduce((t, p) => t + p[1], 0) / q.length;
      const px = cx + (q[0][0] - cx) * 0.55, pz = cz + (q[0][1] - cz) * 0.55, w = 0.45, y0 = H + rise * 0.3, y1 = top + 1.1;
      const c = [[px - w, pz + w], [px + w, pz + w], [px + w, pz - w], [px - w, pz - w]];
      for (let i = 0; i < 4; i++) {
        const [x1, z1] = c[i], [x2, z2] = c[(i + 1) % 4];
        tri(rp, rc, [x1, y0, z1], [x2, y0, z2], [x2, y1, z2], BRICK); tri(rp, rc, [x1, y0, z1], [x2, y1, z2], [x1, y1, z1], BRICK);
      }
      tri(rp, rc, [c[0][0], y1, c[0][1]], [c[1][0], y1, c[1][1]], [c[2][0], y1, c[2][1]], CAP); tri(rp, rc, [c[0][0], y1, c[0][1]], [c[2][0], y1, c[2][1]], [c[3][0], y1, c[3][1]], CAP);
    }
    const flat = q || r, fy = q ? top : H;
    if (Math.abs(area(flat)) > 0.5) {
      const wide = Math.abs(area(flat)) > 150;
      const shade = !q ? FLAT[b.seed % FLAT.length] : wide ? LEADS[(b.seed >> 5) % LEADS.length] : roof.clone().multiplyScalar(0.92); // big flat roofs are pale stone or lead, not tiles
      if (wide) roofBits(flat, fy, b.seed, (p, y0, y1, side, top) => {
        for (let i = 0; i < 4; i++) { const [ax, az] = p[i], [bx, bz] = p[(i + 1) % 4]; tri(rp, rc, [ax, y0, az], [bx, y1, bz], [bx, y0, bz], side); tri(rp, rc, [ax, y0, az], [ax, y1, az], [bx, y1, bz], side); }
        const t = p.map(([a, c]) => [a, y1, c]); tri(rp, rc, t[0], t[2], t[1], top); tri(rp, rc, t[0], t[3], t[2], top);
      });
      for (const [a, bb, c] of THREE.ShapeUtils.triangulateShape(flat.map(([x, z]) => new THREE.Vector2(x, z)), [])) {
        const up = area([flat[a], flat[bb], flat[c]]) < 0, [m2, m3] = up ? [bb, c] : [c, bb];
        tri(rp, rc, [flat[a][0], fy, flat[a][1]], [flat[m2][0], fy, flat[m2][1]], [flat[m3][0], fy, flat[m3][1]], shade);
      }
    }
    const out = inset(r, -2.4, sign);
    if (out) for (let i = 0; i < r.length; i++) {
      const j = (i + 1) % r.length, a = [r[i][0], 0.1, r[i][1]], b2 = [r[j][0], 0.1, r[j][1]], c = [out[j][0], 0.1, out[j][1]], e = [out[i][0], 0.1, out[i][1]];
      for (const [p, k] of [[a, 1], [b2, 1], [c, 0], [a, 1], [c, 0], [e, 0]]) { sp.push(...p); sc.push(0.045, 0.025, 0.05, 0.5 * k); }
    }
    const mx = r.reduce((t, p) => t + p[0], 0) / r.length, mz = r.reduce((t, p) => t + p[1], 0) / r.length;
    for (const [p, m] of [[rp, rm], [sp, sm], ...Object.values(W).map((w) => [w.p, w.m])]) while (m.length / 2 < p.length / 3) m.push(mx, mz);
  }
  const mesh = (pos, col, uv, mid, material) => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, material === SHADE_MAT ? 4 : 3));
    g.setAttribute('mid', new THREE.Float32BufferAttribute(mid, 2));
    if (uv) g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    g.computeVertexNormals();
    const m = new THREE.Mesh(g, material); m.castShadow = true; m.receiveShadow = true;
    return m;
  };
  if (!rp.length) return [];
  // userData.mats: the everyday material, and the one you can see yourself through
  const out = ['ground', 'upper', 'timber'].filter((k) => W[k].p.length).map((k) => { const m = mesh(W[k].p, W[k].c, W[k].u, W[k].m, wallMat(k)); m.userData.mats = [m.material, wallMat(k, true)]; return m; });
  while (ru.length / 2 < rp.length / 3) ru.push(...PLAIN);
  const roofs = mesh(rp, rc, ru, rm, ROOF_MAT); roofs.userData.roof = true; roofs.userData.mats = [ROOF_MAT, ROOF_SEE];
  if (!sp.length) return [...out, roofs];
  const shade = mesh(sp, sc, null, sm, SHADE_MAT); shade.castShadow = shade.receiveShadow = false; shade.renderOrder = -1;
  return [...out, roofs, shade];
}
