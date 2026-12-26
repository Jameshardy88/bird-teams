// The moment a Royal Egg opens: it fills the screen, you tap it until it breaks, and the bird stands there while its three stats
// count up. Golden ones glow through the cracks and keep sparkling. Which bird it is was settled long before (hatch in royal.js).
import * as THREE from '../vendor/three.module.min.js';
import { royalModel, ROYAL_FEET } from './royalshapes.js?v=300';
import { sound } from './sound.js?v=300';

const TAPS = 3, WAIT = 3.5; // taps to open it, and how many seconds before it cracks a bit more by itself
const still = matchMedia('(prefers-reduced-motion: reduce)');
let gl = null; // one renderer, kept for next time
function renderer() {
  if (!gl) { gl = new THREE.WebGLRenderer({ alpha: true, antialias: true }); gl.setClearColor(0, 0); }
  gl.setPixelRatio(Math.min(2, window.devicePixelRatio || 1)); return gl;
}
const H = 9.5, W = 7.2, N = 84, saw = (x) => Math.abs((((x % 1) + 1) % 1) - 0.5) * 4 - 1; // -1 to 1 and back
const crackAt = (a) => 1.2 + saw((a / (Math.PI * 2)) * 7) * 1.35 + Math.sin(a * 3) * 0.5; // the height it splits at, all the way round
const around = (a, y, k = 1) => { const c = Math.max(-1, Math.min(1, y / H)), r = W * Math.sqrt(1 - c * c) * (1 - 0.17 * c) * k; return [Math.sin(a) * r, y * k, Math.cos(a) * r]; };
const mesh = (pos, col, ix, opts) => {
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); if (col) g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(ix); g.computeVertexNormals();
  return new THREE.Mesh(g, new THREE.MeshPhongMaterial({ side: THREE.DoubleSide, shininess: 45, specular: '#66607a', ...(col ? { vertexColors: true } : {}), ...opts }));
};
// The egg: blue, or purple for a better one, with a gold zigzag round it like its picture (eggPic in royal.js).
function eggShell(good) {
  const pos = [], col = [], ix = [], rows = 110, N = 224, A = new THREE.Color(good ? '#8f63e0' : '#4f9fd6'), B = new THREE.Color(good ? '#b998ff' : '#9fd6f5'), G = new THREE.Color('#ffc61a'), o = new THREE.Color();
  for (let j = 0; j <= rows; j++) for (let i = 0; i <= N; i++) {
    const a = (i / N) * Math.PI * 2, y = -H * Math.cos((j / rows) * Math.PI); pos.push(...around(a, y));
    const z = y - saw((a / (Math.PI * 2)) * 8) * 1.1, dot = Math.hypot(((a / (Math.PI * 2)) * 8 + 0.5) % 1 - 0.5, (y + 5.4) / 4.4) < 0.19;
    o.copy(A).lerp(B, 0.5 + 0.5 * Math.sin(y * 0.5 + a)); if (Math.abs(z + 1.6) < 0.75 || Math.abs(z - 4.6) < 0.5 || dot) o.copy(G); o.toArray(col, col.length);
    if (j < rows && i < N) { const p = j * (N + 1) + i, u = p + N + 1; ix.push(p, p + 1, u, p + 1, u + 1, u); }
  }
  return mesh(pos, col, ix);
}
// The crack, a jagged ribbon that grows round the egg from the front.
function crackRibbon(gold) {
  const pos = [], ix = [], n = N * 2;
  for (let i = 0; i <= n; i++) { const a = (i % 2 ? 1 : -1) * Math.ceil(i / 2) * ((Math.PI * 2) / n), w = 0.2 + 0.14 * Math.sin(i * 1.7); pos.push(...around(a, crackAt(a) - w, 1.012), ...around(a, crackAt(a) + w, 1.012)); }
  for (let i = 0; i + 2 <= n; i++) { const p = i * 2, q = (i + 2) * 2; ix.push(p, q, p + 1, q, q + 1, p + 1); } // every other one, as it grows both ways at once
  ix.push(0, 2, 1, 2, 3, 1);
  const m = mesh(pos, null, ix); m.material = new THREE.MeshBasicMaterial({ color: gold ? '#fff3a8' : '#2a1810', side: THREE.DoubleSide }); m.geometry.setDrawRange(0, 0); m.full = ix.length; return m;
}
function twigNest() {
  const o = new THREE.Group(), tones = ['#7a5230', '#94683c', '#5f3f22', '#a97c4a'].map((c) => new THREE.MeshLambertMaterial({ color: c })), bed = new THREE.Mesh(new THREE.SphereGeometry(9, 24, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), tones[2]);
  bed.scale.y = 0.55; o.add(bed); const stick = new THREE.CylinderGeometry(0.32, 0.2, 1, 5);
  for (let i = 0; i < 130; i++) { // twigs woven round the rim
    const k = (s) => { const x = Math.sin(i * 12.9898 + s * 78.233) * 43758.5453; return x - Math.floor(x); }, a = k(1) * Math.PI * 2, r = 8.4 + k(2) * 2.4, m = new THREE.Mesh(stick, tones[i % 4]);
    m.position.set(Math.sin(a) * r, -3.6 + k(3) * 4.4, Math.cos(a) * r); m.scale.y = 6 + k(4) * 5; m.rotation.order = 'YXZ'; m.rotation.set((k(5) - 0.5) * 0.5, a, Math.PI / 2 + (k(6) - 0.5) * 0.7); o.add(m);
  }
  return o;
}
const starShape = () => { const s = new THREE.Shape(); for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2, r = i % 2 ? 0.26 : 1; s[i ? 'lineTo' : 'moveTo'](Math.sin(a) * r, Math.cos(a) * r); } return new THREE.ShapeGeometry(s); };

// bird: from p.royal.birds. title, note, stats: [[name, number, is it what its kind is best at]], tag: a word of praise, picture: shown if this
// phone can't draw 3D. open: called as it breaks out. done: called when you leave. next: what the button says, if there's another egg.
export function showHatch({ bird, good, title, note, stats, tag, picture, open, done, next }) {
  const box = document.createElement('div'), gold = !!bird.gold; box.className = `lvlup hatch${gold ? ' golden' : ''}`; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', 'A Royal Egg is hatching');
  box.innerHTML = `<div class="hatch-rays"></div><div class="hatch-view"></div><div class="hatch-flash"></div><button class="hatch-tap" aria-label="Tap the egg to crack it"><span>Tap the egg!</span></button>
    <div class="lvlup-card hatch-card" hidden>${tag ? `<b class="hatch-tag">${tag}</b>` : ''}<h2>${title}</h2><ul>${stats.map(([n, , best]) => `<li><span>${n}${best ? ' ★' : ''}</span><i><u></u></i><b>0</b></li>`).join('')}</ul><p>${note}</p><button class="go">${next || 'Welcome home!'}</button></div>`;
  document.body.append(box);
  const card = box.querySelector('.hatch-card'), tap = box.querySelector('.hatch-tap'), view = box.querySelector('.hatch-view'), rows = [...card.querySelectorAll('li')];
  let taps = 0, wait = 0, shake = 0, born = 0, t = 0, last = null, live = true, counted = false, r = null, egg = null, crack = null, chick = null; const bits = [], stars = [], timers = [], calm = still.matches;
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 1, 1, 400), heart = new THREE.Group(); scene.add(heart);
  try {
    r = renderer(); view.append(r.domElement);
    scene.add(new THREE.HemisphereLight('#ffffff', '#a58a78', 1.7)); const sun = new THREE.DirectionalLight('#fff1d6', 2.1); sun.position.set(-18, 34, 48); scene.add(sun);
    const nest = twigNest(); nest.position.y = -7; scene.add(nest); egg = eggShell(good); crack = crackRibbon(gold); heart.add(egg, crack); heart.position.y = 1.5;
    chick = royalModel(bird.sp, gold).group; chick.visible = false; scene.add(chick);
  } catch { r = null; view.innerHTML = `<div class="hatch-pic">${picture}</div>`; view.firstChild.hidden = true; }
  const size = () => { const w = box.clientWidth, h = box.clientHeight; if (r) { r.setSize(w, h); cam.aspect = w / h; cam.updateProjectionMatrix(); } }; size(); addEventListener('resize', size);
  const settle = () => { // all the numbers at once
    if (counted) return; counted = true; for (const x of timers) clearTimeout(x);
    rows.forEach((li, i) => { li.classList.add('on'); li.querySelector('b').textContent = stats[i][1]; li.querySelector('u').style.width = `${stats[i][1] * 10}%`; }); card.classList.add('all'); sound(gold || tag ? 'level' : 'reward');
  };
  const count = () => {
    card.hidden = false; card.querySelector('.go').focus({ preventScroll: true }); if (calm) return settle();
    let at = 500; const later = (ms, f) => timers.push(setTimeout(f, ms));
    stats.forEach(([, n], i) => { const li = rows[i], num = li.querySelector('b'), bar = li.querySelector('u'); later(at, () => li.classList.add('on')); for (let k = 1; k <= n; k++) later(at + k * 85, () => { num.textContent = k; bar.style.width = `${k * 10}%`; sound('tick'); }); at += n * 85 + 380; });
    later(at, settle);
  };
  const burst = () => {
    born = t || 0.001; tap.hidden = true; box.classList.add('born'); heart.visible = false; sound('burst'); navigator.vibrate?.(gold ? [60, 40, 120] : 60); open();
    if (chick) {
      chick.visible = true; const shades = good ? ['#8f63e0', '#b998ff', '#ffc61a'] : ['#4f9fd6', '#9fd6f5', '#ffc61a'];
      if (!calm) for (let i = 0; i < 46; i++) { const a = (i / 46) * Math.PI * 2 * 5, y = -H + ((i + 0.5) / 46) * H * 2, [x, py, z] = around(a, y), m = new THREE.Mesh(new THREE.CircleGeometry(1 + (i % 4) * 0.45, 3 + (i % 3)), new THREE.MeshLambertMaterial({ color: shades[i % 3], side: THREE.DoubleSide })); m.position.set(x, py + 1.5, z); m.v = [x * 3.2, 15 + (y + H) * 1.5, z * 3.2]; m.spin = 3 + (i % 5); scene.add(m); bits.push(m); }
      const star = starShape(); for (let i = 0; i < (gold ? 26 : 8); i++) { const m = new THREE.Mesh(star, new THREE.MeshBasicMaterial({ color: i % 3 ? '#fff6c8' : '#ffd23f', side: THREE.DoubleSide })); m.scale.setScalar(0); scene.add(m); stars.push(m); }
    } else view.firstChild.hidden = false;
    timers.push(setTimeout(count, calm ? 200 : 1300));
  };
  const hit = () => { if (born) return; taps++; wait = 0; shake = 1; if (taps >= TAPS) return burst(); sound('crack'); navigator.vibrate?.(25); if (crack) crack.geometry.setDrawRange(0, Math.floor((crack.full / 6) * (taps / TAPS) * 1.3) * 6); tap.firstChild.textContent = taps === 1 ? 'Again!' : 'Nearly there!'; };
  const close = () => { live = false; removeEventListener('resize', size); removeEventListener('keydown', key); for (const x of timers) clearTimeout(x); const own = [egg, crack, ...bits, ...stars]; for (const m of own) { m?.geometry.dispose(); m?.material.dispose(); } box.classList.add('out'); setTimeout(() => { box.remove(); done?.(); }, 260); };
  const key = (e) => { if (e.key === 'Escape' && born) { if (counted) close(); else settle(); } }; addEventListener('keydown', key);
  tap.addEventListener('click', hit); card.addEventListener('click', (e) => { if (!born) return; if (!counted) settle(); else if (e.target.closest('.go')) close(); });
  const frame = (ms) => {
    if (!live) return; requestAnimationFrame(frame); const real = last == null ? 0 : (ms - last) / 1000, dt = Math.min(0.05, real); last = ms; t += dt;
    if (!born && (wait += Math.min(0.5, real)) > WAIT) hit(); // it won't wait for ever
    if (!r) return;
    shake = Math.max(0, shake - dt * 1.6); const e = born ? Math.min(1, (t - born) / 0.9) : 0, s = 1 - (1 - e) ** 3;
    if (!born && !calm) { const w = Math.sin(t * 26) * shake * 0.16 + Math.sin(t * 5) * (0.02 + taps * 0.02) * (Math.sin(t * 1.7) > 0 ? 1 : 0.2); heart.rotation.set(w * 0.4, Math.sin(t * 0.6) * 0.25, w); heart.scale.setScalar(1 + shake * 0.05); }
    if (born) {
      const grow = calm ? 1 : e < 1 ? 1 + 2.4 * (e - 1) ** 3 + 1.4 * (e - 1) ** 2 : 1, a = t - born; // springs up a little too big, then settles
      chick.scale.setScalar(Math.max(0.05, grow)); chick.position.y = (ROYAL_FEET[bird.sp] || 5.9) * Math.max(0.05, grow) - 5.4 + (calm ? 0 : Math.max(0, Math.sin(a * 1.9)) ** 18 * 1.6); chick.rotation.y = calm ? 0.35 : 0.1 + Math.sin(a * 0.7) * 0.5;
      for (const m of bits) { m.v[1] -= 46 * dt; m.position.set(m.position.x + m.v[0] * dt, m.position.y + m.v[1] * dt, m.position.z + m.v[2] * dt); m.rotation.x += m.spin * dt; m.rotation.y += m.spin * dt * 0.7; m.visible = m.position.y > -60; }
      stars.forEach((m, i) => { const q = (a * 0.55 + i * 0.381) % 1, b = i * 2.4; m.position.set(Math.sin(b) * (8 + (i % 4) * 2.2), -4 + ((i * 7) % 24) + q * 3, Math.cos(b) * 7 + 3); m.scale.setScalar((calm ? 0.6 : Math.sin(q * Math.PI)) * (gold ? 1.25 : 0.7)); m.rotation.z = q * 2; });
    }
    const wide = 34, tall = Math.max(46, wide / cam.aspect), low = born ? s : 0, y = 2 - low * tall * 0.17; // the view slides down as the card comes up
    cam.position.set(0, y + 7, tall / 2 / Math.tan(Math.PI / 12)); cam.lookAt(0, y, 0); r.render(scene, cam);
  };
  requestAnimationFrame(frame); tap.focus({ preventScroll: true }); sound('crack');
}
