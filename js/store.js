// Where game data lives.
// Solo: this phone only. Shared: a Firebase Realtime Database that everyone playing signs in to.
//
// Shared layout (the server's rules in database.rules.json enforce who can read and write what):
//   private/{uid}        your full save: nests (often your home), resources, birds. Only you can read or write it.
//   public/{uid}         your player card: name, team, level, bird strength. Any signed-in player can read it.
//   teams/{team}/{uid}   true, so team sizes can be counted without reading anyone's save.
//   inbox/{uid}/{id}     notes other players leave you ("3 of your birds flew home"). Only you can read them.
//   net/{team}/{id}      a team's waystations and great trees, wherever they are: position and state only. Only that team can
//                        read it. Anyone can write it, as it's the attacker's phone that knocks one out.
//   needs/{team}/{id}    what that team's towers, trees and rookeries could do with, kept the same way.
//   cells/link-{code}    a tablet waiting to be linked to a phone (link.js), only while its code is showing.
//   cells/king-{square}/s/{id}  Pigeon King events (king.js), shared by everyone in a county-sized square.
//   cells/{cell}/o/{id}  outposts, and cells/{cell}/s/{id} things players built, in squares about 2 km across.
//   near/{team}/{big}/{id}  flights and scouts' finds, for teammates near there, in bigger squares about 27 km across.
//   counts/{team}        how many players a team has, so nobody has to read the whole list.
//   reports/{id}         players reported to whoever runs the game. Only they can read these, on inbox.html.
//   feedback, errors, testers, tally, polls, founders, board: the test (tester.js). Testers can only write their own, and read the board.
//                        Each phone only listens to the squares around it, plus squares where it has birds or builds.
import { askText } from './ask.js?v=323';
import { FIREBASE_CONFIG } from '../config.js?v=323';
import { netRec, needRec, needSame } from './structures.js?v=323';

const TEAM_KEYS = ['eagle', 'owl', 'robin', 'flamingo'];
const clone = (o) => (o == null ? o : JSON.parse(JSON.stringify(o)));
// Firebase drops empty lists and objects, so saves and map records are stored as JSON text inside a small wrapper.
const pack = (v) => (v == null ? null : { lat: v.lat ?? null, lng: v.lng ?? null, j: JSON.stringify(v) });
const unpackOwn = (w) => { if (w == null) return null; if (typeof w.j !== 'string') return w; try { return JSON.parse(w.j); } catch { return null; } };
// Everything that comes from other players' phones goes through tidy before the game sees it: it's words and numbers only, so the
// characters web pages are written in are swapped for ones that look the same. Anything new that's read from the server must use it too.
const ODD = /[<>"`]/, ODDS = /[<>"`]/g, SWAP = { '<': '‹', '>': '›', '"': '”', '`': '’' }, NEVER = new Set(['__proto__', 'constructor', 'prototype']);
export function tidy(v, deep = 0) {
  if (typeof v === 'string') return ODD.test(v) ? v.replace(ODDS, (c) => SWAP[c]) : v;
  if (!v || typeof v !== 'object') return v;
  if (deep > 20) return null;
  if (Array.isArray(v)) return v.map((x) => tidy(x, deep + 1));
  const out = {}; for (const k of Object.keys(v)) if (!ODD.test(k) && !NEVER.has(k)) out[k] = tidy(v[k], deep + 1);
  return out;
}
const unpack = (w) => tidy(unpackOwn(w));

// Squares about 2.2 km tall and 2 km wide in Britain.
const CELL_LAT = 0.02, CELL_LNG = 0.03;
export const cellOf = (lat, lng) => `${Math.floor(lat / CELL_LAT)}_${Math.floor(lng / CELL_LNG)}`;
// Bigger squares, each exactly 12 by 14 of those, for notes to teammates (near/).
export const bigOfCell = (cell) => { const [y, x] = cell.split('_').map(Number); return `${Math.floor(y / 12)}_${Math.floor(x / 14)}`; };
export const bigOf = (lat, lng) => bigOfCell(cellOf(lat, lng));
// The bigger squares within m metres of a spot.
export function bigsAround(lat, lng, m) {
  const dy = m / 110540, dx = m / (111320 * Math.cos((lat * Math.PI) / 180)), [y0, x0] = bigOf(lat - dy, lng - dx).split('_').map(Number), [y1, x1] = bigOf(lat + dy, lng + dx).split('_').map(Number), out = [];
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) out.push(`${y}_${x}`);
  return out;
}
function cellsAround(lat, lng) {
  const y = Math.floor(lat / CELL_LAT), x = Math.floor(lng / CELL_LNG), out = [];
  for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) out.push(`${y + dy}_${x + dx}`);
  return out;
}

class LocalStore {
  constructor() {
    this.shared = false;
    this.players = this.read('bt-players') || {};
    this.outposts = this.read('bt-outposts') || {};
    this.structs = this.read('bt-structs') || {};
    this.inbox = this.read('bt-inbox') || {};
    this.mailFn = () => {};
  }
  read(k) { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }
  write() {
    try {
      localStorage.setItem('bt-players', JSON.stringify(this.players));
      localStorage.setItem('bt-outposts', JSON.stringify(this.outposts));
      localStorage.setItem('bt-structs', JSON.stringify(this.structs));
      localStorage.setItem('bt-inbox', JSON.stringify(this.inbox));
    } catch { /* storage full or blocked */ }
  }
  async start(onPlayers, onOutposts, onStructs) {
    this.onPlayers = onPlayers; this.onOutposts = onOutposts; this.onStructs = onStructs || (() => {});
    onPlayers(clone(this.players)); onOutposts(clone(this.outposts)); this.onStructs(clone(this.structs));
  }
  setMe(id) {
    this.meId = id;
    const box = this.inbox[id]; if (!box?.length) return;
    delete this.inbox[id]; this.write();
    for (const m of box) this.mailFn(m);
  }
  onMail(fn) { this.mailFn = fn; }
  // Calls for help go to everyone on a team. Playing solo there's nobody else, so they only reach you.
  postAlert(team, a) { if (this.alertTeam === team) this.alertFn?.({ ...a, id: a.id || String(Math.random()).slice(2) }); }
  onAlerts(team, fn) { this.alertTeam = team; this.alertFn = fn; }
  dropAlert() {}
  setNear() {}
  async postNear() { return false; }
  dropNear() {}
  onSky() {}
  postSky() {}
  mail(pid, msg) {
    if (pid.startsWith('npc-')) return; // NPC players don't read their post
    if (pid === this.meId) return this.mailFn(msg);
    (this.inbox[pid] ||= []).push(msg); this.write();
  }
  setArea() {}
  watchCells() {}
  cellsReady() { return true; }
  onList() {}
  setList() {}
  onTrek() {}
  postTrek() {}
  dropTrek() {}
  onKings() {}
  async txKing() { return null; }
  needCards() {}
  async teamCounts() {
    const c = {}; for (const p of Object.values(this.players)) c[p.team] = (c[p.team] || 0) + 1; return c;
  }
  async savePlayer(p) { this.players[p.id] = clone(p); this.write(); }
  async txPlayer(id, fn) {
    const next = fn(clone(this.players[id]) ?? null);
    if (next === undefined) return { committed: false };
    if (next === null) delete this.players[id]; else this.players[id] = next;
    this.write(); this.onPlayers(clone(this.players));
    return { committed: true, value: clone(next) };
  }
  async txOutpost(id, fn) {
    const next = fn(clone(this.outposts[id]) ?? null);
    if (next === undefined) return { committed: false };
    if (next === null) delete this.outposts[id]; else this.outposts[id] = next;
    this.write(); this.onOutposts(clone(this.outposts));
    return { committed: true, value: clone(next) };
  }
  // Things players build out in the world (banners, waystations, bird tables, watchtowers, great trees).
  async txStruct(id, fn) {
    const next = fn(clone(this.structs[id]) ?? null);
    if (next === undefined) return { committed: false };
    if (next === null) delete this.structs[id]; else this.structs[id] = next;
    this.write(); this.onStructs(clone(this.structs));
    return { committed: true, value: clone(next) };
  }
  async reset() {
    this.players = {}; this.outposts = {}; this.structs = {}; this.inbox = {}; this.write();
  }
}

// Practice server on this computer, for testing: only when the page itself is on this computer.
const EMULATOR = /^(localhost|127\.0\.0\.1)$/.test(location.hostname) && new URLSearchParams(location.search).has('emu');
const EMU_CONFIG = { apiKey: 'demo-key', authDomain: 'demo-bird.firebaseapp.com', projectId: 'demo-bird', databaseURL: 'http://127.0.0.1:9000?ns=demo-bird-default-rtdb', appId: 'demo' };

function loadScript(src) {
  return new Promise((ok, fail) => {
    const s = document.createElement('script');
    s.src = src; s.onload = ok; s.onerror = () => fail(new Error('Could not load ' + src));
    document.head.appendChild(s);
  });
}

// Only one device plays an account at a time: each open copy of the game has its own id, and your save says which one is
// playing (dev). Opening the game takes over, and the copy that was playing stops, so they never save over each other.
const DEVICE = Math.random().toString(36).slice(2, 10) + Date.now().toString(36);

const POPUP_FAIL = new Set(['auth/popup-blocked', 'auth/operation-not-supported-in-this-environment']);
class FirebaseStore {
  constructor() {
    this.shared = true;
    this.me = null; this.cards = {}; this.cardRefs = new Map();
    this.cells = new Map();      // cell -> { ref, o: {}, s: {} }
    this.idCell = {};            // outpost or struct id -> cell
    this.area = []; this.extra = [];
    this.mailFn = () => {};
    this.takenFn = () => {}; this.taken = false; // true once another device has taken over
  }
  async start(onPlayers, onOutposts, onStructs) {
    this.onPlayers = onPlayers; this.onOutposts = onOutposts; this.onStructs = onStructs || (() => {});
    for (const f of ['app', 'auth', 'database']) await loadScript(`vendor/firebase/firebase-${f}-compat.js?v=323`);
    const fb = window.firebase;
    this.app = fb.initializeApp(EMULATOR ? EMU_CONFIG : FIREBASE_CONFIG);
    this.auth = this.app.auth();
    this.db = this.app.database();
    if (EMULATOR) { this.auth.useEmulator('http://127.0.0.1:9099', { disableWarnings: true }); this.db.useEmulator('127.0.0.1', 9000); }
    this.db.ref('.info/serverTimeOffset').on('value', (s) => { this.clockOff = s.val() || 0; });
    // Coming back from an email sign-in link?
    await this.finishEmailLink().catch((e) => { this.linkError = e; });
    const user = await new Promise((ok) => { const off = this.auth.onAuthStateChanged((u) => { off(); ok(u); }); });
    if (user) await this.begin(user);
  }
  get uid() { return this.user?.uid || null; }
  // Who you're signed in as: guest (no account yet), google or email.
  account() {
    const u = this.auth?.currentUser; if (!u) return null;
    const prov = u.providerData.map((d) => d.providerId);
    return { kind: u.isAnonymous ? 'guest' : prov.includes('google.com') ? 'google' : 'email', email: u.email || '' };
  }
  async begin(user) {
    if (this.user) { this.db.ref('private/' + this.user.uid).off(); this.db.ref('inbox/' + this.user.uid).off(); }
    this.user = user;
    const mine = this.db.ref('private/' + user.uid);
    let snap = await mine.get();
    if (snap.val()?.j) { await mine.child('dev').set(DEVICE); snap = await mine.get(); } // take over first, then read what the other device last saved
    this.me = unpackOwn(snap.val());
    if (this.me) this.me.id = user.uid;
    this.db.ref('private/' + user.uid).on('value', (s) => { if (this.isTaken(s.val())) return; const v = unpackOwn(s.val()); if (v) { this.me = v; this.me.id = user.uid; this.emitPlayers(); } });
    this.db.ref('inbox/' + user.uid).on('child_added', (s) => {
      const m = tidy(s.val()); s.ref.remove();
      try { this.mailFn(m); } catch (e) { console.warn('mail', e); }
    });
    this.emitPlayers();
  }
  setMe() {}
  // Has another device taken over? If so, stop listening for our own things and leave them to it.
  isTaken(save) {
    if (this.taken) return true;
    if (!save?.dev || save.dev === DEVICE) return false;
    this.taken = true;
    this.db.ref('private/' + this.uid).off(); this.db.ref('inbox/' + this.uid).off();
    if (this.alertRef) { this.alertRef.off(); this.alertRef = null; }
    for (const name of ['net', 'needs']) this.onList(name, null);
    this.trekRef?.off(); this.trekRef = null;
    this.onKings([], () => {}); this.setNear(null, [], () => {});
    this.takenFn();
    return true;
  }
  onTaken(fn) { this.takenFn = fn; if (this.taken) fn(); }
  onMail(fn) { this.mailFn = fn; }
  // Calls for help: a short list per team of attacks on the way. Teammates who can get there in time are told.
  postAlert(team, a) { if (team && this.uid) this.db.ref('alerts/' + team).push({ ...a, from: this.uid }).catch(() => {}); }
  onAlerts(team, fn) {
    if (this.alertRef) this.alertRef.off();
    this.alertRef = null; if (!team) return;
    this.alertRef = this.db.ref('alerts/' + team).limitToLast(100);
    const ref = this.alertRef;
    // Refused until our team membership is saved (new players): try again shortly.
    ref.on('child_added', (s) => { try { fn(tidy({ ...s.val(), id: s.key })); } catch (e) { console.warn('alert', e); } }, () => setTimeout(() => { if (this.alertRef === ref) this.onAlerts(team, fn); }, 5000));
  }
  dropAlert(team, id) { this.db.ref(`alerts/${team}/${id}`).remove().catch(() => {}); }
  // Notes only teammates near a place need: birds in the air, and what scouts have seen. fn(square, notes) gets a square's notes each
  // time one changes, or null when we stop watching it. eyes: the bigger squares to watch, besides any with squares we've loaded.
  // Refused until our team membership is saved, or if the server's rules are from before this: then wait a while, longer each time.
  setNear(team, eyes, fn) {
    const on = (this.nearRefs ||= new Map()), want = new Set(team && this.uid && !this.nearIsOff() ? [...eyes, ...[...this.cells.keys()].map(bigOfCell)] : []);
    for (const [k, x] of on) if (x.team !== team || !want.has(k)) { x.ref.off(); on.delete(k); fn(k, null); }
    for (const k of want) {
      if (on.has(k)) continue;
      const ref = this.db.ref(`near/${team}/${k}`), x = { team, ref }; on.set(k, x);
      ref.on('value', (s) => { this.nearWait = 0; try { fn(k, tidy(s.val() || {})); } catch (e) { console.warn('near', e); } }, () => { if (on.get(k) === x) on.delete(k); this.nearRefused(); });
    }
  }
  nearIsOff() { return Date.now() < (this.nearOff || 0); }
  nearRefused() { if (this.nearIsOff()) return; this.nearWait = Math.min((this.nearWait || 2500) * 2, 600e3); this.nearOff = Date.now() + this.nearWait; }
  // Leave a note (null takes it away). False if the server wouldn't have it, so it needs sending to the whole team instead.
  async postNear(team, big, key, note) {
    if (!this.uid || this.taken || this.nearIsOff()) return false;
    try { await this.db.ref(`near/${team}/${big}/${key || this.db.ref().push().key}`).set(note && { ...note, from: this.uid }); return true; } catch { this.nearRefused(); return false; }
  }
  dropNear(team, big, key) { this.db.ref(`near/${team}/${big}/${key}`).remove().catch(() => {}); }
  // Your team's lists, 'net' (its whole network) and 'needs' (where birds are wanted): fn gets every record each time one changes. Refused until our team membership is saved, or if the
  // server's rules are from before there was a network: try again, less and less often. The game works without it.
  onList(name, team, fn, wait = 5000) {
    const x = (this.lists ||= {})[name] ||= {};
    x.ref?.off(); clearTimeout(x.wait); x.ref = null; if (!team) return;
    const ref = x.ref = this.db.ref(`${name}/${team}`);
    ref.on('value', (s) => fn(tidy(s.val() || {})), () => { if (x.ref === ref) x.wait = setTimeout(() => this.onList(name, team, fn, Math.min(wait * 2, 600e3)), wait); });
  }
  setList(name, team, id, rec) { return this.db.ref(`${name}/${team}/${id}`).set(rec).catch(() => {}); }
  // The team journey (journey.js): one record per player for each team and week, in cells/trek-<team>-<week>. fn(weeks ago, records) gets this
  // week's each time one changes, and the two weeks before once.
  onTrek(team, week, fn) {
    this.trekRef?.off(); const at = (w) => this.db.ref(`cells/trek-${team}-${w}/s`), ref = this.trekRef = at(week);
    ref.on('value', (s) => fn(0, tidy(s.val() || {})), () => {});
    for (const ago of [1, 2]) at(week - ago).get().then((s) => { if (this.trekRef === ref) fn(ago, tidy(s.val() || {})); }).catch(() => { if (this.trekRef === ref) this.trekMissed = true; });
  }
  postTrek(team, week, rec) { if (this.uid && !this.taken) this.db.ref(`cells/trek-${team}-${week}/s/${this.uid}`).set(rec).catch(() => {}); }
  // The weekly contest (contest.js): one record per player for each area and week, in cells/con-<area>-<week>.
  async contestRecs(area, week) { return tidy((await this.db.ref(`cells/con-${area}-${week}/s`).get()).val() || {}); }
  async postContest(area, week, rec) { if (!this.uid || this.taken) throw new Error('not now'); await this.db.ref(`cells/con-${area}-${week}/s/${this.uid}`).set(rec); }
  dropTrek(team, week) { if (this.uid && !this.taken) this.db.ref(`cells/trek-${team}-${week}/s/${this.uid}`).remove().catch(() => {}); }
  // Pigeon King events (king.js), in cells/king-<county-sized square>/s. fn(square, { [id]: event }) gets a square's events each time one changes.
  onKings(squares, fn) {
    const on = (this.kingRefs ||= new Map());
    for (const [sq, ref] of on) if (!squares.includes(sq)) { ref.off(); on.delete(sq); fn(sq, null); }
    for (const sq of squares) {
      if (on.has(sq)) continue;
      const ref = this.db.ref(`cells/king-${sq}/s`); on.set(sq, ref);
      ref.on('value', (s) => fn(sq, Object.fromEntries(Object.entries(s.val() || {}).filter(([id]) => !ODD.test(id)).map(([id, w]) => [id, unpack(w)]).filter(([, k]) => k))), () => {});
    }
  }
  // Change one event. fn gets it, or null if there isn't one, and gives back the new one (null for none, undefined to leave it).
  // Gives back the event as it is now. The server may ask more than once, if someone else got in first.
  async txKing(sq, id, fn) {
    if (!this.uid || this.taken) return null;
    const r = await this.db.ref(`cells/king-${sq}/s/${id}`).transaction((cur) => { const v = fn(unpack(cur)); return v === undefined ? undefined : pack(v); });
    return unpack(r.snapshot.val());
  }
  // Marks that somebody plays near a town (king.js), in cells/kingfolk-<square>. key: a random name, not who you are.
  putFolk(sq, key, rec) { return this.db.ref(`cells/kingfolk-${sq}/s/${key}`).set(rec); }
  async getFolk(sq) { return Object.values(tidy((await this.db.ref(`cells/kingfolk-${sq}/s`).get()).val() || {})); }
  // Rivals' birds passing through a square (see allies.js): one short note per player, kept beside the square in cells/air-<square>
  // so that only phones looking at that part of the map ever fetch it. sky(square, notes) is told of every change.
  onSky(fn) { this.sky = fn; for (const [c, x] of this.cells) if (x.air) fn(c, x.air); }
  postSky(cell, note) { if (!this.uid) return; const ref = this.db.ref(`cells/air-${cell}/s/${this.uid}`); (note ? ref.set(note) : ref.remove()).catch(() => {}); }
  dropSky(cell, uid) { this.db.ref(`cells/air-${cell}/s/${uid}`).remove().catch(() => {}); }
  mail(pid, msg) { if (pid && pid !== 'pigeons' && !pid.startsWith('npc-')) this.db.ref('inbox/' + pid).push({ ...msg, from: this.uid }); }
  // ---- a phone lending its location to a tablet (link.js) ----
  // Put a code up for the phone to find, until the returned function is called or we go offline.
  showLinkCode(code, failed) {
    const ref = this.db.ref(`cells/link-${code}/s/tablet`), on = this.db.ref('.info/connected');
    const put = (s) => { if (!s.val()) return; ref.onDisconnect().remove(); ref.set({ lat: 0, lng: 0, uid: this.uid }).catch(failed); };
    on.on('value', put);
    return () => { on.off('value', put); ref.onDisconnect().cancel(); ref.remove().catch(() => {}); };
  }
  // ---- inviting friends (invites.js) ----
  // Put your friend code up. False if it's someone else's.
  async putFriendCode(code) {
    const ref = this.db.ref(`cells/friend-${code}/s/player`), has = (await ref.child('uid').get()).val();
    if (has && has !== this.uid) return false;
    if (!has) await ref.set({ lat: 0, lng: 0, uid: this.uid });
    return true;
  }
  async findFriendCode(code) { return tidy((await this.db.ref(`cells/friend-${code}/s/player/uid`).get()).val()); }
  async readCard(uid) { return tidy((await this.db.ref('public/' + uid).get()).val()); }
  async findLinkCode(code) { return tidy((await this.db.ref(`cells/link-${code}/s/tablet/uid`).get()).val()); }
  // One fixed place per sender, which the rules won't let us write over: so only one position ever waits to be read.
  sendLinkPos(pid, pos) {
    return this.db.ref(`inbox/${pid}/pos-${this.uid}`).set({ ...pos, link: 'pos', from: this.uid, at: window.firebase.database.ServerValue.TIMESTAMP });
  }
  serverNow() { return Date.now() + (this.clockOff || 0); }
  emitPlayers() {
    const out = { ...clone(this.cards) };
    if (this.me) out[this.uid] = clone(this.me);
    this.onPlayers(out);
  }
  // Fetch the public cards of players we come across (owners and defenders of things nearby).
  needCards(ids) {
    for (const id of ids) {
      if (!id || id === this.uid || id === 'pigeons' || id.startsWith('npc-') || this.cardRefs.has(id)) continue;
      const ref = this.db.ref('public/' + id); this.cardRefs.set(id, ref);
      ref.on('value', (s) => { const v = tidy(s.val()); if (v) { this.cards[id] = { ...v, id, card: true }; this.soon('players'); } });
    }
  }
  // Listen to the squares around you, plus any squares with your birds or builds in.
  setArea(pos) {
    if (!pos) return;
    const want = cellsAround(pos.lat, pos.lng);
    if (want.join() === this.area.join()) return;
    this.area = want; this.syncCells();
  }
  watchCells(list) { this.extra = [...new Set(list || [])]; this.syncCells(); }
  // Have these squares arrived yet?
  cellsReady(list) { return (list || []).every((c) => this.cells.get(c)?.got); }
  // ...and been passed on to the game?
  knows(cell) { return !!this.cells.get(cell)?.given; }
  syncCells() {
    if (!this.db || !this.uid) return;
    const want = new Set([...this.area, ...this.extra]);
    for (const [c, x] of this.cells) if (!want.has(c)) { x.ref.off(); x.airRef.off(); this.cells.delete(c); this.sky?.(c, null); }
    for (const c of want) {
      if (this.cells.has(c)) continue;
      const x = { ref: this.db.ref('cells/' + c), airRef: this.db.ref(`cells/air-${c}/s`), o: {}, s: {} };
      this.cells.set(c, x);
      const open = (m) => Object.fromEntries(Object.entries(m || {}).filter(([k]) => !ODD.test(k)).map(([k, w]) => [k, unpack(w)]).filter(([, v]) => v));
      x.ref.on('value', (s) => { const v = s.val() || {}; x.o = open(v.o); x.s = open(v.s); x.got = true; this.soon('cells'); });
      x.airRef.on('value', (s) => { x.air = tidy(s.val() || {}); this.sky?.(c, x.air); });
    }
    this.soon('cells');
  }
  soon(what) {
    (this.pending ||= new Set()).add(what);
    if (this.timer) return;
    this.timer = setTimeout(() => {
      this.timer = null; const p = this.pending; this.pending = new Set();
      if (p.has('cells')) {
        const o = {}, s = {};
        for (const [c, x] of this.cells) {
          x.given = x.got;
          for (const [id, v] of Object.entries(x.o)) { o[id] = v; this.idCell[id] = c; }
          for (const [id, v] of Object.entries(x.s)) { s[id] = { ...v, id }; this.idCell[id] = c; }
        }
        this.onOutposts(o); this.onStructs(s);
      }
      if (p.has('players')) this.emitPlayers();
    }, 50);
  }
  async teamCounts() {
    let kept = null; // null if the server's rules are from before there was a running total
    try { kept = (await this.db.ref('counts').get()).val() || {}; } catch { /* count them ourselves */ }
    if (kept && TEAM_KEYS.every((t) => Number.isFinite(kept[t]))) return kept;
    if (this.counted && Date.now() - this.counted.at < 600e3) return this.counted.c;
    const v = (await this.db.ref('teams').get()).val() || {}, c = {};
    for (const t of TEAM_KEYS) c[t] = Object.keys(v[t] || {}).length;
    this.counted = { at: Date.now(), c };
    if (kept) for (const t of TEAM_KEYS) if (!Number.isFinite(kept[t])) this.db.ref('counts/' + t).set(c[t]).catch(() => {}); // the first phone to look starts the total off
    return c;
  }
  // Join a team, or leave for good (null), keeping the running total in step.
  async setTeam(team) {
    const id = this.uid, old = this.teamSaved, up = {};
    if (team && !old && (await this.db.ref(`teams/${team}/${id}`).get()).val()) { this.teamSaved = team; return; } // already in it
    for (const [t, by] of [[old, -1], [team, 1]]) {
      if (!t) continue;
      up[`teams/${t}/${id}`] = by > 0 ? true : null;
      const n = await this.db.ref('counts/' + t).get().then((s) => s.val(), () => null);
      if (Number.isFinite(n)) up['counts/' + t] = window.firebase.database.ServerValue.increment(by);
    }
    try { await this.db.ref().update(up); } catch { // the total couldn't be changed: the membership is what matters
      for (const [k, v] of Object.entries(up)) if (k.startsWith('teams/')) await this.db.ref(k).set(v);
    }
    this.teamSaved = team;
  }
  async report(who, why, name) { await this.db.ref('reports').push({ from: this.uid, by: name || '', who, why, at: window.firebase.database.ServerValue.TIMESTAMP }); }
  // ---- the test (tester.js) ----
  testKey() { return this.db.ref().push().key; }
  testPut(path, val) { return this.db.ref(path).set(val); }
  testWatch(path, fn) { this.db.ref(path).on('value', (s) => fn(tidy(s.val())), () => {}); }
  async testGet(path) { return (await this.db.ref(path).get()).val(); }
  // Delete the account itself. Your game must be gone already (txPlayer). The server only allows it soon after signing in (see fresh).
  async deleteAccount({ code, treks = [], also = [] } = {}) {
    await Promise.all(also.map((path) => this.db.ref(path).remove().catch(() => {})));
    if (code) await this.db.ref(`cells/friend-${code}/s/player`).remove().catch(() => {});
    for (const [team, week] of treks) await this.db.ref(`cells/trek-${team}-${week}/s/${this.uid}`).remove().catch(() => {});
    try { await this.auth.currentUser.delete(); return true; } catch (e) { console.warn('delete', e); await this.auth.signOut(); return false; }
  }
  // Make sure they signed in just now, asking again if not. False if they need to sign out and in themselves.
  async fresh() {
    const u = this.auth.currentUser; if (!u || u.isAnonymous || Date.now() - Date.parse(u.metadata.lastSignInTime) < 4 * 60e3) return true;
    if (!u.providerData.some((d) => d.providerId === 'google.com')) return false;
    try { await u.reauthenticateWithPopup(new window.firebase.auth.GoogleAuthProvider()); return true; } catch { return false; }
  }
  async savePlayer(p, card) {
    if (!this.uid || this.taken) return;
    const save = clone(p); save.id = this.uid;
    // Checked by the server as it's saved, so a device that was offline can't write over the one that took over.
    const r = await this.db.ref('private/' + this.uid).transaction((cur) => (cur?.dev && cur.dev !== DEVICE ? undefined : { ...pack(save), dev: DEVICE }));
    if (!r.committed) { this.isTaken(r.snapshot.val()); return; }
    if (card) {
      const sig = JSON.stringify(card);
      if (sig !== this.cardSig) { this.cardSig = sig; await this.db.ref('public/' + this.uid).set(card); }
      if (this.teamSaved !== p.team) await this.setTeam(p.team);
    }
  }
  // Only your own save: other players are told things through their inbox.
  async txPlayer(id, fn) {
    if (id !== this.uid || this.taken) return { committed: false };
    const next = fn(clone(this.me) ?? null);
    if (next === undefined) return { committed: false };
    if (next === null) {
      await this.db.ref('private/' + id).remove(); await this.db.ref('public/' + id).remove();
      if (!this.teamSaved && this.me?.team) this.teamSaved = this.me.team;
      if (this.teamSaved) await this.setTeam(null);
      this.me = null; this.teamSaved = null; this.cardSig = null;
    } else { await this.db.ref('private/' + id).set({ ...pack(next), dev: DEVICE }); this.me = next; }
    this.emitPlayers();
    return { committed: true, value: clone(next) };
  }
  // Records sit in the square they're in. A brand new one is placed by the position it is given.
  async tx(kind, id, fn) {
    if (this.taken) return { committed: false };
    let cell = this.idCell[id];
    if (!cell) {
      const probe = fn(null);
      if (!probe || probe.lat == null) return { committed: false };
      cell = this.idCell[id] = cellOf(probe.lat, probe.lng);
    }
    const r = await this.db.ref(`cells/${cell}/${kind}/${id}`).transaction((cur) => { const v = fn(unpack(cur)); return v === undefined ? undefined : pack(v); });
    return { committed: r.committed, value: unpack(r.snapshot.val()) };
  }
  txOutpost(id, fn) { return this.tx('o', id, fn); }
  async txStruct(id, fn) {
    let was = null;
    const r = await this.tx('s', id, (cur) => { was = cur; const v = fn(cur ? { ...cur, id } : null); if (v) delete v.id; return v; });
    if (r.committed) { // keep the team's lists up to date
      const now = netRec(r.value), old = netRec(was), need = needRec(r.value), had = needRec(was);
      if (now) this.setList('net', r.value.team, id, now); else if (old) this.setList('net', was.team, id, null);
      if (need) { if (!needSame(need, had)) this.setList('needs', r.value.team, id, need); } else if (had) this.setList('needs', was.team, id, null);
    }
    return { ...r, value: r.value ? { ...r.value, id } : r.value };
  }
  async reset() { /* shared world: only your own player is removed, by txPlayer */ }

  // ---- signing in ----
  async signInGuest() { const r = await this.auth.signInAnonymously(); await this.begin(r.user); }
  async signInGoogle() {
    const prov = new window.firebase.auth.GoogleAuthProvider();
    const cur = this.auth.currentUser;
    if (cur?.isAnonymous) {
      try { const r = await cur.linkWithPopup(prov); await this.begin(r.user); return 'linked'; } catch (e) {
        if (POPUP_FAIL.has(e.code)) { await cur.linkWithRedirect(prov); return 'redirect'; }
        if (e.code !== 'auth/credential-already-in-use') throw e;
        const r = await this.auth.signInWithCredential(e.credential); this.reload(); await this.begin(r.user); return 'switched';
      }
    }
    // Home screen apps (mostly iPhones) can't open sign-in popups: go to Google's page and come back instead.
    try { const r = await this.auth.signInWithPopup(prov); await this.begin(r.user); return 'signed-in'; } catch (e) {
      if (!POPUP_FAIL.has(e.code)) throw e;
      await this.auth.signInWithRedirect(prov); return 'redirect';
    }
  }
  async sendEmailLink(email) {
    const url = location.origin + location.pathname + (EMULATOR ? '?emu' : '');
    await this.auth.sendSignInLinkToEmail(email, { url, handleCodeInApp: true });
    localStorage.setItem('bt-email', email);
  }
  // href: the page's own address, or a link pasted in. True once signed in.
  async finishEmailLink(href = location.href) {
    if (!this.auth.isSignInWithEmailLink(href)) return false;
    let email = localStorage.getItem('bt-email');
    if (!email) email = await askText({ title: 'Nearly signed in', text: 'Type the email address you asked for the link with.', label: 'Your email address', placeholder: 'you@example.com', type: 'email', ok: 'Finish signing in' });
    if (!email) return false;
    const cur = await new Promise((ok) => { const off = this.auth.onAuthStateChanged((u) => { off(); ok(u); }); });
    if (cur?.isAnonymous) {
      const cred = window.firebase.auth.EmailAuthProvider.credentialWithLink(email, href);
      try { await cur.linkWithCredential(cred); } catch (e) {
        if (e.code !== 'auth/credential-already-in-use' && e.code !== 'auth/email-already-in-use') throw e;
        await this.auth.signInWithEmailLink(email, href);
      }
    } else await this.auth.signInWithEmailLink(email, href);
    localStorage.removeItem('bt-email');
    history.replaceState(null, '', location.pathname + (EMULATOR ? '?emu' : ''));
    return true;
  }
  reload() { this.me = null; this.cards = {}; for (const r of this.cardRefs.values()) r.off(); this.cardRefs.clear(); }
  async signOut() { await this.auth.signOut(); location.reload(); }
}

export function makeStore() {
  // ?solo plays offline on this phone only (handy for testing), even when the shared world is set up.
  const solo = new URLSearchParams(location.search).has('solo');
  return (FIREBASE_CONFIG && !solo) || EMULATOR ? new FirebaseStore() : new LocalStore();
}
