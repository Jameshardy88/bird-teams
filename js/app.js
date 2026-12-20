import {
  TEAMS, PIGEON_COLOR, MILE, START, RANGE, COST, BUILDINGS, PIGEON, TRICKLE,
  upgradeCost, nestUpgradeCost, birdCap, birdStrength, protectedShare, travelMinutes,
  mineRatePerHour, rateText, RESOURCES, RES_NAME, fight, lose, defaultPigeons, distance, nearestNest, canAfford, pay,
  costText, seeded, hash,
} from './rules.js?v=8';
import { makeStore } from './store.js?v=8';
import { placesAround } from './places.js?v=8';
import { photoFor } from './photos.js?v=8';

const $ = (s) => document.querySelector(s);
const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
const now = () => Date.now();

// ---------- state ----------
const S = {
  store: makeStore(),
  meId: null,
  players: {},
  outposts: {},        // stored outpost records
  places: {},          // outposts found on the map (id -> place)
  placesCentre: null,
  pos: null,           // {lat, lng, acc}
  settings: loadSettings(),
  sheet: null,         // what the bottom sheet is showing
  busy: false,
};
const me = () => S.players[S.meId];
const speed = () => (S.settings.fast ? 60 : 1);
const HOUR = 3600e3;

function loadSettings() {
  try { return { testWalk: false, fast: false, ...JSON.parse(localStorage.getItem('bt-settings')) }; }
  catch { return { testWalk: false, fast: false }; }
}
function saveSettings() { try { localStorage.setItem('bt-settings', JSON.stringify(S.settings)); } catch { /* */ } }

// ---------- map ----------
const map = L.map('map', { zoomControl: false, attributionControl: true }).setView([51.505, -0.09], 16);
L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
  maxZoom: 19,
  attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
}).addTo(map);
const layers = { places: L.layerGroup().addTo(map), nests: L.layerGroup().addTo(map), flights: L.layerGroup().addTo(map) };
const markers = new Map();
let meMarker = null, rangeCircle = null, followMe = true;
map.on('dragstart', () => { followMe = false; });
map.on('click', (e) => {
  if (S.settings.testWalk) setPos({ lat: e.latlng.lat, lng: e.latlng.lng, acc: 5 });
});

function birdSvg(color, size = 44) {
  return `<svg width="${size}" height="${size}" viewBox="0 0 60 60" aria-hidden="true"><ellipse cx="30" cy="55" rx="13" ry="3.5" fill="rgba(0,0,0,.25)"/><ellipse cx="30" cy="34" rx="17" ry="15" fill="${color}"/><ellipse cx="30" cy="38" rx="10" ry="9" fill="#fff" opacity=".85"/><circle cx="30" cy="19" r="11" fill="${color}"/><circle cx="34" cy="17" r="3" fill="#fff"/><circle cx="35" cy="17" r="1.5" fill="#111"/><path d="M40 19 L48 21 L40 24 Z" fill="#f59e0b"/></svg>`;
}
function pinSvg(color, inner) {
  return `<svg width="46" height="62" viewBox="0 0 56 76" aria-hidden="true"><ellipse cx="28" cy="72" rx="14" ry="4" fill="rgba(0,0,0,.22)"/><rect x="23" y="36" width="10" height="36" rx="3" fill="${color}" opacity=".55"/><circle cx="28" cy="25" r="22" fill="${color}" stroke="#fff" stroke-width="4"/>${inner}</svg>`;
}
const ICON_INNER = {
  pigeon: '<circle cx="28" cy="25" r="12" fill="#cbd5e1"/><circle cx="24" cy="22" r="2.5" fill="#111"/><path d="M31 25 L38 27 L31 29 Z" fill="#f59e0b"/>',
  wood: '<rect x="16" y="18" width="24" height="6" rx="3" fill="#e9b27a"/><rect x="16" y="27" width="24" height="6" rx="3" fill="#c98a4a"/>',
  grain: '<path d="M28 12 L28 38 M28 18 L22 14 M28 18 L34 14 M28 25 L22 21 M28 25 L34 21 M28 32 L22 28 M28 32 L34 28" stroke="#fde68a" stroke-width="3.2" stroke-linecap="round"/>',
  stone: '<path d="M15 33 L19 20 L29 15 L39 20 L42 32 L33 38 L20 38 Z" fill="#cbd5e1"/><path d="M19 20 L29 26 L39 20 M29 26 L33 38" stroke="#94a3b8" stroke-width="2" fill="none"/>',
  diamonds: '<path d="M18 20 L23 13 L33 13 L38 20 L28 38 Z" fill="#67e8f9"/><path d="M18 20 L38 20 M23 13 L28 20 L33 13 M28 20 L28 38" stroke="#0e7490" stroke-width="1.6" fill="none"/>',
  defence: '<path d="M28 12 L38 16 L38 25 Q38 33 28 37 Q18 33 18 25 L18 16 Z" fill="#fff"/>',
  unset: '<circle cx="28" cy="25" r="6" fill="#fff"/>',
};
function nestSvg(color, mine, main) {
  return `<svg width="62" height="54" viewBox="0 0 64 56" aria-hidden="true"><ellipse cx="32" cy="50" rx="26" ry="5" fill="rgba(0,0,0,.22)"/><path d="M6 28 Q32 56 58 28 Z" fill="#8b5a2b"/><path d="M6 28 Q32 40 58 28" stroke="#5e3a17" stroke-width="3" fill="none"/><path d="M10 32 L54 36 M12 38 L50 30" stroke="#b07a42" stroke-width="2"/><circle cx="24" cy="24" r="7" fill="#f1f5f9"/><circle cx="38" cy="22" r="7" fill="#f1f5f9"/><path d="M30 2 L30 22" stroke="#334155" stroke-width="2"/><path d="M30 2 L46 7 L30 12 Z" fill="${color}"/>${main ? '<circle cx="50" cy="44" r="6" fill="#facc15" stroke="#fff" stroke-width="2"/>' : ''}${mine ? '' : ''}</svg>`;
}

function outpostView(id) {
  const place = S.places[id];
  const rec = S.outposts[id];
  if (!place && !rec) return null;
  const base = { id, name: place?.name ?? rec.name, lat: place?.lat ?? rec.lat, lng: place?.lng ?? rec.lng, res: place?.res ?? rec.res };
  if (!rec) return { ...base, owner: null, team: null, kind: null, birds: {}, pigeons: defaultPigeons(id) };
  return { ...base, ...rec, birds: rec.birds || {} };
}
function allOutpostIds() {
  return new Set([...Object.keys(S.places), ...Object.keys(S.outposts)]);
}
function stationedTotal(o) { return Object.values(o.birds || {}).reduce((a, b) => a + b, 0); }

function renderMarkers() {
  const seen = new Set();
  for (const id of allOutpostIds()) {
    const o = outpostView(id);
    if (!o) continue;
    const color = o.team ? TEAMS[o.team]?.color || PIGEON_COLOR : PIGEON_COLOR;
    const inner = !o.owner ? ICON_INNER.pigeon : o.kind === 'mine' ? ICON_INNER[o.res] : o.kind === 'defence' ? ICON_INNER.defence : ICON_INNER.unset;
    const count = o.owner ? stationedTotal(o) : o.pigeons;
    const sig = color + inner + count;
    seen.add('o' + id);
    let m = markers.get('o' + id);
    if (!m) {
      m = L.marker([o.lat, o.lng]).addTo(layers.places);
      m.on('click', () => openOutpost(id));
      markers.set('o' + id, m);
    }
    if (m._sig !== sig) {
      m.setIcon(L.divIcon({ className: 'pin', iconSize: [46, 62], iconAnchor: [23, 60], html: `${pinSvg(color, inner)}<span class="count" style="background:${color}">${count}</span>` }));
      m._sig = sig;
    }
  }
  for (const p of Object.values(S.players)) {
    for (const n of p.nests || []) {
      const key = 'n' + p.id + n.id;
      seen.add(key);
      const color = TEAMS[p.team]?.color || '#333';
      const sig = color + n.main + (p.id === S.meId) + p.name;
      let m = markers.get(key);
      if (!m) {
        m = L.marker([n.lat, n.lng]).addTo(layers.nests);
        m.on('click', () => (p.id === S.meId ? openNest() : openEnemyNest(p.id, n.id)));
        markers.set(key, m);
      }
      m.setLatLng([n.lat, n.lng]);
      if (m._sig !== sig) {
        m.setIcon(L.divIcon({ className: 'pin', iconSize: [62, 54], iconAnchor: [31, 50], html: `${nestSvg(color, p.id === S.meId, n.main)}<span class="tag" style="background:${color}">${p.id === S.meId ? 'My nest' : esc(p.name)}</span>` }));
        m._sig = sig;
      }
    }
  }
  for (const [k, m] of markers) if (!seen.has(k)) { m.remove(); markers.delete(k); }
}

function renderFlights() {
  layers.flights.clearLayers();
  const p = me();
  if (!p) return;
  for (const f of p.flights || []) {
    const t = Math.min(1, Math.max(0, (now() - f.depart) / (f.arrive - f.depart)));
    const lat = f.from.lat + (f.toPos.lat - f.from.lat) * t, lng = f.from.lng + (f.toPos.lng - f.from.lng) * t;
    L.polyline([[f.from.lat, f.from.lng], [f.toPos.lat, f.toPos.lng]], { color: TEAMS[p.team].color, weight: 3, dashArray: '2 8', lineCap: 'round', interactive: false }).addTo(layers.flights);
    L.marker([lat, lng], { interactive: false, icon: L.divIcon({ className: 'pin', iconSize: [30, 30], iconAnchor: [15, 15], html: `${birdSvg(TEAMS[p.team].color, 30)}<span class="count" style="background:${TEAMS[p.team].color}">${f.count}</span>` }) }).addTo(layers.flights);
  }
}

function setPos(pos) {
  S.pos = pos;
  const ll = [pos.lat, pos.lng];
  const color = me() ? TEAMS[me().team].color : '#2563eb';
  if (!meMarker) {
    meMarker = L.marker(ll, { interactive: false, zIndexOffset: 1000, icon: L.divIcon({ className: 'pin me', iconSize: [52, 52], iconAnchor: [26, 48], html: birdSvg(color, 52) }) }).addTo(map);
    rangeCircle = L.circle(ll, { radius: RANGE.outpostAttack, color, weight: 2, opacity: 0.5, fillOpacity: 0.08, interactive: false }).addTo(map);
    map.setView(ll, 17);
  } else {
    meMarker.setLatLng(ll); rangeCircle.setLatLng(ll);
    if (followMe) map.panTo(ll, { animate: true });
  }
  if (!S.placesCentre || distance(S.placesCentre, pos) > 1000) loadPlaces(pos);
  $('#gps').textContent = S.settings.testWalk ? 'Test walk: tap the map to move' : `GPS ±${Math.round(pos.acc || 0)} m`;
  if (S.sheet) refreshSheet();
}

async function loadPlaces(pos) {
  S.placesCentre = { lat: pos.lat, lng: pos.lng };
  toast('Finding outposts nearby…');
  const { places, error } = await placesAround(pos.lat, pos.lng);
  for (const pl of places) S.places[pl.id] = pl;
  renderMarkers();
  toast(error ? `Couldn't reach map data (${error}). Showing wild spots only.` : `${places.length} outposts nearby`);
}

// ---------- GPS ----------
let watchId = null;
function startGps() {
  if (S.settings.testWalk) {
    if (watchId != null) navigator.geolocation.clearWatch(watchId), (watchId = null);
    if (!S.pos) {
      const n = me()?.nests?.[0];
      if (n) return setPos({ lat: n.lat, lng: n.lng, acc: 5 });
      // start where you really are if the phone allows it, otherwise central London
      const fallback = () => !S.pos && setPos({ lat: 51.5074, lng: -0.1278, acc: 5 });
      if ('geolocation' in navigator) navigator.geolocation.getCurrentPosition((p) => !S.pos && setPos({ lat: p.coords.latitude, lng: p.coords.longitude, acc: 5 }), fallback, { timeout: 8000 });
      else fallback();
    }
    return;
  }
  if (!('geolocation' in navigator)) { toast('This browser has no location. Turn on test walk in settings.'); return; }
  if (watchId != null) return;
  watchId = navigator.geolocation.watchPosition(
    (p) => setPos({ lat: p.coords.latitude, lng: p.coords.longitude, acc: p.coords.accuracy }),
    (e) => toast(e.code === 1 ? 'Location is blocked. Allow it in your browser settings, or use test walk.' : 'Still looking for your location…'),
    { enableHighAccuracy: true, maximumAge: 5000, timeout: 20000 },
  );
}

// ---------- saving ----------
let saveTimer = null;
function savePlayer(now_ = false) {
  const p = me(); if (!p) return;
  clearTimeout(saveTimer);
  const go = () => S.store.savePlayer(p).catch((e) => toast('Save failed: ' + e.message));
  if (now_) go(); else saveTimer = setTimeout(go, 4000);
}
function log(text) {
  const p = me(); if (!p) return;
  p.log = [{ at: now(), text }, ...(p.log || [])].slice(0, 40);
  toast(text);
}

// ---------- birds ----------
function birdsTotal(p) {
  let n = p.birdsHome + (p.flights || []).reduce((a, f) => a + f.count, 0);
  for (const id of Object.keys(S.outposts)) n += S.outposts[id].birds?.[p.id] || 0;
  return n;
}
function sendFlight(purpose, target, toPos, count, fromNest) {
  const p = me();
  const from = fromNest || nearestNest(p, toPos).nest;
  const mins = travelMinutes(distance(from, toPos));
  p.birdsHome -= count;
  p.flights = [...(p.flights || []), { id: uid(), purpose, target, from: { lat: from.lat, lng: from.lng }, toPos, count, depart: now(), arrive: now() + (mins * 60e3) / speed() }];
  savePlayer(true);
  renderFlights(); renderHud();
}
function returnHome(count, fromPos) {
  if (count <= 0) return;
  const p = me();
  const home = nearestNest(p, fromPos).nest;
  const mins = travelMinutes(distance(fromPos, home));
  p.flights = [...(p.flights || []), { id: uid(), purpose: 'return', target: { type: 'nest', id: home.id }, from: fromPos, toPos: { lat: home.lat, lng: home.lng }, count, depart: now(), arrive: now() + (mins * 60e3) / speed() }];
}

async function landFlight(f) {
  const p = me();
  p.flights = p.flights.filter((x) => x.id !== f.id);
  if (f.purpose === 'return') { p.birdsHome += f.count; log(`${f.count} bird${f.count > 1 ? 's' : ''} got home.`); return; }
  if (f.purpose === 'raid') return landRaid(f);
  const id = f.target.id;
  const place = outpostView(id) || { id, name: f.target.name, lat: f.toPos.lat, lng: f.toPos.lng, res: f.target.res };
  let outcome = null;
  await S.store.txOutpost(id, (cur) => {
    const o = cur || { id, name: place.name, lat: place.lat, lng: place.lng, res: place.res, owner: null, team: null, kind: null, birds: {}, pigeons: defaultPigeons(id) };
    o.birds = o.birds || {};
    // Friendly: station the birds.
    if (o.owner && o.team === p.team) {
      o.birds[p.id] = (o.birds[p.id] || 0) + f.count;
      o.lastTopUp = now();
      outcome = { type: 'stationed' };
      return o;
    }
    if (f.purpose === 'station') { outcome = { type: 'lost-it' }; return undefined; }
    // Attack.
    const defenders = o.owner ? Object.entries(o.birds) : [['pigeons', o.pigeons || 0]];
    const defCount = defenders.reduce((a, [, n]) => a + n, 0);
    const postBonus = o.kind === 'defence' ? 1.5 : 1;
    const defence = defenders.reduce((a, [pid, n]) => a + n * (pid === 'pigeons' ? 1 : birdStrength(S.players[pid]) * postBonus), 0);
    const attack = f.count * birdStrength(p);
    const r = fight(attack, defence);
    if (r.attackerWins) {
      const survivors = f.count - lose(f.count, r.winnerLossShare);
      const goneHome = defenders.filter(([pid]) => pid !== 'pigeons').map(([pid, n]) => [pid, n - lose(n, r.loserLossShare)]);
      outcome = { type: 'won', r, survivors, defCount, goneHome, wasOwner: o.owner, gold: Math.round((6 + 4 * defCount) * r.lootShare) };
      return { ...o, owner: p.id, team: p.team, kind: null, birds: { [p.id]: Math.max(1, survivors) }, pigeons: 0, lastTopUp: now(), lastPigeonCheck: now() };
    }
    const lost = lose(f.count, r.loserLossShare);
    outcome = { type: 'lost', r, home: f.count - lost, lost };
    if (o.owner) for (const [pid, n] of defenders) o.birds[pid] = Math.max(0, n - lose(n, r.winnerLossShare));
    else o.pigeons = Math.max(1, o.pigeons - lose(o.pigeons, r.winnerLossShare));
    return o;
  });
  if (!outcome) return;
  if (outcome.type === 'stationed') log(`${f.count} birds stationed at ${place.name}.`);
  else if (outcome.type === 'lost-it') { returnHome(f.count, f.toPos); log(`${place.name} changed hands before your birds arrived. They're flying home.`); }
  else if (outcome.type === 'won') {
    p.res.gold += outcome.gold;
    log(`You took ${place.name}! ${outcome.survivors} bird${outcome.survivors === 1 ? '' : 's'} hold it. +${outcome.gold} gold. Choose mine or defence post.`);
    for (const [pid, n] of outcome.goneHome) {
      if (n > 0 && pid !== p.id) {
        S.store.txPlayer(pid, (t) => (t ? { ...t, birdsHome: (t.birdsHome || 0) + n, log: [{ at: now(), text: `${p.name} took ${place.name}. ${n} of your birds there flew home.` }, ...(t.log || [])].slice(0, 40) } : undefined));
      }
    }
    openOutpost(id);
  } else {
    returnHome(outcome.home, f.toPos);
    log(`Attack on ${place.name} failed. Lost ${outcome.lost}; ${outcome.home} flying home.`);
  }
}

function defencePostBonus(owner, nest) {
  let bonus = 0;
  for (const o of Object.values(S.outposts)) {
    if (o.owner === owner.id && o.kind === 'defence' && distance(o, nest) <= RANGE.defenceCover) bonus += 3;
  }
  return bonus;
}

function lootText(loot) {
  return RESOURCES.filter((k) => loot[k] > 0).map((k) => `${loot[k]} ${k}`).join(', ') || 'nothing';
}

async function landRaid(f) {
  const p = me();
  const { owner, id: nestId } = f.target;
  let outcome = null;
  await S.store.txPlayer(owner, (t) => {
    if (!t) { outcome = { type: 'gone' }; return undefined; }
    const nest = (t.nests || []).find((n) => n.id === nestId);
    if (!nest) { outcome = { type: 'gone' }; return undefined; }
    const home = t.birdsHome || 0;
    const defence = home * birdStrength(t) + defencePostBonus(t, nest);
    const r = fight(f.count * birdStrength(p), defence);
    if (r.attackerWins) {
      const keep = protectedShare(t);
      const loot = {};
      for (const k of RESOURCES) {
        const have = t.res?.[k] || 0;
        loot[k] = Math.floor(have * (1 - keep) * r.lootShare);
        t.res[k] = have - loot[k];
      }
      t.birdsHome = home - lose(home, r.loserLossShare);
      const destroyed = !nest.main && r.clarity >= 1;
      if (destroyed) t.nests = t.nests.filter((n) => n.id !== nestId);
      t.log = [{ at: now(), text: `${p.name} raided your nest and took ${lootText(loot)}.${destroyed ? ' The nest was destroyed.' : ''}` }, ...(t.log || [])].slice(0, 40);
      outcome = { type: 'won', loot, survivors: f.count - lose(f.count, r.winnerLossShare), destroyed, name: t.name };
    } else {
      t.birdsHome = home - lose(home, r.winnerLossShare);
      const lost = lose(f.count, r.loserLossShare);
      t.log = [{ at: now(), text: `You fought off a raid by ${p.name}.` }, ...(t.log || [])].slice(0, 40);
      outcome = { type: 'lost', home: f.count - lost, lost, name: t.name };
    }
    return t;
  });
  if (!outcome || outcome.type === 'gone') { returnHome(f.count, f.toPos); log('That nest was gone when your birds arrived. They are flying home.'); return; }
  if (outcome.type === 'won') {
    for (const k of RESOURCES) p.res[k] = (p.res[k] || 0) + outcome.loot[k];
    returnHome(outcome.survivors, f.toPos);
    log(`Raid on ${outcome.name} won: ${lootText(outcome.loot)}.${outcome.destroyed ? ' Their nest is destroyed.' : ''}`);
  } else {
    returnHome(outcome.home, f.toPos);
    log(`Raid on ${outcome.name} failed. Lost ${outcome.lost}.`);
  }
}

// ---------- the clock ----------
let lastTick = now();
async function tick() {
  const p = me();
  if (!p) return;
  const t = now(), dt = t - lastTick; lastTick = t;
  for (const k of RESOURCES) if (p.res[k] == null) p.res[k] = k === 'stone' ? START.stone : 0; // players from before stone and diamonds
  // mines: everyone stationed gets their own full share
  for (const o of Object.values(S.outposts)) {
    if (o.kind === 'mine' && o.birds?.[p.id] > 0) {
      const rate = mineRatePerHour(nearestNest(p, o).metres, o.res);
      p.res[o.res] = (p.res[o.res] || 0) + (rate * dt * speed()) / HOUR;
    }
  }
  // free trickle of birds for players who are nearly wiped out
  if (birdsTotal(p) < TRICKLE.floor) {
    if (!p.trickleAt) p.trickleAt = t;
    if (t - p.trickleAt >= (TRICKLE.everyHours * HOUR) / speed()) { p.birdsHome++; p.trickleAt = t; log('A new bird joined your nest.'); }
  } else p.trickleAt = t;
  // flights landing
  if (!S.busy) {
    const due = (p.flights || []).filter((f) => f.arrive <= t);
    if (due.length) {
      S.busy = true;
      try { for (const f of due) await landFlight(f); } finally { S.busy = false; }
      savePlayer(true);
    }
  }
  // pigeons push back on outposts you own
  for (const o of Object.values(S.outposts)) if (o.owner === p.id) pigeonCheck(o, t);
  renderHud(); renderFlights();
  if (S.sheet) refreshSheet(true);
  savePlayer();
}

const pigeonPending = new Set();
async function pigeonCheck(o, t) {
  const every = (PIGEON.checkEveryHours * HOUR) / speed();
  if (t - (o.lastPigeonCheck || 0) < every || pigeonPending.has(o.id)) return;
  pigeonPending.add(o.id);
  const p = me();
  let outcome = null;
  try {
    await S.store.txOutpost(o.id, (cur) => {
      outcome = null;
      if (!cur || cur.owner !== p.id) return undefined;
      cur.lastPigeonCheck = t;
      if (t - (cur.lastTopUp || 0) < (PIGEON.graceHours * HOUR) / speed()) return cur;
      const rnd = seeded(hash(o.id + t));
      const pigeons = PIGEON.attackMin + Math.floor(rnd() * (PIGEON.attackMax - PIGEON.attackMin + 1));
      const bonus = cur.kind === 'defence' ? 1.5 : 1;
      const defence = Object.entries(cur.birds || {}).reduce((a, [pid, n]) => a + n * birdStrength(S.players[pid]) * bonus, 0);
      const r = fight(pigeons, defence);
      if (r.attackerWins) {
        const back = cur.birds?.[p.id] ? cur.birds[p.id] - lose(cur.birds[p.id], r.loserLossShare) : 0;
        outcome = { type: 'lost', back, pigeons };
        return { ...cur, owner: null, team: null, kind: null, birds: {}, pigeons: Math.max(1, pigeons - lose(pigeons, r.winnerLossShare)) };
      }
      for (const pid of Object.keys(cur.birds || {})) cur.birds[pid] = Math.max(1, cur.birds[pid] - lose(cur.birds[pid], r.loserLossShare * 0.5));
      outcome = { type: 'held', pigeons };
      return cur;
    });
  } finally { pigeonPending.delete(o.id); }
  if (outcome?.type === 'lost') { returnHome(outcome.back, { lat: o.lat, lng: o.lng }); log(`Pigeons took back ${o.name}! ${outcome.back} of your birds are flying home.`); savePlayer(true); }
  if (outcome?.type === 'held') log(`Your birds at ${o.name} fought off ${outcome.pigeons} pigeons. Top it up to keep it safe.`);
}

// ---------- HUD ----------
const RES_ICON = {
  wood: '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><rect x="2" y="5" width="20" height="6" rx="3" fill="#c98a4a"/><circle cx="19" cy="8" r="2.2" fill="#f0c99a"/><rect x="2" y="13" width="20" height="6" rx="3" fill="#a0612b"/><circle cx="19" cy="16" r="2.2" fill="#e9b27a"/></svg>',
  grain: '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3 L12 22 M12 7 L8 4.5 M12 7 L16 4.5 M12 11.5 L8 9 M12 11.5 L16 9 M12 16 L8 13.5 M12 16 L16 13.5" stroke="#c9961a" stroke-width="2.4" stroke-linecap="round" fill="none"/></svg>',
  stone: '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 17 L5 9 L11 5 L18 7 L21 15 L16 20 L7 20 Z" fill="#a8b3c2"/><path d="M5 9 L11 12 L18 7 M11 12 L12 20 M11 12 L21 15" stroke="#64748b" stroke-width="1.4" fill="none"/></svg>',
  diamonds: '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9 L7 3 L17 3 L21 9 L12 22 Z" fill="#67e8f9"/><path d="M3 9 L21 9 M7 3 L10 9 L12 3 L14 9 L17 3 M10 9 L12 22 L14 9" stroke="#0e7490" stroke-width="1.3" fill="none" stroke-linejoin="round"/></svg>',
  gold: '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9.5" fill="#f5c400" stroke="#b98f00" stroke-width="2"/><circle cx="12" cy="12" r="5.5" fill="none" stroke="#b98f00" stroke-width="1.6"/><path d="M8 7 L10 9" stroke="#fff6c2" stroke-width="1.6" stroke-linecap="round"/></svg>',
};
function renderHud() {
  const p = me();
  if (!p) return;
  const fmt = (n) => Math.floor(n).toLocaleString();
  $('#who').innerHTML = `<span class="lvl" style="background:${TEAMS[p.team].color}">${p.nestLevel}</span><span><b>${esc(p.name)}</b><small style="color:${TEAMS[p.team].color}">${TEAMS[p.team].name} team</small></span>`;
  $('#res').innerHTML = RESOURCES.map((k) => `<span aria-label="${RES_NAME[k]} ${fmt(p.res[k] || 0)}">${RES_ICON[k]}${fmt(p.res[k] || 0)}</span>`).join('');
  $('#birdsBtn').innerHTML = `<b>${p.birdsHome}</b><small>home of ${birdsTotal(p)}</small>`;
  $('#birdsBtn').style.background = TEAMS[p.team].color;
  $('#mode').textContent = (S.store.shared ? 'Shared world' : 'Solo') + (S.settings.fast ? ' · fast time' : '');
}

let toastTimer;
function toast(text) {
  const el = $('#toast');
  el.textContent = text; el.hidden = false;
  clearTimeout(toastTimer); toastTimer = setTimeout(() => (el.hidden = true), 4500);
}

// ---------- sheets ----------
function openSheet(kind, data = {}) { S.sheet = { kind, ...data, count: data.count ?? null }; refreshSheet(); $('#sheet').hidden = false; }
function closeSheet() { S.sheet = null; $('#sheet').hidden = true; }
$('#sheet').addEventListener('click', (e) => { if (e.target.id === 'sheet') closeSheet(); });

function refreshSheet(fromTick = false) {
  const s = S.sheet; if (!s) return;
  if (fromTick && s.kind !== 'birds' && s.kind !== 'outpost') return; // avoid redrawing forms every second
  const html = { outpost: outpostSheet, nest: nestSheet, enemyNest: enemyNestSheet, birds: birdsSheet, settings: settingsSheet }[s.kind]();
  const body = $('#sheetBody');
  if (body._html === html) return;
  body._html = html; body.innerHTML = html;
}
const photos = {}; // id -> undefined (not asked), 'loading', null (none) or a photo
function loadPhoto(id) {
  if (photos[id] !== undefined && photos[id] !== 'failed') return;
  const place = S.places[id] || outpostView(id);
  if (!place || id.startsWith('grid-')) { photos[id] = null; return; }
  photos[id] = 'loading';
  photoFor(place).then((ph) => { photos[id] = ph; }, () => { photos[id] = 'failed'; }).finally(() => {
    if (S.sheet?.kind === 'outpost' && S.sheet.id === id) refreshSheet();
  });
}
const openOutpost = (id) => { loadPhoto(id); openSheet('outpost', { id }); };

function photoBlock(o) {
  const ph = photos[o.id];
  if (ph === 'loading') return '<div class="photo loading" aria-hidden="true"></div>';
  if (ph && typeof ph === 'object') {
    const credit = `${ph.nearby ? 'Photo taken nearby' : 'Photo'}: ${esc(ph.author)}, ${esc(ph.licence)}`;
    return `<figure class="photo"><img src="${esc(ph.url)}" alt="Photo of ${esc(o.name)}" loading="lazy" referrerpolicy="no-referrer"><figcaption>${ph.link ? `<a href="${esc(ph.link)}" target="_blank" rel="noopener">${credit}</a>` : credit}</figcaption></figure>`;
  }
  const color = o.team ? TEAMS[o.team]?.color || PIGEON_COLOR : PIGEON_COLOR;
  const art = o.res === 'stone'
    ? '<path d="M100 150 L112 90 L160 62 L210 85 L225 148 Z" fill="#cbd5e1"/><path d="M112 90 L160 112 L210 85 M160 112 L165 150" stroke="#94a3b8" stroke-width="5" fill="none"/>'
    : o.res === 'diamonds'
    ? '<path d="M120 80 L140 50 L180 50 L200 80 L160 145 Z" fill="#67e8f9"/><path d="M120 80 L200 80 M140 50 L152 80 L160 50 L168 80 L180 50 M152 80 L160 145 L168 80" stroke="#0e7490" stroke-width="3" fill="none"/>'
    : o.res === 'wood'
    ? '<path d="M160 150 L160 105" stroke="#7a4a22" stroke-width="14" stroke-linecap="round"/><circle cx="140" cy="80" r="32" fill="#4caf50"/><circle cx="182" cy="78" r="34" fill="#43a047"/><circle cx="160" cy="55" r="30" fill="#66bb6a"/>'
    : '<g stroke="#e3b23c" stroke-width="6" stroke-linecap="round" fill="none"><path d="M160 150 L160 50"/><path d="M160 70 L142 58 M160 70 L178 58 M160 92 L142 80 M160 92 L178 80 M160 114 L142 102 M160 114 L178 102"/></g>';
  const why = ph === 'failed' ? '<span class="why">The photo library didn\'t answer. Close and reopen to try again.</span>' : '';
  return `<div class="photo drawn" style="--c:${color}"><svg viewBox="0 0 320 160" aria-hidden="true"><ellipse cx="160" cy="160" rx="200" ry="40" fill="#8fd88a"/>${art}</svg>${why}</div>`;
}
const openNest = () => openSheet('nest');
const openEnemyNest = (owner, nestId) => openSheet('enemyNest', { owner, nestId });

function mins(m) { return m < 1 ? '<1 min' : m < 90 ? `${Math.round(m)} min` : `${(m / 60).toFixed(1)} h`; }
function countPicker(max) {
  const s = S.sheet;
  if (s.count == null || s.count > max) s.count = Math.min(max, 4);
  if (s.count < 1) s.count = Math.min(1, max);
  return `<div class="picker"><button data-act="less" aria-label="Fewer birds">−</button><b>${s.count}</b><button data-act="more" aria-label="More birds">+</button><small>of ${max} at home</small></div>`;
}

function outpostSheet() {
  const p = me(); const o = outpostView(S.sheet.id);
  if (!o) return '<p>That outpost is gone.</p>';
  const ownerP = o.owner && S.players[o.owner];
  const color = o.team ? TEAMS[o.team].color : PIGEON_COLOR;
  const here = S.pos ? distance(S.pos, o) : Infinity;
  const fromNest = nearestNest(p, o);
  const flight = travelMinutes(fromNest.metres) / speed();
  const friendly = o.owner && o.team === p.team;
  const mineHere = o.birds?.[p.id] || 0;
  const held = o.owner ? `${esc(ownerP?.name || 'A player')} · ${TEAMS[o.team].name} team` : 'Held by pigeons';
  const kindText = o.kind === 'mine' ? `${RES_NAME[o.res] || 'Grain'} mine` : o.kind === 'defence' ? 'Defence post' : o.owner ? 'Not chosen yet' : `Can become a ${o.res} mine or defence post`;
  const stationed = o.owner ? Object.entries(o.birds).filter(([, n]) => n > 0).map(([pid, n]) => `${esc(S.players[pid]?.name || 'someone')} ${n}`).join(', ') : `${o.pigeons} pigeons`;
  let actions = '';
  if (o.owner === p.id && !o.kind) {
    actions += `<p class="note">Choose what it becomes. This is locked until another team captures it.</p><div class="row"><button class="big" data-act="kind-mine">${RES_NAME[o.res] || 'Grain'} mine<small>${rateText(mineRatePerHour(fromNest.metres, o.res))}/hour for you here</small></button><button class="big" data-act="kind-defence">Defence post<small>Stronger defenders, protects nests within a mile</small></button></div>`;
  }
  if (o.kind === 'mine' && mineHere > 0) actions += `<p class="note">You earn about ${rateText(mineRatePerHour(fromNest.metres, o.res))} ${o.res} an hour here.</p>`;
  if (p.birdsHome > 0) {
    if (friendly) {
      actions += `<h3>Station birds</h3>${countPicker(p.birdsHome)}<button class="go" data-act="station">Send ${S.sheet.count} to station · ${mins(flight)}</button>`;
    } else {
      const inRange = here <= RANGE.outpostAttack;
      actions += `<h3>Attack</h3>${countPicker(p.birdsHome)}`;
      actions += inRange
        ? `<button class="go danger" data-act="attack">Attack with ${S.sheet.count} · ${mins(flight)} flight</button>`
        : `<button class="go" disabled>Walk closer to attack (${Math.round(here)} m away)</button>`;
    }
  } else actions += '<p class="note">No birds at home right now.</p>';
  if (mineHere > 0) {
    const s = S.sheet;
    if (s.recall == null || s.recall > mineHere) s.recall = mineHere;
    const all = s.recall === mineHere;
    const leaveNote = all && o.owner === p.id && stationedTotal(o) === mineHere ? 'Calling them all home gives this outpost back to the pigeons.' : `${mineHere - s.recall} of yours will stay here.`;
    actions += `<h3>Call birds home</h3><div class="picker"><button data-act="rless" aria-label="Fewer birds">−</button><b>${s.recall}</b><button data-act="rmore" aria-label="More birds">+</button><small>of ${mineHere} here</small></div>
    <p class="note">${leaveNote}</p><button class="ghost" data-act="recall">Call ${s.recall} bird${s.recall === 1 ? '' : 's'} home</button>`;
  }
  return `${photoBlock(o)}<div class="head" style="--c:${color}"><h2>${esc(o.name)}</h2><p>${held}</p></div>
  <div class="stats"><div><b>${o.owner ? stationedTotal(o) : o.pigeons}</b><small>${o.owner ? 'birds here' : 'pigeons here'}</small></div><div><b>${here === Infinity ? '?' : here < 1000 ? Math.round(here) + ' m' : (here / MILE).toFixed(1) + ' mi'}</b><small>from you</small></div><div><b>${mins(flight)}</b><small>flight from nest</small></div></div>
  <p class="note">${kindText}. ${o.owner ? 'Stationed: ' + stationed + '.' : ''}</p>${actions}`;
}

function nestSheet() {
  const p = me();
  const cost = nestUpgradeCost(p.nestLevel);
  const rows = Object.entries(BUILDINGS).map(([k, b]) => {
    const lvl = p.buildings[k]; const c = upgradeCost(lvl);
    const capped = lvl >= p.nestLevel;
    return `<div class="bld"><span class="lv">${lvl}</span><span class="txt"><b>${b.name}</b><small>${b.does}${k === 'storehouse' ? ` Now ${Math.round(protectedShare(p) * 100)}%.` : ''}</small></span><button data-act="up-${k}" ${capped || !canAfford(p.res, c) ? 'disabled' : ''}>${capped ? 'Nest lvl' : 'Upgrade'}<small>${capped ? 'needed' : costText(c)}</small></button></div>`;
  }).join('');
  const first = p.nests.find((n) => n.main) || p.nests[0];
  const d = S.pos ? distance(S.pos, p.nests[0]) : 0;
  const canBuild = S.pos && d >= RANGE.extraNestMin && p.nests.every((n) => distance(n, S.pos) >= 200);
  return `<div class="head" style="--c:${TEAMS[p.team].color}"><h2>Your nests</h2><p>Level ${p.nestLevel} · bird cap ${birdCap(p)} · main nest can be raided, never captured</p></div>
  <button class="go" data-act="up-nest" ${canAfford(p.res, cost) ? '' : 'disabled'}>Upgrade nest to level ${p.nestLevel + 1} · ${costText(cost)}</button>
  <h3>Buildings</h3>${rows}
  <h3>Extra nests</h3><p class="note">You have ${p.nests.length}. New ones must be at least 3 miles from your first nest (you're ${(d / MILE).toFixed(1)} mi away). Cost: ${costText(COST.extraNest)}.</p>
  <button class="go" data-act="build-nest" ${canBuild && canAfford(p.res, COST.extraNest) ? '' : 'disabled'}>Build a nest here</button>
  ${p.nests.length > 1 ? `<h3>Main nest</h3><div class="row">${p.nests.map((n, i) => `<button class="ghost" data-act="main-${n.id}" ${n.main ? 'disabled' : ''}>Nest ${i + 1}${n.main ? ' (main)' : ''}</button>`).join('')}</div>` : ''}
  <p class="note">Main nest: ${first.lat.toFixed(4)}, ${first.lng.toFixed(4)}</p>`;
}

function enemyNestSheet() {
  const p = me(); const t = S.players[S.sheet.owner];
  const n = t?.nests?.find((x) => x.id === S.sheet.nestId);
  if (!t || !n) return '<p>That nest is gone.</p>';
  const friendly = t.team === p.team;
  const here = S.pos ? distance(S.pos, n) : Infinity;
  const flight = travelMinutes(nearestNest(p, n).metres) / speed();
  let actions = '';
  if (friendly) actions = '<p class="note">A teammate\'s nest.</p>';
  else if (p.birdsHome < 1) actions = '<p class="note">No birds at home to send.</p>';
  else actions = `<h3>Raid</h3>${countPicker(p.birdsHome)}` + (here <= RANGE.nestRaid
    ? `<button class="go danger" data-act="raid">Raid with ${S.sheet.count} · ${mins(flight)} flight</button>`
    : `<button class="go" disabled>Get within a quarter mile to raid (${(here / MILE).toFixed(2)} mi away)</button>`);
  return `<div class="head" style="--c:${TEAMS[t.team].color}"><h2>${esc(t.name)}'s ${n.main ? 'main ' : ''}nest</h2><p>${TEAMS[t.team].name} team · level ${t.nestLevel}</p></div>
  <p class="note">${n.main ? 'A main nest can be raided but never captured.' : 'An extra nest. A crushing raid destroys it.'} Their Storehouse keeps some of their resources safe.</p>${actions}`;
}

function birdsSheet() {
  const p = me();
  const cap = birdCap(p), total = birdsTotal(p);
  const flights = (p.flights || []).map((f) => {
    const left = Math.max(0, f.arrive - now());
    const what = f.purpose === 'return' ? 'Flying home' : f.purpose === 'raid' ? 'Raiding a nest' : f.purpose === 'attack' ? `Attacking ${esc(outpostView(f.target.id)?.name || 'an outpost')}` : `Going to ${esc(outpostView(f.target.id)?.name || 'an outpost')}`;
    return `<li>${f.count} · ${what} · <b>${Math.floor(left / 60000)}:${String(Math.floor((left % 60000) / 1000)).padStart(2, '0')}</b></li>`;
  }).join('') || '<li>None</li>';
  const posts = Object.values(S.outposts).filter((o) => o.birds?.[p.id] > 0).map((o) => `<li><button class="link" data-act="goto-${esc(o.id)}">${esc(o.name)}</button> · ${o.birds[p.id]} · ${o.kind || 'unchosen'}</li>`).join('') || '<li>None</li>';
  return `<div class="head" style="--c:${TEAMS[p.team].color}"><h2>Your birds</h2><p>${p.birdsHome} at home · ${total} in all · cap ${cap}</p></div>
  <button class="go" data-act="raise" ${total < cap && canAfford(p.res, COST.bird) ? '' : 'disabled'}>Raise a bird · ${costText(COST.bird)}</button>
  <h3>In the air</h3><ul>${flights}</ul><h3>Stationed</h3><ul>${posts}</ul>
  <h3>News</h3><ul class="log">${(p.log || []).slice(0, 12).map((l) => `<li>${esc(l.text)}</li>`).join('') || '<li>Nothing yet</li>'}</ul>`;
}

function settingsSheet() {
  const s = S.settings;
  return `<div class="head"><h2>Settings</h2><p>${S.store.shared ? 'Shared world: everyone playing sees the same map.' : 'Solo: progress is kept on this phone only.'}</p></div>
  <label class="toggle"><input type="checkbox" id="setWalk" ${s.testWalk ? 'checked' : ''}><span><b>Test walk</b><small>Ignore GPS. Tap the map to move your bird.</small></span></label>
  <label class="toggle"><input type="checkbox" id="setFast" ${s.fast ? 'checked' : ''}><span><b>Fast time</b><small>Everything runs 60 times faster, for testing.</small></span></label>
  <button class="ghost" data-act="recentre">Centre map on me</button>
  <button class="ghost danger" data-act="reset">Start over</button>`;
}

// sheet buttons
$('#sheetBody').addEventListener('change', (e) => {
  if (e.target.id === 'setWalk') { S.settings.testWalk = e.target.checked; saveSettings(); startGps(); renderHud(); }
  if (e.target.id === 'setFast') { S.settings.fast = e.target.checked; saveSettings(); renderHud(); }
});
$('#sheetBody').addEventListener('click', async (e) => {
  const btn = e.target.closest('button[data-act]'); if (!btn || btn.disabled) return;
  const act = btn.dataset.act, p = me(), s = S.sheet;
  if (act === 'less') { s.count = Math.max(1, s.count - 1); return refreshSheet(); }
  if (act === 'more') { s.count = Math.min(p.birdsHome, s.count + 1); return refreshSheet(); }
  if (act === 'attack' || act === 'station') {
    const o = outpostView(s.id);
    sendFlight(act, { type: 'outpost', id: o.id, name: o.name, res: o.res }, { lat: o.lat, lng: o.lng }, s.count);
    log(`${s.count} birds on their way to ${o.name}.`); closeSheet(); return;
  }
  if (act === 'raid') {
    const t = S.players[s.owner]; const n = t.nests.find((x) => x.id === s.nestId);
    sendFlight('raid', { type: 'nest', owner: t.id, id: n.id }, { lat: n.lat, lng: n.lng }, s.count);
    log(`${s.count} birds flying to raid ${t.name}.`); closeSheet(); return;
  }
  if (act === 'kind-mine' || act === 'kind-defence') {
    await S.store.txOutpost(s.id, (cur) => (cur && cur.owner === p.id && !cur.kind ? { ...cur, kind: act === 'kind-mine' ? 'mine' : 'defence' } : undefined));
    return refreshSheet();
  }
  if (act === 'rless') { s.recall = Math.max(1, s.recall - 1); return refreshSheet(); }
  if (act === 'rmore') { s.recall = s.recall + 1; return refreshSheet(); }
  if (act === 'recall') {
    let n = 0; const o = outpostView(s.id); const want = s.recall;
    await S.store.txOutpost(s.id, (cur) => {
      if (!cur) return undefined;
      const have = cur.birds?.[p.id] || 0;
      n = Math.min(have, want || have); if (!n) return undefined;
      const birds = { ...cur.birds };
      if (have - n > 0) { birds[p.id] = have - n; return { ...cur, birds }; }
      delete birds[p.id];
      if (cur.owner === p.id && Object.values(birds).every((x) => !x)) return { ...cur, owner: null, team: null, kind: null, birds: {}, pigeons: 1 };
      return { ...cur, birds };
    });
    if (n) { returnHome(n, { lat: o.lat, lng: o.lng }); log(`${n} birds leaving ${o.name}.`); savePlayer(true); }
    return closeSheet();
  }
  if (act === 'raise') { pay(p.res, COST.bird); p.birdsHome++; savePlayer(true); renderHud(); return refreshSheet(); }
  if (act === 'up-nest') { pay(p.res, nestUpgradeCost(p.nestLevel)); p.nestLevel++; log(`Nest upgraded to level ${p.nestLevel}.`); savePlayer(true); renderHud(); return refreshSheet(); }
  if (act.startsWith('up-')) { const k = act.slice(3); pay(p.res, upgradeCost(p.buildings[k])); p.buildings[k]++; log(`${BUILDINGS[k].name} is now level ${p.buildings[k]}.`); savePlayer(true); renderHud(); return refreshSheet(); }
  if (act === 'build-nest') { pay(p.res, COST.extraNest); p.nests.push({ id: uid(), lat: S.pos.lat, lng: S.pos.lng, main: false }); log('New nest built.'); savePlayer(true); renderMarkers(); return refreshSheet(); }
  if (act.startsWith('main-')) { const id = act.slice(5); p.nests.forEach((n) => (n.main = n.id === id)); savePlayer(true); renderMarkers(); return refreshSheet(); }
  if (act.startsWith('goto-')) { const o = outpostView(act.slice(5)); if (o) { followMe = false; map.setView([o.lat, o.lng], 17); openOutpost(o.id); } return; }
  if (act === 'recentre') { followMe = true; if (S.pos) map.setView([S.pos.lat, S.pos.lng], 17); return closeSheet(); }
  if (act === 'reset') {
    if (btn.dataset.sure !== '1') { btn.dataset.sure = '1'; btn.textContent = 'Tap again to delete your progress'; return; }
    for (const o of Object.values(S.outposts)) if (o.birds?.[p.id]) await S.store.txOutpost(o.id, (cur) => { if (!cur) return undefined; const b = { ...cur.birds }; delete b[p.id]; return cur.owner === p.id ? { ...cur, owner: null, team: null, kind: null, birds: {}, pigeons: 2 } : { ...cur, birds: b }; });
    await S.store.txPlayer(p.id, () => null);
    if (!S.store.shared) await S.store.reset();
    try { localStorage.removeItem('bt-me'); } catch { /* */ }
    location.reload();
  }
});

// ---------- buttons ----------
$('#birdsBtn').onclick = () => openSheet('birds');
$('#nestBtn').onclick = () => openNest();
$('#setBtn').onclick = () => openSheet('settings');
$('#centreBtn').onclick = () => { followMe = true; if (S.pos) map.setView([S.pos.lat, S.pos.lng], 17); };
$('#closeSheet').onclick = closeSheet;

// ---------- start ----------
function showOnboarding() {
  const el = $('#onboard'); el.hidden = false;
  let team = null;
  el.querySelector('.teams').innerHTML = Object.entries(TEAMS).map(([k, t]) => `<button type="button" data-team="${k}" style="--c:${t.color}">${birdSvg(t.color, 40)}<span>${t.name}</span></button>`).join('');
  el.querySelector('.teams').onclick = (e) => {
    const b = e.target.closest('button[data-team]'); if (!b) return;
    team = b.dataset.team;
    el.querySelectorAll('.teams button').forEach((x) => x.classList.toggle('on', x === b));
  };
  $('#walkStart').checked = S.settings.testWalk;
  $('#locate').onclick = () => {
    S.settings.testWalk = $('#walkStart').checked; saveSettings(); startGps();
    $('#locate').textContent = 'Finding you…';
  };
  $('#onboardForm').onsubmit = async (e) => {
    e.preventDefault();
    const name = $('#name').value.trim();
    if (!name) return toast('Pick a name first.');
    if (!team) return toast('Pick a team.');
    if (!S.pos) return toast('Tap "Find me" first, so your nest goes where you are.');
    const id = uid();
    const p = {
      id, name: name.slice(0, 20), team, created: now(),
      nests: [{ id: uid(), lat: S.pos.lat, lng: S.pos.lng, main: true }],
      res: { wood: START.wood, grain: START.grain, stone: START.stone, gold: START.gold, diamonds: START.diamonds }, birdsHome: START.birds,
      buildings: { roost: 1, perch: 1, storehouse: 1, lookout: 1, signal: 1 }, nestLevel: 1,
      flights: [], log: [{ at: now(), text: 'Welcome to Bird Teams! Walk to an outpost and attack the pigeons.' }],
    };
    S.players[id] = p; S.meId = id;
    try { localStorage.setItem('bt-me', id); } catch { /* */ }
    await S.store.savePlayer(p);
    el.hidden = true;
    if (meMarker) { meMarker.remove(); rangeCircle.remove(); meMarker = null; setPos(S.pos); }
    renderHud(); renderMarkers();
    toast(`Welcome to the ${TEAMS[team].name} team!`);
  };
}

async function main() {
  try { S.meId = localStorage.getItem('bt-me'); } catch { /* */ }
  let first = true;
  try {
    await S.store.start(
      (players) => {
        // keep our own unsaved progress (mines tick locally between saves)
        const mine = S.players[S.meId];
        S.players = players;
        if (mine && players[S.meId]) S.players[S.meId] = mergeMe(mine, players[S.meId]);
        else if (mine && !first) S.players[S.meId] = mine;
        first = false;
        renderMarkers(); renderHud();
      },
      (outposts) => { S.outposts = outposts; renderMarkers(); if (S.sheet) refreshSheet(); },
    );
  } catch (e) {
    toast('Could not connect to the shared world: ' + e.message);
  }
  if (!me()) showOnboarding();
  else { renderHud(); startGps(); }
  setInterval(tick, 1000);
}

// Another player may have raided us: their change to our record wins for resources and home birds.
function mergeMe(local, remote) {
  if (remote.log?.[0]?.at > (local.log?.[0]?.at || 0) && remote.log[0].text !== local.log?.[0]?.text) {
    toast(remote.log[0].text);
    return { ...local, res: remote.res, birdsHome: remote.birdsHome, nests: remote.nests, log: remote.log };
  }
  return local;
}

main();
