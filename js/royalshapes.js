// The Royal Birds and the four Team Champions (royal.js) in 3D: each its own shape and markings, all with a little crown. Built from the same parts as the team birds.
import * as THREE from '../vendor/three.module.min.js';
import { noise, paint, step } from './scenery.js?v=300';
import { birdOf, canLand, TEAM_SHAPES, C, featherMap, loft, ball, flat, quills, ragged, mottle, eyes, tail, folded, tuft } from './birdshapes.js?v=300';

const CROWN = '#ffc414';
// A crown sitting on a head: a band that flares into five points, a pearl on each, and a jewel at the front.
function crown(y, z, r) {
  const N = 40, pos = [], uv = [], ix = [], at = (i, k) => { const t = i / N, a = t * Math.PI * 2, w = Math.abs(((t * 5 + 0.5) % 1) - 0.5) * 2, h = [0, 0.55, 0.55 + 1.05 * (1 - w)][k] * r, q = r * (0.95 + (h / r) * 0.14); return [Math.sin(a) * q, y + h, z + Math.cos(a) * q]; };
  for (let k = 0; k < 3; k++) for (let i = 0; i <= N; i++) { pos.push(...at(i, k)); uv.push(0.5, 0.42); if (k < 2 && i < N) { const o = k * (N + 1) + i, u = o + N + 1; ix.push(o, o + 1, u, o + 1, u + 1, u); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals();
  const tips = Array.from({ length: 5 }, (_, i) => { const a = (i / 5) * Math.PI * 2, q = r * 1.17; return ball(r * 0.17, [Math.sin(a) * q, y + r * 1.66, z + Math.cos(a) * q], '#fff3bd', [7, 5]); });
  return [paint(g, (p, n, o) => o.set(p.y < y + r * 0.6 ? '#e8a008' : CROWN)), ball([r * 0.98, r * 0.5, r * 0.98], [0, y + r * 0.2, z], '#a3172a', [12, 6]), ...tips, ball(r * 0.25, [0, y + r * 0.32, z + r * 1.0], '#e5344f', [8, 6])];
}
const beakOf = (rings, base, tip, at) => loft(rings, (p, n, o) => o.set(p.z > at ? tip : base), { sides: 8, steps: 2 });
const brows = (x, y, z, c, size = [0.9, 0.45, 1.6]) => [-1, 1].map((s) => ball(size, [s * x, y, z], c, [7, 5]));
// Dark marks in rows across the chest or back.
const bars = (o, p, c, k, gap = 1.7) => { const v = Math.sin((p.z + Math.abs(p.x) * 0.25) * (Math.PI * 2) / gap + Math.sin(p.x * 2.6) * 0.9); return o.lerp(c, k * step(0.35, 0.75, v)); };

const ROYAL = {
  eagle: {
    flap: 2.9, amp: 0.42, sit: [0.88, 5, 9, 0.8], stand: [2, 1.2, -2, -5.6, 0.75, '#ffc61f', 3], wing: { span: 32, chord: 11, y: 1, z: 1, arm: '#7a4a22', long: '#4a2b14', tip: '#24150a', bars: '#c08a45', fingers: 7 },
    shape(sit) {
      const B = C('#5b3517'), G = C('#d79a3f'), L = C('#8a5628');
      return [
        loft([[-13, 0.5, 0.2, 0.2], [-10, 0.4, 2.7, 2], [-3.5, 0, 5.3, 4.7], [2.5, 0.3, 5.5, 5], [6.8, 1.5, 4.3, 4.2], [10, 2.4, 3.9, 3.8], [12.6, 2.4, 2.8, 2.7], [13.8, 2.2, 0.2, 0.2]], (p, n, o) => mottle(o.copy(B).lerp(L, step(0.1, -0.7, n.y) * 0.6).lerp(G, step(4.6, 6.4, p.z + ragged(p, 2.4) - 0.8)), p), { tiles: 6 }),
        beakOf([[12.5, 2, 1.6, 1.8], [14.8, 2.4, 1.35, 1.55], [17, 1.5, 0.85, 1.05], [17.8, -0.2, 0.35, 0.45], [17.5, -1.2, 0.05, 0.05]], '#ffc61f', '#2f2a30', 14.6),
        ...eyes(2.5, 3.1, 12, 1.15, '#ffab1c', 0.58, [0.5, 0.1, 0.8]), ...brows(2.5, 4.45, 12.2, '#8a5421', [1, 0.42, 1.7]),
        tail(6, -10, 9.5, 1, 1.9, '#d9c7a6', '#2c1a0c'), ...(sit ? folded(4.7, 0.6, -14.5, 5, 3.7, '#7a4a22', '#2c1a0c') : []), ...crown(5.6, 9.7, 1.9),
      ];
    },
  },
  kite: {
    flap: 3.6, amp: 0.45, sit: [0.85, 4.6, 8, 0.8], stand: [1.6, 1, -2, -5.4, 0.42, '#ffc93a', 2.4], wing: { span: 31, chord: 8.5, y: 0.9, z: 1, arm: '#a9441c', long: '#efe6da', tip: '#1f1613', fingers: 5, dark: 0.6 },
    shape(sit) {
      const B = C('#a8401a'), H = C('#e4ddd0'), D = C('#5a2310'), O = C('#d8642a');
      const fork = Array.from({ length: 8 }, (_, i) => { const a = i / 7 - 0.5, l = 7.5 + Math.abs(a) * 17; return [a * 2.6, -9, a * 15, -9 - l, 1.5, '#d4602a', '#a03a16', 0.3 - Math.abs(a) * 0.5]; });
      return [
        loft([[-12.5, 0.5, 0.2, 0.2], [-9.5, 0.4, 2.1, 1.6], [-3.5, 0, 4.2, 3.8], [2.2, 0.3, 4.4, 4.1], [6, 1.4, 3.4, 3.3], [9, 2.2, 3.2, 3.1], [11.5, 2.3, 2.2, 2.2], [12.4, 2.2, 0.2, 0.2]], (p, n, o) => {
          o.copy(B).lerp(O, step(0.2, -0.5, n.y)); if (noise(p.x * 1.6, p.y * 1.6, p.z * 0.45 + 5) > 0.62) o.lerp(D, 0.75); // dark streaks
          const h = step(4.6, 6, p.z + ragged(p, 1.8) - 0.6); o.lerp(H, h); if (h > 0.5 && noise(p.x * 3, p.y * 3, p.z * 0.5) > 0.66) o.lerp(C('#8f8a84'), 0.6); mottle(o, p);
        }, { tiles: 6 }),
        beakOf([[11.3, 2, 1.2, 1.35], [13, 2.2, 1, 1.15], [14.8, 1.5, 0.65, 0.8], [15.4, 0.2, 0.28, 0.35], [15.2, -0.5, 0.05, 0.05]], '#ffc93a', '#3a3034', 13.4),
        ...eyes(2.05, 2.9, 10.7, 1.02, '#ffd84a', 0.56, [0.5, 0.1, 0.8]), ...brows(2.05, 4.1, 10.9, '#cfc6b8', [0.85, 0.36, 1.4]),
        quills(fork), ...(sit ? folded(3.8, 0.6, -15, 4, 3, '#a9441c', '#2a1a14') : []), ...crown(4.9, 8.7, 1.65),
      ];
    },
  },
  snowy: {
    flap: 3.8, amp: 0.5, sit: [1.2, -2.5, 1.5, 0.8], stand: [2, -0.6, -7.6, -11, 1.05, '#f2f4f7', 3.2], lift: 5.4, wing: { span: 25, chord: 12, y: 0.5, z: -1, arm: '#ffffff', long: '#f3f6fa', tip: '#e4eaf1', bars: '#cfd8e2', fingers: 5 },
    shape(sit) {
      const W = C('#ffffff'), D = C('#5d6673');
      return [
        loft([...(sit ? [[-14.5, 0.6, 0.2, 0.2], [-12.5, 0.4, 4, 3.4], [-8, 0, 6.3, 5.8], [-3, 0, 6.5, 6]] : [[-10.5, 0.6, 0.2, 0.2], [-7.5, 0.5, 3.4, 2.8], [-3, 0, 6.3, 5.8]]), [1, 0.4, 6.5, 6.1], [3.6, 1.6, 6.2, 5.8], [6.4, 2.2, 5.7, 5.4], [8.2, 2.3, 3.9, 3.7], [8.9, 2.3, 0.2, 0.2]], (p, n, o) => { o.copy(W); if (p.z < 2.4) bars(o, p, D, n.y > -0.75 ? 0.85 : 0.4, 2.5); mottle(o, p); }, { sides: 16, steps: 5, tiles: 7 }),
        ...[-1, 1].flatMap((s) => [ball([3, 3.2, 1], [s * 2.6, 2.7, 7.6], '#dfe6ee', [12, 7]), ball([2.7, 2.9, 1.1], [s * 2.6, 2.7, 7.9], '#ffffff', [12, 7])]),
        ...eyes(2.45, 3, 8.4, 1.6, '#ffc414', 0.55, [0.06, 0.02, 1]), loft([[8.6, 2.2, 0.8, 0.9], [9.9, 1.5, 0.6, 0.8], [10.2, 0.2, 0.05, 0.05]], flat('#2f333b'), { sides: 6, steps: 2 }),
        ...[-1, 1].map((s) => ball([1.5, 1, 0.8], [s * 1.2, 0.3, 8.6], '#ffffff', [8, 6])), // whiskers round its beak
        tail(5, sit ? -12 : -7.5, 6.5, 0.9, 1.9, '#ffffff', '#cfd8e2'), ...(sit ? folded(5.8, 0.8, -15, 0, 4.1, '#ffffff', '#c3ced9') : []), ...crown(7, 4.2, 2.1),
      ];
    },
  },
  barn: {
    flap: 4.4, amp: 0.55, sit: [1.25, -2.2, 1.4, 0.8], stand: [1.6, -0.4, -7.6, -12, 0.55, '#f0dcc0', 2.6], lift: 6.2, wing: { span: 22, chord: 10.5, y: 0.5, z: -1, arm: '#e0a650', long: '#c98a3a', tip: '#8f8378', bars: '#a99c8e', fingers: 5 },
    shape(sit) {
      const B = C('#dfa24a'), W = C('#fffaf0'), G = C('#9a9086'), D = C('#6a5138');
      return [
        loft([...(sit ? [[-14, 0.6, 0.2, 0.2], [-12, 0.4, 2.9, 2.5], [-8, 0, 4.7, 4.3], [-3, 0, 5.2, 4.7]] : [[-10, 0.6, 0.2, 0.2], [-7.5, 0.5, 2.6, 2.1], [-3, 0, 5, 4.6]]), [0.6, 0.4, 5, 4.7], [3.4, 1.6, 5.3, 5.1], [6.2, 2.1, 5, 5], [7.9, 2.1, 3.4, 3.6], [8.5, 2.1, 0.2, 0.2]], (p, n, o) => {
          const belly = step(0.15, -0.35, n.y) * step(4.5, 2.5, p.z); o.copy(B).lerp(G, (1 - belly) * step(0.52, 0.6, noise(p.x * 0.9 + 4, p.y * 0.9, p.z * 0.9 + 20)) * 0.7).lerp(W, belly); mottle(o, p);
          if (p.z < 3 && noise(p.x * 2.1, p.y * 2.1 + 7, p.z * 2.1) > 0.72) o.lerp(D, 0.6);
        }, { sides: 16, steps: 5, tiles: 7 }),
        // the heart: a brown rim, then a white face that comes to a point at the chin
        ...[[1.13, '#a8692c', 0], [1, '#fffdf6', 0.35]].flatMap(([k, c, dz]) => [...[-1, 1].map((s) => ball([2.75 * k, 3.3 * k, 1], [0, 0, 0], c, [14, 8]).rotateZ(s * 0.5).translate(s * 1.95, 3.1, 7.5 + dz)), ball([2.1 * k, 2.5 * k, 1], [0, 0.5, 7.5 + dz], c, [12, 7])]),
        ...eyes(2.05, 3, 8.4, 1.05, '#1d1512', 0.7, [0.06, 0.02, 1]), loft([[8.4, 3.6, 0.35, 0.8], [9.3, 1.9, 0.6, 1.1], [9.6, 0.3, 0.45, 0.6], [9.3, -0.6, 0.05, 0.05]], flat('#f0c9a8'), { sides: 7, steps: 2 }),
        tail(5, sit ? -11.5 : -7.5, 6, 0.8, 1.6, '#e0a650', '#b98a4e'), ...(sit ? folded(4.6, 0.8, -15.5, 0, 3.5, '#dfa24a', '#94877b') : []), ...crown(6.4, 4, 1.9),
      ];
    },
  },
  falcon: {
    flap: 6, amp: 0.5, sit: [0.95, 4, 7.4, 0.9], stand: [1.8, 0.8, -2, -5.4, 0.5, '#ffc93a', 2.8], wing: { span: 30, chord: 8, y: 0.8, z: 1, arm: '#54667f', long: '#43546c', tip: '#1d2430', fingers: 3, dark: 0.7 },
    shape(sit) {
      const B = C('#50627b'), H = C('#252e3d'), W = C('#fbf5e8'), D = C('#38445a');
      return [
        loft([[-11, 0.5, 0.2, 0.2], [-8.5, 0.4, 2.1, 1.7], [-3, 0, 4.6, 4.1], [2.6, 0.3, 5.1, 4.7], [6, 1.5, 4, 3.9], [8.8, 2.3, 3.6, 3.5], [11.2, 2.3, 2.5, 2.4], [12.2, 2.1, 0.2, 0.2]], (p, n, o) => {
          const under = p.z > 5 ? step(1.7, 1.2, p.y) : step(0.05, -0.3, n.y); o.copy(B).lerp(W, under);
          if (p.z < 3.6) bars(o, p, D, under > 0.5 ? 0.85 : 0.35, 1.9);
          o.lerp(H, p.z > 5.6 ? step(0.9, 1.5, p.y) : 0); // its hood
          if (p.z > 8.6 && p.z < 10.4 && p.y < 1.8 && p.y > -0.7 && Math.abs(p.x) > 1.2) o.copy(H); mottle(o, p); // and the dark stripe under each eye
        }, { sides: 16, steps: 5, tiles: 6 }),
        beakOf([[11, 2, 1.2, 1.3], [12.6, 2.1, 1.05, 1.15], [14, 1.4, 0.65, 0.8], [14.5, 0.3, 0.25, 0.35], [14.3, -0.3, 0.05, 0.05]], '#ffcf33', '#39424f', 12.9),
        ...[-1, 1].map((s) => ball([0.7, 1.15, 1.15], [s * 2.42, 2.9, 10.2], '#ffcf33', [9, 7])), ...eyes(2.35, 2.9, 10.3, 0.92, '#2a1c14', 0.6),
        tail(5, -8.4, 8.5, 0.5, 1.6, '#5f718a', '#2b3445'), ...(sit ? folded(4.4, 0.7, -16, 4.6, 3, '#54667f', '#222b39') : []), ...crown(5.3, 8.1, 1.75),
      ];
    },
  },
  // ---- Team Champions ----
  harpy: {
    flap: 2.8, amp: 0.42, sit: [0.9, 5, 9, 0.8], stand: [2.1, 1.2, -2, -5.6, 1, '#ffc61f', 3.4], wing: { span: 31, chord: 12.5, y: 1, z: 1, arm: '#4a505e', long: '#6d7482', tip: '#23262f', bars: '#a9b0bc', fingers: 7 },
    shape(sit) {
      const B = C('#454b59'), W = C('#fbfaf6'), K = C('#22242d'), H = C('#c3c8d0');
      return [
        loft([[-13, 0.5, 0.2, 0.2], [-10, 0.4, 3, 2.2], [-3.5, 0, 5.8, 5.1], [2.5, 0.3, 6, 5.4], [6.8, 1.5, 4.6, 4.4], [10, 2.4, 4.2, 4], [12.4, 2.4, 3, 2.8], [13.5, 2.2, 0.2, 0.2]], (p, n, o) => {
          o.copy(B).lerp(W, step(0.05, -0.3, n.y)); const z = p.z + ragged(p, 1.8) - 0.6;
          o.lerp(K, step(2.4, 3.2, z)); o.lerp(H, step(6.4, 7, z)); mottle(o, p); // a black band across its chest, then a pale grey head
        }, { sides: 16, tiles: 6 }),
        beakOf([[12.2, 2, 1.6, 1.8], [14.4, 2.3, 1.4, 1.6], [16.4, 1.4, 0.9, 1.1], [17.2, -0.4, 0.38, 0.5], [16.9, -1.5, 0.05, 0.05]], '#5b616e', '#1e2028', 14.4),
        ...eyes(2.7, 3, 11.8, 1.1, '#f0b429', 0.56, [0.5, 0.1, 0.8]), ...brows(2.7, 4.3, 12, '#8d95a3', [1, 0.4, 1.7]),
        ...[[-3.3, 4.4, 4.6, -1.8], [-1.8, 5.2, 6, -0.9], [0, 5.4, 5.4, 0], [1.8, 5.2, 6, 0.9], [3.3, 4.4, 4.6, 1.8]].map(([x, y, h, lean]) => tuft(x, y, 8.6, h, 1.15, lean, '#343946')), // the crest it raises
        tail(6, -10, 10.5, 0.9, 2, '#8d95a3', '#2a2d37'), ...(sit ? folded(5.1, 0.6, -14, 5, 4, '#4a505e', '#23262f') : []), ...crown(6, 10.9, 1.8),
      ];
    },
  },
  grey: {
    flap: 3.4, amp: 0.5, sit: [1.2, -2.5, 1.5, 0.8], stand: [2, -0.6, -7.6, -11, 1, '#b9bcc0', 3.2], lift: 5.4, wing: { span: 27, chord: 13, y: 0.5, z: -1, arm: '#8d9096', long: '#7a7d84', tip: '#4b4e56', bars: '#c9cbcf', fingers: 5 },
    shape(sit) {
      const B = C('#9b9ea3'), L = C('#d9dadb'), D = C('#4a4d55');
      const disc = (s) => paint(ball([3.7, 3.9, 1.1], [s * 2.7, 2.9, 7.7], '#ffffff', [30, 22]), (p, n, o) => { const r = Math.hypot(p.x - s * 2.5, p.y - 3); o.copy(L).lerp(D, step(0.1, 0.7, Math.sin(r * 5.2)) * 0.75); if (r > 3.3) o.copy(D); });
      return [
        loft([...(sit ? [[-15, 0.6, 0.2, 0.2], [-12.8, 0.4, 4, 3.4], [-8, 0, 6.4, 5.9], [-3, 0, 6.7, 6.2]] : [[-10.5, 0.6, 0.2, 0.2], [-7.5, 0.5, 3.4, 2.8], [-3, 0, 6.4, 5.9]]), [0.8, 0.4, 6.8, 6.4], [3.4, 1.8, 7, 6.6], [6.2, 2.4, 6.5, 6.2], [8, 2.5, 4.6, 4.4], [8.8, 2.5, 0.2, 0.2]], (p, n, o) => {
          o.copy(B).lerp(L, step(0.1, -0.4, n.y) * 0.7); if (noise(p.x * 1.5, p.y * 1.5, p.z * 0.45 + 8) > 0.6) o.lerp(D, 0.7); bars(o, p, D, 0.22, 2); mottle(o, p); // long dark streaks
        }, { sides: 18, steps: 5, tiles: 7 }),
        disc(-1), disc(1), ...[-1, 1].map((s) => ball([0.75, 2, 0.7], [0, 0, 0], '#ffffff', [9, 7]).rotateZ(s * 0.42).translate(s * 0.95, 3.7, 8.9)), // the white cross between its eyes
        ...eyes(2.4, 3, 8.5, 1.05, '#ffd21f', 0.5, [0.06, 0.02, 1]), loft([[8.6, 2.3, 0.75, 0.9], [9.9, 1.5, 0.6, 0.8], [10.2, 0.1, 0.05, 0.05]], flat('#f0c22e'), { sides: 7, steps: 2 }),
        ball([0.9, 0.9, 0.7], [0, -0.7, 8.6], '#23252c', [8, 6]), ...[-1, 1].map((s) => ball([1.7, 0.6, 0.7], [s * 2.1, -1.1, 8.2], '#ffffff', [9, 6])), // its bow tie
        tail(6, sit ? -12.5 : -7.5, 8, 0.8, 2, '#8d9096', '#4b4e56'), ...(sit ? folded(6, 0.8, -15.5, 0, 4.2, '#8d9096', '#4b4e56') : []), ...crown(7.6, 4.2, 2.2),
      ];
    },
  },
  knight: {
    flap: 10, amp: 0.65, sit: [0.7, 1.5, 5, 1.2], stand: [1.8, 1.2, -2, -5.6, 0.55, '#c9d0da', 2.2], wing: { ...TEAM_SHAPES.robin.wing, span: 16, x: 4 },
    shape(sit) {
      const T = C('#c4ccd8'), D = C('#8e99aa'), G = C('#ffc414'), R = C('#ff5a1f'), steel = (p, n, o) => o.copy(D).lerp(T, step(-0.4, 0.7, n.y));
      return [
        ...TEAM_SHAPES.robin.shape(false),
        loft([[-3.2, -0.2, 4.9, 4.7], [-2.7, -0.2, 5.6, 5.45], [0, 0, 5.8, 5.65], [2.4, 0.4, 5.6, 5.5], [3, 0.6, 5, 4.9]], (p, n, o) => { // a breastplate, with a red shield edged in gold
          steel(p, n, o); const k = Math.abs(p.x) / 2.7 + Math.max(0, -p.z) * 0.25; if (p.y < 0) o.lerp(G, step(1.25, 1.15, k)).lerp(R, step(0.95, 0.85, k)); if (p.z < -2.3 || p.z > 2.2) o.copy(G);
        }, { sides: 40, steps: 7 }),
        ...[-1, 1].flatMap((s) => [paint(ball([1.7, 1.9, 2.5], [s * 5.1, 2.1, 1], '#fff', [14, 10]), steel), ball([0.5, 0.5, 0.5], [s * 6.7, 2.6, 1.2], '#ffc414', [7, 5])]),
        paint(ball([4.35, 2.7, 3.6], [0, 4.7, 3.7], '#fff', [20, 14]), (p, n, o) => { steel(p, n, o); if (p.y < 4.6) o.copy(G); }), // helmet
        ...(sit ? folded(5.9, 0.4, -9, 1.5, 2.7, '#a77a4c', '#5e3f22') : []), ...crown(6.7, 4, 2),
      ];
    },
  },
  scarlet: {
    flap: 3.8, amp: 0.5, sit: [0, 90, 99, 0], tall: true, wing: { ...TEAM_SHAPES.flamingo.wing, span: 26, arm: '#ff5a3a', long: '#f0331f', tip: '#1f1a22' },
    shape(sit) {
      const red = (g) => { const c = g.attributes.color; for (let i = 0; i < c.count; i++) { const r = c.getX(i), q = c.getY(i), b = c.getZ(i); if (r > 0.35 && b > q * 1.15) c.setXYZ(i, r * 0.95, q * 0.3, b * 0.1); } return g; }; // its pinks turned scarlet
      return [...TEAM_SHAPES.flamingo.shape(sit).map(red), ...(sit ? crown(18.3, 10.4, 1.35) : crown(4.2, 20, 1.45))];
    },
  },
  fisher: {
    flap: 12, amp: 0.65, sit: [0.8, 0.8, 4, 1.2], stand: [1.5, 0.4, -2.4, -4.6, 0.5, '#f0452e', 2], wing: { span: 15, chord: 7.5, y: 0.8, z: 0, arm: '#1187c9', long: '#1a6fb5', tip: '#0f4a86', bars: '#3fc6ea', fingers: 4 },
    shape(sit) {
      const B = C('#1583c8'), S = C('#35d0f2'), O = C('#ff8420'), W = C('#ffffff');
      return [
        loft([[-6.4, 0.7, 0.2, 0.2], [-5, 0.5, 2.3, 2], [-1.6, -0.2, 4.5, 4.4], [1.4, 0.4, 4.5, 4.5], [4, 2, 4.4, 4.3], [7, 2.8, 4, 3.8], [9.2, 2.7, 2.4, 2.3], [10, 2.6, 0.2, 0.2]], (p, n, o) => {
          const side = Math.abs(p.x); o.copy(B);
          if (p.z < 3) { o.lerp(S, step(1.7, 0.9, side) * step(0.3, 0.7, n.y)); o.lerp(O, step(0.15, -0.15, n.y)); } // a bright stripe down its back, orange underneath
          else {
            if (noise(p.x * 2.4, p.y * 2.4, p.z * 2.4 + 3) > 0.62 && p.y > 3) o.copy(S); // spangled cap
            if (p.y < 1.4) o.copy(p.z > 4.6 ? W : O); // white chin
            if (p.y > 1.4 && p.y < 3.5 && p.z > 5.6) o.copy(O); if (p.y > 1.2 && p.y < 4 && p.z <= 5.6 && p.z > 3.7 && side > 2) o.copy(W); // orange cheek, white patch behind it
          }
          mottle(o, p);
        }, { sides: 18, steps: 6, tiles: 5, scale: 5 }),
        loft([[8.8, 2.7, 1.15, 1.2], [12, 2.5, 0.85, 0.9], [16.5, 2.2, 0.4, 0.42], [19, 2, 0.04, 0.04]], (p, n, o) => o.set(n.y < -0.2 ? '#e2562c' : '#26222b'), { sides: 8, steps: 2 }),
        ...eyes(3, 4, 7.6, 1.05, '#1a1416', 0.6), tail(4, -4.8, 4, 0.6, 1.4, '#1a78bd', '#0f4a86', 0.6), ...(sit ? folded(4, 0.8, -8, 2.6, 2.9, '#1390d2', '#0f4f90') : []), ...crown(6.4, 5.6, 1.85),
      ];
    },
  },
};
// Golden ones: every colour swapped for a gold of the same lightness, on a shinier coat. Dark eyes and beak tips stay dark enough to read.
const SHADES = [[0, '#2a1604'], [0.18, '#8a4f06'], [0.45, '#e09a12'], [0.72, '#ffc92e'], [1, '#fff1b4']].map(([k, c]) => [k, C(c)]);
function gild(g) {
  const src = g.attributes.color, col = new Float32Array(src.array.length), o = new THREE.Color();
  for (let i = 0; i < src.count; i++) {
    const l = Math.sqrt(0.3 * src.getX(i) + 0.59 * src.getY(i) + 0.11 * src.getZ(i)); let j = 1; while (j < SHADES.length - 1 && SHADES[j][0] < l) j++;
    o.copy(SHADES[j - 1][1]).lerp(SHADES[j][1], Math.min(1, (l - SHADES[j - 1][0]) / (SHADES[j][0] - SHADES[j - 1][0]))).toArray(col, i * 3);
  }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3)); return g;
}
let coat = null;
const shiny = () => (coat ||= Object.assign(new THREE.MeshPhongMaterial({ vertexColors: true, map: featherMap(), side: THREE.DoubleSide, specular: '#fff0b0', shininess: 38, emissive: '#5a3200', emissiveIntensity: 0.35 }), { userData: { join: true } }));
export const ROYAL_FEET = { eagle: 5.9, kite: 5.6, snowy: 5.9, barn: 6.1, falcon: 5.7, fisher: 4.9, harpy: 5.9, grey: 5.9, knight: 5.9, scarlet: 6.3 }; // how far below its middle a perched one's feet are
// One ready to fly at the head of a flock, which can also land with it (see canLand).
export function royalFlyer(sp, gold) { return canLand(royalModel(sp, gold, false), '', royalModel(sp, gold).body.children[0]); }
// sp: which kind (ROYALS in royal.js). gold: a golden one. perched: sitting with its wings folded, otherwise ready to fly.
export function royalModel(sp, gold = false, perched = true) {
  const kind = ROYAL[sp] ? sp : 'eagle';
  return gold ? birdOf(ROYAL[kind], `royal:${kind}:gold`, perched, shiny(), gild) : birdOf(ROYAL[kind], `royal:${kind}`, perched);
}
