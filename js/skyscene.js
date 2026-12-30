// A sky battle (skyfight.js) as you see it: two flocks wheeling, diving and scattering above the town. It never draws more than
// about 40 birds, they cast no shadows, and every shape is shared with the rest of the game.
// Each bird is told where it ought to be, and swings round towards it, so changing plan always looks like flying.
import * as THREE from '../vendor/three.module.min.js';
import { birdModel } from './birdshapes.js?v=314';
import { royalModel } from './royalshapes.js?v=314';

const UP = 235, SIZE = 1.8, FRONT = 10, SPARE = 8, PLUMES = 44; // height of the fight, birds' size, how many fight and wait on each side, loose feathers
// A flock circling, waiting for a fight: a few pigeons, and the giant one with its sack if they're carrying treasure.
export function skyIdle({ kind = 'plain' }) {
  const group = new THREE.Group(), n = 9, size = SIZE * (kind === 'armour' || kind === 'treasure' ? 1.2 : kind === 'fast' ? 0.92 : 1), l = [], pace = kind === 'fast' ? 0.75 : 0.45;
  for (let i = 0; i < n; i++) { const b = birdModel('pigeon'); b.group.scale.setScalar(size); group.add(b.group); l.push({ b, a: (i / n) * Math.PI * 2 + (i % 3) * 0.2, r: 95 + (i % 4) * 24, y: UP + ((i * 5) % 4) * 13 }); }
  let cloth = null, ball = null;
  if (kind === 'treasure') { const b = birdModel('pigeon'); b.group.scale.setScalar(SIZE * 3.4); group.add(b.group); cloth = new THREE.MeshLambertMaterial({ color: '#b98a4a' }); ball = new THREE.SphereGeometry(1, 12, 9); const m = new THREE.Mesh(ball, cloth); m.scale.set(5, 6, 5); m.position.set(0, -9, 0); b.body.add(m); l.push({ b, a: 0, r: 42, y: UP + 34 }); }
  return { group, show() {}, count: () => l.length,
    tick(t) { l.forEach((o, i) => { const a = o.a + t * pace; o.b.group.position.set(Math.cos(a) * o.r, o.y + Math.sin(t * 0.8 + i) * 6, Math.sin(a) * o.r); o.b.group.rotation.y = -a; o.b.body.rotation.z = 0.3; for (const w of o.b.wings) w.rotation.z = w.userData.side * Math.sin(t * o.b.flap + i * 1.7) * o.b.amp; }); },
    dispose() { cloth?.dispose(); ball?.dispose(); } };
}
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), rnd = (a, b) => a + Math.random() * (b - a);
// team, color: your birds. sent: how many you brought. foes: how many they have. kind: SKY_KINDS. lead: a Royal Bird { sp, gold }.
export function skyModel({ team, color, sent = 30, foes = 30, kind = 'plain', lead }) {
  const group = new THREE.Group(), lots = [];
  const add = (b, side, i, size) => { b.group.scale.setScalar(size); group.add(b.group); const a = (i / 9) * Math.PI * 2, o = { b, side, i, size, pos: V(side * 330 + Math.cos(a) * 60, UP + 30 + (i % 4) * 14, Math.sin(a) * 90), v: V(), yaw: 0, bank: 0, ph: i * 1.7, mode: 'fly' }; b.group.position.copy(o.pos); lots.push(o); return o; };
  const ours = [], theirs = [];
  for (let i = 0; i < Math.min(FRONT + SPARE, sent); i++) ours.push(add(birdModel(team, color), -1, i, SIZE));
  for (let i = 0; i < Math.min(FRONT + SPARE, foes); i++) theirs.push(add(birdModel('pigeon'), 1, i, SIZE * (kind === 'armour' || kind === 'treasure' ? 1.2 : kind === 'fast' ? 0.92 : 1)));
  const royal = lead ? add(royalModel(lead.sp, !!lead.gold, false), -1, 0, SIZE * 1.25) : null, giant = kind === 'treasure' ? add(birdModel('pigeon'), 1, 0, SIZE * 3.4) : null;
  const cloth = new THREE.MeshLambertMaterial({ color: '#b98a4a' }), gold = new THREE.MeshPhongMaterial({ color: '#ffc61a', emissive: '#a86a00', emissiveIntensity: 0.4, shininess: 70 }), ball = new THREE.SphereGeometry(1, 12, 9);
  let sack = null; if (giant) { sack = new THREE.Mesh(ball, cloth); sack.scale.set(5, 6, 5); sack.position.set(0, -9, 0); giant.b.body.add(sack); }
  // Loose feathers, all drawn in one go.
  const quill = new THREE.PlaneGeometry(2.6, 10), plumes = new THREE.InstancedMesh(quill, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }), PLUMES), bits = Array.from({ length: PLUMES }, () => ({ life: 0, pos: V(), v: V(), spin: 0 })), tmp = new THREE.Object3D(), tint = new THREE.Color();
  plumes.frustumCulled = false; group.add(plumes); let nextBit = 0;
  for (let i = 0; i < PLUMES; i++) plumes.setColorAt(i, tint.set('#ffffff'));
  const burst = (at, side, n) => { while (n--) { const i = nextBit++ % PLUMES, q = bits[i]; q.life = 1; q.pos.copy(at); q.v.set(rnd(-45, 45), rnd(-5, 45), rnd(-45, 45)); q.spin = rnd(-4, 4); plumes.setColorAt(i, tint.set(side < 0 ? color : n % 2 ? '#aeb9c8' : '#6d7a8e')); } plumes.instanceColor.needsUpdate = true; };
  const loot = Array.from({ length: 9 }, () => { const m = new THREE.Mesh(ball, gold); m.scale.setScalar(4.2); m.visible = false; group.add(m); return { m, v: V() }; });

  let s = null, was = null, since = 0, round = 0, fell = [], done = false;
  const alive = (l) => l.filter((o) => o.mode === 'fly');
  // How many should be up there now: everyone who can still fight, as far as we draw them.
  const topUp = (l, want, side) => {
    for (const o of l) { if (alive(l).length >= want) break; if (o.mode === 'gone') { o.mode = 'fly'; o.pos.set(side * 340, UP + rnd(20, 90), rnd(-120, 120)); o.v.set(0, 0, 0); o.b.group.visible = true; } }
  };
  const drop = (l, n) => alive(l).slice(0, FRONT).slice(0, n).map((o, i) => ({ o, at: 0.5 + (i / Math.max(1, n)) * 2.6 }));
  // Where the pigeons are, when they're up to something: bunch in a tight ball, charge in a line, or string out and run.
  const foeAim = (o, j, n, t, how) => {
    if (how === 'bunch') { const a = j * 2.4 + t * 1.1, h = 1 - (2 * (j + 0.5)) / n, r = Math.sqrt(1 - h * h) * 34; return V(75 + Math.cos(a) * r, UP + h * 30, Math.sin(a) * r); }
    if (how === 'charge') { const k = (t % 3.2) / 3.2, x = k < 0.7 ? 170 - k * 300 : -40 + (k - 0.7) * 700; return V(x, UP + 10 + Math.abs(j - n / 2) * 4 + (k > 0.7 ? 45 : 0), (j - (n - 1) / 2) * 26); }
    const a = t * 1.25 - j * 0.2; return V(Math.cos(a) * 165, UP + Math.sin(a * 2) * 18, Math.sin(a) * 165);
  };
  const aim = (o, j, n, t) => {
    const mine = o.side < 0, clash = s.phase === 'clash', how = s.intent, k = t - since;
    if (s.phase === 'over') {
      const won = s.over === 'won', a = o.i * 0.7 + (mine ? 0 : 0.35);
      if (mine === won) { const r = 95 + (o.i % 3) * 26, c = a + t * 0.85; return V(Math.cos(c) * r, UP - 20 + (o.i % 4) * 14, Math.sin(c) * r); } // whoever's left circles
      return V((mine ? -1 : 1) * (200 + k * 190), UP + 40 + k * 12, Math.sin(a * 3) * (120 + k * 60)); // the others clear off
    }
    if (j >= FRONT) { const a = (mine ? 1 : -1) * t * 0.5 + o.i * 0.9; return V((mine ? -60 : 60) + Math.cos(a) * 215, UP + (mine ? 62 : 88) + Math.sin(a * 2 + o.i) * 8, Math.sin(a) * 215); } // waiting their turn
    if (!mine) {
      if (!clash) return foeAim(o, j, n, t, how);
      if (s.pick === 'dive' && how === 'bunch') { const a = j * 2.4, r = 40 + 75 * Math.min(1, k / 1.2); return V(60 + Math.cos(a + t) * r, UP + Math.sin(a * 3) * r * 0.5, Math.sin(a + t) * r); } // blown apart
      if (how === 'run' && s.pick === 'chase') return foeAim(o, j, n, t, how);
    } else if (!clash) { const a = t * 0.95 + (j / Math.max(1, n)) * Math.PI * 2; return V(-95 + Math.cos(a) * 58, UP + 22 + Math.sin(a) * 14, Math.sin(a) * 58); } // sizing them up
    else if (s.pick === 'dive') { const a = t * 2.7 + j * 0.63, q = j * 2.1; return V(60 + Math.cos(q) * 55 * Math.sin(a), UP + 15 + Math.cos(a) * 85, Math.sin(q) * 55 * Math.sin(a)); } // up, and down through the middle
    else if (s.pick === 'dodge' && k < 1.1) return V(-60, UP + 20 + (j % 3) * 22, (j % 2 ? 1 : -1) * (110 + j * 9)); // out of the way, then round behind
    else if (s.pick === 'chase') { const a = t * 1.25 - j * 0.2 - 0.16 + 0.1 * Math.sin(t * 3 + j); return V(Math.cos(a) * 158, UP + 8 + Math.sin(a * 2) * 18, Math.sin(a) * 158); }
    // A tangle of little dogfights, one of ours round one of theirs.
    const q = j * 2.4, r = 28 + 88 * Math.sqrt((j + 0.5) / FRONT), a = t * 3.1 * (j % 2 ? 1 : -1) + j + (mine ? 0 : Math.PI);
    return V(Math.cos(q) * r + Math.cos(a) * 24, UP + ((j * 7) % 5 - 2) * 16 + Math.sin(a * 2) * 10, Math.sin(q) * r + Math.sin(a) * 24);
  };
  const G = V(), D = V();
  const fly = (o, to, dt, t, quick) => {
    G.copy(o.pos); o.pos.lerp(to, 1 - Math.exp(-dt * quick)); D.copy(o.pos).sub(G);
    const flat = Math.hypot(D.x, D.z), len = D.length();
    if (len > 0.02) {
      const want = Math.atan2(D.x, D.z); let d = want - o.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); o.yaw += d * Math.min(1, dt * 9);
      o.bank += (Math.max(-0.9, Math.min(0.9, d * 1.6)) - o.bank) * Math.min(1, dt * 5); o.b.group.rotation.y = o.yaw; o.b.body.rotation.z = -o.bank; o.b.body.rotation.x = -Math.atan2(D.y, Math.max(flat, 0.01)) * 0.75;
    }
    o.b.group.position.copy(o.pos); const glide = D.y < -0.6 * len ? 0.25 : 1; // wings held still in a dive
    for (const w of o.b.wings) w.rotation.z = w.userData.side * (Math.sin(t * o.b.flap * 1.25 + o.ph) * o.b.amp * glide + (1 - glide) * 0.5);
  };
  return { group,
    // The battle to show (skyfight.js). Call it whenever that changes.
    show(next) { s = next; },
    tick(t, dt) {
      if (!s) return; dt = Math.min(dt, 0.1);
      const key = `${s.round}${s.phase}`;
      if (key !== was) {
        was = key; since = t;
        if (s.phase === 'clash' && s.last) fell = [...drop(ours, s.last.lost + s.last.bruised), ...drop(theirs, s.last.kill)];
        if (s.phase === 'choose' && s.round !== round) { round = s.round; topUp(ours, Math.min(ours.length, s.ready), -1); topUp(theirs, Math.min(theirs.length, s.foes), 1); }
        if (s.phase === 'over' && s.over === 'won' && !done) { done = true; for (const l of loot) { l.m.visible = true; l.m.position.set(rnd(-30, 60), UP - 20, rnd(-30, 30)); l.v.set(rnd(-30, 30), rnd(20, 60), rnd(-30, 30)); } if (giant) { burst(giant.pos, 1, 14); if (sack) sack.visible = false; } }
      }
      for (const f of fell) if (!f.hit && t - since >= f.at) { f.hit = true; if (f.o.mode === 'fly') { f.o.mode = 'fall'; f.o.v.set(rnd(-30, 30), 20, rnd(-30, 30)); f.o.t0 = t; burst(f.o.pos, f.o.side, 4); } }
      const quick = s.phase === 'clash' ? 3.6 : s.phase === 'over' ? 1.6 : 2.4;
      for (const l of [ours, theirs]) { const up = alive(l), n = Math.min(FRONT, up.length); up.forEach((o, j) => fly(o, aim(o, j, n, t), dt, t, quick)); }
      for (const o of lots) if (o.mode === 'fall') { // beaten: it tumbles, catches itself, and limps off
        const k = t - o.t0; o.v.y = k < 0.9 ? o.v.y - 210 * dt : o.v.y * (1 - 3 * dt) + 20 * dt; o.v.x += o.side * 70 * dt; o.pos.addScaledVector(o.v, dt); o.b.group.position.copy(o.pos);
        o.b.body.rotation.z = k < 0.9 ? k * 7 : 0; o.b.body.rotation.x = 0; for (const w of o.b.wings) w.rotation.z = w.userData.side * Math.sin(t * o.b.flap * 1.6 + o.ph) * o.b.amp;
        if (k > 3.4) { o.mode = 'gone'; o.b.group.visible = false; }
      }
      if (royal) { const up = alive(ours)[0]; const a = t * 1.5; fly(royal, s.phase === 'over' && s.over !== 'won' ? V(-200 - (t - since) * 190, UP + 60, 0) : s.phase === 'clash' ? V(40 + Math.cos(a * 1.6) * 80, UP + 30 + Math.sin(a * 2.3) * 55, Math.sin(a * 1.6) * 80) : up ? V(up.pos.x + 24, up.pos.y + 26, up.pos.z) : V(-90, UP + 40, 0), dt, t, 2.6); }
      if (giant) { const a = t * 0.4; fly(giant, s.phase === 'over' && s.over === 'won' ? V(260 + (t - since) * 150, UP + 90, -80) : V(150 + Math.cos(a) * 45, UP + 75, Math.sin(a) * 80), dt, t, 1.2); }
      bits.forEach((q, i) => {
        if (q.life > 0) { q.life -= dt / 2.8; q.v.multiplyScalar(1 - 1.6 * dt); q.v.y -= 26 * dt; q.pos.addScaledVector(q.v, dt); q.pos.x += Math.sin(t * 3 + i) * 14 * dt; tmp.position.copy(q.pos); tmp.rotation.set(t * q.spin, i, t * q.spin * 0.7); tmp.scale.setScalar(Math.min(1, Math.max(0, q.life) * 3)); } else tmp.scale.setScalar(0);
        tmp.updateMatrix(); plumes.setMatrixAt(i, tmp.matrix);
      });
      plumes.instanceMatrix.needsUpdate = true;
      for (const l of loot) if (l.m.visible) { l.v.y -= 150 * dt; l.m.position.addScaledVector(l.v, dt); if (l.m.position.y < 4) { l.m.position.y = 4; l.v.y = Math.abs(l.v.y) * 0.45; l.v.x *= 0.6; l.v.z *= 0.6; } }
    },
    count: () => lots.filter((o) => o.mode !== 'gone').length,
    dispose() { quill.dispose(); ball.dispose(); plumes.material.dispose(); plumes.dispose(); cloth.dispose(); gold.dispose(); },
  };
}
