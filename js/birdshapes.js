// The team birds (and pigeons) on the map: a smooth feathered body and two wings, painted to match the birds on your pages.
// Everything faces +z. Each shape is made once and shared, so a flock costs very little: 3 pieces for a flying bird, 1 for a perched one.
import * as THREE from '../vendor/three.module.min.js';
import { smooth, paint, noise, step } from './scenery.js?v=296';

const C = (c) => new THREE.Color(c), lerp = (a, b, k) => a + (b - a) * k;
const PLAIN = [0.5, 0.42]; // a clean spot in the feather picture, for beaks, eyes and legs

// Rows of overlapping feathers: white with soft shading, so it takes on whatever colour is painted underneath.
function featherMap() {
  const N = 128, c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, N, N);
  const w = N / 2, h = N / 2;
  for (let r = 3; r >= -1; r--) for (let q = -1; q <= 2; q++) {
    const x = (q + (r & 1) * 0.5) * w, y = r * h;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + w, y); g.quadraticCurveTo(x + w, y + h * 0.8, x + w / 2, y + h * 1.22); g.quadraticCurveTo(x, y + h * 0.8, x, y); g.closePath();
    const s = g.createLinearGradient(0, y, 0, y + h * 1.2); s.addColorStop(0, '#dad5d0'); s.addColorStop(0.4, '#ffffff'); s.addColorStop(1, '#ffffff'); g.fillStyle = s; g.fill();
    g.strokeStyle = 'rgba(90,60,45,.27)'; g.lineWidth = 4; g.stroke();
  }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
let feathers = null;
const material = () => { if (!feathers) { feathers = new THREE.MeshLambertMaterial({ vertexColors: true, map: featherMap(), side: THREE.DoubleSide }); feathers.color.setScalar(1.4); feathers.userData.join = true; } return feathers; };

// A tube through rings [z, y, half width, half height], rounded between them. how(position, normal, colour) paints it.
function loft(rings, how, { sides = 12, steps = 3, x = 0, tiles = 0, scale = 6 } = {}) {
  const n = (rings.length - 1) * steps, at = (k) => {
    const i = Math.min(rings.length - 2, Math.floor(k)), f = k - i, p = [rings[Math.max(0, i - 1)], rings[i], rings[i + 1], rings[Math.min(rings.length - 1, i + 2)]];
    return [0, 1, 2, 3].map((q) => { const [a, b, c, d] = p.map((r) => r[q]), v = b + 0.5 * f * (c - a + f * (2 * a - 5 * b + 4 * c - d + f * (3 * (b - c) + d - a))); return q > 1 ? Math.max(0.02, v) : v; });
  };
  const pos = [], uv = [], ix = []; let len = 0, last = null;
  for (let i = 0; i <= n; i++) {
    const k = i / steps, [z, y, w, h] = at(k), a = at(Math.max(0, k - 0.05)), b = at(Math.min(rings.length - 1, k + 0.05)), dz = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dz, dy) || 1;
    if (last) len += Math.hypot(z - last[0], y - last[1]); last = [z, y];
    for (let j = 0; j <= sides; j++) {
      const t = (j / sides) * Math.PI * 2, c = Math.cos(t) * w, s = Math.sin(t) * h;
      pos.push(x + c, y + (s * dz) / l, z - (s * dy) / l); uv.push(...(tiles ? [(j / sides) * tiles, len / scale] : PLAIN));
      if (i < n && j < sides) { const o = i * (sides + 1) + j, u = o + sides + 1; ix.push(o, o + 1, u, o + 1, u + 1, u); }
    }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix);
  return paint(smooth(g), how);
}
function ball(r, [x, y, z], color, [dx, dy] = [10, 7]) {
  const [a, b, c] = Array.isArray(r) ? r : [r, r, r], g = new THREE.SphereGeometry(1, dx, dy).scale(a, b, c).translate(x, y, z), u = g.attributes.uv, k = C(color);
  for (let i = 0; i < u.count; i++) u.setXY(i, ...PLAIN);
  g.computeVertexNormals(); return paint(smooth(g), (p, n, o) => o.copy(k));
}
// An owl's ear tuft: broad where it's rooted in the head, up to a point that leans outwards.
function tuft(x, y, z, h, r, lean, color) {
  const g = ball([r, h, r * 0.8], [0, 0, 0], color, [9, 8]), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const t = Math.max(0, p.getY(i) / h), k = 1 + t * 0.35 - t * t * 0.6; p.setXYZ(i, p.getX(i) * k + x + lean * t * t, p.getY(i) + y, p.getZ(i) * k + z - t * 0.8); }
  g.computeVertexNormals(); return g;
}
const flat = (c) => { const k = C(c); return (p, n, o) => o.copy(k); };
// A fan of flat feathers lying along y: each one runs from its root to its tip. list: [root x, root z, tip x, tip z, width, colour, tip colour, y]
function quills(list, thick = 0.35) {
  const pos = [], uv = [], col = [], quad = (P, K, U) => { for (const i of [0, 1, 2, 0, 2, 3]) { pos.push(...P[i]); K[i].toArray(col, col.length); uv.push(...U[i]); } };
  for (const [rx, rz, tx, tz, w, c0, c1, y = 0] of list) {
    const dx = tx - rx, dz = tz - rz, l = Math.hypot(dx, dz), nx = -dz / l, nz = dx / l, A = C(c0), B = C(c1), rows = [[0, 0.7, 0.75], [0.3, 1, 0.9], [0.72, 1, 1], [0.93, 0.62, 1], [1, 0.12, 1]];
    const pt = (f, s, up) => [rx + dx * f + nx * w * s, y + up, rz + dz * f + nz * w * s];
    for (let i = 0; i + 1 < rows.length; i++) {
      const [f0, w0, m0] = rows[i], [f1, w1, m1] = rows[i + 1], k0 = A.clone().lerp(B, step(0.5, 0.8, f0)), k1 = A.clone().lerp(B, step(0.5, 0.8, f1)), e0 = k0.clone().multiplyScalar(0.72 * m0), e1 = k1.clone().multiplyScalar(0.72 * m1), U = [PLAIN, PLAIN, PLAIN, PLAIN];
      // a raised spine down the middle, so every feather catches the light
      for (const s of [-1, 1]) quad([pt(f0, 0, thick), pt(f1, 0, thick), pt(f1, s * w1, 0), pt(f0, s * w0, 0)], [k0, k1, e1, e0], U);
    }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals();
  const n = g.attributes.normal; for (let i = 0; i < n.count; i++) if (n.getY(i) < 0) n.setXYZ(i, -n.getX(i), -n.getY(i), -n.getZ(i)); // lit from above whichever way round it was made
  return g;
}
function combine(list) {
  const geos = list.map((g) => (g.index ? g.toNonIndexed() : g)), n = geos.reduce((a, g) => a + g.attributes.position.count, 0), out = new THREE.BufferGeometry();
  for (const [k, size] of [['position', 3], ['normal', 3], ['uv', 2], ['color', 3]]) { const a = new Float32Array(n * size); let at = 0; for (const g of geos) { a.set(g.attributes[k].array, at); at += g.attributes[k].array.length; } out.setAttribute(k, new THREE.BufferAttribute(a, size)); }
  return out;
}
// Sit a flying bird up: the body tips back by a, while everything in front of the neck (from z0 to z1) stays level.
function sitUp(g, a, z0, z1, yn) {
  const p = g.attributes.position, n = g.attributes.normal, c = Math.cos(a), s = Math.sin(a), zn = (z0 + z1) / 2, my = yn * c + zn * s - yn, mz = zn * c - yn * s - zn;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = step(z0, z1, z), Y = n.getY(i), Z = n.getZ(i);
    p.setXYZ(i, x, lerp(y * c + z * s, y + my, k), lerp(z * c - y * s, z + mz, k)); n.setXYZ(i, n.getX(i), lerp(Y * c + Z * s, Y, k), lerp(Z * c - Y * s, Z, k));
  }
  return g;
}
const ragged = (p, d) => d * Math.abs(((Math.atan2(p.y, p.x) * 2.4) % 1 + 1) % 1 - 0.5) * 2; // a zigzag edge where two colours of feather meet
const mottle = (o, p) => o.multiplyScalar(0.9 + 0.2 * noise(p.x * 0.6 + 9, p.y * 0.6 + 9, p.z * 0.6 + 40));
const eyes = (x, y, z, r, iris, big = 0.62, look = [0.55, 0.12, 0.62]) => [-1, 1].flatMap((s) => {
  const [a, b, c] = look, l = Math.hypot(a, b, c), at = (d) => [s * (x + (a / l) * d), y + (b / l) * d, z + (c / l) * d];
  return [ball(r, at(0), iris), ball(r * big, at(r * 0.52), '#17130f', [8, 6]), ball(r * 0.24, at(r * 1.05).map((v, i) => v + (i === 1 ? r * 0.3 : 0)), '#ffffff', [5, 4])];
});
const tail = (n, z, len, spread, w, c0, c1, y = 0.3) => quills(Array.from({ length: n }, (_, i) => { const a = (i / (n - 1) - 0.5) * spread; return [Math.sin(a) * w, z, Math.sin(a) * len, z - Math.cos(a) * len, w, c0, c1, y - Math.abs(a) * 0.5]; }));
const legs = (x, z, y0, y1, r, color, toe = 2.4) => [-1, 1].flatMap((s) => [
  loft([[z, y1, r, r], [z, y0, r, r]], flat(color), { sides: 5, steps: 1, x: s * x }), ...[-0.5, 0, 0.5].map((a) => ball([r * 0.9, r * 0.7, toe / 2], [s * x + a * 1.6, y1 + r * 0.5, z + toe * 0.35], color, [5, 4])),
]);
// Wings folded along the sides of a perched bird.
const folded = (x, y, z0, z1, h, c0, c1) => { const A = C(c0), B = C(c1); return [-1, 1].map((s) => loft([[z0, y - h * 0.5, 0.1, 0.3], [lerp(z0, z1, 0.35), y - h * 0.15, 0.8, h * 0.62], [lerp(z0, z1, 0.75), y, 1.1, h], [z1, y + 0.2, 0.1, 0.2]], (p, n, o) => mottle(o.copy(B).lerp(A, step(z0 + (z1 - z0) * 0.3, z0 + (z1 - z0) * 0.55, p.z + ragged(p, 1))), p), { sides: 9, tiles: 3, x: s * x, scale: 5 })); };

const KINDS = {
  eagle: {
    flap: 3.2, amp: 0.45, sit: [0.85, 5, 9, 0.8], wing: { span: 30, chord: 10, y: 1, z: 1, arm: '#8a5a30', long: '#5d3a1d', tip: '#33200f', fingers: 6 },
    shape(sit) {
      const B = C('#7d4d26'), W = C('#fffaf0');
      return [
        loft([[-13, 0.5, 0.2, 0.2], [-10, 0.4, 2.6, 1.9], [-3.5, 0, 5, 4.4], [2.5, 0.3, 5.2, 4.7], [6.8, 1.4, 4.2, 4], [10, 2.3, 4.1, 4], [12.8, 2.4, 2.9, 2.9], [14, 2.2, 0.2, 0.2]], (p, n, o) => mottle(o.copy(B).lerp(W, step(6, 6.5, p.z + ragged(p, 1.8) - 0.6)), p), { tiles: 6 }),
        loft([[12.8, 2, 1.6, 1.8], [15, 2.3, 1.35, 1.5], [17, 1.5, 0.85, 1], [17.6, 0, 0.35, 0.45], [17.4, -0.8, 0.05, 0.05]], flat('#ffc61f'), { sides: 8, steps: 2 }),
        ...eyes(2.5, 3.4, 12, 0.95, '#f6a51c'), ...[-1, 1].map((s) => ball([0.9, 0.45, 1.6], [s * 2.6, 4.4, 12.2], '#efe6d6', [7, 5])),
        tail(5, -10, 9, 1, 1.9, '#fffaf0', '#fffaf0'), ...(sit ? [...folded(4.4, 0.6, -14, 5, 3.4, '#8a5a30', '#4a2d15')] : []),
      ];
    },
  },
  owl: {
    flap: 5, amp: 0.55, sit: [1.2, -2.5, 1.5, 0.8], wing: { span: 19, chord: 11, y: 0.5, z: -1, arm: '#b07c48', long: '#8a5c33', tip: '#66421f', bars: '#d9b27c', fingers: 5 },
    shape(sit) {
      const B = C('#a06c3a'), W = C('#f1dcb4'), D = C('#6d4522');
      return [
        loft([...(sit ? [[-14.5, 0.6, 0.2, 0.2], [-12.5, 0.4, 3.6, 3], [-8, 0, 5.7, 5.2], [-3, 0, 6, 5.5]] : [[-10, 0.6, 0.2, 0.2], [-7.5, 0.5, 3, 2.4], [-3, 0, 5.9, 5.4]]), [1, 0.4, 6.2, 5.8], [3.6, 1.6, 6, 5.6], [6.4, 2.2, 5.6, 5.3], [8.2, 2.3, 3.8, 3.6], [8.9, 2.3, 0.2, 0.2]], (p, n, o) => { o.copy(B).lerp(W, step(0.1, -0.45, n.y) * step(5, 3, p.z)); mottle(o, p); if (n.y < 0 && p.z < 4 && noise(p.x * 1.3, p.y, p.z * 1.6) > 0.72) o.lerp(D, 0.5); }, { sides: 14, tiles: 6 }),
        ...[-1, 1].flatMap((s) => [ball([3.1, 3.3, 1], [s * 2.7, 2.7, 7.6], '#8a5a30', [12, 7]), ball([2.75, 2.95, 1.1], [s * 2.7, 2.7, 7.9], '#f6e6c6', [12, 7]), tuft(s * 3.7, 4.6, 3.4, 6.4, 1.75, s * 0.9, '#87572c')]),
        ...eyes(2.55, 2.8, 8.3, 1.75, '#ffb01f', 0.64, [0.06, 0.02, 1]), loft([[8.6, 2.4, 0.8, 0.9], [10, 1.6, 0.6, 0.8], [10.2, 0.2, 0.05, 0.05]], flat('#ffc21f'), { sides: 6, steps: 2 }),
        tail(5, sit ? -12 : -7.5, 6.5, 0.9, 1.8, '#9a6838', '#66421f'), ...(sit ? [...folded(5.4, 0.8, -15, 0, 3.8, '#a87443', '#66421f')] : []),
      ];
    },
  },
  robin: {
    flap: 11, amp: 0.7, sit: [0.7, 1.5, 5, 1.2], wing: { span: 14, chord: 7.5, y: 0.8, z: 0, arm: '#a77a4c', long: '#8a6038', tip: '#5e3f22', fingers: 4 },
    shape(sit) {
      const B = C('#a57a4d'), R = C('#ff7a1a'), G = C('#b9bcc0'), W = C('#f6ead6');
      return [
        loft([[-8, 0.7, 0.2, 0.2], [-6, 0.5, 2.6, 2.2], [-1.8, -0.2, 5.2, 5], [2, 0.3, 5.2, 5.1], [5, 1.9, 4.4, 4.4], [7.6, 2.6, 3.3, 3.3], [9, 2.6, 0.2, 0.2]], (p, n, o) => {
          const top = p.y - (p.z > 3 ? 5.2 : 1 - (3 - p.z) * 0.9), belly = step(-0.6, -2.6, p.z); // orange face and chest, a grey edge, then brown above and cream below
          o.copy(B).lerp(G, step(1.0, 0.6, top) * step(-3, -1, p.z)).lerp(R, step(0.6, 0.2, top) * step(-2.4, -0.8, p.z)).lerp(W, belly * step(-0.2, -1.4, p.y)); mottle(o, p);
        }, { sides: 14, tiles: 5, scale: 5 }),
        loft([[8.4, 2.6, 0.8, 0.8], [11, 2.4, 0.05, 0.05]], flat('#6a5140'), { sides: 6, steps: 1 }), ...eyes(2.7, 3.5, 7, 0.85, '#17130f', 0.5),
        tail(4, -6, 6.5, 0.6, 1.3, '#94683d', '#5e3f22', 0.6), ...(sit ? [...folded(4.6, 0.7, -9, 3, 2.9, '#a77a4c', '#5e3f22')] : []),
      ];
    },
  },
  flamingo: {
    flap: 4, amp: 0.5, sit: [0, 90, 99, 0], wing: { span: 24, chord: 9.5, y: 0.8, z: 0, arm: '#ff9ccb', long: '#ff7cb8', tip: '#2b2430', fingers: 6, dark: 0.55 },
    shape(sit) {
      const P = C('#ff8fc2'), L = C('#ffb3d6'), pink = (p, n, o) => mottle(o.copy(P).lerp(L, step(-0.2, 0.9, n.y) * 0.5), p);
      // stretched out in flight, a tall S when standing
      const neck = sit ? [[5, 1, 2.6, 2.6], [8.6, 3.4, 1.7, 1.7], [9.6, 7, 1.35, 1.35], [7.6, 11, 1.2, 1.2], [6.8, 14.6, 1.2, 1.2], [8.6, 17.2, 1.7, 1.7], [11, 17, 1.75, 1.8], [12.8, 16.2, 1, 1.1]] : [[5, 0.8, 2.8, 2.7], [8.5, 1.4, 1.6, 1.6], [13, 1.4, 1.2, 1.2], [17.5, 2.2, 1.3, 1.3], [19.6, 2.8, 2, 2], [21.6, 2.5, 1.8, 1.8], [23.2, 1.9, 1, 1.1]];
      const [hz, hy] = sit ? [11, 17] : [21, 2.7];
      return [
        loft([[-10.5, 1, 0.2, 0.2], [-8, 0.7, 2.6, 2.1], [-3, 0, 4.8, 4.3], [2, 0, 4.8, 4.4], [5.6, 0.8, 3.2, 3.1], [7.4, 1.2, 0.6, 0.6]], pink, { tiles: 6 }), loft(neck, pink, { sides: 9, tiles: 3, scale: 4 }),
        loft([[hz + 1.4, hy - 0.5, 1.1, 1.2], [hz + 3, hy - 0.9, 0.95, 1.05], [hz + 4.2, hy - 1.9, 0.75, 0.85], [hz + 4.6, hy - 3.4, 0.05, 0.05]], (p, n, o) => o.set(p.z > hz + 3.3 ? '#241f26' : '#fbe9e0'), { sides: 7, steps: 2 }),
        ...eyes(1.35, hy + 0.7, hz + 0.3, 0.6, '#ffd23f'), tail(4, -8, 5, 0.8, 1.5, '#ff9ccb', '#ff7cb8', 0.8),
        ...(sit ? [...folded(4.1, 0.8, -11, 4, 3.1, '#ff9ccb', '#f0609f'), ...legs(1.5, -0.5, -3, -12, 0.42, '#f47fae')] : [-1.2, 1.2].flatMap((x) => [loft([[-6, -1, 0.5, 0.5], [-22, -0.6, 0.4, 0.4]], flat('#f47fae'), { sides: 5, steps: 1, x }), ball([0.9, 0.4, 1.8], [x, -0.6, -23], '#f47fae', [5, 4])])),
      ];
    },
  },
  pigeon: {
    flap: 8.5, amp: 0.6, sit: [0.7, 3, 6.5, 1.4], wing: { span: 22, chord: 9, y: 0.6, z: 0, arm: '#c3cad2', long: '#aab3bd', tip: '#59636f', bars: '#4a525d', fingers: 5 },
    shape(sit) {
      const B = C('#a9b2bc'), H = C('#76828f'), g = C('#45c492'), v = C('#c07fd4');
      return [
        loft([[-10, 0.5, 0.2, 0.2], [-7.6, 0.4, 2.4, 2], [-2.5, 0, 4.9, 4.5], [2, 0.3, 4.8, 4.5], [5.4, 1.8, 3.3, 3.3], [8.4, 3.1, 3, 3], [10.4, 3.2, 2.1, 2.1], [11.3, 3.1, 0.2, 0.2]], (p, n, o) => mottle(o.copy(B).lerp(v, step(3.6, 4.2, p.z) * 0.85).lerp(g, step(5, 5.5, p.z)).lerp(H, step(6.4, 6.9, p.z)), p), { tiles: 6 }),
        loft([[10.6, 3, 0.75, 0.8], [12.2, 2.8, 0.5, 0.55], [13.4, 2, 0.05, 0.05]], flat('#4b444a'), { sides: 6, steps: 2 }), ball([0.75, 0.5, 0.7], [0, 3.8, 11.2], '#f3f1ee', [6, 5]), ...eyes(2, 3.9, 9.7, 0.8, '#ff7a2e'),
        tail(5, -7.6, 7, 0.7, 1.7, '#a9b2bc', '#4b535e'), ...(sit ? [...folded(4.4, 0.6, -10.5, 4, 3, '#c3cad2', '#59636f')] : []),
      ];
    },
  },
};
// One wing, out to +x (or -x): a rounded arm covered in small feathers, with long feathers behind it that spread like fingers at the tip.
function wing({ span, chord, arm, long, tip, bars, fingers, dark = 0.8 }, side) {
  const A = C(arm), K = C(bars || arm), n = Math.round(span / 3.2), list = [], f = chord * 0.42;
  for (let i = 0; i < n; i++) { const k = i / n, x = 0.5 + k * span * 0.66; list.push([x, f * 0.3, x + k * 1.6, -chord * lerp(0.62, 0.7, Math.sin(k * 3)), span / n * 0.62, long, k > dark - 0.2 || bars ? tip : long, -0.15 - (i % 2) * 0.12]); } // the long feathers along the arm
  for (let i = 0; i < fingers; i++) { const k = i / (fingers - 1), a = lerp(1.05, -0.18, k), r = lerp(chord * 0.85, span * 0.42, Math.sin(k * 1.5)), x = span * 0.6 + k * span * 0.03; list.push([x, f * 0.1 + k * f * 0.35, x + Math.cos(a) * r, f * 0.1 - Math.sin(a) * r, chord * 0.12, i < fingers * (1 - dark) ? long : tip, tip, -0.1 - i * 0.05]); }
  const geos = [quills(list)];
  // the arm: a soft, flattened tube from the shoulder to the wrist, running along x (made along z, then turned)
  const tube = loft([[-1.5, 0, 0.3, 0.3], [0.5, 0, f * 0.75, 1.25], [span * 0.25, 0, f * 0.8, 1.1], [span * 0.5, 0, f * 0.72, 0.9], [span * 0.7, 0, f * 0.45, 0.6], [span * 0.82, 0, 0.1, 0.1]], (p, q, o) => mottle(o.copy(A).lerp(K, bars && p.x > f * 0.25 ? 0.75 : 0), p), { sides: 8, tiles: 3, scale: 5 });
  tube.applyMatrix4(new THREE.Matrix4().makeRotationY(Math.PI / 2)); geos.push(tube); // z becomes x, x becomes -z
  const g = combine(geos);
  if (side < 0) { const p = g.attributes.position, q = g.attributes.normal; for (let i = 0; i < p.count; i++) { p.setX(i, -p.getX(i)); q.setX(i, -q.getX(i)); } }
  return g;
}
const made = new Map(), once = (k, f) => { if (!made.has(k)) made.set(k, f()); return made.get(k); };
const bodyShape = (kind, perched) => once(`${kind}:${perched}`, () => bodyOf(KINDS[kind], perched, kind));
const bodyOf = (d, perched, kind) => {
  const g = combine(d.shape(perched)); if (!perched) return g;
  if (kind === 'flamingo' || d.tall) return g.translate(0, 6, 0);
  const [a, z0, z1, yn] = d.sit, owl = kind === 'owl';
  if (d.stand) return combine([sitUp(g, a, z0, z1, yn), ...legs(...d.stand)]).translate(0, d.lift || 0, 0);
  return combine([sitUp(g, a, z0, z1, yn), ...legs(1.8, owl ? -0.6 : 1.2, owl ? -8 : -2, owl ? -11 : -5.6, 0.5, { owl: '#e0a43a', eagle: '#ffc61f', pigeon: '#e4705a' }[kind] || '#6a5140')]).translate(0, owl ? 5.4 : 0, 0);
};
// A bird from its own drawing (royalshapes.js), made the same way as the team birds. key: what to file it under. tint: recolours a finished shape.
export function birdOf(d, key, perched, mat = material(), tint = (g) => g) {
  const group = new THREE.Group(), body = new THREE.Group(), wings = []; group.add(body);
  body.add(new THREE.Mesh(once(`${key}:${perched}`, () => tint(bodyOf(d, perched, key))), mat));
  if (!perched) for (const side of [-1, 1]) {
    const w = new THREE.Group(); w.position.set(side * (d.wing.x || 3), d.wing.y, d.wing.z); w.userData.side = side; body.add(w); wings.push(w);
    w.add(new THREE.Mesh(once(`${key}:wing${side}`, () => tint(wing(d.wing, side))), mat));
  }
  return { group, body, wings, flap: d.flap, amp: d.amp };
}
export { KINDS as TEAM_SHAPES, C, featherMap, loft, ball, flat, quills, ragged, mottle, eyes, tail, folded, tuft };
// perched: sitting with its wings folded, in one piece. Otherwise ready to fly, with wings to flap.
export function birdModel(team, color, perched = false) {
  const kind = KINDS[team] ? team : 'robin', d = KINDS[kind], group = new THREE.Group(), body = new THREE.Group(), wings = []; group.add(body);
  body.add(new THREE.Mesh(bodyShape(kind, perched), material()));
  if (!perched) for (const side of [-1, 1]) {
    const w = new THREE.Group(); w.position.set(side * 3, d.wing.y, d.wing.z); w.userData.side = side; body.add(w); wings.push(w);
    w.add(new THREE.Mesh(once(`${kind}:wing${side}`, () => wing(d.wing, side)), material()));
  }
  return { group, body, wings, flap: d.flap, amp: d.amp };
}
// A flamingo on foot, too tall for a glove: its legs bend, its neck bobs, and its feet are on the ground (y = 0). See stride.
export function walkingBird() {
  const group = new THREE.Group(), body = new THREE.Group(), neck = new THREE.Group(), add = (to, k, f) => to.add(new THREE.Mesh(once('walk:' + k, f), material()));
  const parts = () => KINDS.flamingo.shape(true); // the body, then the neck, beak and eyes, then the tail and wings, then its standing legs
  body.position.y = WALK.hip; neck.position.set(0, 1, 5); group.add(body); body.add(neck);
  add(body, 'body', () => { const p = parts(); return combine([p[0], ...p.slice(9, 12)]); });
  add(neck, 'neck', () => combine(parts().slice(1, 9)).translate(0, -1, -5));
  const pink = flat('#f47fae'), legs = [-1, 1].map((s) => {
    const hip = new THREE.Group(), shin = new THREE.Group(); hip.position.set(s * 1.6, WALK.hip - 2, -0.5); shin.position.y = -WALK.thigh; group.add(hip); hip.add(shin);
    add(hip, 'thigh', () => combine([loft([[0, -WALK.thigh, 0.45, 0.45], [0, 0, 0.7, 0.7]].map(([z, y, w, h]) => [y, z, w, h]), pink, { sides: 6, steps: 1 }).rotateX(-Math.PI / 2), ball(0.72, [0, -WALK.thigh, 0], '#e8669c', [7, 5])]));
    add(shin, 'shin', () => combine([loft([[-WALK.shin, 0, 0.42, 0.42], [0, 0, 0.45, 0.45]], pink, { sides: 6, steps: 1 }).rotateX(-Math.PI / 2), ...[-0.5, 0, 0.5].map((a) => ball([0.5, 0.35, 1.6], [a * 1.8, -WALK.shin + 0.35, 1.1], '#e8669c', [6, 4]))]));
    return { hip, shin };
  });
  return { group, body, neck, legs };
}
const WALK = { hip: 17, thigh: 7, shin: 8 };
// Call every frame. step: how far through its stride (radians), k: 0 standing, 1 walking, t: seconds. Left standing, it tucks up a leg now and then.
export function stride(b, step, k, t, dt) {
  const calm = k < 0.05 && Math.sin(t * 0.21) > -0.2 ? 1 : 0; b.tuck = (b.tuck || 0) + (calm - (b.tuck || 0)) * Math.min(1, dt * (calm ? 2.2 : 9));
  b.legs.forEach(({ hip, shin }, i) => {
    const p = step + i * Math.PI, lift = Math.max(0, Math.cos(p)) * k, tuck = i ? b.tuck : 0; // the joint half way down points backwards, so the foot folds up in front of it
    hip.rotation.x = -Math.sin(p) * 0.42 * k + lift * 0.3 + tuck * 0.75; shin.rotation.x = -lift * 0.95 - tuck * 2.35;
  });
  const s2 = Math.sin(step * 2), peck = Math.max(0, Math.sin(t * 0.37 + 2) - 0.75) * 4 * (1 - k), look = Math.sin(t * 0.53) * Math.sin(t * 0.19 + 1) * (1 - k);
  b.body.position.set(b.tuck * -0.6, WALK.hip - Math.abs(Math.sin(step)) * 0.7 * k + Math.sin(t * 1.7) * 0.12, 0); b.body.rotation.set(0.04 * k + peck * 0.12, 0, Math.sin(step) * 0.05 * k + b.tuck * 0.03);
  b.neck.rotation.set(s2 * 0.09 * k + peck * 0.5, look * 0.7, 0); b.neck.position.z = 5 + s2 * 0.35 * k;
}
// For birds that land: also gives the bird its sitting shape, hidden until it settles.
export function canLand(b, team, sitting) {
  b.fold = 0;
  b.sit = new THREE.Group(); b.sit.userData.move = true; b.sit.visible = false; b.sit.position.y = 2;
  b.sit.add(sitting || new THREE.Mesh(bodyShape(KINDS[team] ? team : 'robin', true), material())); b.body.add(b.sit);
  return b;
}
// Call every frame. Landing sweeps the wings back against the body, then the bird sits up; taking off does the same in reverse.
export function settle(b, landed) {
  const now = performance.now(), dt = Math.min(200, now - (b.at || now)) / 400; b.at = now; // about 0.4 s either way
  b.fold = Math.min(1, Math.max(0, b.fold + (landed ? dt : -dt)));
  const down = b.fold > 0.92, f = b.fold * b.fold * (3 - 2 * b.fold);
  if (b.sit.visible !== down) { b.sit.visible = down; for (const m of b.body.children) if (m !== b.sit) m.visible = !down; }
  if (!down) for (const w of b.wings) { w.rotation.y = w.userData.side * f * 1.25; w.scale.x = 1 - 0.45 * f; w.rotation.z *= 1 - f; }
  return f;
}
