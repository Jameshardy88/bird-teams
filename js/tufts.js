// Grass, daisies and pebbles on the ground close to you, for when you're zoomed in. They stay put as you walk: each spot
// of land always grows the same thing. They shrink away with distance, so they never pop in, and none grow under your feet.
import * as THREE from '../vendor/three.module.min.js';

const REACH = 78, STEP = 4.4, MOVE = 6; // metres: how far out, the gap between spots, and how far you walk before it's topped up
const FROM_ZOOM = 17.2, FULL_ZOOM = 17.9;
const hash = (x, y) => { let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };

function shape(tris) { // [[x, y, z, colour] x 3], all lit as if they were flat ground
  const p = [], c = [], n = []; for (const t of tris) for (const [x, y, z, col] of t) { p.push(x, y, z); const k = new THREE.Color(col); c.push(k.r, k.g, k.b); n.push(0, 1, 0); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); return g;
}
const blade = (a, lean, h, w, lo, hi) => { const s = Math.sin(a), k = Math.cos(a), b = 0.16; return [[k * b - s * w, 0, s * b + k * w, lo], [k * b + s * w, 0, s * b - k * w, lo], [k * (b + lean), h, s * (b + lean), hi]]; };
const GRASS = shape(Array.from({ length: 7 }, (_, i) => blade(i * 2.4, 0.22 + (i % 3) * 0.16, 0.5 + ((i * 5) % 4) * 0.12, 0.17, '#93c862', i % 2 ? '#c9ea8f' : '#b2dd78')));
const daisy = (x, z, h, r) => { const out = [blade(0, 0, h, 0.05, '#93c862', '#a9d673').map(([a, b, c, d]) => [a + x - 0.16, b, c + z, d])]; for (let i = 0; i < 6; i++) { const a = (i / 6) * 6.283, b = a + 0.5, m = a - 0.5; out.push([[x, h, z, '#ffd24d'], [x + Math.cos(m) * r, h + 0.05, z + Math.sin(m) * r, '#ffffff'], [x + Math.cos(b) * r, h + 0.05, z + Math.sin(b) * r, '#ffffff']]); } return out; };
const DAISY = shape([...daisy(0, 0, 0.62, 0.24), ...daisy(0.55, 0.3, 0.42, 0.2), ...daisy(-0.35, 0.5, 0.5, 0.2)]);
const PEBBLE = (() => { const g = new THREE.IcosahedronGeometry(0.4, 0).scale(1.3, 0.6, 1).translate(0, 0.12, 0), n = g.attributes.position.count; g.setAttribute('color', new THREE.Float32BufferAttribute(new Array(n * 3).fill(1), 3)); return g; })();
const STONES = ['#cbbfa8', '#b9b2a6', '#d9cdb4', '#a8a59e'].map((c) => new THREE.Color(c)), GREENS = ['#ffffff', '#e6f7cf', '#f4ffd9', '#d6ecc0'].map((c) => new THREE.Color(c));

export class Tufts {
  constructor(scene, wind) {
    this.u = { uTuftAt: { value: new THREE.Vector2() }, uTuftK: { value: 0 }, uTuftSnow: { value: 0 }, uWind: wind };
    const max = Math.ceil((2 * REACH / STEP) ** 2);
    const mat = (sways) => {
      const m = new THREE.MeshLambertMaterial({ vertexColors: true, side: sways ? THREE.DoubleSide : THREE.FrontSide, flatShading: false });
      m.onBeforeCompile = (sh) => {
        Object.assign(sh.uniforms, this.u);
        sh.vertexShader = 'uniform vec2 uTuftAt; uniform float uTuftK, uWind;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
          vec2 tfAt = instanceMatrix[3].xz; float tfD = distance(tfAt, uTuftAt);
          transformed *= uTuftK * smoothstep(${REACH}.0, ${REACH * 0.55}, tfD) * smoothstep(5.0, 9.0, tfD);
          ${sways ? 'transformed.x += sin(uWind * 1.7 + tfAt.x * 0.21 + tfAt.y * 0.13) * 0.13 * position.y * position.y;' : ''}`);
        sh.fragmentShader = 'uniform float uTuftSnow;\n' + sh.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.9, 0.93, 0.96), uTuftSnow * 0.85);')
          .replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nnormal = normalize(vNormal);'); // lit like the ground, from whichever side you see it
      };
      m.customProgramCacheKey = () => 'tufts' + sways; return m;
    };
    this.meshes = [[GRASS, true], [DAISY, true], [PEBBLE, false]].map(([g, sways]) => { const m = new THREE.InstancedMesh(g, mat(sways), max); m.count = 0; m.frustumCulled = false; m.receiveShadow = true; scene.add(m); return m; });
  }
  // Something changed underneath (houses, roads or the point the world is measured from): place them again.
  // land(x, z): what's at this spot, in the 3D world's metres: 0 nothing may grow, 1 open ground, 2 the edge of a road or path.
  setLand(land) { this.land = land; this.at = null; }
  frame(x, z, zoom, on, snow) {
    const k = on && this.land ? Math.max(0, Math.min(1, (zoom - FROM_ZOOM) / (FULL_ZOOM - FROM_ZOOM))) * (1 - snow) : 0;
    for (const m of this.meshes) m.visible = k > 0.02 && m.count > 0;
    this.u.uTuftAt.value.set(x, z); this.u.uTuftK.value = k; this.u.uTuftSnow.value = snow;
    if (k > 0.02 && (!this.at || Math.hypot(x - this.at[0], z - this.at[1]) > MOVE)) this.place(x, z);
  }
  place(x, z) {
    this.at = [x, z]; const n = [0, 0, 0], M = new THREE.Matrix4(), q = new THREE.Quaternion(), v = new THREE.Vector3(), s = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0), R = REACH + MOVE;
    for (let i = Math.floor((x - R) / STEP); i <= (x + R) / STEP; i++) for (let j = Math.floor((z - R) / STEP); j <= (z + R) / STEP; j++) {
      const h = hash(i, j); if (h > 0.62) continue;
      const px = (i + hash(i + 7, j)) * STEP, pz = (j + hash(i, j + 7)) * STEP; if (Math.hypot(px - x, pz - z) > R) continue;
      const land = this.land(px, pz); if (!land) continue;
      const kind = land === 2 ? (h < 0.3 ? 2 : 0) : h < 0.05 ? 2 : h < 0.13 ? 1 : 0, r = hash(i + 3, j + 5), big = kind === 2 ? 0.9 + r * 1.1 : kind === 1 ? 2.1 + r * 0.8 : 1.5 + r * 1.3, m = this.meshes[kind];
      M.compose(v.set(px, 0.04, pz), q.setFromAxisAngle(up, r * 40), s.setScalar(big)); m.setMatrixAt(n[kind], M);
      m.setColorAt(n[kind]++, (kind === 2 ? STONES : kind === 0 ? GREENS : GREENS.slice(0, 1))[Math.floor(r * 97) % (kind === 1 ? 1 : 4)]);
    }
    this.meshes.forEach((m, k) => { m.count = n[k]; m.visible = n[k] > 0; m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; });
  }
}
