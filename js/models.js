// 3D models on the map: you, outposts and nests. Built from simple shapes with three.js,
// drawn inside the MapLibre map so they tilt and turn with it.
import * as THREE from '../vendor/three.module.min.js';
import { towerPatrol, ambushPatrol, mobPatrol } from './patrols.js?v=331';
import { buildCharacter, animateCharacter, nightLight } from './character.js?v=331';
import { teamCloth } from './art.js?v=331';
import { crown, trunk, leafMap, outpostScene, outpostPile, outpostToken, joinUp, joinSame } from './scenery.js?v=331';
import { statueFigure, scarecrowFigure, towerRoof, archDoor, thatchRoof, heap, barrel, barrow } from './figures.js?v=331';
import { birdModel, canLand, settle } from './birdshapes.js?v=331';
import { royalFlyer, royalModel, ROYAL_FEET } from './royalshapes.js?v=331';
export { birdModel };
import { buildHouses, setHouseNight } from './houses.js?v=331';
import { hazy, hazeLandmark, hazeLight, FOOT_MIST, HazeSheet, setHaze, setHazeEdge, setPeep } from './haze.js?v=331';
import { TEAMS, PIGEON_COLOR } from './rules.js?v=331';
import { ReachRipples } from './reach.js?v=331';
import { Heavens } from './heavens.js?v=331';
import { Tufts } from './tufts.js?v=331';
import { nestTreeModel } from './nesttree.js?v=331';
import { skyModel, skyIdle } from './skyscene.js?v=331';
import { KINDS, landmark } from './landmarks.js?v=331';
import { campMapModel } from './campscene.js?v=331';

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

// Daylight for every 3D scene: a warm sun, with a cooler sky filling the shaded sides and green light bouncing up off the grass.
export const DAY = { sun: '#ffdf9f', sky: '#ecedf2', grass: '#9a9a5c', power: 2.75, fill: 1.4 };
const mats = new Map();
// Every model colour is softened a little towards a warm, muted storybook palette.
const WARM = new THREE.Color('#e8d3a8');
function grade(color) {
  const c = new THREE.Color(color), hsl = {};
  c.getHSL(hsl); c.setHSL(hsl.h, hsl.s * 0.72, hsl.l);
  return c.lerp(WARM, 0.12);
}
// Colours that mean wood: these pieces get grain, boards or bark when a model is joined up (scenery.js).
const WOODS = new Set('#8a5a2b #6b4423 #7a5232 #8a6238 #a67c48 #6f4c2a #b98a54 #c79a62 #7a4f2b #9a6a3a #9a6a3c #b07a42 #b07a44 #5b3a24 #a8784a #8a5a35 #b89a6a #c89a62 #e9d3a6'.split(' '));
const STONES = new Set('#e6dccb #b9ad98 #d9cfbd #b3a78f #cfc9bf #cfc4ad #b9ad94 #d8ccb0 #bfb093'.split(' '));
const BARKS = new Set(['#7a5636', '#5f4229', '#5b4129', '#6b4a2b']);
const boards = (color) => mat(color, { userData: { wood: 1 } }); // boards in any colour, for painted roofs
function mat(color, extra = {}) {
  const key = color + JSON.stringify(extra);
  if (!mats.has(key)) { const m = new THREE.MeshLambertMaterial({ color: grade(color), flatShading: true, ...extra }); if (WOODS.has(color)) m.userData.wood = 1; else if (BARKS.has(color)) m.userData.wood = 2; else if (STONES.has(color)) m.userData.wood = 3; mats.set(key, m); }
  return mats.get(key);
}
const leafMats = new Map(); // leaves shaded by the colours painted on the shape
// fine: with little leaves drawn on, for trees you see up close
const leafy = (c, fine = false) => { const k = c + fine; if (!leafMats.has(k)) leafMats.set(k, new THREE.MeshLambertMaterial({ color: c, vertexColors: true, map: fine ? leafMap() : null, userData: { join: true } })); return leafMats.get(k); };
// Window glass: dark by day, lit from inside whenever the floodlights are on.
const win = (color) => mat(color, { name: 'window' });
// Round pictures for the ground under things. They fade away at the rim, so nothing ends in a hard edge.
function roundPic(draw, size = 256) {
  const c = document.createElement('canvas'); c.width = c.height = size; const x = c.getContext('2d'); let k = 7;
  draw(x, size / 2, () => ((k = (k * 16807) % 2147483647) / 2147483647));
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
const fade = (x, m, r, stops) => { const f = x.createRadialGradient(m, m, 0, m, m, r); for (const [at, c] of stops) f.addColorStop(at, c); x.fillStyle = f; x.fillRect(0, 0, m * 2, m * 2); };
const shadowMat = new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.32, depthWrite: false,
  map: roundPic((x, m) => fade(x, m, m, [[0, 'rgba(255,255,255,1)'], [0.45, 'rgba(255,255,255,.85)'], [0.75, 'rgba(255,255,255,.32)'], [1, 'rgba(255,255,255,0)']]), 128) });
// Grass that thins out into the land around: solid under the model, then patches, then loose tufts.
const skirtMat = new THREE.MeshLambertMaterial({ transparent: true, depthWrite: false, userData: { flat: true }, map: roundPic((x, m, q) => {
  fade(x, m, m * 0.86, [[0, 'rgba(158,200,108,.95)'], [0.5, 'rgba(158,200,108,.85)'], [0.78, 'rgba(164,200,112,.4)'], [1, 'rgba(170,200,116,0)']]);
  for (let i = 0; i < 60; i++) { const a = q() * 6.283, d = m * (0.5 + q() * 0.3), r = m * (0.06 + q() * 0.1), X = m + Math.cos(a) * d, Y = m + Math.sin(a) * d, f = x.createRadialGradient(X, Y, 0, X, Y, r); f.addColorStop(0, 'rgba(146,192,96,.5)'); f.addColorStop(1, 'rgba(146,192,96,0)'); x.fillStyle = f; x.fillRect(X - r, Y - r, r * 2, r * 2); }
  x.lineCap = 'round'; x.lineWidth = m * 0.014;
  for (let i = 0; i < 230; i++) { const a = q() * 6.283, d = m * (0.5 + Math.sqrt(q()) * 0.42), X = m + Math.cos(a) * d, Y = m + Math.sin(a) * d; x.strokeStyle = ['rgba(116,170,74,.8)', 'rgba(136,186,88,.8)', 'rgba(186,220,134,.8)'][i % 3]; for (const b of [-0.5, 0, 0.5]) { const l = m * (0.03 + q() * 0.03); x.beginPath(); x.moveTo(X, Y); x.lineTo(X + Math.cos(a + b) * l, Y + Math.sin(a + b) * l); x.stroke(); } }
}) });
const SNOW_K = { value: 0 }; // it goes white with the land when it snows
skirtMat.onBeforeCompile = (sh) => { sh.uniforms.uSnowK = SNOW_K; sh.fragmentShader = 'uniform float uSnowK;\n' + sh.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\ndiffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.9, 0.94, 1.0), uSnowK * 0.85);'); };
skirtMat.customProgramCacheKey = () => 'skirt';
// A patch of paving, sand or lawn round a landmark, with a worn, uneven rim.
let patchPic = null; const patches = new Map();
function patchMat(color) {
  patchPic ||= roundPic((x, m, q) => {
    x.fillStyle = '#000'; x.fillRect(0, 0, m * 2, m * 2);
    fade(x, m, m, [[0, 'rgba(255,255,255,1)'], [0.7, 'rgba(255,255,255,1)'], [0.84, 'rgba(255,255,255,.5)'], [0.97, 'rgba(255,255,255,0)']]);
    for (let i = 0; i < 90; i++) { const a = q() * 6.283, d = m * (0.74 + q() * 0.16), r = m * (0.03 + q() * 0.06); x.fillStyle = i % 2 ? 'rgba(255,255,255,.3)' : 'rgba(0,0,0,.3)'; x.beginPath(); x.arc(m + Math.cos(a) * d, m + Math.sin(a) * d, r, 0, 6.283); x.fill(); }
  });
  if (!patches.has(color)) patches.set(color, new THREE.MeshLambertMaterial({ color: grade(color), alphaMap: patchPic, transparent: true, depthWrite: false, userData: { flat: true } }));
  return patches.get(color);
}

function part(geom, material, [sx, sy, sz], [x, y, z] = [0, 0, 0], parent) {
  const m = new THREE.Mesh(geom, material);
  m.scale.set(sx, sy, sz); m.position.set(x, y, z);
  if (parent) parent.add(m);
  return m;
}
function shadow(parent, r) {
  const big = r >= 22 && parent.userData.shade; if (big) { const k = Math.max(r, big.scale.x); big.scale.set(k, k, 1); return big; } // one is enough
  const m = part(g.disc, shadowMat, [r, r, 1], [0, 0.3, 0], parent);
  m.rotation.x = -Math.PI / 2; m.renderOrder = -1;
  if (r >= 22) { // big things stand on a patch of grass too
    parent.userData.shade = m;
    const k = part(g.disc, skirtMat, [r * 1.45, r * 1.45, 1], [0, 0.2, 0], parent); k.rotation.x = -Math.PI / 2; k.rotation.z = r; k.renderOrder = -3;
  }
  return m;
}

// Team banners like the concept art: team-colour cloth, gold trim, the team's bird in a cream circle,
// a swallowtail end. The cloth ripples in the wind (done in the shader, so it's cheap).
const WIND = { value: 0 }, WIND_AMP = { value: 1 };
const flagGeom = new THREE.PlaneGeometry(1, 1, 10, 14);
const flagMats = new Map();
function shade(hex, f) {
  const c = new THREE.Color(hex); c.multiplyScalar(f); return '#' + c.getHexString();
}
function flagMaterial(team, color) {
  const key = team + color;
  if (flagMats.has(key)) return flagMats.get(key);
  // The same cloth as the ribbon and banners on your pages: the team's colour and pattern, with its bird in the middle.
  const c = document.createElement('canvas'); c.width = 240; c.height = 336;
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  const look = teamCloth(team), cloth = look?.rib || color, dark = shade(cloth, 0.62), k = 1.5;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="240" height="336" viewBox="0 0 160 224">
    <defs><linearGradient id="g" x1="0" x2="1"><stop offset="0" stop-color="${dark}" stop-opacity=".75"/><stop offset=".28" stop-color="${dark}" stop-opacity="0"/><stop offset=".45" stop-color="#fff" stop-opacity=".2"/><stop offset=".68" stop-color="${dark}" stop-opacity="0"/><stop offset="1" stop-color="${dark}" stop-opacity=".75"/></linearGradient>
    ${look ? `<pattern id="p" width="${look.w}" height="34" patternUnits="userSpaceOnUse" patternTransform="translate(4 8) scale(${k})">${look.pat}</pattern>` : ''}</defs>
    <path d="M8 6 L152 6 L152 216 L80 176 L8 216 Z" fill="${cloth}" stroke="${dark}" stroke-width="10" stroke-linejoin="round"/>
    ${look ? '<path d="M8 6 L152 6 L152 216 L80 176 L8 216 Z" fill="url(#p)" opacity=".75"/>' : ''}<path d="M8 6 L152 6 L152 216 L80 176 L8 216 Z" fill="url(#g)"/>
    <path d="M14 12 L146 12 L146 206 L80 169 L14 206 Z" fill="none" stroke="#fff0c4" stroke-width="3.5" stroke-linejoin="round"/>
    <circle cx="80" cy="88" r="47" fill="#6b3f12"/><circle cx="80" cy="87" r="46" fill="#e9b04a"/><circle cx="80" cy="87" r="40" fill="#fdf3dc"/></svg>`;
  const img = new Image(), bird = new Image();
  let ready; const whenReady = new Promise((r) => (ready = r)), done = (q) => new Promise((r) => { q.onload = () => r(true); q.onerror = () => r(false); });
  Promise.all([done(img), done(bird)]).then(([a, b]) => {
    const x = c.getContext('2d'); if (a) x.drawImage(img, 0, 0);
    if (b) { x.beginPath(); x.arc(120, 130.5, 60, 0, Math.PI * 2); x.clip(); x.drawImage(bird, 0, 0, 300, 300, 52, 66, 134, 134); }
    tex.needsUpdate = true; ready();
  });
  img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg); bird.src = `assets/birds/${look ? team : 'pigeon'}.webp`;
  const m = new THREE.MeshLambertMaterial({ map: tex, side: THREE.DoubleSide, alphaTest: 0.5 });
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uWind = WIND; sh.uniforms.uWindAmp = WIND_AMP;
    sh.vertexShader = 'uniform float uWind;\nuniform float uWindAmp;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      float hang = 1.0 - uv.y;                       // 0 at the bar it hangs from, 1 at the tail
      float seed = modelMatrix[3].x * 0.37 + modelMatrix[3].z * 0.23;
      float wave = sin(uWind * 2.6 + uv.y * 5.5 + seed) + 0.5 * sin(uWind * 4.1 + uv.x * 4.0 + uv.y * 3.0 + seed);
      // Ripple only outwards, away from the pole or wall behind it, so the flag never passes through it.
      transformed.z += (0.55 + 0.45 * wave / 1.5) * 0.07 * hang * uWindAmp;
      transformed.x += sin(uWind * 1.7 + seed) * 0.05 * hang * hang * uWindAmp;`);
  };
  m.userData.ready = whenReady;
  flagMats.set(key, m);
  return m;
}
function flag(parent, team, color, w, h, [x, y, z]) {
  const m = new THREE.Mesh(flagGeom, flagMaterial(team, color));
  m.scale.set(w, h, w); m.position.set(x, y, z);
  parent.add(m);
  return m;
}

// A flag hung from a crossbar: cream loops go over the bar and are sewn to the top of the cloth.
// bar: the height of the bar's middle; t: how thick the bar is.
const clothOf = (team, color) => teamCloth(team)?.rib || color;
function hung(parent, team, color, w, h, x, bar, t) {
  const z = t / 2 + 0.7, top = bar - t / 2 - t * 0.35, rope = mat('#fff3d6');
  for (const k of [-0.38, 0, 0.38]) part(g.box, rope, [w * 0.13, t * 1.7 + 1.6, z + t / 2 + 0.7], [x + k * w, bar - t * 0.2 - 0.4, (z - t / 2 - 0.1) / 2], parent).userData.loop = true;
  return flag(parent, team, color, w, h, [x, top - h / 2, z]);
}
// Bright, shiny gold for the strongest outposts, so they stand out from the wooden poles.
const shinyGold = new THREE.MeshPhongMaterial({ color: '#ffc61a', emissive: '#a86a00', emissiveIntensity: 0.3, specular: '#fff2b0', shininess: 70 });

// The little spinning thing over an outpost that says what it gives.
function token(res, kind) {
  const t = new THREE.Group();
  if (kind === 'defence') {
    const s = part(g.cyl6, mat('#7c8a99'), [9, 2.4, 9], [0, 0, 0], t); s.rotation.x = Math.PI / 2;
    part(g.cyl6, mat('#e0a43a'), [5, 2.8, 5], [0, 0, 0], t).rotation.x = Math.PI / 2;
  } else if (['wood', 'grain', 'stone', 'diamonds'].includes(res)) outpostToken(t, res);
  else return null;
  return t;
}

const prism = (() => {
  const sh = new THREE.Shape(); sh.moveTo(-0.5, 0); sh.lineTo(0.5, 0); sh.lineTo(0, 1); sh.lineTo(-0.5, 0);
  return new THREE.ExtrudeGeometry(sh, { depth: 1, bevelEnabled: false }).translate(0, 0, -0.5);
})();
const g4 = { spire: new THREE.ConeGeometry(1, 1, 4).rotateY(Math.PI / 4), obelisk: new THREE.CylinderGeometry(0.62, 1, 1, 4).rotateY(Math.PI / 4),
  dome: new THREE.SphereGeometry(1, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2) };

const EXTRA_LOOKS = ['postbox', 'phonebox', 'plaque', 'board', 'viewpoint', 'museum', 'manor', 'clock', 'well', 'cross', 'tree', 'mural', 'hall'];
// The team's banner on a pole in front of an outpost. It shows roughly how strong the place is, without a number:
// 0 can't tell (rolled up), 1 weak (a small pennant), 2 fair (a full banner), 3 strong (three banners),
// 4 very strong (three banners on golden poles, more birds than can defend at once).
export const strengthOf = (birds) => (birds >= 15 ? 4 : birds >= 8 ? 3 : birds >= 4 ? 2 : 1);
function banner(o, team, color, strength = 2, { x = 20, z = 18, scale = 1 } = {}) {
  // three banners are wide, so beside a building they stand further out and don't cover it
  const b = new THREE.Group(); b.position.set(x && strength >= 3 ? x + 15 : x, 0, z); b.scale.setScalar(scale); o.add(b);
  const gold = strength === 4 ? shinyGold : mat('#e0a43a'), wood = strength === 4 ? gold : mat('#6b4423');
  const beam = [22, 14, 22, 46, 46][strength], top = strength === 1 ? 40 : 50;
  part(g.cyl, wood, [strength === 4 ? 1.5 : 1.1, top, strength === 4 ? 1.5 : 1.1], [0, top / 2, 0], b);
  part(g.box, wood, [beam, 2, 2], [0, top - 1, 0], b);
  if (strength === 0) {
    part(g.cyl, mat(clothOf(team, color)), [2.6, 19, 2.6], [0, top - 4.5, 1.8], b).rotation.z = Math.PI / 2;
    for (const k of [-6, 6]) part(g.box, gold, [1.2, 6, 6], [k, top - 4.5, 1.8], b);
  } else hung(b, team, color, ...(strength === 1 ? [11, 14] : [18, 25]), 0, top - 1, 2);
  if (strength >= 3) for (const k of [-16, 16]) hung(b, team, color, 11, 17, k, top - 1, 2);
  if (strength === 4) for (const k of [-23, 0, 23]) part(g.ball, gold, k ? [2.4, 2.4, 2.4] : [3.4, 3.4, 3.4], [k, k ? 49 : 53, 0], b);
}
// A big red ! over a place that's being attacked. It takes the spinning token's place.
function alarmMark(model) {
  const y = model.spin ? model.spin.position.y + 8 : new THREE.Box3().setFromObject(model.group).max.y + 24;
  if (model.spin) model.spin.visible = false;
  const m = new THREE.Group(), red = mat('#e0261b', { emissive: '#c01208', emissiveIntensity: 0.75 }), rim = mat('#fff6df');
  const post = part(g.cone, red, [6.5, 26, 6.5], [0, 6, 0], m); post.rotation.x = Math.PI;
  part(g.cyl, rim, [6.9, 2.4, 6.9], [0, 19.5, 0], m);
  part(g.ball, red, [4.8, 4.8, 4.8], [0, -14, 0], m);
  m.position.set(0, y, 0); model.group.add(m); model.spin = m;
}
// Landmark outposts: churches, other places of worship, statues and monuments, each flying its team's banner.
function landmarkModel({ look, team, color, res, kind, strength }) {
  const o = new THREE.Group();
  const stone = mat('#e6dccb'), dark = mat('#b9ad98'), glass = win('#4b6a8a'), slate = mat('#6f7f91');
  let tokenY = 110;
  if (look === 'church') {
    shadow(o, 40);
    part(g.box, stone, [26, 22, 42], [0, 11, -8], o);
    part(prism, slate, [28, 14, 44], [0, 22, -8], o);
    for (const z of [-20, -8, 4]) for (const x of [-13.2, 13.2]) part(g.box, glass, [0.8, 9, 4.5], [x, 12, z], o);
    part(g.box, dark, [15, 44, 15], [0, 22, 19], o);
    part(g4.spire, slate, [11.5, 30, 11.5], [0, 59, 19], o);
    part(g.box, mat('#e0a43a'), [1.4, 9, 1.4], [0, 78, 19], o);
    part(g.box, mat('#e0a43a'), [6, 1.4, 1.4], [0, 79.5, 19], o);
    part(g.box, mat('#6b4423'), [7, 11, 1], [0, 5.5, 26.6], o);
    part(g.cyl, glass, [3, 0.8, 3], [0, 36, 26.6], o).rotation.x = Math.PI / 2;
    banner(o, team, color, strength, { x: 26, z: 32 });
    tokenY = 96;
  } else if (look === 'dome') {
    shadow(o, 38);
    part(g.box, stone, [36, 20, 36], [0, 10, 0], o);
    part(g.cyl, stone, [12, 10, 12], [0, 25, 0], o);
    part(g4.dome, mat('#7fb7a8'), [13, 13, 13], [0, 30, 0], o);
    part(g.ball, mat('#e0a43a'), [2, 2, 2], [0, 44, 0], o);
    for (const x of [-17, 17]) for (const z of [-17, 17]) {
      part(g.cyl, stone, [3, 30, 3], [x, 15, z], o); part(g.cone, mat('#7fb7a8'), [3.6, 7, 3.6], [x, 33.5, z], o);
    }
    part(g.box, mat('#6b4423'), [8, 12, 1], [0, 6, 18.4], o);
    for (const k of [-10.5, 10.5]) for (const z of [-18.1, 18.1]) { part(g.box, glass, [3.6, 9, 0.6], [k, 10, z], o); part(g.box, glass, [0.6, 9, 3.6], [z, 10, k], o); }
    for (let i = 0; i < 4; i++) { const a = (i * Math.PI) / 4; part(g.box, glass, [2.4, 5, 24.4], [0, 25.5, 0], o).rotation.y = a; }
    banner(o, team, color, strength, { x: 26, z: 26 });
    tokenY = 70;
  } else if (['fountain', 'library', 'windmill', 'war', 'bench', 'pond', 'pub'].includes(look)) {
    const ground = (c, r, y = 0.5) => { const d = part(g.disc, patchMat(c), [r * 1.12, r * 1.12, 1], [0, y, 0], o); d.rotation.x = -Math.PI / 2; return d; };
    const wood = mat('#8a5a2b'), water = mat('#5fb4e0', { emissive: '#2a7fb0', emissiveIntensity: 0.25 });
    shadow(o, 32);
    if (look === 'fountain') {
      ground('#d9cdb6', 24);
      part(g.cyl, stone, [17, 5, 17], [0, 2.5, 0], o);
      const w1 = ground('#5fb4e0', 13.8, 5.2); w1.material = water;
      part(g.cyl, stone, [2.5, 18, 2.5], [0, 13, 0], o);
      part(g.cyl, stone, [7, 2, 7], [0, 22, 0], o);
      const w2 = ground('#5fb4e0', 5.4, 23.1); w2.material = water;
      part(g.cyl, stone, [1.2, 7, 1.2], [0, 26, 0], o);
      part(g.ball, water, [2.4, 4, 2.4], [0, 31, 0], o);
      tokenY = 50;
    } else if (look === 'library') {
      shadow(o, 36);
      part(g.box, dark, [36, 3, 26], [0, 1.5, 2], o);
      part(g.box, stone, [30, 22, 18], [0, 14, -2], o);
      part(prism, mat('#c9bfae'), [34, 9, 22], [0, 25, -2], o);
      for (const x of [-11, -4, 4, 11]) part(g.cyl, mat('#f3ecdf'), [1.6, 19, 1.6], [x, 12.5, 9], o);
      part(g.box, mat('#f3ecdf'), [30, 2.5, 3], [0, 23, 9], o);
      part(g.box, mat('#6b4423'), [6, 11, 1], [0, 8.5, 7.2], o);
      for (const x of [-7.5, 7.5]) part(g.box, glass, [3.4, 9, 0.6], [x, 13, 7.1], o);
      for (const x of [-15.1, 15.1]) for (const z of [-6, 2]) part(g.box, glass, [0.6, 9, 3.4], [x, 14, z], o);
      // a book over the door
      part(g.box, mat('#b8322a'), [5, 6, 1.4], [-2.6, 18, 8], o).rotation.y = 0.35;
      part(g.box, mat('#2f6db0'), [5, 6, 1.4], [2.6, 18, 8], o).rotation.y = -0.35;
      tokenY = 56;
    } else if (look === 'windmill') {
      ground('#9fcf68', 24);
      part(new THREE.CylinderGeometry(0.62, 1, 1, 8), mat('#f3ecdf'), [11, 42, 11], [0, 21, 0], o);
      part(g.cone, mat('#6b4423'), [8.5, 9, 8.5], [0, 46.5, 0], o);
      part(g.box, mat('#6b4423'), [4, 7, 1], [0, 3.5, 10.4], o);
      for (const y of [16, 30]) part(g.box, win('#4b6a8a'), [2.6, 3.4, 0.8], [0, y, 8.6], o);
      const sails = new THREE.Group(); sails.position.set(0, 44, 9.5); o.add(sails);
      part(g.cyl, wood, [1.4, 3, 1.4], [0, 0, -1], sails).rotation.x = Math.PI / 2;
      for (let i = 0; i < 4; i++) {
        const arm = new THREE.Group(); arm.rotation.z = (i * Math.PI) / 2; sails.add(arm);
        part(g.box, wood, [1.2, 22, 0.8], [0, 11, 0], arm);
        part(g.box, mat('#efe4cc'), [5, 15, 0.4], [3, 13.5, 0.4], arm);
      }
      o.userData.sails = sails;
      tokenY = 84;
    } else if (look === 'war') {
      ground('#9fcf68', 22);
      part(g.box, dark, [24, 3, 24], [0, 1.5, 0], o);
      part(g.box, dark, [17, 3, 17], [0, 4.5, 0], o);
      part(g.box, stone, [9, 14, 9], [0, 13, 0], o);
      part(g.box, stone, [4, 40, 4], [0, 40, 0], o);
      part(g.box, stone, [16, 4, 4], [0, 48, 0], o);
      part(g.box, mat('#3f4a3a'), [9.2, 6, 0.4], [0, 13, 4.7], o);
      // poppy wreath
      for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; part(g.ball, mat(i % 3 ? '#d62828' : '#2f6b2a'), [1.3, 1.3, 0.8], [Math.cos(a) * 3.6, 13 + Math.sin(a) * 3.6, 5.6], o); }
      tokenY = 74;
    } else if (look === 'bench') {
      ground('#9fcf68', 18);
      part(g.box, wood, [18, 1.4, 5], [0, 6, 0], o); part(g.box, wood, [18, 5, 1.2], [0, 10, -2.4], o);
      for (const x of [-7.5, 7.5]) part(g.box, mat('#3b3b3b'), [1.2, 6, 5], [x, 3, 0], o);
      part(g.box, mat('#d4af37'), [4, 1.4, 0.3], [0, 10, -1.7], o);
      part(g.cyl6, wood, [1.8, 16, 1.8], [-12, 8, -8], o);
      part(g.ball, mat('#4f9a3a'), [9, 8, 9], [-12, 21, -8], o);
      for (let i = 0; i < 5; i++) part(g.ball, mat(['#f9a8d4', '#fde047', '#ffffff'][i % 3]), [1.2, 1.2, 1.2], [-6 + i * 3, 1.2, 6], o);
      tokenY = 46;
    } else if (look === 'pond') {
      ground('#9fcf68', 28);
      const w = part(g.disc, water, [22, 15, 1], [0, 0.9, 0], o); w.rotation.x = -Math.PI / 2;
      for (const [x, z] of [[-6, 3], [4, -5], [8, 6]]) { const l = part(g.disc, mat('#4f9a3a'), [2.4, 2.4, 1], [x, 1.1, z], o); l.rotation.x = -Math.PI / 2; }
      part(g.ball, mat('#f9a8d4'), [1, 0.8, 1], [4, 1.6, -5], o);
      for (let i = 0; i < 7; i++) part(g.cyl, mat('#6f8f3a'), [0.4, 8 + (i % 3) * 2, 0.4], [-20 + i * 1.3, 4, 8 - (i % 2) * 2], o);
      // a duck
      part(g.ball, mat('#f3ecdf'), [3, 2.4, 4], [-2, 2, -4], o); part(g.ball, mat('#2f6b2a'), [1.8, 1.8, 1.8], [-2, 4.6, -1.4], o);
      part(g.box, mat('#f5a623'), [1, 0.6, 1.6], [-2, 4.3, 0.6], o);
      tokenY = 44;
    } else {
      shadow(o, 36);
      part(g.box, mat('#f3ecdf'), [28, 18, 18], [0, 9, -3], o);
      part(g.box, mat('#3b2412'), [28.4, 3, 18.4], [0, 1.5, -3], o);
      part(prism, mat('#7a5232'), [31, 10, 21], [0, 18, -3], o);
      part(g.box, dark, [3, 8, 3], [8, 25, -3], o);
      for (const x of [-8, 8]) part(g.box, win('#4b6a8a'), [5, 5, 0.8], [x, 10, 6.2], o);
      part(g.box, mat('#3b2412'), [5, 10, 1], [0, 5, 6.2], o);
      // hanging sign
      part(g.box, mat('#3b2412'), [7, 1, 1], [-12, 15, 9], o);
      part(g.box, mat('#c0392b'), [5, 6, 0.6], [-13, 10.5, 9], o);
      part(g.ball, mat('#e0a43a'), [1.6, 1.6, 0.5], [-13, 10.5, 9.4], o);
      // picnic table and a barrel
      part(g.box, wood, [10, 1, 5], [8, 5, 13], o); for (const z of [9.5, 16.5]) part(g.box, wood, [10, 0.8, 2], [8, 3, z], o);
      part(g.cyl, wood, [2.8, 6, 2.8], [-6, 3, 13], o);
      tokenY = 48;
    }
    banner(o, team, color, strength);
  } else if (EXTRA_LOOKS.includes(look)) {
    // Newer landmark types: post boxes, phone boxes, plaques, boards, viewpoints, museums, clocks, wells,
    // crosses, notable trees, murals, halls and grand old buildings.
    const ground = (c, r, y = 0.5) => { const d = part(g.disc, patchMat(c), [r * 1.12, r * 1.12, 1], [0, y, 0], o); d.rotation.x = -Math.PI / 2; return d; };
    const wood = mat('#8a5a2b'), red = mat('#c8312a'), black = mat('#2b2b2b'), gold = mat('#e0a43a'), white = mat('#f3ecdf');
    const brick = mat('#b5653f'), leaf = mat('#4f9a3a'), leaf2 = mat('#3f8530');
    shadow(o, 30);
    if (look === 'postbox') {
      ground('#d9cdb6', 18);
      part(g.cyl, black, [5.4, 2, 5.4], [0, 1, 0], o);
      part(g.cyl, red, [4.8, 20, 4.8], [0, 12, 0], o);
      part(g.ball, red, [5.2, 3.4, 5.2], [0, 22, 0], o);
      part(g.cyl, red, [5.6, 1.2, 5.6], [0, 21.5, 0], o);
      part(g.box, black, [5, 0.9, 1], [0, 18, 4.6], o);           // the slot
      part(g.box, white, [3.4, 2.4, 0.4], [0, 13, 4.8], o);        // collection times
      part(g.box, gold, [2.4, 2.4, 0.4], [0, 8.5, 4.8], o);        // the royal crest
      tokenY = 40;
    } else if (look === 'phonebox') {
      ground('#d9cdb6', 18);
      part(g.box, red, [11, 2, 11], [0, 1, 0], o);
      part(g.box, red, [10, 25, 10], [0, 14.5, 0], o);
      for (const r of [0, 1, 2, 3]) {
        const side = new THREE.Group(); side.rotation.y = (r * Math.PI) / 2; o.add(side);
        for (let row = 0; row < 3; row++) for (const x of [-2.2, 2.2]) part(g.box, win('#cfe3ee'), [3.4, 4.6, 0.4], [x, 8 + row * 5.6, 5.05], side);
        part(g.box, white, [7, 1.6, 0.4], [0, 25.2, 5.1], side); // TELEPHONE sign
      }
      part(g.box, red, [11.4, 1.6, 11.4], [0, 27.6, 0], o);
      part(g.ball, red, [6.2, 2.6, 6.2], [0, 28.4, 0], o);
      part(g.box, gold, [1.6, 1.6, 1.6], [0, 31.4, 0], o);
      tokenY = 48;
    } else if (look === 'plaque') {
      ground('#d9cdb6', 20);
      part(g.box, brick, [26, 20, 5], [0, 10, -4], o);
      for (let y = 2; y < 20; y += 3) part(g.box, mat('#9c5434'), [26.2, 0.4, 5.2], [0, y, -4], o); // mortar lines
      part(g.box, mat('#6b4423'), [6, 12, 0.6], [-7, 6, -1.4], o);                                   // a door
      const disc = part(g.cyl, mat('#2563eb'), [5, 0.8, 5], [5, 12, -1.2], o); disc.rotation.x = Math.PI / 2;
      const rim = part(g.cyl, white, [5.6, 0.5, 5.6], [5, 12, -1.5], o); rim.rotation.x = Math.PI / 2;
      for (const y of [13.6, 12, 10.4]) part(g.box, white, [5, 0.5, 0.3], [5, y, -0.7], o);         // writing
      tokenY = 40;
    } else if (look === 'board') {
      ground('#9fcf68', 18);
      for (const x of [-8, 8]) part(g.box, wood, [1.6, 20, 1.6], [x, 10, 0], o);
      part(g.box, wood, [19, 12, 1.4], [0, 13, 0], o);
      part(g.box, mat('#8fcf5a'), [16, 9, 0.4], [0, 13, 0.8], o);                                    // a map
      part(g.box, mat('#5fb4e0'), [5, 3, 0.5], [-4, 14, 1], o);
      part(g.box, mat('#e8d6a8'), [12, 0.8, 0.5], [1, 11, 1], o).rotation.z = 0.3;
      part(g.ball, red, [0.9, 0.9, 0.5], [3, 15, 1.1], o);                                           // you are here
      part(prism, mat('#5a3d22'), [21, 4, 4], [0, 19.5, 0], o);
      tokenY = 40;
    } else if (look === 'viewpoint') {
      ground('#9fcf68', 24);
      part(g.cyl6, mat('#b9ad98'), [16, 4, 16], [0, 2, 0], o);
      for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2; part(g.box, wood, [1, 7, 1], [Math.cos(a) * 14, 7, Math.sin(a) * 14], o); }
      part(new THREE.TorusGeometry(14, 0.5, 4, 20), wood, [1, 1, 1], [0, 10.5, 0], o).rotation.x = Math.PI / 2;
      part(g.cyl, mat('#3b3b3b'), [0.8, 10, 0.8], [0, 9, 4], o);
      const scope = part(g.cyl, mat('#4b6a8a'), [1.6, 8, 1.6], [0, 14.5, 4], o); scope.rotation.x = Math.PI / 2 - 0.25;
      part(g.cyl, gold, [2, 1.2, 2], [0, 15.5, 8], o).rotation.x = Math.PI / 2 - 0.25;
      tokenY = 44;
    } else if (look === 'museum') {
      shadow(o, 38);
      for (let i = 0; i < 3; i++) part(g.box, dark, [40 - i * 2, 1.6, 12 - i * 3], [0, 0.8 + i * 1.6, 14 - i * 1.5], o);
      part(g.box, stone, [38, 24, 26], [0, 14, -4], o);
      for (let i = 0; i < 6; i++) part(g.cyl, white, [1.7, 20, 1.7], [-15 + i * 6, 15, 10.5], o);
      part(g.box, white, [36, 3, 4], [0, 26.5, 10.5], o);
      part(prism, mat('#e6dccb'), [38, 9, 6], [0, 28, 10.5], o);
      part(g.box, mat('#c9bfae'), [38, 2, 26], [0, 27, -4], o);
      part(g.cyl, stone, [8, 4, 8], [0, 30, -6], o);
      part(g4.dome, mat('#7fb7a8'), [8, 8, 8], [0, 32, -6], o);
      part(g.box, mat('#6b4423'), [6, 12, 1], [0, 10, 9.2], o);
      for (const x of [-12, -6, 6, 12]) part(g.box, glass, [3, 10, 0.6], [x, 15, 9.1], o);
      for (const x of [-19.1, 19.1]) for (const z of [-12, -4, 4]) part(g.box, glass, [0.6, 9, 3.6], [x, 15, z], o);
      tokenY = 64;
    } else if (look === 'manor') {
      shadow(o, 38);
      part(g.box, mat('#d8c3a0'), [36, 26, 20], [0, 13, -4], o);
      part(g.box, mat('#c9b08a'), [36.4, 2, 20.4], [0, 13, -4], o);
      part(prism, slate, [38, 12, 22], [0, 26, -4], o);
      for (const x of [-14, 14]) { part(g.box, brick, [4, 12, 4], [x, 34, -4], o); part(g.box, dark, [4.6, 1.4, 4.6], [x, 40.5, -4], o); }
      for (const x of [-12, -4, 4, 12]) for (const y of [7, 19]) if (!(x === -4 && y === 7) && !(x === 4 && y === 7)) part(g.box, glass, [3.6, 5.6, 0.6], [x, y, 6.2], o);
      part(g.box, white, [10, 2, 4], [0, 14, 7.5], o);
      for (const x of [-4, 4]) part(g.cyl, white, [0.9, 12, 0.9], [x, 7, 8.5], o);
      part(g.box, mat('#6b4423'), [5, 9, 1], [0, 4.5, 6.2], o);
      tokenY = 62;
    } else if (look === 'clock') {
      ground('#d9cdb6', 20);
      part(g.box, dark, [14, 4, 14], [0, 2, 0], o);
      part(g.box, stone, [10, 40, 10], [0, 22, 0], o);
      part(g.box, dark, [12, 2, 12], [0, 34, 0], o);
      for (let r = 0; r < 4; r++) {
        const side = new THREE.Group(); side.rotation.y = (r * Math.PI) / 2; o.add(side);
        part(g.cyl, win('#f3ecdf'), [3.8, 0.6, 3.8], [0, 37.5, 5.2], side).rotation.x = Math.PI / 2;
        part(g.box, black, [0.5, 3, 0.4], [0, 38.6, 5.6], side);
        const m = part(g.box, black, [0.5, 2.2, 0.4], [0.8, 37.2, 5.6], side); m.rotation.z = -1;
        part(g.box, glass, [2.4, 5, 0.4], [0, 22, 5.1], side);
      }
      part(g.box, stone, [11, 4, 11], [0, 42, 0], o);
      part(g4.spire, slate, [8.6, 12, 8.6], [0, 50, 0], o);
      part(g.ball, gold, [1.4, 1.4, 1.4], [0, 56.6, 0], o);
      tokenY = 72;
    } else if (look === 'well') {
      ground('#9fcf68', 20);
      part(g.cyl, stone, [9, 8, 9], [0, 4, 0], o);
      const w = part(g.disc, mat('#2a4f6e'), [7.4, 7.4, 1], [0, 8.1, 0], o); w.rotation.x = -Math.PI / 2;
      for (const x of [-8, 8]) part(g.box, wood, [1.6, 18, 1.6], [x, 13, 0], o);
      part(g.cyl, wood, [1, 16, 1], [0, 18, 0], o).rotation.z = Math.PI / 2;
      part(prism, mat('#6b4423'), [20, 7, 14], [0, 22, 0], o);
      part(g.box, black, [0.3, 6, 0.3], [0, 14.5, 0], o);
      part(g.cyl, wood, [2, 3, 2], [0, 10.5, 0], o);
      tokenY = 44;
    } else if (look === 'cross') {
      ground('#d9cdb6', 20);
      for (let i = 0; i < 3; i++) part(g.cyl6, dark, [14 - i * 3.5, 2.4, 14 - i * 3.5], [0, 1.2 + i * 2.4, 0], o);
      part(g.box, stone, [3.4, 34, 3.4], [0, 24, 0], o);
      part(g.box, stone, [13, 3.4, 3.4], [0, 34, 0], o);
      part(new THREE.TorusGeometry(4, 0.7, 4, 16), stone, [1, 1, 1], [0, 34, 0], o);
      tokenY = 62;
    } else if (look === 'tree') {
      ground('#8fcf5a', 26);
      part(g.cyl6, wood, [4.4, 24, 4.4], [0, 12, 0], o);
      for (const [x, y, z, k] of [[0, 32, 0, 15], [-9, 27, 4, 9], [9, 28, -3, 10], [3, 38, -5, 9]]) part(g.ball, k > 12 ? leaf : leaf2, [k, k * 0.85, k], [x, y, z], o);
      for (const a of [0.4, 2.4, 4.4]) { const r = part(g.cyl6, wood, [1.6, 10, 1.6], [Math.cos(a) * 4, 1, Math.sin(a) * 4], o); r.rotation.z = Math.PI / 2; r.rotation.y = -a; }
      for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; part(g.box, mat('#3b3b3b'), [0.6, 4, 0.6], [Math.cos(a) * 12, 2, Math.sin(a) * 12], o); }
      part(new THREE.TorusGeometry(12, 0.35, 4, 24), mat('#3b3b3b'), [1, 1, 1], [0, 4, 0], o).rotation.x = Math.PI / 2;
      tokenY = 64;
    } else if (look === 'mural') {
      ground('#d9cdb6', 22);
      part(g.box, mat('#efe6d6'), [30, 20, 4], [0, 10, -4], o);
      const paint = ['#e2452f', '#f5c400', '#3b82c4', '#4f9a3a', '#a855f7', '#f97316'];
      for (let i = 0; i < 6; i++) part(g.box, mat(paint[i]), [5, 6 + (i % 3) * 3, 0.4], [-12.5 + i * 5, 6 + (i % 2) * 5, -1.8], o);
      part(g.ball, mat('#fde047'), [3, 3, 0.4], [8, 15, -1.6], o);                                   // a sun
      part(g.box, mat('#3b82c4'), [28, 2, 0.4], [0, 2, -1.7], o);                                    // a wave
      for (const [x, c] of [[-8, '#e2452f'], [-4, '#3b82c4']]) { part(g.cyl, mat(c), [1.6, 2.6, 1.6], [x, 1.3, 4], o); }
      part(g.box, wood, [1, 10, 1], [10, 5, 4], o).rotation.z = 0.25;                                // a ladder
      tokenY = 40;
    } else {
      // community or village hall
      shadow(o, 36);
      part(g.box, brick, [36, 14, 18], [0, 7, -3], o);
      part(prism, mat('#7a5232'), [38, 10, 20], [0, 14, -3], o);
      part(g.box, white, [10, 4, 4], [0, 13, 7.5], o);                                               // porch roof
      part(g.box, mat('#6b4423'), [5, 9, 1], [0, 4.5, 6.2], o);
      for (const x of [-13, -7, 7, 13]) part(g.box, glass, [3.6, 6, 0.6], [x, 8, 6.2], o);
      part(g.box, wood, [7, 5, 0.6], [-3, 3, 9.5], o).rotation.x = -0.2;                             // notice board
      part(g.box, white, [5.6, 3.6, 0.3], [-3, 3, 9.9], o).rotation.x = -0.2;
      part(g.box, dark, [3, 6, 3], [10, 21, -3], o);                                                 // chimney
      tokenY = 46;
    }
    banner(o, team, color, strength);
  } else if (['playground', 'allotment', 'park'].includes(look)) {
    const ground = (c, r) => { const d = part(g.disc, patchMat(c), [r * 1.12, r * 1.12, 1], [0, 0.5, 0], o); d.rotation.x = -Math.PI / 2; };
    const wood = mat('#8a5a2b'), leaf = mat('#4f9a3a'), leaf2 = mat('#3f8530');
    const tree = (x, z, k = 1) => {
      part(g.cyl6, wood, [2 * k, 18 * k, 2 * k], [x, 9 * k, z], o);
      part(g.ball, leaf, [11 * k, 10 * k, 11 * k], [x, 24 * k, z], o);
      part(g.ball, leaf2, [7 * k, 7 * k, 7 * k], [x + 5 * k, 20 * k, z + 3 * k], o);
    };
    shadow(o, 30);
    if (look === 'playground') {
      ground('#e8c98f', 26);
      const red = mat('#e2452f'), blue = mat('#3b82c4'), yel = mat('#f5c400'), metal = mat('#9aa5b1');
      // slide: a tower, a ladder and a chute
      for (const x of [-16, -8]) for (const z of [-6, 2]) part(g.box, blue, [1.4, 16, 1.4], [x, 8, z], o);
      part(g.box, yel, [10, 1.5, 10], [-12, 15, -2], o);
      part(prism, red, [11, 6, 11], [-12, 16, -2], o);
      const chute = part(g.box, red, [5, 1, 20], [-12, 8, 11], o); chute.rotation.x = 0.75;
      // swings
      for (const x of [4, 18]) for (const z of [-4, 4]) { const leg = part(g.cyl, metal, [0.8, 20, 0.8], [x, 9.5, z], o); leg.rotation.z = (x < 10 ? 1 : -1) * 0.12; }
      part(g.cyl, metal, [0.8, 16, 0.8], [11, 19, 0], o).rotation.z = Math.PI / 2;
      for (const x of [8, 14]) { part(g.box, metal, [0.3, 12, 0.3], [x, 12.5, 0], o); part(g.box, yel, [4, 0.8, 3], [x, 6.5, 0], o); }
      // roundabout
      part(g.cyl, blue, [6, 1.4, 6], [4, 1.2, 16], o); part(g.cyl, metal, [0.6, 6, 0.6], [4, 4, 16], o);
    } else if (look === 'allotment') {
      ground('#7a5a3a', 26);
      for (const [x, z] of [[-11, -10], [-11, 4], [3, -10], [3, 4]]) {
        part(g.box, wood, [11, 3, 11], [x, 1.5, z], o);
        part(g.box, mat('#5a3d22'), [9.6, 3.2, 9.6], [x, 1.7, z], o);
        for (const dx of [-3, 0, 3]) part(g.ball, (x + z) % 2 ? leaf : mat('#7cc142'), [1.8, 2.2, 1.8], [x + dx, 4, z + (dx % 2) * 1.5], o);
      }
      // shed
      part(g.box, mat('#6d8a4a'), [10, 12, 9], [-6, 6, 18], o);
      part(prism, mat('#5a3d22'), [12, 4, 11], [-6, 12, 18], o);
      part(g.box, wood, [3.5, 8, 0.6], [-6, 4, 22.7], o);
      part(g.cyl, mat('#7aa0c8'), [2.6, 6, 2.6], [8, 3, 18], o);
    } else if (look === 'park') {
      ground('#8fcf5a', 28);
      tree(-6, -6, 1.5);
      // bench
      part(g.box, wood, [14, 1.2, 4], [8, 5, 14], o); part(g.box, wood, [14, 4, 1], [8, 8, 12.2], o);
      for (const x of [2.5, 13.5]) part(g.box, mat('#3b3b3b'), [1, 5, 4], [x, 2.5, 14], o);
      // flowers and a path
      for (let i = 0; i < 8; i++) part(g.ball, mat(['#f9a8d4', '#fde047', '#ffffff', '#f87171'][i % 4]), [1.4, 1.4, 1.4], [-18 + (i % 4) * 3, 1.5, 12 + Math.floor(i / 4) * 3], o);
      const path = part(g.box, mat('#e8d6a8'), [6, 0.4, 30], [-2, 0.8, 10], o); path.rotation.y = 0.5;
    }
    banner(o, team, color, strength);
    tokenY = look === 'park' ? 62 : 52;
  } else if (KINDS[look] && look !== 'monument') {
    tokenY = landmark(look, o, { g, g4, prism, part, mat, patchMat, win, shadow });
    banner(o, team, color, strength, { x: 22, z: 20 });
  } else {
    shadow(o, 30);
    // two steps, a block and a ledge
    part(g.box, dark, [30, 3, 30], [0, 1.5, 0], o); part(g.box, stone, [24, 3, 24], [0, 4.5, 0], o);
    part(g.box, stone, [17, 8, 17], [0, 10, 0], o); part(g.box, dark, [20, 2, 20], [0, 15, 0], o);
    part(g.box, mat('#8a6d3a'), [9, 4.6, 0.6], [0, 10.2, 8.6], o); part(g.box, mat('#d9b566'), [7.6, 3.4, 0.4], [0, 10.2, 8.9], o); // its plaque
    if (look === 'statue') {
      statueFigure(o, 16);
      tokenY = 84;
    } else {
      part(g4.obelisk, stone, [7, 52, 7], [0, 42, 0], o);
      part(g4.spire, stone, [4.6, 7, 4.6], [0, 71.5, 0], o);
      tokenY = 92;
    }
    banner(o, team, color, strength);
  }
  outpostPile(o, res, look === 'church' ? -27 : -26, look === 'church' ? 30 : 25);
  const t = token(res, kind);
  if (t) { t.position.set(0, tokenY, 0); o.add(t); }
  return { group: o, spin: t, sway: null, sails: o.userData.sails || null };
}

// Bits that move by themselves, so joining up (scenery.js) leaves them separate.
const moves = (b) => { for (const q of [b.group, b.body, ...b.wings]) q.userData.move = true; return b; };
// Where each bird flies in its flock (across, up, back), and how far each one's wingbeat trails the bird before it.
// Worked out by checking every bird through a whole wingbeat, so no wing or tail ever passes through another bird: moving them closer,
// or changing the lag, a bird's shape or how it flaps, needs that check again.
const trio = (x, up, back) => [[[0, 0, 0], [-x, -up, -back], [x, up, -back * 0.9]], 1.7];
const FORMATION = {
  eagle: trio(24, 14, 30), owl: trio(22, 10, 22), robin: trio(18, 6, 18), flamingo: trio(20, 14, 32),
  // Pigeon raids show every pigeon (up to 6) in a loose, untidy bunch so you can see how many are coming.
  pigeon: [[[0, 0, 0], [-21, -12, -24], [24, 14, -19], [-1, 8, -42], [30, -7, -44], [-35, 7, -53]], 0.35],
};
// lead: a Royal Bird { sp, gold } flying at the front, clear of the others.
const longBox = (b) => { const q = b.body.children[0].geometry; if (!q.boundingBox) q.computeBoundingBox(); return q.boundingBox; };
function flockModel({ team, color, count, lead }) {
  const o = new THREE.Group(), flock = [];
  const [spots, lag] = FORMATION[team] || FORMATION.robin;
  const n = count === 0 ? 0 : Math.min(spots.length, count || 1); // none: a Royal Bird on its own
  for (let i = 0; i < n; i++) {
    const b = canLand(birdModel(team, color), team); b.at0 = spots[i]; b.group.position.set(...spots[i]); b.ph = i * lag; o.add(b.group); flock.push(b);
  }
  if (lead) { const b = royalFlyer(lead.sp, !!lead.gold); b.at0 = n ? [0, 7, longBox(flock[0]).max.z - longBox(b).min.z + 6] : [0, 0, 0]; b.group.position.set(...b.at0); b.ph = 1; o.add(b.group); flock.push(b); }
  return { group: o, flock };
}

// Outpost upgrades shown beside the outpost.
function scarecrow(parent) {
  const o = new THREE.Group(); o.position.set(-38, 0, 3); o.rotation.y = 0.35; parent.add(o); // clear of the pile in front and the tower behind
  shadow(o, 9); scarecrowFigure(o);
  return o;
}

// Round stonework: many-sided, so it looks turned rather than cut.
const roundWall = (top, bottom) => new THREE.CylinderGeometry(top, bottom, 1, 24);
const TOWER = { foot: roundWall(0.87, 1), body: roundWall(0.84, 1), flare: roundWall(1, 0.76), ring: roundWall(1, 1) };
// A round stone tower with a tiled roof in team colours, behind the outpost.
function defenceTower(parent, color) {
  const o = new THREE.Group(); o.position.set(-34, 0, -22); parent.add(o);
  const stone = mat('#d9cfbd'), dark = mat('#b3a78f'), wood = mat('#7a5232');
  shadow(o, 13);
  part(TOWER.foot, dark, [10.4, 4, 10.4], [0, 2, 0], o);
  part(TOWER.body, stone, [8.6, 30, 8.6], [0, 18, 0], o);
  part(TOWER.ring, dark, [8.3, 1.2, 8.3], [0, 20.5, 0], o);
  part(TOWER.flare, dark, [9.9, 3.6, 9.9], [0, 33.6, 0], o); // widens under the lookout
  part(TOWER.ring, stone, [9.9, 2.6, 9.9], [0, 36.7, 0], o);
  for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2 + 0.39, m = part(g.box, stone, [3.4, 3, 2], [Math.sin(a) * 8.9, 39.4, Math.cos(a) * 8.9], o); m.rotation.y = a; }
  part(TOWER.ring, mat('#5b3a24'), [6.2, 7, 6.2], [0, 40.5, 0], o); // the shaded lookout room
  for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; part(g.cyl, wood, [0.6, 7.5, 0.6], [Math.sin(a) * 7.4, 41.2, Math.cos(a) * 7.4], o); }
  towerRoof(o, '#' + mat(color).color.getHexString(), 45);
  archDoor(o, 2.5, 8, 1.1, [0, 0.4, 9.1]);
  for (const [a, y] of [[0, 26], [1.25, 15], [-1.35, 23]]) { // slits to keep watch from
    const k = new THREE.Group(); k.rotation.y = a; o.add(k); const at = 8.6 - 1.38 * ((y - 3) / 30);
    part(g.box, dark, [3.2, 6.4, 1], [0, y, at - 0.2], k); part(g.box, win('#3a2a1a'), [1.4, 4.6, 0.5], [0, y, at + 0.25], k);
  }
  return o;
}
// A thatched wooden hut with barrels and a barrow full of what the mine digs up: it pays more.
function gatherersHut(parent, res) {
  const o = new THREE.Group(); o.position.set(36, 0, -20); o.rotation.y = -0.4; o.scale.setScalar(1.3); parent.add(o);
  const wood = mat('#9a6a3a'), dark = mat('#6b4423'), stone = mat('#cfc4ad'), goods = ['wood', 'grain', 'stone', 'diamonds'].includes(res) ? res : 'wood';
  shadow(o, 17);
  part(g.box, stone, [17, 2, 13], [0, 1, 0], o);
  part(g.box, wood, [15.6, 9, 11.6], [0, 6.5, 0], o);
  for (const s of [-1, 1]) { const e = part(prism, wood, [11.4, 6, 0.8], [s * 7.4, 10.6, 0], o); e.rotation.y = Math.PI / 2; } // the ends, up to the ridge
  for (const x of [-7.9, 7.9]) for (const z of [-5.9, 5.9]) part(g.cyl, dark, [0.95, 11, 0.95], [x, 5.5, z], o);
  thatchRoof(o, 9.6);
  part(g.box, stone, [3.6, 17, 3.6], [-4.6, 14, -3.6], o); part(g.box, mat('#b3a78f'), [4.5, 1.3, 4.5], [-4.6, 22.6, -3.6], o); part(g.cyl, mat('#8a4b32'), [1.1, 2, 1.1], [-4.6, 24, -3.6], o);
  archDoor(o, 2.1, 7, 0.7, [-1.6, 0.6, 5.7]);
  part(g.box, dark, [4.8, 4.8, 0.7], [4.4, 6.8, 5.9], o); part(g.box, win('#4b6a8a'), [3.6, 3.6, 0.5], [4.4, 6.8, 6.2], o);
  part(g.box, dark, [0.4, 3.6, 0.5], [4.4, 6.8, 6.4], o); part(g.box, dark, [3.6, 0.4, 0.5], [4.4, 6.8, 6.4], o);
  for (const [x, z, r, h] of [[-12.2, 4.4, 2.5, 5.6], [-12.6, -1.6, 2.7, 6.2]]) { barrel(o, r, h, [x, 0, z]); heap(o, goods, [r * 0.86, r * 0.8, r * 0.86], [x, h * 0.93, z]); }
  const cart = barrow(o, [13.4, 0, 3.6], -0.35); heap(cart, goods, [2.5, 2.1, 3.2], [0, 6, 0]);
  return o;
}

export function bannerModel(opts) {
  const m = bannerModelBase(opts);
  if (opts.scarecrow) m.extra = scarecrow(m.group);
  if (opts.tower) defenceTower(m.group, opts.color);
  if (opts.hut) gatherersHut(m.group, opts.res);
  return royalGuards(m, opts.guards, [[-60, 24], [-34, 42], [-7, 52]]);
}
function bannerModelBase(opts) {
  if (opts.look && opts.look !== 'banner' && opts.look !== 'wild') return landmarkModel(opts);
  const { team, color, res, kind, strength } = opts;
  const o = new THREE.Group();
  shadow(o, 26);
  outpostScene(o, res);
  banner(o, team, color, strength, { x: 0, z: 0, scale: 1.7 });
  const f = null;
  const t = token(res, kind);
  if (t) { t.position.set(0, 106, 0); o.add(t); }
  return { group: o, spin: t, sway: f };
}

// You: a rounded, cartoon-style walker (cap, hoodie in team colour, jeans, trainers, backpack).
const smooth = new Map();
function soft(color) {
  if (!smooth.has(color)) smooth.set(color, new THREE.MeshLambertMaterial({ color }));
  return smooth.get(color);
}
const cap = (r, len) => new THREE.CapsuleGeometry(r, len, 6, 14);
const pg = {
  thigh: cap(3.2, 6.6).translate(0, -4.6, 0), shin: cap(2.7, 6.6).translate(0, -4.6, 0),
  upperArm: cap(2.2, 7).translate(0, -4.5, 0), foreArm: cap(1.9, 6).translate(0, -4, 0),
  torso: cap(6.6, 9), hips: new THREE.SphereGeometry(1, 20, 14), head: new THREE.SphereGeometry(1, 28, 20),
  hair: new THREE.SphereGeometry(1, 28, 16, 0, Math.PI * 2, 0, Math.PI * 0.62),
  capTop: new THREE.SphereGeometry(1, 28, 12, 0, Math.PI * 2, 0, Math.PI * 0.5),
  brim: new THREE.CylinderGeometry(1, 1, 1, 24, 1, false, -Math.PI / 2, Math.PI),
  ball: new THREE.SphereGeometry(1, 14, 10), shoe: cap(2.6, 4).rotateX(Math.PI / 2),
  pack: cap(5.2, 5), neck: new THREE.CylinderGeometry(1, 1, 1, 14),
};
function bit(geom, m, scale, pos, parent) {
  const x = new THREE.Mesh(geom, m);
  if (Array.isArray(scale)) x.scale.set(...scale); else x.scale.setScalar(scale);
  x.position.set(...pos); parent.add(x); return x;
}
// Choices for how your character looks (set on your profile page).
export const LOOKS = {
  skin: ['#f6d2b4', '#f1c19a', '#d9a07a', '#b97850', '#8d5a3b', '#5e3b26'],
  hair: ['#2b1d14', '#5a3418', '#8a5a2b', '#c98a3c', '#e8c27a', '#b04a2a', '#9aa0a6', '#f2f2f2'],
  legs: ['#3d5a80', '#2f3640', '#6b4f3a', '#5a6e3a', '#8a8f98', '#b4573a'],
  hat: ['none', 'viking', 'pharaoh', 'bamboo', 'ranger', 'penguin', 'crown', 'jester', 'straw', 'knight', 'leaf', 'ringmaster', 'bobble'], // bought with trade goods (goods.js), then two with King's Coins (coins.js), then four for finishing collections of artifacts (artifacts.js)
  pack: ['brown', 'none', 'green', 'red', 'gold', 'diamond', 'vineyard', 'desert', 'blossom', 'toucan', 'reef', 'royal', 'midnight', 'founder', 'creel', 'explorer'], // gold and diamond are for inviting friends, the rest after them are bought with trade goods (goods.js) or King's Coins (coins.js)
  body: ['m', 'f'],
  hairStyle: ['short', 'buzzed', 'long', 'buns'],
  hood: ['up', 'down'],
  beard: [false, true],
};
const PACK_COL = { brown: '#8a5a2b', green: '#4f7a3a', red: '#b4473a', gold: '#f2b705', diamond: '#5fd0f0', vineyard: '#7b4fa3', desert: '#e2a24a', blossom: '#f4a6c0', toucan: '#2f2f3b', reef: '#2fb8c6', royal: '#6d28d9', midnight: '#22315e', founder: '#1f8a5b', creel: '#b98545', explorer: '#7d8d55' };
export function personModel(color, look = {}) {
  const o = new THREE.Group();
  shadow(o, 12);
  const body = new THREE.Group(); o.add(body);
  const skin = soft(look.skin || '#f1c19a'), jeans = soft(look.legs || '#3d5a80'), shoeM = soft('#f4efe6'), sole = soft('#5b4636');
  const top = soft(color), trim = soft(shade(color, 0.75)), hairM = soft(look.hair || '#5a3418'), eye = soft('#2b211a'), white = soft('#ffffff');
  const hat = look.hat || 'cap', pack = look.pack || 'brown';
  const legs = [], knees = [], arms = [], elbows = [];
  for (const x of [-3.6, 3.6]) {
    const hip = new THREE.Group(); hip.position.set(x, 24, 0); body.add(hip);
    bit(pg.thigh, jeans, 1, [0, 0, 0], hip);
    const knee = new THREE.Group(); knee.position.set(0, -10, 0); hip.add(knee);
    bit(pg.shin, jeans, 1, [0, 0, 0], knee);
    bit(pg.shoe, shoeM, [1.15, 1, 1], [0, -11, 1.6], knee);
    bit(pg.shoe, sole, [1.2, 0.45, 1.05], [0, -12.6, 1.6], knee);
    legs.push(hip); knees.push(knee);
  }
  bit(pg.hips, jeans, [8.2, 5, 5.6], [0, 25, 0], body);
  const chest = new THREE.Group(); chest.position.set(0, 27, 0); body.add(chest);
  bit(pg.torso, top, [1, 1, 0.78], [0, 7.5, 0], chest);
  bit(pg.hips, trim, [6.9, 1.6, 5.4], [0, 1.4, 0], chest);              // hoodie hem
  bit(pg.hips, trim, [4.5, 2.6, 1.2], [0, 5, 4.7], chest);              // front pocket
  bit(pg.hips, top, [5.2, 3, 3.2], [0, 15.5, -3.6], chest);             // hood
  if (pack !== 'none') {
    const pc = PACK_COL[pack] || PACK_COL.brown;
    bit(pg.pack, soft(pc), [1, 1, 0.55], [0, 8.5, -6.4], chest);   // backpack
    bit(pg.hips, soft(shade(pc, 0.75)), [4.6, 1.2, 1.4], [0, 5.5, -9], chest);
    for (const x of [-3.2, 3.2]) bit(pg.neck, soft('#6b4423'), [0.7, 11, 0.7], [x, 9, 5.3], chest); // straps
  }
  for (const x of [-8.4, 8.4]) {
    const sh = new THREE.Group(); sh.position.set(x, 14.5, 0); chest.add(sh);
    sh.rotation.z = x < 0 ? -0.12 : 0.12;
    bit(pg.upperArm, top, 1, [0, 0, 0], sh);
    const el = new THREE.Group(); el.position.set(0, -9.5, 0); sh.add(el);
    bit(pg.foreArm, top, 1, [0, 0, 0], el);
    bit(pg.ball, skin, 2.2, [0, -9, 0.3], el);
    arms.push(sh); elbows.push(el);
  }
  const head = new THREE.Group(); head.position.set(0, 46.5, 0); head.scale.setScalar(1.22); body.add(head);
  bit(pg.neck, skin, [2.3, 4, 2.3], [0, -4.5, 0], head);
  bit(pg.head, skin, [7.4, 7.9, 7.2], [0, 1.5, 0], head);
  bit(pg.hair, hairM, [7.7, 8.2, 7.6], [0, 1.6, -0.5], head).rotation.x = -0.35;
  for (const x of [-7.2, 7.2]) bit(pg.ball, skin, [1.3, 2, 1.1], [x, 1, -0.5], head);
  for (const x of [-2.7, 2.7]) {
    bit(pg.ball, eye, [1.15, 1.5, 0.8], [x, 1.8, 6.6], head);
    bit(pg.ball, white, 0.38, [x + 0.35, 2.3, 7.3], head);
    bit(pg.ball, hairM, [1.6, 0.4, 0.5], [x, 4.2, 6.6], head);
  }
  bit(pg.ball, soft('#d98c6a'), [1.6, 0.5, 0.6], [0, -2.6, 6.8], head); // smile
  if (hat === 'cap') {
    bit(pg.capTop, white, [7.9, 6.2, 7.8], [0, 4.5, -0.3], head);
    bit(pg.capTop, top, [8, 3, 7.9], [0, 4.4, -0.3], head);
    bit(pg.brim, top, [7, 0.7, 7.5], [0, 4.6, 2.6], head).rotation.x = 0.12;
    bit(pg.ball, soft('#e0a43a'), 1, [0, 10.6, -0.3], head);
  } else if (hat === 'beanie') {
    bit(pg.capTop, top, [8.1, 7, 8], [0, 4.2, -0.3], head);
    bit(pg.hips, trim, [8.3, 1.8, 8.2], [0, 4.6, -0.3], head);
    bit(pg.ball, soft('#fbf1dc'), 1.9, [0, 11.4, -0.3], head);
  } else if (hat === 'sunhat') {
    bit(pg.capTop, soft('#e8cf8a'), [7.9, 5.6, 7.8], [0, 4.6, -0.3], head);
    bit(g.cyl, soft('#e8cf8a'), [13, 0.5, 13], [0, 4.8, -0.3], head);
    bit(pg.hips, top, [8, 1.2, 7.9], [0, 5.2, -0.3], head);
  }
  return { group: o, body, chest, head, legs, knees, arms, elbows };
}

export const REF_ZOOM = 17;

// Trees and bushes: a few shared shapes (scenery.js) drawn many times at once (instancing), so hundreds stay cheap.
// They sway in the shader, which costs the phone nothing as they never have to be placed again.
const SWAY = { value: 0.05 };
const LEAF_MAT = hazy(new THREE.MeshLambertMaterial({ vertexColors: true })), TRUNK_MAT = hazy(new THREE.MeshLambertMaterial({ color: '#8a5c36', vertexColors: true }));
{
  const haze = LEAF_MAT.onBeforeCompile; LEAF_MAT.map = leafMap();
  LEAF_MAT.onBeforeCompile = (sh) => {
    haze(sh); sh.uniforms.uWind = WIND; sh.uniforms.uSway = SWAY;
    sh.vertexShader = 'uniform float uWind;\nuniform float uSway;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      float swayAt = instanceMatrix[3].x * 0.37 + instanceMatrix[3].z * 0.23;
      transformed.xz += vec2(cos(uWind * 0.9 + swayAt), sin(uWind * 1.1 + swayAt)) * uSway * (position.y + 0.9);`);
  };
  LEAF_MAT.customProgramCacheKey = () => 'leaves';
}
const PROP = {
  pole: new THREE.CylinderGeometry(0.12, 0.16, 5.6, 6).translate(0, 2.8, 0),
  head: new THREE.CylinderGeometry(0.28, 0.42, 0.7, 6),
  bloom: new THREE.IcosahedronGeometry(0.4, 0),
  rock: new THREE.DodecahedronGeometry(1, 0),
};
const LAMP_MAT = hazy(new THREE.MeshLambertMaterial({ color: '#fff3c4', emissive: '#ffd36b', emissiveIntensity: 0.55 }));
const STREET_GLOW = hazeLight(new THREE.MeshBasicMaterial({ color: '#ffcf7a', transparent: true, opacity: 0, depthWrite: false }), 1);
let streetMat = null;
const streetPool = () => (streetMat ||= hazeLight(new THREE.MeshBasicMaterial({ map: floodPool().map, color: '#ffc873', transparent: true, opacity: 0, depthWrite: false }), 1));
const PUDDLE_MAT = hazy(new THREE.MeshLambertMaterial({ color: '#7d97ad', emissive: '#9fb4c8', emissiveIntensity: 0.2, transparent: true, opacity: 0, depthWrite: false }));
const RIPPLE_MAT = hazy(new THREE.MeshBasicMaterial({ color: '#dfeaf4', transparent: true, opacity: 0, depthWrite: false }));
const PUDDLE = { disc: new THREE.CircleGeometry(1, 18).rotateX(-Math.PI / 2), ring: new THREE.RingGeometry(0.82, 1, 20).rotateX(-Math.PI / 2) };
const SNOW = new THREE.Color('#f2f6fa');
const CRIT = { ball: new THREE.SphereGeometry(1, 10, 7), box: new THREE.BoxGeometry(1, 1, 1) };
function hash1(n) { let h = Math.imul(n ^ 0x5bd1e995, 2654435761); h ^= h >>> 15; return (h >>> 0) / 4294967296; }
const BLOOMS = ['#f9a8d4', '#fde047', '#ffffff', '#f87171', '#c4b5fd', '#fb923c'].map((c) => new THREE.Color(c));
const LEAVES = ['#79bd4a', '#94cc55', '#62a844', '#a9cf58', '#559a48'].map((c) => new THREE.Color(c)), PINES = ['#4f9457', '#5fa05a', '#44865a'].map((c) => new THREE.Color(c));

// A little lantern: a dark frame round glass that lights up when the floodlights would be on.
function lantern(o, x, y, z, k = 1) {
  part(g.box, win('#e8d9b0'), [2 * k, 2.6 * k, 2 * k], [x, y, z], o);
  part(g.box, mat('#3b4048'), [2.6 * k, 0.6 * k, 2.6 * k], [x, y - 1.5 * k, z], o); part(g.cone, mat('#3b4048'), [2 * k, 1.6 * k, 2 * k], [x, y + 2 * k, z], o);
  o.userData.lantern = { x, y, z, k };
}

// Things players build: territory banners, waystations, bird tables, watchtowers and great trees.
const treeRing = new THREE.RingGeometry(0.86, 1, 40);
// Royal Birds on guard, each on a post with a royal banner beside the place: { sp, gold }. spots: where the posts stand.
// They look about, and now and then stretch up and turn round.
function royalGuards(m, list, spots) {
  if (!list?.length) return m;
  const gold = mat('#e8a92e'), looks = list.slice(0, spots.length).map((who, i) => {
    const o = new THREE.Group(), [x, z] = spots[i]; o.position.set(x, 0, z); m.group.add(o); shadow(o, 11);
    part(g.cyl, mat('#b3a78f'), [8, 2.4, 8], [0, 1.2, 0], o); part(g.cyl, mat('#d9cfbd'), [6, 2.4, 6], [0, 3.6, 0], o);
    part(g.cyl, mat('#6b4423'), [1.7, 22, 1.7], [0, 15, 0], o); part(g.cyl, gold, [2.7, 1.6, 2.7], [0, 5.600, 0], o);
    part(g.cyl, mat('#9a6a3a'), [1.5, 22, 1.5], [0, 26, 0], o).rotation.z = Math.PI / 2; for (const s of [-1, 1]) part(g.ball, gold, [2.3, 2.3, 2.3], [s * 11.5, 26, 0], o);
    part(g.box, mat('#7c3aed'), [10, 11, 0.7], [0, 18.5, 2.1], o); part(g.box, gold, [10.6, 1.2, 0.9], [0, 13, 2.1], o); part(g.box, gold, [3.4, 3.4, 0.9], [0, 19, 2.3], o).rotation.z = Math.PI / 4;
    const b = moves(royalModel(who.sp, !!who.gold)), up = 27.5 + (ROYAL_FEET[who.sp] || 5.9) * 1.25; b.group.scale.setScalar(1.25); b.group.position.set(0, up, 0); o.add(b.group);
    return (t) => { const q = t * 0.5 + i * 2.1, hop = Math.max(0, Math.sin(q * 0.9)) ** 24; b.group.rotation.set(-0.12, Math.sin(q) * 0.45 + Math.sin(q * 2.7) * 0.2, 0); b.group.position.y = up + hop * 3; };
  });
  const was = m.patrol; m.patrol = { rangeM: was?.rangeM || 1, birds: [...(was?.birds || []), ...looks] }; return m;
}
// Birds that fly round a place. paths (patrols.js) say where each one is; this makes the birds and flies them.
function patrolOf(o, paths, team, color, { size, flap, bank, lands }, rangeM) {
  return { rangeM, birds: paths.map((path, i) => {
    const b = moves(birdModel(team, color)); if (lands) canLand(b, team); b.group.scale.setScalar(size); o.add(b.group);
    let px = 0, pz = 0;
    return (t, R) => {
      const { x, y, z, down, way } = path(t, R), dx = x - px, dz = z - pz, resting = down >= 0.98;
      b.group.position.set(x, y, z); px = x; pz = z;
      if (!resting && Math.hypot(dx, dz) > 0.01) b.group.rotation.y = Math.atan2(dx, dz);
      for (const w of b.wings) w.rotation.z = w.userData.side * Math.sin(t * b.flap * flap + i) * b.amp;
      if (lands) settle(b, resting);
      b.body.rotation.z = -way * bank * (1 - down); // lean into the turn
    };
  }) };
}
// The Pigeon King himself. metal: make him all of one material, for his statue (nestscene.js).
export function kingFigure(metal) {
  const him = new THREE.Group(), b = birdModel('pigeon', PIGEON_COLOR, true).group, K = 4.6; b.scale.setScalar(K); him.add(b);
  const pos = b.children[0].children[0].geometry.attributes.position; let top = -1e9, z = 0, low = 1e9;
  for (let i = 0; i < pos.count; i++) { low = Math.min(low, pos.getY(i)); if (pos.getY(i) > top) { top = pos.getY(i); z = pos.getZ(i); } }
  b.position.y = -low * K; top -= low; // feet on the ground
  const crown = new THREE.Group(); crown.position.set(0, (top - 0.6) * K, (z - 0.4) * K); crown.rotation.x = -0.12; him.add(crown);
  part(g.cyl, shinyGold, [9, 6, 9], [0, 2, 0], crown); part(g.ball, mat('#a3172a'), [7.6, 5.5, 7.6], [0, 5, 0], crown);
  for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2, x = Math.cos(a) * 8.4, c = Math.sin(a) * 8.4; part(g.cone, shinyGold, [2.6, 9, 2.6], [x, 8.5, c], crown); part(g.ball, mat(i % 2 ? '#d5304a' : '#3f8fe0'), [1.4, 1.4, 1.4], [x * 1.09, 2.4, c * 1.09], crown); part(g.ball, shinyGold, [1.2, 1.2, 1.2], [x, 13.4, c], crown); }
  const cloak = new THREE.Mesh(new THREE.CylinderGeometry(15, 32, 62, 14, 1, true, Math.PI * 0.62, Math.PI * 0.76), mat('#b3202f', { side: THREE.DoubleSide })); cloak.position.set(0, 32, -5); him.add(cloak);
  for (let i = 0; i < 13; i++) { const a = Math.PI * (0.62 + (0.76 * i) / 12), f = part(g.ball, mat('#fbf3e6'), [3.8, 3.2, 3.8], [Math.sin(a) * 32, 2.6, Math.cos(a) * 32 - 5], him); f.scale.y = 3 + (i % 2); }
  if (metal) him.traverse((x) => { if (x.isMesh) x.material = metal; });
  return him;
}
// Dress a pigeon for a speedy or armoured mob. It faces +z.
function dressMob(b, sort, i) {
  const pos = b.children[0].children[0].geometry.attributes.position; let top = -1e9, z = 0; for (let j = 0; j < pos.count; j++) if (pos.getY(j) > top) { top = pos.getY(j); z = pos.getZ(j); }
  const hz = z - 0.7;
  if (sort === 'armour') {
    const steel = mat('#aebccb'), rim = mat('#6f7f92');
    part(g.ball, steel, [4, 3.4, 4.1], [0, top - 0.7, hz], b); part(g.cyl, rim, [4.6, 0.7, 4.6], [0, top - 1.2, hz], b); part(g.cone, rim, [0.9, 2.6, 0.9], [0, top + 3.4, hz], b);
    const s = part(g.cyl, steel, [4.6, 0.9, 4.6], [i % 2 ? 4 : -4, top - 9, hz + 2], b); s.rotation.set(Math.PI / 2, 0, i % 2 ? -0.5 : 0.5); part(g.ball, mat('#ffc61a'), [1.5, 1.5, 1.5], [i % 2 ? 4.3 : -4.3, top - 9, hz + 2.8], b);
  } else {
    const red = mat('#e02f3f'), glass = mat('#8fe3ff', { emissive: '#4fc3f7', emissiveIntensity: 0.4 });
    for (const x of [-1.9, 1.9]) { part(g.ball, mat('#3a2110'), [1.9, 1.9, 1.1], [x, top - 1.9, hz + 3], b); part(g.ball, glass, [1.35, 1.35, 1.2], [x, top - 1.9, hz + 3.4], b); }
    part(g.cyl, mat('#3a2110'), [3.8, 0.9, 3.8], [0, top - 1.9, hz], b);
    part(g.cyl, red, [3.9, 1.6, 3.9], [0, top - 6, hz - 0.4], b);
    for (const [x, l, a] of [[-1.3, 11, 0.12], [1.2, 9, -0.1]]) { const t = part(g.box, red, [1.9, 0.5, l], [x, top - 4.8, hz - 4 - l / 2], b); t.rotation.set(0.2, a, 0); }
  }
}
function structModel({ kind, team, color, level = 1, stage = 1, birds = 0, rangeM = 0, guards, sort }) {
  const o = new THREE.Group();
  const wood = mat('#8a5a2b'), dark = mat('#6b4423'), tm = mat(color), stone = mat('#cfc9bf');
  let spin = null, patrolBirds = null, fairy = null;
  if (kind === 'banner') {
    shadow(o, 9);
    part(g.cyl6, stone, [7, 3, 7], [0, 1.5, 0], o);
    part(g.cyl, dark, [1.1, 56, 1.1], [0, 28, 0], o);
    part(g.box, dark, [22, 1.6, 1.6], [0, 54, 0], o);
    part(g.ball, mat('#e0a43a'), [2.2, 2.2, 2.2], [0, 57.5, 0], o);
    hung(o, team, color, 20, 28, 0, 54, 1.6);
  } else if (kind === 'waystation') {
    shadow(o, 16);
    for (const [x, z] of [[-8, -8], [8, -8], [-8, 8], [8, 8]]) part(g.box, dark, [1.6, 22, 1.6], [x, 11, z], o);
    part(g.box, wood, [20, 2, 20], [0, 22, 0], o);
    part(prism, mat('#7a5232'), [24, 9, 24], [0, 34, 0], o);
    for (const z of [-5, 0, 5]) part(g.cyl, mat('#b07a42'), [0.7, 16, 0.7], [0, 25, z], o).rotation.z = Math.PI / 2;
    for (const [x, z] of [[-4, -5], [3, 0], [-1, 5]]) { const b = birdModel(team, color, true).group; b.scale.setScalar(0.32); b.position.set(x, 25.5, z); b.rotation.y = x; o.add(b); }
    part(g.cyl, dark, [0.6, 18, 0.6], [9, 46, 9], o);
    flag(o, team, color, 8, 6, [9, 52, 9.6]);
    part(g.cyl, dark, [0.25, 4, 0.25], [0, 19.5, 9], o); lantern(o, 0, 15.5, 9, 1.5);
  } else if (kind === 'secret') {
    // A secret waystation: a low hollow boulder under a mossy roof, with a diamond on top and a bird resting in the doorway.
    shadow(o, 14);
    const moss = mat('#5f8a45');
    for (let i = 0; i < 9; i++) { const a = 0.55 + (i / 9) * (Math.PI * 2 - 0.5); part(g.ball, stone, [5, 6 + (i % 3), 5], [Math.sin(a) * 9, 4, Math.cos(a) * 9], o); }
    part(g.cyl6, dark, [8, 12, 8], [0, 6, -1], o);
    part(g.cone, moss, [15, 9, 15], [0, 16, 0], o);
    for (const [x, z] of [[-11, 7], [12, 5], [8, -11]]) part(g.ball, moss, [3.4, 2.4, 3.4], [x, 1.4, z], o);
    const gem = new THREE.Mesh(new THREE.OctahedronGeometry(1), new THREE.MeshStandardMaterial({ color: '#bdefff', emissive: '#6fd3f2', emissiveIntensity: 0.5, flatShading: true }));
    gem.scale.set(3, 4.2, 3); gem.position.y = 25; o.add(gem);
    const b = birdModel(team, color, true).group; b.scale.setScalar(0.32); b.position.set(0, 1, 11); o.add(b);
  } else if (kind === 'table') {
    shadow(o, 9);
    part(g.box, dark, [2, 20, 2], [0, 10, 0], o);
    for (const a of [0, Math.PI / 2]) { const f = part(g.box, dark, [9, 1.2, 1.2], [0, 1, 0], o); f.rotation.y = a; }
    part(g.box, wood, [15, 1.4, 15], [0, 20.5, 0], o);
    for (const [x, z, w, d] of [[0, 7, 15, 1], [0, -7, 15, 1], [7, 0, 1, 15], [-7, 0, 1, 15]]) part(g.box, dark, [w, 1.6, d], [x, 21.8, z], o);
    for (const [x, z] of [[-6, -6], [6, 6]]) part(g.box, dark, [1, 9, 1], [x, 25.5, z], o);
    part(prism, boards(color), [18, 5, 18], [0, 30, 0], o); lantern(o, 0, 27, 8.4);
    for (let i = 0; i < 14; i++) part(g.ball, mat(i % 2 ? '#e6c25a' : '#c99a3e'), [0.8, 0.5, 0.8], [((i * 37) % 11) - 5, 21.6, ((i * 53) % 11) - 5], o);
    const b = birdModel(team, color, true).group; b.scale.setScalar(0.32); b.position.set(3, 21.6, -2); b.rotation.y = 2; o.add(b);
  } else if (kind === 'rookery') {
    // A rookery: a big untidy nest of sticks on an old stump, with a team flag and a few birds perched round the rim.
    shadow(o, 16);
    part(g.cyl6, dark, [12, 6, 12], [0, 3, 0], o);
    part(g.cyl6, mat('#7a5232'), [18 + 2 * level, 5, 18 + 2 * level], [0, 8, 0], o);
    for (let i = 0; i < 18; i++) {
      const a = (i / 18) * Math.PI * 2, r = 9 + level;
      const st = part(g.box, i % 2 ? wood : dark, [1, 1, 11], [Math.cos(a) * r, 10.5 + (i % 3) * 0.6, Math.sin(a) * r], o);
      st.rotation.y = -a + 0.5; st.rotation.x = 0.25;
    }
    part(g.cyl6, mat('#5b3a24'), [15 + 2 * level, 1.2, 15 + 2 * level], [0, 10.4, 0], o);
    part(g.cyl, dark, [0.7, 22, 0.7], [-6, 19, -6], o);
    const fl = part(g.box, tm, [7, 4.5, 0.4], [-2.4, 27.5, -6], o); fl.userData.flag = true;
    for (let i = 0; i < 2 + level; i++) { const a = (i / (2 + level)) * Math.PI * 2 + 0.4, b = birdModel(team, color, true).group; b.scale.setScalar(0.28); b.position.set(Math.cos(a) * (8 + level), 11.5, Math.sin(a) * (8 + level)); b.rotation.y = -a; o.add(b); }
  } else if (kind === 'mob') {
    // A pigeon mob: birds sitting and strutting all round an outpost. birds: how many to draw. sort: 'fast' ones wear racing goggles and
    // a red scarf blowing behind, 'armour' ones a steel helmet and a shield (SORTS in king.js).
    for (let i = 0; i < birds; i++) {
      const a = i * 2.4, r = 25 + ((i * 7) % 5) * 5, b = birdModel('pigeon', PIGEON_COLOR, true).group;
      b.scale.setScalar(0.95 + ((i * 5) % 4) * 0.12); b.position.set(Math.cos(a) * r, 0, Math.sin(a) * r); b.rotation.y = i * 1.9; o.add(b);
      if (sort) dressMob(b, sort, i);
    }
    patrolBirds = patrolOf(o, mobPatrol(Math.min(16, birds + 8)), 'pigeon', PIGEON_COLOR, { size: 1.7, flap: 1, bank: 0.3 }, 1);
  } else if (kind === 'king') {
    // The Pigeon King: a pigeon as tall as a house, in a gold crown and a red cloak, with a ruff of white fur.
    const him = kingFigure(); him.position.set(-52, 0, 26); o.add(him); shadow(him, 34); // beside the outpost, not inside it
    patrolBirds = patrolOf(o, mobPatrol(18, 1.4), 'pigeon', PIGEON_COLOR, { size: 1.9, flap: 1, bank: 0.3 }, 1);
  } else if (kind === 'guard') {
    // Royal Guards: big pigeons in steel helmets with a red plume, each with a spear.
    for (let i = 0; i < birds; i++) {
      const a = i * 2.1 + 0.5, r = 29 + (i % 2) * 8, m = new THREE.Group(), b = birdModel('pigeon', PIGEON_COLOR, true).group; m.position.set(Math.cos(a) * r, 0, Math.sin(a) * r); m.rotation.y = Math.PI / 2 - a; o.add(m);
      b.scale.setScalar(1.7); m.add(b);
      const pos = b.children[0].children[0].geometry.attributes.position; let top = -1e9, z = 0, low = 1e9; for (let j = 0; j < pos.count; j++) { low = Math.min(low, pos.getY(j)); if (pos.getY(j) > top) { top = pos.getY(j); z = pos.getZ(j); } }
      b.position.y = -low * 1.7; top -= low;
      const hy = (top - 0.9) * 1.7, hz = (z - 0.7) * 1.7; part(g.ball, shinyGold, [6.4, 5.4, 6.6], [0, hy, hz], m); part(g.cyl, shinyGold, [7.6, 1, 7.6], [0, hy - 0.6, hz], m); part(g.ball, mat('#d5304a'), [1.4, 4.6, 6.2], [0, hy + 5, hz - 1.6], m);
      part(g.cyl, dark, [0.8, 34, 0.8], [11, 17, 2], m); part(g.cone, mat('#dfe6ee'), [2.2, 7, 2.2], [11, 37, 2], m);
    }
  } else if (kind === 'cage') {
    // Caged birds: a big round birdcage on a wooden base, with a team bird or two inside and pigeon guards by the door. birds: guards left.
    const iron = mat('#4a5260'); shadow(o, 20);
    part(g.cyl, dark, [17, 3, 17], [0, 1.5, 0], o);
    for (let i = 0; i < 14; i++) { const a = (i / 14) * Math.PI * 2; part(g.cyl, iron, [0.6, 24, 0.6], [Math.cos(a) * 14.5, 15, Math.sin(a) * 14.5], o); const b = part(g.cyl, iron, [0.6, 17, 0.6], [Math.cos(a) * 7.4, 30.5, Math.sin(a) * 7.4], o); b.rotation.set(Math.sin(a) * -1.12, 0, Math.cos(a) * 1.12, 'XYZ'); }
    for (const y of [14, 27]) { const r = new THREE.Mesh(new THREE.TorusGeometry(14.5, 0.8, 6, 24), iron); r.rotation.x = Math.PI / 2; r.position.y = y; o.add(r); }
    part(g.ball, shinyGold, [2.4, 2.4, 2.4], [0, 36, 0], o); part(g.box, shinyGold, [4, 5, 2], [0, 14, 15.4], o);
    ['robin', 'owl', 'eagle'].forEach((t, i) => { const a = i * 2.1 + 0.6, b = birdModel(t, TEAMS[t]?.color || color, true).group; b.scale.setScalar(0.62); b.position.set(Math.cos(a) * 7, 6, Math.sin(a) * 7); b.rotation.y = i * 1.8; o.add(b); });
    for (let i = 0; i < birds; i++) { const b = birdModel('pigeon', PIGEON_COLOR, true).group, x = i ? -26 : 26; b.scale.setScalar(1.75); b.position.set(x, 0, 15); b.rotation.y = i ? 0.4 : -0.4; o.add(b); dressMob(b, 'armour', i); }
  } else if (kind === 'freed') { // birds you've let out, following you to the Roost
    patrolBirds = patrolOf(o, mobPatrol(birds, 0.62), team, color, { size: 1.15, flap: 1, bank: 0.3 }, 1);
  } else if (kind === 'roost') {
    // The Rebel Roost: a big shared nest on a round timber deck, inside a ring of sharpened stakes, with all four teams' flags.
    shadow(o, 26);
    for (let i = 0; i < 26; i++) {
      const a = (i / 26) * Math.PI * 2; if (Math.abs(a - Math.PI / 2) < 0.3) continue; // the way in
      const h = 11 + (i % 3) * 1.4, x = Math.cos(a) * 24, z = Math.sin(a) * 24;
      part(g.cyl6, i % 2 ? wood : dark, [1.7, h, 1.7], [x, h / 2, z], o); part(g.cone, mat('#c99a5e'), [1.7, 3, 1.7], [x, h + 1.5, z], o);
    }
    for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; part(g.cyl6, dark, [1.5, 12, 1.5], [Math.cos(a) * 11, 6, Math.sin(a) * 11], o); }
    part(g.cyl, wood, [15, 2, 15], [0, 13, 0], o);
    for (let i = 0; i < 22; i++) { const a = (i / 22) * Math.PI * 2, st = part(g.box, i % 2 ? wood : dark, [1.3, 1.3, 12], [Math.cos(a) * 11, 15.5 + (i % 3), Math.sin(a) * 11], o); st.rotation.y = -a + 0.5; st.rotation.x = 0.25; }
    part(g.cyl, mat('#5b3a24'), [10.5, 1.4, 10.5], [0, 15, 0], o);
    for (let i = 0; i < 5; i++) part(g.box, wood, [6, 0.7, 0.9], [0, 2.4 + i * 2.4, 19 - i * 1.4], o); // steps up
    Object.entries(TEAMS).forEach(([t, d], i) => {
      const a = Math.PI / 4 + (i * Math.PI) / 2, x = Math.cos(a) * 13, z = Math.sin(a) * 13;
      part(g.cyl, dark, [0.7, 30, 0.7], [x, 27, z], o); flag(o, t, d.color, 9, 7, [x + 4.6, 38, z]);
      const b = birdModel(t, d.color, true).group; b.scale.setScalar(0.36); b.position.set(Math.cos(a + 0.8) * 6, 16, Math.sin(a + 0.8) * 6); b.rotation.y = i * 1.7; o.add(b);
    });
    lantern(o, 7, 14, 23, 1.6); lantern(o, -7, 14, 23, 1.6);
  } else if (kind === 'fire') {
    // A signal fire: a ring of stones, a stack of logs and tall flames, with a team pennant beside it.
    shadow(o, 9);
    for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2; part(g.ball, stone, [2.2, 1.6, 2.2], [Math.cos(a) * 6.5, 0.8, Math.sin(a) * 6.5], o); }
    for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2, lg = part(g.cyl, dark, [1, 9, 1], [Math.cos(a) * 1.6, 3.6, Math.sin(a) * 1.6], o); lg.rotation.z = Math.cos(a) * 0.5; lg.rotation.x = -Math.sin(a) * 0.5; }
    const flame = new THREE.Group(); o.add(flame);
    const hot = (c) => new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 0.9, flatShading: true });
    for (const [c, s, y] of [['#ff7a1a', 6, 7], ['#ffb02e', 4.4, 9], ['#ffe27a', 2.6, 11]]) { const f = new THREE.Mesh(new THREE.ConeGeometry(1, 1, 6), hot(c)); f.scale.set(s, s * 1.9, s); f.position.y = y; flame.add(f); }
    spin = flame; // turns and bobs gently, like a flickering flame
    part(g.cyl, dark, [0.5, 18, 0.5], [8, 9, 0], o);
    const fl = part(g.box, tm, [5, 3.2, 0.4], [10.5, 16, 0], o); fl.userData.flag = true;
  } else if (kind === 'scout') {
    // A scouting tower: a tall thin mast with a crow's nest and a big spyglass.
    shadow(o, 8);
    part(g.cyl6, stone, [6, 3, 6], [0, 1.5, 0], o);
    for (const [x, z] of [[-2.5, -2.5], [2.5, 2.5], [-2.5, 2.5], [2.5, -2.5]]) part(g.box, dark, [1, 44, 1], [x * 0.6, 23, z * 0.6], o).rotation.z = x * 0.012;
    for (let y = 8; y < 44; y += 8) part(g.box, wood, [5, 0.6, 5], [0, y, 0], o);
    part(g.cyl, wood, [6, 1.2, 6], [0, 45, 0], o);
    part(g.cyl, tm, [6.4, 3.4, 6.4], [0, 47.5, 0], o);
    const scope = part(g.cyl, mat('#c9a24a'), [1.3, 9, 1.3], [0, 50.5, 2], o); scope.rotation.x = Math.PI / 2.4;
    part(g.cyl, dark, [0.5, 10, 0.5], [-2.6, 54, -2.6], o);
    const fl = part(g.box, tm, [5, 3.2, 0.4], [0, 57.4, -2.6], o); fl.userData.flag = true;
    lantern(o, -2.6, 61, -2.6, 1.3);
  } else if (kind === 'post') {
    // A lookout post: a little platform on stilts with a ladder, a telescope and a small team flag.
    const h = 20 + 3 * level;
    shadow(o, 10);
    for (const [x, z] of [[-5, -5], [5, -5], [-5, 5], [5, 5]]) part(g.box, dark, [1.4, h, 1.4], [x, h / 2, z], o);
    for (const y of [6, 13]) for (const a of [0, Math.PI / 2]) { const r = part(g.box, wood, [10, 0.8, 0.8], [0, y, 0], o); r.rotation.y = a; }
    for (const x of [-1.8, 1.8]) part(g.box, wood, [0.6, h, 0.6], [x, h / 2, 6.6], o).rotation.x = -0.12;
    for (let y = 3; y < h; y += 3.5) part(g.box, wood, [4, 0.5, 0.5], [0, y, 6.6 - y * 0.12], o);
    part(g.box, wood, [13, 1.4, 13], [0, h, 0], o);
    for (const [x, z, w, d] of [[0, 6, 13, 0.8], [0, -6, 13, 0.8], [6, 0, 0.8, 13], [-6, 0, 0.8, 13]]) part(g.box, dark, [w, 3, d], [x, h + 2, z], o);
    part(g.cyl, dark, [0.6, 4, 0.6], [2, h + 2.7, -2], o);
    const scope = part(g.cyl, mat('#c9a24a'), [1.1, 7, 1.1], [2, h + 5, -2], o); scope.rotation.z = Math.PI / 2.6; scope.rotation.y = 0.6;
    for (let i = 0; i < level; i++) part(g.box, mat('#e0a43a'), [1.6, 1.6, 0.5], [-4 + i * 2, h - 2.5, 6.3], o);
    part(g.cyl, dark, [0.5, 12, 0.5], [-5, h + 6, -5], o);
    flag(o, team, color, 6, 4, [-5, h + 10, -4.4]);
    lantern(o, 5.5, h + 5.4, 6, 0.9);
  } else if (kind === 'tower') {
    const h = 34 + 7 * level;
    shadow(o, 14);
    for (const [x, z] of [[-7, -7], [7, -7], [-7, 7], [7, 7]]) { const l = part(g.box, dark, [2, h, 2], [x * 0.8, h / 2, z * 0.8], o); l.rotation.z = -x * 0.012; l.rotation.x = z * 0.012; }
    for (let y = 10; y < h - 4; y += 12) for (const a of [0, Math.PI / 2]) { const r = part(g.box, wood, [13, 1, 1], [0, y, 0], o); r.rotation.y = a; }
    part(g.box, wood, [18, 2, 18], [0, h, 0], o);
    for (const [x, z, w, d] of [[0, 8.5, 18, 1], [0, -8.5, 18, 1], [8.5, 0, 1, 18], [-8.5, 0, 1, 18]]) part(g.box, wood, [w, 4, d], [x, h + 3, z], o);
    for (const [x, z] of [[-8, -8], [8, -8], [-8, 8], [8, 8]]) part(g.box, dark, [1.2, 11, 1.2], [x, h + 6.5, z], o);
    part(g.cone, boards(color), [15, 10, 15], [0, h + 17, 0], o).rotation.y = Math.PI / 8;
    for (let i = 0; i < level; i++) part(g.box, mat('#e0a43a'), [2, 2, 0.6], [-6 + i * 3, h - 3, 8.4], o);
    part(g.cyl, dark, [0.5, 10, 0.5], [0, h + 26, 0], o);
    flag(o, team, color, 7, 5, [0, h + 28, 0.6]);
    part(g.cyl, dark, [0.25, 3, 0.25], [0, h + 12, 7], o); lantern(o, 0, h + 8.5, 7, 1.5);
    // The tower's birds patrol: they circle out as far as the edge of its range, and take turns to land on the platform for a rest.
    patrolBirds = patrolOf(o, towerPatrol(Math.min(8, birds), h + 3), team, color, { size: 0.9, flap: 1, bank: 0.25, lands: true }, rangeM);
  } else if (kind === 'ambush') {
    // A flock circling high in the clouds: no base, just birds wheeling round, now and then dipping lower.
    patrolBirds = patrolOf(o, ambushPatrol(Math.min(10, Math.max(3, birds))), team, color, { size: 0.45, flap: 0.7, bank: 0.35 }, rangeM);
  } else if (kind === 'tree') {
    const k = [0, 0.35, 0.6, 0.85, 1.15, 1.45][stage] || 1;
    // Whose it is, to see at a glance: a ring of the team's colour on the ground and a banner at the edge of the leaves.
    const lit = TEAMS[team]?.lit || color, rr = Math.max(15, 40 * k);
    const ring = part(treeRing, mat(lit, { emissive: lit, emissiveIntensity: 0.45, side: THREE.DoubleSide }), [rr, rr, 1], [0, 1.1, 0], o); ring.rotation.x = -Math.PI / 2;
    // the same hanging banner as nests and outposts
    const fw = 9 + 7 * k, fh = fw * 1.4, by = fh + 7 + 16 * k, fx = -rr * 0.72, fz = rr * 0.72;
    const banner = new THREE.Group(); banner.position.set(fx, 0, fz); o.add(banner);
    part(g.cyl, dark, [0.9, by + 3, 0.9], [0, (by + 3) / 2, 0], banner); part(g.cyl, dark, [0.8, fw * 1.24, 0.8], [0, by, 0], banner).rotation.z = Math.PI / 2;
    part(g.ball, mat('#e0a43a'), [1.8, 1.8, 1.8], [0, by + 4, 0], banner);
    hung(banner, team, color, fw, fh, 0, by, 1.6);
    shadow(o, 34 * k);
    const bark = mat(stage >= 5 ? '#5b4129' : '#6b4a2b');
    if (stage === 1) {
      part(g.cone, mat('#7a5233'), [10, 3, 10], [0, 1.5, 0], o);
      part(g.cyl, bark, [0.8, 10, 0.8], [0, 6, 0], o);
      for (const s of [-1, 1]) { const l = part(g.ball, mat('#7fb24f'), [4, 1, 2.2], [s * 3.5, 10, 0], o); l.rotation.z = s * 0.5; }
      spin = part(g.octa, mat('#ffe08a', { emissive: '#ffcf4d', emissiveIntensity: 0.6 }), [1.6, 2.4, 1.6], [0, 17, 0], o);
    } else {
      const trunk = 40 * k;
      part(g.cyl6, bark, [7 * k, trunk, 7 * k], [0, trunk / 2, 0], o);
      for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2, r = part(g.cone, bark, [4 * k, 10 * k, 4 * k], [Math.cos(a) * 6 * k, 3 * k, Math.sin(a) * 6 * k], o); r.rotation.z = Math.cos(a) * 0.9; r.rotation.x = -Math.sin(a) * 0.9; }
      const leaf = ['#74b84a', '#88c755', '#9bd463'].map((c) => leafy(c));
      const blobs = [[0, 1.05, 0, 1], [0.6, 0.9, 0.2, 0.75], [-0.55, 0.92, -0.25, 0.78], [0.15, 0.88, -0.65, 0.7], [-0.2, 0.86, 0.62, 0.72], [0, 1.4, 0, 0.7]];
      blobs.forEach(([x, y, z, r], i) => part(crown('puff'), leaf[i % 3], [26 * k * r, 22 * k * r, 26 * k * r], [x * 26 * k, trunk * y + 10 * k, z * 26 * k], o));
      // where the fairy lights hang: spread over the outside of the leaves
      fairy = [];
      blobs.forEach(([x, y, z, q], i) => {
        const n = 8 + stage * 2;
        for (let j = 0; j < n; j++) {
          const v = 1 - (2 * (j + 0.5)) / n, a = j * 2.4 + i, w = Math.sqrt(1 - v * v);
          const pt = [x * 26 * k + Math.cos(a) * w * 26 * k * q, trunk * y + 10 * k + v * 22 * k * q, z * 26 * k + Math.sin(a) * w * 26 * k * q];
          if (!blobs.some(([X, Y, Z, Q], m) => m !== i && Math.hypot((pt[0] - X * 26 * k) / (26 * k * Q), (pt[1] - trunk * Y - 10 * k) / (22 * k * Q), (pt[2] - Z * 26 * k) / (26 * k * Q)) < 1)) fairy.push(pt);
        }
      });
      // a big ribbon round the trunk, with a bow
      const rib = mat(lit), ry = trunk * 0.36; part(g.cyl, rib, [7.9 * k, 9 * k, 7.9 * k], [0, ry, 0], o);
      for (const q of [-1, 1]) { const b = part(g.ball, rib, [5 * k, 3.2 * k, 2 * k], [q * 4.6 * k, ry + k, 8.6 * k], o); b.rotation.z = q * 0.35; const e = part(g.box, rib, [2.4 * k, 9 * k, 0.8 * k], [q * 2.6 * k, ry - 6 * k, 8.8 * k], o); e.rotation.z = q * 0.3; }
      part(g.ball, tm, [2.2 * k, 2.2 * k, 2.2 * k], [0, ry + k, 9.4 * k], o);
      if (stage >= 4) for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; part(g.ball, mat('#ffe08a', { emissive: '#ffcf4d', emissiveIntensity: 0.7 }), [1.6, 1.6, 1.6], [Math.cos(a) * 24 * k, trunk * 0.85, Math.sin(a) * 24 * k], o); }
      if (stage >= 5) part(g.ball, mat('#f5d0e6'), [14 * k, 8 * k, 14 * k], [0, trunk * 1.55 + 10 * k, 0], o);
    }
  } else if (kind === 'seed') {
    const r = part(g.disc, mat('#ffe08a', { emissive: '#ffcf4d', emissiveIntensity: 0.8, transparent: true, opacity: 0.7, side: THREE.DoubleSide }), [12, 12, 1], [0, 0.6, 0], o);
    r.rotation.x = -Math.PI / 2;
    spin = part(g.octa, mat('#ffe08a', { emissive: '#ffcf4d', emissiveIntensity: 0.8 }), [3, 4.5, 3], [0, 12, 0], o);
  }
  const at = Math.max(15, 40 * ([0, 0.35, 0.6, 0.85, 1.15, 1.45][stage] || 1)) * 0.72 + 6; // by a great tree, across from its banner
  return royalGuards({ group: o, spin, patrol: patrolBirds, fairy, lit: TEAMS[team]?.lit }, guards, [[at, at], [at + 24, at - 14], [at - 26, at + 12]]);
}

// How each thing players build is lit. Spotlights are for places that want to be seen (nests and outposts get four);
// small, quiet or natural things have a gentle light of their own, and a rookery is secret, so it stays dark.
const STRUCT_LIGHT = {
  tower: { spots: 4 }, banner: { spots: 2 },
  waystation: { glow: 0.75, reach: 16, pool: 1.3 }, secret: { glow: 0.45, reach: 14, pool: 0.9 }, table: { glow: 0.7, reach: 12, pool: 1.3 }, scout: { glow: 0.7, reach: 18, pool: 1 }, post: { glow: 0.45, reach: 11, pool: 0.9 },
  fire: { glow: 0.9, reach: 9, pool: 3.4, fire: true }, tree: { glow: 0.3, reach: 40, pool: 0.9 }, rookery: null,
  mob: null, guard: null, cage: null, freed: null, king: { spots: 4 }, roost: { glow: 0.85, reach: 26, pool: 2.4 },
};
// Floodlights: at night and in bad weather every nest and outpost has four spotlights on the ground aimed up
// at it, with beams you can see, and lights on behind its windows. It's all done in the shader (no real lights), so any
// number of them stay cheap.
const FLOOD = { value: 0 };                       // how strong (0: off)
const FLOOD_OUT = 1.3;                            // how far out the lamps stand, compared with the model's own patch of ground
const AIM = 0.5;                                  // how far up the model they point
const LAMP_AT = [0, 1, 2, 3].map((i) => Math.PI / 4 + (i * Math.PI) / 2);
// Each model gets its own copy of its materials, sharing one set of numbers: where it stands, its scale and its size.
function floodlit(m, U, made, soft) {
  if (!m.isMeshLambertMaterial) return m; // flames and shadows look after themselves
  if (made.has(m)) return made.get(m);
  const c = m.clone(), before = m.onBeforeCompile, key = m.customProgramCacheKey(), win = m.name === 'window';
  c.onBeforeCompile = (sh, r) => {
    before.call(m, sh, r);
    Object.assign(sh.uniforms, U, { uFlood: FLOOD });
    sh.vertexShader = 'varying vec3 vFloodP;\nuniform vec4 uBase;\n' + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n  vFloodP = ((modelMatrix * vec4(transformed, 1.0)).xyz - uBase.xyz) / uBase.w;');
    sh.fragmentShader = 'uniform float uFlood;\nuniform vec2 uSize;\nuniform float uLamps;\nuniform vec4 uGlow;\nuniform float uReach;\nuniform vec3 uGlowCol;\nvarying vec3 vFloodP;\n' + sh.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n' + (win ? `
      // a lit room behind the glass
      diffuseColor.rgb *= 1.0 - 0.8 * uFlood;
      totalEmissiveRadiance += vec3(1.0, 0.45, 0.07) * uFlood;` : soft ? `
      // a gentle light from the lantern, fire or fairy lights
      vec3 gl = vFloodP - uGlow.xyz;
      totalEmissiveRadiance += diffuseColor.rgb * uGlowCol * uFlood * uGlow.w * (0.2 + 0.8 / (1.0 + dot(gl, gl) / (uReach * uReach)));` : `
      vec3 beam = vec3(0.0);
      for (int i = 0; i < 4; i++) {
        if (float(i) >= uLamps) break;
        float a = 0.7853982 + float(i) * 1.5707963;
        vec3 lamp = vec3(cos(a) * uSize.x, 1.0, sin(a) * uSize.x), to = vFloodP - lamp;
        vec3 dir = normalize(to), aim = normalize(vec3(0.0, uSize.y * ${AIM.toFixed(2)}, 0.0) - lamp);
        float spot = smoothstep(0.80, 0.93, dot(dir, aim)), face = max(0.0, dot(normal, -dir));
        beam += vec3(1.0, 0.9, 0.7) * spot * (0.15 + face) / (1.0 + 0.5 * dot(to, to) / dot(uSize, uSize));
      }
      totalEmissiveRadiance += diffuseColor.rgb * uFlood * (0.14 + 0.5 * beam);`));
    hazeLandmark(sh);
  };
  c.customProgramCacheKey = () => (win ? 'window' : soft ? 'softlit' : 'flood') + key;
  made.set(m, c);
  return c;
}
let poolMat = null;
function floodPool() {
  if (poolMat) return poolMat;
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const x = c.getContext('2d'), gr = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, 'rgba(255,226,160,1)'); gr.addColorStop(0.55, 'rgba(255,220,145,0.8)'); gr.addColorStop(0.8, 'rgba(255,214,130,0.25)'); gr.addColorStop(1, 'rgba(255,210,120,0)');
  x.fillStyle = gr; x.fillRect(0, 0, 128, 128);
  const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace;
  return (poolMat = hazeLight(new THREE.MeshBasicMaterial({ map, transparent: true, opacity: 0, depthWrite: false }), 0.85));
}
// All four beams, and all four lamps, as one shape each, for a model of size 1: stretched to fit each model.
const BEAM_MAT = hazeLight(new THREE.MeshBasicMaterial({ color: '#fff0c2', vertexColors: true, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide }), 0.95, 0.35);
const beamGeom = (count) => {
  const pos = [], col = [], N = 14, up = new THREE.Vector3(0, 1, 0);
  for (const a of LAMP_AT.slice(0, count)) {
    const from = new THREE.Vector3(Math.cos(a), 0.02, Math.sin(a)), to = new THREE.Vector3(0, AIM, 0);
    const d = to.clone().sub(from).normalize(), u = d.clone().cross(up).normalize(), v = u.clone().cross(d);
    const at = (k, i) => { const t = (i / N) * Math.PI * 2, w = 0.035 + 0.27 * k; return from.clone().lerp(to, k).addScaledVector(u, Math.cos(t) * w).addScaledVector(v, Math.sin(t) * w); };
    const put = (k, i) => { pos.push(...at(k, i).toArray()); col.push(1, 1, 1, (1 - k) ** 1.4); };
    const R = 5;
    for (let q = 0; q < R; q++) for (let i = 0; i < N; i++) { const k0 = q / R, k1 = (q + 1) / R; put(k0, i); put(k1, i); put(k1, i + 1); put(k0, i); put(k1, i + 1); put(k0, i + 1); }
  }
  const ge = new THREE.BufferGeometry();
  ge.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); ge.setAttribute('color', new THREE.Float32BufferAttribute(col, 4));
  return ge;
};
const BEAMS = { 2: beamGeom(2), 4: beamGeom(4) }; // two lamps stand on the side the flag faces
const CASE_MAT = hazy(new THREE.MeshLambertMaterial({ color: '#3b4048', flatShading: true }), { shrink: false }), LENS_MAT = hazy(new THREE.MeshBasicMaterial({ color: '#fffbe6' }), { shrink: false });
const HALO_MAT = new THREE.MeshBasicMaterial({ color: '#ffc65c', transparent: true, opacity: 0, depthWrite: false });
// Fairy lights in each team's colour, with paler ones in between.
const FAIRY = new Map();
function fairyLights(lit = '#ffc861') {
  if (!FAIRY.has(lit)) FAIRY.set(lit, [new THREE.Color(lit).lerp(new THREE.Color('#ffffff'), 0.45), new THREE.Color(lit)].map((c) => ({ base: c, mat: new THREE.MeshBasicMaterial({ color: c }) })));
  return FAIRY.get(lit);
}
const LAMPLIGHT = new THREE.Vector3(1, 0.82, 0.52), FIRELIGHT = new THREE.Vector3(1, 0.55, 0.2);
let firePoolMat = null;
const firePool = () => firePoolMat || (firePoolMat = hazeLight(floodPool().clone(), 0.85));
// Fairy lights twinkle: two sets, brightening in turn.
function twinkle(t) { for (const set of FAIRY.values()) set.forEach((f, i) => f.mat.color.copy(f.base).multiplyScalar(0.8 + 0.2 * Math.sin(t * 1.8 + i * Math.PI))); }
function addFloodlights(model, how = { spots: 4 }) {
  const group = model.group, shades = [], made = new Map(), skip = new Set(), box = new THREE.Box3(), b = new THREE.Box3();
  model.spin?.traverse((o) => skip.add(o)); // the floating token on top doesn't count towards the height
  group.updateMatrixWorld(true);
  const lan = group.userData.lantern;
  const U = { uLamps: { value: how.spots || 0 }, uGlow: { value: new THREE.Vector4(0, 8, 0, how.glow || 0) }, uReach: { value: how.reach || 1 }, uGlowCol: { value: how.fire ? FIRELIGHT : LAMPLIGHT }, uBase: { value: new THREE.Vector4(0, 0, 0, 1) }, uSize: { value: new THREE.Vector2(20, 40) } };
  let r = 0;
  group.traverse((o) => {
    if (!o.isMesh) return;
    if (o.material === shadowMat) { r = Math.max(r, o.scale.x); shades.push(o); return; }
    if (!skip.has(o)) { o.geometry.boundingBox || o.geometry.computeBoundingBox(); box.union(b.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld)); }
    o.material = floodlit(o.material, U, made, !how.spots);
  });
  r = (r || 20) * (how.spots ? FLOOD_OUT : 1);
  const h = Math.max(12, box.max.y);
  U.uSize.value.set(r, h);
  part(g.disc, FOOT_MIST, [r * 1.9, r * 1.9, 1], [0, 0.6, 0], group).rotation.x = -Math.PI / 2;
  const lights = new THREE.Group(); group.add(lights);
  const pr = r * (how.pool || 1.25);
  const pool = part(g.disc, how.fire ? firePool() : floodPool(), [pr, pr, 1], [0, 0.8, 0], lights); pool.rotation.x = -Math.PI / 2; pool.renderOrder = 1;
  if (lan) {
    U.uGlow.value.set(lan.x, lan.y, lan.z, how.glow || 0);
    for (const q of [2.6, 4.2]) part(g.ball, HALO_MAT, [q * lan.k, q * lan.k, q * lan.k], [lan.x, lan.y, lan.z], lights).renderOrder = 3;
  }
  if (model.fairy) {
    U.uGlow.value.y = h * 0.6;
    const M = new THREE.Matrix4(), size = 1.2 + r / 40;
    fairyLights(model.lit).forEach((f, i) => {
      const pts = model.fairy.filter((_, j) => j % 2 === i), m = new THREE.InstancedMesh(g.octa, f.mat, pts.length);
      pts.forEach((p, j) => m.setMatrixAt(j, M.makeScale(size, size, size).setPosition(...p))); lights.add(m);
    });
  }
  if (how.spots) part(BEAMS[how.spots], BEAM_MAT, [r, h, r], [0, 1, 0], lights).renderOrder = 2;
  const k = Math.min(1.4, 0.6 + r / 50), lamps = new THREE.Group(); lights.add(lamps);
  for (const a of LAMP_AT.slice(0, how.spots || 0)) {
    const l = new THREE.Group(); l.position.set(Math.cos(a) * r, 1.6 * k, Math.sin(a) * r); l.scale.setScalar(k); lamps.add(l);
    l.lookAt(0, h * AIM, 0); // looks along +z
    part(g.box, CASE_MAT, [3.6, 3, 2.6], [0, 0, -1.2], l); part(g.box, LENS_MAT, [2.8, 2.2, 0.4], [0, 0, 0.2], l);
  }
  if (how.spots) joinSame(lamps);
  // The soft dark patch under a model would dull its pool of light, so it's one or the other.
  return {
    show(on) { lights.visible = on; for (const m of shades) m.visible = !on; },
    place(p, k, t) {
      U.uBase.value.set(p.x, p.y, p.z, k);
      if (how.fire) { const f = 0.88 + 0.08 * Math.sin(t * 9 + p.x) + 0.06 * Math.sin(t * 15.7 + p.z); U.uGlow.value.w = how.glow * f; pool.scale.set(pr * f, pr * f, 1); } // flickers
    },
  };
}

const BLOCK = 220;     // metres: houses are made and drawn in squares this big
const PEEP_NEAR = 60;  // metres: a building further than this from you can't hide you
const CALM_MS = 1500;  // this long after anything last moved the view, draw half as often to save battery
let houseIds = 0;
export class World3D {
  constructor(map) {
    this.map = map;
    this.items = new Set(); this.lively = new Set(); // lively: people, birds and sky battles, which move about
    this.origin = null;
    this.scene = new THREE.Scene();
    this.hemi = new THREE.HemisphereLight(DAY.sky, DAY.grass, DAY.fill); this.scene.add(this.hemi);
    const sun = new THREE.DirectionalLight(DAY.sun, DAY.power); sun.position.set(-0.7, 0.9, 0.6); this.scene.add(sun); this.sun = sun;
    // Soft shadows from buildings, trees and models, cast onto an invisible ground sheet that only shows shadow.
    this.shadows = true; this.light = 1; this.shadowDir = new THREE.Vector3(-0.85, 0.8, 0.6).normalize();
    sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.4; sun.shadow.radius = 2.2; // soft edges
    this.scene.add(sun.target);
    this.groundMat = new THREE.ShadowMaterial({ color: 0x3d2c48, opacity: 0.46, depthWrite: false });
    this.ground = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), this.groundMat);
    this.ground.receiveShadow = true; this.ground.renderOrder = -2; this.ground.frustumCulled = false; this.scene.add(this.ground);
    this.haze = new HazeSheet(this.scene); this.hazeOn = false;
    this.reach = new ReachRipples(this.scene);
    this.heavens = new Heavens(this.scene); this.tufts = new Tufts(this.scene, WIND);
    this.wind = 1; this.windT = 0; this.lastT = 0;
    this.camera = new THREE.Camera(); this.view = new THREE.Frustum();
    this.clock = new THREE.Clock();
    const self = this;
    this.layer = {
      id: 'models', type: 'custom', renderingMode: '3d',
      onAdd(m, gl) {
        self.renderer = new THREE.WebGLRenderer({ canvas: m.getCanvas(), context: gl, antialias: true });
        self.renderer.autoClear = false;
        self.renderer.shadowMap.enabled = true; self.renderer.shadowMap.type = THREE.PCFShadowMap;
      },
      render(gl, arg) {
        try { this.drawFrame(gl, arg); } catch (e) {
          // keep drawing the rest of the map, and report the problem once
          try { self.renderer.resetState(); } catch { /* */ }
          if (!self.errShown) { self.errShown = true; console.error(e); self.onError?.(e.message); }
          self.map.triggerRepaint();
        }
      },
      drawFrame(gl, arg) {
        if (!self.origin) return;
        const matrix = arg?.defaultProjectionData?.mainMatrix || arg;
        const o = self.origin, s = o.meterInMercatorCoordinateUnits();
        const l = new THREE.Matrix4().makeTranslation(o.x, o.y, o.z).scale(new THREE.Vector3(s, -s, s))
          .multiply(new THREE.Matrix4().makeRotationX(Math.PI / 2));
        // Sharper depth for the models: when the camera tilts towards the horizon, the map's own depth range stretches
        // out to the far distance, which leaves too little precision up close, so parts of a model (like the nest's
        // turrets) showed through each other. Re-fit the depth range to where the models actually are.
        const M = new THREE.Matrix4().fromArray(matrix), e = M.elements;
        const cen = maplibregl.MercatorCoordinate.fromLngLat(self.map.getCenter(), 0);
        const wc = e[3] * cen.x + e[7] * cen.y + e[15]; // how far the middle of the screen is from the camera
        if (wc > 0) {
          const n = wc * 0.15, f = wc * 40, A = (f + n) / (f - n), B = (2 * f * n) / (n - f);
          for (let c = 0; c < 4; c++) e[c * 4 + 2] = A * e[c * 4 + 3] + (c === 3 ? B : 0);
        }
        self.camera.projectionMatrix = M.multiply(l);
        self.camera.projectionMatrixInverse.copy(self.camera.projectionMatrix).invert();
        // Models have a fixed size on the ground, so they shrink when you zoom out and grow when you zoom in.
        // Sizes are designed in screen pixels at zoom 17, the normal walking view.
        const px = 0.8 / (512 * 2 ** REF_ZOOM * s);
        const t = self.clock.getElapsedTime();
        { const c = self.map.getCenter(), [hx, hz] = self.local(c.lat, c.lng); self.haze.frame(hx, hz, self.hazeOn ? 1 : 0, t - self.lastT); self.tufts.frame(hx, hz, self.map.getZoom(), self.hazeOn && !self.plain, self.snow || 0); }
        self.heavens.frame(self.camera.projectionMatrixInverse, (wc * 12) / (s * 512 * 2 ** self.map.getZoom()), t);
        self.reach.frame(t, t - self.lastT, self.light);
        self.windT += (t - self.lastT) * self.wind; self.lastT = t;
        WIND.value = self.windT; twinkle(t);
        // Places outside the view rest: they aren't moved, lit or drawn until they're about to come back in.
        self.view.setFromProjectionMatrix(self.camera.projectionMatrix);
        for (const it of self.items) if (!it.rest(self.view, t)) it.frame(px, t);
        self.peep();
        SWAY.value = 0.05 * Math.sqrt(self.wind); self.moveCritters(t); self.ripplePuddles(t);
        const calm = self.isCalm(); self.aimShadows(calm);
        self.renderer.resetState();
        self.renderer.render(self.scene, self.camera);
        if (self.paused) return; // while your nest is on screen, to save battery
        if (!calm) self.map.triggerRepaint();
        else if (!self.nap) self.nap = setTimeout(() => { self.nap = 0; if (!self.paused) self.map.triggerRepaint(); }, 20); // about 30 times a second
      },
    };
  }
  // Map buildings in the game's style. list: [{ ring: [[lng, lat]...], h, seed }]
  // They're made in blocks of land, nearest first, and only the blocks where something changed are made again. This is a
  // generator: it stops after each block so the game can carry on drawing (see scatter in gamemap.js).
  * buildingSteps(list) {
    const blocks = (this.blocks ||= new Map()), want = new Map(), c = this.map.getCenter(), [cx, cz] = this.local(c.lat, c.lng);
    for (const b of list) {
      b.id ||= ++houseIds; const [x, z] = this.local(b.y, b.x), k = Math.floor(x / BLOCK) + ',' + Math.floor(z / BLOCK);
      if (!want.has(k)) want.set(k, []); want.get(k).push(b);
    }
    for (const k of blocks.keys()) if (!want.has(k)) this.dropBlock(k);
    yield;
    const far = (k) => { const [i, j] = k.split(',').map(Number); return Math.hypot((i + 0.5) * BLOCK - cx, (j + 0.5) * BLOCK - cz); };
    for (const [k, l] of [...want].sort((p, q) => far(p[0]) - far(q[0]))) {
      const sig = l.map((b) => b.id).sort((p, q) => p - q).join();
      if (blocks.get(k)?.sig === sig) continue;
      const meshes = buildHouses(l.map((b) => ({ ...b, ring: b.ring.map(([lng, lat]) => this.local(lat, lng)) })));
      this.dropBlock(k);
      const roof = meshes.find((m) => m.userData.roof)?.geometry.getAttribute('color'), block = { sig, meshes, roof, base: roof?.array.slice() };
      for (const m of meshes) this.scene.add(m);
      blocks.set(k, block); this.snowBlock(block); this.stale = true;
      yield;
    }
  }
  dropBlock(k) { for (const m of this.blocks?.get(k)?.meshes || []) { this.scene.remove(m); m.geometry.dispose(); } this.blocks?.delete(k); this.stale = true; }
  clearBuildings() { for (const k of [...(this.blocks?.keys() || [])]) this.dropBlock(k); }
  // See yourself through whatever's in the way: a soft hole in any building between the camera and you. who: your character.
  peep() {
    const it = this.you, mats = (near) => { for (const b of this.blocks?.values() || []) for (const m of b.meshes) if (m.userData.mats) m.material = m.userData.mats[near && near(m) ? 1 : 0]; };
    if (!it || !this.items.has(it) || !this.renderer) { if (this.peeping) { this.peeping = false; mats(null); } return; }
    this.peeping = true;
    const { x, z } = it.spot(), tall = it.tall(), size = this.renderer.getContext(), W = size.drawingBufferWidth, H = size.drawingBufferHeight;
    const e = this.camera.projectionMatrix.elements, at = (y) => { const w = e[3] * x + e[7] * y + e[11] * z + e[15]; return [((e[0] * x + e[4] * y + e[8] * z + e[12]) / w + 1) / 2 * W, ((e[1] * x + e[5] * y + e[9] * z + e[13]) / w + 1) / 2 * H, w]; };
    const foot = at(0), head = at(tall), k = W / (this.map.getCanvas().clientWidth || W), long = Math.abs(head[1] - foot[1]);
    const r = Math.max(34 * k, long * 0.85), up = long > 1 ? (1 / head[2] - 1 / foot[2]) / (head[1] - foot[1]) : 0;
    setPeep((foot[0] + head[0]) / 2, (foot[1] + head[1]) / 2, foot[2] > 0 ? r : 0, r * 1.1, 1 / foot[2] - up * foot[1], up);
    mats((m) => { const g = m.geometry; if (!g.boundingSphere) g.computeBoundingSphere(); const s = g.boundingSphere; return Math.hypot(s.center.x - x, s.center.z - z) < s.radius + PEEP_NEAR; });
  }
  // Distance haze: its colour comes from the sky, and it closes in where a dense city runs out of houses sooner.
  setHaze(col, ground, land) { setHaze(col, ground, land); }
  setHeavens(x) { this.heavens.set(x); }
  // What may grow by your feet: land(lng, lat), see tufts.js.
  setLand(land) {
    const o = this.origin; if (!o || !land) { this.tufts.setLand(null); return; }
    const s = o.meterInMercatorCoordinateUnits(); this.tufts.setLand((x, z) => { const p = new maplibregl.MercatorCoordinate(o.x + x * s, o.y + z * s, 0).toLngLat(); return land(p.lng, p.lat); });
  }
  setHazeEdge(metres, most) { setHazeEdge(metres, most); }
  // Rain: puddles show, with little ripples while it's still raining. Snow: white roofs and trees.
  setWeather({ wet, snow, raining }) {
    this.wet = wet; this.raining = raining;
    PUDDLE_MAT.opacity = 0.75 * wet; RIPPLE_MAT.opacity = raining ? 0.35 : 0;
    if (this.puddleMeshes) for (const m of this.puddleMeshes) m.visible = wet > 0.02;
    if (Math.abs((this.snow ?? -1) - snow) > 0.01) { this.snow = snow; this.applySnow(); }
  }
  applySnow() {
    const k = this.snow || 0; SNOW_K.value = k;
    for (const b of this.blocks?.values() || []) this.snowBlock(b);
    const c = new THREE.Color();
    for (const { m, base } of this.sway?.crowns || []) { base.forEach((col, i) => m.setColorAt(i, c.copy(col).lerp(SNOW, k * 0.65))); if (m.instanceColor) m.instanceColor.needsUpdate = true; }
  }
  snowBlock({ roof, base }) {
    const k = this.snow || 0;
    if (roof) {
      const a = roof.array, b = base;
      for (let i = 0; i < a.length; i += 3) { a[i] = b[i] + (SNOW.r - b[i]) * k * 0.9; a[i + 1] = b[i + 1] + (SNOW.g - b[i + 1]) * k * 0.9; a[i + 2] = b[i + 2] + (SNOW.b - b[i + 2]) * k * 0.9; }
      roof.needsUpdate = true;
    }
  }
  // pts: [{lat, lng, kind: 'tree'|'bush', r: 0..1}]. Sizes are real-ish metres, a bit generous so they read well.
  setFoliage(pts) {
    this.stale = true;
    for (const m of this.foliage || []) { this.scene.remove(m); m.dispose?.(); }
    this.foliage = [];
    this.sway = null; this.puddles = null; this.puddleMeshes = [];
    if (!pts.length) return;
    this.setProps(pts);
    const trees = pts.filter((p) => p.kind === 'tree'), bushes = pts.filter((p) => p.kind === 'bush');
    const mk = (geom, mat, n) => { const m = new THREE.InstancedMesh(geom, mat, n); m.frustumCulled = false; m.castShadow = true; this.scene.add(m); this.foliage.push(m); return m; };
    const M = new THREE.Matrix4(), q = new THREE.Quaternion(), v = new THREE.Vector3(), sc = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);
    const lists = { round: [], wide: [], tall: [], pine: [], bush: bushes }, trunks = trees.length ? mk(trunk(), TRUNK_MAT, trees.length) : null;
    trees.forEach((p, i) => {
      const [x, z] = this.local(p.lat, p.lng), h = 7 + p.r * 6, f = (p.r * 613) % 1;
      M.compose(v.set(x, 0, z), q.setFromAxisAngle(up, p.r * 40), sc.set(1.7 + p.r, h * 0.62, 1.7 + p.r)); trunks.setMatrixAt(i, M);
      lists[f < 0.45 ? 'round' : f < 0.74 ? 'wide' : f < 0.9 ? 'tall' : 'pine'].push(p);
    });
    this.sway = { crowns: [] };
    for (const [kind, list] of Object.entries(lists)) {
      if (!list.length) continue;
      const m = mk(crown(kind), LEAF_MAT, list.length), base = [];
      list.forEach((p, i) => {
        const [x, z] = this.local(p.lat, p.lng), h = 7 + p.r * 6, w = kind === 'bush' ? 1.9 + p.r * 1.7 : 4.4 + p.r * 2.7;
        const [sx, sy, y] = kind === 'bush' ? [w, w * 0.8, w * 0.5] : kind === 'pine' ? [w * 0.78, w * 1.05, h * 0.3 + w * 0.9] : kind === 'tall' ? [w * 0.86, w * 0.92, h * 0.55 + w * 0.62] : [w, w * 0.92, h * 0.55 + w * 0.66];
        M.compose(v.set(x, y, z), q.setFromAxisAngle(up, p.r * 57), sc.set(sx, sy, sx)); m.setMatrixAt(i, M);
        const c = (kind === 'pine' ? PINES : LEAVES)[(Math.floor(p.r * 977) + (kind === 'bush' ? 2 : 0)) % (kind === 'pine' ? PINES : LEAVES).length]; m.setColorAt(i, c); base.push(c);
      });
      this.sway.crowns.push({ m, base });
    }
    this.applySnow();
  }
  // Nothing on the move: the view is still, you're standing, and your bird is home. Then we can draw less often.
  isCalm() {
    const e = this.camera.projectionMatrix.elements, was = (this.lastView ||= new Float64Array(16)), now = performance.now(); let same = true;
    for (let i = 0; i < 16; i++) { if (Math.abs(e[i] - was[i]) > Math.abs(e[i]) * 1e-7) same = false; was[i] = e[i]; }
    for (const it of this.lively) if (it.busy()) same = false;
    if (!same) this.stirred = now;
    return now - (this.stirred || 0) > CALM_MS;
  }
  // Keep the shadow area centred on the part of the map you're looking at. The shadow picture is only redrawn when that
  // moves, when scenery changes, and otherwise about 20 times a second (10 when all is calm), for things that move.
  aimShadows(calm) {
    const map = this.renderer.shadowMap, now = performance.now(); map.autoUpdate = false;
    if (this.stale || now - (this.shadowAt || 0) > (calm ? 95 : 45)) { map.needsUpdate = true; this.stale = false; this.shadowAt = now; }
    const on = this.shadows && this.light > 0.15;
    this.sun.castShadow = on; this.ground.visible = on; shadowMat.visible = !on;
    if (!on || !this.origin) return;
    const c = this.map.getCenter(), b = this.map.getBounds();
    const [cx, cz] = this.local(c.lat, c.lng), [ex, ez] = this.local(b.getSouth(), b.getWest());
    const R = Math.min(450, Math.max(120, Math.hypot(ex - cx, ez - cz)));
    const key = `${Math.round(cx / 20)},${Math.round(cz / 20)},${Math.round(R / 20)}`;
    if (key === this.shadowKey) return;
    this.shadowKey = key; map.needsUpdate = true; this.shadowAt = now;
    const cam = this.sun.shadow.camera;
    this.sun.shadow.normalBias = 0.3 + R / 300; // the wider the view, the coarser the shadows: without this, roofs get stripes
    cam.left = -R; cam.right = R; cam.top = R; cam.bottom = -R; cam.near = 1; cam.far = R * 4 + 200; cam.updateProjectionMatrix();
    this.sun.target.position.set(cx, 0, cz);
    this.sun.position.set(cx + this.shadowDir.x * (R + 150), this.shadowDir.y * (R + 150), cz + this.shadowDir.z * (R + 150));
    this.ground.position.set(cx, 0.04, cz); this.ground.scale.set(R * 2.2, 1, R * 2.2);
  }
  setShadows(on) { this.shadows = !!on; this.shadowKey = null; }
  // Daylight, sunset warmth, night-time lamps and wind strength (from sky.js).
  setLighting({ light, warm, night, wind, flood = night }) {
    FLOOD.value = flood; this.night = night;
    // in daylight the pool needs to be stronger and more golden to show against the bright ground
    const pool = floodPool(), day = 1 - night;
    pool.opacity = Math.min(1, flood * (0.4 + 0.5 * day)); pool.color.set('#ffffff').lerp(new THREE.Color('#ffdc96'), day);
    HALO_MAT.opacity = flood * 0.28;
    firePool().opacity = flood * (0.6 + 0.3 * day); firePool().color.set('#ff9a3c');
    BEAM_MAT.opacity = flood * (0.42 + 0.4 * day);
    this.hemi.intensity = (DAY.fill + 0.2 * night) * light; this.sun.intensity = DAY.power * light * (1 - night * 0.5);
    this.hemi.color.set(DAY.sky).lerp(new THREE.Color('#ffc890'), warm * 0.6).lerp(new THREE.Color('#9fb0ff'), night * 0.6);
    this.sun.color.set(DAY.sun).lerp(new THREE.Color('#ffb36b'), warm * 0.7);
    LAMP_MAT.emissiveIntensity = 0.55 + night * 2.2;
    streetPool().opacity = night * 0.42; STREET_GLOW.opacity = night * 0.3; for (const m of this.lampLight || []) m.visible = night > 0.05;
    setHouseNight(night);
    this.light = light * (1 - night * 0.8); this.groundMat.opacity = 0.46 * Math.min(1, this.light);
    this.wind = wind; WIND_AMP.value = Math.min(2.2, 0.6 + wind * 0.4);
  }
  // Ducks paddling on water and pigeons pecking in parks. Each part is one instanced mesh, moved every frame.
  setCritters(ducks, pigeons) {
    for (const m of this.critterMeshes || []) { this.scene.remove(m); m.dispose?.(); }
    this.critterMeshes = []; this.critters = null;
    if (!ducks.length && !pigeons.length) return;
    const mk = (geom, color, n) => {
      const m = new THREE.InstancedMesh(geom, hazy(new THREE.MeshLambertMaterial({ color, flatShading: true })), Math.max(1, n));
      m.count = n; m.frustumCulled = false; this.scene.add(m); this.critterMeshes.push(m); return m;
    };
    const d = ducks.map((p) => { const [x, z] = this.local(p.lat, p.lng); return { x, z, r: p.r, j: p.j || 0, white: (p.c ?? p.r) > 0.7 }; });
    const g = pigeons.map((p) => { const [x, z] = this.local(p.lat, p.lng); return { x, z, r: p.r }; });
    const parts = {
      dBody: mk(CRIT.ball, '#ffffff', d.length), dHead: mk(CRIT.ball, '#ffffff', d.length), dBeak: mk(CRIT.box, '#f59e0b', d.length),
      pBody: mk(CRIT.ball, '#8b96a3', g.length), pHead: mk(CRIT.ball, '#5f6b78', g.length), pBeak: mk(CRIT.box, '#2b2f36', g.length), pWing: mk(CRIT.ball, '#a7b1bc', g.length),
    };
    const brown = new THREE.Color('#8a6a4a'), green = new THREE.Color('#2f7a3a'), white = new THREE.Color('#f6f1e6');
    d.forEach((k, i) => { parts.dBody.setColorAt(i, k.white ? white : brown); parts.dHead.setColorAt(i, k.white ? white : green); });
    for (const m of [parts.dBody, parts.dHead]) if (m.instanceColor) m.instanceColor.needsUpdate = true;
    this.critters = { d, g, parts };
  }
  moveCritters(t) {
    const c = this.critters; if (!c) return;
    const B = new THREE.Matrix4(), L = new THREE.Matrix4(), M = new THREE.Matrix4(), q = new THREE.Quaternion(), I = new THREE.Quaternion(), v = new THREE.Vector3(), sc = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);
    const put = (mesh, i, x, y, z, sx, sy, sz) => { L.compose(v.set(x, y, z), I, sc.set(sx, sy, sz)); M.multiplyMatrices(B, L); mesh.setMatrixAt(i, M); };
    c.d.forEach((k, i) => {
      // paddle slowly round a small circle, bobbing on the water
      // a family shares one circle, each duck about 7 m behind (a duck is about 6 m long at this size) the one in front, so they never bump
      const rad = 5 + k.r * 2, dir0 = k.r > 0.5 ? 1 : -1, sp = (0.4 + k.r * 0.3) / rad;
      const a = (t * sp + k.r * 40) * dir0 - dir0 * k.j * (7 / rad);
      const dir = k.r > 0.5 ? 1 : -1, x = k.x + Math.cos(a) * rad, z = k.z + Math.sin(a) * rad, yaw = Math.atan2(-dir * Math.sin(a), dir * Math.cos(a));
      B.compose(v.set(x, Math.sin(t * 2 + k.r * 9) * 0.06, z), q.setFromAxisAngle(up, yaw), sc.setScalar(3));
      put(c.parts.dBody, i, 0, 0.3, 0, 0.55, 0.38, 0.85);
      const nod = Math.max(0, Math.sin(t * 0.7 + k.r * 20)) ** 8 * 0.25;
      put(c.parts.dHead, i, 0, 0.78 - nod, 0.62 + nod * 0.4, 0.3, 0.3, 0.32);
      put(c.parts.dBeak, i, 0, 0.72 - nod, 0.98 + nod * 0.4, 0.2, 0.08, 0.3);
    });
    c.g.forEach((k, i) => {
      // peck at the ground, now and then turn and hop
      const turn = Math.floor(t / (3 + k.r * 3) + k.r * 10), yaw = hash1(turn * 31 + i) * Math.PI * 2;
      const hopT = (t / (3 + k.r * 3) + k.r * 10) % 1, hop = hopT < 0.12 ? Math.sin((hopT / 0.12) * Math.PI) * 0.35 : 0;
      B.compose(v.set(k.x, hop, k.z), q.setFromAxisAngle(up, yaw), sc.setScalar(2.3));
      const peck = Math.max(0, Math.sin(t * 5 + k.r * 30)) ** 3;
      put(c.parts.pBody, i, 0, 0.42, 0, 0.34, 0.32, 0.55);
      put(c.parts.pWing, i, 0, 0.5, -0.05, 0.36, 0.22, 0.42);
      put(c.parts.pHead, i, 0, 0.78 - peck * 0.48, 0.38 + peck * 0.2, 0.19, 0.19, 0.2);
      put(c.parts.pBeak, i, 0, 0.74 - peck * 0.5, 0.58 + peck * 0.22, 0.07, 0.06, 0.16);
    });
    for (const m of Object.values(c.parts)) m.instanceMatrix.needsUpdate = true;
  }
  // Small scenery that doesn't move: street lamps, flower patches and rocks.
  setProps(pts) {
    const puddles = pts.filter((p) => p.kind === 'puddle');
    this.puddleMeshes = [];
    if (puddles.length) {
      const discs = new THREE.InstancedMesh(PUDDLE.disc, PUDDLE_MAT, puddles.length), rings = new THREE.InstancedMesh(PUDDLE.ring, RIPPLE_MAT, puddles.length);
      const M0 = new THREE.Matrix4(), q0 = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), v0 = new THREE.Vector3(), s0 = new THREE.Vector3();
      const list = puddles.map((p, i) => {
        const [x, z] = this.local(p.lat, p.lng), w = 2.6 + p.r * 2.6, d = w * (0.55 + p.r * 0.3);
        M0.compose(v0.set(x, 0.06, z), q0.setFromAxisAngle(up, p.r * 6.28), s0.set(w, 1, d)); discs.setMatrixAt(i, M0);
        return { x, z, w: Math.min(w, d), ph: p.r * 7 };
      });
      for (const m of [discs, rings]) { m.frustumCulled = false; m.renderOrder = 1; m.visible = (this.wet || 0) > 0.02; this.scene.add(m); this.foliage.push(m); this.puddleMeshes.push(m); }
      this.puddles = { rings, list };
    } else this.puddles = null;
    const lamps = pts.filter((p) => p.kind === 'lamp'), flowers = pts.filter((p) => p.kind === 'flower'), rocks = pts.filter((p) => p.kind === 'rock');
    const mk = (geom, mat, n) => { const m = new THREE.InstancedMesh(geom, mat, Math.max(1, n)); m.count = n; m.frustumCulled = false; m.castShadow = true; this.scene.add(m); this.foliage.push(m); return m; };
    const M = new THREE.Matrix4(), q = new THREE.Quaternion(), v = new THREE.Vector3(), sc = new THREE.Vector3(), e = new THREE.Euler();
    const poles = mk(PROP.pole, hazy(new THREE.MeshLambertMaterial({ color: '#3b4048' })), lamps.length);
    const heads = mk(PROP.head, LAMP_MAT, lamps.length);
    lamps.forEach((p, i) => {
      const [x, z] = this.local(p.lat, p.lng);
      M.compose(v.set(x, 0, z), q.identity(), sc.set(1, 1, 1)); poles.setMatrixAt(i, M);
      M.compose(v.set(x, 5.6, z), q.identity(), sc.set(1, 1, 1)); heads.setMatrixAt(i, M);
    });
    // after dark each lamp throws a warm pool on the ground and has a soft glow round it
    this.lampLight = [[g.disc, streetPool(), 0.12, 10], [CRIT.ball, STREET_GLOW, 5.7, 1.5]].map(([geom, mat, y, r], k) => {
      const m = new THREE.InstancedMesh(geom, mat, Math.max(1, lamps.length)); m.count = lamps.length; m.frustumCulled = false; m.renderOrder = 1 + k; m.visible = this.night > 0.05;
      if (!k) q.setFromAxisAngle(v.set(1, 0, 0), -Math.PI / 2); else q.identity();
      lamps.forEach((p, i) => { const [x, z] = this.local(p.lat, p.lng); M.compose(v.set(x, y, z), q, sc.setScalar(r)); m.setMatrixAt(i, M); });
      this.scene.add(m); this.foliage.push(m); return m;
    });
    const petals = mk(PROP.bloom, hazy(new THREE.MeshLambertMaterial({ color: '#ffffff' })), flowers.length * 5);
    let n = 0;
    flowers.forEach((p) => {
      const [x, z] = this.local(p.lat, p.lng);
      for (let k = 0; k < 5; k++) {
        const a = k * 2.4 + p.r * 9, rr = 0.9 + ((k * 37 + p.r * 100) % 7) / 3.5;
        M.compose(v.set(x + Math.cos(a) * rr, 0.35, z + Math.sin(a) * rr), q.identity(), sc.setScalar(0.9 + (k % 2) * 0.3));
        petals.setMatrixAt(n, M); petals.setColorAt(n, BLOOMS[Math.floor(p.r * 31 + k) % BLOOMS.length]); n++;
      }
    });
    if (petals.instanceColor) petals.instanceColor.needsUpdate = true;
    const stones = mk(PROP.rock, hazy(new THREE.MeshLambertMaterial({ color: '#9aa3ad', flatShading: true })), rocks.length);
    rocks.forEach((p, i) => {
      const [x, z] = this.local(p.lat, p.lng), s = 0.8 + p.r * 1.4;
      M.compose(v.set(x, s * 0.35, z), q.setFromEuler(e.set(p.r * 3, p.r * 7, p.r * 5)), sc.set(s * 1.3, s * 0.8, s)); stones.setMatrixAt(i, M);
    });
  }
  ripplePuddles(t) {
    const p = this.puddles; if (!p || !this.raining || !(this.wet > 0.02)) return;
    const M = new THREE.Matrix4(), q = new THREE.Quaternion(), v = new THREE.Vector3(), sc = new THREE.Vector3();
    p.list.forEach((k, i) => {
      const f = (t * 0.9 + k.ph) % 1, r = k.w * (0.15 + f * 0.6);
      M.compose(v.set(k.x + Math.sin(k.ph * 3) * k.w * 0.2, 0.08, k.z + Math.cos(k.ph * 5) * k.w * 0.15), q, sc.set(r, 1, r));
      p.rings.setMatrixAt(i, M);
    });
    p.rings.instanceMatrix.needsUpdate = true;
  }
  setReach(lat, lng, metres) { const [x, z] = this.local(lat, lng); this.reach.show(x, z, metres); }
  hideReach() { this.reach.hide(); }
  local(lat, lng) {
    if (!this.origin) this.origin = maplibregl.MercatorCoordinate.fromLngLat([lng, lat], 0);
    const c = maplibregl.MercatorCoordinate.fromLngLat([lng, lat], 0), s = this.origin.meterInMercatorCoordinateUnits();
    return [(c.x - this.origin.x) / s, (c.y - this.origin.y) / s];
  }
  // Measure from a new spot, moving everything already placed to match. Trees and houses are cleared, to be placed again.
  rebase(lat, lng) {
    const a = this.origin; if (!a) return;
    this.setFoliage([]); this.clearBuildings(); this.setCritters([], []); this.setLand(null);
    const b = this.origin = maplibregl.MercatorCoordinate.fromLngLat([lng, lat], 0);
    const sa = a.meterInMercatorCoordinateUnits(), sb = b.meterInMercatorCoordinateUnits();
    const X = (x) => (x * sa + a.x - b.x) / sb, Z = (z) => (z * sa + a.y - b.y) / sb;
    for (const it of this.items) it.shift(X, Z);
    this.reach.shift(X, Z); this.shadowKey = null;
  }
  add(kind, opts, [lat, lng]) {
    const self = this;
    const model = kind === 'person' ? personModel(opts.color, opts.look) : kind === 'camp' ? campMapModel(opts) : kind === 'nest' ? nestTreeModel(opts) : kind === 'birds' ? flockModel(opts) : kind === 'sky' ? (opts.idle ? skyIdle(opts) : skyModel(opts)) : kind === 'struct' ? structModel(opts) : bannerModel(opts);
    if (opts.alarm) alarmMark(model);
    let unjoin = null;
    if (kind !== 'person' && kind !== 'sky') {
      for (const q of [model.spin, model.sway, model.sails]) if (q) q.userData.move = true;
      for (const b of model.flock || []) for (const q of [b.body, ...b.wings]) q.userData.move = true;
      unjoin = joinUp(model.group, kind + JSON.stringify(opts), (m) => m.material === shadowMat || (m.material.map && !m.material.userData.join) || m.material.transparent);
    }
    const root = new THREE.Group(); root.add(model.group); this.scene.add(root);
    root.traverse((o) => { if (o.isMesh && o.material !== shadowMat && !o.material.userData.flat && o.material !== FOOT_MIST && kind !== 'sky') o.castShadow = true; });
    const glow = opts.glow ? { value: 0 } : null; // your own bird flying keeps the soft light it has on your glove
    if (glow) root.traverse((o) => { if (o.isMesh && o.material !== shadowMat) o.material = nightLight(o.material.clone(), glow, o.material); });
    // Places light up; people, flying birds, the glowing tree spots and secret rookeries don't.
    const how = kind === 'struct' ? STRUCT_LIGHT[opts.kind] : kind === 'person' || kind === 'birds' || kind === 'sky' ? null : { spots: 4 };
    const lights = how ? addFloodlights(model, how) : null;
    let heading = 0, target = 0, walking = false, walkAmt = 0, pace = 1, phase = Math.random() * 6, lastT = null, gone = false;
    // People: the proper character takes over once it has loaded. The simple figure only stands in if the files can't load.
    if (kind === 'person') {
      model.person = true; model.body.visible = false;
      buildCharacter(opts.color, opts.look).then((ch) => {
        if (gone) return;
        model.group.remove(model.body); model.group.add(ch.group); model.char = ch; self.dirty = true;
      }).catch((e) => { model.body.visible = true; self.dirty = true; console.warn('Character did not load, keeping the simple one', e); });
    }
    let size = opts.size || 1, petOut = false, at = [lat, lng], asleep = false, reach = null;
    const stays = kind !== 'person' && kind !== 'birds' && kind !== 'sky', ball = new THREE.Sphere(), wake = root.updateMatrixWorld;
    const it = {
      // Out of view? Then it rests. Only for places, which stay put. Room is left for the shadow it casts and its birds.
      rest(view, t) {
        if (!stays || lastT == null) return false;
        if (!reach) {
          const b = new THREE.Box3().setFromObject(model.group), p = root.position, h = Math.max(1, b.max.y);
          reach = { h, r: Math.max(p.x - b.min.x, b.max.x - p.x, p.z - b.min.z, b.max.z - p.z, 1) + h * 1.4 + (model.patrol ? model.patrol.rangeM * 1.3 + 180 * root.scale.x : 0) };
        }
        ball.center.set(root.position.x, reach.h / 2, root.position.z); ball.radius = reach.r;
        const out = !view.intersectsSphere(ball);
        if (out !== asleep) { asleep = out; root.visible = !out; root.updateMatrixWorld = out ? () => {} : wake; self.stale = true; if (!out) lastT = t; }
        return out;
      },
      busy: () => (kind === 'person' ? walking || walkAmt > 0.02 : (kind === 'sky' && !opts.idle) || !!opts.glow),
      tall: () => 52 * root.scale.y,
      setLatLng([la, ln]) { const [x, z] = self.local(la, ln); at = [la, ln]; root.position.set(x, 0, z); },
      faceToward([la, ln]) {
        const [x, z] = self.local(la, ln);
        const dx = x - root.position.x, dz = z - root.position.z;
        if (Math.hypot(dx, dz) > 0.5) target = Math.atan2(dx, dz);
      },
      // Your own bird, when it flies off on its own (petflight.js). petAt: where it sits, in the 3D world's metres.
      setPetOut(v) { petOut = v; },
      spot: () => ({ x: root.position.x, z: root.position.z }), latLng: () => at,
      petAt() {
        const pet = model.char?.pet; if (!pet) return { x: root.position.x, y: root.scale.x * 30, z: root.position.z };
        const q = pet.getWorldPosition(new THREE.Vector3()); return { x: q.x, y: q.y, z: q.z };
      },
      // Is this spot on the screen (in pixels) on the person, or on the bird at their side?
      hit(x, y) {
        const c = self.map.getCanvas(), w = c.clientWidth, h = c.clientHeight, s = root.scale.x, { x: rx, z: rz } = root.position, pet = it.petAt();
        const px = (a, b, d) => { const q = new THREE.Vector3(a, b, d).project(self.camera); return [((q.x + 1) / 2) * w, ((1 - q.y) / 2) * h]; };
        const near = (a, b, r) => { const dx = b[0] - a[0], dy = b[1] - a[1], L = dx * dx + dy * dy, k = L ? Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / L)) : 0; return Math.hypot(a[0] + dx * k - x, a[1] + dy * k - y) <= r; };
        const foot = px(rx, 0, rz), head = px(rx, 52 * s, rz), r = Math.max(20, Math.hypot(head[0] - foot[0], head[1] - foot[1]) * 0.35);
        return near(foot, head, r) || (!petOut && near(px(pet.x, pet.y, pet.z), px(pet.x, pet.y + (model.char?.walker ? 26 : 8) * s, pet.z), r));
      },
      // Put a bird exactly here, in the 3D world's metres, facing this way.
      pose(x, y, z, yaw, big) { root.position.set(x, y, z); model.group.rotation.y = yaw; size = big; },
      setWalking(v, mps) { walking = v; if (mps) pace = Math.max(0.6, Math.min(2, mps / 1.4)); }, // mps: metres a second; steps speed up or slow to match
      // Birds: fly from one spot to another between two times (ms), arcing up and down.
      // With stops, the flock lands at each one briefly (between its arr and dep times) before flying on.
      fly(from, to, depart, arrive, stops = [], opts = {}) {
        const pts = [{ p: self.local(from[0], from[1]), dep: depart }, ...stops.map((x) => ({ p: self.local(x.lat, x.lng), arr: x.arr, dep: x.dep })), { p: self.local(to[0], to[1]), arr: arrive }];
        model.route = { cruise: !!opts.cruise, aloft: !!opts.aloft, legs: pts.slice(1).map((b, i) => ({ a: pts[i].p, b: b.p, depart: pts[i].dep, arrive: b.arr, restTo: b.dep })) };
        const l0 = model.route.legs[0];
        target = heading = Math.atan2(l0.b[0] - l0.a[0], l0.b[1] - l0.a[1]);
        model.group.rotation.y = heading;
      },
      shift(X, Z) { // see rebase
        root.position.x = X(root.position.x); root.position.z = Z(root.position.z);
        for (const l of model.route?.legs || []) { l.a = [X(l.a[0]), Z(l.a[1])]; l.b = [X(l.b[0]), Z(l.b[1])]; }
      },
      show(x) { model.show?.(x); }, count: () => model.count?.() || 0, // sky battles
      remove() { gone = true; self.scene.remove(root); model.dispose?.(); self.items.delete(it); self.lively.delete(it); self.stale = true; unjoin?.(); unjoin = null; },
      frame(px, t) {
        root.scale.setScalar(px * size); if (glow) glow.value = self.night || 0;
        if (lights) { lights.show(FLOOD.value > 0.02); lights.place(root.position, px * size, t); }
        if (model.route) {
          const now = Date.now(), legs = model.route.legs;
          let r = legs[legs.length - 1], k = 1, rest = false;
          for (const l of legs) {
            if (now < l.arrive) { r = l; k = Math.min(1, Math.max(0, (now - l.depart) / Math.max(1, l.arrive - l.depart))); break; }
            if (l.restTo != null && now < l.restTo) { r = l; k = 1; rest = true; break; }
          }
          // Take off and land: low at each end of a leg, high in the middle. Resting birds sit on the ground.
          const up = rest ? 0 : Math.min(1, Math.sin(Math.PI * k) * 3);
          // A cruising bird (a scout) stays up for the whole trip: it only climbs on the first leg and comes down on the last.
          // It flies well above the flocks (they peak at 100). One called home (aloft) is already up there.
          const { cruise, aloft } = model.route, climb = r === legs[0] && !aloft ? k * 4 : 1, drop = r === legs[legs.length - 1] ? (1 - k) * 4 : 1;
          const hgt = rest ? 4 : cruise ? 10 + Math.min(1, climb, drop) * 125 : 10 + up * (45 + Math.sin(Math.PI * k) * 45);
          it.height = hgt * size;
          root.position.set(r.a[0] + (r.b[0] - r.a[0]) * k, hgt * px * size, r.a[1] + (r.b[1] - r.a[1]) * k);
          const want = Math.atan2(r.b[0] - r.a[0], r.b[1] - r.a[1]);
          if (!rest) { let d = want - heading; d = Math.atan2(Math.sin(d), Math.cos(d)); heading += d * 0.1; model.group.rotation.y = heading; }
          model.resting = rest;
        }
        if (model.flock) for (const bd of model.flock) {
          for (const w of bd.wings) w.rotation.z = w.userData.side * Math.sin(t * bd.flap + bd.ph) * bd.amp;
          const f = settle(bd, !!model.resting); // resting on the way: everyone down on the ground, wings in
          bd.body.position.y = Math.sin(t * bd.flap + bd.ph) * -1.2 * (1 - f); const [ax, up, az] = bd.at0, near = 1 - 0.3 * f; bd.group.position.set(ax * near, up * (1 - f), az * near); // and a little closer together
        }
        if (model.spin) { model.spin.userData.y ??= model.spin.position.y; model.spin.rotation.y = t * 1.4 + phase; model.spin.position.y = model.spin.userData.y + Math.sin(t * 2 + phase) * 2; }
        if (model.sway) model.sway.rotation.y = Math.sin(t * 1.3 + phase) * 0.18;
        if (model.sails) model.sails.rotation.z = t * 0.9;
        if (model.patrol) { const R = model.patrol.rangeM / (px * size); for (const f of model.patrol.birds) f(t, R); }
        const dt = lastT == null ? 0 : Math.max(0, t - lastT); lastT = t;
        model.tick?.(t, dt);
        if (model.char) {
          model.char.glow.value = self.night || 0; model.char.pet.visible = !petOut;
          let d = target - heading; d = Math.atan2(Math.sin(d), Math.cos(d));
          heading += d * 0.15; model.group.rotation.y = heading;
          walkAmt += ((walking ? 1 : 0) - walkAmt) * 0.12;
          if (model.char.walk) model.char.walk.timeScale = pace;
          animateCharacter(model.char, dt, walkAmt);
        } else if (model.legs) {
          let d = target - heading; d = Math.atan2(Math.sin(d), Math.cos(d));
          heading += d * 0.15; model.group.rotation.y = heading;
          walkAmt += ((walking ? 1 : 0) - walkAmt) * 0.12;
          phase += dt * 8.5 * (pace - 1); const ph = t * 8.5 + phase, k = walkAmt;
          for (let i = 0; i < 2; i++) {
            const s = i ? -1 : 1, sw = Math.sin(ph) * s;
            model.legs[i].rotation.x = -sw * 0.55 * k;
            model.knees[i].rotation.x = Math.max(0, Math.sin(ph + (i ? Math.PI : 0) + 1.2)) * 0.9 * k;
            model.arms[i].rotation.x = sw * 0.6 * k;
            model.elbows[i].rotation.x = -0.25 - 0.35 * k;
          }
          model.body.position.y = Math.abs(Math.cos(ph)) * 1.4 * k;
          model.chest.rotation.y = Math.sin(ph) * 0.08 * k;
          model.chest.scale.y = 1 + Math.sin(t * 2.2) * 0.012 * (1 - k);
          model.head.rotation.y = Math.sin(t * 0.6 + phase) * 0.25 * (1 - k);
        }
      },
    };
    this.items.add(it); if (!stays) this.lively.add(it); this.stale = true;
    it.setLatLng([lat, lng]);
    return it;
  }
}
export { g as GEOM, mat, boards, leafy, part, prism, flag, shadowMat, win, shadow, hung };

// Your character up close, for the profile page: turns slowly, drag to spin it round.
export class PersonView {
  constructor(canvas) {
    this.canvas = canvas;
    this.r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    this.r.setPixelRatio(Math.min(2, devicePixelRatio || 1));
    this.scene = new THREE.Scene();
    this.scene.add(new THREE.HemisphereLight(DAY.sky, DAY.grass, DAY.fill));
    const sun = new THREE.DirectionalLight(DAY.sun, DAY.power); sun.position.set(-0.6, 1, 0.9); this.scene.add(sun);
    this.cam = new THREE.PerspectiveCamera(30, 1, 1, 1000);
    const ground = new THREE.Mesh(new THREE.CircleGeometry(30, 40).rotateX(-Math.PI / 2), mat('#b7c98a')); this.scene.add(ground);
    this.spin = 0.5; this.vel = 0.25; this.t0 = performance.now();
    let last = null;
    canvas.addEventListener('pointerdown', (e) => { last = e.clientX; canvas.setPointerCapture(e.pointerId); this.vel = 0; this.face = null; });
    canvas.addEventListener('pointermove', (e) => { if (last == null) return; const dx = e.clientX - last; last = e.clientX; this.spin += dx * 0.012; this.vel = dx * 0.6; });
    const up = () => { last = null; };
    canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
    this.running = true;
    const loop = () => { if (!this.running) return; this.frame(); requestAnimationFrame(loop); };
    requestAnimationFrame(loop);
  }
  // Closer to the 'head', round to the 'back', or nothing for all of you.
  focus(k) { if (k === this.on) return; this.on = k; const tau = Math.PI * 2, a = k === 'back' ? Math.PI + 0.5 : 0.3; this.vel = 0; this.face = this.spin + ((((a - this.spin) % tau) + tau * 1.5) % tau) - Math.PI; }
  show(color, look) {
    if (this.model) this.scene.remove(this.model.group);
    this.model = personModel(color, look); this.model.body.visible = false;
    this.scene.add(this.model.group);
    const ask = (this.ask = {});
    buildCharacter(color, look).then((ch) => {
      if (ask !== this.ask || !this.running) return;
      this.model.group.remove(this.model.body); this.model.group.add(ch.group); this.model.char = ch;
    }).catch(() => { if (ask === this.ask) this.model.body.visible = true; });
  }
  frame() {
    const w = this.canvas.clientWidth, h = this.canvas.clientHeight;
    if (w && (this.canvas.width !== Math.round(w * this.r.getPixelRatio()) || this.canvas.height !== Math.round(h * this.r.getPixelRatio()))) {
      this.r.setSize(w, h, false); this.cam.aspect = w / Math.max(1, h); this.cam.updateProjectionMatrix();
    }
    const t = (performance.now() - this.t0) / 1000;
    const dt = Math.min(0.1, t - (this.prevT ?? t)); this.prevT = t;
    this.vel *= 0.94;
    if (this.face != null) this.spin += (this.face - this.spin) * Math.min(1, dt * 7); else this.spin += (this.on ? 0 : 0.004) + this.vel * 0.002;
    this.near = (this.near || 0) + ((this.on === 'head' ? 1 : 0) - (this.near || 0)) * Math.min(1, dt * 7);
    if (this.model?.char) {
      this.model.group.rotation.y = this.spin;
      animateCharacter(this.model.char, dt, 0);
    } else if (this.model) {
      this.model.group.rotation.y = this.spin;
      this.model.body.position.y = Math.sin(t * 2) * 0.4;                // breathing
      for (const [i, a] of this.model.arms.entries()) a.rotation.x = Math.sin(t * 1.5 + i * Math.PI) * 0.08;
      this.model.head.rotation.y = Math.sin(t * 0.7) * 0.25;
    }
    if (this.model?.char) { const q = this.near; this.cam.position.set(0, 34 + q * 13, 158 - q * 70); this.cam.lookAt(0, 27 + q * 16, 0); } else { this.cam.position.set(0, 34, 165); this.cam.lookAt(0, 20, 0); }
    this.r.render(this.scene, this.cam);
  }
  destroy() { this.running = false; this.r.dispose(); this.r.forceContextLoss?.(); }
}

// Small pictures of players' characters, drawn once from the real 3D models and kept. look.view: 'hat' for a close up of the head, or 'pack' to see them from behind. '' means it couldn't be drawn.
const personCache = new Map(), personKey = (color, look) => color + JSON.stringify(Object.entries(look || {}).sort());
export const personThumb = (color, look) => personCache.get(personKey(color, look));
export async function personThumbs(color, looks) {
  const W = 168, H = 210, r = new THREE.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true });
  r.setPixelRatio(1); r.setSize(W, H);
  const scene = new THREE.Scene(); scene.add(new THREE.HemisphereLight(DAY.sky, DAY.grass, DAY.fill));
  const sun = new THREE.DirectionalLight(DAY.sun, DAY.power); sun.position.set(-0.6, 1, 0.9); scene.add(sun);
  const cam = new THREE.PerspectiveCamera(22, W / H, 1, 1000); cam.position.set(0, 36, 160); cam.lookAt(0, 30, 0);
  for (const look of looks) {
    const key = personKey(color, look); if (personCache.has(key)) continue;
    let group = null;
    try {
      const ch = await buildCharacter(color, look); group = ch.group; animateCharacter(ch, 0.1, 0);
      group.rotation.y = look.view === 'pack' ? Math.PI + 0.5 : 0.3; if (look.view) ch.pet.visible = false;
      cam.fov = look.view === 'hat' ? 15 : look.view === 'pack' ? 19 : 22; cam.position.set(0, look.view === 'hat' ? 53 : 36, 160); cam.lookAt(0, look.view === 'hat' ? 49 : 30, 0); cam.updateProjectionMatrix();
      if (ch.walker) { group.position.x = -9; group.scale.setScalar(0.88); } scene.add(group); r.render(scene, cam); // room for a bird at their side
      personCache.set(key, r.domElement.toDataURL('image/png'));
    } catch { personCache.set(key, ''); setTimeout(() => personCache.delete(key), 60e3); } // the files didn't load: try again later
    if (group) scene.remove(group);
  }
  r.dispose(); r.forceContextLoss?.();
}

// Your own face for the badge by your name, drawn once from your real character and kept on this phone, so it's there at once next time.
// facePic gives the picture, '' if it couldn't be drawn, or null if it still needs drawing with drawFace.
const FACE = 'bt-face', faceKey = (color, look = {}) => new URL(import.meta.url).search + color + ['body', 'skin', 'hair', 'hairStyle', 'beard', 'hood', 'hat'].map((k) => look?.[k] ?? '').join();
let face = null; try { face = JSON.parse(localStorage.getItem(FACE)); } catch { /* no saved picture */ }
export const facePic = (color, look) => (face?.key === faceKey(color, look) ? face.pic : null);
export async function drawFace(color, look) {
  const key = faceKey(color, look); let r = null;
  try {
    const ch = await buildCharacter(color, look || {}); animateCharacter(ch, 0, 0); ch.pet.visible = false; ch.bones.head.rotation.set(0, 0, 0);
    r = new THREE.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true }); r.setPixelRatio(1); r.setSize(168, 168);
    const scene = new THREE.Scene(); scene.add(new THREE.HemisphereLight('#ffffff', DAY.grass, DAY.fill * 1.25));
    const sun = new THREE.DirectionalLight(DAY.sun, DAY.power); sun.position.set(-0.35, 0.7, 1); scene.add(sun);
    const cam = new THREE.PerspectiveCamera(10.6, 1, 1, 1000); cam.position.set(1.4, 45, 150); cam.lookAt(1.4, 43, 0); // a little up and left, clear of the team badge
    ch.group.rotation.y = 0.3; scene.add(ch.group); r.render(scene, cam);
    face = { key, pic: r.domElement.toDataURL('image/png') };
    try { localStorage.setItem(FACE, JSON.stringify(face)); } catch { /* no room: it's drawn again next time */ }
  } catch { const f = (face = { key, pic: '' }); setTimeout(() => { if (face === f) face = null; }, 60e3); } // the file didn't load: try again later
  finally { r?.dispose(); r?.forceContextLoss?.(); }
}

// An outpost upgrade on its own, for its picture.
function upgradeModel({ up, color, res }) {
  const group = new THREE.Group();
  if (up === 'scarecrow') scarecrow(group); else if (up === 'tower') defenceTower(group, color); else gatherersHut(group, res);
  return { group };
}
// Small pictures of structures for menus, drawn once from the real 3D models and kept.
const thumbCache = new Map();
// Pictures already drawn (or null if some still need drawing).
export function structThumbsReady(list, team, color) {
  return list.every((x) => thumbCache.has(x.kind + team + color)) ? Object.fromEntries(list.map((x) => [x.kind, thumbCache.get(x.kind + team + color)])) : null;
}
export async function structThumbs(list, team, color) {
  const want = list.filter((x) => !thumbCache.has(x.kind + team + color));
  if (want.length) {
    await Promise.race([flagMaterial(team, color).userData.ready, new Promise((r) => setTimeout(r, 1500))]);
    const SIZE = 160, r = new THREE.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true });
    r.setPixelRatio(1); r.setSize(SIZE, SIZE);
    const scene = new THREE.Scene();
    scene.add(new THREE.HemisphereLight(DAY.sky, DAY.grass, DAY.fill));
    const sun = new THREE.DirectionalLight(DAY.sun, DAY.power); sun.position.set(-0.7, 0.9, 0.6); scene.add(sun);
    const cam = new THREE.PerspectiveCamera(30, 1, 1, 5000);
    for (const x of want) {
      try {
        const m = x.make ? { group: x.make() } : x.up ? upgradeModel({ color, ...x }) : x.kind === 'nest' ? nestTreeModel({ team, color, ...x }) : x.kind === 'camp' ? campMapModel({ team, color, ...x }) : structModel({ team, color, ...x });
        const done = joinUp(m.group, 'thumb' + JSON.stringify({ team, color, ...x }), (q) => q.material === shadowMat || (q.material.map && !q.material.userData.join) || q.material.transparent);
        scene.add(m.group);
        const box = new THREE.Box3().setFromObject(m.group), c = box.getCenter(new THREE.Vector3()), sz = box.getSize(new THREE.Vector3());
        const rad = Math.max(sz.x, sz.y, sz.z) * (x.up ? 0.53 : 0.62), d = rad / Math.tan((cam.fov * Math.PI) / 360);
        cam.position.set(c.x + d * 0.55, c.y + d * 0.45, c.z + d * 0.7); cam.lookAt(c);
        r.render(scene, cam);
        thumbCache.set(x.kind + team + color, r.domElement.toDataURL('image/png'));
        scene.remove(m.group); done();
      } catch { thumbCache.set(x.kind + team + color, ''); }
    }
    r.dispose(); r.forceContextLoss?.();
  }
  return structThumbsReady(list, team, color);
}
