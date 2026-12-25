// Ready-made 3D people (Quaternius, CC0): a man and a woman in a hooded explorer outfit,
// dressed in your team colour, with walk and idle moves. Stand-ins until custom characters exist.
import * as THREE from '../vendor/three.module.min.js';
import { buildKeeper, animateKeeper, preloadKeeper } from './birdkeeper.js?v=244';
import { GLTFLoader } from '../vendor/GLTFLoader.js';
import { clone as cloneSkinned } from '../vendor/SkeletonUtils.js';

const DIR = 'assets/chars/';
const SCALE = 32;                      // metres to the old figure's units (about 58 tall)
export const HAIR_STYLES = ['short', 'buzzed', 'long', 'buns'];
const loader = new GLTFLoader();
const cache = new Map();
const load = (f) => {
  if (!cache.has(f)) cache.set(f, new Promise((ok, no) => loader.load(DIR + f + '.glb?v=244', ok, null, no)).catch((e) => { cache.delete(f); throw e; }));
  return cache.get(f);
};
export const preloadCharacter = (body = 'm') => body !== 'f' ? preloadKeeper().catch(() => null) : Promise.all([load('body_' + body), load('outfit_' + body), load('anims')]).catch(() => null);

// Hide the base body under the clothes (it is a bodybuilder shape that pokes through), keeping head and hands.
// Measured on the model's own (packed) shape: below the neck (a share of its height) and inside the wrists.
function hideUnderClothes(mesh, frac) {
  const g = mesh.geometry; g.computeBoundingBox(); const b = g.boundingBox;
  const neck = b.min.y + (b.max.y - b.min.y) * frac, wrist = Math.max(-b.min.x, b.max.x) * 0.75;
  const m = mesh.material;
  m.onBeforeCompile = (sh) => {
    sh.vertexShader = 'varying vec3 vBind;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvBind = position;');
    sh.fragmentShader = 'varying vec3 vBind;\n' + sh.fragmentShader.replace('void main() {', `void main() {\n if (vBind.y < ${neck.toFixed(4)} && abs(vBind.x) < ${wrist.toFixed(4)}) discard;`);
  };
  m.customProgramCacheKey = () => 'hide' + neck.toFixed(4) + wrist.toFixed(4);
}
// The outfit is painted green: bright greens become your team colour, dark greens your trouser colour.
function teamColours(m, team, legs) {
  const u = { uTeam: { value: new THREE.Color(team) }, uLegs: { value: new THREE.Color(legs) } };
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, u);
    sh.fragmentShader = 'uniform vec3 uTeam; uniform vec3 uLegs;\n' + sh.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
      { vec3 t = diffuseColor.rgb; float ratio = t.g / (max(t.r, t.b) + 0.003);
        float k = smoothstep(1.12, 1.4, ratio); float lum = dot(t, vec3(0.3, 0.59, 0.11));
        vec3 dark = uLegs * clamp(lum * 22.0, 0.25, 1.3), bright = uTeam * clamp(lum * 4.5, 0.35, 1.4);
        diffuseColor.rgb = mix(t, mix(dark, bright, smoothstep(0.03, 0.07, lum)), k); }`);
  };
  m.customProgramCacheKey = () => 'team';
  return u;
}
// The clothes are painted very dark, so they are lifted a little by day (lift below 1 brightens the dark parts most),
// and at night the person gets a soft light of their own so they stand out from the dark ground.
function brighten(m, lift, glow) {
  const before = m.onBeforeCompile, key = m.customProgramCacheKey();
  m.onBeforeCompile = (sh, r) => {
    before.call(m, sh, r);
    sh.uniforms.uSelf = glow;
    sh.fragmentShader = 'uniform float uSelf;\n' + sh.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      diffuseColor.rgb = pow(max(diffuseColor.rgb, vec3(0.0)), vec3(${lift.toFixed(2)}));
      totalEmissiveRadiance += diffuseColor.rgb * vec3(1.0, 0.9, 0.74) * uSelf * (0.65 + 0.35 * normal.y + 0.25 * normal.z);`);
  };
  m.customProgramCacheKey = () => 'bright' + lift.toFixed(2) + key;
}
const SKIN_BASE = new THREE.Color('#d9a07a');

// Make one person. Resolves to { group, mixer, walk, idle, look } or throws if the files can't load.
export async function buildCharacter(color, look = {}) {
  if (look.body !== 'f') return buildKeeper(color, look); // the man is our own Birdkeeper
  const body = 'f';
  const style = HAIR_STYLES.includes(look.hairStyle) ? look.hairStyle : 'long';
  const parts = ['body_' + body, 'outfit_' + body, 'hair_' + style];
  const [base, ...rest] = await Promise.all(parts.map(load));
  const anims = (await load('anims')).animations;
  const root = cloneSkinned(base.scene);         // each body gets its own bones
  const bones = {}; root.traverse((o) => { if (o.isBone) bones[o.name] = o; });
  const rebind = (src) => {
    const meshes = []; src.traverse((o) => { if (o.isSkinnedMesh) meshes.push(o); });
    for (const s of meshes) {
      const m = s.clone(); m.material = s.material.clone();
      m.bind(new THREE.Skeleton(s.skeleton.bones.map((b) => bones[b.name] || b), s.skeleton.boneInverses), s.bindMatrix);
      root.add(m);
    }
  };
  root.traverse((o) => { if (o.isSkinnedMesh) o.material = o.material.clone(); });
  for (const r of rest) rebind(r.scene);
  const skin = new THREE.Color(look.skin || '#f1c19a'), hair = new THREE.Color(look.hair || '#5a3418');
  let team = null;
  root.traverse((o) => {
    if (!o.isMesh) return;
    o.castShadow = true; o.frustumCulled = false;
    const n = o.material.name || '';
    if (/Superhero|Regular/.test(n)) {
      o.material.color.setRGB(skin.r / SKIN_BASE.r, skin.g / SKIN_BASE.g, skin.b / SKIN_BASE.b);
      if (/Superhero/.test(n)) hideUnderClothes(o, 0.808);
    } else if (/Hair/.test(n)) o.material.color.copy(hair).multiplyScalar(1.7);
    else if (n === 'MI_Ranger') team = teamColours(o.material, color, look.legs || '#3d5a80');
    if (/Hood/.test(o.name) && look.hood === 'down') o.visible = false;
  });
  if (look.pack && look.pack !== 'none') addPack(root, bones, look.pack);
  const glow = { value: 0 }, done = new Set(); // glow: 0 by day, up to 1 at night (set by the map)
  root.traverse((o) => {
    if (!o.isMesh || done.has(o.material)) return;
    done.add(o.material); brighten(o.material, o.material.name === 'MI_Ranger' ? 0.78 : 0.92, glow);
  });
  const group = new THREE.Group(); root.scale.setScalar(SCALE); group.add(root);
  const mixer = new THREE.AnimationMixer(root);
  const act = (name) => { const c = anims.find((a) => a.name === name); return c ? mixer.clipAction(c) : null; };
  const walk = act('Walk_Loop'), idle = act('Idle_Loop'), wave = act('Celebration');
  for (const a of [walk, idle]) if (a) { a.play(); a.setEffectiveWeight(a === idle ? 1 : 0); }
  return { group, mixer, walk, idle, wave, team, glow };
}

const PACK_COL = { brown: '#8a5a2b', green: '#4f7a3a', red: '#b4473a' };
function addPack(root, bones, kind) {
  const spine = bones.spine_03 || bones.spine_02; if (!spine) return;
  root.updateMatrixWorld(true);
  const c = PACK_COL[kind] || PACK_COL.brown;
  const m = new THREE.MeshLambertMaterial({ color: c }), d = new THREE.MeshLambertMaterial({ color: new THREE.Color(c).multiplyScalar(0.7) });
  const pack = new THREE.Group();
  const box = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.32, 0.12), m); pack.add(box);
  const pocket = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.12, 0.05), d); pocket.position.set(0, -0.07, -0.08); pack.add(pocket);
  const flap = new THREE.Mesh(new THREE.BoxGeometry(0.27, 0.07, 0.14), d); flap.position.set(0, 0.14, 0); pack.add(flap);
  pack.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  pack.position.set(0, 1.28, -0.17);              // on the back, in the body's own space at rest
  root.add(pack); spine.attach(pack);           // then ride along with the spine
}

// Blend between standing and walking. k: 0 standing, 1 walking.
export function animateCharacter(ch, dt, k) {
  if (!ch) return;
  if (ch.keeper) return animateKeeper(ch, Math.min(0.1, dt), k);
  ch.walk?.setEffectiveWeight(k); ch.idle?.setEffectiveWeight(1 - k);
  ch.mixer.update(Math.min(0.1, dt));
}
