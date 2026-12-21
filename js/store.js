// Where game data lives. Solo: this phone only. Shared: a Firebase Realtime Database.
import { FIREBASE_CONFIG } from '../config.js';

const SDK = 'https://www.gstatic.com/firebasejs/10.12.2/';

function loadScript(src) {
  return new Promise((ok, fail) => {
    const s = document.createElement('script');
    s.src = src; s.onload = ok; s.onerror = () => fail(new Error('Could not load ' + src));
    document.head.appendChild(s);
  });
}

const clone = (o) => (o == null ? o : JSON.parse(JSON.stringify(o)));

class LocalStore {
  constructor() {
    this.shared = false;
    this.players = this.read('bt-players') || {};
    this.outposts = this.read('bt-outposts') || {};
    this.structs = this.read('bt-structs') || {};
  }
  read(k) { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }
  write() {
    try {
      localStorage.setItem('bt-players', JSON.stringify(this.players));
      localStorage.setItem('bt-outposts', JSON.stringify(this.outposts));
      localStorage.setItem('bt-structs', JSON.stringify(this.structs));
    } catch { /* storage full or blocked */ }
  }
  async start(onPlayers, onOutposts, onStructs) {
    this.onPlayers = onPlayers; this.onOutposts = onOutposts; this.onStructs = onStructs || (() => {});
    onPlayers(clone(this.players)); onOutposts(clone(this.outposts)); this.onStructs(clone(this.structs));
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
    this.players = {}; this.outposts = {}; this.structs = {}; this.write();
  }
}

class FirebaseStore {
  constructor() { this.shared = true; }
  async start(onPlayers, onOutposts, onStructs) {
    await loadScript(SDK + 'firebase-app-compat.js');
    await loadScript(SDK + 'firebase-database-compat.js');
    const app = window.firebase.initializeApp(FIREBASE_CONFIG);
    this.db = app.database();
    // resolve once both lists have arrived, so we know whether this phone already has a player
    let gotP, gotO;
    const first = Promise.all([new Promise((r) => (gotP = r)), new Promise((r) => (gotO = r))]);
    this.db.ref('players').on('value', (s) => { onPlayers(s.val() || {}); gotP(); });
    this.db.ref('outposts').on('value', (s) => { onOutposts(s.val() || {}); gotO(); });
    this.db.ref('structs').on('value', (s) => onStructs?.(s.val() || {}));
    await Promise.race([first, new Promise((_, no) => setTimeout(() => no(new Error('timed out')), 15000))]);
  }
  async savePlayer(p) { await this.db.ref('players/' + p.id).set(clone(p)); }
  async txPlayer(id, fn) {
    const r = await this.db.ref('players/' + id).transaction((cur) => fn(cur ?? null));
    return { committed: r.committed, value: r.snapshot.val() };
  }
  async txOutpost(id, fn) {
    const r = await this.db.ref('outposts/' + id).transaction((cur) => fn(cur ?? null));
    return { committed: r.committed, value: r.snapshot.val() };
  }
  async txStruct(id, fn) {
    const r = await this.db.ref('structs/' + id).transaction((cur) => fn(cur ?? null));
    return { committed: r.committed, value: r.snapshot.val() };
  }
  async reset() { /* shared world: only your own player is removed */ }
}

export function makeStore() {
  return FIREBASE_CONFIG ? new FirebaseStore() : new LocalStore();
}
