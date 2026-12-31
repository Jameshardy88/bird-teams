// The Birdkeepers: the game's own characters, a man and a woman. Falconers in capes of your team's feathers, with your team's bird on their glove,
// or walking at their side if it's a flamingo.
// They're sculpted by tools/birdkeeper.py into assets/chars/keeper.bin and keeper_f.bin; here they're dressed in your choices and made to move.
import * as THREE from '../vendor/three.module.min.js';
import { birdModel, walkingBird, stride } from './birdshapes.js?v=332';
import { TEAMS } from './rules.js?v=332';

const files = {};
const loadPart = (f) => (files[f] ||= fetch(`assets/chars/${f}.bin?r=1`).then((r) => { if (!r.ok) throw new Error(f + ' ' + r.status); return r.arrayBuffer(); })
  .then((b) => { const n = new DataView(b).getUint32(0, true), at = 4 + n; return { b: at % 4 ? b.slice(at) : b, at: at % 4 ? 0 : at, meta: JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))) }; })
  .catch((e) => { delete files[f]; throw e; }));
export const preloadKeeper = (body) => loadPart(body === 'f' ? 'keeper_f' : 'keeper');
// Backpacks and hats with a shape of their own, sculpted by tools/keepergear.py. Each is a small file, fetched only when somebody has it on.
export const GEAR = { pack: ['vineyard', 'desert', 'blossom', 'toucan', 'reef', 'gold', 'diamond', 'creel', 'explorer'], hat: ['viking', 'pharaoh', 'bamboo', 'ranger', 'penguin', 'crown', 'jester', 'straw', 'knight', 'leaf', 'ringmaster', 'bobble'] };
const loadGear = (kind, look) => (GEAR[kind].includes(look[kind]) ? loadPart(`gear/${kind}-${look[kind]}${look.body === 'f' ? '_f' : ''}`).catch(() => null) : null); // if it can't load, they wear an ordinary pack, or no hat

// What each part is made of: its colour, and a second one it fades towards (worn edges, blushed cheeks, lighter feather tips).
const STUFF = {
  linen: ['#f3e6c8', '#c9ab77'], leather: ['#8a5630', '#c08a52'], strap: ['#5a3a22', '#8a5c34'], boot: ['#6e4326', '#a8713f'], sole: ['#3a2616', '#3a2616'],
  glove: ['#7a3b20', '#b96f3d'],
  brass: ['#e9b23c', '#ffe08a'], glass: ['#5fb4c9', '#d5f3f7'], white: ['#ffffff', '#ffffff'], iris: ['#7a4a22', '#7a4a22'], mouth: ['#33190f', '#33190f'], lash: ['#3a2015', '#3a2015'],
};
const PACKS = { brown: ['#a06a3a', '#7d4c27'], green: ['#6a8a45', '#4c6830'], red: ['#c05546', '#8f382d'], gold: ['#f5c02c', '#d8940f'], diamond: ['#7fdcf4', '#3fa9cf'],
  vineyard: ['#8a5bb5', '#5a3683'], desert: ['#e8b05c', '#a8521f'], blossom: ['#f7b3ca', '#d9607f'], toucan: ['#3a3a48', '#f59a23'], reef: ['#3cc3d0', '#ee7a86'], royal: ['#8b4fe0', '#e0a52a'], midnight: ['#2f4584', '#b9c6e8'], founder: ['#1f9a66', '#f5c542'], creel: ['#b98545', '#6b3f22'], explorer: ['#7d8d55', '#b8492f'] };
const TEAM_FEATHERS = { eagle: ['#8a4f12', '#ffc53d'], owl: ['#1d4fc4', '#8fbcff'], robin: ['#d2480a', '#ffa45c'], flamingo: ['#c81f6b', '#ff9ccb'] };
const teamOf = (color) => Object.keys(TEAMS).find((k) => TEAMS[k].color === color) || null;
const c = (x) => new THREE.Color(x);
const SHADOW = c('#5b3a4a'); // creases go warm and plummy, not black

function paints(color, look) {
  const team = teamOf(color), skin = c(look.skin || '#f1c19a'), hair = c(look.hair || '#5a3418'), legs = c(look.legs || '#3d5a80');
  const own = { ...STUFF, team: TEAM_FEATHERS[team] || [c(color).multiplyScalar(0.85), c(color).lerp(c('#ffffff'), 0.4)], pack: PACKS[look.pack] || PACKS.brown };
  const all = Object.fromEntries(Object.entries(own).map(([k, v]) => [k, v.map(c)]));
  all.skin = [skin, skin.clone().lerp(c('#d9573f'), 0.42)]; all.hair = [hair, hair.clone().lerp(c('#ffd9a0'), 0.3)]; all.legs = [legs, legs.clone().multiplyScalar(0.7)];
  return all;
}
const wears = (opt, look) => !opt || (opt === 'beard' ? !!look.beard : opt === 'goggles' ? look.hood !== 'down' && !look.hatOn : opt === 'pack' && look.packOn ? false : opt === 'pack' ? look.pack !== 'none' : opt === 'hair:' + (look.hairStyle || (look.body === 'f' ? 'long' : 'short')));

// A flamingo walks, so nobody needs a glove to stand it on: that arm is swapped for a mirrored copy of the other one.
const GLOVE_ARM = (n) => n === 'cuff L' || n === 'forearm L' || n.startsWith('glove'), BARE_ARM = ['cuff R', 'hand R'];

// Under a hat, hair is pressed down close to the head. Below the hat's edge it's left as it is.
function tuck(pos, j) {
  const x = pos[j], y = pos[j + 1] - 44, z = pos[j + 2] + 0.3, w = Math.min(1, Math.max(0, (pos[j + 1] - 46.3 - 0.17 * z) / 1.2)), q = Math.hypot(x / 9.1, y / 9, z / 8.7);
  if (!w || q <= 1) return;
  const k = 1 + (1 / q - 1) * w; pos[j] = x * k; pos[j + 1] = y * k + 44; pos[j + 2] = z * k - 0.3;
}

// All the parts he's wearing, joined into one mesh so he's cheap to draw. gear: the files for a backpack or hat of its own shape.
function dress(base, color, look, bare, gear = []) {
  const { meta } = base;
  if (look.hatOn?.meta.covers) look = { ...look, hairStyle: 'buzzed' }; // no hair shows round this one
  let use = meta.parts.filter((p) => wears(p.opt, look) && !(p.name === 'hair feather' && look.hatOn?.meta.covers));
  if (bare) use = [...use.filter((p) => !GLOVE_ARM(p.name)), ...use.filter((p) => BARE_ARM.includes(p.name)).map((p) => ({ ...p, flip: true }))];
  const bone = (k) => meta.bones.findIndex((q) => q[0] === k), armL = bone('armL'), foreL = bone('foreL'), foreR = bone('foreR'), sh0 = meta.bones[armL][2], eL = meta.bones[foreL][2], eR = meta.bones[foreR][2];
  use = [...use.map((p) => ({ ...p, from: base })), ...gear.flatMap((g) => g.meta.parts.map((p) => ({ ...p, from: g, paint: g.meta.paint[p.slot].map(c) })))];
  const n = use.reduce((a, p) => a + p.n, 0), tn = use.reduce((a, p) => a + p.t, 0), col = paints(color, look);
  const pos = new Float32Array(n * 3), nor = new Int8Array(n * 3), rgb = new Float32Array(n * 3), si = new Uint8Array(n * 4), sw = new Uint8Array(n * 4), idx = n > 65535 ? new Uint32Array(tn) : new Uint16Array(tn);
  const x = new THREE.Color(); let v = 0, k = 0;
  for (const p of use) {
    const src = p.from.b, o = p.from.at, flat = look.hatOn && p.opt?.startsWith('hair:');
    const [P, N, S, M, I, W, T] = p.at.map((q) => q + o), ip = new Int16Array(src, P, p.n * 3), sh = new Uint8Array(src, S, p.n), mx = new Uint8Array(src, M, p.n), ib = new Uint8Array(src, I, p.n * 2), wt = new Uint8Array(src, W, p.n), tr = new Uint16Array(src, T, p.t), [c0, c1] = p.paint || col[p.slot];
    nor.set(new Int8Array(src, N, p.n * 3), v * 3);
    for (let i = 0; i < p.n; i++) {
      const j = v + i, s = sh[i] / 255;
      x.copy(c0).lerp(c1, mx[i] / 255); const f = s * s * (3 - 2 * s);
      rgb[j * 3] = x.r * (SHADOW.r + (1 - SHADOW.r) * f); rgb[j * 3 + 1] = x.g * (SHADOW.g + (1 - SHADOW.g) * f); rgb[j * 3 + 2] = x.b * (SHADOW.b + (1 - SHADOW.b) * f);
      for (let a = 0; a < 3; a++) pos[j * 3 + a] = ip[i * 3 + a] / p.from.meta.scale;
      if (flat) tuck(pos, j * 3);
      si[j * 4] = ib[i * 2]; si[j * 4 + 1] = ib[i * 2 + 1]; sw[j * 4] = wt[i]; sw[j * 4 + 1] = 255 - wt[i];
    }
    if (p.flip) for (let j = v; j < v + p.n; j++) { pos[j * 3] *= -1; nor[j * 3] *= -1; for (const a of [j * 4, j * 4 + 1]) if (si[a] === foreR) si[a] = foreL; }
    if (bare && p.name === 'shirt') for (let j = v; j < v + p.n; j++) { // the sleeve was cut for the raised arm: bring its elbow in to meet the new forearm
      const w = ((si[j * 4] === armL ? sw[j * 4] : 0) + (si[j * 4 + 1] === armL ? sw[j * 4 + 1] : 0)) / 255, d = w * Math.min(1, Math.max(0, (sh0[1] - pos[j * 3 + 1]) / (sh0[1] - eL[1])));
      pos[j * 3] += (-eR[0] - eL[0]) * d; pos[j * 3 + 1] += (eR[1] - eL[1]) * d;
    }
    for (let i = 0; i < p.t; i += 3) { idx[k++] = tr[i] + v; idx[k++] = tr[i + (p.flip ? 2 : 1)] + v; idx[k++] = tr[i + (p.flip ? 1 : 2)] + v; } // a mirrored part's triangles go round the other way
    v += p.n;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3, true)); g.setAttribute('color', new THREE.BufferAttribute(rgb, 3));
  g.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4, true)); g.setIndex(new THREE.BufferAttribute(idx, 1));
  return g;
}

// At night he and his bird get a soft light of their own, so they stand out from the dark ground.
export function nightLight(m, glow, from = null) {
  m.onBeforeCompile = (sh, r) => {
    from?.onBeforeCompile.call(m, sh, r);
    sh.uniforms.uSelf = glow;
    sh.fragmentShader = 'uniform float uSelf;\n' + sh.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance += diffuseColor.rgb * vec3(1.0, 0.9, 0.74) * uSelf * (0.4 + 0.25 * normal.y + 0.2 * normal.z);');
  };
  const key = 'keeper' + (from ? from.customProgramCacheKey() : ''); m.customProgramCacheKey = () => key;
  return m;
}

const SIDE = 26.5; // how far to the side a walking bird keeps
// With both arms the same, the left elbow sits opposite the right one.
const evenArms = (meta) => { const [x, y, z] = meta.bones.find((q) => q[0] === 'foreR')[2]; return { ...meta, bones: meta.bones.map((q) => (q[0] === 'foreL' ? [q[0], q[1], [-x, y, z]] : q)) }; };
export async function buildKeeper(color, look = {}) {
  const [data, packOn, hatOn] = await Promise.all([preloadKeeper(look.body), loadGear('pack', look), loadGear('hat', look)]); look = { ...look, packOn, hatOn };
  const team = teamOf(color), walks = team === 'flamingo', meta = walks ? evenArms(data.meta) : data.meta, glow = { value: 0 };
  const m = nightLight(new THREE.MeshLambertMaterial({ vertexColors: true }), glow);
  const group = new THREE.Group(), body = new THREE.SkinnedMesh(dress(data, color, look, walks, [packOn, hatOn].filter(Boolean)), m), bones = {};
  const list = meta.bones.map(([name, parent, p]) => { const q = new THREE.Bone(); q.name = name; const up = meta.bones[parent]?.[2] || [0, 0, 0]; q.position.set(p[0] - up[0], p[1] - up[1], p[2] - up[2]); (bones[meta.bones[parent]?.[0]] || body).add(q); bones[name] = q; return q; });
  body.updateMatrixWorld(true); body.bind(new THREE.Skeleton(list)); body.castShadow = true; body.frustumCulled = false; group.add(body);
  // your team's bird, standing on the glove (birds are placed by their middle, so it's lifted to stand on its feet)
  const pet = new THREE.Group(), bird = walks ? walkingBird() : birdModel(team || 'robin', color, true), f = meta.bones.find((x) => x[0] === 'foreL')[2], size = { robin: 0.85, eagle: 0.66, owl: 0.74 }[team] || 0.9;
  if (walks) { pet.position.set(SIDE, 0, 1); pet.scale.setScalar(1.1); pet.add(bird.group); group.add(pet); } else {
  pet.position.set(meta.perch[0] - f[0], meta.perch[1] - f[1], meta.perch[2] - f[2]); pet.scale.setScalar(size); bird.group.position.y = 5.8; pet.add(bird.group); bones.foreL.add(pet);
  }
  pet.traverse((q) => { if (q.isMesh) { q.castShadow = true; q.material = nightLight(q.material.clone(), glow, q.material); } });
  return { group, keeper: true, bones, pet, walker: walks ? bird : null, t: Math.random() * 9, step: 0, walk: { timeScale: 1 }, glow };
}

// k: 0 standing still, 1 walking. Standing, he breathes, shifts his weight and looks about; walking, he strides with a bounce.
export function animateKeeper(ch, dt, k) {
  const b = ch.bones; ch.t += dt; ch.step += dt * 6.4 * ch.walk.timeScale;
  const t = ch.t, s = Math.sin(ch.step), s2 = Math.sin(ch.step * 2), i = 1 - k, breath = Math.sin(t * 1.9), glance = Math.sin(t * 0.43) * Math.sin(t * 0.17 + 1);
  const foot = (leg, shin, p) => { const q = Math.sin(p); leg.rotation.x = -q * 0.62 * k; shin.rotation.x = (0.12 + Math.max(0, Math.cos(p)) * 0.95) * k; };
  foot(b.legL, b.shinL, ch.step); foot(b.legR, b.shinR, ch.step + Math.PI);
  b.hips.position.y = 18.5 + k * (Math.abs(Math.cos(ch.step)) * 0.9 - 0.75); b.hips.rotation.set(0.02 * k, s * 0.1 * k, Math.sin(t * 0.8) * 0.012 * i);
  b.chest.rotation.set(0.07 * k + breath * 0.012 * i, -s * 0.17 * k, -b.hips.rotation.z); b.chest.scale.setScalar(1 + breath * 0.008 * i);
  b.head.rotation.set(-0.05 * k + s2 * 0.02 * k + breath * 0.01 * i, s * 0.07 * k + glance * 0.55 * i, Math.sin(t * 0.6) * 0.03 * i);
  b.armR.rotation.set(s * 0.6 * k + breath * 0.02 * i, 0, -0.02 - 0.02 * breath * i); b.foreR.rotation.x = -0.28 * k - Math.max(0, -s) * 0.35 * k;
  b.armL.rotation.set(s2 * 0.035 * k + breath * 0.018 * i, 0, 0); b.foreL.rotation.x = -s2 * 0.03 * k;   // held steady, for the bird
  if (ch.walker) { // no glove, so this arm hangs and swings like the other
    b.armL.rotation.set(-s * 0.6 * k + breath * 0.02 * i, 0, 0.02 + 0.02 * breath * i); b.foreL.rotation.x = -0.28 * k - Math.max(0, s) * 0.35 * k;
    return stride(ch.walker, ch.step + 0.6, k, t, dt);
  }
  const p = ch.pet, look = Math.sin(t * 0.7) > 0.55 ? 0.5 : Math.sin(t * 0.31) < -0.6 ? -0.6 : 0; ch.turn = (ch.turn || 0) + (look - (ch.turn || 0)) * Math.min(1, dt * 7);
  p.rotation.set(-b.armL.rotation.x - b.foreL.rotation.x, 0.15 + ch.turn * i, s2 * 0.05 * k); p.scale.y = p.scale.x * (1 + breath * 0.012);
}
