// 3D models on the map: you, outposts and nests. Built from simple shapes with three.js,
// drawn inside the MapLibre map so they tilt and turn with it.
import * as THREE from '../vendor/three.module.min.js';
import { EMBLEM } from './art.js?v=12';

const g = {
  box: new THREE.BoxGeometry(1, 1, 1),
  cyl: new THREE.CylinderGeometry(1, 1, 1, 10),
  cyl6: new THREE.CylinderGeometry(1, 1, 1, 6),
  cone: new THREE.ConeGeometry(1, 1, 8),
  ball: new THREE.SphereGeometry(1, 12, 9),
  octa: new THREE.OctahedronGeometry(1),
  rock: new THREE.DodecahedronGeometry(1),
  disc: new THREE.CircleGeometry(1, 24),
};
const star = (() => {
  const s = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 ? 0.45 : 1, a = (i / 10) * Math.PI * 2 - Math.PI / 2;
    i ? s.lineTo(Math.cos(a) * r, Math.sin(a) * r) : s.moveTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  return new THREE.ExtrudeGeometry(s, { depth: 0.35, bevelEnabled: false }).translate(0, 0, -0.17);
})();

const mats = new Map();
function mat(color, extra = {}) {
  const key = color + JSON.stringify(extra);
  if (!mats.has(key)) mats.set(key, new THREE.MeshLambertMaterial({ color, flatShading: true, ...extra }));
  return mats.get(key);
}
const shadowMat = new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.22, depthWrite: false });

function part(geom, material, [sx, sy, sz], [x, y, z] = [0, 0, 0], parent) {
  const m = new THREE.Mesh(geom, material);
  m.scale.set(sx, sy, sz); m.position.set(x, y, z);
  if (parent) parent.add(m);
  return m;
}
function shadow(parent, r) {
  const m = part(g.disc, shadowMat, [r, r, 1], [0, 0.3, 0], parent);
  m.rotation.x = -Math.PI / 2; m.renderOrder = -1;
  return m;
}

// Team flag textures: a swallowtail banner in the team colour with its bird on it.
const flagTex = new Map();
function flagTexture(team, color) {
  const key = team + color;
  if (flagTex.has(key)) return flagTex.get(key);
  const c = document.createElement('canvas'); c.width = 128; c.height = 144;
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="128" height="144" viewBox="0 0 128 144">
    <path d="M6 4 L122 4 L122 140 L64 112 L6 140 Z" fill="${color}" stroke="#fff8e7" stroke-width="7" stroke-linejoin="round"/>
    <circle cx="64" cy="58" r="34" fill="rgba(255,248,231,.9)"/>
    <g transform="translate(34 28) scale(1.5)">${EMBLEM[team] || EMBLEM.pigeon}</g></svg>`;
  const img = new Image();
  img.onload = () => { c.getContext('2d').drawImage(img, 0, 0); tex.needsUpdate = true; };
  img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  const m = new THREE.MeshLambertMaterial({ map: tex, side: THREE.DoubleSide, alphaTest: 0.5, transparent: false });
  flagTex.set(key, m);
  return m;
}
function flag(parent, team, color, w, h, [x, y, z]) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), flagTexture(team, color));
  m.scale.set(w, h, 1); m.position.set(x, y, z);
  parent.add(m);
  return m;
}

// The little spinning thing over an outpost that says what it gives.
function token(res, kind) {
  const t = new THREE.Group();
  if (kind === 'defence') {
    const s = part(g.cyl6, mat('#7c8a99'), [9, 2.4, 9], [0, 0, 0], t); s.rotation.x = Math.PI / 2;
    part(g.cyl6, mat('#e0a43a'), [5, 2.8, 5], [0, 0, 0], t).rotation.x = Math.PI / 2;
  } else if (res === 'wood') {
    for (const [y, c] of [[-3.5, '#a0612b'], [3.5, '#c98a4a']]) part(g.cyl, mat(c), [3.6, 16, 3.6], [0, y, 0], t).rotation.z = Math.PI / 2;
  } else if (res === 'grain') {
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2, x = Math.cos(a) * 2.2, z = Math.sin(a) * 2.2;
      part(g.cyl, mat('#c9961a'), [0.8, 14, 0.8], [x * 0.5, 0, z * 0.5], t).rotation.set(z * 0.06, 0, -x * 0.06);
      part(g.ball, mat('#f2c94c'), [2, 4, 2], [x, 7, z], t);
    }
  } else if (res === 'stone') {
    part(g.rock, mat('#b6c0cc'), [7, 6, 7], [0, 0, 0], t);
    part(g.rock, mat('#94a3b8'), [4, 3.5, 4], [5, -2.5, 3], t);
  } else if (res === 'diamonds') {
    part(g.octa, mat('#c9f3ff', { emissive: '#3aa9d6', emissiveIntensity: 0.35 }), [7, 10, 7], [0, 0, 0], t);
  } else return null;
  return t;
}

function bannerModel({ team, color, res, kind }) {
  const o = new THREE.Group();
  shadow(o, 26);
  part(g.cyl, mat('#9c958c'), [22, 8, 22], [0, 4, 0], o);
  part(g.cyl, mat('#cfc9bf'), [17, 6, 17], [0, 11, 0], o);
  part(g.cyl, mat('#6b4423'), [1.6, 72, 1.6], [0, 50, 0], o);
  part(g.box, mat('#6b4423'), [38, 3, 3], [0, 84, 0], o);
  part(g.ball, mat('#e0a43a'), [3.4, 3.4, 3.4], [0, 89, 0], o);
  const f = flag(o, team, color, 34, 38, [0, 63.5, 1.6]);
  const t = token(res, kind);
  if (t) { t.position.set(0, 106, 0); o.add(t); }
  return { group: o, spin: t, sway: f };
}

function castleModel({ team, color, main }) {
  const o = new THREE.Group();
  shadow(o, 36);
  part(g.cyl, mat('#8fb35a'), [32, 2, 32], [0, 1, 0], o);
  const wall = mat('#e4dccd'), tower = mat('#d3cabb'), roof = mat(color);
  part(g.box, wall, [32, 34, 32], [0, 19, 0], o);
  for (const x of [-12, -4, 4, 12]) for (const z of [-16, 16]) part(g.box, wall, [5, 5, 3], [x, 38, z], o);
  for (const z of [-4, 4]) for (const x of [-16, 16]) part(g.box, wall, [3, 5, 5], [x, 38, z], o);
  for (const x of [-18, 18]) for (const z of [-18, 18]) {
    part(g.cyl, tower, [7.5, 46, 7.5], [x, 25, z], o);
    part(g.cone, roof, [10, 16, 10], [x, 56, z], o);
  }
  part(g.box, mat('#6b4423'), [11, 16, 1.5], [0, 10, 16.4], o);
  part(g.box, mat('#4a3424'), [5, 7, 1.5], [0, 28, 16.4], o);
  part(g.cyl, mat('#4a3424'), [0.9, 32, 0.9], [0, 52, 0], o);
  const f = flag(o, team, color, 20, 22, [10.5, 56, 0]);
  let spin = null;
  if (main) {
    spin = part(star, mat('#f5c400', { emissive: '#8a6200', emissiveIntensity: 0.4 }), [9, 9, 9], [0, 82, 0], o);
  }
  return { group: o, spin, sway: f };
}

function personModel(color) {
  const o = new THREE.Group();
  shadow(o, 13);
  const skin = mat('#f2c29b'), jeans = mat('#3b4a5e'), shoe = mat('#2b211a'), top = mat(color);
  const legs = [];
  for (const x of [-4, 4]) {
    const hip = new THREE.Group(); hip.position.set(x, 24, 0); o.add(hip);
    part(g.box, jeans, [6, 20, 6], [0, -10, 0], hip);
    part(g.box, shoe, [6.5, 4, 9], [0, -21, 1.2], hip);
    legs.push(hip);
  }
  part(g.box, top, [18, 22, 11], [0, 35, 0], o);
  part(g.box, mat('#8a5a2b'), [13, 15, 5], [0, 36, -7.5], o); // backpack
  part(g.box, mat('#6b4423'), [13, 2, 5.5], [0, 40, -7.6], o);
  const arms = [];
  for (const x of [-11.5, 11.5]) {
    const sh = new THREE.Group(); sh.position.set(x, 44, 0); o.add(sh);
    part(g.box, top, [5, 18, 5], [0, -8, 0], sh);
    part(g.box, skin, [4.5, 4, 4.5], [0, -18.5, 0], sh);
    arms.push(sh);
  }
  part(g.ball, skin, [8.5, 9, 8.5], [0, 55, 0], o);
  part(g.ball, mat('#5a3418'), [9, 7, 9.2], [0, 58.5, -1.5], o); // hair
  part(g.box, mat('#2b211a'), [1.6, 1.6, 1], [-3, 55.5, 8.1], o); // eyes
  part(g.box, mat('#2b211a'), [1.6, 1.6, 1], [3, 55.5, 8.1], o);
  return { group: o, legs, arms };
}

export class World3D {
  constructor(map) {
    this.map = map;
    this.items = new Set();
    this.origin = null;
    this.scene = new THREE.Scene();
    this.scene.add(new THREE.HemisphereLight(0xfff6e0, 0x6f8f4a, 1.9));
    const sun = new THREE.DirectionalLight(0xffffff, 1.6); sun.position.set(-0.6, 1, 0.8); this.scene.add(sun);
    this.camera = new THREE.Camera();
    this.clock = new THREE.Clock();
    const self = this;
    this.layer = {
      id: 'models', type: 'custom', renderingMode: '3d',
      onAdd(m, gl) {
        self.renderer = new THREE.WebGLRenderer({ canvas: m.getCanvas(), context: gl, antialias: true });
        self.renderer.autoClear = false;
      },
      render(gl, arg) {
        if (!self.origin) return;
        const matrix = arg?.defaultProjectionData?.mainMatrix || arg;
        const o = self.origin, s = o.meterInMercatorCoordinateUnits();
        const l = new THREE.Matrix4().makeTranslation(o.x, o.y, o.z).scale(new THREE.Vector3(s, -s, s))
          .multiply(new THREE.Matrix4().makeRotationX(Math.PI / 2));
        self.camera.projectionMatrix = new THREE.Matrix4().fromArray(matrix).multiply(l);
        self.camera.projectionMatrixInverse.copy(self.camera.projectionMatrix).invert();
        // Models keep roughly the same size on screen at any zoom, like in other map games.
        const px = 1 / (512 * 2 ** self.map.getZoom() * s);
        const t = self.clock.getElapsedTime();
        for (const it of self.items) it.frame(px, t);
        self.renderer.resetState();
        self.renderer.render(self.scene, self.camera);
        self.map.triggerRepaint();
      },
    };
  }
  local(lat, lng) {
    if (!this.origin) this.origin = maplibregl.MercatorCoordinate.fromLngLat([lng, lat], 0);
    const c = maplibregl.MercatorCoordinate.fromLngLat([lng, lat], 0), s = this.origin.meterInMercatorCoordinateUnits();
    return [(c.x - this.origin.x) / s, (c.y - this.origin.y) / s];
  }
  add(kind, opts, [lat, lng]) {
    const self = this;
    const model = kind === 'person' ? personModel(opts.color) : kind === 'castle' ? castleModel(opts) : bannerModel(opts);
    const root = new THREE.Group(); root.add(model.group); this.scene.add(root);
    let heading = 0, target = 0, walking = false, phase = Math.random() * 6;
    const size = opts.size || 1;
    const it = {
      setLatLng([la, ln]) { const [x, z] = self.local(la, ln); root.position.set(x, 0, z); },
      faceToward([la, ln]) {
        const [x, z] = self.local(la, ln);
        const dx = x - root.position.x, dz = z - root.position.z;
        if (Math.hypot(dx, dz) > 0.5) target = Math.atan2(dx, dz);
      },
      setWalking(v) { walking = v; },
      remove() { self.scene.remove(root); self.items.delete(it); },
      frame(px, t) {
        root.scale.setScalar(px * size);
        if (model.spin) { model.spin.userData.y ??= model.spin.position.y; model.spin.rotation.y = t * 1.4 + phase; model.spin.position.y = model.spin.userData.y + Math.sin(t * 2 + phase) * 2; }
        if (model.sway) model.sway.rotation.y = Math.sin(t * 1.3 + phase) * 0.18;
        if (model.legs) {
          let d = target - heading; d = Math.atan2(Math.sin(d), Math.cos(d));
          heading += d * 0.15; model.group.rotation.y = heading;
          const a = walking ? Math.sin(t * 9) * 0.6 : 0;
          model.legs[0].rotation.x = a; model.legs[1].rotation.x = -a;
          model.arms[0].rotation.x = -a * 0.8; model.arms[1].rotation.x = a * 0.8;
          model.group.position.y = walking ? Math.abs(Math.sin(t * 9)) * 1.5 : 0;
        }
      },
    };
    this.items.add(it);
    it.setLatLng([lat, lng]);
    return it;
  }
}
