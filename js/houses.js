// Map buildings drawn in the game's own style: plaster or brick walls with windows, and sloping roofs.
// Input: outlines in local metres ([x, z] points, outer ring only) with a wall height and a seed.
import * as THREE from '../vendor/three.module.min.js';

// Cream and plaster walls, the odd brick one; mostly terracotta roofs with a few slate ones.
const WALLS = ['#f3e8d2', '#eee0c4', '#e7d6b5', '#f6eee0', '#c96f4a', '#e2cfa8', '#efe4cc'].map((c) => new THREE.Color(c));
const ROOFS = ['#a4472e', '#9b5333', '#8e3f2a', '#b0583a', '#714638', '#a4472e', '#6d7378', '#9b5333'].map((c) => new THREE.Color(c));
const FLAT = ['#cbbd9f', '#b9ae98', '#a9a294', '#c2b190'].map((c) => new THREE.Color(c));
const BRICK = new THREE.Color('#8a4a35'), CAP = new THREE.Color('#5b3426');

// A repeating window pattern, one window per 3.2 m by 3 m of wall. Wall colour tints it.
let wallTex = null;
function windowTexture() {
  if (wallTex) return wallTex;
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const g = c.getContext('2d');
  g.fillStyle = '#ffffff'; g.fillRect(0, 0, 64, 64);
  g.fillStyle = 'rgba(0,0,0,0.06)'; g.fillRect(0, 58, 64, 6);
  g.fillStyle = '#fffaf0'; g.fillRect(17, 14, 30, 34);
  g.fillStyle = '#5d7f9e'; g.fillRect(20, 17, 24, 28);
  g.fillStyle = '#8fb4d2'; g.fillRect(20, 17, 11, 13);
  g.fillStyle = '#fffaf0'; g.fillRect(31, 17, 2, 28); g.fillRect(20, 30, 24, 2);
  wallTex = new THREE.CanvasTexture(c);
  wallTex.wrapS = wallTex.wrapT = THREE.RepeatWrapping;
  wallTex.colorSpace = THREE.SRGBColorSpace;
  wallTex.anisotropy = 4;
  return wallTex;
}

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
    if (Math.hypot(q[i][0] - r[i][0], q[i][1] - r[i][1]) > d * 3) return null;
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

export function buildHouses(list) {
  const wp = [], wu = [], wc = [], rp = [], rc = [];
  const tri = (P, C, a, b, c, col) => { P.push(...a, ...b, ...c); for (let k = 0; k < 3; k++) C.push(col.r, col.g, col.b); };
  for (const b of list) {
    const r = clean(b.ring);
    if (r.length < 3) continue;
    const A = area(r); if (Math.abs(A) < 4) continue;
    const sign = A > 0 ? 1 : -1, H = b.h;
    const wall = WALLS[b.seed % WALLS.length], roof = ROOFS[(b.seed >> 3) % ROOFS.length];
    // walls, with window coordinates in metres
    let run = 0;
    for (let i = 0; i < r.length; i++) {
      const [x1, z1] = r[i], [x2, z2] = r[(i + 1) % r.length], L = Math.hypot(x2 - x1, z2 - z1);
      const u1 = run / 3.2, u2 = (run + L) / 3.2, v = H / 3; run += L;
      wp.push(x1, 0, z1, x2, 0, z2, x2, H, z2, x1, 0, z1, x2, H, z2, x1, H, z1);
      wu.push(u1, 0, u2, 0, u2, v, u1, 0, u2, v, u1, v);
      for (let k = 0; k < 6; k++) wc.push(wall.r, wall.g, wall.b);
    }
    // roof
    const { d, q } = roofShape(r, sign);
    const rise = Math.min(d * 0.75, 4.5), top = H + rise;
    if (q) {
      for (let i = 0; i < r.length; i++) {
        const j = (i + 1) % r.length;
        const p1 = [r[i][0], H, r[i][1]], p2 = [r[j][0], H, r[j][1]], q1 = [q[i][0], top, q[i][1]], q2 = [q[j][0], top, q[j][1]];
        tri(rp, rc, p1, p2, q2, roof); tri(rp, rc, p1, q2, q1, roof);
      }
    }
    // a chimney on most pitched roofs
    if (q && rise > 1 && (b.seed % 5) !== 0) {
      const cx = q.reduce((t, p) => t + p[0], 0) / q.length, cz = q.reduce((t, p) => t + p[1], 0) / q.length;
      const px = cx + (q[0][0] - cx) * 0.55, pz = cz + (q[0][1] - cz) * 0.55, w = 0.45, y0 = H + rise * 0.3, y1 = top + 1.1;
      const c = [[px - w, pz - w], [px + w, pz - w], [px + w, pz + w], [px - w, pz + w]];
      for (let i = 0; i < 4; i++) {
        const [x1, z1] = c[i], [x2, z2] = c[(i + 1) % 4];
        tri(rp, rc, [x1, y0, z1], [x2, y0, z2], [x2, y1, z2], BRICK); tri(rp, rc, [x1, y0, z1], [x2, y1, z2], [x1, y1, z1], BRICK);
      }
      tri(rp, rc, [c[0][0], y1, c[0][1]], [c[1][0], y1, c[1][1]], [c[2][0], y1, c[2][1]], CAP); tri(rp, rc, [c[0][0], y1, c[0][1]], [c[2][0], y1, c[2][1]], [c[3][0], y1, c[3][1]], CAP);
    }
    const flat = q || r, fy = q ? top : H;
    if (Math.abs(area(flat)) > 0.5) {
      const shade = q ? roof : FLAT[b.seed % FLAT.length]; // big flat roofs are pale stone or lead, not tiles
      for (const [a, bb, c] of THREE.ShapeUtils.triangulateShape(flat.map(([x, z]) => new THREE.Vector2(x, z)), [])) {
        tri(rp, rc, [flat[a][0], fy, flat[a][1]], [flat[bb][0], fy, flat[bb][1]], [flat[c][0], fy, flat[c][1]], shade);
      }
    }
  }
  const mesh = (pos, col, uv, material) => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    if (uv) g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    g.computeVertexNormals();
    const m = new THREE.Mesh(g, material); m.frustumCulled = false;
    return m;
  };
  return [
    mesh(wp, wc, wu, new THREE.MeshLambertMaterial({ vertexColors: true, map: windowTexture(), side: THREE.DoubleSide })),
    mesh(rp, rc, null, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true, side: THREE.DoubleSide })),
  ];
}
