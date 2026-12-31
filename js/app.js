import { ADMIN_IDS, TESTING } from '../config.js?v=332';
import {
  SHARE, remoteAt, remoteAfter, waveOf, TEAMS, PIGEON_COLOR, MILE, dist, START, RANGE, COST, BUILDINGS, PIGEON, TRICKLE, OUTPOST_UPGRADES, outpostDefence, guardWorth, tidyGuards, outpostRate, COVER_BONUS,
  mineRatePerHour, rateText, levelForNest, levelReward, nestsUnlockLevel, RESOURCES, RES_NAME, fight, lose, shareOut, defaultPigeons, distance, nearestNest, canAfford, pay,
  CAMP_KIT, kitLevel, kitTop, kitNeeds, kitCost, campBirdCost, lookoutView, EXPLORE, NEST_UPS, nestUpCost, upRank, upStat, upgradeWait, workCost, nestNumber, nestDearer, workOn, startWork, finishWork, nestRoom, upgradeCost, nestUpgradeCost, birdCap, birdStrength, protectedShare, travelMinutes, nestCap, nestStrength, normaliseNests, homeBirds, NEST_BUILDINGS, MAX_LEVEL, storageCap as nestStores, lookoutMinutes,
  costText, seeded, hash, SCOUTS, STASH, AMBUSH,
} from './rules.js?v=332';
import { planWays, planGrow, planTowers, planBanners, allowed, inWindow, PLAN_MAX } from './planner.js?v=332';
import { makeStore, cellOf, bigOf, bigsAround, tidy } from './store.js?v=332';
import { rude } from './names.js?v=332';
import { placesAround, wildIn, realIn, wetSpot, replacedSpot, checkWet, townNear, placesIn } from './places.js?v=332';
import { KINDS as LANDMARKS } from './landmarks.js?v=332';
import { conditions, heading, forecast, battle, battleSay, winChance, sureWin, peekWeather, weatherAt } from './conditions.js?v=332';
import { Sky, TIME_PREVIEWS, WEATHER_PREVIEWS } from './sky.js?v=332';
import { photoFor } from './photos.js?v=332';
import { GameMap } from './gamemap.js?v=332';
import { Ground, GROUND, groundSources, outpostSpread, tierOf, nextTier } from './territory.js?v=332';
import { Overview, OV_RADIUS } from './overview.js?v=332';
import { Explored, EXPLORE_R } from './explore.js?v=332';
import { makeViews, BEEN } from './mapviews.js?v=332';
import { LOOT, lootNear, takeLoot, carried, handIn, CAGE, cagesLeft, cageOf, strikeCage, DAYTIME, inDaytime, WORKS, SUPPLY, workPrice, workDone, workOpen, giveWork, restHoursAt, nextWave } from './kingtown.js?v=332';
import { SKY, SKY_KINDS, INTENTS, MOVES, newSky, pickMove, pullBack, stepSky, foesLeft } from './skyfight.js?v=332';
import { RAID, RAID_TAIL, newRaid, raidDue, kingLvl, landsWith, addFlock, flockAt, flocksUp, circling, fighters, dropsOf, playedNow, joinFlock, hitFlock, lureWait } from './skyraid.js?v=332';
import { FREED, FREED_STR, STAGES, SORTS, makeKing, kingEnds, stageAt, stageOf as kingStep, skipStage, roostSpot, roostAt, roostBirds, addRoost, takeRoost, MOB, mobsLeft, mobPower, hurtBirds, ROOST_GAP, KING, hitKing, foeOf, guardsLeft, kingPay, effortOf, kingSq, squaresRound, helpers, joinKing, countKing, advance, strike, truced, CALM, calmEnds, calmed, inCalm, KING_AREAS, KING_TOWNS, KING_FROM, kingOn, roundOf, roundStart, nextStart, roundId, LATEST, pickTown, pickSpots, STATUES, kingsBeaten, statueTier } from './king.js?v=332';
import { packFlight, unpackFlight, sharable, packRival, rivalCells, roughly } from './allies.js?v=332';
import { newTrail, growTrail, trailKnown, trailEnd, trailGap, trailPast, trailLength, pathR, spotR, trailLine } from './trails.js?v=332';
import { NestScene, stageOf, decorModel, layOut, atHome } from './nestscene.js?v=332';
import { COINS, COIN_ITEMS, coinsFor, stockNow, stockEnds, coinsOf, pretendOf, payCoins, buyItem, dropPretend, coinPic } from './coins.js?v=332';
import { ROYAL, ROYALS, ROYAL_STATS, royalOf, royalsOf, eggsOf, addEggs, tokensOf, addTokens, dropsToken, perches, perchFree, warm, hatch, worth, perfect, royalState, canLead, spares, CHAMP, champOf, isChamp, earnChamp, raiseStat, reroll, spared, royalPic, eggPic } from './royal.js?v=332';
import { FEATS, FEAT_TIERS, featOf, claimFeats, titleAt, titlesOf, titleOf, wins } from './feats.js?v=332';
import { makeInvites, packsOf, waiting as giftsWaiting } from './invites.js?v=332';
import { NEST_LOOKS } from './nesttree.js?v=332';
import { CAMP_LOOKS, tentPic } from './campscene.js?v=332';
import { drawEmoji } from './icons.js?v=332';
import { sound, startSounds } from './sound.js?v=332';
import { showHatch } from './hatch.js?v=332';
import { faceSvg, resIcon, teamLogo, weatherFace, TAB_ICON, viewIcon, teamLook, guidePinSvg } from './art.js?v=332';
import { STEPS, freshSteps, stepsOf, stepNow, countStep, stepGot, advanceSteps, skipSteps, stepsClear } from './steps.js?v=332';
import { FEATURES, NEEDED, ALL, featureOf, viewFeature, unlocksOf, freshUnlocks, isOpen, nextFeature, dueFeature, openFeature, markTried, lockText } from './unlocks.js?v=332';
import { PET, petPath, petSpot } from './petflight.js?v=332';
import { FEATHER, feathersNear, forageNear, CHALLENGES, ALL_THREE, STREAK_REWARDS, dayBefore, rewardAt, WEEK_PRIZES, EGG_DAYS, streakExtras, eggIn, streakLapse, streakDay, streakKept, dailyFor as dailyRecord, rewardText, BADGE_POINTS, BADGE_TIERS, badgeTier, badgeSvg } from './daily.js?v=332';
import {
  STRUCTS, BUILDABLE, POST, FIRE, fireOut, ROOK, SCOUT, GIVEN, musterBy, musterCount, lentAt, lentPool, tidyLend, rookHint, postPaid, postPaidUntil, AREA, areaClash, rivalTowerClash, RIVAL_TOWER_GAP, REACH, nestReach, BUILD_NEAR, AWAY_FROM_NEST, STRUCT_GAP, BANNER, bannerLife, TABLE, tableLeft, TOWER, towerCap, TREE, STAGE_NAMES,
  birdsAt, today, treePoints, tendWorth, growTree, treeLoot, allStructures, reachSources, joinedSources, inReach, WAY, WAY_LEVELS, wayBoost, wayLevel, waySeeRange, wayLastUsed, wayFadesIn, wayOut, wayIdle, wayLinks, routeVia, routeFast, netRec, netStruct, netSame, wayNetwork, needRec, needOld, needSame, askOn, ASK_HOURS, secretCost, secretList, distToPath, wetAt, treeSpots, treeSpotOK,
} from './structures.js?v=332';
import { ROUTES, routeOf, destOf, missionsAt, chanceFor, birdsFor, oddsFor, keepsakeChance, lostInDisaster, BEST, KINDS, slotsFor, routeOpen, outcome, keepsakeAt, setDone, setBonus, extrasFor } from './expeditions.js?v=332';
import { GOODS, WORN, owns, decorOut, decorOn, flipDecor, layoutOf, setLayout, shareLayout, allAlike } from './goods.js?v=332';
import { SLOTS, lookOf as fullLook, itemsOf, has as hasItem, wearable, tryBar, wardrobePage, decorPage, brushPic } from './wardrobe.js?v=332';
import { asking, answer, choiceOf, chanceWith, choiceEffect, diaryOf, progressOf } from './diary.js?v=332';
import { NAME_MAX, TOP as LEAD_TOP, RANKS, FORGET, SKILLS, cleanName, leadLevel, leadNext, rankOf, pointsLeft, learn, leadAway, leadHome, xpFor } from './leadbird.js?v=332';
import { eventsNow, eventAt, eventKey, eventSays, weekOf, weekEnds, POSTCARD } from './events.js?v=332';
import { MILES, STEPS as TREK_STEPS, journeyOf, trekNow, addTrip, recOf, recSame, standing } from './journey.js?v=332';
import { W as EXP_W, H as EXP_H, project as expProject, arc, arcPath, arcAt, baseMap } from './expmap.js?v=332';
import { askText } from './ask.js?v=332';
import { CAMP, campOf, realNests, campMoveAt, campWhy, makeCamp, keepCamp } from './camp.js?v=332';
import { isNpc, landHelp, makeNpcs, carerOf, npcOf } from './npc.js?v=332';
import { makeLink } from './link.js?v=332';
import { TAG_MAX, tagsAt, taggedIds, setTag, dropTag, matches, tagChip, tagButton, tagIcon, tagColour, editTag, pickTags } from './tags.js?v=332';
import { makeSetup } from './setup.js?v=332';
import { makeTester } from './tester.js?v=332';
import { fillOf, sharePlan, KEEP_STEP } from './topup.js?v=332';
import { HAZE_TO } from './haze.js?v=332';
import { strengthOf, structThumbs, structThumbsReady, personThumb, personThumbs, facePic, drawFace, PersonView, LOOKS } from './models.js?v=332';
import { COLLECTIONS, ART_PRIZES, RARITY, artifactOf, lookAround, addArtifact, foundIn, foundAll, countOf, pickTier } from './artifacts.js?v=332';
import { artPic } from './artpics.js?v=332';
import { showArtifact } from './artshow.js?v=332';
import { makeContest } from './contestpage.js?v=332';
import { makeSeason } from './seasonpage.js?v=332';
import { artPage, artCard, artRow, artLink } from './artpage.js?v=332';
// Before daily challenges open, the day's record is an empty one (off), so nothing counts towards them or shows.
function dailyFor(p) {
  if (!lockedAt('daily', p)) { if (p.daily?.off) p.daily = null; return dailyRecord(p, !S.store.shared, undefined, (c) => canChallenge(p, c)); }
  const day = today();
  if (!p.daily?.off || p.daily.day !== day) p.daily = { day, off: true, picks: [], prog: {}, done: [], visited: [], all: false };
  return p.daily;
}
// Could this player do a daily challenge yet? New players only get ones they can.
const canChallenge = (p, c) => !(c.needs && lockedAt(c.needs, p)) && levelOf(p.xp) >= (c.level || 1) && !(c.days && p.created && now() - p.created < c.days * DAY);

const $ = (s) => document.querySelector(s);
const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmt = (n) => { n = Math.floor(n); return n >= 10000 ? `${(n / 1000).toFixed(n >= 100000 ? 0 : 1)}k` : n.toLocaleString(); };
const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
const now = () => Date.now();
const BOOT = Date.now();

// ---------- state ----------
const S = {
  store: makeStore(),
  meId: null,
  players: {},
  outposts: {},        // stored outpost records
  kings: new Map(),    // shared Pigeon King events, by square
  raids: new Map(),    // and the flocks in the sky at each (skyraid.js)
  structs: {},         // things players have built: banners, waystations, bird tables, watchtowers, great trees
  seeds: [],           // great tree spots in the park you're standing in
  places: {},          // outposts found on the map (id -> place)
  placesCentre: null,
  pos: null,           // {lat, lng, acc}
  settings: loadSettings(),
  sheet: null,         // what the bottom sheet is showing
  busy: false,
};
// Every change to a place goes through here, so a Royal Bird's guard never outlasts its owner's birds there.
for (const k of ['txOutpost', 'txStruct']) { const tx = S.store[k].bind(S.store); S.store[k] = (id, fn) => tx(id, (cur) => tidyGuards(fn(cur))); }
const me = () => S.players[S.meId];
// Test switches (test walk, fast time, rich mode, unlimited resources, free camera, see everything) are cheats, so in the shared world
// only the accounts listed in config.js (ADMIN_IDS) get them. Anyone else has them switched off, even if they
// were turned on before. ?dev only works against the practice database (?emu).
const QS = new URLSearchParams(location.search);
const testTools = () => { const st = S.store; if (!st?.shared) return true; if (QS.has('emu') && QS.has('dev')) return true; return !!st.uid && (ADMIN_IDS || []).includes(st.uid); };
const dbg = (k) => !!S.settings[k] && testTools();
const speed = () => (dbg('fast') ? 60 : 1);
const HOUR = 3600e3, DAY = 24 * HOUR;

function loadSettings() {
  try { return { testWalk: false, fast: false, ...JSON.parse(localStorage.getItem('bt-settings')) }; }
  catch { return { testWalk: false, fast: false }; }
}
function saveSettings() { try { localStorage.setItem('bt-settings', JSON.stringify(S.settings)); } catch { /* */ } }

// ---------- map ----------
// Where you last were, kept only on this device, so the map opens there instead of somewhere random. It's just the
// picture: you can't do anything from there, as S.pos stays empty until your real location arrives.
const lastSpot = (() => { try { const x = JSON.parse(localStorage.getItem('bt-spot')); return Number.isFinite(x?.lat) && Number.isFinite(x?.lng) && Math.abs(x.lat) <= 85 && Math.abs(x.lng) <= 180 ? x : null; } catch { return null; } })();
const map = new GameMap('map', lastSpot);
// Shadows off means the phone is struggling (or you chose it), so the compass weather holds still too.
{ const set = map.world.setShadows.bind(map.world); map.world.setShadows = (on) => { set(on); document.body.classList.toggle('lite', !on); }; }
map.world.setShadows(S.settings?.shadows !== false);
// The map was drawing slowly: turn shadows off (saved, and can be turned back on in Settings).
map.onSlow = () => {
  if (S.settings.shadows === false) return;
  S.settings.shadows = false; saveSettings(); map.world.setShadows(false); nestScene?.setShadows(false);
  toast('Your phone was struggling, so shadows are off. You can turn them back on in Settings.');
};
// The nest view follows the same daylight and weather as the map.
let lastLight = null, nestScene = null;
{ const set = map.world.setLighting.bind(map.world); map.world.setLighting = (o) => { set(o); lastLight = o; nestScene?.setLighting(o); }; }
if (new URLSearchParams(location.search).has('debug')) { window.btMap = map; window.btState = S; window.btNpcs = () => npcs; window.btMe = () => meMarker; window.btPhotos = () => photos; window.btTown = () => overview; window.btExplored = () => explored; window.btBump = (k, n) => bump(k, n); window.btDaily = () => dailyFor(me()); window.btChallenges = CHALLENGES; window.btOpen = (k, o) => openSheet(k, o); window.btOutpost = (id) => openOutpost(id); window.btIntel = (id, type) => intel(type === 'struct' ? S.structs[id] : outpostView(id), type); window.btTotal = () => birdsTotal(me()); window.btPop = (x) => pop(x); window.btQuick = (t, i) => quick(t, i); window.btFeather = (a, b) => featherIcon(a, b); window.btSetPos = (q) => setPos(q); window.btGainXp = (n) => gainXp(n); }
// Time of day and local weather, shown on the map and as the picture behind the compass needle.
const WX_NAME = { clear: 'clear', cloudy: 'cloudy', rain: 'rain', snow: 'snow', fog: 'fog', storm: 'thunderstorm' };
const sky = new Sky(map, (w) => {
  const el = $('#wx'), key = `${w.kind}${w.night ? '-night' : ''}`, temp = w.temp != null ? `${Math.round(w.temp)}°` : '';
  if (el._key !== key) { el._key = key; el.innerHTML = weatherFace(w.kind, w.night); }
  $('#wxTemp').textContent = temp; $('#wxTemp').hidden = !temp;
  $('#compass').setAttribute('aria-label', `Compass: tap to face north. Weather: ${WX_NAME[w.kind]}${temp && `, ${Math.round(w.temp)} degrees`}`);
});
sky.setPreview(S.settings.skyTime || 'real', S.settings.skyWeather || 'real');
const markers = new Map();
let meMarker = null, followMe = true, walkAnim = null, walkStop = null;
map.on('dragstart', () => { if (!map.locked) followMe = false; });
map.setLocked(!dbg('freeCam'), true);
map.on('click', (e) => {
  if (S.look?.pick) return openSheet(S.look.mode === 'ambush' ? 'ambush' : 'scout', { lat: e.latlng.lat, lng: e.latlng.lng, nest: S.look.pick });
  if (!S.look && me() && meMarker?.hit(e.point.x, e.point.y)) { if (performance.now() - petTwice > 500) petTap = setTimeout(() => { petTap = 0; sendPet(); }, 330); return; }
  if (dbg('testWalk') && !S.look) {
    const far = !map.locked && map.map.getZoom() < 12;
    setPos({ lat: e.latlng.lat, lng: e.latlng.lng, acc: 5 });
    // Tapped from far out with the free camera: drop down to where you landed.
    if (far) { followMe = true; map.setView([e.latlng.lat, e.latlng.lng], 16.5); map.map.easeTo({ pitch: 55, duration: 700 }); }
  }
});

function outpostView(id) {
  const place = S.places[id];
  const rec = S.outposts[id];
  if (!place && !rec) return null;
  const base = { id, name: place?.name ?? rec.name, lat: place?.lat ?? rec.lat, lng: place?.lng ?? rec.lng, res: place?.res ?? rec.res, look: place?.look || rec?.look || 'banner' };
  if (!rec) return { ...base, owner: null, team: null, kind: null, birds: {}, pigeons: defaultPigeons(id) };
  return { ...base, ...rec, birds: rec.birds || {} };
}
// Wild spots used to turn up in water, and some give way to real places when the map gets better. Any that somebody holds, or has birds flying to, stay until they're given up.
const inUse = (o) => !!o && (!!o.owner || Object.values(o.birds || {}).some((n) => n > 0) || Object.values(o.inbound || {}).some((x) => x.at > now()));
function allOutpostIds() {
  return new Set([...Object.keys(S.places), ...Object.keys(S.outposts)].filter((id) => !(wetSpot(id) || replacedSpot(id)) || inUse(S.outposts[id])));
}
function stationedTotal(o) { return Object.values(o.birds || {}).reduce((a, b) => a + b, 0); }

// Each outpost and nest is a 3D model, plus an invisible tap area with its number badge.
const models = new Map();
function placeModel(key, kind, opts, ll) {
  const sig = JSON.stringify(opts);
  let m = models.get(key);
  if (m && m.sig !== sig) { m.remove(); m = null; }
  if (!m) { m = map.world.add(kind, opts, ll); m.sig = sig; models.set(key, m); }
  m.setLatLng(ll);
}
// How much ground each model takes up, in metres: map buildings and trees there are hidden.
const CLEAR_R = { banner: 9, statue: 11, monument: 10, church: 18, dome: 17, playground: 15, allotment: 14, park: 13, wild: 11, nest: 16, fountain: 13, library: 19, windmill: 12, war: 11, bench: 10, pond: 15, pub: 19,
  postbox: 8, phonebox: 9, plaque: 13, board: 10, viewpoint: 13, museum: 20, manor: 19, clock: 11, well: 10, cross: 11, tree: 14, mural: 15, hall: 19,
  ...Object.fromEntries(Object.entries(LANDMARKS).map(([look, x]) => [look, x[2]])) };
function renderMarkers() {
  const seen = new Set(), clear = [];
  for (const id of allOutpostIds()) {
    const o = outpostView(id);
    if (!o || peekOnly(o)) continue;
    const color = o.team ? TEAMS[o.team]?.color || PIGEON_COLOR : PIGEON_COLOR;
    const iv = intel(o, 'outpost');
    const count = !o.owner ? o.pigeons : iv.fog ? '?' : stationedTotal(iv.snap ? { ...o, birds: iv.snap.birds || {} } : o);
    const raided = (o.pigeonRaid && o.pigeonRaid.at > now() - 5000) || (o.inbound && me() && o.team === me().team && attacksOn(o, 'outpost').length > 0);
    const html = '<span class="hit"></span>';
    // pigeons fight at half strength, so a pigeon outpost looks weaker than its number
    const strength = count === '?' ? 0 : strengthOf(o.owner ? count : count * PIGEON.strength);
    seen.add('o' + id);
    clear.push({ lat: o.lat, lng: o.lng, r: (CLEAR_R[o.look] || 9) + (o.upgrades && Object.values(o.upgrades).some(Boolean) ? 12 : 0) });
    placeModel('o' + id, 'banner', { team: o.team || 'pigeon', color, res: o.res, kind: o.owner ? 'mine' : null, look: o.look, strength, alarm: raided, scarecrow: !!o.upgrades?.scarecrow, tower: !!o.upgrades?.tower, hut: !!o.upgrades?.hut, size: 1.25, ...guardsShown(o, iv) }, [o.lat, o.lng]);
    let m = markers.get('o' + id);
    if (!m) { m = map.marker([o.lat, o.lng], { className: 'pin', onClick: () => openOutpost(id) }); markers.set('o' + id, m); }
    if (m._sig !== html) { m.setHtml(html); m._sig = html; }
  }
  // Only your own nests are shown: other players' nests stay hidden, so nobody's home is given away.
  for (const p of Object.values(S.players).filter((q) => q.id === S.meId)) {
    for (const n of p.nests || []) {
      const key = 'n' + p.id + n.id;
      seen.add(key);
      clear.push({ lat: n.lat, lng: n.lng, r: n.camp ? 17 : CLEAR_R.nest + (n.level || 1) });
      const color = TEAMS[p.team]?.color || '#333';
      placeModel(key, n.camp ? 'camp' : 'nest', { team: p.team, color, ...(n.camp ? { kit: n.kit || {}, ...(p.tent ? { skin: p.tent } : {}) } : {}), level: n.level || 1, size: n.camp ? 1.15 + 0.012 * ((n.level || 1) - 1) : 1.4 }, [n.lat, n.lng]);
      const html = '<span class="hit wide"></span>'; // no label: tap it to see its name
      let m = markers.get(key);
      if (!m) { m = map.marker([n.lat, n.lng], { className: 'pin nest', onClick: () => openNest(n.id) }); markers.set(key, m); }
      m.setLatLng([n.lat, n.lng]);
      if (m._sig !== html) { m.setHtml(html); m._sig = html; }
    }
  }
  // Structures: everyone's banners, waystations, bird tables, watchtowers and great trees.
  for (const st of structList()) {
    if (!wayVisible(st) && !seeHidden(st)) continue;
    if (peekOnly(st)) continue;
    const key = 's' + st.id, color = TEAMS[st.team]?.color || '#333', siv = intel(st, 'struct'), n = siv.fog ? '?' : birdsAt(siv.snap ? { ...st, ...siv.snap } : st);
    seen.add(key);
    if (st.kind !== 'ambush') clear.push({ lat: st.lat, lng: st.lng, r: st.kind === 'tree' ? 10 + 6 * (st.stage || 1) : 8 });
    const hit = !!st.inbound && st.team === me()?.team && attacksOn(st, 'struct').length > 0;
    placeModel(key, 'struct', { kind: st.kind, team: st.team, color, level: st.level || 1, stage: st.stage || 1, size: 1.25, ...(hit ? { alarm: true } : {}), ...(st.kind === 'tower' ? { birds: birdsAt(st), rangeM: TOWER.range(st.level || 1) } : st.kind === 'ambush' ? { birds: birdsAt(st), rangeM: AMBUSH.range } : st.kind === 'tree' ? guardsShown(st, siv) : {}) }, [st.lat, st.lng]);
    const tag = st.kind === 'ambush' ? `<span class="count" style="background:${color}">🌩 ${n}</span>` : st.kind === 'waystation' && wayOut(st, now()) ? '<span class="count" style="background:#64748b">Knocked out</span>' : '';
    const html = `<span class="hit" data-sid="${esc(st.id)}"></span>${tag}`;
    let m = markers.get(key);
    if (!m) { m = map.marker([st.lat, st.lng], { className: 'pin struct', onClick: () => openSheet('struct', { id: st.id }) }); markers.set(key, m); }
    if (m._sig !== html) { m.setHtml(html); m._sig = html; }
  }
  // Scouting towers: other teams' hidden rookeries near one of your team's scouting towers show as a rough area.
  const myTeam = me()?.team;
  if (myTeam && !dbg('seeAll')) for (const r of rookHints(myTeam)) {
    const key = 'rh' + r.id, h = rookHint(r);
    seen.add(key);
    if (!markers.has(key)) markers.set(key, map.marker([h.lat, h.lng], { className: 'pin rook-hint', html: '<span class="hit"></span><span class="rh">?</span>', onClick: () => toast(`Your scouting tower has spotted a hidden ${TEAMS[r.team]?.name || 'enemy'} rookery within about ${SCOUT.hint} m of here. Walk around close by to find it.`) }));
  }
  const eye = map.map?.getCenter?.();
  { const n = !S.look && S.pos && me() ? kingsNow(me()).reduce((x, k) => x + (partOf(me(), k)?.follow || 0), 0) : 0; if (n) { seen.add('freed'); placeModel('freed', 'struct', { kind: 'freed', team: myTeam, color: TEAMS[myTeam].color, birds: n }, [S.pos.lat, S.pos.lng]); } }
  for (const k of kingsNow(me())) {
    if (k.sq && ![S.pos, eye].some((c) => c && distance(c, k) < 20000)) continue; // events in the next county aren't worth drawing
    const key = 'king' + k.id; seen.add(key); clear.push({ lat: k.lat, lng: k.lng, r: 26 });
    placeModel(key, 'struct', { kind: 'roost', team: myTeam, color: TEAMS[myTeam].color, size: 1.25 }, [k.lat, k.lng]);
    const n = roostAt(me(), k.id), html = `<span class="hit wide"></span><span class="count mob-tag" style="background:#7c3aed">Rebel Roost${n ? ` · ${nBirds(n)}` : ''}</span>`; let m = markers.get(key);
    if (!m) { m = map.marker([k.lat, k.lng], { className: 'pin struct', onClick: () => openSheet('roost', { id: k.id }) }); markers.set(key, m); }
    if (m._sig !== html) { m.setHtml(html); m._sig = html; }
    for (const c of cagesLeft(k, partOf(me(), k), kingNow(k))) {
      const mk = 'cage' + k.id + c.id; seen.add(mk); seen.add(mk + 't'); clear.push({ lat: c.lat, lng: c.lng, r: 9 });
      placeModel(mk, 'struct', { kind: 'cage', size: 1.2, color: '#7c3aed', birds: c.left }, [c.lat, c.lng]);
      markCage(mk + 't', k, c);
    }
    for (const f of flocksUp(raidOf(k))) {
      const mk = 'sky' + k.id + f.id, at = flockAt(f, kingNow(k)), on = circling(f, kingNow(k)), tag = `<span class="hit wide"></span><span class="count mob-tag${S.kb?.id === f.id ? ' on' : ''}" style="background:${f.kind === 'treasure' ? '#9a6412' : '#2f6fb3'}">${fighters(f, kingNow(k)).length ? 'Sky battle! ' : on ? 'Overhead: ' : 'Coming: '}${skyName(f)}</span>`; seen.add(mk);
      let q = markers.get(mk); if (!q) { q = map.marker([at.lat, at.lng], { className: 'pin struct', onClick: () => openSheet('flock', { id: f.id, king: k.id }) }); markers.set(mk, q); }
      q.setLatLng([at.lat, at.lng]); if (q._sig !== tag) { q.setHtml(tag); q._sig = tag; }
    }
    for (const b of foesOf(k)) {
      const mk = 'mob' + k.id + b.id, tag = `<span class="hit wide"></span><span class="count mob-tag${S.kb?.id === b.id ? ' on' : ''}" style="background:${b.boss ? '#b3202f' : b.guard ? '#8a6a12' : '#4b5768'}">${b.boss ? '👑 Pigeon King' : b.guard ? `${b.left} Royal Guards` : `${b.left} pigeons`}</span>`; seen.add(mk); seen.add(mk + 't');
      placeModel(mk, 'struct', b.boss ? { kind: 'king', size: 1.25 } : b.guard ? { kind: 'guard', size: 1.25, birds: Math.max(2, Math.ceil(b.left / 4)) } : { kind: 'mob', size: 1.25, ...(b.sort ? { sort: b.sort } : {}), birds: Math.min(14, Math.max(4, Math.ceil(b.left / 2.5))) }, [b.lat, b.lng]);
      let q = markers.get(mk + 't'); if (!q) { q = map.marker([b.lat, b.lng], { className: 'pin struct', onClick: () => openSheet('mob', { id: b.id, king: k.id }) }); markers.set(mk + 't', q); }
      q.setLatLng([b.lat, b.lng]); if (q._sig !== tag) { q.setHtml(tag); q._sig = tag; }
    }
  }
  // Glowing great tree spots, only while you're in a park that can hold one.
  for (const sp of S.seeds) {
    const key = 'seed' + sp.lat.toFixed(5) + sp.lng.toFixed(5);
    seen.add(key);
    placeModel(key, 'struct', { kind: 'seed', size: 1.25 }, [sp.lat, sp.lng]);
    if (!markers.has(key)) markers.set(key, map.marker([sp.lat, sp.lng], { className: 'pin seed', html: '<span class="hit"></span>', onClick: () => openSheet('seed', { lat: sp.lat, lng: sp.lng }) }));
  }
  for (const [k, m] of markers) if (!seen.has(k)) { m.remove(); markers.delete(k); }
  for (const [k, m] of models) if (!seen.has(k)) { m.remove(); models.delete(k); }
  map.setClearings(clear);
  renderTerritory();
}
// Installing the game as an app. Android's Chrome offers a one-tap install we can start from our own button;
// iPhones don't allow that, so there the button shows the steps instead.
let installPrompt = null;
addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); installPrompt = e; });
addEventListener('appinstalled', () => { installPrompt = null; toast('Bird Teams is installed. Open it from its icon on your home screen.'); });
try { navigator.serviceWorker?.register('sw.js'); } catch { /* */ }
const isInstalled = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone;
const isIOS = () => /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
function homeScreenTip() {
  if (isInstalled()) return '';
  return `<div class="acct"><b>Install Bird Teams as an app</b><small>Puts it on your home screen with its own icon, and it opens full screen like any other app.</small><button class="go" data-act="install-app">Install the app</button></div>`;
}
// ---------- structures ----------
// Your secret waystations are in your own save, not the shared world, so they're added in here.
const structList = () => [...allStructures(S.structs, now(), speed()), ...secretList(me())];
// The same for finding routes: only your team's waystations and great trees and your own secret ones, but wherever they are,
// even in squares of the map this phone hasn't loaded (S.net, the team's network list). Those are only for routes and the
// Routes view: nothing else is known about the ground round them. In a loaded square, what's really there is what counts.
S.net = {}; S.netOn = false; S.netTeam = null; S.needs = {}; S.needsOn = false;
const netFar = (p) => allStructures(Object.fromEntries(Object.entries(S.net).filter(([id, r]) => r?.k && !S.structs[id] && !S.store.knows?.(cellOf(r.lat, r.lng))).map(([id, r]) => [id, netStruct(id, r, p.team)])), now(), speed());
const freshRoutes = (p) => [...structList().filter((s) => s.kind === 'secret' || ((s.kind === 'waystation' || s.kind === 'tree') && s.team === p.team)), ...netFar(p)];
const routeMemo = { at: 0, sig: '', list: [] };
function routeList() {
  const p = me(), m = routeMemo, t = performance.now(), key = [p.id, p.team, p.secrets?.length || 0].join();
  if (m.key === key && m.structs === S.structs && m.net === S.net && t - m.at < 1000) return m.list;
  const list = freshRoutes(p), sig = key + list.map((s) => `${s.id} ${s.lat} ${s.lng} ${s.stage || 0} ${wayOut(s, now())}`).join();
  Object.assign(m, { key, structs: S.structs, net: S.net, at: t });
  if (sig !== m.sig) { m.sig = sig; m.list = list; } // the same list for as long as nothing changes, so routes needn't be worked out again
  return m.list;
}
// Keep the team's list right: whatever this phone can really see goes in it, and what's gone comes out. That's also how
// waystations from before there was a list get into it.
let netAt = 0;
function netTick(p) {
  if (S.netTeam !== p.team) { S.netTeam = p.team; S.net = {}; S.netOn = false; S.needs = {}; S.needsOn = false;
    S.store.onList('needs', p.team, (all) => { if (S.netTeam !== p.team) return; S.needs = all; S.needsOn = true; if (S.sheet?.kind === 'defence') refreshSheet(true); });
    S.store.onList('net', p.team, (all) => { if (S.netTeam !== p.team) return; S.net = all; S.netOn = true; netAt = Date.now(); if (inTown()) overview.refresh(townData()); }); }
  if (Date.now() - netAt < 8000) return; netAt = Date.now();
  if (S.needsOn) needsTidy(p);
  if (!S.netOn) return;
  let n = 0; const put = (id, rec) => { if (n++ < 40) S.store.setList('net', p.team, id, rec); };
  for (const [id, st] of Object.entries(S.structs)) { const rec = st?.team === p.team && netRec(st); if (rec && S.store.knows(cellOf(st.lat, st.lng)) && !netSame(rec, S.net[id])) put(id, rec); }
  for (const [id, r] of Object.entries(S.net)) if (!r?.k || (S.store.knows(cellOf(r.lat, r.lng)) && (!netRec(S.structs[id]) || S.structs[id].team !== p.team)) || (r.k === 'w' && wayFadesIn(netStruct(id, r, p.team), now()) < -86400e3)) put(id, null);
}
// The team journey: listen to this week's, and keep your own record there right.
function trekTick(p) {
  if (lockedAt('signal')) return;
  const mine = trekNow(p, now()), key = `${p.team}-${mine.w}`;
  if (S.trekKey !== key) {
    S.trekKey = key; S.treks = [null, null, null];
    S.store.onTrek(p.team, mine.w, (ago, recs) => {
      if (S.trekKey !== key) return;
      S.treks[ago] = recs; trekTell(me()); if (S.exp) renderExp(true);
    });
    S.store.dropTrek(p.team, mine.w - 4); // nobody looks that far back
  }
  if (S.treks[0] && mine.h && !recSame(S.treks[0][p.id], recOf(p, mine))) S.store.postTrek(p.team, mine.w, recOf(p, mine));
}
// ago: 0 for this week, 1 for last. Null until everyone's records are here.
function trekAt(p, ago) {
  if (!S.store.shared) return standing(p.id, ago ? p.trekWas : p.trek, {}, {}, true);
  return S.treks?.[ago] && S.treks[ago + 1] ? standing(p.id, ago ? p.trekWas : p.trek, S.treks[ago], S.treks[ago + 1]) : null;
}
// Say so, once, when the team gets to a stop and there's a present waiting for you.
function trekTell(p) {
  if (!p || lockedAt('signal')) return;
  const k = trekNow(p, now()), s = trekAt(p, 0); if (!s || !s.due.length || (k.told || 0) >= s.reached) return;
  k.told = s.reached; savePlayer();
  pop({ title: `Your team reached ${journeyOf(k.w).stops[s.reached - 1]}!`, sub: 'There\'s a present waiting on the expeditions page.', icon: '🧭', tap: () => openExp(selNest(p).id) });
}
function needsTidy(p) {
  let n = 0; const t = now(), put = (id, rec) => { if (n++ < 40) S.store.setList('needs', p.team, id, rec); };
  for (const [id, st] of Object.entries(S.structs)) { const rec = st?.team === p.team && needRec(st, t); if (rec && S.store.knows(cellOf(st.lat, st.lng)) && !needSame(rec, S.needs[id])) put(id, rec); }
  for (const [id, r] of Object.entries(S.needs)) if (!r?.k || needOld(r, t) || (S.store.knows(cellOf(r.lat, r.lng)) && (S.structs[id]?.team !== p.team || !needRec(S.structs[id], t)))) put(id, null);
}
const structOf = (id) => S.structs[id] || secretList(me()).find((x) => x.id === id);
const buildCost = (p, k) => (k === 'secret' ? secretCost((p.secrets || []).length) : STRUCTS[k].cost);
// Other teams' rookeries your team's scouting towers have spotted but nobody has walked up to yet.
function rookHints(team) {
  const scouts = structList().filter((x) => x.kind === 'scout' && x.team === team && birdsAt(x) > 0); // works once its birds have arrived
  if (!scouts.length) return [];
  return structList().filter((x) => x.kind === 'rookery' && x.team !== team && !((x.seen?.[team] || 0) > now()) && scouts.some((sc) => distance(sc, x) <= SCOUT.range));
}
// Attacking from a rookery: your birds waiting there can strike anything within ROOK.reach, after gathering for 15 minutes.
function rookLaunchHtml(p, target, inRange) {
  const pool = (x) => Object.values(lentPool(x, p.id)).reduce((a, n) => a + n, 0), all = (x) => (x.birds[p.id] || 0) + pool(x);
  const rk = structList().filter((x) => x.kind === 'rookery' && x.team === p.team && (x.birds?.[p.id] || 0) > 0 && distance(x, target) <= ROOK.reach)
    .sort((a, b) => all(b) - all(a))[0];
  if (!rk || lockedAt('rookery', p)) return '';
  const have = rk.birds[p.id], lent = lentPool(rk, p.id), extra = pool(rk), s = S.sheet; s.rmax = have + extra;
  if (!s.rcount || s.rcount > s.rmax) s.rcount = have;
  const fly = travelMinutes(distance(rk, target)) / speed(), using = Math.max(0, s.rcount - have);
  return `<h3>Or attack from your team's rookery</h3><p class="note">You have ${have} bird${have === 1 ? '' : 's'} waiting at the rookery ${metres(distance(rk, target))} away. They gather for ${ROOK.musterMins} minutes first, and the defenders are warned that an attack is coming from somewhere nearby, so they may come hunting for the rookery. Then a ${mins(fly)} flight.</p>
    ${extra ? `<p class="note"><b>You can lead ${extra} more</b>, lent by ${Object.entries(lent).map(([id, n]) => `${esc(S.players[id]?.name || 'a teammate')} (${n})`).join(', ')}. Your own birds go first. Losses and gold are shared fairly, and lent birds that survive fly home to their owners.</p>` : ''}
    <div class="picker"><button data-act="kless" aria-label="Fewer birds">−</button><b>${s.rcount}</b><button data-act="kmore" aria-label="More birds">+</button><small>${using ? `${have} yours, ${using} lent` : `of ${s.rmax} at the rookery`}</small></div>
    ${extra && s.rcount < s.rmax ? `<button class="ghost" data-act="kall">Lead all ${s.rmax}</button>` : ''}
    ${inRange ? `<button class="go danger" data-act="rook-attack" data-rid="${esc(rk.id)}">Gather ${s.rcount} to attack · sets off in ${ROOK.musterMins} min</button>` : `<button class="go" disabled>Walk closer to order the attack</button>`}`;
}
const clock = (t) => new Date(t).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
// Signal fires: what can be struck from here (enemy outposts and buildings within FIRE.reach you can see).
function fireTargets(p, st) {
  const out = [];
  for (const o of Object.values(S.outposts || {})) if (o?.owner && o.team !== p.team && distance(o, st) <= FIRE.reach) out.push({ key: 'o' + o.id, type: 'outpost', id: o.id, name: o.name, lat: o.lat, lng: o.lng, res: o.res, d: distance(o, st) });
  for (const x of structList()) if (x.team !== p.team && x.kind !== 'post' && wayVisible(x) && distance(x, st) <= FIRE.reach) out.push({ key: 's' + x.id, type: 'struct', id: x.id, name: structName(x), lat: x.lat, lng: x.lng, d: distance(x, st) });
  return out.sort((a, b) => a.d - b.d).slice(0, 12);
}
function fireSetupHtml(p, st) {
  const s = S.sheet, list = fireTargets(p, st);
  if (!list.length) return `<p class="note">No enemy outposts or buildings within ${dist(FIRE.reach)} of this fire yet. It burns out after a day if it isn't used.</p>`;
  if (!list.some((x) => x.key === s.fireTgt)) s.fireTgt = list[0].key;
  s.fireMins ||= FIRE.times[1];
  return `<h3>1. Pick the target</h3><div class="fchips">${list.map((x) => `<button class="fchip ${x.key === s.fireTgt ? 'on' : ''}" data-act="fire-tgt-${x.key}">${esc(x.name)} · ${metres(x.d)}</button>`).join('')}</div>
    <h3>2. Pick when everyone lands</h3><div class="fchips">${FIRE.times.map((m) => `<button class="fchip ${m === s.fireMins ? 'on' : ''}" data-act="fire-time-${m}">In ${m} min</button>`).join('')}</div>
    <button class="go danger" data-act="fire-light">🔥 Light the fire and tell my team</button>`;
}
function fireJoinHtml(p, st) {
  const s = S.sheet, plan = st.plan, t = now();
  let html = `<p class="note">Strike on <b>${esc(plan.tname)}</b> at <b>${clock(plan.at)}</b> (in ${timeLeft(plan.at - t)}). Every bird that joins lands at that moment and fights 25% harder.${Object.keys(st.joined || {}).length ? ` Joined so far: ${Object.entries(st.joined).map(([pid, n]) => `${esc(S.players[pid]?.name || 'someone')} ${n}`).join(', ')}.` : ''}</p>`;
  if (plan.at <= t) return html + '<p class="note">The strike has happened. This fire burns out soon.</p>';
  // nests whose birds can get there in time
  const ok = p.nests.filter((n) => n.birds > 0 && canFlyFrom(p, n, plan.toPos) && planFlight(p, n, plan.toPos).arrive <= plan.at);
  if (!ok.length) return html + `<p class="note">None of your nests with birds at home can reach ${esc(plan.tname)} in time.</p>`;
  if (!ok.some((n) => n.id === s.fnest)) s.fnest = ok[0].id;
  const n = ok.find((x) => x.id === s.fnest); s.fmax = n.birds; if (!s.fcount || s.fcount > n.birds) s.fcount = n.birds;
  return html + `${ok.length > 1 ? `<div class="fchips">${ok.map((x) => `<button class="fchip ${x.id === n.id ? 'on' : ''}" data-act="fire-nest-${x.id}">${esc(nestName(x, p.nests.indexOf(x)))}</button>`).join('')}</div>` : ''}
    <div class="picker"><button data-act="fless" aria-label="Fewer birds">−</button><b>${s.fcount}</b><button data-act="fmore" aria-label="More birds">+</button><small>of ${n.birds} at ${esc(nestName(n, p.nests.indexOf(n)))}</small></div>
    <button class="go danger" data-act="fire-join">Join the strike with ${s.fcount}</button>`;
}
// Your birds gathering at a rookery: once their time is up, they set off.
const mustered = new Set();
function launchMusters(p) {
  const t = now();
  for (const st of structList()) {
    if (st.kind !== 'rookery' || st.team !== p.team) continue;
    for (const [mid, due] of Object.entries(st.muster || {})) {
      if (due.pid !== p.id || due.at > t || mustered.has(mid)) continue;
      mustered.add(mid);
      let m = null; // as it is when they leave: a teammate may just have taken their birds back
      S.store.txStruct(st.id, (cur) => { m = cur?.muster?.[mid]; if (!m) return undefined; const muster = { ...cur.muster }; delete muster[mid]; return { ...cur, muster }; }).then((r) => {
        if (!r.committed) return; // the rookery was destroyed first
        const by = Object.keys(musterBy(m)).length > 1 ? m.by : null, lent = by ? m.n - (by[p.id] || 0) : 0;
        const from = { id: st.id, lat: st.lat, lng: st.lng, birds: m.n, level: 10 };
        const before = (p.flights || []).length;
        sendFlight('attack', m.target, m.toPos, m.n, from, { by, name: m.tname });
        const fl = p.flights[p.flights.length - 1];
        if (p.flights.length > before && fl) { fl.str = m.str || birdStrength(p); logAt({ ...m.target, name: m.tname, ...m.toPos }, `${m.n} birds set off from the rookery to attack ${m.tname}.${lent ? ` ${lent} of them were lent by teammates.` : ''}`); }
        else if (from.birds > 0) { const x = { by, sent: by, turned: {}, fromId: st.id, target: m.target, toPos: st, name: m.tname }; turnBack(x, 0, from.birds, st); settleShared(p, x, { res: 'back' }); }
        savePlayer(true);
      });
    }
  }
}
// Walk right up to a hidden rookery your team's scouting tower has spotted, and it's revealed to your whole team.
function revealRookeries(p) {
  if (!S.pos) return;
  for (const r of rookHints(p.team)) {
    if (distance(S.pos, r) > BUILD_NEAR) continue;
    S.store.txStruct(r.id, (cur) => (cur ? { ...cur, seen: { ...(cur.seen || {}), [p.team]: now() + ROOK.revealHours * HOUR } } : undefined))
      .then((x) => { if (x.committed) { log(`You found a hidden ${TEAMS[r.team]?.name} rookery! Your team can see it for ${ROOK.revealHours} hours. Attack it to destroy it.`); try { navigator.vibrate?.([200, 80, 200]); } catch { /* */ } } });
  }
}
// Other teams' waystations only show when you walk close to one.
// Lookout posts are only ever seen by the person who built them. Other teams' rookeries only once revealed.
const wayVisible = (st) => (st.kind === 'ambush' ? ambushVisible(st) : st.kind === 'post' ? st.owner === me()?.id : st.kind === 'rookery' ? st.team === me()?.team || (st.seen?.[me()?.team] || 0) > now() : st.kind !== 'waystation' || st.team === me()?.team || (S.pos && waySeeRange(st, now()) > 0 && distance(S.pos, st) <= waySeeRange(st, now())));
// Who holds the ground (see territory.js). Worked out again only when something that colours it has changed.
let groundNow = null, groundSig = '', groundAt = 0, groundShapes = null;
function ground(fresh = false) {
  const t = now();
  if (groundNow && !fresh && Math.abs(t - groundAt) < 1000) return groundNow;
  groundAt = t;
  const src = groundSources(Object.values(S.outposts), structList(), t, speed(), (o) => !intel(o, 'outpost').fog);
  const sig = JSON.stringify(src);
  if (sig !== groundSig || !groundNow) { groundSig = sig; groundNow = new Ground(src); groundShapes = null; }
  return groundNow;
}
// Every patch you can see, ready to draw. Your team's bigger patches are a stronger colour.
function territoryShapes() {
  const g = ground();
  return (groundShapes ||= g.shapes(me()?.team).map((x) => ({ color: TEAMS[x.team]?.color || '#333', lit: TEAMS[x.team]?.lit, k: x.team === me()?.team ? 0.7 + 0.1 * (GROUND.tiers.indexOf(tierOf(x.count)) + 1) : 0.7, rings: x.rings })));
}
function renderTerritory() { ground(true); map.setTerritory(territoryShapes()); patchNews(); }
// The patch of your team's ground a spot is in, or null.
const myPatch = (p, pos) => { const x = ground().at(pos); return x?.team === p.team ? x : null; };
const pct = (x) => `${Math.round(x * 100)}%`;
const tierText = (T) => `mines pay ${pct(T.mine)} more${T.slow ? `, enemy birds fly ${pct(T.slow)} slower over it` : ''}${T.warnMins ? `, and attacks show ${T.warnMins} minutes sooner` : ''}`;
// A pop-up the first time you're part of a patch of each size.
function patchNews() {
  const p = me(); if (!p || !S.pos) return;
  let best = null;
  for (const o of Object.values(S.outposts)) if (o.birds?.[p.id] > 0 && o.team === p.team) { const x = myPatch(p, o); if (x && x.count > (best?.count || 0)) best = x; }
  const T = tierOf(best?.count || 0); if (T.at <= (p.patchBest || 0)) return;
  p.patchBest = T.at; savePlayer();
  pop({ title: `${best.count} outposts joined up!`, sub: `On this patch, ${tierText(T)}.`, icon: '🗺️' });
  log(`Your team joined up ${best.count} outposts into one patch: ${tierText(T)}.`);
}
// What an outpost does for its team's ground, for its card.
function groundHtml(p, o) {
  if (!o.owner) return `<p class="note">🗺️ Take it and it spreads your team's colour over the ground around it.</p>`;
  const birds = stationedTotal(o), days = o.takenAt ? ((now() - o.takenAt) * speed()) / DAY : null, r = outpostSpread(birds, days);
  const x = ground().at(o), covers = `Spreads its colour about <b>${metres(Math.round(r / 10) * 10)}</b>`;
  if (o.team !== p.team) return `<p class="note">🗺️ ${covers}.${x?.team === o.team && x.count > 1 && ground().middle(o, o.team) ? ` It's in the safe middle of ${TEAMS[o.team].name} ground, so its birds fight ${pct(GROUND.middleBonus)} harder. Outposts nearer the edge are easier.` : ''}</p>`;
  const more = outpostSpread(birds + 4, days), tip = r < GROUND.max - 10 ? ` 4 more birds would make it ${metres(Math.round(more / 10) * 10)}.${days != null && days < GROUND.settleDays ? ' It also grows by itself over its first 3 days.' : ''}` : ' That\'s as far as it goes.';
  if (x?.team !== p.team) return `<h3>Territory</h3><p class="note alarm-note">${TEAMS[x?.team]?.name || 'Another'} colour covers this outpost, so it gets nothing from your team's ground. Send more birds or plant a banner nearby to push back.</p><p class="note">${covers}.${tip}</p>`;
  const T = tierOf(x.count), N = nextTier(x.count);
  return fold('Territory', x.count > 1 ? `Joined up with ${x.count - 1}` : 'On its own', `<p class="note">${covers}.${tip}</p>
    <p class="note">${x.count > 1 ? `Joined up with <b>${x.count - 1}</b> other${x.count === 2 ? '' : 's'}` : 'Not joined up with any others yet'}${T.at ? `: ${tierText(T)}` : ''}.${N ? ` Join ${N.at} in all and ${tierText(N)}.` : ''}${ground().middle(o, p.team) ? ` It's in the safe middle, so birds here fight ${pct(GROUND.middleBonus)} harder.` : ''}</p>`);
}
// Who holds the ground near you, as a bar.
function groundBar(p) {
  const at = S.pos || p.nests?.[0]; if (!at) return '';
  const by = ground().shares(at, p.team), list = Object.entries(by).sort((a, b) => (b[0] === p.team) - (a[0] === p.team) || b[1] - a[1]);
  const show = (x) => (x > 0 && x < 0.01 ? 'under 1%' : pct(x));
  return `<div class="ground-bar" aria-hidden="true">${list.map(([k, x]) => `<i style="width:${x * 100}%;background:${TEAMS[k].color}"></i>`).join('')}</div><small>${TEAMS[p.team].name}s hold ${show(by[p.team] || 0)} of the ground within ${metres(GROUND.scoreRadius)}${list.filter(([k]) => k !== p.team).map(([k, x]) => ` · ${TEAMS[k].name}s ${show(x)}`).join('')}</small>`;
}
// Where your birds can fly (REACH): from a nest, your waystations (they chain) and your team's great trees.
const canReach = (p, pos) => inReach(joinedSources(p, routeList(), now()), pos);
const canBuildAt = (p, pos) => inReach(reachSources(p, routeList(), now()), pos); // round any of your team's great trees too, joined up or not
const tooFarNote = `Too far for your birds. They can fly ${dist(REACH.nest1)} to ${dist(REACH.nest)} from a nest (more at higher nest levels), or ${dist(REACH.waystation)} from your team's waystations and great trees that join up with one of your nests (${dist(TREE.reach(4))} from stage 4 trees).`;
// Your team's great trees whose reach covers a spot.
const teamTreesAt = (team, pos) => structList().filter((t) => t.kind === 'tree' && t.team === team && distance(t, pos) <= TREE.radius(t.stage || 1));
const bestTree = (team, pos) => teamTreesAt(team, pos).reduce((a, t) => Math.max(a, t.stage || 1), 0);
// How much more a mine pays: the size of the patch it's in, plus a great tree nearby.
function placeBoost(p, o) {
  return 1 + tierOf(myPatch(p, o)?.count || 0).mine + TREE.mineBonus(bestTree(p.team, o));
}
// Defenders fight harder near their team's great tree, and in the safe middle of its ground.
const groundFight = (team, pos) => 1 + TREE.fightBonus(bestTree(team, pos)) + (ground().middle(pos, team) ? GROUND.middleBonus : 0);
// Outposts used to be mines or defence posts. Now every outpost is a mine, and defence comes from its upgrades.
function teamCover() { return 0; }
const structDefence = (st) => (st.kind === 'ambush' ? 0 : st.kind === 'tree' ? TREE.defence(st.stage || 1) : st.kind === 'tower' ? 2 * (st.level || 1) : st.kind === 'waystation' ? 4 : st.kind === 'post' ? POST.defence(st.level) : st.kind === 'scout' ? 3 : 2);
// Great trees you're helping (planted or tended), still standing. You can help at most TREE.helpMax at once.
function treesHelping(p) {
  const live = new Set(structList().filter((x) => x.kind === 'tree').map((x) => x.id));
  p.trees = (p.trees || []).filter((id) => live.has(id) || !S.structsLoaded);
  return p.trees.filter((id) => live.has(id));
}
const canHelpTree = (p, id) => treesHelping(p).includes(id) || treesHelping(p).length < TREE.helpMax;
function helpTree(p, id) { tried('tree'); if (!(p.trees || []).includes(id)) p.trees = [...(p.trees || []), id]; }
// A lookout post's name: the one its owner gave it, else the nearest named place.
const postName = (st) => st.name || (S.places ? spotName(st).replace(/^Park$/, 'Lookout post') : 'Lookout post');
const myPosts = (p) => structList().filter((x) => x.kind === 'post' && x.owner === p.id);
function structName(st) {
  if (st.kind === 'post' && st.owner === me()?.id) return postName(st);
  const who = st.ownerName ? `${st.ownerName}'s` : 'A';
  return st.kind === 'tree' ? `${TEAMS[st.team]?.name || ''} team ${STAGE_NAMES[st.stage || 1].toLowerCase()}` : `${who} ${STRUCTS[st.kind].name.toLowerCase()}`;
}
// Great tree spots: worked out from the park outlines on the map, at most every 10 seconds.
let seedsAt = null;
function updateSeeds(pos, force = false) {
  if (!force && seedsAt && now() - seedsAt.t < 10000 && distance(seedsAt, pos) < 15) return;
  seedsAt = { lat: pos.lat, lng: pos.lng, t: now() };
  let spots = [], wide = [];
  try {
    const parks = map.parks(), water = map.waterShapes(), trees = structList().filter((x) => x.kind === 'tree');
    const r = treeSpots(parks, pos, trees, water);
    spots = r.park ? r.spots.filter((x) => distance(x, pos) <= HUNT_FOUND) : []; // only revealed once you're right by one: finding them is a hunt
    wide = treeSpots(parks, pos, trees, water, 2000, 8).spots;     // for "Find great tree spots"
  } catch { /* map not ready */ }
  S.treeSpotsNear = wide;
  if (S.showSeeds) spots = [...spots, ...wide.filter((w) => !spots.some((x) => distance(x, w) < 5))];
  const sig = JSON.stringify(spots), had = JSON.stringify(S.seeds);
  S.seeds = spots;
  if (sig !== had) renderMarkers();
  if (S.sheet?.kind === 'build' && sig !== had) refreshSheet();
}

// Where a pigeon raid flies in from: as far away as birds fly in the warning time, so they arrive
// exactly when the warning runs out. The direction is fixed for each outpost.
function flightDistance(minutes) {
  let lo = 0, hi = 200000;
  for (let i = 0; i < 40; i++) { const mid = (lo + hi) / 2; if (travelMinutes(mid) < minutes) lo = mid; else hi = mid; }
  return lo;
}
function pigeonFrom(o, minutes) {
  const a = (hash(o.id + 'pigeons') % 360) * (Math.PI / 180), d = flightDistance(minutes);
  return { lat: o.lat + (Math.cos(a) * d) / 110540, lng: o.lng + (Math.sin(a) * d) / (111320 * Math.cos((o.lat * Math.PI) / 180)) };
}
// Pigeon raids on your outposts, as flights you can watch coming in.
function pigeonFlights() {
  const p = me(), t = now(), out = [];
  if (!p) return out;
  for (const rec of Object.values(S.outposts)) {
    const r = rec.pigeonRaid;
    if (!r || r.at < t || !(rec.owner === p.id || rec.birds?.[p.id] > 0)) continue;
    const o = outpostView(rec.id) || rec;
    const warn = ((PIGEON.warnMinutes + lookoutMinutes(p)) * 60e3) / speed();
    const depart = r.start || r.at - warn, realMins = ((r.at - depart) * speed()) / 60e3;
    out.push({ id: 'pg' + o.id + r.at, count: r.count, from: pigeonFrom(o, realMins), toPos: { lat: o.lat, lng: o.lng }, depart, arrive: r.at, pigeon: true });
  }
  return out;
}
const flightMarkers = new Map();
// Teammates' birds (see allies.js): the latest note from each, keyed by player.
const ALLY_VIEW = 15 * MILE; // metres from you or one of your nests; further off isn't worth drawing
function allyFlights(p) {
  const t = now(), eyes = [...(S.pos ? [S.pos] : []), ...p.nests];
  // A player's note is in each bigger square their birds are going to or from, and may be on the whole team's list too: the newest is right.
  const from = new Map(), seen = new Set();
  for (const by of [S.air || {}, ...(S.near?.values() || [])]) for (const [id, x] of Object.entries(by)) { const had = from.get(id); if (!had || x.sent > had.sent) from.set(id, { sent: x.sent, list: [...x.list] }); else if (x.sent === had.sent) had.list.push(...x.list); }
  return [...from.values()].flatMap((x) => x.list).filter((f) => !seen.has(f.id) && seen.add(f.id) && f.depart <= t && f.arrive > t && eyes.some((e) => distance(e, f.from) < ALLY_VIEW || distance(e, f.toPos) < ALLY_VIEW));
}
function gotAir(a) {
  const p = me(), off = S.store.clockOff || 0;
  if (a.from === p.id) { // my own, saved: keep only the newest (keys go up over time)
    if (S.airKey && S.airKey !== a.id) S.store.dropAlert(p.team, S.airKey < a.id ? S.airKey : a.id);
    if (!S.airKey || S.airKey < a.id) S.airKey = a.id;
    return;
  }
  const list = (Array.isArray(a.list) ? a.list : []).map((x) => unpackFlight(x, a.from, a.who, off)).filter(Boolean);
  if (list.every((f) => f.arrive < now() - HOUR / 6) && (a.sent || 0) - off < now() - HOUR / 6) S.store.dropAlert(p.team, a.id); // all long over
  if (!(S.air[a.from]?.sent > (a.sent || 0))) S.air[a.from] = { sent: a.sent || 0, list };
  renderFlights();
}
// Teammates' notes for one bigger square of the map (null when we've stopped watching it).
function gotNear(big, notes) {
  const p = me(), off = S.store.clockOff || 0, air = {}; S.near ||= new Map(); S.nearRead ||= new Set();
  if (!notes || !p) { S.near.delete(big); return; }
  for (const [id, a] of Object.entries(notes)) {
    if (!a) continue;
    if (a.kind === 'seen') {
      if (a.at < now() - HOUR / 6) S.store.dropNear(p.team, big, id); // old: tidy it away
      else if (a.from !== p.id && !S.nearRead.has(id)) { S.nearRead.add(id); gotSeen(a); }
      continue;
    }
    const list = (Array.isArray(a.list) ? a.list : []).map((x) => unpackFlight(x, a.from, a.who, off)).filter(Boolean);
    if (list.every((f) => f.arrive < now() - HOUR / 6) && (a.sent || 0) - off < now() - HOUR / 6) S.store.dropNear(p.team, big, id); // all long over
    else if (a.from !== p.id) air[a.from] = { sent: a.sent || 0, list };
  }
  S.near.set(big, air); renderFlights();
}
// Leave a note of my flights in each bigger square they start or end in, for teammates near there. False if the server won't have them.
async function shareNear(p, list, t) {
  const by = new Map(), off = S.store.clockOff || 0;
  for (const f of list) {
    const x = packFlight(f.lead ? f : { ...f, lead: leadOf(p, f) }, { secrets: p.secrets || [], off, salt: p.mist }), q = x[4];
    for (const c of new Set([bigOf(q[0][0], q[0][1]), bigOf(q[q.length - 1][0], q[q.length - 1][1])])) by.set(c, [...(by.get(c) || []), x]);
  }
  const old = (S.nearMine || []).filter((c) => !by.has(c)), note = (l) => ({ kind: 'air', at: roughly(t + off), sent: roughly(t + off), who: p.name, list: l });
  S.nearMine = [...by.keys()];
  for (const c of old) S.store.postNear(p.team, c, `air-${p.id}`, null);
  return (await Promise.all([...by].map(([c, l]) => S.store.postNear(p.team, c, `air-${p.id}`, note(l))))).every(Boolean);
}
// Tell the team when my flights change. Ones that simply landed need no telling: every phone knows when they're due.
function shareAir(p, t) {
  if (t - (S.airAt || 0) < 2000) return;
  const list = (p.flights || []).filter((f) => sharable(f, t)), told = S.airTold || new Map(), ids = new Map(list.map((f) => [f.id, f.arrive]));
  const fresh = list.some((f) => told.get(f.id) !== f.arrive), cut = [...told].some(([id, arr]) => !ids.has(id) && arr > t + 3000);
  if (!fresh && !cut) { if (!list.length && S.airKey) { S.store.dropAlert(p.team, S.airKey); S.airKey = null; } if (!list.length) { S.airTold = new Map(); shareSky(p, [], t); if (S.nearMine?.length) shareNear(p, [], t); } return; }
  S.airAt = t; S.airTold = ids; p.mist ||= uid() + uid(); // private: decides the pretend spot others see in place of each nest (allies.js)
  const off = S.store.clockOff || 0;
  // Only teammates near them are told. If the server's rules are from before that was possible, the whole team is.
  // (No birds left in the air still has to be told the way the last lot were.) at is in the past, so versions of the game from before
  // this quietly skip it.
  shareNear(p, list, t).then((ok) => { if (ok && (list.length || !S.airKey)) { if (S.airKey) { S.store.dropAlert(p.team, S.airKey); S.airKey = null; } } else S.store.postAlert(p.team, { kind: 'air', lat: 0, lng: 0, at: roughly(t) - 60e3, sent: roughly(t + off), who: p.name, list: list.map((f) => packFlight(f.lead ? f : { ...f, lead: leadOf(p, f) }, { secrets: p.secrets || [], off, salt: p.mist })) }); });
  shareSky(p, list, t);
}
// What other teams get: the mile next to where each flight is going to or leaving, left in the squares of the map it crosses.
const HIDDEN_KINDS = new Set(['rookery', 'post', 'waystation', 'secret', 'ambush']);
function shareSky(p, list, t) {
  const off = S.store.clockOff || 0, by = new Map(), hide = [...p.nests, ...structList().filter((x) => x.team === p.team && HIDDEN_KINDS.has(x.kind))];
  for (const f of list) {
    const x = packRival({ ...f, lead: leadOf(p, f) }, { hide, off, salt: p.mist }); if (!x || x[4][x[4].length - 1][2] <= t + off) continue;
    for (const c of rivalCells(x, cellOf)) by.set(c, [...(by.get(c) || []), x]);
  }
  for (const c of S.skyCells || []) if (!by.has(c)) S.store.postSky(c, null);
  for (const [c, l] of by) S.store.postSky(c, { lat: l[0][4][0][0], lng: l[0][4][0][1], team: p.team, who: p.name, until: Math.max(...l.map((x) => x[4][x[4].length - 1][2])), list: l });
  S.skyCells = [...by.keys()];
}
// Rivals' notes for one square of the map (null when it's no longer being watched).
function gotSky(cell, notes) {
  const off = S.store.clockOff || 0; S.sky ||= new Map();
  const list = [];
  for (const [uid, a] of Object.entries(notes || {})) {
    if (!a || uid === S.meId || !TEAMS[a.team]) continue;
    if (!(a.until - off > now() - HOUR / 6)) { S.store.dropSky(cell, uid); continue; } // long over
    for (const x of Array.isArray(a.list) ? a.list : []) { const f = unpackFlight(x, uid, a.who, off); if (f) list.push({ ...f, id: 'rv' + f.id, ally: false, rival: true, team: a.team }); }
  }
  if (list.length) S.sky.set(cell, list); else S.sky.delete(cell);
}
// Other teams' birds, real players' and NPCs', are only seen while they're where you have eyes: the same places you can see
// outposts (see seenNow), and under your scouts.
function rivalFlights(p) {
  const t = now(), seen = new Map();
  for (const l of S.sky?.values() || []) for (const f of l) if (f.team !== p.team && f.depart <= t && f.arrive > t) seen.set(f.id, f);
  for (const f of npcs.flights()) if (f.team !== p.team) seen.set(f.id, { ...f, rival: true });
  if (!seen.size) return [];
  const scouts = (p.flights || []).filter((f) => f.scout).map((f) => ({ ...flightAt(f, t), r: t >= f.scout.cFrom && t <= f.scout.cTo ? SCOUTS.circleR * (f.scout.sight || 1) : pathR(f.scout) }));
  return [...seen.values()].filter((f) => { const at = flightAt(f, t); return dbg('seeAll') || seenNow(at) || scouts.some((s) => distance(s, at) <= s.r); });
}
const allyIcon = (f) => (f.purpose === 'scout' ? '🔭 ' : f.loaded ? '📦 ' : '');
const rivalLabel = (f) => `${f.npc ? '' : allyIcon(f)}${esc(f.name)}`; // whose they are, not how many
const allyLabel = (f) => `${allyIcon(f)}${esc(f.name)}${f.purpose === 'scout' ? '' : ` ${f.count}`}`;
// What one of your flights is doing: [icon, title], the title as HTML.
function flightTitle(p, f) {
  const toNest = p.nests.find((n) => n.id === f.target?.id), nestTo = toNest ? esc(nestName(toNest, p.nests.indexOf(toNest))) : '', spot = f.target?.type === 'struct' ? esc(f.target.name || 'a structure') : esc(outpostView(f.target?.id)?.name || f.target?.name || 'an outpost');
  return f.purpose === 'mob' ? ['⚔️', f.target?.id === 'king' ? 'Attacking the Pigeon King' : `Attacking the mob at ${esc(f.target?.name || 'an outpost')}`] : f.sky ? ['🕊️', 'In a sky battle'] : f.purpose === 'roost' ? ['👑', f.squad ? 'Flying back to the Rebel Roost' : 'Going to the Rebel Roost'] : f.purpose === 'ambush' ? ['🌩', `Ambush near ${esc(f.target?.name || 'a spot')}`] : f.purpose === 'haul' ? ['📦', `Convoy to ${esc(f.target?.name || 'an outpost')}`] : f.load ? ['📦', 'Convoy flying home'] : f.purpose === 'scout' ? ['🔭', 'Scout'] : f.purpose === 'migrate' ? ['🪺', `Moving to ${nestTo || 'another nest'}`]
    : f.purpose === 'return' ? ['🪺', `Flying home${nestTo ? ` to ${nestTo}` : ''}`] : f.purpose === 'attack' ? ['⚔️', `Attacking ${spot}`] : ['🐦', `Going to ${spot}`];
}
// ---------- the Pigeon King (king.js) ----------
const kingsNow = (p) => (p ? [...(p.kingTest ? [p.kingTest] : []), ...[...S.kings.values()].flatMap((l) => Object.values(l)).filter((k) => !p.kings?.[k.id]?.over && (p.kings?.[k.id] || kingStage(k, now()) < STAGES.length))] : []);
const kingOf = (p, id) => kingsNow(p).find((k) => k.id === id) || null;
const kingGone = (p, id) => !kingOf(p, id) && !kingPending(p, id);
const foesOf = (k) => [foeOf(k, 'king'), ...guardsLeft(k), ...mobsLeft(k)].filter(Boolean); // everyone there is to fight, him first
const foeName = (m) => (m.boss ? 'The Pigeon King' : m.guard ? 'Royal Guards' : SORTS[m.sort]?.name || 'Pigeon mob');
const nBirds = (n) => `${n} bird${n === 1 ? '' : 's'}`;
// Shared events: S.kings = Map(square -> { [id]: event }), for the squares round you and your nests, and any where you've joined in.
const kingT = () => now() + (S.store.clockOff || 0); // the server's clock, so a phone with the wrong time can't bring a wave down early
const kingStage = (k, t) => kingStep(k, k.sq ? t + (S.store.clockOff || 0) : t);
const myKing = (p, k) => (k.sq ? ((p.kings ||= {})[k.id] ||= { sq: k.sq, end: kingEnds(k) }) : k); // your own part in it
const partOf = (p, k) => (k.sq ? p?.kings?.[k.id] || null : k); // the same, only to look at
const kingNow = (k) => (k.sq ? kingT() : now());
// Anyone you can send a squad at: the King, a mob, or the guards on a cage.
const foeAt = (p, k, id) => (!k ? null : id?.startsWith('cage:') ? cageOf(k, partOf(p, k), id) : foeOf(k, id));
function watchKings(p) {
  if (!S.store.shared) return;
  const sqs = [...new Set([...(S.pos ? squaresRound(S.pos) : []), ...p.nests.flatMap(squaresRound), ...Object.values(S.outposts || {}).filter((o) => o?.owner === p.id).map((o) => kingSq(o.lat, o.lng)), ...Object.values(p.kings || {}).filter((m) => !m.over).map((m) => m.sq), ...(Array.isArray(KING_AREAS) ? KING_AREAS : [])])].filter((sq) => testTools() || openIn(sq)).sort(), key = sqs.join();
  if (S.kingKey === key) return;
  S.kingKey = key;
  S.store.onKings(sqs, (sq, list) => {
    const all = Object.entries(list || {}).filter(([, k]) => testTools() || !k.test), sky = ([id]) => id.endsWith(RAID_TAIL); // only testers see test events
    if (list) { S.kings.set(sq, Object.fromEntries(all.filter((x) => !sky(x)))); S.raids.set(sq, Object.fromEntries(all.filter(sky).map(([id, r]) => [id.slice(0, -RAID_TAIL.length), r]))); } else { S.kings.delete(sq); S.raids.delete(sq); }
    renderMarkers(); if (['roost', 'mob', 'flock'].includes(S.sheet?.kind)) refreshSheet(); if (inTown() && me()) overview.refresh(townData());
  });
}
// ---- the timetable: events that start by themselves ----
const openIn = (sq) => kingOn(sq) || (QS.has('emu') && QS.has('kings')); // ?emu&kings: switched on everywhere, on the practice server
const spot2 = (n) => `${n.lat.toFixed(2)},${n.lng.toFixed(2)}`;
// Leave a mark by your nearest town, once every three days, and see whether an event is due there.
async function kingClock(p) {
  if (!S.store.shared || !p.nests[0] || !(testTools() || squaresRound(p.nests[0]).some(openIn)) || S.kingClock > now()) return;
  S.kingClock = now() + 5 * 60e3; // so a busy map service isn't asked over and over
  const home = p.nests[0], t = kingT();
  let f = p.folk; if (!f || f.by !== spot2(home)) { const at = await townNear(home.lat, home.lng); if (!at) return; p = me(); f = p.folk = { key: f?.key || uid() + uid(), by: spot2(home), ...at }; }
  const sq = kingSq(f.lat, f.lng);
  if (!(f.at > t - 3 * DAY)) { await S.store.putFolk(sq, f.key, { town: f.town, lat: f.lat, lng: f.lng, at: t }); f.at = t; savePlayer(); }
  const n = roundOf(t), start = roundStart(n);
  if (!openIn(sq) || (kingOn(sq) && start < KING_FROM) || t > start + LATEST * HOUR) return;
  if (!S.kings.has(sq)) { S.kingClock = now() + 2000; return; } // just opened: look again as soon as this square's events have arrived
  if (S.kings.get(sq)[roundId(sq, n)]) return;
  await setUpKing(sq, roundId(sq, n), start);
}
// Set an event up for everyone in a square: pick the town and the outposts, then hand it to the server. If another phone got there first, theirs stands.
async function setUpKing(sq, id, start, more = {}) {
  const at = KING_TOWNS[id] || pickTown(await S.store.getFolk(sq), id, kingT()); if (!at) return null;
  const spots = pickSpots(await placesIn(at, MOB.range), at, id); if (spots.length < 6) return null;
  const k = { ...makeKing(id, at, at.town, start, spots), test: false, sq, ...more };
  for (const [old, x] of Object.entries(S.kings.get(sq) || {})) if (kingEnds(x) < now() - (x.test ? 7 : 60) * DAY) for (const id of [old, old + RAID_TAIL]) S.store.txKing(sq, id, () => null).catch(() => {}); // long finished
  return S.store.txKing(sq, id, (cur) => (cur ? undefined : k));
}
// Is it any use to you? Near you or a nest, or your birds can get there, or you've joined in. Others are listed, but not announced.
const kingNear = (p, k) => !!p.kings?.[k.id]?.did || !k.sq || [S.pos, ...p.nests].some((n) => n && distance(n, k) < 30000) || p.nests.some((n) => canFlyFrom(p, n, roostSpot(k)));
// ---- the truce ----
// The event whose truce covers a spot at a time, or null. real: leave out test events, for things that would touch other players' birds.
const truceAt = (at, t = now(), real = false) => kingsNow(me()).find((k) => !(real && k.test) && truced(k, at, t + (k.sq ? S.store.clockOff || 0 : 0))) || null;
const truceSay = (k) => `There's a truce near ${k.name} until ${dayClock(kingEnds(k)).replace('Today ', '')}, or until the Pigeon King is beaten`;
// Instead of an attack button. mins: how long the flight is, as birds landing after it ends are free to go.
function truceHtml(p, at, mins) {
  const k = truceAt(at, now() + mins * 60e3); if (!k) return '';
  return `<h3>🤝 Truce</h3><p class="note">${esc(truceSay(k))}. All four teams are fighting him together, so nobody can attack each other's places here.</p><button class="def-link" data-act="roost-open" data-id="${esc(k.id)}"><span class="ui-ic">👑</span><span><b>Fight the pigeons instead</b><small>Open the Rebel Roost</small></span><i>›</i></button>`;
}
// ---- the pigeon-free week ----
const beatenKings = (p = me()) => [p?.calmTest, ...[...S.kings.values()].flatMap((l) => Object.values(l))].filter((k) => k?.beaten);
const kingClockAt = (k, t) => t + (k.sq ? S.store.clockOff || 0 : 0);
// The beaten event keeping pigeons away from a spot at a time, or null.
const calmAt = (at, t = now()) => beatenKings().find((k) => calmed(k, at, kingClockAt(k, t))) || null;
const calmLeft = (k) => timeLeft(calmEnds(k) - kingClockAt(k, now())).replace(/ 0 (h|min)$/, '');
// When the last quiet spell at a spot finished (0: none), so pigeons don't all pile in the moment it does.
const calmOver = (at, t) => Math.max(0, ...beatenKings().filter((k) => inCalm(k, at)).map((k) => calmEnds(k) - kingClockAt(k, 0)).filter((e) => e <= t));
// Just opened, and the events here haven't arrived yet: hold the pigeons until we know.
const calmUnknown = (at) => { const sq = kingSq(at.lat, at.lng); return S.store.shared && (testTools() || openIn(sq)) && !S.kings.has(sq) && now() - BOOT < 60e3; };
function calmCards(p) {
  const mine = Object.values(S.outposts || {}).filter((o) => o?.owner === p.id);
  return beatenKings(p).filter((k) => calmEnds(k) > kingClockAt(k, now()) && [S.pos, ...p.nests, ...mine].some((n) => n && inCalm(k, n))).slice(0, 2)
    .map((k) => `<p class="note">🛡️ <b>No pigeon attacks around ${esc(k.name)}</b> for another ${calmLeft(k)}, because the Pigeon King was beaten there. Other teams can still attack.</p>`).join('');
}
// Have we joined in an event that hasn't arrived from the server yet? Its birds stay put until we know. Not for ever, though.
function kingPending(p, id) { const m = p.kings?.[id]; return !!m && !m.over && !S.kings.has(m.sq) && (now() < m.end || now() - BOOT < 60e3); }
// Let everyone's record catch up with the clock. Whoever's phone notices first does it.
function pushKing(k) {
  if ((S.kingBusy ||= new Map()).get(k.id) > now()) return;
  S.kingBusy.set(k.id, now() + 10e3);
  S.store.txKing(k.sq, k.id, (cur) => (cur ? advance(cur, kingT(), landsWith(k, raidOf(k), kingT())) || undefined : null)).then(() => S.kingBusy.delete(k.id)).catch(() => {});
}
// All your birds based at an event's Roost: ready, bruised, or out with a squad.
const basedAt = (p, k) => roostAt(p, k.id) + (p.hurt || []).filter((h) => h.king === k.id).reduce((a, h) => a + h.n, 0) + (p.flights || []).filter((f) => f.squad === k.id && (f.roost || f.purpose === 'roost')).reduce((a, f) => a + f.count, 0);
// Let everyone else's Roost page know how many you have there. A moment's wait, so a few changes together go up as one.
function shareRoost(p, k) {
  const n = basedAt(p, k), at = (S.roostSaid ||= new Map()); if ((k.who?.[p.id]?.b || 0) === n || (!n && !k.who?.[p.id]) || at.get(k.id) > now()) return;
  at.set(k.id, now() + 5e3);
  S.store.txKing(k.sq, k.id, (cur) => (!cur ? null : countKing(cur, p, n) ? cur : undefined)).catch(() => {});
}
function kingTick(p, t) {
  watchKings(p); kingClock(p).catch(() => {}); kingBarTick(); skyWorld();
  for (let k of kingsNow(p)) {
    if (k.sq) { if (advance(k, kingT())) { pushKing(k); continue; } } else k = p.kingTest = advance(k, t, landsWith(k, k.raid, t)) || k;
    raidTick(p, k);
    const mine = myKing(p, k), i = kingStage(k, t); if (k.sq && i < STAGES.length) shareRoost(p, k);
    if (mine.said === i) continue;
    mine.said = i;
    const near = i >= STAGES.length || kingNear(p, k), see = () => openSheet('roost', { id: k.id });
    if (near && k.sq && i < 4) pop({ title: i ? `Pigeon mobs near ${k.name}!` : 'The Pigeon King is coming!', sub: i ? `${STAGES[i].say}${i === 1 ? ' The truce has begun.' : ''} Tap to join in.` : `He's heading for ${k.name}. The first mobs land ${dayClock(stageAt(k, 1))}. Tap to send birds to the Rebel Roost.`, icon: '👑', tap: see });
    if (near && k.sq && i === 4) pop({ title: 'The Pigeon King has landed!', sub: `He's at ${k.boss ? k.boss.spot.name : k.name}. Tap to join the fight.`, icon: '👑', tap: see });
    if (!near) { /* too far off to be news */ } else if (i === STAGES.length - 1 && k.boss) log(`The Pigeon King has landed at ${k.boss.spot.name}! Everyone attack!`, !!k.sq);
    else if (i < STAGES.length) log(i ? `${STAGES[i].name}. ${STAGES[i].say}` : `The Pigeon King is heading for ${k.name}! The Rebel Roost is open.`, !!k.sq); // quiet: the pop-up says it
    else {
      if (k.sq) mine.over = 1; else p.kingTest = null;
      if (p.roosts?.[k.id]) p.roosts = { ...p.roosts, [k.id]: { ...p.roosts[k.id], end: kingEnds(k) } };
      kingOver(p, { ...k, did: mine.did }); if (['roost', 'mob', 'flock'].includes(S.sheet?.kind)) closeSheet();
    }
    savePlayer(true); renderMarkers(); if (inTown()) overview.refresh(townData());
  }
  for (const [id, m] of Object.entries(p.kings || {})) if (S.kings.has(m.sq) && !S.kings.get(m.sq)[id] || (m.over && m.end < t - 60 * DAY)) delete p.kings[id]; // called off, or long gone
  // Bruised birds that have had their rest.
  if (p.hurt?.some((h) => h.until <= t && (!h.king || kingOf(p, h.king)))) {
    for (const h of p.hurt) if (h.until <= t) { const k = h.king && kingOf(p, h.king); if (k) addRoost(p, k, h.nest, h.n); else if (!h.king) (p.nests.find((n) => n.id === h.nest) || p.nests[0]).birds += h.n; }
    p.hurt = p.hurt.filter((h) => h.until > t || (h.king && !kingOf(p, h.king))); savePlayer(true); renderHud(); renderMarkers();
  }
  guardTick(p); champTick(p);
  for (const b of royalsOf(p)) if (b.roost && kingGone(p, b.roost.id)) { royalHome(p, b); savePlayer(true); }
  // Over (or called off): everyone goes home, from the moment it ended, even if the game was closed then.
  for (const h of (p.hurt || []).filter((x) => x.king && kingGone(p, x.king))) p.roosts = { ...(p.roosts || {}), [h.king]: { ...(p.roosts?.[h.king] || h.at), birds: { ...p.roosts?.[h.king]?.birds, [h.nest]: (p.roosts?.[h.king]?.birds?.[h.nest] || 0) + h.n } } };
  if (p.hurt?.length) p.hurt = p.hurt.filter((h) => !h.king || !kingGone(p, h.king));
  for (const [id, r] of Object.entries(p.roosts || {})) if (kingGone(p, id)) { roostHome(p, id, null, Math.max(0, t - (r.end || t))); savePlayer(true); renderFlights(); renderHud(); }
}
// The event is over: pay everyone who helped for what they did, win or lose.
function kingOver(p, k) {
  skyPay(p, k); S.fought = now();
  const r = kingPay(k), e = Math.round(effortOf(k)), won = !!k.beaten, there = won && k.did?.here > 0;
  const part = k.sq ? p.kings?.[k.id] : k, left = carried(part); if (left) tradeLoot(p, k, part, left); // whatever you were still carrying
  if (won && !k.sq) p.calmTest = { name: k.name, lat: k.lat, lng: k.lng, beaten: k.beaten, test: true };
  if (there) { if (k.test) p.crownTest = (p.crownTest || 0) + 1; else stat('crown'); }
  log(won ? `The Pigeon King has been chased out of ${k.name}!` : `The Pigeon King got away from ${k.name}. Better luck next time.`, !!r);
  const quiet = () => {
    if (!won || ![...p.nests, ...Object.values(S.outposts || {}).filter((o) => o?.owner === p.id)].some((n) => inCalm(k, n))) return;
    const span = k.test ? `${CALM.testHours} hour (it's a week in real events)` : 'a whole week';
    log(`No pigeon attacks around ${k.name} for ${span}.`, true); pop({ title: 'The pigeons have fled!', sub: `The Pigeon King was beaten at ${k.name}, so no pigeons will attack your outposts around there for ${span}.`, icon: '🛡️' });
  };
  if (!r) return quiet();
  giveReward(r); gainXp(won ? 200 : 60);
  if (!e) { pop({ title: won ? 'The Pigeon King is beaten!' : 'The Pigeon King got away', sub: `Thank you for helping to build up the Roost.${won ? ' Fight next time too, and you win a Royal Egg.' : ''}`, r, icon: '👑' }); return quiet(); }
  pop({ title: won ? 'The Pigeon King is beaten!' : 'The Pigeon King got away', sub: `Your effort: ${e + Math.round(k.did?.aid || 0)}.${there ? ' You were there in person, so it counts towards Crownbreaker.' : won ? ' Fight in person next time to become a Crownbreaker.' : ' You still get a share for helping.'}`, r, icon: '👑' });
  if (won) { // it counts towards the statue wherever you helped from
    const had = statueTier(p); if (k.test) p.kingsTest = (p.kingsTest || 0) + 1; else stat('kings');
    const i = statueTier(p); if (i > had) pop({ title: had ? `Your statue is now ${STATUES[i - 1].name.toLowerCase()}!` : 'You\'ve won a statue!', sub: `The Pigeon King, in ${STATUES[i - 1].name.toLowerCase()}. It's standing by the gate at all your nests.`, icon: '👑', tap: () => openSheet('kshop') });
  }
  // Each group of Royal Guards you helped to beat may drop a free re-roll, and gives a few coins if it doesn't. Win or lose, they were beaten.
  const guards = Object.keys(k.did?.guards || {}).filter((id) => k.mobs?.[id]?.left <= 0), tokens = guards.filter((id) => dropsToken(k.id, id, p.id)).length;
  if (tokens) { addTokens(p, tokens, k.test); pop({ title: tokens === 1 ? 'A re-roll token!' : `${tokens} re-roll tokens!`, sub: `Dropped by the Royal Guards. Each one rolls a Royal Bird's stat again for free, in the Aviary.`, icon: '🎲', tap: () => openSheet('aviary') }); }
  const coins = coinsFor(k) + (guards.length - tokens) * COINS.guard; if (k.test) p.coinsTest = pretendOf(p) + coins; else p.coins = coinsOf(p) + coins;
  if (coins) pop({ title: `${coins} King's Coins!`, sub: 'Spend them in the King\'s shop. Tap to see what\'s in stock.', icon: coinPic(36), tap: () => openSheet('kshop') });
  // Royal Eggs: one for helping to win and one for being there. Being there, or helping to beat any Royal Guards, makes them better ones.
  if (won) {
    const sp = royalOf(k.id), n = there ? 2 : 1, good = there || guards.length > 0;
    addEggs(p, Array.from({ length: n }, () => ({ id: uid(), sp, m: 0, ...(good ? { good: 1 } : {}), ...(k.test ? { test: 1 } : {}) })));
    pop({ title: `${n} Royal Egg${n === 1 ? '' : 's'}!`, sub: `The ${ROYALS[sp].name.toLowerCase()} is free. Put an egg in a nest and walk ${ROYAL.walk / 1000} km to hatch it.`, icon: eggPic({ good }, 36), tap: () => openSheet('aviary') });
  }
  quiet();
}
// Birds leave the Roost for the nests they came from. late: how long ago they really set off.
function roostHome(p, id, nestId, late = 0) {
  const r = p.roosts?.[id]; if (!r) return 0;
  const had = new Set((p.flights || []).map((f) => f.id)); let n = 0;
  for (const [nest, k] of takeRoost(p, id, nestId)) { if (nest === FREED) { if (nestId || late || kingGone(p, id)) continue; p.roosts = { ...p.roosts, [id]: { ...r, birds: { [FREED]: k } } }; continue; } returnHome(k, { ...roostSpot(r), id }, nest); n += k; }
  if (late) for (const f of p.flights) if (!had.has(f.id)) { f.depart -= late; f.arrive -= late; f.stops = (f.stops || []).map((x) => ({ ...x, arr: x.arr - late, dep: x.dep - late })); }
  if (n) log(`${nBirds(n)} flying home from the Rebel Roost.`);
  return n;
}
function landRoost(p, f) {
  const k = kingOf(p, f.target.id);
  if (!k || kingStage(k, now()) >= STAGES.length) { returnHome(f.count, f.toPos, f.fromId); return log('The Pigeon King had already gone, so your birds are flying home.'); }
  const sore = Math.min(f.count, f.hurt || 0);
  if (f.count > sore) addRoost(p, k, f.fromId, f.count - sore);
  if (sore) restBirds(p, f.fromId, sore, k);
  renderMarkers();
  if (!f.squad) log(`${nBirds(f.count)} landed at the Rebel Roost.`);
}
function kingCards(p) {
  const far = (k) => Math.min(...[S.pos, ...p.nests].filter(Boolean).map((n) => distance(n, k)));
  return kingsNow(p).sort((a, b) => far(a) - far(b)).slice(0, 3).map((k) => { const i = kingStage(k, now()), n = roostAt(p, k.id); return i >= STAGES.length ? '' : `<button class="def-link" data-act="roost-open" data-id="${esc(k.id)}"><span class="ui-ic">👑</span><span><b>The Pigeon King${k.sq ? ` near ${esc(k.name)}` : ''}</b><small>${STAGES[i].name} · ${n ? `${nBirds(n)} at the Roost` : 'send birds to the Roost'}</small></span><i>›</i></button>`; }).join('');
}
// Whose birds are at the Roost: a total for each team, and each player on your own team. Rivals' own numbers are left out, as they'd show whose nests are empty.
function roostCrowd(p, k) {
  const n = basedAt(p, k), all = [...(k.sq ? helpers(k).filter((w) => w.id !== p.id) : []), { id: p.id, n: p.name, t: p.team, b: n }].filter((w) => w.b > 0).sort((a, b) => b.b - a.b);
  if (!all.length) return '<h3>Everyone at the Roost</h3><p class="note">No birds yet. Yours could be the first!</p>';
  const sum = (l) => l.reduce((a, w) => a + w.b, 0), teams = Object.entries(TEAMS).map(([t, d]) => ({ t, d, l: all.filter((w) => w.t === t) })).filter((x) => x.l.length).sort((a, b) => sum(b.l) - sum(a.l)), mates = all.filter((w) => w.t === p.team), top = mates.filter((w, i) => i < 20 || w.id === p.id);
  return `<h3>Everyone at the Roost</h3><p class="note"><b>${nBirds(sum(all))}</b> from ${all.length} player${all.length === 1 ? '' : 's'}${k.sq ? '' : '. A test event just for you only has yours'}.</p>
  <div class="rc-teams">${teams.map((x) => `<div style="--c:${x.d.color}">${teamLogo(x.t, 26)}<b>${fmt(sum(x.l))}</b><small>${esc(x.d.name)} · ${x.l.length} player${x.l.length === 1 ? '' : 's'}</small></div>`).join('')}</div>
  ${mates.length ? `<p class="rb-h rc-h">Your team</p><ul class="olist">${top.map((w) => `<li style="--c:${TEAMS[w.t].color}" class="king-who"><span class="ot"><b>${esc(w.n)}${w.id === p.id ? ' (you)' : ''}</b></span><small>${nBirds(w.b)}</small></li>`).join('')}</ul>${mates.length > top.length ? `<p class="note">And ${mates.length - top.length} more.</p>` : ''}` : ''}`;
}
// Everyone who has joined in, whatever their team. The ten who've done the most, and you.
function kingHelp(p, k) {
  const all = helpers(k), top = all.filter((w, i) => i < 10 || w.id === p.id);
  if (!all.length) return '<h3>Who\'s helping</h3><p class="note">Nobody yet. Send birds to the Roost to be the first.</p>';
  return `<h3>Who's helping</h3><p class="note">${all.length} player${all.length === 1 ? '' : 's'} (${Object.entries(TEAMS).map(([t, d]) => [all.filter((w) => w.t === t).length, d.name]).filter(([n]) => n).map(([n, name]) => `${esc(name)} ${n}`).join(', ')}). More pigeons come when more players help.</p>
  <ul class="olist">${top.map((w) => `<li style="--c:${TEAMS[w.t]?.color || '#7c3aed'}" class="king-who"><span class="ot"><b>${all.indexOf(w) + 1}. ${esc(w.n)}${w.id === p.id ? ' (you)' : ''}</b></span><small>${w.e ? `${w.e} effort` : 'not fought yet'}</small></li>`).join('')}</ul>`;
}
function roostSheet() {
  const p = me(), t = now(), k = kingOf(p, S.sheet.id), i = k ? kingStage(k, t) : STAGES.length;
  if (i >= STAGES.length) return '<div class="head" style="--c:#7c3aed"><h2>Rebel Roost</h2></div><p>The Pigeon King has gone, and the Roost has closed.</p>';
  const at = roostSpot(k), here = S.pos ? distance(S.pos, k) : null, mine = Object.entries(p.roosts?.[k.id]?.birds || {}).filter(([, n]) => n > 0), total = roostAt(p, k.id);
  const air = (p.flights || []).filter((f) => f.squad === k.id || (f.purpose === 'roost' && f.target?.id === k.id)).sort((a, b) => a.arrive - b.arrive), coming = air.reduce((a, f) => a + f.count, 0);
  const nameOf = (id) => { const n = p.nests.find((x) => x.id === id); return n ? esc(nestName(n, p.nests.indexOf(n))) : id === FREED ? 'Freed birds' : 'An old nest'; };
  const rows = mine.map(([id, n]) => { const nest = p.nests.find((x) => x.id === id); return `<li class="ok"><span class="ot"><b>${nameOf(id)}</b><small>${nBirds(n)}${nest && nestStrength(nest) > 1 ? ` · ${Math.round((nestStrength(nest) - 1) * 100)}% stronger from its Training Perch` : id === FREED ? ' · helping until he goes' : ''}</small></span>${id === FREED ? '' : `<button class="mini" data-act="roost-home" data-nest="${esc(id)}">Call home</button>`}</li>`; }).join('');
  // Where every one of your birds at the event is: ready to fight, bruised and resting, or in the air.
  const sore = (p.hurt || []).filter((h) => h.king === k.id).sort((a, b) => a.until - b.until), nSore = sore.reduce((a, h) => a + h.n, 0);
  const soreRows = sore.map((h) => `<li class="low"><span class="ot"><b>${nBirds(h.n)}</b><small>from ${nameOf(h.nest)}</small></span><b class="fly-t">${countdown(h.until - t)}</b></li>`).join('');
  const airRows = air.map((f) => { const bad = Math.min(f.count, f.hurt || 0);
    const [what, sub] = f.sky ? ['In a sky battle', `${nBirds(f.count)}${bad ? `, ${bad} bruised` : ''}`] : f.purpose === 'mob' ? [`Attacking ${esc(f.target.name)}`, `${nBirds(f.count)}, ${f.roost ? 'from the Roost' : `from ${nameOf(f.fromId)}`}`]
      : f.purpose === 'roost' && !f.squad ? ['On the way here', `${nBirds(f.count)}, from ${nameOf(f.fromId)}`] : [f.purpose === 'roost' ? 'Back from a fight' : 'Flying home from a fight', `${nBirds(f.count)}${bad ? `, ${bad} bruised` : ''}`];
    return `<li class="ok"><span class="ot"><b>${what}</b><small>${sub}</small></span><b class="fly-t">${countdown(f.arrive - t)}</b></li>`; }).join('');
  const birdsBlock = !rows && !soreRows && !airRows ? '' : `<h3>Your birds</h3>
  ${rows ? `<p class="rb-h rb-ready">Ready to fight: ${total}</p><ul class="olist">${rows}</ul>${mine.filter(([id]) => id !== FREED).length > 1 ? '<button class="ghost" data-act="roost-home">Call them all home</button>' : ''}` : '<p class="note">None ready to fight from the Roost right now.</p>'}
  ${soreRows ? `<p class="rb-h rb-hurt">Bruised: ${nSore}</p><ul class="olist">${soreRows}</ul>` : ''}
  ${airRows ? `<p class="rb-h rb-out">Out: ${coming}</p><ul class="olist">${airRows}</ul>` : ''}`;
  let send = '<p class="note">No birds at home right now.</p>';
  if (homeBirds(p) > 0) {
    if (!p.nests.some((n) => canFlyFrom(p, n, at))) send = `<p class="note">Your birds can't reach it yet. They need waystations joined to one of your nests that get within ${dist(at.gap)} of it.</p>`;
    else { const fly = flyFrom(p, at); send = fly.blocked ? '<p class="note">The nests that can reach it have no birds at home right now.</p>' : `${fly.html}${countPicker(fly.from.birds)}${royalPick(p, fly.from.id)}<button class="go" data-act="roost-send">Send ${S.sheet.count} · ${mins(fly.flight)}</button>`; }
  }
  const list = [...STAGES.map((s, j) => [s.name, stageAt(k, j), j]), ['He leaves', kingEnds(k), STAGES.length]];
  const mobs = mobsLeft(k), all = Object.values(k.mobs || {}).filter((m) => !m.guard).length;
  const mobRows = mobs.map((m) => `<li class="low"><span class="ot"><b>${esc(m.name)}</b><small>${m.sort ? `<b class="mob-sort ${m.sort}">${m.sort === 'fast' ? 'Speedy' : 'Armoured'}</b> ` : ''}${m.left} of ${m.size} pigeons left · ${metres(distance(k, m))} from the Roost${here == null ? '' : ` · ${metres(distance(S.pos, m))} from you`}</small></span><button class="mini hot" data-act="roost-mob" data-mob="${esc(m.id)}" data-id="${esc(k.id)}">Fight</button></li>`).join('');
  const boss = foeOf(k, 'king'), guards = guardsLeft(k), foeRow = (m, sub) => `<li class="low"><span class="ot"><b>${m.boss ? 'At' : 'Royal Guards at'} ${esc(m.name)}</b><small>${sub} · ${metres(distance(k, m))} from the Roost${here == null ? '' : ` · ${metres(distance(S.pos, m))} from you`}</small></span><button class="mini hot" data-act="roost-mob" data-mob="${esc(m.id)}" data-id="${esc(k.id)}">Fight</button></li>`;
  const bossBlock = `${boss ? `<h3 class="warn-h">The Pigeon King</h3>${kingBar(k)}<ul class="olist">${foeRow(boss, `${boss.left} of ${boss.size} health left${k.boss.lvl ? ` · level ${k.boss.lvl}` : ''}`)}</ul>` : ''}${guards.length ? `<h3>Royal Guards</h3><p class="note">Only for well-trained birds. Beating them weakens the King and gets you a better egg. Each group has a 1 in 3 chance of dropping a free stat re-roll, or gives ${COINS.guard} King's Coins if it doesn't.</p><ul class="olist">${guards.map((m) => foeRow(m, `${m.left} of ${m.size} guards left`)).join('')}</ul>` : ''}`;
  const mobBlock = bossBlock + (all ? `<h3 class="warn-h">Pigeon mobs</h3>${mobRows ? `<p class="note">Each mob is fought ${MOB.group} pigeons at a time, with up to ${MOB.squad} of your birds.</p><ul class="olist">${mobRows}</ul>` : `<p class="note">${all} beaten, none left. ${i < STAGES.length - 1 ? 'Rest your birds before the next wave.' : 'Well fought!'}</p>`}` : '');
  return `<div class="head" style="--c:#7c3aed"><h2>Rebel Roost</h2><p>${boss ? `The Pigeon King is at ${esc(boss.name)}` : i ? `The Pigeon King's mobs have landed around ${esc(k.name)}` : `The Pigeon King is heading for ${esc(k.name)}`}</p></div>
  <div class="stats${here == null ? '' : ' four'}"><div class="rb-ready"><b>${total}</b><small>ready</small></div><div class="rb-hurt"><b>${nSore}</b><small>bruised</small></div><div class="rb-out"><b>${coming}</b><small>out</small></div>${here == null ? '' : `<div><b>${metres(here)}</b><small>from you</small></div>`}</div>
  <div class="royal-row">${royalPic({ sp: royalOf(k.id) }, 52)}<span><b>He's locked up a ${ROYALS[royalOf(k.id)].name.toLowerCase()}</b><small>Beat him to win its Royal Egg. Fight in person for a second one. Doing that, or beating Royal Guards, makes them better eggs.</small></span></div>
  <p class="note"><b>${STAGES[i].name}.</b> ${STAGES[i].say} ${i < STAGES.length - 1 ? `${STAGES[i + 1].name} in ${timeLeft(stageAt(k, i + 1) - t)}.` : `He leaves in ${timeLeft(kingEnds(k) - t)}.`}</p>
  ${birdsBlock}
  <h3>${total || coming || nSore ? 'Send more birds' : 'Send birds'}</h3><p class="note">You can send birds from your nests at any time until he leaves. <b>Playing in person?</b> Within ${RANGE.outpostAttack} m of a mob you can attack straight from your nests too, but birds from the Roost get there in seconds.</p>${send}
  ${seeRow(k)}<button class="ghost" data-act="roost-town" data-id="${esc(k.id)}">Open the event map</button>${guideRow({ type: 'roost', id: k.id, name: 'Rebel Roost', lat: k.lat, lng: k.lng })}
  ${mobBlock}
  ${skyBlock(p, k)}
  ${townBlock(p, k, t)}
  ${roostCrowd(p, k)}
  ${k.sq ? kingHelp(p, k) : ''}
  ${royalsOf(p).filter((b) => b.roost?.id === k.id).map((b) => `<div class="royal-row">${royalPic(b, 44)}<span><b>${royalName(b)}</b><small>${royalSay(p, b)}</small></span>${royalState(p, b, t) === 'roost' ? `<button class="mini" data-act="royal-home" data-id="${esc(b.id)}">Call home</button>` : ''}</div>`).join('')}
  <p class="note">🤝 <b>Truce:</b> from the first wave until he's gone, no team can attack another within ${MOB.range / 1000} km of the Roost, and ambushes and watchtowers there leave rivals alone. You can still take places held by pigeons.</p>
  <p class="note">🛡️ <b>If he's beaten:</b> pigeons won't attack any outpost in the area for a week, whoever holds it.</p>
  <p class="note">This is your own small nest for the event. All four teams have one here, and only you can use your birds. They keep all the strength of the nest they came from, nobody can attack them, and they fly home when it's over.</p>
  <h3>What happens when</h3><ul class="olist king-plan">${list.map(([name, at0, j]) => `<li class="${j === i ? 'low' : 'ok'}"><span class="ot"><b>${name}${j === i ? ' (now)' : ''}</b></span><small>${dayClock(at0)}</small></li>`).join('')}</ul>
  ${kshopCard(p, true)}`;
}
// ---- Royal Birds (royal.js) ----
const royalName = (b) => `${b.gold ? 'Golden-feathered ' : ''}${b.gold ? ROYALS[b.sp].name.toLowerCase() : ROYALS[b.sp].name}`;
const nestLabel = (p, id) => { const n = p.nests.find((x) => x.id === id); return n ? nestName(n, p.nests.indexOf(n)) : 'a nest'; };
// Fly a plan faster, stops and all.
function quicken(plan, by) {
  if (!by) return; const t0 = plan.depart || now(), f = (t) => t0 + (t - t0) / (1 + by);
  plan.arrive = f(plan.arrive); plan.stops = (plan.stops || []).map((x) => ({ ...x, arr: f(x.arr), dep: f(x.dep) }));
}
const royalRest = (p, id) => { const b = id && royalsOf(p).find((x) => x.id === id); if (b) b.rest = now() + (ROYAL.restHours * HOUR) / speed(); };
// It has led its flight there. It stays at the Roost, or sets off home, which takes as long as the way out.
function royalLanded(p, f) {
  const b = royalsOf(p).find((x) => x.id === f.royal), k = f.purpose === 'roost' && kingOf(p, f.target.id); if (!b) return;
  if (k && kingStage(k, now()) < STAGES.length) b.roost = { id: k.id, lat: k.lat, lng: k.lng }; else { b.back = now() + Math.max(0, f.arrive - f.depart); b.landed = { lat: f.toPos.lat, lng: f.toPos.lng, nest: f.fromId, at: now() }; }
}
// The Royal Bird to draw at the front of a flight, yours or one you were told about. It flies back with the survivors too (fl.led).
function leadOf(p, f) {
  if (f.lead) return f.lead; const id = f.royal || f.load?.lead?.id || f.led, b = id && royalsOf(p).find((x) => x.id === id);
  return b ? { sp: b.sp, ...(b.gold ? { gold: 1 } : {}) } : null;
}
// Enough Kings beaten in person? Then your Team Champion joins you.
function champTick(p) {
  const b = earnChamp(p, p.stats?.crown || 0, FEATS.crown.of(p)); if (!b) return;
  log(`Your Team Champion has joined you: ${/^[aeiou]/i.test(ROYALS[b.sp].name) ? 'an' : 'a'} ${ROYALS[b.sp].name.toLowerCase()}, for beating ${CHAMP.kings} Pigeon Kings in person.`, true);
  pop({ title: `Team Champion: ${ROYALS[b.sp].name}!`, sub: `${CHAMP.kings} Pigeon Kings beaten in person.${b.nest ? ' It\'s on a perch, ready to lead.' : ' Give it a perch in the Aviary.'}`, icon: royalPic(b, 40), tap: () => openSheet('aviary') });
  savePlayer(true); if (S.sheet?.kind === 'aviary') refreshSheet();
}
function champCard(p) {
  const sp = champOf(p.team), n = FEATS.crown.of(p); if (!sp || royalsOf(p).some(isChamp)) return '';
  return `<h3>Team Champion</h3><ul class="olist royal-list"><li class="royal-row">${royalPic({ sp }, 52)}<span><b>${ROYALS[sp].name}</b><small>Only for ${TEAMS[p.team].name}s. Beat ${CHAMP.kings} Pigeon Kings in person to earn it: ${n} so far</small><span class="cv-bar"><i style="width:${Math.min(100, (100 * n) / CHAMP.kings)}%"></i></span></span></li></ul>`;
}
function royalHome(p, b) {
  const n = p.nests.find((x) => x.id === b.nest); if (n) b.back = Math.max(b.back || 0, planFlight(p, n, { lat: b.roost.lat, lng: b.roost.lng, gap: ROOST_GAP }).arrive);
  delete b.roost;
}
// ---- guarding ----
// A Royal Bird can stay at an outpost or great tree where you have birds, and make them defend harder (guardWorth in rules.js).
// It's written on the place at once, with the time it lands, so it counts even if your game is closed by then.
const placeTx = (g, fn) => (g.type === 'struct' ? S.store.txStruct(g.id, fn) : S.store.txOutpost(g.id, fn));
const guardsAt = (p, id) => royalsOf(p).find((b) => b.guard?.id === id);
function guardChoices(p, rec) {
  return royalsOf(p).filter((b) => royalState(p, b, now()) === 'ready').map((b) => ({ b, nest: p.nests.find((n) => n.id === b.nest) })).filter((x) => canFlyFrom(p, x.nest, rec))
    .map((x) => { const plan = planFlight(p, x.nest, { lat: rec.lat, lng: rec.lng }); quicken(plan, worth(x.b, 'speed')); return { ...x, plan }; }).sort((x, y) => worth(y.b, 'tough') - worth(x.b, 'tough'));
}
function guardBlock(p, rec) {
  if (!royalsOf(p).length || !(rec.birds?.[p.id] > 0)) return '';
  const here = guardsAt(p, rec.id), s = S.sheet;
  if (here) return `<h3>Royal guard</h3><div class="royal-row">${royalPic(here, 52)}<span><b>${royalName(here)}</b><small>${here.guard.at > now() ? `Lands in ${timeLeft(here.guard.at - now())}` : `Your birds here defend ${pc(here, 'tough')} harder`}</small></span><button class="mini" data-act="royal-unguard" data-id="${esc(here.id)}">Call home</button></div>`;
  const list = guardChoices(p, rec); if (!list.length) return '';
  const x = list.find((q) => q.b.id === s.guard) || list[0]; s.guard = x.b.id;
  return `<h3>Royal guard</h3><p class="note">While a Royal Bird stays here, its Toughness makes your birds here defend harder. It can't lead flights until you call it home.</p>
    <label class="fly-from"><span>Send</span><select id="guardPick">${list.map((q) => `<option value="${esc(q.b.id)}" ${q === x ? 'selected' : ''}>${royalName(q.b)} · ${pc(q.b, 'tough')} harder</option>`).join('')}</select></label>
    <button class="ghost" data-act="royal-guard">Send it to guard · ${mins((x.plan.arrive - now()) / 60e3)}</button>`;
}
// The ones to draw beside a place, best first. Nothing about places you can't see into.
const guardsShown = (o, iv) => {
  if (!o.guard || iv.fog || iv.snap) return {};
  const list = Object.entries(o.guard).filter(([q, x]) => o.birds?.[q] > 0 && x.at <= now() && Object.hasOwn(ROYALS, x.sp)).sort((a, b) => b[1].t - a[1].t).slice(0, 3).map(([, x]) => ({ sp: x.sp, ...(x.gold ? { gold: 1 } : {}) }));
  return list.length ? { guards: list } : {};
};
// A Royal Bird on its own in the air, on its way to guard somewhere or home again.
const soloFlights = (p) => royalsOf(p).filter((b) => b.trip?.arrive > now()).map((b) => ({ ...b.trip, id: `rt${b.id}${b.trip.depart}`, purpose: 'guard', royal: b.id, count: 0, solo: true }));
// For everyone who can see the place: which Royal Birds are guarding it.
function guardsNote(o) {
  const list = Object.entries(o.guard || {}).filter(([q, g]) => o.birds?.[q] > 0 && g.at <= now() && ROYALS[g.sp]);
  return list.map(([q, g]) => `<p class="note">👑 ${q === me().id ? 'Your' : `${esc(S.players[q]?.name || 'A player')}'s`} ${ROYALS[g.sp].name.toLowerCase()} is on guard: ${q === me().id ? 'your' : 'their'} birds here defend ${Math.round((guardWorth(o, q, now()) - 1) * 100)}% harder.</p>`).join('');
}
async function sendGuard(p, s) {
  const type = s.kind === 'struct' ? 'struct' : 'outpost', rec = type === 'struct' ? S.structs[s.id] : S.outposts[s.id];
  if (!rec || rec.team !== p.team || !(rec.birds?.[p.id] > 0) || guardsAt(p, s.id)) return refreshSheet();
  const x = guardChoices(p, { ...rec, id: s.id }).find((q) => q.b.id === s.guard); if (!x) return refreshSheet();
  const b = x.b, name = type === 'struct' ? structName(rec) : rec.name;
  b.guard = { type, id: s.id, name, lat: rec.lat, lng: rec.lng, at: x.plan.arrive, from: now() }; // first, so a second tap can't send it twice
  const r = await placeTx(b.guard, (cur) => (cur && cur.team === p.team && cur.birds?.[p.id] > 0 ? { ...cur, guard: { ...cur.guard, [p.id]: { b: b.id, sp: b.sp, ...(b.gold ? { gold: 1 } : {}), t: worth(b, 'tough'), at: x.plan.arrive } } } : undefined)).catch(() => null);
  if (!r?.committed) { delete b.guard; toast("It couldn't be sent. Try again."); return refreshSheet(); }
  b.trip = { from: { lat: x.nest.lat, lng: x.nest.lng }, toPos: { lat: rec.lat, lng: rec.lng }, stops: x.plan.stops, depart: b.guard.from, arrive: x.plan.arrive }; renderFlights();
  useWaystations(x.plan.stops); logAt({ type, id: s.id, name, lat: rec.lat, lng: rec.lng }, `Your ${ROYALS[b.sp].name.toLowerCase()} is on its way to guard ${name}.`); savePlayer(true); refreshSheet();
}
// It leaves for home. beaten: it was driven off, so it needs a rest first.
function guardOff(p, b, beaten = false) {
  const g = b.guard, n = p.nests.find((x) => x.id === b.nest); if (!g) return; delete b.guard;
  if (n) {
    const t = now(), plan = planFlight(p, n, { lat: g.lat, lng: g.lng }), way = plan.arrive - t, home = { lat: n.lat, lng: n.lng }, early = g.at > t;
    quicken(plan, worth(b, 'speed')); b.back = early ? t + Math.min(way, t - g.from) : plan.arrive; // called back on the way there: it hasn't as far to come
    const at = early && b.trip ? flightAt(b.trip, t) : g, turn = (x) => t + plan.arrive - x; // the same stops as the way out, in reverse
    b.trip = { from: { lat: at.lat, lng: at.lng }, toPos: home, stops: early ? [] : (plan.stops || []).map((x) => ({ ...x, arr: turn(x.dep), dep: turn(x.arr) })).reverse(), depart: t, arrive: b.back };
  }
  if (beaten) royalRest(p, b.id);
  placeTx(g, (cur) => { if (cur?.guard?.[p.id]?.b !== b.id) return undefined; const guard = { ...cur.guard }; delete guard[p.id]; return { ...cur, guard }; }).catch(() => {});
}
const guardLeave = (p, id) => { const b = guardsAt(p, id); if (b) guardOff(p, b); }; // you've called all your birds home from there
function guardTick(p) {
  for (const b of royalsOf(p)) {
    if (b.trip?.arrive <= now()) { delete b.trip; if (b.guard) renderMarkers(); } // it has landed
    const g = b.guard; if (!g || (S.store.cellsReady && !S.store.cellsReady([cellOf(g.lat, g.lng)]))) continue;
    const rec = g.type === 'struct' ? S.structs[g.id] : S.outposts[g.id];
    if (rec?.team === p.team && rec.birds?.[p.id] > 0) { delete g.gone; continue; }
    g.gone ||= Date.now(); if (Date.now() - g.gone < 5000) continue; // give a call home time to finish, so it isn't taken for a defeat
    const beaten = rec?.team !== p.team || (rec.fell || 0) > g.from; // lost, or a great tree knocked down a stage
    guardOff(p, b, beaten); savePlayer(true);
    log(beaten ? `Your ${ROYALS[b.sp].name.toLowerCase()} was driven off from ${g.name}. It's flying home to rest.` : `Your birds have left ${g.name}, so your ${ROYALS[b.sp].name.toLowerCase()} is flying home.`);
  }
}
// An egg has been walked far enough. You open it when you like: from the pop-up, or in the Aviary.
const freshOnes = (p) => royalsOf(p).filter((b) => b.fresh);
function hatched(p, b) {
  const at = b.nest ? ` at ${nestLabel(p, b.nest)}` : '', text = `Your ${ROYALS[b.sp].name.toLowerCase()} egg is hatching${at}!`;
  log(`${text} Open it in the Aviary.`, true);
  pop({ title: 'Your Royal Egg is hatching!', sub: 'Tap to open it.', icon: eggPic({ good: b.fresh === 2 }, 40), tap: () => openEgg(b.id) });
  savePlayer(true); if (S.sheet?.kind === 'aviary') refreshSheet();
}
function openEgg(id) {
  const p = me(), b = freshOnes(p).find((x) => x.id === id) || freshOnes(p)[0]; if (!b) return openSheet('aviary');
  if (document.querySelector('.hatch')) return;
  const more = freshOnes(p).length > 1, tag = b.gold && perfect(b) ? 'Golden and perfect!' : b.gold ? 'Golden!' : perfect(b) ? 'Perfect!' : '';
  showHatch({ bird: b, good: b.fresh === 2, title: ROYALS[b.sp].name, tag, picture: royalPic(b, 200), stats: Object.entries(ROYAL_STATS).map(([k, x]) => [x.name, b[k], ROYALS[b.sp].best === k]),
    note: b.nest ? `It's on a perch at ${esc(nestLabel(p, b.nest))}, ready to lead your birds.` : 'Give it a perch in the Aviary, and it can lead your birds.', next: more ? 'Open the next egg' : '',
    open() { const x = royalsOf(me()).find((y) => y.id === b.id); if (x) delete x.fresh; log(`A Royal Egg hatched: ${royalName(b).toLowerCase()}, Might ${b.might}, Toughness ${b.tough}, Speed ${b.speed}.`, true); savePlayer(true); if (S.sheet?.kind === 'aviary') refreshSheet(); },
    done() { if (more) openEgg(); } });
}
// On the forms for sending birds: who leads them. Shown only if one is ready there.
function royalPick(p, nest, event) {
  const s = S.sheet, list = canLead(p, now(), nest, nest ? null : event); if (!list.some((b) => b.id === s.royal)) s.royal = '';
  if (!list.length) return '';
  const b = list.find((x) => x.id === s.royal);
  return `<label class="fly-from"><span>Led by</span><select id="royalPick"><option value="">No Royal Bird</option>${list.map((x) => `<option value="${esc(x.id)}" ${x === b ? 'selected' : ''}>${royalName(x)} · ${x.might}/${x.tough}/${x.speed}</option>`).join('')}</select></label>${b ? `<p class="note">${royalPower(b)}.</p>` : ''}`;
}
const pc = (b, k) => `${Math.round(worth(b, k) * 100)}%`;
const royalPower = (b) => `${pc(b, 'might')} stronger, ${pc(b, 'tough')} fewer birds beaten, ${pc(b, 'speed')} faster`;
// What stands on a nest's Royal Perches for everyone to see: one for each perch, empty while its bird is away. None until you've won something.
function royalsAt(p, n) {
  if (!royalsOf(p).length && !eggsOf(p).length) return [];
  const here = royalsOf(p).filter((b) => b.nest === n.id), t = now(), home = (b) => ['ready', 'settle', 'rest'].includes(royalState(p, b, t));
  return Array.from({ length: perches(n) }, (_, i) => (here[i] && home(here[i]) ? { sp: here[i].sp, gold: here[i].gold ? 1 : 0 } : null));
}
function royalSay(p, b) {
  const t = now(), st = royalState(p, b, t), at = b.nest && p.nests.some((n) => n.id === b.nest) ? esc(nestLabel(p, b.nest)) : '';
  return { fresh: 'Ready to open', out: 'Out leading a flight', back: `Flying back, ${timeLeft(b.back - t)}`, rest: `Bruised, resting for ${timeLeft(b.rest - t)}`, settle: `Settling in at ${at}, ready in ${timeLeft(b.settle - t)}`, roost: 'At the Rebel Roost', guard: b.guard ? (b.guard.at > t ? `Flying to guard ${esc(b.guard.name)}, lands in ${timeLeft(b.guard.at - t)}` : `Guarding ${esc(b.guard.name)}`) : '', spare: 'No perch, so it can\'t lead', ready: `Ready at ${at}` }[st];
}
function aviaryCard(p) {
  const f = freshOnes(p).length, b = royalsOf(p).length - f, e = eggsOf(p).length, wait = eggsOf(p).filter((x) => !x.nest).length;
  return f ? `<button class="def-link" data-act="royal-open"><span class="ui-ic">🥚</span><span><b>Aviary</b><small>${f === 1 ? 'An egg is' : `${f} eggs are`} ready to open!</small></span><i>›</i></button>` : b || e ? `<button class="def-link" data-act="royal-open"><span class="ui-ic">🥚</span><span><b>Aviary</b><small>${b} Royal Bird${b === 1 ? '' : 's'}${e ? ` · ${e} egg${e === 1 ? '' : 's'}${wait ? ', put one in a nest' : ' hatching'}` : ''}</small></span><i>›</i></button>` : '';
}
function aviarySheet() {
  const p = me(), s = S.sheet, t = now(), eggs = eggsOf(p), fresh = freshOnes(p), birds = royalsOf(p).filter((b) => !b.fresh).sort((a, b) => !!b.nest - !!a.nest || !!b.gold - !!a.gold || b.might + b.tough + b.speed - a.might - a.tough - a.speed);
  const empty = p.nests.filter((n) => !eggs.some((e) => e.nest === n.id));
  const eggRow = (e) => { const km = Math.min(ROYAL.walk, e.m || 0) / 1000, on = e.nest && p.nests.some((n) => n.id === e.nest); return `<li class="royal-row">${eggPic(e)}<span><b>${ROYALS[e.sp].name} egg${e.good ? ' (better)' : ''}</b><small>${on ? `Hatching at ${esc(nestLabel(p, e.nest))}: ${km.toFixed(1)} of ${ROYAL.walk / 1000} km walked` : e.good ? `No stat under ${ROYAL.goodFrom}` : 'Any stats, 1 to 10'}</small>${on ? `<span class="cv-bar"><i style="width:${(100 * km * 1000) / ROYAL.walk}%"></i></span>` : empty.length ? `<select data-royal="egg:${esc(e.id)}" aria-label="Where to hatch it"><option value="">Choose a nest to hatch it...</option>${empty.map((n) => `<option value="${esc(n.id)}">${esc(nestLabel(p, n.id))}</option>`).join('')}</select>` : '<small>Every nest is already hatching one.</small>'}</span></li>`; };
  const card = (b) => {
    const st = royalState(p, b, t), open = s.open === b.id, can = ['ready', 'settle', 'spare', 'rest'].includes(st), others = spares(p, t, b.id), k = s.raise && open ? s.raise : null;
    const perch = can ? `<label class="fly-from"><span>Perch</span><select data-royal="bird:${esc(b.id)}"><option value="">None</option>${p.nests.filter((n) => n.id === b.nest || perchFree(p, n) > 0).map((n) => `<option value="${esc(n.id)}" ${n.id === b.nest ? 'selected' : ''}>${esc(nestLabel(p, n.id))}</option>`).join('')}</select></label><p class="note">Moving it takes ${ROYAL.settleHours === 1 ? 'an hour' : `${ROYAL.settleHours} hours`} to settle in.</p>` : '';
    const raise = Object.entries(ROYAL_STATS).filter(([q]) => b[q] < ROYAL.raiseTo);
    return `<li class="royal-card${b.gold ? ' gold' : ''}"><button class="royal-row" data-act="royal-look" data-id="${esc(b.id)}" aria-expanded="${open}">${royalPic(b)}<span><b>${royalName(b)}${perfect(b) ? ' · perfect' : ''}</b><small>${royalSay(p, b)}</small></span></button>
      <div class="royal-stats">${Object.entries(ROYAL_STATS).map(([q, x]) => `<div><small>${x.name}${ROYALS[b.sp].best === q ? ' ★' : ''}</small><b>${b[q]}</b><span class="cv-bar"><i style="width:${b[q] * 10}%"></i></span></div>`).join('')}</div>
      ${open ? `<p class="note">Leading a flight: ${royalPower(b)}. Guarding: your birds there defend ${pc(b, 'tough')} harder. ★ is what its kind is best at.</p>${st === 'guard' ? `<button class="ghost" data-act="royal-unguard" data-id="${esc(b.id)}">Call it home</button>` : ''}${perch}
        <label class="toggle"><input type="checkbox" data-royal="convoy:${esc(b.id)}" ${b.convoy ? 'checked' : ''}><span><b>Lead convoys from its nest</b><small>It joins the next convoy by itself. They fly faster and lose fewer birds to ambushes.</small></span></label>
        ${isChamp(b) ? `<p class="note">Your Team Champion's stats are always ${CHAMP.stat}. It can't be released.</p>` : ''}${can && !isChamp(b) ? rerollHtml(p, b, s) : ''}
        ${can && raise.length && others.length ? `<h3>Make it stronger</h3><p class="note">Release a spare Royal Bird to raise one stat by 1, up to ${ROYAL.raiseTo}. The one you release is gone for good.</p><div class="royal-picks">${raise.map(([q, x]) => `<button class="mini ${k === q ? 'go-send' : 'plain'}" data-act="royal-stat" data-stat="${q}">${x.name}</button>`).join('')}</div>${k ? others.map((x) => `<div class="royal-row">${royalPic(x, 40)}<span><b>${royalName(x)}</b><small>${x.might}/${x.tough}/${x.speed}</small></span><button class="mini hot" data-act="royal-release" data-id="${esc(x.id)}">${s.sure === x.id ? 'Tap again to release' : 'Release'}</button></div>`).join('') : ''}` : ''}` : ''}</li>`;
  };
  return `<div class="head" style="--c:#7c3aed"><h2>Aviary</h2><p>Your Royal Birds, won from the Pigeon King</p></div>
  ${fresh.length ? `<h3>Hatching now</h3><ul class="olist royal-list">${fresh.map((b) => `<li class="royal-row">${eggPic({ good: b.fresh === 2 })}<span><b>${ROYALS[b.sp].name} egg</b><small>It's rocking about. Open it to meet your bird</small></span><button class="mini hot" data-act="royal-hatch" data-id="${esc(b.id)}">Open it</button></li>`).join('')}</ul>` : ''}
  ${eggs.length ? `<h3>Royal Eggs</h3><p class="note">Put one in a nest and walk ${ROYAL.walk / 1000} km. Each nest hatches one at a time, and walking warms them all.</p><ul class="olist royal-list">${eggs.map(eggRow).join('')}</ul>` : ''}
  ${tokensOf(p) || tokensOf(p, true) ? `<p class="note">🎲 <b>Re-roll tokens: ${tokensOf(p)}</b>${tokensOf(p, true) ? ` and ${tokensOf(p, true)} pretend, for pretend birds` : ''}. Tap a bird to use one.</p>` : ''}
  <h3>Royal Birds</h3>${birds.length ? `<ul class="olist royal-list">${birds.map(card).join('')}</ul>` : '<p class="note">None yet. Hatch an egg to get your first.</p>'}
  ${champCard(p)}
  <p class="note">They take up no room for birds, and are never lost. One on a perch can lead attacks from that nest: choose it when you send birds. Or send it to guard one of your outposts or a great tree, from that place's page. If it's beaten it rests for ${ROYAL.restHours} hours. A nest has 1 perch, 2 from level 5 and 3 at level 10. Your travel camp has 1.</p>`;
}
// ---- the King's shop (coins.js) ----
const nCoins = (n) => `${fmt(n)} King's Coin${n === 1 ? '' : 's'}`;
const purse = (p) => `${coinPic(22)} <b>${nCoins(coinsOf(p))}</b>${pretendOf(p) ? ` and ${fmt(pretendOf(p))} pretend` : ''}`;
function kshopCard(p, always) { // on the home page once you've earned any, and always at the Roost
  return always || coinsOf(p) || pretendOf(p) || COIN_ITEMS.some((x) => owns(p, x.kind, x.id)) ? `<button class="def-link" data-act="kshop-open"><span class="ui-ic">${coinPic(26)}</span><span><b>King's shop</b><small>${nCoins(coinsOf(p))}${pretendOf(p) ? ` and ${fmt(pretendOf(p))} pretend` : ''} · new stock in ${timeLeft(stockEnds(now()) - now())}</small></span><i>›</i></button>` : '';
}
const kshopLook = (p, it) => ({ ...cleanLook(p.look), hat: 'none', pack: 'none', hood: 'down', [it.kind]: it.id, view: it.kind });
const decorPics = [...COIN_ITEMS.filter((x) => x.kind === 'decor').map((x) => x.id), ...STATUES.map((_, i) => 'statue' + (i + 1))].map((id) => ({ kind: 'coin-' + id, make: () => decorModel(id) }));
const tentPics = COIN_ITEMS.filter((x) => x.kind === 'tent').map(({ id }) => ({ kind: 'coin-' + id, make: () => tentPic(me().team, TEAMS[me().team].color, id) }));
const shopPics = [...decorPics, ...tentPics];
function statueRow(p, pics) {
  const i = statueTier(p), n = kingsBeaten(p), next = STATUES[i], pic = pics?.['coin-statue' + (i || 1)], off = !decorOn(p, 'statue');
  return `<h3>Your statue</h3><ul class="olist kshop-list"><li class="kshop-row"><span class="kshop-pic${i ? '' : ' locked'}">${pic ? `<img src="${pic}" alt="">` : ''}</span><span class="ot"><b>${i ? `${STATUES[i - 1].name} Pigeon King` : 'The Pigeon King'}</b><small>${i ? 'Stands by the gate at all your nests' : 'Help beat him once to win this statue for your nests'}</small>${next ? `${i ? `<small>${n} of ${next.at} Kings beaten for ${next.name.toLowerCase()}</small>` : ''}<span class="cv-bar"><i style="width:${Math.min(100, Math.round((n / next.at) * 100))}%"></i></span>` : `<small>${n} Kings beaten. As grand as it gets!</small>`}</span>${i ? `<button class="mini plain" data-act="kshop-statue">${off ? 'Put out' : 'Put away'}</button>` : ''}</li></ul>`;
}
let kshopBusy = false;
function kshopSheet() {
  const p = me(), t = now(), color = TEAMS[p.team].color, stock = stockNow(t, p.stockSkip), mine = COIN_ITEMS.filter((x) => owns(p, x.kind, x.id) && !stock.includes(x)), later = COIN_ITEMS.filter((x) => !stock.includes(x) && !mine.includes(x));
  const looks = COIN_ITEMS.filter((x) => WORN[x.kind]).map((x) => kshopLook(p, x)), missing = looks.filter((l) => personThumb(color, l) == null), pics = structThumbsReady(shopPics, p.team, color);
  if ((missing.length || !pics) && !kshopBusy) {
    kshopBusy = true;
    Promise.all([pics || structThumbs(shopPics, p.team, color), missing.length ? personThumbs(color, missing) : null]).catch(() => {}).finally(() => { kshopBusy = false; if (S.sheet?.kind === 'kshop') refreshSheet(); });
  }
  const row = (it) => {
    const has = owns(p, it.kind, it.id), tent = it.kind === 'tent', on = tent ? p.tent === it.id : WORN[it.kind] ? p.look?.[it.kind] === it.id : decorOn(p, it.id), short = it.price - Math.max(coinsOf(p), pretendOf(p));
    const pic = !WORN[it.kind] ? pics?.['coin-' + it.id] : personThumb(color, kshopLook(p, it));
    return `<li class="kshop-row"><span class="kshop-pic ${it.kind}">${pic ? `<img src="${pic}" alt="">` : ''}</span><span class="ot"><b>${it.name}</b><small>${tent ? 'A new look for your travel camp' : it.kind === 'decor' ? 'Stands at your nests' : 'For your character to wear'}</small>${!has && short > 0 ? `<small>${fmt(short)} more to go</small>` : ''}</span>${has
      ? `<button class="mini plain" data-act="kshop-use" data-id="${it.id}">${tent ? (on ? 'Take down' : 'Put up') : WORN[it.kind] ? (on ? 'Take off' : 'Wear') : on ? 'Put away' : 'Put out'}</button>`
      : stock.includes(it) ? `<button class="mini" data-act="kshop-buy" data-id="${it.id}" ${short > 0 ? 'disabled' : ''}>${coinPic(16)} ${it.price}</button>` : ''}</li>`;
  };
  return `<div class="head" style="--c:#7c3aed"><h2>King's shop</h2><p>Loot from the Pigeon King's hoard</p></div>
  <p class="kshop-purse">${purse(p)}</p>
  ${statueRow(p, pics)}
  <h3>In stock</h3><p class="note">New stock in ${timeLeft(stockEnds(t) - t)}. Anything you buy is yours for good.</p><ul class="olist kshop-list">${stock.map(row).join('')}</ul>
  ${mine.length ? `<h3>Yours already</h3><ul class="olist kshop-list">${mine.map(row).join('')}</ul>` : ''}
  ${later.length ? `<p class="note"><b>Coming next:</b> ${later.map((x) => x.name.toLowerCase()).join(', ')}.</p>` : ''}
  <h3>Second chances</h3><div class="royal-row">${royalPic(royalsOf(p)[0] || { sp: 'eagle' }, 52)}<span><b>Roll a Royal Bird's stat again</b><small>${COINS.reroll} coins a go, or free with a token from the Royal Guards. You keep the new number only if it's better.${tokensOf(p) ? ` You have ${tokensOf(p)} token${tokensOf(p) === 1 ? '' : 's'}.` : ''}</small></span>${royalsOf(p).length ? '<button class="mini" data-act="royal-open">Aviary</button>' : ''}</div>
  <p class="note">Everyone who helps against the Pigeon King earns coins, even if he gets away. Beating him, doing more and being there in person all earn more.</p>`;
}
function kshopAct(act, btn) {
  const p = me(), it = COIN_ITEMS.find((x) => x.id === btn.dataset.id);
  if (act === 'open') return openSheet('kshop');
  if (act === 'statue') { flipDecor(p, 'statue'); savePlayer(true); return refreshSheet(); }
  if (!it) return;
  if (act === 'buy') {
    if (!stockNow(now(), p.stockSkip).includes(it) || !buyItem(p, it, now())) return refreshSheet();
    quick(`${it.name} is yours`, '👑'); toast(it.kind === 'tent' ? 'Tap Put up to use it for your travel camp.' : WORN[it.kind] ? 'Tap Wear to put it on.' : "It's standing beside your nests.");
  } else if (act === 'use' && owns(p, it.kind, it.id)) {
    if (it.kind === 'tent') { if (p.tent === it.id) delete p.tent; else { p.tent = it.id; if (!campOf(p)) toast("You'll see it when you set up your travel camp."); } renderMarkers(); }
    else if (WORN[it.kind]) { p.look = { ...(p.look || {}), [it.kind]: p.look?.[it.kind] === it.id ? WORN[it.kind] : it.id }; if (S.pos) setPos(S.pos); }
    else flipDecor(p, it.id);
  }
  savePlayer(true); renderHud(); refreshSheet();
}
// Rolling a stat again, on a bird's card in the Aviary. Pretend coins only work on pretend birds, and real ones on real birds.
function rerollHtml(p, b, s) {
  const list = Object.entries(ROYAL_STATS).filter(([q]) => b[q] < 10), have = b.test ? pretendOf(p) : coinsOf(p), free = tokensOf(p, b.test); if (!list.length) return '';
  const x = s.rolled?.id === b.id ? s.rolled : null;
  return `<h3>Roll a stat again</h3><p class="note">${free ? `🎲 <b>You have ${free} ${b.test ? 'pretend ' : ''}token${free === 1 ? '' : 's'}, so your next go is free.</b> After that it's ${COINS.reroll} King's Coins a go.` : `${COINS.reroll} King's Coins a go, or free with a token from the Royal Guards.`} You get any number from 1 to 10, and keep it only if it's better. You have ${fmt(have)}${b.test ? ' pretend' : ''} coins.</p>
    ${x ? `<p class="roll-say${x.got > x.was ? ' up' : ''}">🎲 ${ROYAL_STATS[x.k].name} rolled <b>${x.got}</b>. ${x.got > x.was ? `Up from ${x.was}!` : `It stays at ${x.was}.`}</p>` : ''}
    <div class="royal-picks">${list.map(([q, y]) => `<button class="mini plain" data-act="royal-reroll" data-id="${esc(b.id)}" data-stat="${q}" ${free || have >= COINS.reroll ? '' : 'disabled'}>${y.name} ${b[q]}</button>`).join('')}</div>`;
}
const payReroll = (p, test) => (tokensOf(p, test) ? (addTokens(p, -1, test), true) : !!payCoins(p, COINS.reroll, test)); // a token first, if you have one
function royalReroll(p, s, id, k) {
  const b = royalsOf(p).find((x) => x.id === id); if (!b || isChamp(b) || !ROYAL_STATS[k] || b[k] >= 10 || !['ready', 'settle', 'spare', 'rest'].includes(royalState(p, b, now())) || !payReroll(p, !!b.test)) return refreshSheet();
  s.rolled = { id, k, ...reroll(b, k) }; savePlayer(true); refreshSheet();
}
// The menus on the Aviary page: an egg into a nest, a bird onto a perch, or whether it goes with convoys.
function royalPerch(key, val) {
  const p = me(), [what, id] = [key.slice(0, key.indexOf(':')), key.slice(key.indexOf(':') + 1)], n = p.nests.find((x) => x.id === val);
  if (what === 'egg') { const e = eggsOf(p).find((x) => x.id === id); if (e && n && !eggsOf(p).some((x) => x.nest === n.id)) e.nest = n.id; }
  const b = royalsOf(p).find((x) => x.id === id);
  if (what === 'convoy' && b) { if (b.convoy) delete b.convoy; else b.convoy = 1; }
  if (what === 'bird' && b && ['ready', 'settle', 'spare', 'rest'].includes(royalState(p, b, now())) && val !== (b.nest || '')) {
    if (!val) delete b.nest; else if (n && perchFree(p, n) > 0) { b.nest = n.id; b.settle = now() + (ROYAL.settleHours * HOUR) / speed(); }
  }
  savePlayer(true); refreshSheet();
}
function royalAct(act, btn) {
  const p = me(), s = S.sheet || {}, id = btn.dataset.id;
  if (act === 'open') return openSheet('aviary');
  if (act === 'reroll') return royalReroll(p, s, id, btn.dataset.stat);
  if (act === 'look') { s.open = s.open === id ? null : id; s.raise = s.sure = s.rolled = null; }
  if (act === 'stat') { s.raise = btn.dataset.stat; s.sure = null; }
  if (act === 'home') { const b = royalsOf(p).find((x) => x.id === id); if (b?.roost && royalState(p, b, now()) === 'roost') { royalHome(p, b); savePlayer(true); } }
  if (act === 'guard') return sendGuard(p, s);
  if (act === 'hatch') return openEgg(id);
  if (act === 'unguard') { const b = royalsOf(p).find((x) => x.id === id); if (b?.guard) { guardOff(p, b); savePlayer(true); } }
  if (act === 'release') {
    if (s.sure !== id) s.sure = id;
    else { const b = royalsOf(p).find((x) => x.id === s.open); s.sure = null; if (raiseStat(p, b, s.raise, spares(p, now(), b?.id).find((x) => x.id === id))) { quick(`${ROYAL_STATS[s.raise].name} is now ${b[s.raise]}`, '⭐'); savePlayer(true); } }
  }
  refreshSheet();
}
// ---- pigeon mobs ----
const restBirds = (p, nest, n, k, hours = k ? restHoursAt(k) : MOB.restHours) => { p.hurt = [...(p.hurt || []), { nest, n, until: now() + (hours * HOUR) / speed(), ...(k ? { king: k.id, at: { lat: k.lat, lng: k.lng, name: k.name, end: kingEnds(k) } } : {}) }]; };
const kingBar = (k) => `<div class="cv-bar king-bar" role="img" aria-label="${Math.ceil(k.boss.hp)} of ${k.boss.max} health left"><i style="width:${Math.max(1, (100 * k.boss.hp) / k.boss.max)}%;background:#d5304a"></i></div>`;
const SWOOP = 15e3; // how long birds from the Roost take to reach a mob you're standing at
const flyMins = (x) => (x.swoop ? `${SWOOP / 1e3} sec` : mins(x.mins));
const squadsOut = (p, k) => (p.flights || []).filter((f) => f.squad === k.id && !f.air).length; // sky battles don't count
// Being at the event is worth something: only players further off are held to so many squads at once.
const atEvent = (k) => !!S.pos && distance(S.pos, k) <= KING_NEAR;
const squadsMost = (k) => (atEvent(k) ? Infinity : MOB.squads);
const mobHere = (p, oid) => kingsNow(p).map((k) => [foeOf(k, 'king'), k.mobs?.[oid]].filter((m) => m?.left > 0 && (!m.boss || k.boss.spot.id === oid)).map((m) => `<button class="def-link alarm" data-act="roost-mob" data-mob="${esc(m.id)}" data-id="${esc(k.id)}"><span class="ui-ic">👑</span><span><b>${foeName(m)}${m.boss ? ' is' : ''} here</b><small>${m.boss ? 'He has landed right on top of it.' : `${m.left} pigeons are sitting on it.`} Whoever holds it keeps it.</small></span><i>›</i></button>`).join('')).join('');
// Where a squad can come from: your birds at the Roost, or a nest of yours if you're standing at the mob. [{ key, nest, n, from, to, mins, label }]
function squadSources(p, k, m) {
  const here = !!S.pos && distance(S.pos, m) <= RANGE.outpostAttack, out = [];
  const add = (key, nest, n, from, to, label) => { const plan = planFlight(p, from, to); out.push({ key, nest, n, from, to, plan, mins: ((plan.arrive - now())) / 60e3, label }); };
  const nm = (x) => nestName(x, p.nests.indexOf(x));
  // Standing right there, your birds from the Roost are already overhead: they come in from up to 300 m away, in seconds.
  const swoop = () => { const d = distance(m, k), f = Math.min(1, 300 / Math.max(1, d)); return { lat: m.lat + (k.lat - m.lat) * f, lng: m.lng + (k.lng - m.lng) * f }; };
  for (const [id, n] of Object.entries(p.roosts?.[k.id]?.birds || {})) { if (!(n > 0)) continue; const nest = p.nests.find((x) => x.id === id); add('r:' + id, nest || { id }, n, { ...(nest || {}), id, lat: k.lat, lng: k.lng }, { lat: m.lat, lng: m.lng, gap: ROOST_GAP }, id === FREED ? 'The Roost, freed birds' : `The Roost, from ${nest ? nm(nest) : 'an old nest'}`); if (here) { const x = out[out.length - 1], t = now(); Object.assign(x, { from: { ...x.from, ...swoop() }, plan: { depart: t, arrive: t + SWOOP, stops: [] }, mins: 0, swoop: true }); } }
  if (here) for (const nest of p.nests) if (nest.birds > 0 && canFlyFrom(p, nest, m)) add('n:' + nest.id, nest, nest.birds, nest, { lat: m.lat, lng: m.lng }, nm(nest));
  return { here, list: out.sort((a, b) => a.mins - b.mins) };
}
// The part of a mob's or a cage's page where you choose a squad.
function squadPick(p, s, k, m, here, list, out) {
  if (out >= squadsMost(k)) return `<p class="note">You have ${out} squads out. From afar you can have ${MOB.squads} at once, so send another when one gets back. Come to the event and you can send as many as you like.</p>`;
  if (!list.length) return `<p class="note">You have no birds ready for this. ${here ? 'Raise more, or wait for some to rest.' : `Send some to the Rebel Roost, or walk within ${RANGE.outpostAttack} m to attack straight from your nests.`}</p>${homeBirds(p) > 0 ? `<button class="go" data-act="roost-open" data-id="${esc(k.id)}">Send birds to the Roost</button>` : ''}`;
  const x = list.find((q) => q.key === s.src) || list[0], max = Math.min(MOB.squad, x.n); s.src = x.key; if (s.count == null) s.count = max;
  const pick = countPicker(max, `ready, ${MOB.squad} at most`), rp = royalPick(p, x.key.startsWith('r:') ? null : x.nest.id, k.id), str = (x.nest.buildings ? nestStrength(x.nest) : x.nest.id === FREED ? FREED_STR : 1) * (1 + worth(royalsOf(p).find((b) => b.id === s.royal), 'might')), r = (s.count * str) / mobPower(m);
  return `${list.length > 1 ? `<label class="fly-from"><span>Fly from</span><select id="mobFrom">${list.map((q) => `<option value="${esc(q.key)}" ${q === x ? 'selected' : ''}>${esc(q.label)} · ${nBirds(q.n)} · ${flyMins(q)}</option>`).join('')}</select></label>` : `<p class="note">From ${esc(x.label.replace('The', 'the'))}.</p>`}${pick}${rp}
      <p class="note"><b>${m.boss ? `This squad would take about ${Math.min(m.left, KING.most, Math.max(1, Math.round(10 * r)))} off his health${r > 1 ? '' : ', but get badly bruised'}.` : r > 1.5 ? 'You should win easily.' : r > 1 ? 'You should win, but it will be close.' : 'You would lose this one, but wear them down.'}</b> ${m.cage ? "Your birds at the Roost get here in seconds." : here ? "You're here in person, so your birds at the Roost strike in seconds, and this counts towards being a Crownbreaker." : ''}</p>
      <button class="go danger" data-act="roost-fight">Attack with ${s.count} · ${flyMins(x)}</button>`;
}
function mobSheet() {
  const p = me(), s = S.sheet, k = kingOf(p, s.king); if (k && s.id?.startsWith('cage:')) return cageSheet(p, s, k);
  const m = foeOf(k, s.id);
  if (!m || kingStage(k, now()) >= STAGES.length) return '<div class="head" style="--c:#64748b"><h2>Pigeon mob</h2></div><p>Nobody left to fight here.</p>';
  const back = `<div class="op-nav"><button class="op-back" data-act="roost-open" data-id="${esc(k.id)}">‹ Rebel Roost</button></div>`, head = `${back}<div class="head" style="--c:${m.boss ? '#b3202f' : '#64748b'}"><h2>${foeName(m)}</h2><p>${esc(m.name)}</p></div>${m.boss ? kingBar(k) : ''}`;
  if (!(m.left > 0)) return `${head}<p>Beaten! Every pigeon has gone.</p>`;
  const { here, list } = squadSources(p, k, m), out = squadsOut(p, k), group = Math.min(MOB.group, m.left);
  const body = squadPick(p, s, k, m, here, list, out);
  return `${head}<div class="stats"><div><b>${m.left}</b><small>of ${m.size} ${m.boss ? 'health left' : m.guard ? 'guards left' : 'pigeons left'}</small></div>${m.boss ? '' : `<div><b>${group}</b><small>in the next fight</small></div>`}${S.pos ? `<div><b>${metres(distance(S.pos, m))}</b><small>from you</small></div>` : ''}</div>
  ${m.guard ? `<p class="note">They fight twice as hard as any other pigeon, so bring your best-trained birds. You don't have to beat them, but every group you beat takes ${Math.round(KING.guardHurts * 100)}% off the King's health.</p>` : SORTS[m.sort] ? `<p class="note"><b>${SORTS[m.sort].name}.</b> ${SORTS[m.sort].say} They pay ${Math.round((SORTS[m.sort].pay - 1) * 100)}% more.</p>` : m.boss ? '<p class="note">Everyone on every team is fighting him together. Each time he loses a third of his health, he flies somewhere new.</p>' : ''}<h3>Attack</h3>${body}
  <p class="note">${atEvent(k) ? `You're at the event, so you can have as many squads out at once as you like${out ? ` (${out} out now)` : ''}.` : out >= MOB.squads ? '' : `From afar you can have ${MOB.squads} squads out at once${out ? ` (${out} out now)` : ''}. At the event there's no limit.`} Most beaten birds are only bruised, and need ${MOB.restHours === 1 ? 'an hour' : `${MOB.restHours} hours`} of rest. About 1 in ${Math.round(1 / MOB.lost)} is lost. Whoever holds this outpost keeps it, whatever happens.</p>
  ${seeRow(k, m.id)}${here ? '' : guideRow({ type: 'mob', king: k.id, id: m.id, name: m.boss ? 'The Pigeon King' : m.name, lat: m.lat, lng: m.lng })}`;
}
function sendSquad(p, k, s) {
  const m = foeAt(p, k, s.id); if (!(m?.left > 0) || kingStage(k, now()) >= STAGES.length || squadsOut(p, k) >= squadsMost(k)) return refreshSheet();
  const { here, list } = squadSources(p, k, m), x = list.find((q) => q.key === s.src); if (!x || (m.cage && !here)) return refreshSheet();
  const n = Math.min(s.count || 0, MOB.squad, x.n), roost = x.key.startsWith('r:'); if (n < 1) return refreshSheet();
  const led = canLead(p, now(), x.nest.id, roost ? k.id : null).find((b) => b.id === s.royal); if (led) quicken(x.plan, worth(led, 'speed'));
  if (roost) { const r = p.roosts[k.id]; p.roosts = { ...p.roosts, [k.id]: { ...r, birds: { ...r.birds, [x.nest.id]: r.birds[x.nest.id] - n } } }; if (!roostAt(p, k.id)) takeRoost(p, k.id); } else { x.nest.birds -= n; useWaystations(x.plan.stops); }
  p.flights = [...(p.flights || []), { id: uid(), purpose: 'mob', squad: k.id, target: { type: 'mob', id: m.id, king: k.id, name: m.boss ? 'the Pigeon King' : m.cage ? `the cage at ${m.name}` : m.name }, from: { lat: x.from.lat, lng: x.from.lng }, fromId: x.nest.id, str: (x.nest.buildings ? nestStrength(x.nest) : x.nest.id === FREED ? FREED_STR : 1) * (1 + worth(led, 'might')), ...(led ? { royal: led.id, tough: worth(led, 'tough') } : {}), toPos: x.to, count: n, depart: now(), arrive: x.plan.arrive, stops: x.plan.stops, ...(roost ? { roost: 1 } : {}), ...(here ? { here: 1 } : {}) }];
  savePlayer(true); renderFlights(); renderHud(); renderMarkers(); s.count = null; const watch = S.look?.king || (here && !inTown()); quick(`Squad on its way to ${m.boss ? 'the King' : m.cage ? 'the cage' : m.name}`, '⚔️'); if (watch) { S.kb = { k: k.id, id: m.id }; closeSheet(); kingBarTick(); } else refreshSheet(); // back to the world, to watch them go in
}
// A squad reaches its mob. Whoever is left flies back to where the squad came from, the bruised ones too.
async function landMob(p, f) {
  S.fought = now(); // testers' questions wait until the fighting's over
  let k = kingOf(p, f.target.king), hit = null, count = f.count, hurt = 0;
  if (k && f.target.id.startsWith('cage:')) hit = strikeCage(k, myKing(p, k), f.target.id, f, kingNow(k)); // your own fight
  else if (k?.sq) { // everyone's event: the server settles whose squad got there first
    try { k = await S.store.txKing(k.sq, k.id, (cur) => { hit = null; if (!cur) return null; hit = strike(cur, f.target.id, f, kingT()); if (!hit) return undefined; joinKing(cur, p, hit.effort); return cur; }) || k; } catch { hit = null; }
    p = me();
  } else if (k) hit = strike(k, f.target.id, f, now());
  const on = k && (hit || kingStage(k, now()) < STAGES.length);
  if (hit) {
    const { m, r } = hit, mine = myKing(p, k), free = m.cage && !m.left; if (!r.won) royalRest(p, f.royal); count -= r.lost; hurt = r.bruised;
    const did = (mine.did ||= { kill: 0, fights: 0, here: 0 }), gold = Math.round(r.kill * (m.cage ? 10 : m.boss || m.guard ? 3 : MOB.gold[m.wave] * (SORTS[m.sort]?.pay || 1))); if (!m.cage) { did.effort = (did.effort || 0) + hit.effort; did.kill += r.kill; did.fights++; if (f.here) did.here++; } if (m.guard) did.guards = { ...did.guards, [m.id]: 1 };
    p.res.gold += gold; gainXp(r.won ? 20 : 10); stat('birdsLost', r.lost);
    const cost = [r.lost ? `${r.lost} lost` : '', hurt ? `${hurt} bruised` : ''].filter(Boolean).join(', ') || 'none hurt';
    log(`${m.boss ? `Your squad took ${r.kill} off the Pigeon King's health.${hit.hit.won ? '' : ` ${Math.ceil(k.boss?.hp || 0)} left.`}` : m.cage ? (free ? `The cage at ${m.name} is open! ${nBirds(m.birds)} are following you. Walk them to the Rebel Roost.` : `The guards held on to the cage at ${m.name}. ${m.left} left.`) : `${r.won ? 'Your squad won' : 'Your squad was beaten back'} at ${m.name}: ${r.kill} pigeon${r.kill === 1 ? '' : 's'} gone, ${m.left ? `${m.left} left.` : m.guard ? 'and the guards are beaten!' : 'and the mob is beaten!'}`} Your birds: ${cost}. +${gold} gold.`, false, null, { they: r.kill, you: r.lost });
    if (free) { pop({ title: 'You\'ve freed them!', sub: `${nBirds(m.birds)} are following you. Walk to the Rebel Roost, and they'll fight for you.`, icon: '🗝️' }); if (S.pos && !S.look) { if (['roost', 'mob'].includes(S.sheet?.kind)) closeSheet(); setGuide('place', { type: 'roost', id: k.id, name: 'Rebel Roost', lat: k.lat, lng: k.lng }); } }
    if (hit.hit.fled) log(`The Pigeon King has had enough of that spot! He's flown to ${k.boss.spot.name}.`);
  } else log(f.target.id.startsWith('cage:') ? 'That cage was already open, so your squad is flying back.' : f.target.id === 'king' ? 'The Pigeon King had already gone, so your squad is flying back.' : `The mob at ${f.target.name} had already gone, so your squad is flying back.`);
  if (count > 0) {
    if (f.roost && on) {
      const nest = p.nests.find((n) => n.id === f.fromId), from = { lat: f.toPos.lat, lng: f.toPos.lng }, to = roostSpot(k), plan = planFlight(p, { ...(nest || {}), id: f.fromId, ...from }, to);
      p.flights = [...p.flights, { id: uid(), purpose: 'roost', squad: k.id, target: { type: 'roost', id: k.id, name: 'the Rebel Roost' }, from, fromId: f.fromId, toPos: to, count, depart: now(), arrive: plan.arrive, stops: plan.stops, ...(hurt ? { hurt } : {}), ...(f.royal ? { led: f.royal } : {}) }];
    } else {
      const had = new Set(p.flights.map((x) => x.id)); returnHome(count, f.toPos, f.fromId);
      let left = hurt; for (const x of p.flights) if (!had.has(x.id)) { const h = Math.min(left, x.count); if (h) x.hurt = h; left -= h; if (on) x.squad = k.id; }
    }
  }
  renderFlights(); renderHud(); renderMarkers();
}
// ---- things to do round town (kingtown.js): stolen loot, caged birds and the Roost's upgrades ----
const LOOT_SHAPE = {
  coin: '<circle cx="12" cy="12" r="9" fill="#b9770e"/><circle cx="12" cy="11.300" r="8.400" fill="#ffd257"/><circle cx="12" cy="11.300" r="5.800" fill="none" stroke="#b9770e" stroke-width="1.300"/><path d="M12 8v6.600" stroke="#b9770e" stroke-width="2" stroke-linecap="round"/>',
  button: '<circle cx="12" cy="12" r="9" fill="#1f5f8f"/><circle cx="12" cy="11.300" r="8.400" fill="#4fa8e0"/><circle cx="12" cy="11.300" r="5.900" fill="none" stroke="#bfe4fb" stroke-width="1.200"/><g fill="#17496f"><circle cx="9.900" cy="9.200" r="1.250"/><circle cx="14.100" cy="9.200" r="1.250"/><circle cx="9.900" cy="13.400" r="1.250"/><circle cx="14.100" cy="13.400" r="1.250"/></g>',
  spoon: '<g transform="rotate(38 12 12)"><path d="M11 11h2l.6 10a1.600 1.600 0 0 1-3.200 0z" fill="#9aa8b8" stroke="#56677a" stroke-width="1"/><ellipse cx="12" cy="6.800" rx="4" ry="5.300" fill="#dfe7ef" stroke="#56677a" stroke-width="1.200"/><ellipse cx="11" cy="5.800" rx="1.300" ry="2.200" fill="#fff"/></g>',
  ring: '<circle cx="12" cy="15" r="6" fill="none" stroke="#a86a00" stroke-width="4"/><circle cx="12" cy="15" r="6" fill="none" stroke="#ffc933" stroke-width="2.400"/><path d="M8.500 4.500h7l2 2.600L12 12 6.500 7.100z" fill="#e8456b" stroke="#8c1836" stroke-width="1"/><path d="M8.500 4.500 12 7.200l3.500-2.700" fill="none" stroke="#ffc2d1" stroke-width="1"/>',
};
const lootPic = (kind, size = 22) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true">${LOOT_SHAPE[kind]}</svg>`;
// The loot near you, at any event you're standing in.
function lootList() {
  const p = me(); if (!p || !S.pos || S.look) return [];
  return kingsNow(p).filter((k) => distance(S.pos, k) <= MOB.range).flatMap((k) => [...lootNear(k, partOf(p, k), S.pos, kingNow(k)), ...dropList(p, k)].map((x) => ({ k, x })));
}
function pickLoot(king, id, auto = false) {
  const p = me(), got = lootList().find((q) => q.k.id === king && q.x.id === id); if (!got) return;
  const { k, x } = got, d = distance(x, S.pos);
  if (d > (x.drop ? 45 : FEATHER.pickUp)) { if (!auto) toast(`${x.name}: walk closer to pick it up (${Math.round(d)} m away).`); return; }
  const mine = myKing(p, k), first = !mine.loot; takeLoot(mine, x, kingNow(k)); gainXp(3); if (x.drop) changeRaid(k, (r) => { const f = r.fl[x.drop]; if (!f) return false; f.got = { ...f.got, [p.id]: 1 }; }).catch(() => {}); quick(`${x.name}: ${carried(mine)} loot`, lootPic(x.kind, 18));
  if (first) pop({ title: 'Stolen loot!', sub: 'The pigeons keep dropping shiny things. Take them to the Rebel Roost to swap for supplies and King\'s Coins, or to help build it up.', icon: lootPic(x.kind, 36) });
  savePlayer(); renderFeathers(); if (S.sheet?.kind === 'roost') refreshSheet();
}
const atRoost = (k) => !!S.pos && distance(S.pos, k) <= RANGE.outpostAttack;
const kingCoins = (p, k, n) => { if (!n) return; if (k.test) p.coinsTest = pretendOf(p) + n; else p.coins = coinsOf(p) + n; };
function tradeLoot(p, k, mine, n) {
  const coins = handIn(mine, n), each = n * LOOT.per, full = ['wood', 'grain', 'stone'].filter((r) => gain(p, r, each) < each).length; kingCoins(p, k, coins); if (full) toast('Your storehouses are full, so some of it was left behind. Upgrade a Storehouse to hold more, or give your loot to an upgrade.');
  log(`You swapped ${n} loot for ${each} each of wood, grain and stone${coins ? `, and ${coins} King's Coin${coins === 1 ? '' : 's'}` : ''}.`); quick(`+${each} of each${coins ? `, ${coins} King's Coin${coins === 1 ? '' : 's'}` : ''}`, coinPic(18));
}
// Birds you've freed go with you until you get to the Roost.
function bringBirds(p, pos) {
  for (const k of kingsNow(p)) {
    const mine = partOf(p, k), n = mine?.follow || 0; if (!n || distance(pos, k) > RANGE.outpostAttack || kingStage(k, now()) >= STAGES.length) continue;
    mine.follow = 0; mine.brought = (mine.brought || 0) + n; addRoost(p, k, FREED, n); kingCoins(p, k, CAGE.coins); gainXp(25);
    if (S.settings.guide?.type === 'roost' && S.settings.guide.id === k.id) setGuide(null);
    log(`${nBirds(n)} you freed joined your side at the Rebel Roost.`); pop({ title: `${n} new fighters!`, sub: `The birds you freed are at the Roost, and will fight for you until the King goes. They take up none of your room. +${CAGE.coins} King's Coins.`, icon: '🕊️', tap: () => openSheet('roost', { id: k.id }) });
    savePlayer(true); renderMarkers();
  }
}
function markCage(key, k, c) {
  const html = `<span class="hit wide"></span><span class="count mob-tag" style="background:#9a6412">🗝️ Caged birds</span>`; let m = markers.get(key);
  if (!m) { m = map.marker([c.lat, c.lng], { className: 'pin struct', html, onClick: () => openSheet('mob', { id: c.id, king: k.id }) }); markers.set(key, m); }
}
function cageSheet(p, s, k) {
  const m = foeAt(p, k, s.id), head = `<div class="op-nav"><button class="op-back" data-act="roost-open" data-id="${esc(k.id)}">‹ Rebel Roost</button></div><div class="head" style="--c:#9a6412"><h2>Caged birds</h2><p>${esc(m?.name || k.name)}</p></div>`;
  if (!(m?.left > 0)) return `${head}<p>This cage is empty. The birds are free!</p>`;
  if (!cagesLeft(k, partOf(p, k), kingNow(k)).some((c) => c.id === m.id)) return `${head}<p class="note">The cages can only be opened in the daytime, from ${DAYTIME[0]} in the morning to ${DAYTIME[1] - 12} at night.</p>`;
  const { here, list } = squadSources(p, k, m);
  return `${head}<div class="stats"><div><b>${m.birds}</b><small>birds locked up</small></div><div><b>${m.left}</b><small>guard${m.left === 1 ? '' : 's'}</small></div>${S.pos ? `<div><b>${metres(distance(S.pos, m))}</b><small>from you</small></div>` : ''}</div>
  <p class="note">Beat the guard${m.left === 1 ? '' : 's'}, then <b>walk the birds to the Rebel Roost</b>. They'll fight for you until the King goes, take up none of your room for birds, and earn you ${CAGE.coins} King's Coins.</p>
  <h3>Attack</h3>${here ? squadPick(p, s, k, m, here, list, squadsOut(p, k)) : `<p class="note">Somebody has to be here to open the cage. Walk within ${RANGE.outpostAttack} m of it.</p>${guideRow({ type: 'mob', king: k.id, id: m.id, name: `Cage at ${m.name}`, lat: m.lat, lng: m.lng })}`}`;
}
// On the Roost's page: what you're carrying, the cages left, and the upgrades.
function townBlock(p, k, t) {
  const mine = partOf(p, k), i = kingStage(k, t), at = atRoost(k), n = carried(mine), near = atEvent(k), cages = near ? cagesLeft(k, mine, kingNow(k)) : [], dark = i >= 1 && !inDaytime(k, kingNow(k));
  const loot = `<h3>Stolen loot</h3><p class="note">${i < 1 ? 'When the pigeons land, they\'ll drop shiny things all over town. People there can pick them up.' : n ? `You're carrying <b>${n}</b>. ${at ? 'Swap it, or put it towards an upgrade below.' : 'Walk it to the Roost to use it.'}` : `The pigeons keep dropping shiny things round town. Walk past to pick them up, then bring them here.${dark ? ` They'll be back at ${DAYTIME[0]} in the morning.` : ''}`}</p>${n && at ? `<button class="go" data-act="roost-trade" data-id="${esc(k.id)}">Swap it all<small>${n * LOOT.per} each of wood, grain and stone</small></button>` : ''}`;
  const cage = i < 1 ? '' : `<h3>Caged birds</h3><p class="note">${mine?.follow ? `<b>${nBirds(mine.follow)} are following you.</b> Bring them here, to the Roost.` : cages.length ? 'Beat the guards, then walk the birds here. They\'ll fight for you until he goes.' : near ? (dark ? `The cages can be opened again from ${DAYTIME[0]} in the morning.` : (k.waves || 0) < 3 ? 'You\'ve opened them all. More turn up with each wave.' : 'You\'ve opened them all!') : 'The pigeons have locked birds up near the Roost. Only people in town can free them.'}</p>${cages.length ? `<ul class="olist">${cages.map((c) => `<li class="low"><span class="ot"><b>Cage at ${esc(c.name)}</b><small>${nBirds(c.birds)}, ${c.left} guard${c.left === 1 ? '' : 's'} · ${metres(distance(S.pos, c))} from you</small></span><button class="mini hot" data-act="roost-mob" data-mob="${esc(c.id)}" data-id="${esc(k.id)}">Free</button></li>`).join('')}</ul>` : ''}`;
  const can = afford(p.res, SUPPLY.cost), works = Object.entries(WORKS).filter(([id]) => workOpen(k, kingNow(k))(id)).map(([id, w]) => {
    const done = workDone(k, id), cost = workPrice(k, id), had = Math.min(cost, k.works?.[id]?.n || 0);
    return `<div class="work ${done ? 'done' : ''}"><span class="wk-ic">${w.icon}</span><span class="wk-t"><b>${w.name}</b><small>${w.say}</small>${done ? '<small class="wk-ok">✓ Built</small>' : `<span class="wk-bar" role="img" aria-label="${had} of ${cost}"><i style="width:${(100 * had) / cost}%"></i><em>${had} of ${cost}</em></span><span class="wk-b"><button class="mini" data-act="roost-work" data-id="${esc(k.id)}" data-work="${id}" data-with="res" ${can ? '' : 'disabled'}>Give supplies (+${SUPPLY.worth})</button>${n && at ? `<button class="mini" data-act="roost-work" data-id="${esc(k.id)}" data-work="${id}" data-with="loot">Give loot (+${Math.min(n, cost - had)})</button>` : ''}</span>`}</span></div>`; }).join('');
  return `${loot}${cage}<h3>Build up the Roost</h3><p class="note">Everyone on every team builds these together, wherever they are. One lot of supplies is ${costText(SUPPLY.cost)}. It all counts towards your effort.</p>${works}`;
}
async function giveToWork(p, k, id, how) {
  if (!k || !WORKS[id] || S.giving) return;
  const mine = myKing(p, k), loot = how === 'loot', n = loot ? carried(mine) : SUPPLY.worth; if (loot ? !n || !atRoost(k) : !afford(p.res, SUPPLY.cost)) return refreshSheet();
  let used = 0, built = false; S.giving = true;
  try {
    if (k.sq) { const r = await S.store.txKing(k.sq, k.id, (cur) => { used = 0; if (!cur) return null; used = giveWork(cur, p, id, n, kingT()); return used ? cur : undefined; }); built = workDone(r, id); }
    else { used = giveWork(k, p, id, n, now()); built = workDone(k, id); delete k.who; }
  } catch { used = 0; toast('That didn\'t reach the server. Try again.'); }
  S.giving = false; p = me(); if (!used) return refreshSheet();
  const part = myKing(p, kingOf(p, k.id) || k); (part.did ||= { kill: 0, fights: 0, here: 0 }).aid = (part.did.aid || 0) + used;
  if (loot) kingCoins(p, k, handIn(part, used)); else spend(p.res, SUPPLY.cost);
  gainXp(5); quick(built ? `${WORKS[id].name} built!` : `+${used} for the ${WORKS[id].name.replace(/^N/, 'n')}`, WORKS[id].icon); if (built) log(`The ${WORKS[id].name} is built at the Rebel Roost! ${WORKS[id].say}`, true);
  savePlayer(true); renderHud(); refreshSheet();
}
// ---- the practice sky battle (skyfight.js, skyscene.js) ----
function skySheet() {
  const p = me(), s = S.sheet, nest = realNests(p)[0] || p.nests[0]; s.kindOf ||= 'plain'; if (s.count == null) s.count = SKY.most;
  return `<div class="head" style="--c:#2f6fb3"><h2>Practice sky battle</h2><p>These are pretend birds, so you can't lose any</p></div>
  <h3>Who are you fighting?</h3><div class="fchips">${Object.entries(SKY_KINDS).map(([id, k]) => `<button class="fchip ${s.kindOf === id ? 'on' : ''}" data-act="sky-kind-${id}">${k.name}</button>`).join('')}</div><p class="note">${SKY_KINDS[s.kindOf].say} There are ${SKY.foes} of them.</p>
  <h3>How many birds?</h3>${countPicker(SKY.most, 'pretend birds')}
  <p class="note">Only ${SKY.squad} fight at a time. The rest circle, and fill the gaps in the next round.${nestStrength(nest) > 1 ? ` They're as strong as the birds from ${esc(nestName(nest, p.nests.indexOf(nest)))}.` : ''}</p>
  <h3>Your moves</h3><ul class="olist">${Object.values(INTENTS).map((x) => `<li class="ok"><span class="ot"><b>${x.say}</b></span><small>${MOVES[x.best].icon} ${MOVES[x.best].name}</small></li>`).join('')}</ul><p class="note">Pick the right one and your birds hit ${Math.round((SKY.bonus - 1) * 100)}% harder that round. Miss it, and they fight as normal.</p>
  <button class="go" data-act="sky-go">Start the battle</button>`;
}
function skyAct(act) {
  const s = S.sheet;
  if (act.startsWith('kind-')) { s.kindOf = act.slice(5); return refreshSheet(); }
  if (act === 'go') { const { kindOf, count } = s; closeSheet(); return startSky(kindOf, count); }
}
function startSky(kind, birds) {
  const p = me(), nest = realNests(p)[0] || p.nests[0]; endSky(); closeNestView(); if (inTown()) overview.close();
  const b = newSky({ id: uid(), t: Date.now(), birds, str: nestStrength(nest), kind }), c = S.look || !S.pos ? map.map.getCenter() : S.pos, lead = royalsOf(p)[0];
  showSky(b, c, lead);
}
// real: for one against a flock in skyraid.js, what skyRound needs. Without it, it's only practice.
function showSky(b, c, lead, real = null) {
  const p = me(), birds = b.sent, kind = b.kind;
  S.skyBattle = { b, at: { lat: c.lat, lng: c.lng }, frames: 0, slow: 0, began: performance.now(), ...real, real: !!real }; const v = S.skyBattle; skyWorld();
  if (S.settings.skyShow !== false) { v.item = map.world.add('sky', { team: p.team, color: TEAMS[p.team].color, sent: birds, foes: b.foes, kind, ...(lead ? { lead: { sp: lead.sp, gold: lead.gold } } : {}) }, [c.lat, c.lng]); v.item.show(b); }
  document.body.classList.add('in-sky'); $('#skyfight').hidden = false; $('#skyfight')._sig = null; v.timer = setInterval(skyTick, 100); skyTick();
  // How smoothly it ran, to show at the end.
  let last = performance.now(); const beat = (t) => { if (S.skyBattle !== v) return; if (!v.b.over) { v.frames++; v.slow = Math.max(v.slow, t - last); v.ran = t - v.began; } last = t; requestAnimationFrame(beat); }; requestAnimationFrame(beat);
}
function endSky() { const v = S.skyBattle; if (!v) return; if (v.real && !v.b.over) return; clearInterval(v.timer); v.item?.remove(); S.skyBattle = null; document.body.classList.remove('in-sky'); $('#skyfight').hidden = true; }
const SKY_OVER = { won: ['You won!', 'The pigeons scattered and dropped their loot.'], lost: ['Beaten back', 'All your birds are bruised or lost.'], back: ['You pulled back', 'The rest of your birds got away safely.'], time: ['Time\'s up', 'Neither side gave way. The pigeons left are still circling.'] };
function skyTick() {
  const v = S.skyBattle; if (!v) return; const t = Date.now(), s = v.b, el = $('#skyfight'), was = `${s.round}${s.phase}`;
  if (v.real && !s.over) { const f = raidOf(kingOf(me(), v.k))?.fl[v.f]; if (!f && !v.wait) pullBack(s, t); else if (f) foesLeft(s, f.beaten ? 0 : f.left - (v.wait || 0) - (s.dealt - v.done.kill), t); } // others may be fighting them too
  stepSky(s, t); if (v.real) skyRound(v); const prize = v.real && S.skyPrize?.id === v.k + v.f ? S.skyPrize.say : '';
  if (was !== `${s.round}${s.phase}`) { if (s.phase === 'clash') sound(s.last.good ? 'reward' : 'chirp'); if (s.over) sound(s.over === 'won' ? 'level' : 'warn'); }
  const sig = `${s.round}|${s.phase}|${s.pick}|${s.leaving}|${v.item ? 1 : 0}|${s.over ? `${prize}${v.kills}` : ''}`;
  if (el._sig !== sig) {
    el._sig = sig; const ours = s.ready, sum = ours + s.foes || 1, l = s.last;
    const bar = `<div class="sf-bar" role="img" aria-label="Your birds ${ours}, pigeons ${s.foes}"><i style="width:${(100 * ours) / sum}%;background:${TEAMS[me().team].color}"></i></div><div class="sf-n"><b>${ours} yours</b><span>${s.over ? '' : `Round ${s.round} of ${SKY.rounds}`}</span><b>${s.foes} pigeons</b></div>`;
    let body;
    if (s.over && v.real) body = `<p class="sf-say"><b>${SKY_OVER[s.over][0]}</b><small>${s.over === 'won' ? 'The pigeons scattered, and their loot fell on the town for people there to find.' : SKY_OVER[s.over][1]} You beat ${v.kills}. ${s.bruised} of your birds bruised, ${s.lost} lost.</small><small class="sf-fps">+${v.gold} gold for the fight${prize ? `. For winning: ${prize}` : ''}</small></p><div class="sf-moves"><button class="go" data-sky="close">Done</button></div>`;
    else if (s.over) body = `<p class="sf-say"><b>${SKY_OVER[s.over][0]}</b><small>${SKY_OVER[s.over][1]} ${s.size - s.foes} pigeons beaten, ${s.bruised} of your birds bruised and ${s.lost} lost. Right move ${s.right} of ${s.round} time${s.round === 1 ? '' : 's'}.</small><small class="sf-fps">Smoothness: about ${Math.round((v.frames * 1000) / Math.max(1, v.ran || 1))} pictures a second${v.item ? '' : ', with the show turned off'}. Longest hitch: ${(v.slow / 1000).toFixed(1)} sec.</small></p><div class="sf-moves"><button class="go" data-sky="again">Again</button><button class="ghost" data-sky="close">Close</button></div>`;
    else if (s.phase === 'choose') body = `<p class="sf-say"><b>${INTENTS[s.intent].say}</b><small>${s.pick ? `${MOVES[s.pick].name}! Here they go...` : 'Pick your move'}</small></p><div class="sf-time"><i></i></div><div class="sf-moves">${Object.entries(MOVES).map(([id, m]) => `<button data-sky="${id}" class="ghost ${s.pick === id ? 'on' : ''}" aria-pressed="${s.pick === id}"><span>${m.icon}</span>${m.name}</button>`).join('')}</div><button class="mini danger sf-back" data-sky="back">Pull back</button>`;
    else body = `<p class="sf-say"><b>${l.good ? 'Perfect move!' : l.won ? 'Your birds are winning!' : 'It\'s a tough fight!'}</b><small>${l.kill} pigeon${l.kill === 1 ? '' : 's'} beaten. ${l.bruised + l.lost ? `${[l.bruised ? `${l.bruised} of yours bruised` : '', l.lost ? `${l.lost} lost` : ''].filter(Boolean).join(', ')}.` : 'None of yours hurt.'}</small></p><button class="mini danger sf-back" data-sky="back" ${s.leaving ? 'disabled' : ''}>${s.leaving ? 'Pulling back after this round' : 'Pull back'}</button>`;
    el.innerHTML = bar + body;
  }
  const time = el.querySelector('.sf-time i'); if (time) time.style.width = `${Math.max(0, (100 * (s.until - t)) / (s.until - s.from))}%`;
}
$('#skyfight').addEventListener('click', (e) => {
  const a = e.target.closest('[data-sky]')?.dataset.sky, v = S.skyBattle; if (!a || !v) return;
  if (a === 'close') return endSky(); if (a === 'again') { endSky(); return openSheet('sky'); }
  if (a === 'back') pullBack(v.b, Date.now()); else pickMove(v.b, a); skyTick();
});
// ---- the real sky battles (skyraid.js) ----
const raidOf = (k) => (k ? (k.sq ? S.raids.get(k.sq)?.[k.id] : k.raid) || null : null);
const kingLevel = (k) => (k.boss ? k.boss.lvl || 0 : kingLvl(k, raidOf(k)));
// Change an event's flocks. fn gets the record to edit, and gives back false to leave it. Gives back whatever fn did.
async function changeRaid(k, fn) {
  let out; const go = (cur) => { const r = cur || newRaid(k); out = fn(r); return out !== false ? r : cur ? undefined : null; };
  if (k.sq) await S.store.txKing(k.sq, k.id + RAID_TAIL, go); else { const r = go(k.raid); if (r) k.raid = r; }
  return out;
}
const raidOnce = (key, ms) => { const m = (S.raidBusy ||= new Map()); if (m.get(key) > Date.now()) return false; m.set(key, Date.now() + ms); return true; };
const inEvent = (p, k) => !!partOf(p, k)?.did || basedAt(p, k) > 0;
const skyFor = (p, k) => (myKing(p, k).sky ||= {}); // your part: { won: { [flock]: shares paid }, day, wins, coins, lure }
const winsToday = (p, k) => { const s = partOf(p, k)?.sky; return s && s.day === Math.floor(kingNow(k) / DAY) ? s.wins || 0 : 0; };
function raidTick(p, k) {
  const t = kingNow(k), i = kingStep(k, t); if (i < 1 || i >= STAGES.length) return;
  const r = raidOf(k);
  if (raidDue(k, r || newRaid(k), t) && raidOnce('due' + k.id, k.sq ? 10e3 : 0)) changeRaid(k, (cur) => { const c = raidDue(k, cur, kingNow(k)); if (!c) return false; Object.assign(cur, c); }).then(() => renderMarkers()).catch(() => {});
  // Let the others know somebody is playing, so there are flocks to fight.
  const about = S.look?.king === k.id || (['roost', 'mob', 'flock'].includes(S.sheet?.kind) && [S.sheet.id, S.sheet.king].includes(k.id)) || kbHere(k);
  if (k.sq && !document.hidden && about && inEvent(p, k) && t - (r?.on?.[p.id] || 0) > 20 * 60e3 && raidOnce('on' + k.id, 60e3)) changeRaid(k, (cur) => playedNow(cur, p.id, t)).catch(() => {});
  if (!r) return;
  skyPay(p, k);
  if (S.settings.skyAlert && inEvent(p, k)) for (const f of flocksUp(r)) { const id = k.id + f.id; if (f.lure || !circling(f, t) || (S.skyTold ||= new Set()).has(id)) continue; S.skyTold.add(id); pop({ title: 'Pigeons over town!', sub: `${skyName(f)} over ${f.name}. Tap to fight them.`, icon: '🕊️', tap: () => openSheet('flock', { id: f.id, king: k.id }) }); }
}
const skyName = (f) => `${f.left} ${f.kind === 'fast' ? 'speedy pigeons' : f.kind === 'armour' ? 'armoured pigeons' : f.kind === 'treasure' ? 'pigeons with treasure' : 'pigeons'}`;
const skyCoins = (p, k, n) => { const s = skyFor(p, k), got = Math.min(n, RAID.coinMax - (s.coins || 0)); if (got > 0) { s.coins = (s.coins || 0) + got; kingCoins(p, k, got); } return Math.max(0, got); };
// Pay for flocks you helped to beat (whoever finished them off), and your share when people in town pick up the loot.
function skyPay(p, k) {
  const r = raidOf(k), t = kingNow(k); let paid = false;
  for (const f of Object.values(r?.fl || {})) {
    if (!f.beaten || !f.by?.[p.id]) continue;
    const s = skyFor(p, k), won = (s.won ||= {});
    if (!(f.id in won)) {
      won[f.id] = 0; paid = true; const day = Math.floor(t / DAY); if (s.day !== day) { s.day = day; s.wins = 0; } s.wins++;
      const full = s.wins <= RAID.fullWins, gold = Math.round(RAID.winGold * RAID.pay[f.kind] * (full ? 1 : 1 / 3)), coins = skyCoins(p, k, full ? RAID.coins : 1), token = f.kind === 'treasure' && hash(`${k.id}${f.id}${p.id}token`) % 100 < RAID.token * 100;
      p.res.gold += gold; gainXp(25); if (k.test) p.skyTest = (p.skyTest || 0) + 1; else stat('sky'); if (token) addTokens(p, 1, k.test);
      const say = `+${gold} gold${coins ? ` and ${nCoins(coins)}` : ''}${token ? ', and a re-roll token!' : ''}`; S.skyPrize = { id: k.id + f.id, say };
      log(`You helped beat the pigeons over ${f.name}. Their loot fell on the town. ${say}`, true); if (S.skyBattle?.f !== f.id) quick(`Sky battle won! ${say}`, '🕊️');
      if (token) pop({ title: 'A re-roll token!', sub: 'It fell out of the treasure sack. It rolls a Royal Bird\'s stat again for free, in the Aviary.', icon: '🎲', tap: () => openSheet('aviary') });
    }
    const n = Math.min(RAID.shareMax, Object.keys(f.got || {}).filter((x) => x !== p.id).length); if (n > won[f.id]) { const c = skyCoins(p, k, (n - won[f.id]) * RAID.share); won[f.id] = n; paid = true; if (c) quick(`Somebody picked up loot you knocked down: +${nCoins(c)}`, coinPic(18)); }
  }
  if (paid) { savePlayer(true); renderHud(); renderMarkers(); }
}
const dropList = (p, k) => (S.pos && !S.look && inDaytime(k, kingNow(k)) ? dropsOf(raidOf(k), kingNow(k)).filter((f) => !partOf(p, k)?.loot?.taken?.['drop' + f.id] && distance(S.pos, f) < 2000).map((f) => ({ id: 'drop' + f.id, drop: f.id, kind: 'ring', name: 'Loot from the sky', worth: RAID.loot[f.kind], lat: f.lat, lng: f.lng, until: f.drop })) : []);
// Birds at the Roost, best first: [{ id, n, str }]
const skyBirds = (p, k) => Object.entries(p.roosts?.[k.id]?.birds || {}).filter(([, n]) => n > 0).map(([id, n]) => { const nest = p.nests.find((x) => x.id === id); return { id, n, str: nest ? nestStrength(nest) : id === FREED ? FREED_STR : 1 }; }).sort((a, b) => b.str - a.str);
const flockWhen = (k, f) => { const t = kingNow(k), w = fighters(f, t); return t < f.at ? `Here in ${countdown(f.at - t)}` : `${w.length ? `${w.length} player${w.length === 1 ? '' : 's'} fighting` : `Leaves in ${countdown(f.until - t)}`}`; };
function flockSheet() {
  const p = me(), s = S.sheet, k = kingOf(p, s.king), r = raidOf(k), f = r?.fl[s.id], t = k ? kingNow(k) : 0, head = (sub) => `<div class="op-nav"><button class="op-back" data-act="roost-open" data-id="${esc(s.king)}">‹ Rebel Roost</button></div><div class="head" style="--c:#2f6fb3"><h2>${f ? SKY_KINDS[f.kind].name : 'Sky battle'}</h2><p>${sub}</p></div>`;
  if (!f) return `${head('Above the town')}<p>These pigeons have gone.</p>`;
  if (f.beaten) return `${head(`Over ${esc(f.name)}`)}<p>Beaten! Their loot fell on the town, and people there can pick it up${f.got ? ` (${Object.keys(f.got).length} have so far)` : ''}.</p>`;
  const w = fighters(f, t), max = Math.min(SKY.most, roostAt(p, k.id)), here = circling(f, t), full = w.length >= RAID.crowd && !w.some((x) => x.id === p.id); if (s.count == null) s.count = max;
  const go = !here ? '<p class="note">You can fight them as soon as they get here.</p>' : full ? `<p class="note">${RAID.crowd} players are fighting them already, which is the most at once. If any pigeons are left, you can have a go next.</p>`
    : !max ? `<p class="note">You need birds at the Rebel Roost that are ready to fight.</p><button class="go" data-act="roost-open" data-id="${esc(k.id)}">Open the Roost</button>`
      : `${countPicker(max, 'ready')}${royalPick(p, null, k.id)}<p class="note">Only ${SKY.squad} fight at a time, and the rest fill the gaps. Most beaten birds are only bruised, and you can pull back whenever you like.</p><button class="go danger" data-act="roost-join">Fight with ${s.count}</button>`;
  return `${head(`Over ${esc(f.name)}`)}<div class="stats"><div><b>${f.left}</b><small>of ${f.size} left</small></div><div><b>${countdown((here ? f.until : f.at) - t)}</b><small>${here ? 'until they leave' : 'until they get here'}</small></div><div><b>${w.length}</b><small>of ${RAID.crowd} fighting</small></div></div>
  <p class="note">${SKY_KINDS[f.kind].say} ${f.lure ? 'Somebody lured these, so they won\'t help the King if they get away.' : 'Any that get away join the King and make him stronger.'}</p>
  ${w.length ? `<ul class="olist">${w.map((x) => `<li style="--c:${TEAMS[x.t]?.color || '#7c3aed'}" class="king-who"><span class="ot"><b>${esc(x.n)}</b></span><small>${nBirds(x.b)} left</small></li>`).join('')}</ul>` : ''}
  <h3>Fight them</h3>${go}<button class="ghost" data-act="roost-watch">Watch from above</button>`;
}
// On the Roost's page.
function skyBlock(p, k) {
  const t = kingNow(k), i = kingStep(k, t), r = raidOf(k); if (i < 1) return '<h3>Sky battles</h3><p class="note">Once the first pigeons land, flocks will fly over town between 8 in the morning and 9 at night. You can fight them from anywhere.</p>';
  const up = flocksUp(r).sort((a, b) => a.at - b.at), lvl = kingLevel(k), wins = winsToday(p, k), day = inDaytime(k, t), next = (partOf(p, k)?.sky?.lure || 0) + lureWait(k), sky = partOf(p, k)?.sky;
  return `<h3>Sky battles</h3><p class="note">Fight flocks above the town with birds from the Roost, wherever you are. ${k.boss ? '' : 'Any that get away join the King. '}<b>King's level: ${lvl}</b>${lvl ? ` (${Math.round(lvl * KING.perLevel * 100)}% more health)` : ''}.</p>
  ${up.length ? `<ul class="olist">${up.map((f) => `<li class="low"><span class="ot"><b>${skyName(f)}</b><small>Over ${esc(f.name)} · ${flockWhen(k, f)}${f.lure ? ' · lured' : ''}</small></span><button class="mini${circling(f, t) ? ' hot' : ' plain'}" data-act="roost-flock" data-flock="${f.id}" data-id="${esc(k.id)}">${circling(f, t) ? 'Fight' : 'Look'}</button></li>`).join('')}</ul>` : `<p class="note">${!day ? `No flocks at night. They'll be back at ${DAYTIME[0]} in the morning.` : 'None about right now. More come while people are playing.'}</p>`}
  ${day ? `<button class="go alt" data-act="roost-lure" data-id="${esc(k.id)}" ${next > t || up.length >= 8 || !afford(p.res, RAID.lureCost) ? 'disabled' : ''}>Lure a flock<small>${next > t ? `Again in ${countdown(next - t)}` : `${costText(RAID.lureCost)}. They never help the King`}</small></button>` : ''}
  <p class="note">Won today: <b>${wins}</b>. The first ${RAID.fullWins} each day pay in full, and later ones pay less. King's Coins from the sky: ${sky?.coins || 0} of ${RAID.coinMax} for this event.</p>`;
}
async function lureFlock(p, k) {
  const t = kingNow(k), mine = skyFor(p, k); if ((mine.lure || 0) + lureWait(k) > t || !afford(p.res, RAID.lureCost) || !inDaytime(k, t) || S.joining) return refreshSheet();
  S.joining = true; let ok = false;
  try { ok = await changeRaid(k, (r) => { if (flocksUp(r).length >= 8) return false; playedNow(r, p.id, t); addFlock(k, r, t, p.id); }) !== false; } catch { /* said below */ }
  S.joining = false; p = me(); if (!ok) { toast('That didn\'t work. Try again in a moment.'); return refreshSheet(); }
  skyFor(p, k).lure = t; spend(p.res, RAID.lureCost); quick('Grain is out. A flock is on its way', '🐦'); savePlayer(true); renderHud(); renderMarkers(); refreshSheet();
}
// Take your birds up. They count as flying back to the Roost all along, so if the game closes mid-fight, whoever is left still gets there.
async function joinSky(p, k, s) {
  const f = raidOf(k)?.fl[s.id]; if (!f || S.skyBattle || S.joining) return refreshSheet();
  const want = Math.min(s.count || 0, SKY.most, roostAt(p, k.id)); if (want < 1) return refreshSheet();
  S.joining = true; let ok = false; try { ok = await changeRaid(k, (r) => joinFlock(r, f.id, p, want, kingNow(k))) !== false; } catch { /* said below */ }
  S.joining = false; p = me(); if (!ok) { toast('You can\'t join that one. Somebody may have beaten you to it.'); return refreshSheet(); }
  const led = canLead(p, now(), null, k.id).find((b) => b.id === s.royal), to = roostSpot(k), ids = []; let left = want, str = 0;
  for (const x of skyBirds(p, k)) {
    const n = Math.min(left, x.n); if (n < 1) break; left -= n; str += n * x.str; const r = p.roosts[k.id], id = uid(); ids.push(id);
    p.roosts = { ...p.roosts, [k.id]: { ...r, birds: { ...r.birds, [x.id]: r.birds[x.id] - n } } };
    p.flights = [...(p.flights || []), { id, purpose: 'roost', squad: k.id, air: 1, sky: f.id, target: { type: 'roost', id: k.id, name: 'the Rebel Roost' }, from: { lat: f.lat, lng: f.lng }, fromId: x.id, toPos: to, count: n, depart: now(), arrive: now() + 60e3, stops: [], ...(led && ids.length === 1 ? { royal: led.id } : {}) }];
  }
  if (!roostAt(p, k.id)) takeRoost(p, k.id);
  const birds = want - left; if (!birds) return refreshSheet(); savePlayer(true);
  const b = newSky({ id: uid(), t: Date.now(), birds, str: (str / birds) * (1 + worth(led, 'might')), tough: worth(led, 'tough'), kind: f.kind, foes: raidOf(k)?.fl[f.id]?.left || f.left });
  const near = S.pos && !S.look && distance(S.pos, f) < 400; closeSheet(); closeNestView(); if (inTown()) overview.close(); // close by, it's fought right above you
  if (!near) skyLook(k, f);
  showSky(b, near ? S.pos : f, led && { sp: led.sp, gold: led.gold }, { k: k.id, f: f.id, fl: ids, led: led?.id, done: { kill: 0, lost: 0, bruised: 0 }, kills: 0, gold: 0, effort: 0, q: Promise.resolve() });
  renderHud(); renderMarkers();
}
// Point the camera at a flock.
function skyLook(k, f) { visitKing(k); S.kb = { k: k.id, id: f.id }; map.map.easeTo({ center: [f.lng, f.lat], zoom: 17, pitch: 50, offset: [0, 70], duration: 900 }); kingBarTick(); }
// After each round: birds lost and bruised, and what you beat comes off everyone's flock.
function skyRound(v) {
  if (v.ended) return; const s = v.b, d = { kill: s.dealt - v.done.kill, lost: s.lost - v.done.lost, bruised: s.bruised - v.done.bruised }, end = !!s.over; if (!(d.kill || d.lost || d.bruised || end)) return; v.ended = end;
  const p = me(), k = kingOf(p, v.k), mine = (p.flights || []).filter((f) => v.fl.includes(f.id)); v.done = { kill: s.dealt, lost: s.lost, bruised: s.bruised };
  for (let i = 0, a = d.lost, b = d.bruised, miss = 0; (a || b) && miss < mine.length; i++) { const f = mine[i % mine.length]; if (f.count - (f.hurt || 0) < 1) { miss++; continue; } miss = 0; if (a) { a--; f.count--; } else { b--; f.hurt = (f.hurt || 0) + 1; } }
  for (const f of mine) f.arrive = now() + 60e3; if (d.lost) stat('birdsLost', d.lost);
  if (end) { // off they go, back to the Roost
    if (s.over === 'lost' && v.led) royalRest(p, v.led);
    for (const f of mine) { delete f.sky; if (f.royal) { f.led = f.royal; delete f.royal; } f.depart = now(); f.arrive = now() + SWOOP; } p.flights = p.flights.filter((f) => !v.fl.includes(f.id) || f.count > 0); renderFlights();
  }
  savePlayer(true); renderHud(); if (!k) return;
  const x = { kill: d.kill, hurt: d.lost + d.bruised, birds: s.ready, done: end, ...(d.kill || d.lost || d.bruised ? { pick: s.last?.good ? s.pick || '' : '', how: s.intent } : {}) };
  v.wait = (v.wait || 0) + d.kill;
  v.q = v.q.then(() => changeRaid(k, (r) => hitFlock(k, r, v.f, p, x, kingNow(k)))).catch(() => 0).then((n) => {
    v.wait -= d.kill; const q = me(), kk = kingOf(q, v.k); if (!kk) return; const kind = s.kind, full = winsToday(q, kk) < RAID.fullWins;
    if (n) { const gold = Math.round(n * RAID.gold * RAID.pay[kind] * (full ? 1 : 1 / 3)), e = Math.round(n * RAID.pay[kind]), did = (myKing(q, kk).did ||= { kill: 0, fights: 0, here: 0 }); did.effort = (did.effort || 0) + e; did.kill += n; q.res.gold += gold; v.kills += n; v.gold += gold; v.effort += e; }
    if (end) { const kill = v.kills; if (kill) { (myKing(q, kk).did ||= { kill: 0, fights: 0, here: 0 }).fights++; gainXp(10); } log(`Sky battle over ${raidOf(kk)?.fl[v.f]?.name || 'the town'}: ${kill} pigeon${kill === 1 ? '' : 's'} beaten, ${s.bruised} of your birds bruised and ${s.lost} lost. +${v.gold} gold.`, false, null, { they: kill, you: s.lost }); if (kk.sq && v.effort) S.store.txKing(kk.sq, kk.id, (cur) => { if (!cur) return null; joinKing(cur, q, v.effort); return cur; }).catch(() => {}); skyPay(q, kk); }
    savePlayer(true); renderHud(); renderMarkers();
  });
}
// The flocks everyone nearby can see: the nearest battle in full, and a couple of others just circling.
function skyWorld() {
  const items = (S.skyItems ||= new Map()), p = me(), eye = S.look ? map.map?.getCenter?.() : S.pos, seen = new Set();
  if (p && eye && !S.skyBattle && S.settings.skyShow !== false && !document.hidden && !inTown() && !S.nv) {
    const l = kingsNow(p).flatMap((k) => Object.values(raidOf(k)?.fl || {}).filter((f) => f.left > 0 || (f.beaten && kingNow(k) - f.beaten < 9000 && items.has(`${k.id}${f.id}!`))).map((f) => ({ k, f, t: kingNow(k), at: flockAt(f, kingNow(k)) }))).map((x) => ({ ...x, d: distance(eye, x.at) })).filter((x) => x.d < 4000).sort((a, b) => a.d - b.d);
    const war = l.find((x) => x.f.beaten || fighters(x.f, x.t).length);
    for (const x of [...new Set([war, ...l])].filter(Boolean).slice(0, 3)) {
      const { k, f, t, at } = x, key = `${k.id}${f.id}${x === war ? '!' : ''}`; seen.add(key); let q = items.get(key);
      if (!q) {
        const w = fighters(f, t)[0], team = w?.t && TEAMS[w.t] ? w.t : p.team;
        items.set(key, q = { it: map.world.add('sky', x === war ? { team, color: TEAMS[team].color, sent: 30, foes: Math.max(1, f.left), kind: f.kind } : { idle: 1, kind: f.kind }, [at.lat, at.lng]), round: 1, was: f.last?.t });
      }
      q.k = k; q.f = f; q.it.setLatLng([at.lat, at.lng]);
      if (x === war) {
        const c = f.last, fresh = c && t - c.t < SKY.clash; if (c && c.t !== q.was && !fresh) { q.was = c.t; q.round++; }
        const how = c?.how || 'charge'; q.it.show({ round: q.round, phase: f.beaten && t - f.beaten > 3500 ? 'over' : fresh ? 'clash' : 'choose', over: f.beaten ? 'won' : null, intent: fresh ? how : ['bunch', 'charge', 'run'][q.round % 3], pick: fresh ? c.pick || null : null, last: c ? { kill: c.kill, lost: 0, bruised: c.hurt } : null, ready: Math.max(1, fighters(f, t).reduce((a, y) => a + y.b, 0)), foes: f.left });
      }
    }
  }
  for (const [key, q] of items) if (!seen.has(key)) { q.it.remove(); items.delete(key); }
}
// Flocks on their way glide in smoothly.
setInterval(() => { for (const q of S.skyItems?.values() || []) { const t = kingNow(q.k); if (t < q.f.at) { const at = flockAt(q.f, t); q.it.setLatLng([at.lat, at.lng]); markers.get(`sky${q.k.id}${q.f.id}`)?.setLatLng([at.lat, at.lng]); } } }, 100);
// ---- being there: the event out in the world ----
// Go and look, wherever it is: the camera flies there, and you can move between the mobs, attack from the Roost and watch your
// birds go in. It shows no more of what's round it than you could see anyway (setArea only loads the ground).
const seeRow = (k, mob) => `<button class="go alt" data-act="roost-visit" data-id="${esc(k.id)}"${mob ? ` data-mob="${esc(mob)}"` : ''}>${S.look?.king === k.id ? 'Back to the view' : mob ? 'Watch from above' : 'Go and look<small>See the event from above, wherever you are</small>'}</button>`;
const KING_NEAR = MOB.range + 1000; // metres from the Roost that count as being at the event
const kbHere = (k) => !S.look && atEvent(k);
// The event the bar is about: the one you're looking at, else the nearest one that's any use to you.
function kbEvent(p) {
  const on = kingsNow(p).filter((k) => kingStage(k, now()) < STAGES.length);
  if (S.look) return on.find((k) => k.id === S.look.king) || null;
  const far = (k) => Math.min(...[S.pos, ...p.nests].filter(Boolean).map((n) => distance(n, k)));
  return on.find(kbHere) || on.filter((k) => kingNear(p, k)).sort((a, b) => far(a) - far(b))[0] || null;
}
const kbList = (k) => { const at = kbHere(k) ? S.pos : k; return [...foesOf(k).sort((a, b) => !!b.boss - !!a.boss || distance(at, a) - distance(at, b)), ...flocksUp(raidOf(k)).filter((f) => circling(f, kingNow(k))).sort((a, b) => distance(at, a) - distance(at, b)).map((f) => ({ ...f, sky: true })), ...(kbHere(k) ? cagesLeft(k, partOf(me(), k), kingNow(k)).sort((a, b) => distance(at, a) - distance(at, b)) : []), { roost: true, id: 'roost', name: 'Rebel Roost', lat: k.lat, lng: k.lng }]; };
function kbNow(k) { const l = kbList(k), i = S.kb?.k === k.id ? l.findIndex((x) => x.id === S.kb.id) : -1; return { l, i: Math.max(0, i), x: l[Math.max(0, i)] }; }
function visitKing(k, id) {
  if (S.look?.king !== k.id) {
    lookFrom(k, MOB.range + 500, `👑 Pigeon King · ${k.name}`, 'the Roost', true); S.look.king = k.id; document.body.classList.add('in-king');
    $('#lookSub').textContent = 'Drag to look around. Tap any pigeons to attack them.';
  } else closeSheet();
  kbGo(k, id || kbNow(k).x.id);
}
function kbGo(k, id) {
  S.kb = { k: k.id, id }; const { x } = kbNow(k);
  if (S.look) { map.map.easeTo({ center: [x.lng, x.lat], zoom: 16.4, pitch: 50, duration: 900 }); if (!S.placesCentre || distance(S.placesCentre, x) > 1000) loadPlaces(x, true, true); }
  renderMarkers(); kingBarTick();
}
const mobCount = (x) => (x.sky ? `${skyName(x)} overhead` : x.cage ? `${nBirds(x.birds)} locked up` : x.boss ? `${Math.ceil(x.left)} of ${x.size} health` : `${x.left} ${x.guard ? 'Royal Guards' : x.sort === 'fast' ? 'speedy' : x.sort ? 'armoured' : 'pigeons'}`);
function kingBarTick() {
  const el = $('#kb'), btn = $('#kingBtn'), p = me(), k = p && kbEvent(p), full = !!k && (!!S.look || (kbHere(k) && S.kbShut !== k.id));
  const led = !S.look && S.settings.guide?.type === 'mob'; // the gold arrow's own bar says it all
  btn.hidden = !k || !!S.look || full; $('#kbBtns').hidden = !full; el.hidden = !full || led;
  $('#roostBtn').hidden = !k; $('#roostBadge').textContent = (k && roostAt(p, k.id)) || '';
  if (full) document.body.style.setProperty('--kb-h', `${led ? ($('#guide').offsetHeight || 60) + 16 : el.offsetHeight || 90}px`); // the Roost and Event map buttons sit just above the bar
  document.body.classList.toggle('kb-on', full && !led); if (!full || led) return;
  const { l, i, x } = kbNow(k), out = squadsOut(p, k), d = kbHere(k) ? distance(S.pos, x) : null, close = d != null && d <= RANGE.outpostAttack, foes = l.filter((y) => !y.roost && !y.cage && !y.sky).length;
  const following = partOf(p, k)?.follow || 0, what = x.roost && following ? `Bring your ${nBirds(following)} here` : x.roost ? `${nBirds(roostAt(p, k.id))} of yours here` : mobCount(x);
  const first = foes || x.cage || x.sky || (x.roost && following) ? '' : `${kingStage(k, now()) ? 'All clear' : 'No pigeons yet'}. ${STAGES[kingStage(k, now()) + 1] ? `${STAGES[kingStage(k, now()) + 1].name} in ${timeLeft(stageAt(k, kingStage(k, now()) + 1) - now())}` : ''}`;
  const act = x.roost || x.sky || d == null || close ? ['open', x.roost ? 'Open' : close || x.sky ? 'Fight' : 'Attack'] : ['walk', 'Walk there'];
  const html = `${S.look ? '' : '<button class="kb-x" data-kb="shut" aria-label="Make this smaller">×</button>'}${l.length > 1 ? '<button class="kb-n" data-kb="prev" aria-label="Previous place">‹</button>' : ''}<button class="kb-t" data-kb="open"><b>${x.boss ? '👑 ' : x.sky ? '🕊️ ' : x.cage ? '🗝️ ' : ''}${esc(x.boss ? 'The King' : x.sky ? `Over ${x.name}` : x.cage ? `Cage at ${x.name}` : x.name)}</b><small>${first || what}</small><small class="kb-s">${x.sky ? flockWhen(k, x) : !foes && !x.cage ? '' : d != null && !close ? `${metres(d)} ${dirTo(S.pos, x)}` : x.cage ? '' : out ? `${out} squad${out === 1 ? '' : 's'} out` : i < foes ? `${i + 1} of ${foes}` : `${foes} mob${foes === 1 ? '' : 's'} left`}</small></button>${l.length > 1 ? '<button class="kb-n" data-kb="next" aria-label="Next place">›</button>' : ''}<button class="go ${(close && !x.roost) || x.sky ? 'danger' : ''}" data-kb="${act[0]}">${act[1]}</button>`;
  if (el._html !== html) { el.innerHTML = html; el._html = html; }
  el.classList.toggle('near', close && !x.roost && !x.sky);
}
$('#kb').addEventListener('click', (e) => {
  const a = e.target.closest('[data-kb]')?.dataset.kb, p = me(), k = p && kbEvent(p); if (!a || !k) return;
  const { l, i, x } = kbNow(k);
  if (a === 'shut') { S.kbShut = k.id; return kingBarTick(); }
  if (a === 'prev' || a === 'next') return kbGo(k, l[(i + (a === 'next' ? 1 : l.length - 1)) % l.length].id);
  if (a === 'walk') return kbWalk(k, x);
  return x.roost ? openSheet('roost', { id: k.id }) : x.sky ? openSheet('flock', { id: x.id, king: k.id }) : openSheet('mob', { id: x.id, king: k.id });
});
function kbWalk(k, x) {
  if (!x) return;
  startGuide('place', { type: 'mob', king: k.id, id: x.id, name: x.boss ? 'The Pigeon King' : x.cage ? `Cage at ${x.name}` : x.name, lat: x.lat, lng: x.lng }); S.kb = { k: k.id, id: x.id }; kingBarTick();
}
// The event map: a view of the town map with only the event on it (king in mapviews.js). It's about the event you opened it for, else the bar's.
function mapEvent(p) { if (!p) return null; const k = S.mapKing && kingOf(p, S.mapKing); return k && kingStage(k, now()) < STAGES.length ? k : kbEvent(p); }
function kingMap(p) {
  const k = mapEvent(p); if (!k) return null;
  const next = STAGES[kingStage(k, now()) + 1];
  return { k, stage: kingStage(k, now()), foes: foesOf(k), done: Object.values(k.mobs || {}).filter((m) => !(m.left > 0)), here: S.pos && distance(S.pos, k) <= KING_NEAR ? S.pos : null, reach: RANGE.outpostAttack, truce: MOB.range, cages: S.pos && distance(S.pos, k) <= KING_NEAR ? cagesLeft(k, partOf(p, k), kingNow(k)) : [], next: nextWave(k, kingNow(k)), sky: flocksUp(raidOf(k)).map((f) => ({ ...f, ...flockAt(f, kingNow(k)), here: circling(f, kingNow(k)), say: skyName(f) })), drops: dropList(p, k),
    wave: next ? `${next.name}: ${dayClock(stageAt(k, kingStage(k, now()) + 1))}` : '' };
}
function openKingMap(k) {
  S.mapKing = k.id; if (S.sheet) closeSheet(); closeNestView(); overview.view = 'king'; overview.onView('king');
  if (inTown()) overview.setView('king'); else overview.open(townData());
}
$('#roostBtn').onclick = $('#kbRoost').onclick = () => { const p = me(), k = p && kbEvent(p); if (k) openSheet('roost', { id: k.id }); };
$('#kbMap').onclick = () => { const p = me(), k = p && kbEvent(p); if (k) openKingMap(k); };
$('#kingBtn').onclick = () => { const p = me(), k = p && kbEvent(p); if (!k) return; if (kbHere(k)) { S.kbShut = null; return kingBarTick(); } visitKing(k); };
// Being guided to a mob: once it's beaten, on to the next nearest. The King moves about, so the arrow follows him. true: it has been dealt with.
function guideMob() {
  const g = S.settings.guide; if (g?.type !== 'mob' || !me()) return false;
  const k = kingOf(me(), g.king); if (!k) { if (kingPending(me(), g.king)) return false; setGuide(null); return true; }
  const m = foeAt(me(), k, g.id); if (m?.left > 0) { if (distance(m, g) > 5) Object.assign(g, { lat: m.lat, lng: m.lng, told: false }); return false; }
  if (g.id.startsWith('cage:')) { setGuide(null); return true; } // landMob sends you on to the Roost
  const next = S.pos && foesOf(k).filter((x) => !x.guard).sort((a, b) => distance(S.pos, a) - distance(S.pos, b))[0];
  S.kb = next ? { k: k.id, id: next.id } : null;
  setGuide(next ? 'place' : null, next && { type: 'mob', king: k.id, id: next.id, name: next.boss ? 'The Pigeon King' : next.name, lat: next.lat, lng: next.lng }); kingBarTick();
  toast(next ? `${g.name} is clear! On to ${next.boss ? 'the Pigeon King' : next.name}.` : 'Every pigeon here is beaten!'); return true;
}
// The testers' switches, in Settings.
const testKing = (p) => p?.kingTest || kingsNow(p).find((k) => k.sq && k.test) || null;
function kingTools() {
  const p = me(); if (!p) return '';
  const k = testKing(p), i = k ? kingStage(k, now()) : 0;
  return `<div class="acct"><b>Pigeon King test</b><small>${k && STAGES[i] ? `${k.sq ? `Shared with every tester, ${helpers(k).length} helping. ` : 'Only you can see it. '}Near ${esc(k.name)}. Stage ${i + 1} of ${STAGES.length}: ${STAGES[i].name}. ${mobsLeft(k).length} mobs left.` : `Start a pretend event where you are: just for you, or one that every tester nearby can join. When they're switched on for everyone, the next will start on ${new Date(nextStart(now())).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })}. You can play it from the rumour to the King.`}</small><button class="ghost" data-act="roost-sky">Practice sky battle</button>${k ? `<button class="ghost" data-act="roost-open" data-id="${esc(k.id)}">Open the Roost</button><button class="ghost" data-act="roost-loot">Give me 10 loot</button><button class="ghost" data-act="roost-build">Build the next Roost upgrade</button><button class="ghost" data-act="roost-skip">${i < STAGES.length - 1 ? `Skip to: ${STAGES[i + 1].name}` : 'Skip to the end'}</button>${mobsLeft(k).length ? '<button class="ghost" data-act="roost-clear">Clear one mob</button>' : ''}${foeOf(k, 'king') ? '<button class="ghost" data-act="roost-hit">Take a fifth off the King\'s health</button>' : ''}${i > 0 ? '<button class="ghost" data-act="roost-bring">Bring a flock for a sky battle<small>A different kind each time</small></button>' : ''}<button class="ghost" data-act="roost-crowd">Pretend players: ${k.players || 1}<small>Tap to change. Counts from the next wave</small></button><button class="ghost danger" data-act="roost-end">End the event now</button>` : `<button class="ghost" data-act="roost-start">Start one just for me</button><button class="ghost" data-act="roost-far">Start one 9 km away<small>Just for you, to try joining in from a distance</small></button>${S.store.shared ? '<button class="ghost" data-act="roost-share">Start a shared one<small>Every tester within about 50 km can join in</small></button><button class="ghost" data-act="roost-timed">Start one the way the timetable will<small>In a real town near your first nest. Every tester nearby can join in</small></button>' : ''}`}${statueTier(p) < STATUES.length ? '<button class="ghost" data-act="roost-statue">Pretend wins for the next statue</button>' : ''}${p.crownTest || p.kingsTest ? `<button class="ghost" data-act="roost-uncrown">Undo my ${Math.max(p.crownTest || 0, p.kingsTest || 0)} pretend King win${Math.max(p.crownTest || 0, p.kingsTest || 0) === 1 ? '' : 's'}</button>` : ''}${p.skyTest ? '<button class="ghost" data-act="roost-unsky">Undo my pretend sky wins</button>' : ''}${royalsOf(p).some(isChamp) ? '' : '<button class="ghost" data-act="roost-champ">Pretend wins for my Team Champion</button>'}<button class="ghost" data-act="roost-egg">Give me a pretend Royal Egg</button><button class="ghost" data-act="roost-token">Give me a pretend re-roll token</button>${eggsOf(p).length ? '<button class="ghost" data-act="roost-hatch">Hatch the next egg now</button>' : ''}${[...eggsOf(p), ...royalsOf(p)].some((x) => x.test && !isChamp(x)) ? '<button class="ghost" data-act="roost-unroyal">Remove my pretend eggs and Royal Birds</button>' : ''}<button class="ghost" data-act="roost-coins">Give me 200 pretend King\'s Coins</button><button class="ghost" data-act="roost-stock">Show the shop\'s next stock</button>${pretendOf(p) || Object.keys(p.gotTest || {}).length || p.stockSkip ? '<button class="ghost" data-act="roost-uncoin">Remove my pretend coins and what they bought</button>' : ''}</div>`;
}
function roostAct(act, btn) {
  const p = me(), s = S.sheet || {}, k = kingOf(p, btn.dataset.id || s.king || s.id);
  if (act === 'mob') return k ? openSheet('mob', { id: btn.dataset.mob, king: k.id }) : refreshSheet();
  if (act === 'fight') return sendSquad(p, k, s);
  if (act === 'flock') return k ? openSheet('flock', { id: btn.dataset.flock, king: k.id }) : refreshSheet();
  if (act === 'join') return k ? joinSky(p, k, s) : refreshSheet();
  if (act === 'lure') return k ? lureFlock(p, k) : refreshSheet();
  if (act === 'watch') { const f = raidOf(k)?.fl[s.id]; if (f) skyLook(k, f); return; }
  if (act === 'open') { if (!k) return refreshSheet(); closeNestView(); if (!map.locked && !inTown()) { followMe = false; map.setView([k.lat, k.lng]); renderMarkers(); } return openSheet('roost', { id: k.id }); }
  if (act === 'visit') return k ? visitKing(k, btn.dataset.mob) : refreshSheet();
  if (act === 'town') return k ? openKingMap(k) : refreshSheet();
  if (act === 'send') {
    if (!k || kingStage(k, now()) >= STAGES.length) return refreshSheet();
    const nest = p.nests.find((x) => x.id === s.from), n = s.count; if (!nest) return refreshSheet();
    const fl = sendFlight('roost', { type: 'roost', id: k.id, name: 'the Rebel Roost' }, roostSpot(k), n, nest, { royal: s.royal }); if (!fl) return refreshSheet();
    if (k.sq) { myKing(p, k); S.store.txKing(k.sq, k.id, (cur) => { if (!cur) return null; if (cur.who?.[p.id]) return undefined; joinKing(cur, p); return cur; }).catch(() => {}); }
    s.count = null; quick('Birds on their way to the Roost', '🐦'); return refreshSheet();
  }
  if (act === 'trade') { const mine = k && partOf(p, k), n = carried(mine); if (n && atRoost(k)) { tradeLoot(p, k, mine, n); savePlayer(true); renderHud(); } return refreshSheet(); }
  if (act === 'work') return giveToWork(p, k, btn.dataset.work, btn.dataset.with);
  if (act === 'home') { if (k && roostHome(p, k.id, btn.dataset.nest)) { savePlayer(true); renderFlights(); renderHud(); renderMarkers(); } return refreshSheet(); }
  if (!testTools()) return;
  const tk = testKing(p), done = () => { kingTick(p, now()); savePlayer(true); renderMarkers(); refreshSheet(); };
  // Change the test event: in your own save, or for everyone.
  const change = (fn) => { if (!tk) return; if (!tk.sq) { p.kingTest = fn(p.kingTest); return; } S.store.txKing(tk.sq, tk.id, (cur) => (cur ? fn(cur) : null)).then((x) => { if (!x) S.store.txKing(tk.sq, tk.id + RAID_TAIL, () => null).catch(() => {}); done(); }).catch(() => toast('That didn\'t reach the server. Try again.')); };
  if (act === 'timed') {
    if (tk) return; const f = p.folk; if (!f) { S.kingClock = 0; kingClock(p).catch(() => {}); return toast('Still finding your nearest town. Try again in a few seconds.'); }
    quick('Setting it up. This can take a few seconds', '👑'); const sq = kingSq(f.lat, f.lng);
    setUpKing(sq, 'king-' + uid(), kingT(), { test: true }).then((x) => (x ? done() : toast('There aren\'t enough outposts on the map there.'))).catch(() => toast('The map service is busy. Try again in a minute.')); return;
  }
  if (act === 'far') { // in another town, to try it from home
    if (!S.pos) return toast('Waiting for your location.'); if (tk) return;
    const a = Math.random() * Math.PI * 2, at = { lat: S.pos.lat + (Math.cos(a) * 9000) / 110540, lng: S.pos.lng + (Math.sin(a) * 9000) / (111320 * Math.cos((S.pos.lat * Math.PI) / 180)) }, id = 'king-' + uid();
    quick('Setting it up. This can take a few seconds', '👑');
    placesIn(at, MOB.range).then((all) => {
      const spots = pickSpots(all, at, id).map((o) => ({ ...o, name: o.name || 'Outpost' })); if (spots.length < 6) return toast('There aren\'t enough outposts there. Try again for another place.');
      const near = spots.filter((o) => !o.id.startsWith('grid-')).sort((x, y) => distance(x, at) - distance(y, at))[0]; p.kingTest = makeKing(id, at, near?.name || 'a place 9 km away', now(), spots); done();
    }).catch(() => toast('The map service is busy. Try again in a minute.')); return;
  }
  if (act === 'start' || act === 'share') {
    if (!S.pos) return toast('Waiting for your location.'); if (tk) return;
    const all = [...allOutpostIds()].map((x) => outpostView(x)).filter((o) => o?.lat != null && distance(o, S.pos) <= MOB.range).sort((a, b) => distance(a, S.pos) - distance(b, S.pos)), near = all.find((o) => !o.id.startsWith('grid-'));
    if (!all.length) return toast('Wait for the outposts round you to load, then try again.');
    const spots = all.slice(0, 40).map((o) => ({ id: o.id, name: o.name || 'Outpost', lat: o.lat, lng: o.lng, res: o.res || 'grain' }));
    const made = makeKing('king-' + uid(), { lat: S.pos.lat + 0.0006, lng: S.pos.lng }, near && distance(near, S.pos) < 2000 ? near.name : 'your area', act === 'share' ? kingT() : now(), spots); // a little north of you, so it's not under your feet
    if (act === 'share') {
      made.sq = kingSq(made.lat, made.lng);
      for (const [id, x] of Object.entries(S.kings.get(made.sq) || {})) if (x.test && kingEnds(x) < now() - 7 * DAY) S.store.txKing(made.sq, id, () => null).catch(() => {}); // old test events
      S.store.txKing(made.sq, made.id, () => made).then(done).catch(() => toast('That didn\'t reach the server. Try again.')); return;
    }
    p.kingTest = made;
  }
  if (act === 'skip') change((x) => skipStage(x, x.sq ? kingT() : now()));
  if (act === 'loot' && tk) { const mine = myKing(p, tk); mine.loot = { ...mine.loot, n: carried(mine) + 10 }; quick('10 worth of pretend loot', '🥄'); }
  if (act === 'build') { const id = Object.keys(WORKS).find((x) => tk && !workDone(tk, x) && workOpen(tk, kingNow(tk))(x)); if (!id) return toast('Every upgrade is already built.'); change((x) => { x.works = { ...x.works, [id]: { n: workPrice(x, id), done: 1 } }; return x; }); quick(`${WORKS[id].name} built`, '🔨'); }
  if (act === 'sky') return openSheet('sky');
  if (act === 'clear') change((x) => { const m = mobsLeft(x)[0]; if (m) m.left = 0; return x; });
  if (act === 'hit') change((x) => { if (x.boss) hitKing(x, x.boss.max / 5, x.sq ? kingT() : now()); return x; });
  if (act === 'statue') { p.kingsTest = (p.kingsTest || 0) + Math.max(0, (STATUES[statueTier(p)]?.at ?? 0) - kingsBeaten(p)); savePlayer(); return openSheet('kshop'); }
  if (act === 'bring' && tk) { const kinds = Object.keys(SKY_KINDS), t = kingNow(tk), kind = kinds[(S.brought = (S.brought ?? -1) + 1) % kinds.length]; changeRaid(tk, (r) => { const f = addFlock(tk, r, t, null, kind); f.at = t; f.until = t + 15 * 60e3; }).then(done).catch(() => {}); quick(`Here come the ${SKY_KINDS[kind].name.toLowerCase()}`, '🕊️'); return; }
  if (act === 'unsky') { delete p.skyTest; if (p.feats) { p.feats = { ...p.feats }; delete p.feats.sky; } }
  if (act === 'champ') { p.crownTest = (p.crownTest || 0) + Math.max(0, CHAMP.kings - FEATS.crown.of(p)); champTick(p); savePlayer(); return openSheet('aviary'); }
  if (act === 'uncrown') { const c = royalsOf(p).find((b) => isChamp(b) && b.test); if (c) { if (c.guard) guardOff(p, c); p.royal.birds = royalsOf(p).filter((b) => b !== c); } delete p.crownTest; delete p.kingsTest; if (p.feats) { p.feats = { ...p.feats }; delete p.feats.crown; } }
  if (act === 'egg') { const id = uid(); addEggs(p, [{ id, sp: royalOf(id), m: 0, good: 1, test: 1 }]); quick('One pretend Royal Egg', '🥚'); }
  if (act === 'token') { addTokens(p, 1, true); quick('One pretend re-roll token', '🎲'); }
  if (act === 'hatch' && eggsOf(p).length) { const b = hatch(p, eggsOf(p).find((e) => e.nest) || eggsOf(p)[0]); savePlayer(true); openEgg(b.id); return; }
  if (act === 'unroyal' && p.royal) { for (const b of royalsOf(p)) if (b.test && !isChamp(b) && b.guard) guardOff(p, b); delete p.royal.tokensTest; p.royal.eggs = eggsOf(p).filter((x) => !x.test); p.royal.birds = royalsOf(p).filter((x) => !x.test || isChamp(x)); // a pretend champion goes with the pretend wins
  }
  if (act === 'coins') { p.coinsTest = pretendOf(p) + 200; quick('200 pretend King\'s Coins', '👑'); }
  if (act === 'stock') { p.stockSkip = (p.stockSkip || 0) + 1; return savePlayer(), openSheet('kshop'); }
  if (act === 'uncoin') { dropPretend(p, WORN); if (S.pos) setPos(S.pos); renderHud(); }
  if (act === 'crowd') change((x) => { const c = [1, 5, 20, 50]; return { ...x, players: c[(c.indexOf(x.players || 1) + 1) % c.length] }; });
  if (act === 'end') change(() => null);
  done();
}
// Everything you can see in the air: your own birds, your teammates', pigeons coming for your places, your
// team's NPCs, and rivals where you have eyes. A rival's way isn't drawn, as it would show where they came from.
const flightsInAir = (p) => [...(p?.flights || []).filter((f) => !f.sky), ...soloFlights(p), ...pigeonFlights(), ...(p ? [...allyFlights(p), ...npcs.flights().filter((f) => f.team === p.team), ...rivalFlights(p)] : [])];
// The same for the town map. Like the main map, NPC birds show whose they are, not how many.
function townFlights(p) {
  return flightsInAir(p).map((f) => {
    const at = flightAt(f, now());
    return { id: f.id, at: [at.lng, at.lat], own: !f.pigeon && !f.npc && !f.ally && !f.rival && !f.solo, scout: f.purpose === 'scout' && !f.ally && !f.rival, // a teammate's scout is just a label
     
      pts: f.rival ? null : [f.from, ...(f.stops || []), f.toPos].map((q) => [q.lng, q.lat]),
      color: f.pigeon ? '#c0392b' : TEAMS[f.npc || f.rival ? f.team : p.team]?.color || TEAMS[p.team].color,
      label: f.solo ? '👑' : f.pigeon ? `⚠ ${f.count}` : f.npc || f.rival ? rivalLabel(f) : f.ally ? allyLabel(f) : `${f.purpose === 'haul' || f.load ? '📦 ' : f.purpose === 'ambush' ? '🌩 ' : ''}${f.count}` };
  });
}
function renderFlights() {
  const p = me();
  const flights = flightsInAir(p);
  const color = p ? TEAMS[p.team].color : '#7a5232';
  map.setFlights(flights.filter((f) => !f.rival).map((f) => ({ pts: [f.from, ...(f.stops || []), f.toPos], color: f.pigeon ? '#c0392b' : f.npc ? TEAMS[f.team]?.color || color : color })));
  const ids = new Set();
  for (const f of flights) {
    ids.add(f.id);
    const at = flightAt(f, now()), ll = [at.lat, at.lng];
    let m = flightMarkers.get(f.id);
    if (!m) {
      const lead = f.pigeon || f.npc ? null : leadOf(p, f), crown = lead ? '👑 ' : '';
      m = f.pigeon
        ? map.marker(ll, { className: 'pin flying', anchor: 'bottom', html: `<span class="count pigeons">⚠ ${f.count} pigeons</span>` })
        : f.npc || f.rival
          ? map.marker(ll, { className: 'pin flying', anchor: 'bottom', html: `<span class="count named" style="background:${TEAMS[f.team]?.color || color}">${crown}${rivalLabel(f)}</span>` })
        : f.ally
          ? map.marker(ll, { className: 'pin flying', anchor: 'bottom', html: `<span class="count ally" style="background:${color}">${crown}${allyLabel(f)}</span>` })
        : f.solo
          ? map.marker(ll, { className: 'pin flying', anchor: 'bottom', html: `<span class="count" style="background:${color}">👑</span>` })
        : f.purpose === 'scout'
          ? map.marker(ll, { className: 'pin flying', anchor: 'bottom', html: `<button class="count scout-tag" style="background:${color}" aria-label="Fly with this scout">🔭 Scout</button>`, onClick: () => startRide(f.id) })
          : map.marker(ll, { className: 'pin flying', anchor: 'bottom', html: `<button class="count flock-tag" style="background:${color}" aria-label="Fly with these birds">${crown}${f.purpose === 'haul' || f.load ? '📦 ' : f.purpose === 'ambush' ? '🌩 ' : ''}${f.count}</button>`, onClick: () => startRide(f.id) });
      m.model = f.pigeon
        ? map.world.add('birds', { team: 'pigeon', color: PIGEON_COLOR, count: f.count, size: 1.5 }, [f.from.lat, f.from.lng])
        : map.world.add('birds', { team: f.npc || f.rival ? f.team : p.team, color: f.npc || f.rival ? TEAMS[f.team]?.color || color : color, count: f.count, size: 1.7, ...(lead ? { lead } : {}) }, [f.from.lat, f.from.lng]);
      m.model.fly([f.from.lat, f.from.lng], [f.toPos.lat, f.toPos.lng], f.depart, f.arrive, f.stops, { cruise: f.purpose === 'scout', aloft: f.purpose === 'scout' && !!f.scout && f.scout.cFrom === f.scout.cTo }); // no circling left: it was called home
      flightMarkers.set(f.id, m);
    }
    m.flight = f;
    m.setLatLng(ll);
  }
  for (const [id, m] of flightMarkers) if (!ids.has(id)) { m.remove(); m.model?.remove(); flightMarkers.delete(id); }
}

// The labels move with their birds on every frame, not in one-second jumps.
// Birds lost in the mist have none (there's no mist when you're looking round from a tower).
map.map.on('render', () => {
  const t = now(), c = map.map.getCenter(), mist = map.world.hazeOn, tilt = Math.sin((map.map.getPitch() * Math.PI) / 180);
  for (const m of flightMarkers.values()) {
    const at = flightAt(m.flight, t); m.setLatLng([at.lat, at.lng]);
    const gone = mist && distance(c, at) > HAZE_TO; if (gone !== m.gone) { m.gone = gone; m.el.style.display = gone ? 'none' : ''; }
    if (m.flight.purpose === 'scout' && m.model?.height) m.el.style.setProperty('--up', (m.model.height * tilt + 26).toFixed(1)); // its label climbs and drops with it
  }
});

// Where to draw you: if you're standing at a nest, step out in front of it so you aren't hidden inside.
function shownPos(pos) {
  if (!pos) return pos;
  for (const n of me()?.nests || []) {
    if (distance(n, pos) < 16) return { lat: n.lat - 20 / 110540, lng: n.lng + 16 / (111320 * Math.cos((n.lat * Math.PI) / 180)) };
  }
  return pos;
}
// You: a 3D person who walks smoothly to each new GPS fix and turns to face the way they're going.
let spotSaved = null;
function saveSpot(pos) {
  if (dbg('testWalk') || (spotSaved && distance(spotSaved, pos) < 50)) return;
  spotSaved = { lat: +pos.lat.toFixed(4), lng: +pos.lng.toFixed(4) };
  try { localStorage.setItem('bt-spot', JSON.stringify(spotSaved)); } catch { /* */ }
}
const forgetSpot = () => { try { localStorage.removeItem('bt-spot'); } catch { /* */ } };
// No last spot on this device: open on your first nest while the phone finds you.
function openOnNest() {
  const n = me()?.nests?.find((x) => x.main) || me()?.nests?.[0];
  if (S.pos || lastSpot || !n) return;
  map.setView([n.lat, n.lng], 17); $('#finding').hidden = true;
}
// The phone won't share its location: say so, on the pill and on the "Finding you" screen.
const locateSays = (text) => { $('#locate').textContent = text; }; // the Find me button on the joining screen
function gpsOff(text) {
  locateSays('Try again');
  $('#gps').hidden = false; $('#gps').textContent = 'Location is off';
  $('#findT').textContent = "We can't find you"; $('#findS').textContent = text; $('#findAgain').hidden = false; $('#findHow').hidden = !/Show me how/.test(text);
}
$('#finding').hidden = !!lastSpot;
$('#findAgain').onclick = () => location.reload();
$('#findHow').onclick = () => setup.blocked();
$('#takeBack').onclick = () => location.reload(); // opening the game takes over again
function setPos(pos) {
  const prev = S.pos;
  S.pos = pos;
  $('#finding').hidden = true; saveSpot(pos); if (!prev) locateSays('Found you ✓');
  S.store.setArea(S.look ? S.look.centre : pos);
  // Other teams' waystations appear and disappear as you walk near them.
  const seeSig = structList().filter((x) => x.kind === 'waystation' && wayVisible(x)).map((x) => x.id).join();
  if (seeSig !== S.waySeen) { S.waySeen = seeSig; if (me()) renderMarkers(); }
  sky.setPosition(pos.lat, pos.lng); models.get('freed')?.setLatLng([pos.lat, pos.lng]);
  const ll = [pos.lat, pos.lng], at = shownPos(pos);
  const color = me() ? TEAMS[me().team].color : '#7a5232';
  const lookSig = color + JSON.stringify(me()?.look || {});
  if (meMarker && meMarker._color !== lookSig) { meMarker.remove(); meMarker = null; }
  if (!meMarker) {
    meMarker = map.world.add('person', { color, look: me()?.look, size: 1.1 }, [at.lat, at.lng]);
    meMarker._color = lookSig; map.world.you = meMarker; // buildings in front of you turn see-through
    if (!prev) map.setView([at.lat, at.lng], 17);
  } else {
    walkTo(shownPos(prev), at);
  }
  if (map.locked) { if (!walkAnim && !S.look) map.follow([at.lat, at.lng]); } // the camera stays on your character as drawn, not the GPS point
  else if (followMe) map.panTo([at.lat, at.lng]);
  if (me()) { walked(prev, pos); checkTableBuff(me()); }
  if (me() && (!S.fogAt || distance(S.fogAt, pos) > 25)) { S.fogAt = pos; renderMarkers(); } // enemy details show as you get close
  exploreHere(pos);
  if (!S.look) {
    map.setReach(pos.lat, pos.lng, RANGE.outpostAttack);
    if (!S.placesCentre || distance(S.placesCentre, pos) > 1000) loadPlaces(pos);
  }
  $('#gps').textContent = dbg('testWalk') ? 'Test walk: tap the map to move' : (pos.acc || 0) > 30 ? `Weak GPS signal (±${Math.round(pos.acc)} m)` : `GPS ±${Math.round(pos.acc || 0)} m`;
  $('#gps').hidden = !dbg('testWalk') && (pos.acc || 0) <= 30; // only shown when it matters
  if (S.sheet) refreshSheet();
}
// Each new GPS fix: walk there over about the time since the last fix, so steady walking looks like one
// continuous walk. Tiny moves (GPS wobble while standing still) just nudge you without walking.
let lastFixAt = 0, walkAt = null; // walkAt: where the character is drawn right now
function walkTo(from, to) {
  const d = from ? distance(from, to) : 0, t0 = performance.now(), gap = lastFixAt ? t0 - lastFixAt : 1000; lastFixAt = t0;
  if (!from || d < 0.6 || d > 400) { meMarker.setLatLng([to.lat, to.lng]); if (map.locked && !S.look && !walkAnim) map.follow([to.lat, to.lng]); return; }
  const cam = () => map.locked && !S.look;
  // start from wherever the character is now, mid-walk or not
  if (walkAnim && walkAt) from = { lat: walkAt[0], lng: walkAt[1] };
  const ms = Math.min(3000, Math.max(500, gap * 1.05));
  meMarker.faceToward([to.lat, to.lng]);
  meMarker.setWalking(true, d / (ms / 1000));
  cancelAnimationFrame(walkAnim); clearTimeout(walkStop);
  const start = performance.now();
  const step = (t) => {
    const k = Math.min(1, (t - start) / ms);
    const at = [from.lat + (to.lat - from.lat) * k, from.lng + (to.lng - from.lng) * k];
    meMarker.setLatLng(at); walkAt = at; if (cam()) map.follow(at);
    if (k < 1) walkAnim = requestAnimationFrame(step);
    else { walkAnim = null; } if (k >= 1) walkStop = setTimeout(() => meMarker.setWalking(false), 1200); // keep walking between fixes; stop once they dry up
  };
  walkAnim = requestAnimationFrame(step);
}

// ---------- exploring (explore.js) ----------
// You uncover the ground around you as you go, and so do your scouts under their flight. What's found there stays on your map.
let explored = null, exploredAt = null; const scoutedOut = new Set();
function startExploring() {
  if (!S.meId || explored?.key === 'bt-explored-' + S.meId) return explored;
  explored?.save(); explored = new Explored(S.meId); exploredAt = null;
  const e = explored; checkWet(e.list()).then(() => e.dropWet((id) => wetSpot(id) && !inUse(S.outposts[id]))); return e; // forget ones found in water before
}
function rememberPlaces(at, places, real) {
  const e = startExploring(); if (!e) return;
  if (real) { const ids = new Set(places.map((x) => x.id)); e.dropWild(at, EXPLORE_R, (id) => ids.has(id) || !!S.outposts[id]); }
  e.add(places);
}
function exploreHere(pos) {
  if (!me() || (pos.acc || 0) > 500 || (exploredAt && distance(exploredAt, pos) < 100)) return;
  const e = startExploring(); if (!e) return;
  exploredAt = { lat: pos.lat, lng: pos.lng }; e.mark(pos, EXPLORE_R);
}
// Every few seconds: ground your scouts have covered, and (once) round nests you had before there was a map to fill in.
let exploring = 0, viewing = '', viewGot = 0;
function exploreTick() {
  const p = me(); if (!p || Date.now() - exploring < 5000) return; exploring = Date.now();
  const e = startExploring(); if (!e) return;
  for (const n of p.nests) if (!e.has(n)) { e.mark(n, EXPLORE_R); placesAround(n.lat, n.lng).then((r) => rememberPlaces(n, r.places, r.real)); }
  for (const o of Object.values(S.outposts)) if (o?.birds?.[p.id] > 0 && o.lat != null && !e.places.has(o.id)) { e.mark(o, 400); e.add([o]); }
  // Ground your towers, posts and birds look over, which also stays loaded so what you see there is up to date.
  const cells = viewCells(p).sort().join(); if (cells !== viewing) { viewing = cells; syncWatch(p); }
  const got = viewCells(p).filter((c) => S.store.cellsReady([c])).length; if (got !== viewGot) { viewGot = got; if (inTown()) overview.refresh(townData()); } // more has arrived: clear its fog
  for (const v of viewSpots(p)) {
    const sig = `${v.id} ${v.r}`; if (scoutedOut.has(sig)) continue; scoutedOut.add(sig);
    e.mark(v, fogR(v)); e.add([...allOutpostIds()].map(outpostView).filter((o) => o?.lat != null && distance(o, v) <= v.r));
  }
  for (const tr of p.trails || []) {
    const landed = reports.has(tr.id), sig = `${tr.id} ${Math.round(tr.d / 150)} ${tr.full} ${landed}`; if (scoutedOut.has(sig)) continue; scoutedOut.add(sig);
    const line = trailLine(tr), end = trailEnd(tr), path = trailPast(tr), wide = EXPLORE.wide(tr.sight || 1);
    const over = tr.far ? (q) => trailGap(tr, q).gap <= 0 || trailGap(path, q).gap + pathR(tr) <= EXPLORE.pathR * wide || (tr.full && distance(q, tr.spot) <= EXPLORE.spotR * wide) : (q) => trailGap(tr, q).gap <= 0;
    const under = (q) => trailGap(tr, q).gap <= 190 || (tr.far && over(q)); // any square the flight clips
    const along = (gap, from = gap) => { const out = []; let next = from, gone = 0; for (let i = 1; i < line.length; i++) { const a = line[i - 1], b = line[i], L = distance(a, b); for (; next <= gone + L; next += gap) { const k = (next - gone) / L; out.push({ lat: a.lat + (b.lat - a.lat) * k, lng: a.lng + (b.lng - a.lng) * k }); } gone += L; } return out; };
    for (const q of [line[0], ...along(500), end]) e.mark(q, q === end && tr.far ? 2600 : 1700, under);
    e.found(tr.id, e.add([...allOutpostIds()].map(outpostView).filter((o) => o?.lat != null && over(o))));
    // Look up the places there: round the spot, and on far trips every so often past the last stop (each look covers 2.5 km round it).
    for (const at of [...(tr.far ? along(4200, (tr.lead || 0) + 2100) : []), ...(tr.full ? [tr.spot] : tr.far && landed ? [end] : [])]) findPlaces(tr.id, at, over);
  }
  for (const [id, since] of reports) if (!([...lookups.values()].some((x) => x.trip === id && x.busy)) || Date.now() - since > 60e3) { reports.delete(id); reportFinds(id); }
}
// What's there, looked up once a trip. If the map service is busy, wild spots stand in and it tries again a few times.
const lookups = new Map(), reports = new Map(); // reports: far trips that are over, waiting for their last look-ups
function findPlaces(trip, at, over, tries = 0) {
  const key = `${trip} ${at.lat.toFixed(3)},${at.lng.toFixed(3)}`; if (lookups.has(key) && !tries) return;
  lookups.set(key, { trip, busy: true }); const e = explored;
  placesAround(at.lat, at.lng).then(({ places, real, error }) => {
    if (real) { const ids = new Set(places.map((x) => x.id)); e.dropWild(at, EXPLORE_R, (id) => ids.has(id) || !!S.outposts[id]); }
    e.found(trip, e.add(places.filter(over)));
    if (error && tries < 5) setTimeout(() => { if (e === explored) findPlaces(trip, at, over, tries + 1); }, 60e3 * 2 ** tries);
  }).finally(() => { lookups.set(key, { trip, busy: false }); if (inTown()) overview.refresh(townData()); });
}
const placeCount = (n) => `${n} new place${n === 1 ? '' : 's'}`;
function reportFinds(trip) {
  const list = explored?.foundOn(trip) || [], gems = list.filter((o) => o.res === 'diamonds').length;
  pop({ icon: '🔭', title: list.length ? `Your scout found ${placeCount(list.length)}` : 'Your scout is done exploring', sub: list.length ? `${gems ? `Including ${gems === 1 ? 'a diamond mine' : `${gems} diamond mines`}. ` : ''}Tap to see.` : 'It cleared some fog, but found no new places.', ...(list.length ? { tap: () => showFinds(trip) } : {}) });
  log(!list.length ? 'Your scout explored new ground but found no new places.' : `Your scout explored new ground and found ${placeCount(list.length)}${gems ? `, including ${gems === 1 ? 'a diamond mine' : `${gems} diamond mines`}` : ''}.`, true); savePlayer();
}
function goTown(at, zoom = 12.5) {
  if (S.sheet) closeSheet(); closeNestView(); if (!inTown()) overview.open(townData());
  if (overview.view !== 'all') overview.setView('all');
  overview.map.jumpTo({ center: [at.lng, at.lat], zoom });
}
function showFinds(trip) { const tr = (me().trails || []).find((x) => x.id === trip), list = explored.foundOn(trip); if (!list.length) return; goTown(tr ? trailEnd(tr) : list[0]); openSheet('finds', { trip }); }
function findsSheet() {
  const list = explored?.foundOn(S.sheet.trip) || [], n = (k) => list.filter((o) => o.res === k).length, near = (a, b) => { const p = me(), d = (o) => Math.min(...realNests(p).map((x) => distance(x, o))); return d(a) - d(b); }, gems = list.filter((o) => o.res === 'diamonds').sort(near);
  return `<div class="head" style="--c:#6b4423"><h2>Your scout found ${placeCount(list.length)}</h2><p>They're on your town map now</p></div>
  <div class="stats">${['wood', 'grain', 'stone', 'diamonds'].filter(n).map((k) => `<div><b>${resIcon(k, 20)} ${n(k)}</b><small>${RES_NAME[k].toLowerCase()}</small></div>`).join('')}</div>
  ${gems.slice(0, 6).map((o) => `<div class="scout-row"><span>${esc(o.name === 'Wild spot' ? 'Diamond mine' : `${o.name} (diamonds)`)} · ${metres(Math.min(...realNests(me()).map((x) => distance(x, o))))} from your nest</span><button class="mini" data-act="old-open-${esc(o.id)}">See it</button></div>`).join('')}
  <p class="note">Tap any place on the map to plan waystations to it.</p>`;
}
// ---------- explore trips: send a scout over the fog ----------
const exploreRange = (n) => upStat(n, 'range') * MILE;
// An explore trip follows waystations joined to the nest for as long as it likes, then flies on up to the scout's range from the
// last one. Gives the stops on the way ([] straight from the nest) and leg, how far past the last one it goes. null: too far.
function exploreWay(p, n, at) {
  const stops = routeVia(p, routeList(), n, { lat: at.lat, lng: at.lng, gap: exploreRange(n) }, now()); if (!stops) return null;
  const pts = [n, ...stops, at], leg = distance(pts[pts.length - 2], at);
  return { stops, leg, total: planDistance(n, stops, at) };
}
// For the town map: the way there, and a circle showing how far the scout can go from the last stop. If it's too far, that's
// from the joined-up stop nearest the spot.
function exploreTrip(p, n, at) {
  const way = exploreWay(p, n, at), list = routeList();
  const near = way ? null : joinedSources(p, list, now()).filter((s) => s.kind !== 'nest').sort((a, b) => distance(a, at) - distance(b, at)).slice(0, 20).find((s) => distance(s, at) < distance(n, at) && routeVia(p, list, n, s, now()));
  const via = way ? way.stops : near ? [...routeVia(p, list, n, near, now()), near] : [], from = via[via.length - 1] || n;
  return { from: { lat: from.lat, lng: from.lng }, to: at, r: exploreRange(n), pts: [n, ...via, at].map((q) => ({ lat: q.lat, lng: q.lng })) };
}
function exploreFrom(p, at, want) {
  const all = p.nests.slice().sort((a, b) => distance(a, at) - distance(b, at)), have = all.filter((n) => (n.scouts || 0) > 0);
  if (!have.length) return { why: 'You need a scout first', tower: all.find((n) => !n.camp) };
  const ways = new Map(have.map((n) => [n, exploreWay(p, n, at)])), near = have.filter((n) => ways.get(n)).sort((a, b) => ways.get(a).total - ways.get(b).total);
  if (!near.length) { const n = have.sort((a, b) => distance(a, at) - exploreRange(a) - (distance(b, at) - exploreRange(b)))[0]; return { why: 'Too far for your scouts', tower: n, n, far: true }; }
  const ok = near.filter((n) => scoutsFree(p, n) > 0);
  if (!ok.length) return { why: 'Your scouts in range are all out', n: near[0] };
  const n = ok.find((x) => x.id === want) || ok[0]; return { ok, n, way: ways.get(n), plan: scoutPlan(p, n, at, now(), true) };
}
const exploreName = (p, n, at) => `a spot ${metres(distance(n, at))} ${dirTo(n, at)} of ${nestName(n, p.nests.indexOf(n))}`;
function openExplore(at) {
  openSheet('explore', { lat: at.lat, lng: at.lng }); const opt = exploreFrom(me(), at), n = opt.n || opt.tower;
  overview.setTrip(n ? exploreTrip(me(), n, at) : null);
}
function exploreSheet() {
  const p = me(), s = S.sheet, at = { lat: s.lat, lng: s.lng }, lk = lockedAt('scouts'), opt = exploreFrom(p, at, s.nest), n = opt.n || opt.tower;
  const head = `<div class="head" style="--c:${TEAMS[p.team].color}"><h2>Explore here</h2><p>${metres(distance(n, at))} from ${esc(nestName(n, p.nests.indexOf(n)))}</p></div>`;
  if (lk) return `${head}<p class="note">🔒 Scouts: ${lockWhy('scouts')}.</p>`;
  const wide = EXPLORE.wide(upStat(n, 'sight')), about = doesHtml({ brief: 'Send a scout to clear the fog and find new places.', does: `A scout can follow waystations joined to its nest for as far as they go, then fly up to ${dist(exploreRange(n))} past the last one. From there it clears the fog for ${dist(EXPLORE.pathR * wide)} either side and ${dist(EXPLORE.spotR * wide)} round the spot. You'll see what places are there, but not who holds them unless it flies right over. Enemy watchtowers may catch it.` });
  if (!opt.plan) return `${head}${about}${opt.far ? `<p class="note">The amber circle shows how far they can go: ${dist(exploreRange(n))} from a nest, or from a waystation or great tree joined to it.${!n.camp && upRank(n, 'range') < NEST_UPS.range.names.length ? ' Buy range upgrades at the Lookout Tower to go further.' : ''}</p>` : ''}<button class="go" disabled>${opt.why}</button>${opt.tower ? `<button class="go alt" data-act="fog-tower-${opt.tower.id}">${opt.tower.camp ? 'Go to your camp' : 'Go to the Lookout Tower'}</button>` : ''}`;
  const pl = opt.plan, m = (ms) => mins((ms * speed()) / 60e3), cost = EXPLORE.trip(opt.way.leg), hops = opt.way.stops.length;
  const chips = opt.ok.length > 1 ? `<div class="fchips">${opt.ok.map((x) => `<button class="fchip ${x === n ? 'on' : ''}" data-act="scout-nest-${x.id}">${esc(nestName(x, p.nests.indexOf(x)))}</button>`).join('')}</div>` : '';
  return `${head}${about}${chips}<div class="stats"><div><b>${m(pl.cFrom - pl.depart)}</b><small>to get there</small></div><div><b>${m(pl.arrive - pl.depart)}</b><small>whole trip</small></div><div><b>${scoutsFree(p, n)}</b><small>scouts ready</small></div></div>
  ${hops ? `<p class="note">It follows ${hops} of your team's stops, then flies ${dist(opt.way.leg)} past the last one. You only pay for that last part.</p>` : ''}<button class="go" data-act="fog-send" data-nest="${n.id}" ${afford(p.res, cost) ? '' : 'disabled'}>Send a scout to explore<small>${costText(cost)}</small></button>`;
}
// Upgrades at a nest's buildings: one in each line opens at each building level, and each is bought separately.
const upPct = (v) => `${Math.round(v * 100)}%`, birdOff = (v) => 1 - (v.grain + v.wood) / (COST.bird.grain + COST.bird.wood);
// name, now: a short value for the tile, says: what it does, for the log and screen readers.
const UP_TEXT = {
  range: { name: 'Explore range', now: (v) => dist(v * MILE), says: (v) => `scouts explore up to ${dist(v * MILE)} out` },
  speed: { name: 'Speed', now: (v) => `${v} times`, says: (v) => `scouts fly ${v} times as fast as other birds` },
  sight: { name: 'Sight', now: (v) => `${Math.round(SCOUTS.pathR * v)} m`, says: (v) => `scouts see ${Math.round(SCOUTS.pathR * v)} m either side` },
  cheap: { name: 'Cheaper birds', now: (v) => (birdOff(v) ? `${upPct(birdOff(v))} off` : 'Full price'), says: (v) => `a new bird costs ${costText(v)}` },
  room: { name: 'Extra room', now: (v) => (v ? `+${v} bird${v === 1 ? '' : 's'}` : 'None yet'), says: (v) => `there's room for ${v} more bird${v === 1 ? '' : 's'}` },
  flight: { name: 'Flight training', now: (v) => (v > 1 ? `${upPct(v - 1)} faster` : 'Normal speed'), says: (v) => `birds fly ${upPct(v - 1)} faster to and from the nest` },
  afar: { name: 'Long-range attacks', now: (v) => (v ? `+${upPct(v)} strength` : 'None yet'), says: (v) => `attacks from afar get ${upPct(v)} more of their full strength` },
  loads: { name: 'Bigger loads', now: (v) => `${v} a bird`, says: (v) => `each convoy bird carries ${v}` },
  storage: { name: 'Extra storage', now: (v) => (v ? `+${fmt(v)} of each` : 'None yet'), says: (v) => `you can hold ${fmt(v)} more wood, grain and stone` },
  trips: { name: 'Quicker trips', now: (v) => (v ? `${upPct(v)} sooner` : 'Normal time'), says: (v) => `expeditions are back ${upPct(v)} sooner` },
  luck: { name: 'Lucky finds', now: (v) => (v > 1 ? `+${upPct(v - 1)} chance` : 'Normal luck'), says: (v) => `expeditions are ${upPct(v - 1)} likelier to find a keepsake, with a ${upPct(v - 1)} chance of bonus gold and feathers` },
};
const UP_AT = { lookout: 'Lookout', roost: 'Roost', perch: 'Perch', storehouse: 'Storehouse', signal: 'Tree' };
const UP_NOTE = {
  roost: 'Both are for this nest. Extra room raises your bird limit.',
  perch: 'For birds from this nest. Long-range adds to your badge\'s strength in attacks from afar.',
  storehouse: 'Loads are for convoys from this nest. Storage adds to your total.',
  signal: 'Lucky finds: more keepsakes, and a chance of bonus gold and feathers.',
};
function upTile(p, n, line) {
  const U = NEST_UPS[line], T = UP_TEXT[line], k = upRank(n, line), next = U.names[k], v = U.values[k + 1], L = n.buildings?.[U.at] || 1, cost = next && nestUpCost(k + 1), can = next && L >= k + 2;
  return `<div class="up-tile"><small>${T.name}</small><b>${T.now(U.values[k])}</b>${!next ? '<span class="up-max">Fully upgraded</span>' : `<button class="mini" ${can ? `data-act="nestup-${line}" aria-label="${esc(`${next}: ${T.says(v)}. Costs ${costText(cost)}`)}"` : ''} ${can && afford(p.res, cost) ? '' : 'disabled'}><em>${next}</em>${T.now(v)}<small>${can ? Object.entries(cost).map(([r, c]) => `<i class="${(p.res[r] || 0) < c ? 'short' : ''}">${resIcon(r, 13)}${c}</i>`).join('') : `Needs ${UP_AT[U.at]} level ${k + 2}`}</small></button>`}</div>`;
}
const upTiles = (p, n, at) => { const l = Object.keys(NEST_UPS).filter((k) => NEST_UPS[k].at === at); return l.length ? `<div class="up-tiles${l.length === 2 ? ' two' : ''}">${l.map((k) => upTile(p, n, k)).join('')}</div>${UP_NOTE[at] ? `<p class="note">${UP_NOTE[at]}</p>` : ''}` : ''; };
// A place you found before, too far off to see now.
function oldSheet() {
  const o = explored?.get(S.sheet.id); if (!o) return '<div class="head"><h2>Gone</h2></div>';
  const p = me(), here = S.pos ? distance(S.pos, o) : null, nest = Math.min(...realNests(p).map((n) => distance(n, o))), wild = o.name === 'Wild spot';
  return `${resHead(o, '#6b6455', esc(wild ? `${RES_NAME[o.res]} spot` : o.name), 'You found this before')}
  <div class="stats"><div><b>${here == null ? '?' : metres(here)}</b><small>from you</small></div><div><b>${metres(nest)}</b><small>from your nest</small></div>${rateStat(p, o)}</div>${guideRow({ type: 'outpost', id: o.id, name: o.name, lat: o.lat, lng: o.lng })}
  <p class="note">It's too far off to see who holds it now. Go back, or fly a scout over, to find out.</p>
  <button class="go" data-act="plan-old">Plan waystations to here</button>
  ${exploreFrom(p, o).plan && !lockedAt('scouts') ? '<button class="go alt" data-act="fog-old">Send a scout over</button>' : ''}`;
}

let placesRetry = null, placesTries = 0;
async function loadPlaces(pos, quiet = false, silent = false) { // silent: no messages at all, for looking round far-off places
  clearTimeout(placesRetry);
  S.placesCentre = { lat: pos.lat, lng: pos.lng };
  if (!quiet) toast('Finding outposts nearby…');
  const looking = !!S.look;
  const { places, error, stale, real } = await placesAround(pos.lat, pos.lng);
  // Real places replace any wild spots that were standing in for them, unless someone holds that spot.
  if (real) {
    const reals = places.filter((x) => !x.id.startsWith('grid-'));
    for (const id of Object.keys(S.places)) {
      if (id.startsWith('grid-') && !S.outposts[id] && reals.some((r) => distance(r, S.places[id]) < 300)) delete S.places[id];
    }
  }
  for (const pl of places) S.places[pl.id] = pl;
  if (!looking) rememberPlaces(pos, places, real);
  S.placesReal = !error; // NPCs wait for the real places, so they don't settle on stand-ins
  renderMarkers();
  if (error || stale) {
    // Try again quietly: after 1, 2, 4, then every 8 minutes.
    const wait = Math.min(8, 2 ** placesTries++) * 60e3;
    placesRetry = setTimeout(() => loadPlaces(S.placesCentre, true, silent), wait);
    if (!quiet) toast(stale ? 'Map data is busy, so these are the places saved last time. Trying again soon.' : 'Map data is busy right now, so only wild spots for the moment. Trying again in a minute.');
  } else {
    placesTries = 0;
    if (!silent) toast(quiet ? 'Real places have loaded.' : `${places.length} outposts nearby`);
  }
}

// ---------- GPS ----------
let watchId = null;
const invites = makeInvites({ S, $, esc, toast, pop, me, now, save: () => { savePlayer(true); renderHud(); }, resIcon, teams: TEAMS, installed: isInstalled, isIOS, open: () => openProfile('friends'),
  redraw: () => { if (S.prof?.tab === 'friends' && document.activeElement?.id !== 'invCode') renderProfile(); } });
// Help for someone who has just been sent a link (setup.js).
const setup = makeSetup({ S, $, esc, toast, isIOS, installed: isInstalled, now, invite: () => invites.code(), found: () => !!lastSpot, signIn: { google: () => withGoogle(), email: () => withEmail() },
  prompter: { get: () => installPrompt, used: () => { installPrompt = null; } } });
// For testers: feedback, error reports, messages, sign-up and so on. step: how far through First steps (8 if skipped, 9 if done).
const APP_VERSION = 332;
const tester = makeTester({ S, $, esc, pop, toast, me, now, save: () => savePlayer(true), on: TESTING, version: APP_VERSION, calm: () => calmNow() && !(S.fought > now() - 5 * 60e3) && !(me()?.flights || []).some((f) => f.purpose === 'mob'), level: () => levelOf(me()?.xp), stepsClear,
  step: (p) => { const s = stepsOf(p); return s.skipped ? 8 : s.done ? 9 : s.i || 0; }, signIn: { google: () => withGoogle(), email: () => withEmail() }, installed: isInstalled,
  redraw: () => { if (S.sheet?.kind === 'test') refreshSheet(); }, openPage: (k) => { if (k === 'look') { closeSheet(); openProfile('look'); } else openSheet(k); } });
const link = makeLink({ S, $, esc, toast, setPos, restartGps: startGps, myName: () => me()?.name || '', testWalk: () => dbg('testWalk') });
function startGps() {
  const wait = !dbg('testWalk') && link.role() !== 'tablet' && setup.before(); if (wait) { wait.then(() => { if (!S.pos) startGps(); }); return; } // say why before the phone asks
  if (dbg('testWalk')) {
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
  // A linked phone does the finding for us: this device's own guess would only pull us off course.
  if (link.role() === 'tablet') {
    if (watchId != null) navigator.geolocation.clearWatch(watchId), (watchId = null);
    if (!S.pos) toast('Waiting for the linked phone. Open Bird Teams on it.');
    return;
  }
  if (!('geolocation' in navigator)) { gpsOff("This browser can't share its location. Try another one."); toast(`This browser can't share its location.${testTools() ? ' Turn on test walk in settings.' : ' Try another one.'}`); return; }
  if (watchId != null) return;
  watchId = navigator.geolocation.watchPosition(
    (p) => setPos({ lat: p.coords.latitude, lng: p.coords.longitude, acc: p.coords.accuracy }),
    (e) => {
      if (e.code === 1 && !S.pos) {
        gpsOff('Location is blocked. Tap Show me how, and we\'ll help you turn it on.'); setup.blocked();
        navigator.geolocation.clearWatch(watchId); watchId = null; // so trying again asks again
        return;
      }
      toast(e.code === 1 ? `Location is blocked. Allow it in your browser settings${testTools() ? ', or use test walk' : ', then try again'}.` : 'Still looking for your location…');
    },
    { enableHighAccuracy: true, maximumAge: 5000, timeout: 20000 },
  );
}

// ---------- feathers ----------
const featherMarkers = new Map();
// The feather: one drawing used everywhere (map, buttons, pop-ups), in a soft blue-grey and a golden version.
const FEATHER_ART = (gold) => {
  const c = gold ? ['#fff3b0', '#f5c542', '#c98a10', '#8a5a06'] : ['#eef4fb', '#a9bfd6', '#6f88a6', '#3e5670'];
  const id = gold ? 'fthG' : 'fthW';
  return `<defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c[0]}"/><stop offset=".55" stop-color="${c[1]}"/><stop offset="1" stop-color="${c[2]}"/></linearGradient></defs>
  <path d="M27.5 2.5c-9 1.2-16.5 7.5-18.8 17.5l2.6-.6-3 2.6c-.5 2.6-.6 5.2-.3 7.6l3.4-2.2-2.6 4.4 1.3 1.6c9.6-1.6 17.2-9.6 18.6-19.8l-2.4.4 2.6-2.6c.4-3.2.3-6.2-1.4-8.9z" fill="url(#${id})" stroke="${c[3]}" stroke-width="1.1" stroke-linejoin="round"/>
  <path d="M27 3.6C21 12 15.5 21 9.4 31.6" stroke="#fff" stroke-width="1.5" stroke-linecap="round" fill="none" opacity=".9"/>
  <path d="M9.4 31.6 6 37.4" stroke="${c[3]}" stroke-width="1.8" stroke-linecap="round"/>
  <path d="M22 10.5l-5.2 1.1M19.4 15.5l-5.6.6M16.6 20.4l-5.4.1M23.6 12.6l1.2 4M21 17.4l1.4 3.6M18.2 22.2l1.2 3.2" stroke="${c[2]}" stroke-width=".9" stroke-linecap="round" opacity=".75"/>
  ${gold ? '<path d="M24 5.5l1 1.6 1.7.4-1.3 1.1.2 1.8-1.6-.9-1.6.8.4-1.8-1.3-1.2 1.8-.2z" fill="#fff" opacity=".95"/>' : ''}`;
};
// map marker: with a soft shadow underneath
const FEATHER_SVG = (gold) => `<svg width="34" height="40" viewBox="0 0 34 40" aria-hidden="true"><ellipse cx="15" cy="38" rx="8" ry="2" fill="rgba(0,0,0,.18)"/>${FEATHER_ART(gold)}</svg>`;
// small inline icon, for buttons, pop-ups and labels
const featherIcon = (size = 18, gold = false) => `<svg class="fth-ic" width="${size}" height="${Math.round(size * 1.1)}" viewBox="2 0 30 40" aria-hidden="true">${FEATHER_ART(gold)}</svg>`;
const seesTo = () => (petFly ? PET.see : undefined); // your own bird is up: they show from further off
function featherList() {
  const p = me(); if (!p || !S.pos) return [];
  const t = now(), taken = p.feathersTaken || {};
  const tree = structList().some((x) => x.kind === 'tree' && x.team === p.team && distance(x, S.pos) <= TREE.radius(x.stage || 1));
  return feathersNear(S.pos, t, { low: birdsTotal(p) < FEATHER.comebackBelow || tree, mult: spawnBoost(p).mult, within: seesTo() }).filter((f) => !taken[f.id]);
}
function forageList() {
  const p = me(); if (!p || !S.pos) return [];
  const taken = p.forageTaken || {};
  return forageNear(S.pos, now(), { rich: bestTree(p.team, S.pos) > 0, mult: spawnBoost(p).mult, within: seesTo() }).filter((f) => !taken[f.id]);
}
// Bird tables: everyone within 500 m finds 3 times the feathers and forage. Whoever built one also gets
// twice as many everywhere else for an hour, starting when they first walk out of its area.
function spawnBoost(p) {
  const t = Date.now(), tables = structList().filter((x) => x.kind === 'table');
  if (S.pos && tables.some((x) => distance(x, S.pos) <= TABLE.boostRange)) return { mult: TABLE.boost, why: 'table' };
  const until = Math.max(0, ...Object.values(p.tableBuff || {}));
  return until > t ? { mult: TABLE.ownerBoost, why: 'owner', until } : { mult: 1 };
}
function checkTableBuff(p) {
  if (!S.pos) return;
  for (const x of structList()) {
    if (x.kind !== 'table' || x.owner !== p.id || (p.tableBuff || {})[x.id]) continue;
    if (distance(x, S.pos) > TABLE.boostRange) {
      p.tableBuff = { ...Object.fromEntries(Object.entries(p.tableBuff || {}).filter(([, u]) => u > Date.now() - 864e5)), [x.id]: Date.now() + TABLE.ownerHours * 3600e3 };
      log(`🌾 You've left your bird table's area: for the next hour you find twice as many feathers and forage wherever you go.`, true);
      pop({ title: 'Bonus hour!', sub: 'For the next hour you find twice as many feathers and forage wherever you go.', icon: featherIcon(34) });
      savePlayer(true);
    }
  }
}
function renderFeathers() {
  const seen = new Set();
  for (const f of featherList()) {
    seen.add(f.id);
    if (featherMarkers.has(f.id)) continue;
    const m = map.marker([f.lat, f.lng], { className: 'feather' + (f.golden ? ' golden' : ''), anchor: 'bottom', html: `<span class="drift" style="--dir:${hash(f.id) % 2 ? 1 : -1};--dl:${(hash(f.id + 'd') % 1500) / 1000}s">${FEATHER_SVG(f.golden)}</span>`, onClick: () => collectFeather(f.id) });
    featherMarkers.set(f.id, m);
  }
  for (const f of forageList()) {
    seen.add(f.id);
    if (featherMarkers.has(f.id)) continue;
    const m = map.marker([f.lat, f.lng], { className: 'forage' + (f.bumper ? ' bumper' : ''), anchor: 'bottom', html: `<span class="bub">${resIcon(f.res, f.bumper ? 30 : 24)}</span>`, onClick: () => gatherForage(f.id) });
    featherMarkers.set(f.id, m);
  }
  for (const { k, x } of lootList()) {
    seen.add(x.id); if (featherMarkers.has(x.id)) continue;
    featherMarkers.set(x.id, map.marker([x.lat, x.lng], { className: 'forage loot', anchor: 'bottom', html: `<span class="bub">${lootPic(x.kind, 26)}</span>`, onClick: () => pickLoot(k.id, x.id) }));
  }
  // gone or picked up: fade away rather than vanish
  for (const [k, m] of featherMarkers) if (!seen.has(k)) { featherMarkers.delete(k); m.el.classList.add('leaving'); setTimeout(() => m.remove(), 700); }
}
function collectFeather(id, auto = false) {
  const p = me(); if (!p) return;
  const f = featherList().find((x) => x.id === id); if (!f) return;
  const d = distance(f, S.pos);
  if (d > FEATHER.pickUp) { if (!auto) toast(`Walk closer to pick it up (${Math.round(d)} m away).`); return; }
  takeFeather(p, f);
}
function takeFeather(p, f) {
  // forget feathers that have already gone, then mark this one as taken
  const t = now();
  p.feathersTaken = Object.fromEntries(Object.entries(p.feathersTaken || {}).filter(([, until]) => until > t));
  p.feathersTaken[f.id] = f.until;
  p.feathers = (p.feathers || 0) + f.worth;
  gainXp(f.golden ? 10 : 2);
  quick(`${f.golden ? 'Golden feather! ' : ''}+${f.worth} feather${f.worth > 1 ? 's' : ''}`, featherIcon(18, f.golden));
  bump('feathers', f.worth);
  savePlayer(); renderFeathers(); renderHud();
  if (S.sheet?.kind === 'birds') refreshSheet();
}

function gatherForage(id, auto = false) {
  const p = me(); if (!p) return;
  const f = forageList().find((x) => x.id === id); if (!f) return;
  const d = distance(f, S.pos);
  if (d > FEATHER.pickUp) { if (!auto) toast(`${f.name}: walk closer to gather (${Math.round(d)} m away).`); return; }
  takeForage(p, f);
}
function takeForage(p, f) {
  const t = now();
  p.forageTaken = Object.fromEntries(Object.entries(p.forageTaken || {}).filter(([, until]) => until > t));
  p.forageTaken[f.id] = f.until;
  if (gain(p, f.res, f.worth) < f.worth) toast('Your storehouses are full. Upgrade a Storehouse to hold more.');
  gainXp(f.bumper ? 8 : 3);
  quick(`+${f.worth} ${f.res}`, resIcon(f.res, 18));
  bump('forage');
  savePlayer(); renderFeathers(); renderHud();
}

// ---------- your own bird ----------
// Tap your character and their bird flies off, circles, picks up what's showing, and comes back (its path is in petflight.js).
// While it's up you see further. How long since it last went is in your save (p.birdOut), so reopening the game doesn't reset it.
let petFly = null, petTap = 0, petTwice = -1e4, petTimer = 0;
map.map.getCanvasContainer().addEventListener('pointerdown', () => { if (petTap) { clearTimeout(petTap); petTap = 0; petTwice = performance.now(); } }); // it was a double tap (zooming), so leave the bird be
const petWait = (p) => { const w = (p.birdOut || 0) + (PET.everyMins * 60e3) / speed() - now(); return w > PET.everyMins * 60e3 ? 0 : Math.max(0, w); };
function petRest(ms) { const s = Math.ceil(ms / 1000), m = Math.floor(s / 60); return [m && `${m} min`, s % 60 && `${s % 60} sec`].filter(Boolean).join(' '); }
function sendPet() {
  const p = me(); if (!p || !S.pos || S.look || !meMarker || pageOpen()) return;
  if (petFly) return toast(`Your ${p.team} is already out. It'll be back in a moment.`);
  const wait = petWait(p); if (wait > 0) return toast(`Your ${p.team} is having a rest. It can fly again in ${petRest(wait)}.`);
  const world = map.world, seat = meMarker.petAt(), at = meMarker.spot();
  const rel = (f, take) => { const [x, z] = world.local(f.lat, f.lng); return { f, take, x: x - at.x, z: z - at.z }; };
  const items = [...featherList().map((f) => rel(f, 'feather')), ...forageList().map((f) => rel(f, 'forage'))]; // only what's showing now
  const plan = petPath({ x: seat.x - at.x, z: seat.z - at.z, h: seat.y }, items);
  petFly = { pid: p.id, team: p.team, plan, t0: performance.now(), from: meMarker.latLng(), picks: [...plan.picks], got: 0, yaw: null, model: world.add('birds', { team: p.team, color: TEAMS[p.team].color, count: 1, size: 1, glow: true }, [S.pos.lat, S.pos.lng]) };
  p.birdOut = now(); savePlayer(true);
  map.setWide(true); sound('chirp'); drawPet(); petTick(); renderFeathers();
  petTimer = setInterval(petTick, 200);
}
// What it picks up goes by the clock, not by what's drawn, so nothing is missed while a page is open.
function petTick() {
  const y = petFly; if (!y) return;
  const p = me(), t = (performance.now() - y.t0) / 1000;
  if (p?.id !== y.pid || p.team !== y.team) return petBack(true);
  meMarker?.setPetOut(true); // again each time, as your character is made afresh when its looks change
  if (S.look && map.wide) map.setWide(false); // looking round from somewhere else: that view has its own limits
  while (y.picks.length && y.picks[0].t <= t) {
    const { f, take } = y.picks.shift().item, mine = take === 'feather' ? p.feathersTaken : p.forageTaken;
    if (mine?.[f.id]) continue; // you got there first
    y.got++; (take === 'feather' ? takeFeather : takeForage)(p, f);
  }
  if (S.pos && t - (y.spied ?? -9) >= 1) { y.spied = t; petSpy(p); }
  if (t >= y.plan.secs) petBack();
}
// Enemy outposts near you, scouted as it circles. What it saw is kept as long as a scout's report, but only for you: scouts tell your team too.
function petSpy(p) {
  const got = Object.values(S.outposts).filter((o) => { const at = o?.owner && o.team !== p.team && (outpostView(o.id) || o); return at && at.lat != null && distance(S.pos, at) <= PET.spy; });
  if (!got.length) return;
  p.seen = { ...(p.seen || {}), ...Object.fromEntries(got.map((o) => [o.id, sightOf(o, 'outpost')])) };
  renderMarkers(); if (S.sheet?.kind === 'outpost' && got.some((o) => o.id === S.sheet.id)) refreshSheet(true);
}
function petBack(gone = false) {
  const y = petFly; petFly = null; clearInterval(petTimer);
  y.model.remove(); meMarker?.setPetOut(false); map.setWide(false); renderFeathers();
  if (gone) return;
  sound('chirp'); if (!y.got) toast(`Your ${y.team} is back. There was nothing to pick up this time.`);
}
function drawPet() {
  const y = petFly; if (!y || !meMarker) return;
  const { plan } = y, t = Math.min(plan.secs, (performance.now() - y.t0) / 1000), you = meMarker.spot(), [ox, oz] = map.world.local(...y.from);
  const spot = (s) => { const q = petSpot(plan, s); return { x: ox + q.x + (you.x - ox) * q.w, z: oz + q.z + (you.z - oz) * q.w, h: q.h }; };
  const a = spot(t), b = spot(t + 0.12), seat = meMarker.petAt(), land = Math.max(0, 1 - (plan.secs - t) / plan.land), k = land * land * (3 - 2 * land);
  const want = Math.hypot(b.x - a.x, b.z - a.z) > 0.05 ? Math.atan2(b.x - a.x, b.z - a.z) : y.yaw ?? 0, turn = want - (y.yaw ?? want);
  y.yaw = (y.yaw ?? want) + Math.atan2(Math.sin(turn), Math.cos(turn)) * 0.2;
  const up = Math.min(1, t / 2.5) * (1 - k); // it looks bigger in the air, so you can follow it from further out
  y.model.pose(a.x + (seat.x - a.x) * k, a.h + (seat.y - a.h) * k, a.z + (seat.z - a.z) * k, y.yaw, 0.8 + 1.8 * up);
}
map.map.on('render', drawPet);
// Once only: say it can be done, at a moment when there's something for it to pick up.
function petHint(p) {
  if (p.birdOut || p.birdTip || stepNow(p) || document.hidden || pageOpen() || popQueue.length || !S.pos || !(featherList().length + forageList().length)) return;
  p.birdTip = 1; toast(`Tip: tap your character and your ${p.team} will fly off, look around and pick these up for you.`);
}

// ---------- tending great trees, and what falls out ----------
// The drops land round the tree one after another. Tap them to pick them up. They're in your save until you do
// (p.drops), and any still there after a while come to you by themselves, so nothing is ever lost.
const DROP = { gap: 130, wait: 90e3 };
const dropMarkers = new Map();
async function tendTree(id) {
  const p = me(), st = S.structs[id]; if (!p || st?.kind !== 'tree' || st.team !== p.team || !S.pos || distance(S.pos, st) > BUILD_NEAR) return;
  const full = (st.stage || 1) >= TREE.stages, c = full ? {} : TREE.tendCost(st.stage || 1);
  if (!afford(p.res, c)) return;
  if (!full && !canHelpTree(p, id)) return toast(`You're already helping ${TREE.helpMax} great trees. Stop helping one to tend this.`);
  let done = null;
  const r = await S.store.txStruct(id, (cur) => { done = cur && cur.team === p.team ? growTree(cur, p.id) : null; return done ? done.next : undefined; });
  if (!r.committed || !done) return refreshSheet();
  const { next, grew } = done, stage = next.stage;
  if (!full) helpTree(p, id);
  spend(p.res, c); gainXp(grew ? 80 : 15); bump('build'); contest.add('tend', st);
  const day = today(), had = p.treeDay?.d === day ? p.treeDay.ids : [], loot = had.length < TREE.loot.perDay ? treeLoot(stage) : [];
  if (loot.length) p.treeDay = { d: day, ids: [...had, id] };
  // A landmark visited on enough days this week: once a week, whichever tree it is.
  const week = Math.floor((Date.parse(day) / DAY + 3) / 7), w = p.treeWeek?.w === week ? { ...p.treeWeek, by: { ...p.treeWeek.by } } : { w: week, by: {} }; // weeks start on Monday
  let bonus = false;
  if (stage >= TREE.stages) {
    w.by[id] = (w.by[id] || 0) + 1;
    if (!w.done && w.by[id] >= TREE.landmark.days) { w.done = bonus = true; for (let i = 0; i < 4; i++) loot.push({ res: 'gold', n: TREE.landmark.gold / 4 }); for (let i = 0; i < TREE.landmark.diamonds; i++) loot.push({ res: 'diamonds', n: 1 }); }
    p.treeWeek = w;
  }
  const t = Date.now(), spots = dropSpots(st, stage, loot.length);
  p.drops = [...(p.drops || []), ...loot.map((x, i) => {
    return { ...x, id: uid(), ...spots[i], from: [st.lat, st.lng], at: t + 250 + i * DROP.gap, until: t + DROP.wait };
  })];
  savePlayer(true); renderHud();
  if (grew) { log(`The tree grew into a ${STAGE_NAMES[grew].toLowerCase()}!`, true); pop({ title: 'The tree grew!', sub: `It's now a ${STAGE_NAMES[grew].toLowerCase()}. ${TREE_NEW[grew]}`, r: { xp: 80 }, icon: '🌳' }); }
  if (bonus) pop({ title: 'Landmark bonus!', sub: `You visited on ${TREE.landmark.days} days this week. Gold and diamonds are in the drops.`, icon: '🌳' });
  if (!loot.length) { quick('You tended the great tree', '🌱'); toast(`You've had drops from ${TREE.loot.perDay} trees today, so this one kept its loot. It still grew.`); return refreshSheet(); }
  closeSheet(); if (inTown()) overview.close(); // so you can watch it all fall
  renderDrops();
}
// Where they land: scattered round the tree, but not on top of each other as you see it now. Further out only if it's crowded.
function dropSpots(st, stage, n) {
  const kx = 111320 * Math.cos((st.lat * Math.PI) / 180), out = 6 + 2 * stage, spots = [], px = [];
  for (let i = 0; i < n; i++) {
    let best = null, room = -1;
    for (let go = 0; go < 60 && room < 1; go++) {
      const a = Math.random() * 2 * Math.PI, d = out + Math.random() * (14 + go), q = { lat: st.lat + (Math.sin(a) * d) / 110540, lng: st.lng + (Math.cos(a) * d) / kx };
      let s = { x: Math.cos(a) * d * 3, y: Math.sin(a) * d * 3 }; try { s = map.map.project([q.lng, q.lat]); } catch { /* map not ready */ }
      const gap = Math.min(1, ...px.map((o) => Math.hypot((o.x - s.x) / 38, (o.y - s.y) / 40)));
      if (gap > room) { room = gap; best = { q, s }; }
    }
    spots.push(best.q); px.push(best.s);
  }
  return spots;
}
function renderDrops() {
  const p = me(); if (!p) return;
  const t = Date.now(), list = p.drops || [], seen = new Set(list.map((x) => x.id));
  for (const x of list) {
    if (dropMarkers.has(x.id)) continue;
    dropMarkers.set(x.id, null);
    setTimeout(() => {
      if (!(me()?.drops || []).some((q) => q.id === x.id)) return dropMarkers.delete(x.id);
      let arc = ''; try { const a = map.map.project([x.from[1], x.from[0]]), b = map.map.project([x.lng, x.lat]); arc = `--dx:${Math.round(a.x - b.x)}px;--dy:${Math.round(a.y - b.y)}px`; } catch { /* map not ready */ }
      const what = x.res === 'feathers' && x.n === 1 ? 'feather' : x.res;
      dropMarkers.set(x.id, map.marker([x.lat, x.lng], { className: 'loot loot-' + x.res, anchor: 'bottom', html: `<span class="hop" style="${arc}" role="button" aria-label="Pick up ${x.n} ${what}">${x.res === 'feathers' ? featherIcon(22) : resIcon(x.res, 24)}<b>${x.n}</b></span>`, onClick: () => takeDrops([x.id]) }));
    }, Math.max(0, x.at - t));
  }
  for (const [k, m] of dropMarkers) if (m && !seen.has(k)) { dropMarkers.delete(k); m.el.classList.add('leaving'); setTimeout(() => m.remove(), 300); }
}
// They're rewards, so they go in even past your storehouse limit.
function takeDrops(ids) {
  const p = me(), got = (p?.drops || []).filter((x) => ids.includes(x.id)); if (!got.length) return null;
  p.drops = p.drops.filter((x) => !ids.includes(x.id));
  const sum = {}; for (const x of got) sum[x.res] = (sum[x.res] || 0) + x.n;
  giveReward(sum);
  if (got.length === 1) quick(`+${got[0].n} ${got[0].res === 'feathers' && got[0].n === 1 ? 'feather' : got[0].res}`, got[0].res === 'feathers' ? featherIcon(18) : resIcon(got[0].res, 18));
  savePlayer(true); renderDrops(); renderHud(); if (S.sheet?.kind === 'birds') refreshSheet();
  return sum;
}
// Whatever you left on the ground.
function sweepDrops() {
  const t = Date.now(), old = (me()?.drops || []).filter((x) => x.until <= t); if (!old.length) return;
  const sum = takeDrops(old.map((x) => x.id)); if (sum) pop({ title: 'Loot gathered up', sub: 'What was left round the great tree.', r: sum, icon: '🌳' });
}
// What each stage adds.
const TREE_NEW = ['', '', 'It drops more when you tend it.', `Your team can now see everything within ${TREE.lookout(3)} m of it.`, `Your birds can now fly ${dist(TREE.reach(4))} from it, and your team can see ${TREE.lookout(4)} m round it.`, `It's a landmark that every team can see. Visit it on ${TREE.landmark.days} days in a week for ${TREE.landmark.gold} gold and ${TREE.landmark.diamonds} diamonds.`];

// ---------- daily challenges and streak ----------
// Rewards go straight in, even past your storehouse limit, and show a pop-up so you see what you got.
function giveReward(r, title, sub, icon) {
  const p = me();
  for (const [k, n] of Object.entries(r)) {
    if (k === 'feathers') p.feathers = (p.feathers || 0) + n;
    else p.res[k] = (p.res[k] || 0) + n;
  }
  if (title) rewardPop(title, sub, r, icon);
}
// Pop-ups: slide in at the top, one after another, and go by themselves (tap to open what they're about).
//   pop({ title, sub, r: rewards, icon, warn: red style, tap: () => open something })
//   A level-up takes its turn here too, straight after whatever is showing, so the two never overlap (see queueLevelUp).
//   quick(text, icon): a small tick that's gone in about a second, for "got it" moments
//   After each one goes there's a short break before the next, so you can tap what's underneath.
const popQueue = [], POP_GAP = 1500;
let popBusy = false; // one is showing, or it's the break after it
// While a page is open the rest wait until you've closed it. Two kinds still come through: attack warnings, and answers to
// something you've just tapped on that page (own), like a reward you collected.
let popRetry = 0, popFreeAt = 0, lastTap = -1e9;
const pageOpen = () => !!(S.sheet || S.nv || S.look || S.exp || S.prof || inTown() || document.querySelector('.ask, .artshow'));
const justTapped = () => performance.now() - lastTap < 2000;
document.addEventListener('click', (e) => { if (!e.target.closest?.('.rpop, .lvlup')) lastTap = performance.now(); }, true);
// Swipe a message up to send it away. It follows your finger, and drops back if you didn't mean it.
function swipeUp(el, away) {
  let y0 = null, t0 = 0, dy = 0, swiped = false;
  el.addEventListener('pointerdown', (e) => { if (!e.isPrimary) return; y0 = e.clientY; t0 = performance.now(); dy = 0; swiped = false; el.setPointerCapture(e.pointerId); el.style.transition = ''; });
  el.addEventListener('pointermove', (e) => {
    if (y0 == null || !e.isPrimary) return;
    dy = Math.min(0, e.clientY - y0); if (dy < -8) swiped = true;
    el.style.translate = `0 ${dy}px`;
  });
  const end = (e) => {
    if (y0 == null || !e.isPrimary) return; y0 = null;
    const flick = dy < -12 && -dy / Math.max(1, performance.now() - t0) > 0.4;
    if (e.type === 'pointerup' && (dy < -30 || flick)) return away();
    el.style.transition = 'translate .2s'; el.style.translate = '';
  };
  el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end);
  // a swipe isn't a tap, so it doesn't open what the message is about
  el.addEventListener('click', (e) => { if (swiped) { swiped = false; e.stopImmediatePropagation(); } }, true);
}
function rewardPop(title, sub, r, icon = '⭐', tap = null) { pop({ title, sub, r, icon, tap }); }
// Just back after a while away: messages wait for the "While you were away" card instead of popping up one by one.
// fight: news of a battle, which the card counts up. raid: when an attack lands, for a warning of one on its way.
function pop(x) {
  x.own = justTapped();
  if (awayFrom && !x.own && !x.feature && !(x.raid && pageOpen())) { if (!x.fight && !x.raid) awayFrom.news.push(x); return; }
  popQueue.push(x); nextPop();
}
const popGone = () => { popQueue.shift(); setTimeout(() => { popBusy = false; nextPop(); }, POP_GAP); };
function nextPop() {
  if (popBusy) return;
  for (let i = popQueue.length - 1; i >= 0; i--) if (popQueue[i].raid <= now()) popQueue.splice(i, 1); // that attack has landed, so the warning is old news
  // Several attacks waiting to be shown (you've just come back, say): one message for the lot, and the Defence page has the rest.
  const raids = popQueue.filter((q) => q.raid && q.lvl);
  if (raids.length > 1) {
    const n = raids.reduce((a, q) => a + (q.many || 1), 0), risky = raids.reduce((a, q) => a + (q.risky ?? (q.lvl === 'hold' ? 0 : 1)), 0), first = Math.min(...raids.map((q) => q.raid)), at = popQueue.indexOf(raids[0]);
    popQueue.splice(0, popQueue.length, ...popQueue.filter((q) => !raids.includes(q)));
    popQueue.splice(at, 0, { ...raids[0], raid: first, many: n, risky, lvl: 'many', title: `${n} attacks on the way!`, sub: `The first lands in ${timeLeft(first - now())}. ${risky ? `${risky} of your places could fall. Tap to send birds.` : 'Your birds should hold them all.'}` });
  }
  const full = popQueue.filter((q) => q.stash);
  if (full.length > 1) {
    const at = popQueue.indexOf(full[0]), n = full.reduce((a, q) => a + q.stash, 0);
    popQueue.splice(0, popQueue.length, ...popQueue.filter((q) => !full.includes(q)));
    popQueue.splice(at, 0, { ...full[0], stash: n, title: `${n} stashes are full`, sub: 'Send convoys to bring them home. They stop growing until you do.' });
  }
  if (!popQueue.length) return;
  const t = performance.now(), open = pageOpen(); if (open) popFreeAt = t + 1000; // and a moment after it closes
  if (open || t < popFreeAt) {
    const i = popQueue.findIndex((q) => q.warn || q.own);
    if (i < 0) { clearTimeout(popRetry); popRetry = setTimeout(nextPop, 300); return; }
    popQueue.unshift(...popQueue.splice(i, 1));
  }
  const x = popQueue[0]; popBusy = true;
  if (x.feature) return showFeature(x.feature, popGone);
  if (x.found) { return showArtifact({ ...artCard(me(), x.found.id, x.found), more: { label: 'See my collections', go: x.tap }, done: popGone }); }
  if (x.levelUp) { const { L, got, fresh } = x.levelUp; x.shown = true; return showLevelUp(L, got, fresh, popGone); }
  const el = document.createElement('div');
  el.className = 'rpop' + (x.warn ? ' warn' : '') + (x.tap ? ' taps' : ''); el.setAttribute('role', x.warn ? 'alert' : 'status');
  const rew = Object.entries(x.r || {}).filter(([, v]) => v > 0);
  el.innerHTML = `<span class="rpop-ic">${x.icon || (x.warn ? '⚠️' : '⭐')}</span><div class="rpop-body"><b>${esc(x.title)}</b>${x.sub ? `<small>${esc(x.sub)}</small>` : ''}
    ${rew.length ? `<div class="rpop-rew">${rew.map(([k, v]) => `<span>${k === 'feathers' ? featherIcon(18) : k === 'xp' ? '<em>XP</em>' : resIcon(k, 18)}<i>+${fmt(Math.round(v))}</i></span>`).join('')}</div>` : ''}</div>${x.tap ? '<span class="rpop-go">›</span>' : ''}`;
  if (!S.exp && !S.prof && !S.look && !inTown()) el.classList.add('low'); // the top bar's showing: sit under it
  document.body.appendChild(el); sound(x.warn ? 'warn' : 'reward');
  try { navigator.vibrate?.(x.warn ? [200, 100, 200] : 40); } catch { /* */ }
  let gone = false;
  const done = () => { if (gone) return; gone = true; el.classList.add('out'); setTimeout(() => { el.remove(); popGone(); }, 300); };
  swipeUp(el, done);
  el.addEventListener('click', () => { done(); try { x.tap?.(); } catch { /* it may have gone */ } });
  setTimeout(done, x.warn ? 6500 : 4500);
}
let quickEl = null, quickT = 0;
function quick(text, icon = '✓') {
  quickEl?.remove(); clearTimeout(quickT);
  const el = quickEl = document.createElement('div');
  el.className = 'qpop'; el.setAttribute('role', 'status');
  el.innerHTML = `<span>${icon}</span>${esc(text)}`;
  document.body.appendChild(el); sound('tick');
  quickT = setTimeout(() => { el.classList.add('out'); setTimeout(() => el.remove(), 250); }, 1100);
}
// Teammates often send help to several places at once: one message for them all.
let helpList = [], helpT = 0;
function helpSoon(x) {
  helpList.push(x); clearTimeout(helpT);
  helpT = setTimeout(() => {
    const l = helpList; helpList = [];
    quick(l.length === 1 ? `${l[0].who} is sending ${nBirds(l[0].count)} to ${l[0].name}` : `Teammates are sending birds to ${l.length} of your places`, '🤝');
  }, 2500);
}
// what tapping a pop-up opens
const tapOutpost = (id) => () => { closeProfile?.(); openOutpost(id); };
const tapStruct = (id) => () => { if (structOf(id)) openSheet('struct', { id }); };
const tapDefence = () => { closeProfile?.(); openSheet('defence'); };
// Outpost badges: points for what you do at each outpost, kept even if you lose it.
function badgePoints(o, n) {
  const p = me(); if (!p || !o || n <= 0) return;
  p.badges = p.badges || {};
  const b = p.badges[o.id] || (p.badges[o.id] = { pts: 0, name: o.name, res: o.res });
  const before = badgeTier(b.pts).i;
  b.pts += n; b.name = o.name; if (o.lat != null) { b.lat = o.lat; b.lng = o.lng; }
  const after = badgeTier(b.pts).i;
  if (after > before) { gainXp([50, 150, 400][after]); logAt(o, `${BADGE_TIERS[after].name} badge for ${o.name}! Mines there pay you ${Math.round(BADGE_TIERS[after].bonus * 100)}% more.`, true); pop({ title: `${BADGE_TIERS[after].name} badge!`, sub: `${o.name}: its mine now pays you ${Math.round(BADGE_TIERS[after].bonus * 100)}% more.`, r: { xp: [50, 150, 400][after] }, icon: badgeSvg(after, 34), tap: tapOutpost(o.id) }); }
}
const badgeBoost = (p, o) => 1 + (badgeTier(p.badges?.[o.id]?.pts).tier?.bonus || 0);
// Lifetime totals for the profile page (counted from when this was added).
function stat(k, n = 1) { const p = me(); if (!p) return; p.stats = p.stats || {}; p.stats[k] = (p.stats[k] || 0) + n; }
function bump(stat_, n = 1) { stat(stat_, n); bumpDaily(stat_, n); if (me()) countStep(me(), stat_, n); }
// Today's streak reward: more for a higher level, a prize to pick after each full week, and an ordinary Royal Egg after every 4th.
function payStreak(p, sub) {
  const n = p.streak.count, x = streakExtras(n, p.weekEgg), reward = rewardAt(STREAK_REWARDS[(n - 1) % 7], levelOf(p.xp));
  giveReward(reward, `Day ${n} streak!`, sub, '🔥'); log(`Day ${n} streak! +${rewardText(reward)}.`, true);
  if (x.prize) { p.treats = (p.treats || 0) + 1; pop({ title: 'A whole week! Pick a prize', sub: 'Tap to choose. It waits in your Journal until you do.', icon: '🎁', tap: pickPrize }); }
  if (x.egg) {
    const id = uid(), sp = royalOf(id), first = !p.weekEgg, why = first ? 'Your first full week' : `${EGG_DAYS / 7} weeks in a row`; p.weekEgg = 1; addEggs(p, [{ id, sp, m: 0 }]);
    pop({ title: `${why}: a Royal Egg!`, sub: `There's a rare bird inside. Put it in a nest and walk ${ROYAL.walk / 1000} km to hatch it.`, icon: eggPic({}, 36), tap: () => openSheet('aviary') });
    log(`${why}! You got a Royal Egg.`, true);
  }
}
async function pickPrize() {
  if (!(me()?.treats > 0) || document.querySelector('.ask')) return;
  const bird = royalsOf(me()).length > 0, id = await askChoice({ title: 'Pick your weekly prize', html: `An artifact comes from the collection you choose, and is likelier to be a rare one.<br><br>A re-roll token rolls one of a Royal Bird's stats again, and keeps the new number only if it's better.${bird ? '' : ' You don\'t have a Royal Bird yet, so it would be saved for when you do.'}`, buttons: [...WEEK_PRIZES.map((x) => ({ label: x.icon ? `${x.icon} ${x.name}` : x.name, value: x.id, cls: 'go' })), { label: 'Decide later', value: null }] });
  const x = WEEK_PRIZES.find((y) => y.id === id); let set = null; if (!x) return;
  if (x.art) { set = await askChoice({ title: 'From which collection?', text: 'You\'ll get one of its six, picked by luck.', buttons: [...COLLECTIONS.map((c) => ({ label: `${c.name} · ${foundIn(me(), c)} of ${c.items.length}`, value: c.id, cls: 'go alt' })), { label: 'Back', value: null }] }); if (!set) return pickPrize(); }
  const p = me(); if (!(p?.treats > 0)) return;
  p.treats--; if (x.token) addTokens(p, x.token); if (x.reward) giveReward(x.reward); if (set) gotArtifact(p, COLLECTIONS.find((c) => c.id === set).items[pickTier(Math.random(), 'prize')][0]);
  quick(x.name, '🎁'); log(`You picked your weekly prize: ${x.name.toLowerCase()}.`, true);
  savePlayer(true); renderHud(); if (S.sheet) refreshSheet();
}
function bumpDaily(stat, n = 1) {
  const p = me(); if (!p) return;
  const d = dailyFor(p); if (d.off) return;
  d.prog[stat] = (d.prog[stat] || 0) + n;
  for (const id of d.picks) {
    const c = CHALLENGES.find((x) => x.id === id);
    if (!c || d.done.includes(id) || (d.prog[c.stat] || 0) < c.goal) continue;
    d.done.push(id); season.challenge();
    const won = rewardAt(c.reward, levelOf(p.xp)); giveReward(won, 'Challenge complete!', c.text, '✅'); gainXp(25);
    log(`Daily challenge done: ${c.text}! +${rewardText(won)}.`, true);
    // the first challenge finished today keeps your streak going
    if (d.done.length === 1) {
      if (p.streak?.last !== d.day) {
        const st = p.streak = streakDay(p.streak, d.day), old = streakLapse(st, d.day);
        payStreak(p, old ? `You can still keep your ${old.count} day streak today: see the Journal.` : 'Finish a challenge tomorrow to keep it going.');
      }
    }
  }
  if (!d.all && d.picks.every((id) => d.done.includes(id))) {
    const bonus = rewardAt(ALL_THREE, levelOf(p.xp)); d.all = true; giveReward(bonus, 'All 3 challenges done!', 'Bonus reward for finishing the day.', '🏆');
    log(`All 3 daily challenges done! Bonus: +${rewardText(bonus)}.`, true);
  }
  savePlayer(); renderHud();
}
// Remember what you've done at an outpost, for the History view. It's in your private save: nobody else can see it.
function noteBeen(id, what) {
  const p = me(); if (!p || !id || ((p.been?.[id] || 0) & what) === what) return;
  p.been = { ...(p.been || {}), [id]: (p.been?.[id] || 0) | what }; savePlayer();
}
// Artifacts (artifacts.js): a chance of one at each place you walk up to, once First steps are behind you.
function lookForArtifact(p, o) {
  const look = S.places[o.id]?.look || S.outposts[o.id]?.look; if (!look || stepNow(p)) return; // no look: we don't know yet what kind of place it is
  const got = lookAround(p, { id: o.id, look }, now(), season.on()); if (!got) return;
  if (got.id) gotArtifact(p, got.id, o.name); savePlayer();
}
// The weekly team contest (contest.js has the rules, contestpage.js the page).
const contest = makeContest({
  me, now, level: (p) => levelOf(p.xp), store: () => S.store, here: (p) => S.pos || p.nests?.find((n) => n.main) || p.nests?.[0], held: (p) => Object.values(S.outposts).filter((o) => o.birds?.[p.id] > 0), ready: () => settledIn,
  show: () => (S.sheet?.kind === 'contest' || S.sheet?.kind === 'journal' ? S.sheet : null), redraw: () => { if (S.sheet?.kind === 'contest' || S.sheet?.kind === 'journal') refreshSheet(); }, pop, log: (x) => log(x, true), save: () => savePlayer(),
  give: (r, title, sub) => { giveReward(r, title, sub, '🏆'); renderHud(); }, text: rewardText, left: timeLeft, esc, emblem: teamLogo, npcTag: (id) => npcTag(id), hidden: (p) => !!stepNow(p), open: () => { closeProfile(); openSheet('contest', {}); },
});
// The season that's on (seasons.js has them, seasonpage.js the page).
const season = makeSeason({
  me, now, level: (p) => levelOf(p.xp), hidden: (p) => !!stepNow(p), pop, log: (x) => log(x, true), save: () => savePlayer(), left: timeLeft, text: rewardText, tokens: addTokens, tokenPic: '🎲', art: (p, id, why) => gotArtifact(p, id, null, why),
  give: (r, title, sub) => { giveReward(r, title, sub, '🎁'); renderHud(); }, redraw: () => { if (S.sheet?.kind === 'season' || S.sheet?.kind === 'journal') refreshSheet(); }, open: () => { closeProfile(); openSheet('season', {}); }, pics: (p) => artPrizePics(p),
});
function gotArtifact(p, id, place, why = 'Your weekly prize') {
  const a = artifactOf(id), { first, done } = addArtifact(p, id, now()), rare = RARITY[a.tier].name, from = place ? `At ${place}` : why, open = (tab) => () => openArts(tab, a.set.id);
  // a new one gets the whole screen (nextPop), another of the same just a message
  pop({ title: first ? `New artifact: ${a.name}!` : `${a.name}, now ×${countOf(p, id)}`, sub: `${from}. ${rare}, ${a.set.name} ${foundIn(p, a.set)} of ${a.set.items.length}.`, icon: artPic(id, 44), tap: open('sets'), found: first ? { id, place: place ? esc(place) : '', why } : null });
  log(`${first ? 'New artifact' : 'Another artifact'}: ${a.name} (${rare.toLowerCase()})${place ? `, found at ${place}` : `. ${why}`}.`, first || a.tier > 2);
  for (const x of done) {
    const earned = `${x.title ? `The title ${x.title}, and the` : 'You earned the'} ${x.prize.name[0].toLowerCase() + x.prize.name.slice(1)}`;
    pop({ title: x.id === 'grand' ? 'Every collection complete!' : `${x.name} complete!`, sub: `${earned}. Tap to see it.`, icon: '🏆', tap: open('prizes') }); log(`${x.name} complete! ${earned}.`, true);
  }
}
function openArts(tab = 'sets', set = null) {
  closeProfile(); openSheet('arts', { tab });
  if (set && tab === 'sets') setTimeout(() => document.getElementById('art-' + set)?.scrollIntoView({ block: 'start' }), 60);
}
const artDecorPics = ART_PRIZES.filter((x) => x.kind === 'decor').map(({ id }) => ({ kind: 'coin-' + id, make: () => decorModel(id) }));
let artsBusy = false;
function artsSheet() {
  const p = me(), tab = S.sheet.tab || 'sets', color = TEAMS[p.team].color;
  return artPage(p, tab, { color, season: season.on(), pic: tab === 'prizes' ? artPrizePics(p) : () => '', on: (x) => (WORN[x.kind] ? p.look?.[x.kind] === x.id : decorOn(p, x.id)) });
}
// Pictures of what artifacts and seasons earn, drawn the first time you look. Gives (prize) => its picture, or ''.
function artPrizePics(p) {
  const color = TEAMS[p.team].color, looks = ART_PRIZES.filter((x) => WORN[x.kind]).map((x) => kshopLook(p, x)), missing = looks.filter((l) => personThumb(color, l) == null), pics = structThumbsReady(artDecorPics, p.team, color);
  if ((missing.length || !pics) && !artsBusy) { artsBusy = true; Promise.all([pics || structThumbs(artDecorPics, p.team, color), missing.length ? personThumbs(color, missing) : null]).catch(() => {}).finally(() => { artsBusy = false; if (S.sheet?.kind === 'arts' || S.sheet?.kind === 'season') refreshSheet(); }); }
  return (x) => (WORN[x.kind] ? personThumb(color, kshopLook(p, x)) : pics?.['coin-' + x.id]) || '';
}
function artsAct(act, btn) {
  const p = me(), id = btn.dataset.id;
  if (act === 'open') return openArts('sets', id);
  if (act === 'tab') { S.sheet.tab = id; refreshSheet(); $('#sheet .panel').scrollTop = 0; return; }
  if (act === 'item') { return showArtifact(artCard(p, id)); }
  const it = act === 'use' && ART_PRIZES.find((x) => x.id === id); if (!it || !owns(p, it.kind, id)) return;
  if (WORN[it.kind]) { p.look = { ...(p.look || {}), [it.kind]: p.look?.[it.kind] === id ? WORN[it.kind] : id }; if (S.pos) setPos(S.pos); } else flipDecor(p, id);
  savePlayer(true); renderHud(); refreshSheet();
}
// Called on every new position: walking distance, outposts visited and feathers walked over.
function walked(prev, pos) {
  const p = me(), d = dailyFor(p);
  if (prev) {
    const m = distance(prev, pos), max = dbg('testWalk') ? 400 : 150; // ignore big GPS jumps
    if (m >= 3 && m <= max) { bump('walk', m); for (const b of warm(p, m)) hatched(p, b); }
  }
  for (const id of allOutpostIds()) {
    const o = outpostView(id);
    if (o && distance(o, pos) <= RANGE.outpostAttack) { visitedInPerson(p, o); lookForArtifact(p, o); }
    if (o && !(p.been?.[id] & BEEN.visited) && distance(o, pos) <= RANGE.outpostAttack) noteBeen(id, BEEN.visited);
    if (o && !d.visited.includes(id) && distance(o, pos) <= RANGE.outpostAttack) { d.visited.push(id); bump('visit'); contest.add('visit', o, id); }
  }
  for (const f of featherList()) if (distance(f, pos) <= FEATHER.autoPickUp) collectFeather(f.id, true);
  for (const f of forageList()) if (distance(f, pos) <= FEATHER.autoPickUp) gatherForage(f.id, true);
  for (const { k, x } of lootList()) if (distance(x, pos) <= FEATHER.autoPickUp) pickLoot(k.id, x.id, true);
  bringBirds(p, pos);
  const refill = (TABLE.refillMins * 60e3) / speed();
  p.tables = Object.fromEntries(Object.entries(p.tables || {}).filter(([, at]) => typeof at === 'number' && now() - at < refill));
  for (const st of structList()) {
    const m = distance(st, pos);
    if (st.kind === 'table' && m <= TABLE.reach && !p.tables[st.id]) {
      p.tables[st.id] = now();
      const got = gain(p, 'grain', TABLE.grain);
      if (got) quick(`Bird table: +${got} grain`, resIcon('grain', 18)); else toast('Bird table: your storehouses are full.');
      savePlayer(); renderHud();
    }
  }
  updateSeeds(pos);
  huntTick();
  guideTick();
  renderFeathers();
}

// ---------- saving ----------
let saveTimer = null;
function savePlayer(now_ = false) {
  const p = me(); if (!p || S.resetting || S.taken) return;
  // Save at most every 4 seconds (the game ticks every second, so waiting for a pause would never save).
  const go = () => { clearTimeout(saveTimer); saveTimer = null; const q = me(); if (q && !S.resetting) S.store.savePlayer(q, publicCard(q)).catch((e) => toast('Save failed: ' + e.message)); };
  if (now_) go(); else if (!saveTimer) saveTimer = setTimeout(go, 4000);
}
// What other players can see about you: never your nests or resources. seen: the day you last played, so NPCs know to
// make room for you.
// Only looks the game offers: this can come from another player's phone.
const cleanLook = (look) => Object.fromEntries(Object.entries(LOOKS).filter(([k, list]) => list.includes(look?.[k])).map(([k]) => [k, look[k]]));
// How a player looks. NPCs get a look of their own that never changes, picked from their id.
function lookOf(id) {
  if (!isNpc(id)) return cleanLook(S.players[id]?.look);
  let h = 2166136261; const pick = (list) => { h = Math.imul(h ^ (h >>> 15), 2246822507) >>> 0; h = (h ^ (h >>> 13)) >>> 0; return list[h % list.length]; };
  for (const c of id) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0;
  const body = pick(LOOKS.body);
  return { body, skin: pick(LOOKS.skin), hair: pick(LOOKS.hair), legs: pick(LOOKS.legs), hairStyle: pick(body === 'f' ? ['long', 'buns', 'short'] : ['short', 'buzzed', 'long']), hood: pick(['down', 'down', 'up']), beard: body === 'm' && pick([false, false, true]), pack: pick(['brown', 'none', 'green', 'red']) };
}
function publicCard(p) { return { name: p.name, team: p.team, ...(titleOf(p) ? { title: titleOf(p) } : {}), level: levelOf(p.xp), str: Math.round(birdStrength(p) * 100) / 100, ...(Object.keys(p.look || {}).length ? { look: cleanLook(p.look) } : {}), seen: Math.floor(now() / DAY) }; }
// fight: how many birds each side lost, { they, you }.
function log(text, quiet = false, about = null, fight = null) { // quiet: keep it in the log without the pop-up message (a reward pop-up shows it instead)
  const p = me(); if (!p) return;
  p.log = [{ at: now(), text, ...(about ? { ref: refTo(about) } : {}), ...(fight ? { fight } : {}) }, ...(p.log || [])].slice(0, 40);
  if (!quiet) toast(text);
}

// The same, about a place: its name in the journal becomes a link to its card. x: the place, or a flight's target with its spot.
const logAt = (x, text, quiet = false, fight = null) => log(text, quiet, x, fight);
const lossesHtml = (f) => (f ? `<small class="losses">⚔️ They lost <b>${Number(f.they) || 0}</b> · You lost <b>${Number(f.you) || 0}</b></small>` : '');
const homeSay = (n) => (n > 0 ? `${n} flying home.` : 'None of your birds made it home.');
const tallySay = (they, you) => `They lost ${they}, you lost ${you}.`;
// What the journal keeps to find a place again, even if it's far off and not loaded any more.
const refTo = (x) => JSON.parse(JSON.stringify({ k: x.type === 'struct' || STRUCTS[x.kind] ? 's' : 'o', id: x.id, n: x.name || (STRUCTS[x.kind] ? structName(x) : undefined), lat: x.lat, lng: x.lng, res: x.res }));
// Older entries only have words: link a name if it can only mean one place. (There are many wild spots, so never those.)
function placesByName(p) {
  const by = new Map(), add = (n, ref) => { if (!n || n.length < 4 || n === 'Wild spot') return; const had = by.get(n); by.set(n, had && had.id !== ref.id ? { id: null } : ref); };
  for (const id of allOutpostIds()) { const o = outpostView(id); if (o) add(o.name, refTo(o)); }
  for (const [id, b] of Object.entries(p.badges || {})) if (!outpostView(id)) add(b.name, { k: 'o', id, n: b.name, lat: b.lat, lng: b.lng, res: b.res });
  p.nests.forEach((n, i) => add(nestName(n, i), { k: 'n', id: n.id, n: nestName(n, i) }));
  return [...by].filter(([, ref]) => ref.id).sort((a, b) => b[0].length - a[0].length);
}
const placeLink = (ref, words) => `<button class="link" data-act="place" data-ref="${esc(JSON.stringify(ref))}">${esc(words)}</button>`;
function logText(l, named) {
  let ref = l.ref, n = ref?.n || (ref?.k === 'o' && outpostView(ref.id)?.name);
  if (!ref) { const hit = named.find(([name]) => l.text.includes(name)); if (hit) [n, ref] = hit; }
  if (!ref) return esc(l.text);
  const i = n ? l.text.indexOf(n) : -1;
  return i < 0 ? `${esc(l.text)} ${placeLink(ref, 'See it')}` : esc(l.text.slice(0, i)) + placeLink(ref, n) + esc(l.text.slice(i + n.length));
}
// Open the card for a place in the journal. Far-off squares of the map are fetched first, so you see who holds it now.
async function openPlace(ref, back = 'journal') {
  if (ref.k === 'n') { const n = me().nests.find((x) => x.id === ref.id); return n ? openNest(n.id) : toast('That nest is gone.'); }
  const from = S.sheet, has = () => (ref.k === 's' ? structOf(ref.id) : S.outposts[ref.id]);
  if (!has() && ref.lat != null) {
    const cell = [cellOf(ref.lat, ref.lng)];
    watchCell(ref);
    if (!S.store.cellsReady(cell)) toast(`Looking up ${ref.n || 'it'}…`);
    for (let i = 0; i < 40 && !S.store.cellsReady(cell); i++) await new Promise((ok) => setTimeout(ok, 100));
    if (!S.store.cellsReady(cell)) return toast("Couldn't load that place. Check your connection and try again.");
    await new Promise((ok) => setTimeout(ok, 80)); // the store passes on what arrived a moment later
    if (S.sheet !== from) return; // you've moved on
  }
  if (ref.k === 's') { const st = structOf(ref.id); if (!st) return toast("That isn't there any more."); if (!map.locked) { followMe = false; map.setView([st.lat, st.lng]); } return openSheet('struct', { id: st.id, back }); }
  if (!outpostView(ref.id)) {
    if (ref.lat == null) return toast('That place is too far away to look up.');
    S.places[ref.id] = { id: ref.id, name: ref.n || 'Outpost', lat: ref.lat, lng: ref.lng, res: ref.res || 'grain', look: ref.id.startsWith('grid-') ? 'wild' : 'banner' };
    renderMarkers();
  }
  const o = outpostView(ref.id); if (!map.locked) { followMe = false; map.setView([o.lat, o.lng]); }
  openOutpost(o.id); S.sheet.back = back; refreshSheet(); $('#sheet .panel').scrollTop = 0;
}
const backBtn = () => (S.sheet?.back === 'defence' ? '<button class="op-back" data-act="defence">‹ Defence</button>' : S.sheet?.back === 'dir' ? '<button class="op-back" data-act="dir">‹ Directory</button>' : S.sheet?.back === 'journal' ? '<button class="op-back" data-act="journal-back">‹ Journal</button>' : S.sheet?.back === 'battles' ? '<button class="op-back" data-act="battles">‹ Battles</button>' : '<button class="op-back" data-act="op-all">‹ All my outposts</button>');

// ---------- birds ----------
// ---- Birds lent at a rookery, led by a teammate ----
// The flight belongs to whoever leads it. sent: { player: birds } at the start, by: the same for those still flying, and
// turned: birds of teammates' stopped on the way that lived. Everyone's birds are lost in line with how many they sent.
const ownIn = (p, f) => (f.by ? f.by[p.id] || 0 : f.count);
const splitFlock = (f, left, back) => { const by = shareOut(f.by, left, me().id), gone = Object.fromEntries(Object.keys(f.by).map((k) => [k, f.by[k] - by[k]])); return { by, gone, home: shareOut(gone, back) }; };
// How many of your own were lost and flew home, when left carry on and back turn for home.
const ownLoss = (f, left, back) => { const id = me().id, x = splitFlock(f, left, back); return { lost: x.gone[id] - x.home[id], back: x.home[id] }; };
// Some of a flight fly no further: left carry on, back fly home from there, and any others are lost.
function turnBack(f, left, back = 0, at = null) {
  if (!f.by) { if (back > 0) returnHome(back, at, f.fromId); return; }
  const id = me().id, { by, home } = splitFlock(f, left, back); f.by = by;
  for (const [k, n] of Object.entries(home)) if (k !== id && n > 0) f.turned = { ...f.turned, [k]: (f.turned?.[k] || 0) + n };
  if (home[id] > 0) returnHome(home[id], at, f.fromId);
}
// It's over: teammates' birds that lived go home to them, with their share of the gold and word of who led them and how it went.
function settleShared(p, f, { res, kill = 0, gold = 0 }) {
  if (!f.by) return 0;
  const total = Object.values(f.sent).reduce((a, n) => a + n, 0), name = (f.name || f.target?.name || 'a target').replace(/^A(n?) /, 'a$1 '), on = f.target?.type === 'struct' ? 'sid' : 'oid'; let given = 0;
  for (const [pid, n] of Object.entries(f.sent)) {
    if (pid === p.id || !(n > 0)) continue;
    const back = (f.by[pid] || 0) + (f.turned?.[pid] || 0), lost = Math.max(0, n - back), g = Math.floor((gold * n) / total), won = res === 'won' || res === 'down' || res === 'wave', birds = `${n} of your birds`; given += g;
    const did = { won: `took ${name} with ${birds}`, down: `beat ${name} with ${birds}`, wave: `beat a wave of defenders at ${name} with ${birds}`, fail: `attacked ${name} with ${birds}, but lost`, stopped: `led ${birds} towards ${name}, but they were stopped on the way`, back: `led ${birds} to ${name}, but there was nothing to attack` }[res];
    notify(pid, { birds: back, src: f.fromId, lat: f.toPos.lat, lng: f.toPos.lng, pop: won ? 'good' : 'warn', icon: won ? '⚔️' : '🪶', title: won ? `${p.name} led your birds to a win!` : res === 'back' ? 'Your lent birds are home' : `Your birds were beaten, led by ${p.name}`,
      ...(f.target?.id && res !== 'back' ? { [on]: f.target.id } : {}), ...(g > 0 ? { gold: g } : {}), lent: 1, ...(res === 'back' ? {} : { def: { out: true, led: 1, res: res === 'stopped' ? 'fail' : res, name, who: p.name, count: n, lost, back, kill: Math.round((kill * n) / total) } }),
      text: `${p.name} ${did}. ${lost ? `${lost} ${lost === 1 ? 'was' : 'were'} lost` : 'None were lost'}${back ? ` and ${back} flew home` : ''}.` });
  }
  return given;
}
// A flight has landed and done its fighting: settle up with the teammates whose birds were in it, and leave f and out with only
// your own. all: the whole flock, for the other side's story.
function shareLanding(p, f, out, kill, struct) {
  const lostAll = out.type === 'lost' ? out.lost : f.count - (out.survivors ?? f.count), all = { n: f.count, lost: lostAll };
  if (!f.by) return { f, all };
  const id = p.id, had = f.by[id] || 0;
  f.by = shareOut(f.by, f.count - lostAll, id); const mine = f.by[id] || 0;
  const given = settleShared(p, f, { res: { won: struct ? 'down' : 'won', wave: 'wave', lost: 'fail' }[out.type] || 'back', kill, gold: out.gold || 0 });
  if (out.gold) out.gold -= given;
  if (out.survivors != null) out.survivors = mine;
  if (out.type === 'lost') { out.home = mine; out.lost = had - mine; }
  if (out.type === 'stationed') out.back = had - out.n;
  return { f: { ...f, count: had, by: null }, all };
}
function birdsTotal(p) {
  let n = homeBirds(p) + (p.flights || []).reduce((a, f) => a + (f.purpose === 'scout' || f.fromId === FREED ? 0 : ownIn(p, f)), 0);
  for (const id of Object.keys(S.outposts)) n += S.outposts[id].birds?.[p.id] || 0;
  for (const st of Object.values(S.structs)) if (st && !GIVEN.has(st.kind)) n += (st.birds?.[p.id] || 0) + (st.kind === 'rookery' ? musterCount(st, p.id) : 0); // birds given to towers don't count
  for (const e of p.expeditions || []) n += e.count;
  return n + roostBirds(p) + hurtBirds(p);
}
// The closest of your nests to a spot that has at least one bird at home (or the closest at all).
// What a mine pays you an hour: each bird there earns for how far it is from the nest it flew from, so with birds from
// more than one nest it's the average. Far-off mines reached along a corridor pay well, wherever in the world your nests are.
// p.postFrom[outpost] is { nest: birds sent from it } (only the proportions matter, as birds are lost and called home).
// Older saves hold a single nest there. Birds from a nest that's gone count as coming from your nearest one.
function postShares(p, o) {
  const x = p.postFrom?.[o.id], got = {}, near = nearestNest(p, o).nest?.id;
  for (const [id, n] of Object.entries(typeof x === 'string' ? { [x]: 1 } : x || {})) if (n > 0) { const k = p.nests.some((q) => q.id === id) ? id : near; got[k] = (got[k] || 0) + n; }
  if (!Object.keys(got).length) got[near] = 1;
  const all = Object.values(got).reduce((a, n) => a + n, 0);
  return Object.entries(got).map(([id, n]) => ({ nest: p.nests.find((q) => q.id === id), share: n / all }));
}
// Birds the camp left behind are paid for how far they flew, not for how far the camp has gone since.
const mineRate = (p, o) => postShares(p, o).reduce((a, { nest, share }) => a + share * outpostRate(distance((nest.camp && p.campLeft?.[o.id]) || nest, o), o), 0);
// A mine none of your nests can reach any more (its waystation corridor is cut) pays half until a route is back.
// Checked every 10 seconds, not every tick, as finding routes takes a little work.
const CUT_PAY = 0.5, cutCache = { at: 0, map: new Map() };
function mineCut(p, o) {
  const t = performance.now();
  if (t - cutCache.at > 10000) { cutCache.at = t; cutCache.map.clear(); }
  if (!cutCache.map.has(o.id)) cutCache.map.set(o.id, !p.nests.some((n) => canFlyFrom(p, n, o)));
  return cutCache.map.get(o.id);
}
const cutPay = (p, o) => (mineCut(p, o) ? CUT_PAY : 1);
// Stationing: you can top up or call home birds at an outpost you already have birds at from anywhere, but your
// first birds there need you within 60 m, like attacking, unless you're answering a call for help or can take the
// one from-afar place (a badge there, and nobody else using it).
// How many more birds a player can put at a team outpost: up to 8 each, and only 5 players can have birds there.
function shareRoom(o, pid) {
  const birds = o?.birds || {}, have = birds[pid] || 0;
  if (!have && Object.entries(birds).filter(([q, n]) => n > 0 && q !== pid).length >= SHARE.seats) return 0;
  return Math.max(0, SHARE.perPlayer - have);
}
const atOutpost = (o) => !!S.pos && distance(S.pos, o) <= RANGE.outpostAttack;
const joinedAt = (p, o) => (o?.birds?.[p.id] || 0) - helpingAt(p, o?.id) > 0; // birds that are staying, not just helping
function firstStationOK(p, o) { return !!o && (joinedAt(p, o) || atOutpost(o) || !afarJoinWhy(p, o)); }
// Why you can't join a team outpost without being there ('' if you can).
function afarJoinWhy(p, o) {
  if (lockedAt('badge')) return 'You have no birds here yet';
  if (!badgeTier(p.badges?.[o.id]?.pts).tier) return `Earn a ${BADGE_TIERS[0].name} badge here and you can join from anywhere`;
  const who = remoteAt(o);
  return who && who !== p.id ? `${S.players[who]?.name || 'A teammate'} is already here from afar, and only one player can be` : '';
}
// You're standing there: you count as there in person from now on, so the from-afar place is free for someone else.
function visitedInPerson(p, o) {
  for (const f of p.flights || []) if (f.away && f.target?.id === o.id) delete f.away;
  if (S.outposts[o.id]?.remote !== p.id) return;
  delete S.outposts[o.id].remote; // once is enough
  S.store.txOutpost(o.id, (cur) => (cur?.remote === p.id ? { ...cur, remote: null } : undefined)).catch(() => {});
  toast(`You're at ${o.name} in person now, so its from-afar place is free for a teammate.`);
}
// Birds there only to help hold off an attack don't earn from the mine; they fly home once it's over.
function helpingAt(p, oid) { return (p.helping || []).filter((h) => h.tid === oid).reduce((a, h) => a + h.count, 0); }
const earnsAt = (p, o) => !!o.owner && (o.birds?.[p.id] || 0) - helpingAt(p, o.id) > 0;
// n birds from a nest have joined the ones you already had earning there (had).
function notePostFrom(p, oid, nestId, n, had = 0, o = outpostView(oid)) {
  if (!o || !(n > 0)) return;
  const next = {}, add = (at, k) => { for (const x of postShares(p, at)) next[x.nest.id] = Math.round(((next[x.nest.id] || 0) + x.share * k) * 1000) / 1000; };
  if (had > 0) add(o, had);
  if (p.nests.some((x) => x.id === nestId)) next[nestId] = (next[nestId] || 0) + n;
  else add(S.structs[nestId] || { ...o, id: nestId }, n); // a rookery's birds are still whoever's sent them there
  if (campOf(p)?.id === nestId && p.campLeft?.[oid]) { p.campLeft = { ...p.campLeft }; delete p.campLeft[oid]; }
  p.postFrom = { ...(p.postFrom || {}), [oid]: next };
}
// Nests whose birds can get there: within reach, or along a chain of waystations and great trees.
const canFlyFrom = (p, n, toPos) => routeVia(p, routeList(), n, toPos, now()) != null;
function launchNest(p, toPos, want) {
  const byDist = [...p.nests].sort((a, b) => distance(a, toPos) - distance(b, toPos));
  const ok = (n) => n.birds > 0 && canFlyFrom(p, n, toPos);
  return (want && byDist.find((n) => n.id === want && ok(n))) || byDist.find(ok) || byDist.find((n) => n.birds > 0) || byDist[0];
}
// Flight time: slower over another team's bigger patches of ground.
function flightMinutes(p, from, toPos) {
  const t = now(); return ((planFlight(p, from, toPos, t).arrive - t) * speed()) / 60e3;
}
// Plan a flight: rest stops at waystations (and trees or nests) on the way, and when it reaches each.
function planFlight(p, from, toPos, depart = now(), all = routeList()) {
  const short = routeVia(p, all, from, toPos, now()) || [], direct = timeRoute(p, from, short, toPos, depart);
  if (!short.length) return direct;
  // The quickest route can be a longer one, through more waystations.
  const d = distance(from, toPos), fast = routeFast(p, all, from, toPos, travelMinutes(d) / (d || 1), now());
  const quick = fast?.length ? timeRoute(p, from, fast, toPos, depart) : direct;
  return quick.arrive < direct.arrive ? quick : direct;
}
function timeRoute(p, from, stops, toPos, depart) {
  const pts = [from, ...stops, toPos];
  const legs = pts.slice(1).map((b, i) => distance(pts[i], b)), total = legs.reduce((a, d) => a + d, 0) || 1;
  const slow = pts.slice(1).reduce((a, b, i) => a + legs[i] * ground().slow(pts[i], b, p.team), 0) / total;
  const flyMs = (travelMinutes(total) * (1 + slow) * 60e3) / speed() / upStat(from.buildings ? from : toPos, 'flight'), // a trained nest's birds, going out or coming back
    rest = (WAY.restMins * 60e3) / speed();
  return timeLegs(stops, legs, total, flyMs, rest, depart);
}
// Time each leg. Every waystation rested at so far speeds up the legs after it, and shortens the rests after it
// by the same amount (corridors are fast): 60 s, then 40 s, 30 s, 24 s, 22 s and so on.
function timeLegs(stops, legs, total, flyMs, rest, depart) {
  let t = depart, ways = 0;
  const out = stops.map((x, i) => { t += (flyMs * (legs[i] / total)) / (1 + wayBoost(ways)); const arr = t; t += rest / (1 + wayBoost(ways)); if (x.kind === 'waystation') ways++; return { lat: x.lat, lng: x.lng, kind: x.kind, id: x.id, arr, dep: t }; });
  t += (flyMs * (legs[legs.length - 1] / total)) / (1 + wayBoost(ways));
  return { stops: out, arrive: t, boost: wayBoost(ways) };
}
// Where a flight is now, allowing for its rest stops. up is 0 when resting on the ground.
function flightAt(f, t) {
  const pts = [{ lat: f.from.lat, lng: f.from.lng, dep: f.depart }, ...(f.stops || []), { lat: f.toPos.lat, lng: f.toPos.lng, arr: f.arrive }];
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1], b = pts[i];
    if (t < b.arr) { const k = Math.min(1, Math.max(0, (t - a.dep) / Math.max(1, b.arr - a.dep))); return { lat: a.lat + (b.lat - a.lat) * k, lng: a.lng + (b.lng - a.lng) * k, k }; }
    if (b.dep != null && t < b.dep) return { lat: b.lat, lng: b.lng, k: 0, resting: true };
  }
  return { lat: f.toPos.lat, lng: f.toPos.lng, k: 1 };
}
// Can birds fly from one of your nests to another? Only along a connected chain of your nests, great trees and
// waystations (any length). The other nest counts as linked ground, so the chain only has to reach its edge.
const nestLinked = (p, a, b) => routeVia(p, routeList(), a, b, now()) != null;
// Waystations birds rest at are kept alive by it.
function useWaystations(stops) {
  for (const x of stops) if (x.kind === 'waystation') {
    // Keep hearing about waystations you use, for as long as they last without being used again: otherwise your phone
    // would forget teammates' ones once you go home, and lose the route. (No need once there's the team's list of stops. Squares are dropped 3 days after their time.)
    const p = me(), c = cellOf(x.lat, x.lng), had = p.watch?.[c]; if (!S.netOn) { p.watch = { ...(p.watch || {}), [c]: now() + (WAY.fadeDays - 3) * 86400e3 }; if (!had) syncWatch(p); }
    const st = S.structs[x.id]; if (!st || now() - wayLastUsed(st) < HOUR / speed()) continue;
    S.store.txStruct(x.id, (cur) => (cur ? { ...cur, used: now(), users: { ...(cur.users || {}), [me().id]: now() } } : undefined)).catch(() => {});
  }
}
function sendFlight(purpose, target, toPos, count, fromNest, opts = {}) {
  const p = me();
  const from = fromNest || launchNest(p, toPos);
  count = Math.min(count, from.birds);
  if (count < 1) return;
  if (!canFlyFrom(p, from, toPos)) { toast('No route from that nest. Birds need a chain of waystations to fly that far.'); return; }
  const plan = planFlight(p, from, toPos), led = opts.royal ? canLead(p, now(), from.id).find((b) => b.id === opts.royal) : null, might = 1 + (led ? worth(led, 'might') : 0), tough = led ? worth(led, 'tough') : 0;
  if (led) quicken(plan, worth(led, 'speed'));
  // A signal fire strike: wait at the nest, then set off so as to land at the agreed moment.
  if (opts.arriveAt) {
    const shift = opts.arriveAt - plan.arrive;
    if (shift < 0) { toast("They can't get there in time from that nest."); return; }
    plan.arrive += shift; plan.depart = now() + shift;
    plan.stops = plan.stops.map((x) => ({ ...x, arr: x.arr + shift, dep: x.dep + shift }));
  }
  const tRec = target?.type === 'outpost' ? S.outposts[target.id] : target?.type === 'struct' ? S.structs[target.id] : null;
  const peace = (purpose === 'attack' && tRec?.team && tRec.team !== p.team) || purpose === 'ambush' ? truceAt(toPos, plan.arrive) : null;
  if (peace) { toast(`${truceSay(peace)}.`); return; }
  // Going to a teammate's place that's under attack, and landing in time: that's answering a call for help.
  let help = null;
  if (purpose === 'station' && tRec?.owner && tRec.owner !== p.id && tRec.team === p.team) {
    const due = threatAt(tRec, target.type);
    if (due && plan.arrive < due) help = { at: due, miles: (planDistance(from, plan.stops, toPos) / MILE) };
  }
  // Your first birds at an outpost need you there in person (answering a call for help aside).
  if (purpose === 'station' && target?.type === 'outpost' && !firstStationOK(p, tRec || outpostView(target.id)) && !help) { toast(`${afarJoinWhy(p, tRec || outpostView(target.id))}. Walk within ${RANGE.outpostAttack} m to join.`); return; }
  from.birds -= count; const sent = count;
  const flock = { fromId: from.id, ...(opts.by ? { by: { ...opts.by }, sent: { ...opts.by }, turned: {}, target, toPos: { lat: toPos.lat, lng: toPos.lng }, name: opts.name || target?.name || 'a target' } : {}) };
  const safe = purpose === 'roost'; // every team is on the same side there, so nobody stops birds on their way
  if (!safe) count = intercept(p, [from, ...plan.stops, toPos], count, target, purpose === 'attack' && tRec?.owner ? tRec.team : null);
  turnBack(flock, count);
  if (count >= 1 && AMBUSH_HITS.has(purpose)) {
    const am = ambushStrike(p, [from, ...plan.stops, toPos], count, nestStrength(from) * might, { tough, skip: target?.type === 'struct' ? target.id : null, to: target?.name || tRec?.name, what: purpose === 'haul' ? 'convoy' : 'birds', flock });
    count = am.count; turnBack(flock, count, am.back, am.at);
  }
  if (count < 1) { if (led) royalRest(p, led.id); if (purpose === 'haul') noteConvoy({ res: 'out', name: target?.name || 'an outpost', birds: sent }); settleShared(p, flock, { res: 'stopped' }); savePlayer(true); renderHud(); return; }
  useWaystations(plan.stops);
  const fl = { id: uid(), purpose, target, from: { lat: from.lat, lng: from.lng }, fromId: from.id, str: nestStrength(from), toPos, count, depart: plan.depart || now(), arrive: plan.arrive, stops: plan.stops };
  if (led) { fl.royal = led.id; fl.str *= might; if (tough) fl.tough = tough; }
  if (help) fl.help = help;
  if (flock.by) Object.assign(fl, { by: flock.by, sent: flock.sent, turned: flock.turned, name: flock.name });
  if (opts.lend) fl.lend = 1;
  // Not there in person: if these birds stay, they use the outpost's one from-afar place.
  if (target?.type === 'outpost' && !help && !atOutpost(toPos) && (purpose === 'attack' || (purpose === 'station' && (!joinedAt(p, tRec) || remoteAt(tRec) === p.id)))) fl.away = 1;
  if (opts.fire) { fl.fire = opts.fire; fl.str *= FIRE.bonus; }
  if (purpose === 'haul' && upRank(from, 'loads')) fl.carry = upStat(from, 'loads');
  if (opts.afar) { fl.afar = opts.afar; fl.str *= opts.afar; }
  const ahead = safe ? [] : toCheck([from, ...plan.stops, toPos]); if (ahead.length) fl.check = ahead;
  p.flights = [...(p.flights || []), fl];
  if (!safe) watchCell(toPos); if (fl.check) syncWatch(p);
  if (!fl.fire) announceAttack(p, fl, tRec); // signal fire strikes are only seen once they set off
  savePlayer(true);
  renderFlights(); renderHud();
  return fl;
}
// Let the defenders see an attack coming: it's noted on the thing being attacked, and their team is told.
function announceAttack(p, fl, tRec) {
  const { purpose, target, toPos, count } = fl;
  fl.announced = true;
  if (purpose === 'attack' && (target?.type === 'outpost' || target?.type === 'struct')) {
    const note = (cur) => {
      if (!cur) return undefined;
      const t = now(), inb = Object.fromEntries(Object.entries(cur.inbound || {}).filter(([, x]) => x.npc || x.at > t - 60e3));
      inb[fl.id] = { who: p.name, team: p.team, by: p.id, count, at: fl.arrive, dir: Math.round(heading(fl.from, toPos)), ...(fl.afar || fl.royal ? { str: fl.str } : {}) };
      return { ...cur, inbound: inb };
    };
    (target.type === 'struct' ? S.store.txStruct(target.id, note) : S.store.txOutpost(target.id, note)).catch(() => {});
    // ...and their whole team hears about it, so anyone who can get there in time can help.
    if (tRec?.owner && tRec.team !== p.team && (target.type === 'outpost' || HELPABLE.has(tRec.kind)))
      S.store.postAlert(tRec.team, { kind: target.type, tid: target.id, name: target.type === 'struct' ? structName(tRec) : tRec.name || target.name || '', lat: toPos.lat, lng: toPos.lng, at: fl.arrive, who: p.name, count, owner: tRec.owner });
  }
  savePlayer(true);
  renderFlights(); renderHud();
}
// Squares of the map with your birds or builds in stay loaded wherever you are.
function watchCell(pos) {
  const p = me(); if (!p || !pos) return;
  const c = cellOf(pos.lat, pos.lng);
  if (!p.watch?.[c]) { p.watch = { ...(p.watch || {}), [c]: now() }; syncWatch(p); }
}
// ...and so do the squares your scouts are flying over or have just been to.
let dirCells = []; // squares the outpost directory is looking at
function syncWatch(p) { S.store.watchCells([...planCells(p), ...viewCells(p), ...peek.cells, ...dirCells, ...Object.keys(p.watch || {}), ...(p.trails || []).flatMap((tr) => tr.cells || []), ...(p.flights || []).flatMap((f) => f.check || [])]); }
// A long flight crosses squares of the map this phone hasn't loaded, and there may be enemy towers or ambushes in them. They're
// fetched as the birds set off (f.check: the squares still to come), and whatever is waiting there is met then. Birds can't
// land until it's done.
function pathCells(pts) {
  const out = new Set(), pad = TOWER.range(TOWER.maxLevel) + 30;
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1], b = pts[i], n = Math.max(1, Math.ceil(distance(a, b) / 400));
    for (let k = 0; k <= n; k++) {
      const la = a.lat + ((b.lat - a.lat) * k) / n, ln = a.lng + ((b.lng - a.lng) * k) / n, dy = pad / 110540, dx = pad / (111320 * Math.cos((la * Math.PI) / 180));
      for (const y of [-dy, 0, dy]) for (const x of [-dx, 0, dx]) out.add(cellOf(la + y, ln + x));
    }
  }
  return [...out];
}
const toCheck = (pts) => (S.store.knows ? pathCells(pts).filter((c) => !S.store.knows(c)) : []);
function flightChecks(p) {
  for (const f of [...(p.flights || [])]) {
    if (!f.check || !f.check.every((c) => S.store.knows(c))) continue;
    const only = new Set(f.check), pts = [f.from, ...(f.stops || []), f.toPos], n0 = f.count, name = f.target?.name || 'an outpost'; delete f.check;
    if (f.load) { const x = gauntlet(p, pts, f.count, f.load, only); f.count = x.count; f.load = x.load; }
    else {
      const rec = f.target?.type === 'outpost' ? S.outposts[f.target.id] : f.target?.type === 'struct' ? S.structs[f.target.id] : null;
      f.count = intercept(p, pts, f.count, f.target, f.purpose === 'attack' && rec?.owner ? rec.team : null, null, only);
      turnBack(f, f.count);
      if (f.count >= 1 && AMBUSH_HITS.has(f.purpose)) {
        const am = ambushStrike(p, pts, f.count, f.str || birdStrength(p), { tough: f.tough, skip: f.target?.type === 'struct' ? f.target.id : null, to: name, only, flock: f });
        f.count = am.count; turnBack(f, f.count, am.back, am.at);
      }
      if (f.count < 1 && f.purpose === 'haul') noteConvoy({ res: 'out', name, birds: n0 });
      if (f.count !== n0 && f.purpose === 'attack' && f.announced && rec) { // the defenders were told how many are coming
        const fix = (cur) => { if (!cur?.inbound?.[f.id]) return undefined; const inbound = { ...cur.inbound }; if (f.count < 1) delete inbound[f.id]; else inbound[f.id] = { ...inbound[f.id], count: f.count }; return { ...cur, inbound }; };
        (f.target.type === 'struct' ? S.store.txStruct(f.target.id, fix) : S.store.txOutpost(f.target.id, fix)).catch(() => {});
      }
    }
    if (f.count < 1) { p.flights = p.flights.filter((x) => x.id !== f.id); settleShared(p, f, { res: 'stopped' }); }
    else useWaystations((f.stops || []).filter((x) => only.has(cellOf(x.lat, x.lng))));
    syncWatch(p); savePlayer(true); renderFlights(); renderHud();
  }
}
// Fetch the square a far-off place is in, so there's something to go on. True once it's here.
async function loadSpot(at) {
  const c = cellOf(at.lat, at.lng); if (!S.store.knows || S.store.knows(c)) return true;
  watchCell(at);
  for (let i = 0; i < 40 && !S.store.knows(c); i++) await new Promise((ok) => setTimeout(ok, 100));
  return S.store.knows(c);
}
// Tell another player something that happened to their birds or builds (it waits in their inbox).
function notify(pid, msg) { if (pid && pid !== me()?.id) S.store.mail(pid, { at: now(), ...msg }); }
function readMail(m) {
  const p = me(); if (!p || !m) return; m = tidy(m); // most come from other players' phones
  if (m.birds > 0 && m.lat != null) { for (const [n, k] of birdHomes(p, { id: m.src || m.oid || m.sid, lat: m.lat, lng: m.lng }, m.birds, m.nest)) n.birds += k; }
  if (m.gold > 0) p.res.gold += Math.min(200, m.gold);
  if (m.stat) bump(m.stat);
  if (m.def?.res === 'lost' && m.oid) noteBeen(m.oid, BEEN.taken | BEEN.lost);
  if (m.lent && m.def) stat('birdsLost', Math.min(1e4, Math.max(0, Math.round(Number(m.def.lost) || 0))));
  if (m.def) noteRaid({ at: m.at || now(), ...m.def, ...(m.oid || (m.sid && !m.def.amb) ? { ref: refTo({ type: m.sid ? 'struct' : 'outpost', id: m.oid || m.sid, name: m.def.name, lat: m.lat ?? outpostView(m.oid)?.lat, lng: m.lng ?? outpostView(m.oid)?.lng, res: outpostView(m.oid)?.res }) } : {}) });
  if (m.res) for (const [k, v] of Object.entries(m.res)) { if (typeof v !== 'number' || !Number.isFinite(v) || !(v > 0)) continue; if (k === 'feathers') p.feathers = (p.feathers || 0) + v; else if (RESOURCES.includes(k)) p.res[k] = (p.res[k] || 0) + v; }
  if (m.cancelFire) { // a signal fire was put out: birds still waiting to set off stay home
    const keep = []; for (const f of p.flights || []) { if (f.fire === m.cancelFire && f.depart > now()) { const n = p.nests.find((x) => x.id === f.fromId) || p.nests[0]; n.birds += f.count; } else keep.push(f); }
    p.flights = keep; renderFlights();
  }
  if (m.text) {
    const why = m.def?.why ? ' ' + String(m.def.why).trim().slice(0, 160) : ''; // what the weather or luck did
    const ref = m.oid || m.sid ? refTo({ type: m.sid ? 'struct' : 'outpost', id: m.oid || m.sid, name: m.oid ? m.def?.name || outpostView(m.oid)?.name : undefined, lat: m.lat, lng: m.lng }) : null;
    const fight = m.fight || (m.def?.kill != null ? { they: m.def.kill, you: m.def.lost || 0 } : null);
    p.log = [{ at: m.at || now(), text: m.text + why, ...(ref ? { ref } : {}), ...(fight ? { fight } : {}) }, ...(p.log || [])].slice(0, 40);
    if (m.pop) pop({ warn: m.pop === 'warn', fight: !!m.def, title: m.title || m.text, sub: m.title ? m.text + why : why, r: m.res || m.gold > 0 ? { ...(m.res || {}), ...(m.gold > 0 ? { gold: Math.min(200, m.gold) } : {}) } : null, icon: esc(String(m.icon || '').slice(0, 12)), tap: m.oid ? tapOutpost(m.oid) : m.sid ? (ref?.lat != null && !structOf(m.sid) ? () => { closeProfile?.(); openPlace(ref); } : tapStruct(m.sid)) : null });
    else toast(m.text);
  }
  savePlayer(); renderHud();
}
// Enemy watchtowers whose range the flight passes through send their birds out to stop it.
// only: just the towers in these squares.
function intercept(p, pts, count, target, targetTeam, onCatch, only) {
  const toPos = pts[pts.length - 1];
  const near = (st) => Math.min(...pts.slice(1).map((b, i) => distToPath(st, pts[i], b)));
  for (const st of structList()) {
    if (count < 1) break;
    if (st.kind !== 'tower' || st.team === p.team || st.id === target?.id || (only && !only.has(cellOf(st.lat, st.lng)))) continue;
    // A tower whose own team's target is in its range joins that fight instead of catching birds on the way.
    if (st.team === targetTeam && distance(st, toPos) <= TOWER.range(st.level || 1)) continue;
    const have = birdsAt(st);
    if (!have || near(st) > TOWER.range(st.level || 1) || truceAt(st, now(), true)) continue; // in a truce, towers let everyone past
    const caught = Math.min(count, Math.ceil(have * TOWER.catchShare));
    const hurt = Math.min(have, Math.ceil(caught * TOWER.lossShare));
    count -= caught;
    S.store.txStruct(st.id, (cur) => {
      if (!cur) return undefined;
      let left = hurt; const birds = { ...cur.birds };
      for (const pid of Object.keys(birds)) { const k = Math.min(left, birds[pid]); birds[pid] -= k; left -= k; if (!birds[pid]) delete birds[pid]; }
      return { ...cur, birds };
    });
    const more = onCatch?.(st, caught) || {};
    notify(st.owner, { pop: 'good', icon: '🗼', title: more.title || 'Your watchtower caught some birds', sid: st.id, ...(more.res ? { res: more.res } : {}), text: `Your watchtower stopped ${caught} of ${p.name}'s birds${hurt ? `, losing ${hurt}` : ''}.${more.text || ''}` });
    log(`${TEAMS[st.team].name} watchtower birds stopped ${caught} of your birds on the way.${count ? ` ${count} fly on.` : ''}`);
  }
  return count;
}
// Birds fly home to the nest they came from. If that isn't known, fromPos can have the id of the place they were at:
// the camp's birds there go back to the camp, and the rest to your nearest nest.
function returnHome(count, fromPos, nestId, load) {
  if (nestId === FREED) return; // freed from a cage: they were never yours, and fly off
  if (count <= 0) return;
  const p = me(), known = p.nests.find((n) => n.id === nestId);
  if (!known) {
    for (const [n, k] of birdHomes(p, { ...fromPos, id: nestId || fromPos.id }, count)) {
      if (n.camp && !canFlyFrom(p, n, fromPos)) { n.birds += k; log(`${k} of your birds had been left behind by your camp. ${k === 1 ? 'It has' : 'They have'} found ${k === 1 ? 'its' : 'their'} way back to it.`); } // driven off
      else returnHome(k, fromPos, n.id, load);
    }
    return;
  }
  const home = known; fromPos = { lat: fromPos.lat, lng: fromPos.lng, ...(fromPos.gap ? { gap: fromPos.gap } : {}) };
  // Same stops as the way out, in reverse.
  const out = planFlight(p, home, fromPos), back = out.stops.slice().reverse();
  const plan = back.length ? (() => {
    const pts = [fromPos, ...back, home], legs = pts.slice(1).map((b, i) => distance(pts[i], b)), total = legs.reduce((a, d) => a + d, 0) || 1;
    return timeLegs(back, legs, total, (travelMinutes(total) * 60e3) / speed() / upStat(home, 'flight'), (WAY.restMins * 60e3) / speed(), now());
  })() : { stops: [], arrive: now() + (travelMinutes(distance(fromPos, home)) * 60e3) / speed() / upStat(home, 'flight') };
  if (load?.lead) quicken(plan, load.lead.speed);
  if (home.camp && !back.length && !canFlyFrom(p, home, fromPos)) plan.arrive = Math.min(plan.arrive, now() + (CAMP.whistleMins * 60e3) / speed()); // called by the homing whistle
  if (load) {
    ({ count, load } = gauntlet(p, [fromPos, ...plan.stops, home], count, load));
  }
  if (count < 1) return;
  useWaystations(plan.stops);
  const led = load ? null : royalsOf(p).find((b) => b.landed?.nest === home.id && now() - b.landed.at < 60e3 && distance(b.landed, fromPos) < 5); // it flies back with whoever is left
  if (led) delete led.landed;
  const ahead = load ? toCheck([fromPos, ...plan.stops, home]) : []; // only convoys meet anything on the way home
  p.flights = [...(p.flights || []), { ...(ahead.length ? { check: ahead } : {}), id: uid(), purpose: 'return', target: { type: 'nest', id: home.id }, from: fromPos, toPos: { lat: home.lat, lng: home.lng }, count, depart: now(), arrive: plan.arrive, stops: plan.stops, ...(load ? { load } : {}), ...(led ? { led: led.id } : {}) }];
  if (ahead.length) syncWatch(p);
}
// A loaded convoy flies past whatever is on its way: how many birds, and how much of the load, get through.
function gauntlet(p, pts, count, load, only) {
  const had = loadR(load), n0 = count, before = load.lost || {}, caught = load.caught || 0;
  count = convoyGauntlet(p, pts, count, load, only);
  const kept = loadR(load), lost = { ...before }; for (const [k, v] of Object.entries(had)) if (v > (kept[k] || 0)) lost[k] = (lost[k] || 0) + v - (kept[k] || 0);
  if (count < 1) { for (const [k, v] of Object.entries(before)) had[k] = (had[k] || 0) + v; noteConvoy({ res: 'lost', name: load.name, lost: had, birds: n0 + caught }); }
  else if (Object.keys(lost).length || n0 > count) load = { ...load, lost, caught: caught + n0 - count };
  return { count, load };
}

// ---- Ambushes ----
// A hidden flock circling high above a spot: it dives on enemy flights (not pigeons) within 150 m, fighting 50% harder.
// Stored as a structure { kind: 'ambush', birds, str, until, nestId, seen: { team: until } }.
const AMBUSH_HITS = new Set(['attack', 'station', 'ambush']); // not empty convoys heading out: ambushes wait to catch them loaded on the way home
function ambushVisible(st) {
  const p = me(); if (!p) return false;
  if (st.team === p.team) return true;
  if ((st.seen?.[p.team] || 0) > now()) return true;
  const s = seenOf(st.id); if (s && now() - s.t < SCOUTS.keepHours * HOUR) return true;
  for (const n of p.nests || []) if (distance(n, st) <= lookoutView(n.buildings?.lookout) * AMBUSH.lookShare) return true;
  for (const x of myPosts(p)) if (postPaid(x, now()) && distance(x, st) <= POST.view(x.level)) return true;
  return false;
}
function ambushesOn(p, pts, only) {
  const t = now();
  return structList().filter((st) => st.kind === 'ambush' && !truceAt(st, t, true) && st.team !== p.team && (st.until || 0) > t && birdsAt(st) > 0 && (!only || only.has(cellOf(st.lat, st.lng))) && Math.min(...pts.slice(1).map((b, i) => distToPath(st, pts[i], b))) <= AMBUSH.range);
}
const cutBirds = (birds, k) => { const out = { ...(birds || {}) }; for (const pid of Object.keys(out)) { const x = Math.min(k, out[pid]); out[pid] -= x; k -= x; if (out[pid] <= 0) delete out[pid]; } return out; };
// A flight meets enemy ambushes on its way. If an ambush wins, the flight is stopped: some birds are lost, the rest
// fly home, and any load is taken. If the flight wins, the ambush is broken and the flight flies on.
function ambushStrike(p, pts, count, str, { cargo = null, skip = null, to = '', what: kind = 'birds', only, flock = null, tough = 0 } = {}) {
  const convoy = kind === 'convoy';
  for (const st of ambushesOn(p, pts, only)) {
    if (st.id === skip) continue; // birds attacking this ambush meet it head on, not by surprise
    if (count < 1) break;
    const n = birdsAt(st), r = fight(n * (st.str || 1) * AMBUSH.surprise, count * str), sp = scoutSpot(st), place = sp !== 'that spot' ? `near ${sp}` : to === 'home' ? 'on the way home' : to && to !== 'that spot' ? `on the way to ${to}` : 'on the way there', tn = TEAMS[st.team]?.name || 'An enemy';
    if (r.attackerWins) {
      const lost = spared(lose(count, r.loserLossShare), tough, st.id), back = count - lost, hurt = Math.min(n - 1, lose(n, r.winnerLossShare));
      const took = cargo ? cargoTake(cargo, cargo.loaded) : {}, gold = Math.max(1, Math.round(count * AMBUSH.gold));
      S.store.txStruct(st.id, (c) => (c ? { ...c, birds: cutBirds(c.birds, hurt), seen: { ...(c.seen || {}), [p.team]: now() + (AMBUSH.revealHours * HOUR) / speed() }, caught: (c.caught || 0) + 1 } : undefined)).catch(() => {});
      notify(st.owner, { pop: 'good', icon: '🌩', title: 'Your ambush struck!', sid: st.id, def: { amb: true, out: true, res: 'won', name: `Ambush ${place}`, who: p.name, count, lost: hurt, kill: lost }, gold, stat: 'ambushes', ...(Object.keys(took).length ? { res: took } : {}),
        text: `Your ambush ${place} stopped ${count} of ${p.name}'s ${convoy ? 'convoy' : 'birds'}${lost ? `; ${lost} were lost` : ''}${hurt ? `. You lost ${hurt}` : ''}.${Object.keys(took).length ? ` You took ${costText(took)}.` : ''} It's still waiting, but the ${TEAMS[p.team].name} team can see it for an hour.` });
      const what = convoy ? 'Your convoy' : 'Your birds';
      log(`${what} ${convoy ? 'was' : 'were'} ambushed by the ${tn} team ${place}! ${lost} lost${Object.keys(took).length ? `, and they took ${costText(took)}` : ''}. ${back} flying home.`, true, null, { they: hurt, you: lost });
      pop({ warn: true, icon: '🌩', title: `${what} ${convoy ? 'was' : 'were'} ambushed ${place}`, sub: `A ${tn} ambush stopped ${convoy ? 'it' : 'them'}: ${lost} lost${Object.keys(took).length ? `, and they took ${costText(took)}` : ''}. Your team can see the ambush for an hour.`, tap: tapStruct(st.id) });
      const own = flock?.by ? ownLoss(flock, 0, back) : { lost, back }; // teammates' birds in it are for their own records
      stat('birdsLost', own.lost); noteRaid({ amb: true, res: 'lost', name: `Ambushed ${place}`, who: `the ${tn} team`, count: n, lost: own.lost, kill: hurt, back: own.back });
      return { count: 0, back, at: { lat: st.lat, lng: st.lng } };
    }
    const hurt = lose(n, r.loserLossShare), lost = spared(Math.min(count, lose(count, r.winnerLossShare)), tough, st.id), took = cargo ? cargoLoss(cargo, lost) : {};
    count -= lost;
    S.store.txStruct(st.id, () => null).catch(() => {});
    notify(st.owner, { birds: n - hurt, nest: st.nestId || null, lat: st.lat, lng: st.lng, pop: 'warn', icon: '🌩', title: 'Your ambush was beaten', def: { amb: true, out: true, res: 'fail', name: `Ambush ${place}`, who: p.name, count: count + lost, lost: hurt, kill: lost, back: n - hurt }, ...(Object.keys(took).length ? { res: took } : {}),
      text: `${p.name}'s ${convoy ? 'convoy' : 'birds'} fought through your ambush ${place}. ${hurt} of yours were lost and ${n - hurt} flew home${lost ? `; they lost ${lost}` : ''}.${Object.keys(took).length ? ` You still took ${costText(took)}.` : ''}` });
    log(`${convoy ? 'Your convoy' : 'Your birds'} fought through a ${tn} ambush ${place}${lost ? `, losing ${lost}` : ''}${Object.keys(took).length ? ` and ${costText(took)}` : ''}.`, true, null, { they: hurt, you: lost });
    pop({ icon: '🌩', title: `Fought through an ambush ${place}`, sub: `A ${tn} ambush dived on ${convoy ? 'your convoy' : 'your birds'}, and lost.${lost ? ` ${lost} of yours were lost.` : ''}` });
    const own = flock?.by ? ownLoss(flock, count, 0).lost : lost;
    stat('birdsLost', own); noteRaid({ amb: true, res: 'held', name: `Ambushed ${place}`, who: `the ${tn} team`, count: n, lost: own, kill: hurt });
  }
  return { count, back: 0 };
}
// Ambushes from a nest: one at a time, two with a level 5 Lookout Tower.
function ambushSlots(p, n) {
  const max = AMBUSH.max(n.buildings?.lookout || 1);
  const out = Object.values(S.structs || {}).filter((st) => st?.kind === 'ambush' && st.owner === p.id && st.nestId === n.id && (st.until || 0) > now()).length
    + (p.flights || []).filter((f) => f.purpose === 'ambush' && f.fromId === n.id).length;
  return { max, out, free: max - out };
}
const myAmbushes = (p) => Object.values(S.structs || {}).filter((st) => st?.kind === 'ambush' && st.owner === p.id);
const ambushCost = (birds, hours) => ({ grain: birds * hours * AMBUSH.grain });
const ambushRefund = (st) => Math.floor(Math.max(0, (((st.until || 0) - now()) * speed()) / HOUR) * birdsAt(st) * AMBUSH.grain);
function ambushPanel(p, n) {
  const lk = lockedAt('ambush');
  if (lk) return `<h4 class="nv-sub">🌩 Ambushes</h4><p class="note">🔒 Ambushes: ${lockWhy('ambush')}.</p>`;
  const sl = ambushSlots(p, n), mine = myAmbushes(p).filter((st) => st.nestId === n.id && (st.until || 0) > now()), going = (p.flights || []).filter((f) => f.purpose === 'ambush' && f.fromId === n.id);
  return `<h4 class="nv-sub">🌩 Ambushes · ${sl.out} of ${sl.max}</h4>
    <p class="note">Send a hidden flock to circle high above a spot. It dives on enemy convoys, attacks and other flights within ${AMBUSH.range} m, fighting ${Math.round((AMBUSH.surprise - 1) * 100)}% harder, and takes anything they carry. ${AMBUSH.grain} grain per bird per hour.${sl.max < 2 ? ' Two at once from Lookout level 5.' : ''}</p>
    ${going.map((f) => `<div class="scout-row"><span>${f.count} on the way to ${esc(f.target?.name || 'the spot')} · ${timeLeft(f.arrive - now())}</span></div>`).join('')}
    ${mine.map((st) => `<div class="scout-row"><span>${birdsAt(st)} near ${esc(scoutSpot(st))} · ${timeLeft(st.until - now())} left${st.caught ? ` · struck ${st.caught}×` : ''}${Object.entries(st.seen || {}).some(([tm, v]) => tm !== st.team && v > now()) ? ' · ⚠ spotted' : ''}</span><span class="scout-acts"><button class="mini" data-act="amb-look-${esc(st.id)}">Look</button><button class="mini" data-act="amb-home-${esc(st.id)}">Call home</button></span></div>`).join('')}
    <div class="nv-acts"><button class="go alt" data-act="amb-pick" ${sl.free > 0 && n.birds > 0 ? '' : 'disabled'}>Set an ambush<small>${sl.free > 0 ? (n.birds > 0 ? 'Pick a spot on the map' : 'No birds at home') : 'All out'}</small></button></div>`;
}
function startAmbushPick(nestId) {
  const p = me(), n = p?.nests.find((x) => x.id === nestId); if (!n) return;
  lookFrom(n, nestReach(n) * 3, '🌩 Set an ambush', 'this nest');
  S.look.pick = n.id; S.look.mode = 'ambush';
  $('#lookSub').textContent = 'Tap the spot to ambush: somewhere enemy birds fly past, like the way to their mines. Drag to look around.';
  map.setView([n.lat, n.lng], 14);
  map.setRange(n.lat, n.lng, nestReach(n), TEAMS[p.team].color);
}
// Ambushes only go near places you've explored (on foot, or with a scout): routes can take your birds a long way past them.
const beenNear = (at) => !explored || explored.has(at);
function ambushSheet() {
  const p = me(), s = S.sheet, at = { lat: s.lat, lng: s.lng }, name = scoutSpot(at), n = p.nests.find((x) => x.id === s.nest) || p.nests[0];
  const head = `<div class="head" style="--c:${TEAMS[p.team].color}"><h2>🌩 Ambush ${esc(name)}</h2><p>From ${esc(nestName(n, p.nests.indexOf(n)))}</p></div>`;
  const about = doesHtml({ brief: 'Hide birds here to pounce on enemy birds that fly past.', does: `Your birds fly there and circle high in the clouds. Any enemy convoy, attack or flight that passes within ${AMBUSH.range} m gets a surprise attack, ${Math.round((AMBUSH.surprise - 1) * 100)}% stronger. Beat it and you stop it, take anything it carries, and earn gold. Empty convoys heading out are let past, so you can catch them loaded on the way home. They stay until time's up or they lose a fight. Other teams can't see them unless their scouts or lookouts spot them. Pigeons are left alone.` });
  const lk = lockedAt('ambush');
  if (lk) return `${head}<p class="note">🔒 Ambushes: ${lockWhy('ambush')}.</p>`;
  const sl = ambushSlots(p, n), team = structList().find((st) => st.kind === 'ambush' && st.team === p.team && distance(st, at) < AMBUSH.teamGap);
  const why = sl.free < 1 ? `This nest's ambushes are all out (${sl.max} at a time)` : !n.birds ? 'No birds at home' : !canFlyFrom(p, n, at) ? 'No route from this nest' : !beenNear(at) ? "You haven't explored here yet" : team ? `Your team already has an ambush ${metres(distance(team, at))} away` : truceAt(at, now() + flightMinutes(p, n, at) * 60e3) ? 'Truce here while the Pigeon King is about' : '';
  if (why) return `${head}${about}<button class="go" disabled>${why}</button>${why.startsWith("You haven't") ? '<p class="note">Walk near this spot, or fly a scout over it, then you can set an ambush here.</p>' : ''}`;
  if (s.acount == null) s.acount = Math.min(10, n.birds);
  s.acount = Math.max(1, Math.min(n.birds, s.acount)); s.ahrs = s.ahrs || 3;
  const cost = ambushCost(s.acount, s.ahrs), flight = flightMinutes(p, n, at);
  return `${head}${about}
    <div class="picker"><button data-act="aless" aria-label="Fewer birds">−</button><b>${s.acount}</b><button data-act="amore" aria-label="More birds">+</button><small>birds of ${n.birds} at home</small></div>
    <div class="fchips">${AMBUSH.hours.map((h) => `<button class="fchip ${s.ahrs === h ? 'on' : ''}" data-act="ahrs-${h}">${h} hour${h === 1 ? '' : 's'}</button>`).join('')}</div>
    <p class="note">Costs ${costText(cost)} (${AMBUSH.grain} grain per bird per hour). Call them home early and you get back the grain for the time left.</p>
    <button class="go danger" data-act="amb-send" ${afford(p.res, cost) ? '' : 'disabled'}>🌩 Send ${s.acount} bird${s.acount === 1 ? '' : 's'} · ${mins(flight)}<small>${costText(cost)}</small></button>`;
}
function sendAmbush() {
  const p = me(), s = S.sheet, at = { lat: s.lat, lng: s.lng }, n = p.nests.find((x) => x.id === s.nest) || p.nests[0];
  if (lockedAt('ambush') || ambushSlots(p, n).free < 1 || !beenNear(at)) return;
  const cost = ambushCost(s.acount, s.ahrs);
  if (!afford(p.res, cost)) return toast(`That needs ${costText(cost)}.`);
  spend(p.res, cost);
  const fl = sendFlight('ambush', { type: 'spot', name: scoutSpot(at) }, at, s.acount, n);
  if (!fl) { gain(p, 'grain', cost.grain); return; }
  tried('ambush');
  fl.amb = { hours: s.ahrs, grain: cost.grain };
  savePlayer(true);
  quick(`Ambush flock on its way to ${scoutSpot(at)}`, '🌩');
  return fl;
}
async function landAmbush(f) {
  const p = me(), at = { lat: f.toPos.lat, lng: f.toPos.lng }, t = now(), place = scoutSpot(at), hours = f.amb?.hours || 1;
  let count = f.count, spottedBy = null;
  const peace = truceAt(at, f.arrive); // the truce began after they set off
  if (peace) { if (f.amb?.grain) gain(p, 'grain', f.amb.grain); returnHome(count, at, f.fromId); return log(`${truceSay(peace)}, so your ambush flock is flying home from ${place}.`); }
  // A rival ambush within 500 m: the two flocks find each other and fight.
  const rival = structList().filter((st) => st.kind === 'ambush' && st.team !== p.team && (st.until || 0) > t && birdsAt(st) > 0 && distance(st, at) <= AMBUSH.rivalGap).sort((a, b) => distance(a, at) - distance(b, at))[0];
  if (rival) {
    const n = birdsAt(rival), r = fight(count * (f.str || 1), n * (rival.str || 1)), tn = TEAMS[rival.team]?.name || 'enemy', reveal = now() + (AMBUSH.revealHours * HOUR) / speed();
    if (r.attackerWins) {
      const hurt = lose(n, r.loserLossShare), lost = Math.min(count, lose(count, r.winnerLossShare)); count -= lost;
      S.store.txStruct(rival.id, () => null).catch(() => {});
      notify(rival.owner, { birds: n - hurt, nest: rival.nestId || null, lat: rival.lat, lng: rival.lng, pop: 'warn', icon: '🌩', title: 'Your ambush was found', def: { res: 'lost', name: 'Your ambush', who: p.name, count: count + lost, lost: hurt, kill: lost, back: n - hurt }, text: `A ${TEAMS[p.team].name} ambush flock arrived nearby and drove yours off. ${hurt} lost, ${n - hurt} flying home. You can see where theirs is for an hour.` });
      pop({ icon: '🌩', title: 'Your flock drove off a rival ambush', sub: `A ${tn} ambush was waiting near ${scoutSpot(rival)}. Yours won and is now in place, but they know where it is for an hour.` });
      log(`Your ambush flock found a ${tn} ambush near ${scoutSpot(rival)} and drove it off.`, false, null, { they: hurt, you: lost });
      noteRaid({ amb: true, out: true, res: 'won', name: `Ambush near ${scoutSpot(rival)}`, who: `the ${tn} team`, count: n, lost, kill: hurt });
      spottedBy = rival.team;
    } else {
      const lost = lose(count, r.loserLossShare), hurt = Math.min(n - 1, lose(n, r.winnerLossShare));
      S.store.txStruct(rival.id, (c) => (c ? { ...c, birds: cutBirds(c.birds, hurt), seen: { ...(c.seen || {}), [p.team]: reveal } } : undefined)).catch(() => {});
      notify(rival.owner, { pop: 'good', icon: '🌩', title: 'Your ambush fought off a rival', sid: rival.id, def: { res: 'held', name: 'Your ambush', who: p.name, count, lost: hurt, kill: lost }, text: `A ${TEAMS[p.team].name} ambush flock arrived near yours and lost. Your ambush is still waiting, but they can see it for an hour.` });
      pop({ warn: true, icon: '🌩', title: 'Your ambush flock was beaten', sub: `A ${tn} ambush was already waiting near ${scoutSpot(rival)}. ${lost} lost, the rest are flying home. You can see theirs for an hour.`, tap: tapStruct(rival.id) });
      log(`Your ambush flock ran into a ${tn} ambush near ${scoutSpot(rival)} and lost.`, true, null, { they: hurt, you: lost });
      stat('birdsLost', lost); noteRaid({ amb: true, out: true, res: 'fail', name: `Ambush near ${scoutSpot(rival)}`, who: `the ${tn} team`, count: n, lost, kill: hurt, back: count - lost });
      returnHome(count - lost, at, f.fromId);
      return;
    }
  }
  if (count < 1) return;
  const id = 'amb' + uid(), until = t + (hours * HOUR) / speed();
  await S.store.txStruct(id, () => ({ id, kind: 'ambush', team: p.team, owner: p.id, ownerName: p.name, lat: at.lat, lng: at.lng, birds: { [p.id]: count }, str: f.str || birdStrength(p), built: t, until, hours, nestId: f.fromId, ...(spottedBy ? { seen: { [spottedBy]: now() + (AMBUSH.revealHours * HOUR) / speed() } } : {}) }));
  watchCell(at);
  log(`Your ambush is in place near ${place}: ${count} birds circling high above for ${hours} hour${hours === 1 ? '' : 's'}.`);
  quick(`Ambush in place near ${place}`, '🌩');
  renderMarkers();
}
// Your ambushes: when time's up (or every bird is gone) they fly home.
function ambushTick(p, t) {
  S.ambDone ||= {};
  for (const st of myAmbushes(p)) {
    if (S.ambDone[st.id] || ((st.until || 0) > t && birdsAt(st) > 0)) continue;
    S.ambDone[st.id] = true;
    endAmbush(p, st, false);
  }
}
function endAmbush(p, st, early) {
  const n = birdsAt(st), refund = early ? ambushRefund(st) : 0;
  S.store.txStruct(st.id, () => null).catch(() => {});
  if (refund) p.res.grain = (p.res.grain || 0) + refund; // you paid for this time, so it comes back even when the store is full
  if (n > 0) returnHome(n, st, st.nestId);
  const msg = early ? `You called your ambush near ${scoutSpot(st)} home${refund ? ` (+${refund} grain back)` : ''}.` : `Your ambush near ${scoutSpot(st)} is over${st.caught ? ` after striking ${st.caught} time${st.caught === 1 ? '' : 's'}` : ''}. ${n} bird${n === 1 ? ' is' : 's are'} flying home.`;
  log(msg); quick(early ? 'Ambush called home' : 'Ambush over', '🌩');
  savePlayer(true); renderFlights(); renderMarkers();
}

// ---- Mine stashes and convoys ----
// Each player's stash at a mine: { team, base, hrs, at, rate }. It grows from base at rate (an hour) since at, up to
// 7 days' worth. hrs counts how long it's been building, for the rare finds.
const stashRate = (p, o) => mineRate(p, o) * cutPay(p, o) * badgeBoost(p, o) * placeBoost(p, o) * rich() * STASH.share;
function stashAt(e, t = now()) {
  if (!e) return { amt: 0, hrs: 0, cap: 0 };
  const dt = (Math.max(0, t - e.at) * speed()) / HOUR, cap = Math.max(e.base || 0, e.rate * STASH.fullHours);
  return { amt: Math.min(cap, (e.base || 0) + e.rate * dt), hrs: Math.min(STASH.fullHours, (e.hrs || 0) + (e.rate > 0 ? dt : 0)), cap };
}
const stashFinds = (hrs) => Object.fromEntries(Object.entries(STASH.finds).map(([k, every]) => [k, Math.floor(hrs / every)]));
const findsText = (f) => Object.entries(f).filter(([, v]) => v > 0).map(([k, v]) => `${v} ${k === 'feathers' ? (v === 1 ? 'feather' : 'feathers') : k === 'diamonds' ? (v === 1 ? 'diamond' : 'diamonds') : k}`).join(', ');
// A load or a win as one list: what the mine makes, plus the finds. A diamond mine can have diamonds as both, so they're added up.
const loadR = (L) => {
  const out = { [L.res]: L.amt || 0 };
  for (const [k, v] of Object.entries(L.finds || {})) out[k] = (out[k] || 0) + v;
  return Object.fromEntries(Object.entries(out).filter(([, v]) => v > 0));
};
const myStash = (p, o) => { const e = o?.stash?.[p.id]; return e && o.owner && o.team === p.team && e.team === o.team ? e : null; };
// What taking an outpost wins: up to 2 days' worth of each stash there (and its finds).
function lootOf(o) {
  const out = { amt: 0, finds: { gold: 0, feathers: 0, diamonds: 0 }, by: {}, share: 1 };
  if (!o?.owner || !o.stash) return out;
  let whole = 0;
  for (const [pid, e] of Object.entries(o.stash)) {
    if (!e || e.team !== o.team) continue;
    const s = stashAt(e), k = s.hrs > STASH.lootHours ? STASH.lootHours / s.hrs : 1, f = stashFinds(Math.min(s.hrs, STASH.lootHours));
    out.amt += s.amt * k; out.by[pid] = s.amt * k; whole += s.amt;
    for (const x of Object.keys(out.finds)) out.finds[x] += f[x];
  }
  out.amt = Math.floor(out.amt); out.share = whole > 0 ? out.amt / whole : 1;
  return out;
}
// Keep your stash records up to date: written when you start or stop earning somewhere, or your pay changes.
function stashTick(p, t) {
  S.stashChk ||= {};
  for (const o of Object.values(S.outposts)) {
    if (!o.owner || o.team !== p.team) continue;
    const e = o.stash?.[p.id], mine = e && e.team === o.team ? e : null, earn = earnsAt(p, o);
    if (!earn && !(mine && mine.rate > 0)) continue;
    if ((S.stashChk[o.id] || 0) > t - 15000) continue;
    S.stashChk[o.id] = t;
    const rate = earn ? stashRate(p, o) : 0;
    if (mine) {
      const s = stashAt(mine, t);
      if (s.cap > 0 && s.amt >= s.cap - 0.5) {
        if (!p.stashFull?.[o.id] && !lockedAt('convoy', p)) { p.stashFull = { ...(p.stashFull || {}), [o.id]: t }; pop({ stash: 1, title: `Your stash at ${o.name} is full`, sub: 'Send a convoy to bring it home. It stops growing until you do.', icon: '📦', tap: () => { closeProfile?.(); openSheet('birds', { tab: 'convoys' }); } }); }
      } else if (p.stashFull?.[o.id]) delete p.stashFull[o.id];
      if (Math.abs(mine.rate - rate) <= rate * 0.05 && (rate > 0) === (mine.rate > 0)) continue;
    }
    S.store.txOutpost(o.id, (c) => {
      if (!c || !c.owner || c.team !== p.team) return undefined;
      const old = c.stash?.[p.id], t0 = now(), s = old && old.team === c.team ? stashAt(old, t0) : { amt: 0, hrs: 0 };
      return { ...c, stash: { ...(c.stash || {}), [p.id]: { team: p.team, base: s.amt, hrs: s.hrs, at: t0, rate } } };
    }).catch(() => {});
  }
}
// Planning a convoy from a nest: how much will be there when the birds land, and how many birds that needs.
function haulPlan(p, o, n) {
  const plan = planFlight(p, n, o), s = stashAt(myStash(p, o), plan.arrive), amt = Math.floor(s.amt);
  return { plan, amt, finds: stashFinds(s.hrs), need: Math.max(1, Math.ceil(amt / upStat(n, 'loads'))), mins: ((plan.arrive - now()) * speed()) / 60e3 };
}
// Enemy watchtowers (with birds) whose range a path passes through.
// A red note when a known enemy ambush sits on the route from this nest (hidden ones stay a surprise).
function ambushWarn(p, from, to, skip = null) {
  if (!from || !to) return '';
  const pl = planFlight(p, from, to), am = ambushesOn(p, [from, ...pl.stops, to]).filter((st) => st.id !== skip && ambushVisible(st));
  if (!am.length) return '';
  const n = am.reduce((t, st) => t + birdsAt(st), 0);
  return `<p class="note alarm-note">🌩 A ${TEAMS[am[0].team]?.name || 'rival'} ambush${am.length > 1 ? ` (and ${am.length - 1} more)` : ''} has been spotted on the way, with ${n} bird${n === 1 ? '' : 's'} that fight 50% harder by surprise. If it beats your birds, they're stopped before they get there.</p>`;
}
function towersOnPath(p, pts) {
  return structList().filter((st) => st.kind === 'tower' && st.team !== p.team && birdsAt(st) && Math.min(...pts.slice(1).map((b, i) => distToPath(st, pts[i], b))) <= TOWER.range(st.level || 1));
}
function stashBlock(p, o, fly) {
  const e = myStash(p, o); if (!e || lockedAt('convoy')) return '';
  const s = stashAt(e), amt = Math.floor(s.amt), f = stashFinds(s.hrs), full = s.cap > 0 && s.amt >= s.cap - 0.5;
  const res = (RES_NAME[o.res] || 'grain').toLowerCase();
  const grow = full ? 'Full: it stops growing until you collect it.' : e.rate > 0 ? `Full in ${timeLeft((((s.cap - s.amt) / e.rate) * HOUR) / speed())}.` : 'Not growing: you have no birds here.';
  let h = `<details class="fold stash"${full ? ' open' : ''}><summary><b>📦 Your stash</b><small>${amt} ${res}${full ? ' · full' : ''}</small></summary><p class="stash-amt">${resIcon(o.res, 22)}<b>${amt}</b>${findsText(f) ? `<small>+ ${findsText(f)}</small>` : ''}</p>
    <p class="note">${grow} Extra ${res} builds up here at a third of the mine's pay, for up to ${STASH.fullHours / 24} days. If another team takes this outpost, they take up to ${STASH.lootHours / 24} days' worth.</p>`;
  const busy = convoyTo(p, o.id);
  if (busy) return h + `<p class="note">📦 ${busy.purpose === 'haul' ? 'A convoy is on its way here' : 'A convoy is flying home from here'}: ${timeLeft(busy.arrive - now())} to go.</p></details>`;
  if (amt < 1 && !findsText(f)) return h + '</details>';
  const n = fly.from;
  if (!n || !canFlyFrom(p, n, o)) return h + '<p class="note">None of your nests can reach it right now.</p></details>';
  if (!n.birds) return h + `<p class="note">No birds at home at ${esc(nestName(n, p.nests.indexOf(n)))} to send.</p></details>`;
  const hp = haulPlan(p, o, n), sh = S.sheet;
  if (sh.haul == null || sh.haulFor !== n.id) { sh.haul = Math.min(hp.need, n.birds); sh.haulFor = n.id; }
  sh.haul = Math.max(1, Math.min(n.birds, sh.haul));
  const c = sh.haul, carry = Math.min(hp.amt, c * upStat(n, 'loads'));
  const towers = towersOnPath(p, [n, ...hp.plan.stops, o]), ambs = ambushesOn(p, [n, ...hp.plan.stops, o]).filter(ambushVisible);
  const say = c > hp.need ? `${hp.need} carry it all, and ${c - hp.need} extra fly along to protect the load.` : c === hp.need ? 'Just enough to bring it all home.' : `They'll bring back ${carry} of about ${hp.amt}. The rest stays in the stash.`;
  return h + `<h3>Send a convoy</h3><p class="note">By the time they land (${mins(hp.mins)}), it will hold about <b>${hp.amt}</b> ${res}. That needs <b>${hp.need} bird${hp.need === 1 ? '' : 's'}</b> (each carries ${upStat(n, 'loads')}).</p>
    ${fly.html}<div class="picker"><button data-act="hless" aria-label="Fewer birds">−</button><b>${c}</b><button data-act="hmore" aria-label="More birds">+</button><small>of ${n.birds} at home${c !== Math.min(hp.need, n.birds) ? `<br><button class="link" data-act="hrec">use ${Math.min(hp.need, n.birds)}</button>` : ''}</small></div>
    <p class="note">${say}${hp.need > n.birds ? ` You only have ${n.birds} at home there.` : ''}</p>
    ${towers.length ? `<p class="note alarm-note">⚠ The route passes ${towers.length === 1 ? `a ${TEAMS[towers[0].team].name} watchtower` : `${towers.length} enemy watchtowers`}: it may catch some birds there and back. Spare birds are caught first, and anything a caught bird carried goes to them.</p>` : ''}
    ${ambs.length ? `<p class="note alarm-note">🌩 A ${TEAMS[ambs[0].team].name} ambush has been spotted on the route. If it beats your convoy, it takes the whole load. More escorts make that less likely.</p>` : ''}
    <button class="go" data-act="haul-go">📦 Send ${c} bird${c === 1 ? '' : 's'} · ${mins(hp.mins)}</button></details>`;
}
function sendHaul(o) {
  const p = me(), n = flyFrom(p, o).from, c = S.sheet.haul;
  if (!myStash(p, o) || !n || !c) return;
  const fl = sendConvoy(p, o, c, n);
  if (fl) quick(`Convoy of ${fl.count} on its way to ${o.name}`, '📦');
  S.sheet.haul = null; refreshSheet();
}
async function landHaul(f) {
  const p = me(), id = f.target.id, name = f.target.name || S.outposts[id]?.name || 'the outpost';
  let got = null;
  await S.store.txOutpost(id, (cur) => {
    got = null;
    const e = cur?.stash?.[p.id];
    if (!cur || !cur.owner || cur.team !== p.team || !e || e.team !== cur.team) return undefined;
    const t = now(), s = stashAt(e, t), take = Math.min(Math.floor(s.amt), f.count * (f.carry || STASH.carry));
    const hrs2 = s.amt > 0 ? (s.hrs * (s.amt - take)) / s.amt : 0, fa = stashFinds(s.hrs), fb = stashFinds(hrs2);
    got = { take, finds: Object.fromEntries(Object.keys(fa).map((k) => [k, fa[k] - fb[k]])), left: Math.floor(s.amt - take) };
    return { ...cur, stash: { ...cur.stash, [p.id]: { ...e, base: s.amt - take, hrs: hrs2, at: t } } };
  });
  if (!got || (got.take < 1 && !findsText(got.finds))) { royalLanded(p, f); returnHome(f.count, f.toPos, f.fromId); noteConvoy({ res: 'empty', name }); logAt({ ...f.target, name, ...f.toPos }, `There was nothing to collect at ${name}, so your convoy is flying home empty.`); return; }
  if (p.stashFull?.[id]) delete p.stashFull[id];
  const res = f.target.res || S.outposts[id]?.res || 'grain', led = royalsOf(p).find((b) => b.id === f.royal);
  returnHome(f.count, f.toPos, f.fromId, { oid: id, name, res, amt: got.take, finds: got.finds, ...(f.carry ? { carry: f.carry } : {}), ...(led ? { lead: { id: led.id, might: worth(led, 'might'), tough: worth(led, 'tough'), speed: worth(led, 'speed') } } : {}) });
  logAt({ ...f.target, name, ...f.toPos }, `Your convoy loaded ${costText(loadR({ res, amt: got.take, finds: got.finds }))} at ${name}${got.left > 0 ? ` (${got.left} left in the stash)` : ''} and is flying home.`);
  quick(`Convoy loaded at ${name}`, '📦');
}
// Enemy watchtowers along the way home: spare (empty) birds are caught first, then loaded ones, whose share of the
// load goes to the tower's owner.
function convoyGauntlet(p, pts, count, load, only) {
  const loaded = Math.min(count, Math.max(1, Math.ceil(load.amt / (load.carry || STASH.carry)))), cargo = { load, loaded, spare: count - loaded };
  const left = intercept(p, pts, count, null, null, (st, caught) => {
    const got = cargoLoss(cargo, caught);
    if (!Object.keys(got).length) return { text: ' They were spare escort birds, so the load got through.' };
    log(`${TEAMS[st.team].name} watchtower caught loaded birds from your convoy, and took ${costText(got)}.`);
    return { title: 'Your watchtower caught a convoy', res: got, text: ` They were carrying ${costText(got)}, which is now yours.` };
  }, only);
  if (left < 1) return left;
  const am = ambushStrike(p, pts, left, birdStrength(p) * (1 + (load.lead?.might || 0)), { tough: load.lead?.tough, cargo, what: 'convoy', to: 'home', only });
  return am.count + (am.back || 0); // a stopped convoy loses its load, and the survivors still fly home
}
// Part of a convoy's load: k loaded birds' share. cargoLoss: birds caught, spare (empty) ones first.
function cargoTake(cargo, k) {
  const L = cargo.load, out = {};
  if (k <= 0 || cargo.loaded <= 0) return out;
  const share = Math.min(1, k / cargo.loaded);
  out[L.res] = Math.round(L.amt * share); L.amt -= out[L.res];
  for (const [x, v] of Object.entries(L.finds || {})) { const n = Math.floor(v * share); out[x] = (out[x] || 0) + n; L.finds[x] -= n; }
  cargo.loaded -= Math.min(k, cargo.loaded);
  return Object.fromEntries(Object.entries(out).filter(([, v]) => v > 0));
}
function cargoLoss(cargo, caught) { const s = Math.min(cargo.spare, caught); cargo.spare -= s; return cargoTake(cargo, Math.min(cargo.loaded, caught - s)); }
function convoyHome(p, f, n) {
  const r = loadR(f.load);
  stat('hauled', f.load.amt || 0);
  noteConvoy({ res: Object.keys(r).length ? 'home' : 'lost', name: f.load.name, got: r, lost: f.load.lost, birds: f.load.caught });
  if (!Object.keys(r).length) { log(`Your convoy got home to ${nestName(n, p.nests.indexOf(n))} empty-handed.`); return; }
  giveReward(r, `Convoy home from ${f.load.name}`, `${f.count} bird${f.count === 1 ? '' : 's'} brought the haul home.`, '📦');
  log(`Your convoy got home from ${f.load.name} with ${costText(r)}.`);
}

// Remember how each convoy went, for the list on the Flying tab.
function noteConvoy(x) { const p = me(); if (p) p.hauls = [JSON.parse(JSON.stringify({ at: now(), ...x })), ...(p.hauls || [])].slice(0, 20); }
const convoyTo = (p, oid) => (p.flights || []).find((x) => (x.purpose === 'haul' && x.target?.id === oid) || x.load?.oid === oid);
// The convoy to send to a stash: just enough birds, from the quickest nest that has them (or the nest with the most).
// left: birds still free at each nest, when several convoys are being planned together.
function convoyPlan(p, o, left = {}) {
  const free = (n) => left[n.id] ?? n.birds;
  const opts = p.nests.filter((n) => free(n) > 0 && canFlyFrom(p, n, o)).map((n) => ({ nest: n, ...haulPlan(p, o, n) })).sort((x, y) => x.mins - y.mins);
  if (!opts.length) return { why: p.nests.some((n) => canFlyFrom(p, n, o)) ? 'No birds at home to send' : 'None of your nests can reach it right now' };
  const best = opts.find((x) => free(x.nest) >= x.need) || opts.reduce((x, y) => (free(y.nest) > free(x.nest) ? y : x));
  const path = [best.nest, ...best.plan.stops, o];
  return { ...best, n: Math.min(best.need, free(best.nest)), towers: towersOnPath(p, path), ambs: ambushesOn(p, path).filter(ambushVisible) };
}
// Every stash of yours, the ones that need you soonest first: full, then about to be attacked, then the fullest.
function myStashes(p) {
  const out = [];
  for (const o of Object.values(S.outposts)) {
    const e = myStash(p, o); if (!e) continue;
    const s = stashAt(e), amt = Math.floor(s.amt), finds = stashFinds(s.hrs), full = s.cap > 0 && s.amt >= s.cap - 0.5;
    if (amt < 1 && !(e.rate > 0) && !findsText(finds)) continue;
    const raid = ratedAttacks(p, attacksOn(o, 'outpost', p))[0] || null;
    out.push({ o, amt, finds, full, raid, part: s.cap > 0 ? s.amt / s.cap : 0, left: e.rate > 0 && !full ? (((s.cap - s.amt) / e.rate) * HOUR) / speed() : null, busy: convoyTo(p, o.id) });
  }
  const rank = (x) => (x.busy ? 3 : x.full ? 0 : x.raid ? 1 : 2);
  return out.sort((x, y) => rank(x) - rank(y) || y.part - x.part || (x.o.id < y.o.id ? -1 : 1));
}
// The convoys to send for the ticked stashes, sharing out the birds at home. Until you tick or untick one, it's every
// safe stash with at least a full bird's load.
function convoyBatch(p, list) {
  const left = Object.fromEntries(p.nests.map((n) => [n.id, n.birds])), tick = S.sheet?.tick || {}, on = {}, plans = [];
  for (const x of list) {
    if (x.busy || (x.amt < 1 && !findsText(x.finds)) || tick[x.o.id] === false) continue;
    const pl = convoyPlan(p, x.o, left);
    if (tick[x.o.id] !== true && (pl.why || pl.n < pl.need || pl.towers.length || pl.ambs.length || (x.raid && x.raid.odds.level !== 'hold') || (x.amt < upStat(pl.nest, 'loads') && !x.full))) continue;
    on[x.o.id] = true;
    if (pl.why) { plans.push({ x, why: pl.why }); continue; }
    left[pl.nest.id] -= pl.n; plans.push({ x, pl });
  }
  return { on, plans };
}
function sendConvoy(p, o, n, nest) { tried('convoy'); const b = nest && canLead(p, now(), nest.id).find((x) => x.convoy); return sendFlight('haul', { type: 'outpost', id: o.id, name: o.name, res: o.res }, { lat: o.lat, lng: o.lng }, n, nest, b ? { royal: b.id } : {}); }
const fullStashes = (p) => Object.keys(p.stashFull || {}).filter((id) => myStash(p, S.outposts[id]) && !convoyTo(p, id)).length;
function convoysTab(p) {
  const list = myStashes(p), t = now(), batch = convoyBatch(p, list), tot = {};
  for (const x of list) { tot[x.o.res] = (tot[x.o.res] || 0) + x.amt; for (const [k, v] of Object.entries(x.finds)) if (v) tot[k] = (tot[k] || 0) + v; }
  const most = S.sheet?.allStash ? list.length : 6; // the ones that need you soonest come first
  const cards = list.slice(0, most).map((x) => {
    const { o } = x, act = `data-id="${esc(o.id)}"`, some = x.amt >= 1 || findsText(x.finds), pl = !x.busy && some ? convoyPlan(p, o) : null;
    const grow = x.full ? 'Full, so it has stopped growing' : x.left != null ? `Full in ${timeLeft(x.left)}` : 'Not growing: none of your birds are working here';
    const risks = [];
    if (x.raid) risks.push(`⚠ ${raiderHtml(x.raid.a)} attack in ${timeLeft(x.raid.a.at - t)} ${oddsChip(x.raid.odds)}`);
    if (pl?.towers?.length) risks.push(`🗼 The route passes ${pl.towers.length === 1 ? 'an enemy watchtower' : `${pl.towers.length} enemy watchtowers`}, which may catch some birds`);
    if (pl?.ambs?.length) risks.push(`🌩 An enemy ambush is on the route, and could take the whole load`);
    const say = x.busy ? `${x.busy.purpose === 'haul' ? 'A convoy is on its way there' : 'A convoy is flying home from there'}: ${timeLeft(x.busy.arrive - t)} to go.`
      : !some ? 'Nothing to collect yet.' : pl.why ? `${pl.why}.`
      : `From ${esc(nestName(pl.nest, p.nests.indexOf(pl.nest)))}, ${mins(pl.mins)} each way.${pl.n < pl.need ? ` You only have enough birds to bring ${pl.n * upStat(pl.nest, 'loads')} of about ${pl.amt}.` : ''}`;
    const on = !!batch.on[o.id];
    return `<li class="raid ${x.raid && x.raid.odds.level === 'fall' ? 'fall' : x.full || risks.length ? 'even' : ''}"><div class="raid-top"><span><button class="link" data-act="goto-${esc(o.id)}">${esc(o.name)}</button><small>${grow}${findsText(x.finds) ? ` · also ${findsText(x.finds)}` : ''}</small></span><b class="raid-t cv-amt">${resIcon(o.res, 22)}${x.amt}</b></div>
      <div class="cv-bar" role="img" aria-label="${Math.round(x.part * 100)}% full"><i style="width:${Math.round(x.part * 100)}%"></i></div>${risks.map((w) => `<p class="note alarm-note">${w}</p>`).join('')}${pl && !pl.why && pl.n >= pl.need ? '' : `<p class="note">${say}</p>`}
      ${pl ? `<div class="raid-acts">${pl.why ? '' : `<button class="mini" data-act="cv-send" ${act}>Send ${pl.n} · ${mins(pl.mins)}</button>`}${pl.why ? '' : `<button class="mini plain cv-tick${on ? ' on' : ''}" data-act="cv-tick" ${act} data-on="${on ? 1 : ''}" aria-pressed="${on}">${on ? '☑' : '☐'} Send together</button>`}</div>` : ''}</li>`;
  }).join('');
  const go = batch.plans.filter((x) => x.pl), short = batch.plans.filter((x) => !x.pl || x.pl.n < x.pl.need).length, birds = go.reduce((a, x) => a + x.pl.n, 0), risky = go.filter((x) => x.pl.towers.length || x.pl.ambs.length).length;
  const all = go.length > 1 || (go.length && short) ? `<div class="cv-all"><button class="go" data-act="cv-all">📦 Send ${go.length} convoy${go.length === 1 ? '' : 's'} · ${birds} birds</button><p class="note">${short ? `Not enough birds at home for ${short === 1 ? 'one' : short} of the ones you ticked. ` : ''}${risky ? `${risky} on a risky route. ` : ''}Tick or untick stashes below. Risky routes are left out unless you tick them.</p></div>` : '';
  const recent = (p.hauls || []).map((h) => {
    const got = Object.keys(h.got || {}).length ? costText(h.got) : '', lost = Object.keys(h.lost || {}).length ? costText(h.lost) : '';
    const word = h.res === 'home' ? (lost ? 'home, but some was taken' : 'home safely') : h.res === 'empty' ? 'nothing to collect' : h.res === 'out' ? 'caught on the way out' : 'load lost';
    return `<li class="${h.res === 'home' && !lost ? 'ok' : h.res === 'home' || h.res === 'empty' ? 'low' : 'bad'}"><span class="ot"><b>${esc(h.name)}: ${word}</b>${got ? `<small>Brought home ${got}</small>` : ''}${lost ? `<small>Lost ${lost}</small>` : ''}<small>${h.birds ? `${h.birds} bird${h.birds === 1 ? '' : 's'} caught · ` : ''}${ago(h.at)}</small></span></li>`;
  }).join('');
  const total = Object.entries(tot).filter(([, v]) => v > 0);
  return `<h3>Waiting in your stashes</h3>${list.length ? '<button class="ghost" data-act="map-convoys">🗺️ See them on the map</button>' : ''}${total.length ? `<p class="cv-tot">${costText(Object.fromEntries(total))}</p>` : ''}<p class="note">${list.length ? `${homeBirds(p)} birds at home. Each one carries up to ${(() => { const c = realNests(p).map((n) => upStat(n, 'loads')), lo = Math.min(...c), hi = Math.max(...c); return lo === hi ? lo : `${lo} to ${hi}, depending on its nest`; })()}.` : 'No stashes yet. Your mines put a little extra aside, and convoys bring it home.'}</p>${all}
  ${cards ? `<ul class="raids">${cards}</ul>` : ''}${list.length > most ? `<button class="ghost" data-act="cv-more">Show the other ${list.length - most}</button>` : ''}
  <h3>Recent convoys</h3>${recent ? `<ul class="olist">${recent}</ul>` : '<p class="note">None yet. How each convoy went will show here.</p>'}`;
}

// ---- The "see everything" test switch ----
// Nothing is hidden on the maps while it's on: enemy birds, ambushes, rookeries and lookout posts all show, and there's no fog.
// The town map also loads whatever part of the world it's showing (peek), only while it's open. Nothing seen this way
// is remembered, so with the switch off your fog is just as it was.
const PEEK_CELLS = 80;
let peek = { cells: new Set(), box: null, busy: false, slow: false, left: 0 }, peekTimer = null, peekWait = null;
const peekPlaces = new Map(), peekReal = new Map(), peekDone = new Set();
const seeHidden = (st) => dbg('seeAll') && !(st.until && st.until <= now());
// Loaded only for the town map: too far away to be worth a 3D model.
const peekOnly = (x) => peek.cells.size > 0 && !!S.pos && x.lat != null && distance(x, S.pos) > 6000 && x.owner !== S.meId && !(x.birds?.[S.meId] > 0) && peek.cells.has(cellOf(x.lat, x.lng));
function peekMove() {
  if (!me()) return;
  const on = dbg('seeAll') && inTown() && overview.map, cells = new Set(); clearTimeout(peekTimer);
  if (on) {
    const b = overview.map.getBounds(), c = overview.map.getCenter(), all = [], y0 = Math.floor(b.getSouth() / 0.02), y1 = Math.floor(b.getNorth() / 0.02), x0 = Math.floor(b.getWest() / 0.03), x1 = Math.floor(b.getEast() / 0.03);
    // Zoomed out too far for all of it: the squares nearest the middle.
    const cy = Math.floor(c.lat / 0.02), cx = Math.floor(c.lng / 0.03), R = Math.ceil(PEEK_CELLS / 2);
    for (let y = Math.max(y0, cy - R); y <= Math.min(y1, cy + R); y++) for (let x = Math.max(x0, cx - R); x <= Math.min(x1, cx + R); x++) all.push([Math.hypot(y - cy, x - cx), cellOf((y + 0.5) * 0.02, (x + 0.5) * 0.03)]);
    for (const [, k] of all.sort((a, b2) => a[0] - b2[0]).slice(0, PEEK_CELLS)) cells.add(k);
    // What's on screen, up to about 8 miles by 16 round the middle.
    peek.box = { south: Math.max(b.getSouth(), c.lat - 0.12), north: Math.min(b.getNorth(), c.lat + 0.12), west: Math.max(b.getWest(), c.lng - 0.1), east: Math.min(b.getEast(), c.lng + 0.1) };
    if (overview.map.getZoom() >= 9.5) { peekFill(); peekTimer = setTimeout(peekLook, 900); }
  }
  if ([...cells].join() !== [...peek.cells].join()) { peek.cells = cells; syncWatch(me()); }
  if (on) peekDraw();
}
const peekDraw = () => { if (!dbg('seeAll')) return; clearTimeout(peekWait); peekWait = setTimeout(() => { if (inTown() && me()) overview.refresh(townData()); }, 250); };
// Places nobody holds aren't in the shared world's records. Wild spots can be worked out straight away. Real landmarks have to be
// looked up, which can be slow, so that's done a square (about 3 miles) at a time, from the middle of the screen outwards.
const PEEK_TILE = { lat: 0.045, lng: 0.07 };
function peekTiles() {
  const b = peek.box, out = []; if (!b) return out;
  for (let y = Math.floor(b.south / PEEK_TILE.lat); y <= Math.floor(b.north / PEEK_TILE.lat); y++) for (let x = Math.floor(b.west / PEEK_TILE.lng); x <= Math.floor(b.east / PEEK_TILE.lng); x++) out.push({ key: y + '_' + x, south: y * PEEK_TILE.lat, north: (y + 1) * PEEK_TILE.lat, west: x * PEEK_TILE.lng, east: (x + 1) * PEEK_TILE.lng });
  const mid = { lat: (b.south + b.north) / 2, lng: (b.west + b.east) / 2 }, far = (q) => distance(mid, { lat: (q.south + q.north) / 2, lng: (q.west + q.east) / 2 });
  return out.filter((q) => !peekDone.has(q.key)).sort((q, w) => far(q) - far(w));
}
function peekFill() {
  peekPlaces.clear(); for (const q of peekReal.values()) peekPlaces.set(q.id, q);
  if (peek.box) for (const q of wildIn(peek.box, peekReal.values())) peekPlaces.set(q.id, q);
}
async function peekLook() {
  if (peek.busy) return; // it carries on with wherever you've moved to
  peek.busy = true;
  try {
    for (;;) {
      const todo = inTown() && dbg('seeAll') ? peekTiles() : []; peek.left = todo.length; peekDraw(); if (!todo.length) break;
      for (const q of await realIn(todo[0])) peekReal.set(q.id, q);
      peekDone.add(todo[0].key); peek.slow = false; peekFill();
    }
  } catch { peek.slow = true; clearTimeout(peekTimer); peekTimer = setTimeout(peekLook, 15000); } // busy: try again in a bit
  peek.busy = false; peekDraw();
}

// ---- Fog of war and scouts ----
// Another team's outposts and builds only show which team holds them, unless you can see them: you're within 200 m,
// it's in view of one of your Lookout Towers or working lookout posts, it's in range of one of your team's watchtowers or
// close to an outpost where you have birds, or a scout (yours or a teammate's) is over it.
// What a scout saw stays known for 2 hours (cleared early if it changes hands). Pigeons and your own team are never hidden.
const FOG_KINDS = new Set(['tower', 'tree', 'banner', 'fire', 'scout']);
function seenNow(pos) {
  const p = me(); if (!p) return true;
  if (S.pos && distance(S.pos, pos) <= SCOUTS.near) return true;
  return viewSpots(p).some((v) => distance(v, pos) <= v.r);
}
// Everywhere you have eyes besides where you're standing: { id, lat, lng, r, own }. own: yours, so its squares of the map
// stay loaded wherever you are. (A teammate's tower only counts while its square is loaded anyway.) Worked out once a second at most.
let viewMemo = null;
function viewSpots(p) {
  if (viewMemo && viewMemo.p === p && viewMemo.o === S.outposts && viewMemo.s === S.structs && Date.now() - viewMemo.at < 1000) return viewMemo.list;
  const list = (p.nests || []).map((n) => ({ id: n.id, lat: n.lat, lng: n.lng, r: lookoutView(n.buildings?.lookout), own: true }));
  for (const st of myPosts(p)) if (postPaid(st, now())) list.push({ id: st.id, lat: st.lat, lng: st.lng, r: POST.view(st.level), own: true });
  for (const st of structList()) if (st.kind === 'tower' && st.team === p.team && birdsAt(st) > 0) list.push({ id: st.id, lat: st.lat, lng: st.lng, r: TOWER.range(st.level || 1), own: st.owner === p.id });
  for (const st of structList()) if (st.kind === 'tree' && st.team === p.team && TREE.lookout(st.stage || 1)) list.push({ id: st.id, lat: st.lat, lng: st.lng, r: TREE.lookout(st.stage || 1), own: (p.trees || []).includes(st.id) });
  for (const o of Object.values(S.outposts)) if (o?.lat != null && o.team === p.team && o.birds?.[p.id] > 0) list.push({ id: o.id, lat: o.lat, lng: o.lng, r: SCOUTS.near, own: true });
  viewMemo = { p, o: S.outposts, s: S.structs, at: Date.now(), list };
  return list;
}
// The squares of the map your own views reach into.
function viewCells(p) {
  const out = new Set();
  for (const v of viewSpots(p)) if (v.own) {
    const dy = v.r / 110540, dx = v.r / (111320 * Math.cos((v.lat * Math.PI) / 180)), ny = Math.ceil((2 * dy) / 0.02), nx = Math.ceil((2 * dx) / 0.03);
    for (let i = 0; i <= ny; i++) for (let j = 0; j <= nx; j++) out.add(cellOf(v.lat - dy + (2 * dy * i) / ny, v.lng - dx + (2 * dx * j) / nx));
  }
  return [...out];
}
// The town map's fog is made of squares, so even a small view opens the one it's in.
const fogR = (v) => Math.max(v.r, 435 * Math.cos((v.lat * Math.PI) / 180));
function seenOf(id) {
  const a = me()?.seen?.[id], b = S.teamSeen?.[id];
  return !a ? b : !b ? a : a.t >= b.t ? a : b;
}
function intel(rec, type) {
  const p = me();
  if (!p || !rec?.owner || rec.team === p.team || rec.owner === p.id) return { live: true };
  if (type === 'struct' && !FOG_KINDS.has(rec.kind)) return { live: true };
  if (dbg('seeAll') || seenNow(rec)) return { live: true };
  const s = seenOf(rec.id);
  if (s && s.owner === rec.owner && now() - s.t < SCOUTS.keepHours * HOUR) return now() - s.t < 15e3 ? { live: true, scout: true } : { snap: s.snap || {}, t: s.t };
  return { fog: true };
}
const fogBox = () => `<div class="fog-box"><b>Not scouted yet</b><small>You'll see who's here and how many birds when you're within ${SCOUTS.near} m, when it's in view of your Lookout Tower or a lookout post, in range of your team's watchtower, within ${SCOUTS.near} m of an outpost where you have birds, or when a scout flies over. Your own bird scouts outposts within ${PET.spy} m: tap your character to send it up.</small></div>`;
// What an outpost gives shows at a glance: its card has a picture of it by the name, and a background to match (style.css).
const resOf = (o) => (RES_NAME[o?.res] ? o.res : 'grain');
const resHead = (o, color, name, sub) => `<div class="head res-head" style="--c:${color}"><span class="res-mark">${resIcon(resOf(o), 34)}<small>${RES_NAME[resOf(o)]}</small></span><div><h2>${name}</h2><p>${sub}</p></div></div>`;
// What a place pays you an hour, or would if your birds held it (from the nest they'd fly from).
const earnHere = (p, o) => mineRate(p, o) * cutPay(p, o) * badgeBoost(p, o) * placeBoost(p, o) * rich();
function rateStat(p, o, from) {
  const mine = earnsAt(p, o), nest = from || nearestNest(p, o).nest;
  const rate = mine ? earnHere(p, o) : nest ? outpostRate(distance(nest, o), o) * badgeBoost(p, o) * placeBoost(p, o) * rich() : 0;
  return `<div class="rate"><b>${resIcon(resOf(o), 18)}${rateText(rate)}</b><small>${mine ? 'an hour' : o.owner && o.team === p.team ? 'an hour if you join' : 'an hour if yours'}</small></div>`;
}
function fogOutpostCard(p, o) {
  const here = S.pos ? distance(S.pos, o) : Infinity;
  return `<div class="op-nav">${backBtn()}</div>${photoBlock(o)}${resHead(o, TEAMS[o.team].color, esc(o.name), `Held by the ${TEAMS[o.team].name} team`)}
  <div class="stats four"><div><b>?</b><small>birds here</small></div><div><b>${metres(here)}</b><small>from you</small></div><div><b>${mins(flyFrom(p, o).flight)}</b><small>flight from nest</small></div>${rateStat(p, o, flyFrom(p, o).from)}</div>${guideRow({ type: 'outpost', id: o.id, name: o.name, lat: o.lat, lng: o.lng })}
  ${tagRow(p, o)}${afarShare(p, o) ? `${badgeBlock(p, o)}<p class="note">Get a look at it first, then you can attack from afar.</p>` : ''}${fogBox()}${scoutButton(p, o, o.name)}${battlesHere(p, o)}`;
}
function fogStructCard(p, st) {
  const d = STRUCTS[st.kind], here = S.pos ? distance(S.pos, st) : Infinity;
  return `<div class="head" style="--c:${TEAMS[st.team]?.color || '#333'}"><h2>${esc(d.name)}</h2><p>${TEAMS[st.team]?.name} team</p></div>
  <div class="stats"><div><b>?</b><small>${st.kind === 'banner' ? 'time left' : 'birds here'}</small></div><div><b>${metres(here)}</b><small>from you</small></div></div>${guideRow({ type: 'struct', id: st.id, name: upFirst(placeName(st, 'struct')), lat: st.lat, lng: st.lng })}
  <p class="note">${d.does}</p>${fogBox()}${st.kind === 'banner' ? structBirds(p, st, here) : ''}${scoutButton(p, st, structName(st))}`;
}
// Scouts a nest has, and how many are home ready to go.
const scoutsOut = (p, n) => (p.flights || []).filter((f) => f.purpose === 'scout' && f.fromId === n.id);
const scoutsFree = (p, n) => (n.scouts || 0) - scoutsOut(p, n).length;
function scoutFrom(p, at, want) {
  const have = p.nests.filter((n) => (n.scouts || 0) > 0);
  if (!have.length) return { why: 'Train a scout at a Lookout Tower first' };
  const free = have.filter((n) => scoutsFree(p, n) > 0);
  if (!free.length) return { why: 'All your scouts are out' };
  const ok = free.filter((n) => canFlyFrom(p, n, at)).sort((a, b) => distance(a, at) - distance(b, at));
  if (!ok.length) return { why: "None of your scouts' nests can reach it" };
  const n = ok.find((x) => x.id === want) || ok[0], plan = scoutPlan(p, n, at);
  return { n, ok, plan, there: ((plan.cFrom - now()) * speed()) / 60e3 };
}
function scoutButton(p, at, name) {
  const lk = lockedAt('scouts');
  if (lk) return `<p class="note">🔒 Scouts: ${lockWhy('scouts')}.</p>`;
  const opt = scoutFrom(p, at);
  if (!opt.n) return `<button class="go" disabled>🔭 ${opt.why}</button>`;
  return `<button class="go alt" data-act="scout-send" data-lat="${at.lat}" data-lng="${at.lng}" data-nest="${opt.n.id}" data-name="${esc(name || '')}" ${afford(p.res, SCOUTS.trip) ? '' : 'disabled'}>🔭 Send a scout from ${esc(nestName(opt.n, p.nests.indexOf(opt.n)))} · there in ${mins(opt.there)}<small>${costText(SCOUTS.trip)}</small></button>`;
}
const scoutSpot = (at) => { const n = spotName(at); return n === 'Park' ? 'that spot' : n; };
// The scout's whole trip: out along the normal route (no rests), 3 laps round the spot, then home the same way.
const scoutMsPerM = (speedX) => (travelMinutes(2000) * 60e3) / 2000 / (speedX || SCOUTS.speedX) / speed();
// far: an explore trip, which can go on well past the last stop.
function scoutPlan(p, n, at, t0 = now(), far = false) {
  const route = ((far ? exploreWay(p, n, at)?.stops : routeVia(p, routeList(), n, at, t0)) || []).map((x) => ({ lat: x.lat, lng: x.lng }));
  const R = SCOUTS.circleR, last = route.length ? route[route.length - 1] : n;
  const kx = 111320 * Math.cos((at.lat * Math.PI) / 180), ky = 110540;
  let a0 = Math.atan2((last.lng - at.lng) * kx, (last.lat - at.lat) * ky);
  if (!isFinite(a0) || distance(last, at) < 1) a0 = 0;
  const N = 24, circle = [];
  for (let i = 0; i <= N * SCOUTS.laps; i++) { const a = a0 + (i / N) * 2 * Math.PI; circle.push({ lat: at.lat + (Math.cos(a) * R) / ky, lng: at.lng + (Math.sin(a) * R) / kx }); }
  const way = [...route, ...circle, ...route.slice().reverse()], mpm = scoutMsPerM(upStat(n, 'speed'));
  let t = t0, prev = n, cFrom = t0, cTo = t0;
  const stops = way.map((x, i) => { t += distance(prev, x) * mpm; prev = x; if (i === route.length) cFrom = t; if (i === route.length + circle.length - 1) cTo = t; return { lat: x.lat, lng: x.lng, arr: t, dep: t }; });
  return { stops, depart: t0, arrive: t + distance(prev, n) * mpm, cFrom, cTo };
}
// Each enemy watchtower (with birds) the scout's path comes within range of has a 1 in 3 chance to catch it.
function scoutCatch(p, f, fromT = f.depart) {
  const pts = [{ lat: f.from.lat, lng: f.from.lng, dep: f.depart }, ...f.stops, { lat: f.toPos.lat, lng: f.toPos.lng, arr: f.arrive }];
  const hits = [];
  for (const st of structList()) {
    if ((st.kind !== 'tower' && st.kind !== 'ambush') || st.team === p.team || !birdsAt(st)) continue;
    const r = st.kind === 'ambush' ? AMBUSH.range : TOWER.range(st.level || 1);
    for (let i = 1; i < pts.length; i++) {
      if ((pts[i].arr ?? 0) < fromT) continue;
      if (distToPath(st, pts[i - 1], pts[i]) <= r) {
        // caught as it comes into range, not when it set off on that stretch
        const a = pts[i - 1], b = pts[i], t0 = a.dep ?? a.arr, n = Math.max(1, Math.ceil(distance(a, b) / 50)); let k = 0;
        while (k < n && distance(st, { lat: a.lat + ((b.lat - a.lat) * k) / n, lng: a.lng + ((b.lng - a.lng) * k) / n }) > r) k++;
        const at = t0 + (((b.arr ?? t0) - t0) * k) / n;
        hits.push({ st, at: Math.max(fromT, at) + 1000 }); break;
      }
    }
  }
  hits.sort((a, b) => a.at - b.at);
  for (const h of hits) if (h.st.kind === 'ambush' || Math.random() < SCOUTS.catch) return { caughtAt: h.at, by: h.st.id, byTeam: h.st.team, byOwner: h.st.owner, byKind: h.st.kind };
  return null;
}
function sendScout(n, at, name, far = false) {
  const p = me();
  if (lockedAt('scouts')) return;
  if (!n || scoutsFree(p, n) < 1) return toast("That nest's scouts are all out.");
  const way = far && exploreWay(p, n, at);
  if (far && !way) return toast(`That's further than this nest's scouts can go: ${dist(exploreRange(n))} from the nest, or from a stop joined to it.`);
  if (!far && !canFlyFrom(p, n, at)) return toast('No route from that nest. Scouts follow the same routes as other birds.');
  const cost = far ? EXPLORE.trip(way.leg) : SCOUTS.trip;
  if (!afford(p.res, cost)) return toast(`This scout trip needs ${costText(cost)}.`);
  spend(p.res, cost);
  tried('scouts');
  const plan = scoutPlan(p, n, at, now(), far);
  const fl = { id: uid(), purpose: 'scout', target: { type: 'spot' }, from: { lat: n.lat, lng: n.lng }, fromId: n.id, toPos: { lat: n.lat, lng: n.lng }, count: 1,
    depart: plan.depart, arrive: plan.arrive, stops: plan.stops, scout: { lat: at.lat, lng: at.lng, name: name || scoutSpot(at), cFrom: plan.cFrom, cTo: plan.cTo, last: plan.depart, speedX: upStat(n, 'speed'), sight: upStat(n, 'sight'), ...(far ? { far: true } : {}) } };
  const trail = trailOf(p, fl); // far off, the map has to load before we know what might catch it: see scoutTick
  if (far || !S.store.cellsReady(trail?.cells)) fl.scout.late = true; else { const c = scoutCatch(p, fl); if (c) Object.assign(fl.scout, c); }
  p.flights = [...(p.flights || []), fl];
  watchCell(at);
  savePlayer(true); renderFlights(); renderHud();
  pop({ title: `Scout on its way to ${fl.scout.name}`, sub: 'Tap to fly with it.', icon: '🔭', tap: () => startRide(fl.id) });
  return fl;
}
// Call a scout home early: it turns round where it is and flies back the way it came.
function recallScout(id) {
  const p = me(), f = (p.flights || []).find((x) => x.id === id && x.purpose === 'scout'); if (!f) return;
  const n = p.nests.find((x) => x.id === f.fromId) || nearestNest(p, f.toPos).nest, t = now(), here = flightAt(f, t);
  { const tr = trailOf(p, f); if (tr) { growTrail(tr, f, t); tr.back = true; } }
  const back = ((f.scout.far ? exploreWay(p, n, here)?.stops : routeVia(p, routeList(), n, here, t)) || []).slice().reverse(), mpm = scoutMsPerM(f.scout.speedX);
  let tt = t, prev = here;
  f.stops = back.map((x) => { tt += distance(prev, x) * mpm; prev = x; return { lat: x.lat, lng: x.lng, arr: tt, dep: tt }; });
  f.arrive = tt + distance(prev, n) * mpm; f.depart = t; f.from = { lat: here.lat, lng: here.lng };
  f.id = uid(); f.scout.cFrom = f.scout.cTo = Math.min(f.scout.cTo, t); f.scout.last = t;
  delete f.scout.caughtAt; const c = scoutCatch(p, f, t); if (c) Object.assign(f.scout, c);
  savePlayer(true); renderFlights(); quick('Your scout is heading home', '🔭');
}
function scoutStatus(f) {
  const t = now(), sc = f.scout;
  return t < sc.cFrom ? `Flying to ${sc.name} · there in ${timeLeft(sc.cFrom - t)}` : t < sc.cTo ? `Circling ${sc.name} · ${timeLeft(sc.cTo - t)} left` : `Coming home · ${timeLeft(f.arrive - t)}`;
}
// Every second: what each scout of yours can see now (100 m either side on the way, 250 m while circling, more with sight upgrades).
function scoutTick(p, t) {
  for (const f of [...(p.flights || [])]) {
    if (f.purpose !== 'scout' || !f.scout || scoutHeld(p, f, t)) continue;
    if ((f.scout.late || f.scout.far) && !f.scout.checked) { f.scout.checked = true; const c = scoutCatch(p, f, Math.max(f.depart, f.scout.last || 0)); if (c) Object.assign(f.scout, c); }
    const sc = f.scout, upto = Math.min(t, sc.caughtAt || Infinity, f.arrive), tr = trailOf(p, f);
    if (tr) growTrail(tr, f, upto);
    if (upto > (sc.last || f.depart)) { scoutLook(p, f, sc.last || f.depart, upto); sc.last = upto; }
    if (sc.caughtAt && t >= sc.caughtAt) {
      p.flights = p.flights.filter((x) => x !== f);
      const n = p.nests.find((x) => x.id === f.fromId); if (n) n.scouts = Math.max(0, (n.scouts || 0) - 1);
      const tn = TEAMS[sc.byTeam]?.name || 'An enemy', what = sc.byKind === 'ambush' ? 'ambush' : 'watchtower';
      log(`A ${tn} ${what} caught your scout near ${sc.name}. What it saw is kept.`, true);
      pop({ warn: true, title: 'Your scout was caught', sub: `A ${tn} ${what} caught it near ${sc.name}. What it saw is kept.`, icon: '🔭' });
      notify(sc.byOwner, { pop: 'good', icon: sc.byKind === 'ambush' ? '🌩' : '🗼', title: `Your ${what} caught a scout`, sid: sc.by, text: `Your ${what} caught a ${TEAMS[p.team].name} scout${sc.far ? '' : ` near ${sc.name}`}.` }); // a far trip's name says where the nest is, so never pass that on
      if (sc.far) reports.set(sc.trail, Date.now());
      shareSeen(p, f, true); savePlayer(true); renderFlights();
    }
  }
  if (Math.floor(t / 60e3) !== Math.floor((t - 1000) / 60e3) && p.seen) // forget what's too old
    for (const [id, x] of Object.entries(p.seen)) if (now() - x.t > SCOUTS.keepHours * HOUR) delete p.seen[id];
  const flying = new Set((p.flights || []).map((f) => f.scout?.trail));
  const keep = (p.trails || []).filter((tr) => flying.has(tr.id) || trailKnown(tr, t));
  if (keep.length !== (p.trails || []).length) { p.trails = keep; syncWatch(p); }
  if (S.look && !S.look.pick) map.setTrails(p.trails || []);
  guideTick(); exploreTick();
  overview.setAir(() => ({ scouts: scoutSpots(p), trails: p.trails || [], flights: townFlights(p) }));
  rideTick(p, t);
}
// The strip of ground a scout has flown over: made when it sets off, and kept as long as what it saw stays known.
function trailOf(p, f) {
  if (!f.scout) return null;
  let tr = (p.trails || []).find((x) => x.id === f.scout.trail);
  if (!tr && !f.scout.trail) {
    f.scout.trail = uid(); tr = newTrail(f.scout.trail, f); if (f.scout.far) { tr.far = true; tr.lead = trailLength(tr.pts.slice(0, -1)); }
    p.trails = [...(p.trails || []), tr].slice(-12); syncWatch(p);
  }
  return tr;
}
const scoutSpots = (p) => (p.flights || []).filter((f) => f.scout).map((f) => { const at = flightAt(f, now()); return { id: f.id, lat: at.lat, lng: at.lng, color: TEAMS[p.team].color }; });
// A scout can only report on squares of the map that have loaded, so give them a moment to arrive (at most 20 seconds).
const openedAt = now();
const scoutHeld = (p, f, t) => t - Math.max(openedAt, f.depart) < 20e3 && !S.store.cellsReady(trailOf(p, f)?.cells);
function scoutLook(p, f, t0, t1) {
  const sc = f.scout, step = Math.max(50, 40 * scoutMsPerM(sc.speedX)), n = Math.min(400, Math.ceil((t1 - t0) / step));
  const items = [
    ...Object.values(S.outposts).filter((o) => o?.owner && o.team !== p.team).map((o) => ({ rec: o, type: 'outpost', at: outpostView(o.id) || o })),
    ...structList().filter((st) => st.owner && st.team !== p.team && (FOG_KINDS.has(st.kind) || st.kind === 'ambush')).map((st) => ({ rec: st, type: 'struct', at: st })),
  ];
  if (!items.length) return;
  const got = new Set();
  for (let i = 1; i <= n; i++) {
    const ts = t0 + ((t1 - t0) * i) / n, pos = flightAt(f, ts), R = ts >= sc.cFrom && ts <= sc.cTo ? SCOUTS.circleR * (sc.sight || 1) : pathR(sc);
    for (const x of items) if (!got.has(x.rec.id) && x.at?.lat != null && distance(pos, x.at) <= R) got.add(x.rec.id) && noteSeen(p, x.rec, x.type);
  }
  if (got.size) { renderMarkers(); if ((S.sheet?.kind === 'outpost' || S.sheet?.kind === 'struct') && got.has(S.sheet.id)) refreshSheet(true); }
  if (now() - (sc.shared || 0) > 120e3) shareSeen(p, f);
}
const STRUCT_SNAP = ['birds', 'level', 'stage', 'refreshed', 'built', 'ownerName'];
function sightOf(rec, type) {
  const snap = type === 'outpost' ? { birds: rec.birds || {}, upgrades: rec.upgrades || {}, loot: Math.round(lootOf(rec).amt) } : Object.fromEntries(STRUCT_SNAP.filter((k) => rec[k] != null).map((k) => [k, rec[k]]));
  return { id: rec.id, t: now(), owner: rec.owner, type, snap };
}
function noteSeen(p, rec, type) {
  const x = sightOf(rec, type);
  p.seen = { ...(p.seen || {}), [rec.id]: x };
  (S.newSeen ||= {})[rec.id] = { x, big: rec.lat != null ? bigOf(rec.lat, rec.lng) : null };
  return true;
}
// Teammates see what your scout saw: sent as a team note every couple of minutes, and when it's home or caught.
function shareSeen(p, f, end) {
  if (f?.scout) f.scout.shared = now();
  const list = Object.values(S.newSeen || {}); S.newSeen = {};
  if (!list.length) return;
  const at = { lat: f?.scout?.lat ?? p.nests[0].lat, lng: f?.scout?.lng ?? p.nests[0].lng }, until = now() + SCOUTS.keepHours * HOUR, by = new Map();
  for (const { x, big } of list) { const c = big || bigOf(at.lat, at.lng); by.set(c, [...(by.get(c) || []), x]); }
  for (const [c, seen] of by) S.store.postNear(p.team, c, '', { kind: 'seen', at: until, who: p.name, seen }).then((ok) => { if (!ok) S.store.postAlert(p.team, { kind: 'seen', ...at, at: until, who: p.name, seen }); });
}
// The Lookout Tower's scouts: train them here, send them out, call them home.
function scoutPanel(p, n) {
  const L = n.buildings?.lookout || 1, max = SCOUTS.max(L), have = n.scouts || 0, free = scoutsFree(p, n), out = scoutsOut(p, n);
  const canTrain = !lockedAt('scouts') && have < max && n.birds > 0 && afford(p.res, SCOUTS.train);
  if (lockedAt('scouts')) return '';
  const more = max < 3 ? ` Room for ${max + 1} at ${n.camp ? 'Spyglass' : 'Lookout'} level ${max === 1 ? 5 : 10}.` : '';
  return `<h4 class="nv-sub">🔭 Scouts · ${have} of ${max}</h4>
    <p class="note">Scouts fly ${upStat(n, 'speed')} times as fast as other birds and show you everything they fly over. They only scout, and each one takes a place ${n.camp ? 'at your camp' : 'in this nest'}.${more}</p>
    ${out.map((f) => `<div class="scout-row"><span>${esc(scoutStatus(f))}</span><span class="scout-acts"><button class="mini" data-act="scout-ride-${f.id}">Fly with it</button><button class="mini" data-act="scout-home-${f.id}">Call home</button></span></div>`).join('')}
    ${(p.trails || []).filter((tr) => !out.some((f) => f.scout.trail === tr.id)).slice().reverse().map((tr) => `<div class="scout-row"><span>${esc(tr.name)} · scouted ${ago(tr.t)}</span><button class="mini" data-act="scout-trail-${tr.id}">Look</button></div>`).join('')}
    ${n.camp ? '' : upTiles(p, n, 'lookout')}
    <div class="nv-acts"><button class="go alt" data-act="scout-pick" data-nest="${n.id}" ${free > 0 ? '' : 'disabled'}>Send a scout<small>${free} ready · ${costText(SCOUTS.trip)}</small></button>
    <button class="go" data-act="scout-train" data-nest="${n.id}" ${canTrain ? '' : 'disabled'}>Train a scout<small>${have >= max ? 'Full' : `1 bird + ${costText(SCOUTS.train)}`}</small></button></div>`;
}
// Pick a spot on the map for a scout: a free camera round the nest, and a tap anywhere opens the scout card.
function startScoutPick(nestId) {
  const p = me(), n = p?.nests.find((x) => x.id === nestId); if (!n) return;
  lookFrom(n, nestReach(n) * 3, '🔭 Send a scout', 'this nest');
  S.look.pick = n.id; S.look.mode = 'scout'; map.setTrails(p.trails || []);
  $('#lookSub').textContent = 'Tap the spot to scout, or an outpost or build. Drag to look around.';
  map.setView([n.lat, n.lng], 14);
  map.setRange(n.lat, n.lng, nestReach(n), TEAMS[p.team].color);
}
function scoutSheet() {
  const p = me(), s = S.sheet, at = { lat: s.lat, lng: s.lng }, name = s.name || scoutSpot(at);
  const opt = scoutFrom(p, at, s.nest);
  const head = `<div class="head" style="--c:${TEAMS[p.team].color}"><h2>🔭 Scout ${esc(name)}</h2><p>${metres(S.pos ? distance(S.pos, at) : Infinity)} from you</p></div>`;
  const eyes = { sight: upStat(opt.n, 'sight') }, about = doesHtml({ brief: `See everything within ${Math.round(spotR(eyes))} m of this spot, straight away.`, does: `Your scout flies there ${upStat(opt.n, 'speed')} times as fast as other birds, circles ${SCOUTS.laps} times to see everything within ${Math.round(spotR(eyes))} m, then flies home. On the way it sees ${Math.round(pathR(eyes))} m either side. You see it all straight away, your team does too, and it stays known for ${SCOUTS.keepHours} hours. Its path also opens up in your Lookout Tower view and on the town map. Enemy watchtowers it passes may catch it.` });
  if (lockedAt('scouts')) return `${head}<p class="note">🔒 Scouts: ${lockWhy('scouts')}.</p>`;
  if (!opt.n) return `${head}${about}<button class="go" disabled>${opt.why}</button>${exploreFrom(p, at).plan ? '<button class="go alt" data-act="fog-here">Send one to explore instead<small>Explore trips go further, without a route</small></button>' : ''}`;
  const pl = opt.plan, chips = opt.ok.length > 1 ? `<div class="fchips">${opt.ok.map((x) => `<button class="fchip ${x === opt.n ? 'on' : ''}" data-act="scout-nest-${x.id}">${esc(nestName(x, p.nests.indexOf(x)))}</button>`).join('')}</div>` : '';
  const m = (ms) => mins((ms * speed()) / 60e3);
  return `${head}${about}${chips}<div class="stats"><div><b>${m(pl.cFrom - pl.depart)}</b><small>to get there</small></div><div><b>${m(pl.cTo - pl.cFrom)}</b><small>circling</small></div><div><b>${m(pl.arrive - pl.depart)}</b><small>whole trip</small></div></div>
    <button class="go alt" data-act="scout-send" data-lat="${at.lat}" data-lng="${at.lng}" data-nest="${opt.n.id}" data-name="${esc(name)}" ${afford(p.res, SCOUTS.trip) ? '' : 'disabled'}>🔭 Send a scout from ${esc(nestName(opt.n, p.nests.indexOf(opt.n)))}<small>${costText(SCOUTS.trip)}</small></button>`;
}

async function landFlight(f) {
  // Look up the weather first, while the flock is still on the books, so closing the game now can't lose it.
  const cond = f.purpose === 'attack' ? await flightCond(me(), f) : null, p = me();
  if (cond && !p.flights.some((x) => x.id === f.id)) return;
  p.flights = p.flights.filter((x) => x.id !== f.id);
  if (f.royal && f.purpose !== 'haul') royalLanded(p, f);
  if (f.purpose === 'scout') { shareSeen(p, f, true); if (f.scout?.far) reports.set(f.scout.trail, Date.now()); else quick('Your scout is home', '🔭'); return; }
  if (f.purpose === 'return' || f.purpose === 'migrate') {
    const n = p.nests.find((x) => x.id === f.target.id) || nearestNest(p, f.toPos).nest;
    const sore = Math.min(f.count, f.hurt || 0); // bruised by a pigeon mob: they need a rest first
    n.birds = (n.birds || 0) + f.count - sore; if (sore) restBirds(p, n.id, sore, null, f.squad ? restHoursAt(kingOf(p, f.squad)) : undefined);
    if (f.load) return convoyHome(p, f, n);
    log(`${f.count} bird${f.count > 1 ? 's' : ''} ${f.purpose === 'migrate' ? 'moved in at' : 'got home to'} ${nestName(n, p.nests.indexOf(n))}.`); return;
  }
  if (f.purpose === 'haul') return landHaul(f);
  if (f.purpose === 'roost') return landRoost(p, f);
  if (f.purpose === 'mob') return landMob(p, f);
  if (f.purpose === 'ambush') return landAmbush(f);
  if (f.purpose === 'raid') { returnHome(f.count, f.toPos, f.fromId); log('Nest raids have ended, so your raiders are flying home.'); return; }
  if (f.purpose === 'attack') { // the truce began after they set off, or this phone hadn't heard about it
    const type = f.target?.type === 'struct' ? 'struct' : 'outpost', rec = type === 'struct' ? S.structs[f.target.id] : S.outposts[f.target.id], peace = rec?.team && rec.team !== p.team && truceAt(f.toPos, f.arrive);
    if (peace) {
      turnBack(f, 0, f.count, f.toPos); settleShared(p, f, { res: 'back' });
      const off = (cur) => { if (!cur?.inbound?.[f.id]) return undefined; const inbound = { ...cur.inbound }; delete inbound[f.id]; return { ...cur, inbound }; };
      (type === 'struct' ? S.store.txStruct(f.target.id, off) : S.store.txOutpost(f.target.id, off)).catch(() => {});
      return log(`${truceSay(peace)}, so your birds are flying home from ${f.target.name || 'there'}.`);
    }
  }
  if (f.target?.type === 'struct') return landStruct(f, cond);
  const id = f.target.id;
  const place = outpostView(id) || { id, name: f.target.name, lat: f.toPos.lat, lng: f.toPos.lng, res: f.target.res };
  let outcome = null, helpers = [], fightR = null, kill = 0;
  await S.store.txOutpost(id, (cur) => {
    const o = landHelp(cur, f.arrive) || { id, name: place.name, lat: place.lat, lng: place.lng, res: place.res, owner: null, team: null, kind: null, birds: {}, pigeons: defaultPigeons(id) };
    o.birds = o.birds || {};
    // Friendly: station the birds.
    if (o.owner && o.team === p.team) {
      // Room: 8 birds each, and 5 players at most. Birds answering a call for help get in regardless (they leave after).
      const joined = joinedAt(p, o), who = remoteAt(o), beaten = !joined && f.away && !f.help && who && who !== p.id ? who : null; // someone else got the from-afar place first
      const n = f.help ? f.count : beaten ? 0 : Math.min(ownIn(p, f), shareRoom(o, p.id));
      outcome = { type: 'stationed', n, beaten, back: f.count - n, had: (o.birds[p.id] || 0) - helpingAt(p, id) };
      if (!n) return undefined;
      o.remote = remoteAfter(o, p.id, joined, !!f.away && !f.help);
      o.birds[p.id] = (o.birds[p.id] || 0) + n;
      o.lastTopUp = now();
      return o;
    }
    // Sent from afar, but someone took it while they were flying: the newcomers get their quiet spell.
    if (f.purpose === 'station' || (f.afar && o.owner && (o.takenAt || 0) > f.depart)) { outcome = { type: 'lost-it' }; return undefined; }
    // Attack. It's over once it lands, so take it off the incoming list.
    if (o.inbound?.[f.id]) { o.inbound = { ...o.inbound }; delete o.inbound[f.id]; }
    const wave = o.owner ? waveOf(o.birds) : null; // only one wave defends at a time
    const reserves = o.owner ? stationedTotal(o) - Object.values(wave).reduce((a, n) => a + n, 0) : 0;
    const defenders = o.owner ? Object.entries(wave) : [['pigeons', o.pigeons || 0]];
    const defCount = defenders.reduce((a, [, n]) => a + n, 0);
    const postBonus = outpostDefence(o) * (o.team ? groundFight(o.team, o) : 1);
    helpers = o.owner ? towerHelpers(o.team, o, null) : [];
    const defence = defenders.reduce((a, [pid, n]) => a + n * (pid === 'pigeons' ? PIGEON.strength : birdStrength(S.players[pid]) * guardWorth(o, pid, f.arrive) * postBonus), 0) + helpStrength(helpers);
    const attack = f.count * (f.str || birdStrength(p));
    const r = battle(attack, defence, cond, cond && f.id + id);
    fightR = r;
    // How many birds the other side loses, any that came from a watchtower included. Beaten pigeons don't get away.
    const share = r.attackerWins ? r.loserLossShare : r.winnerLossShare;
    kill = o.owner ? defenders.reduce((a, [, n]) => a + lose(n, share), 0) + helpers.reduce((a, h) => a + lose(h.n, share), 0) : r.attackerWins ? defCount : Math.min(o.pigeons - 1, lose(o.pigeons, share));
    if (r.attackerWins && reserves > 0) {
      // Beat this wave, but reserves are left: the beaten birds are driven off (survivors fly home) and the
      // reserves hold on. Your birds fly home; come back to fight the next wave.
      const survivors = f.count - spared(lose(f.count, r.winnerLossShare), f.tough, f.id);
      const goneHome = defenders.map(([pid, n]) => [pid, n - lose(n, r.loserLossShare)]);
      const birds = { ...o.birds };
      for (const [pid, n] of defenders) { birds[pid] = (birds[pid] || 0) - n; if (birds[pid] <= 0) delete birds[pid]; }
      outcome = { type: 'wave', survivors, goneHome, defenders: Object.fromEntries(defenders), reserves, waves: Math.ceil(reserves / SHARE.wave), gold: Math.round((4 + 2 * defCount) * r.lootShare) };
      let owner = o.owner;
      if (!birds[owner]) owner = Object.entries(birds).sort((a, b) => b[1] - a[1])[0][0]; // the owner's birds were all driven off
      return { ...o, birds, owner };
    }
    if (r.attackerWins) {
      const survivors = f.count - spared(lose(f.count, r.winnerLossShare), f.tough, f.id);
      const goneHome = defenders.filter(([pid]) => pid !== 'pigeons').map(([pid, n]) => [pid, n - lose(n, r.loserLossShare)]);
      outcome = { type: 'won', r, survivors, defCount, goneHome, defenders: Object.fromEntries(defenders), wasOwner: o.owner, gold: Math.round((6 + 4 * defCount) * r.lootShare) };
      outcome.keep = Math.min(SHARE.perPlayer, Math.max(1, f.by ? shareOut(f.by, survivors, p.id)[p.id] || 0 : survivors)); // only your own: lent birds fly home
      outcome.loot = o.owner ? lootOf(o) : null;
      return { ...o, stash: null, owner: p.id, team: p.team, kind: 'mine', birds: { [p.id]: outcome.keep }, remote: f.away ? p.id : null, pigeons: 0, lastTopUp: now(), lastPigeonCheck: now(), takenAt: now(), pigeonRaid: null, upgrades: null };
    }
    const lost = spared(lose(f.count, r.loserLossShare), f.tough, f.id);
    outcome = { type: 'lost', r, home: f.count - lost, lost, held: o.owner ? defenders.map(([pid, n]) => [pid, lose(n, r.winnerLossShare)]) : [] };
    if (o.owner) for (const [pid, n] of defenders) o.birds[pid] = Math.max(0, n - lose(n, r.winnerLossShare));
    else o.pigeons = Math.max(1, o.pigeons - lose(o.pigeons, r.winnerLossShare));
    return o;
  });
  if (!outcome) return;
  const why = fightR ? battleSay(fightR, cond) : '', whyDef = fightR ? battleSay(fightR, cond, true) : '';
  let all; ({ f, all } = shareLanding(p, f, outcome, kill, false));
  if (helpers.length && fightR) {
    towerAfter(helpers, fightR.attackerWins ? fightR.loserLossShare : fightR.winnerLossShare, place.name, !fightR.attackerWins, p.name);
    log(`${helpCount(helpers)} birds from ${TEAMS[helpers[0].st.team].name} watchtower${helpers.length > 1 ? 's' : ''} joined the defence of ${place.name}.`, false, place);
  }
  // You're looking at the place it happened, or at the map: say how it went now, rather than once the page is closed.
  if (['won', 'wave'].includes(outcome.type) && (!pageOpen() || (S.sheet?.kind === 'outpost' && S.sheet.id === id))) lastTap = performance.now();
  if (outcome.type === 'won' && guidingTo({ id })) setGuide(null); // you've done what you were being guided there for
  if (outcome.type === 'stationed' && outcome.n) { gainXp(5); badgePoints(place, BADGE_POINTS.station); if (!f.help) notePostFrom(p, id, f.fromId, outcome.n, outcome.had); noteHelp(f, place); }
  if (outcome.type === 'won') { noteBeen(id, BEEN.taken); notePostFrom(p, id, f.fromId, outcome.keep); const extra = outcome.survivors - outcome.keep; if (extra > 0) { returnHome(extra, f.toPos, f.fromId); logAt(place, `Only ${SHARE.perPlayer} of your birds can stay at ${place.name}, so ${extra} are flying home.`); } }
  if (!f.afar && (outcome.type === 'won' || outcome.type === 'lost')) badgePoints(place, BADGE_POINTS.attack + (outcome.type === 'won' ? BADGE_POINTS.take : 0));
  if (outcome.type === 'lost') { royalRest(p, f.royal); stat('lost'); stat('birdsLost', outcome.lost || 0); }
  if (outcome.type === 'won') stat('birdsLost', f.count - outcome.survivors);
  if (['won', 'wave', 'lost'].includes(outcome.type)) {
    const lost = outcome.type === 'lost' ? outcome.lost : f.count - outcome.survivors;
    noteRaid({ out: true, why, res: { won: 'won', wave: 'wave', lost: 'fail' }[outcome.type], name: place.name, count: f.count, lost, kill, back: f.count - lost - (outcome.keep || 0), ref: refTo(place) });
  }
  if (outcome.type === 'stationed') {
    if (outcome.n) logAt(place, `${outcome.n} bird${outcome.n === 1 ? '' : 's'} landed at ${place.name}.`);
    if (outcome.back) { returnHome(outcome.back, f.toPos, f.fromId); logAt(place, outcome.beaten ? `${S.players[outcome.beaten]?.name || 'A teammate'} got the from-afar place at ${place.name} first, so your birds are flying home. You can still join by walking there.` : `${place.name} only has room for ${SHARE.perPlayer} birds each from ${SHARE.seats} players, so ${outcome.back} bird${outcome.back > 1 ? 's' : ''} flew home.`); }
  }
  else if (outcome.type === 'wave') {
    p.res.gold += outcome.gold; gainXp(20); stat('birdsLost', f.count - outcome.survivors);
    returnHome(outcome.survivors, f.toPos, f.fromId);
    logAt(place, `You beat a wave of defenders at ${place.name}! +${outcome.gold} gold. ${outcome.reserves} reserve bird${outcome.reserves > 1 ? 's' : ''} still hold it (about ${outcome.waves} more wave${outcome.waves > 1 ? 's' : ''}). Your ${outcome.survivors} birds are flying home.${why}`, true, { they: kill, you: f.count - outcome.survivors });
    pop({ title: `Wave beaten at ${place.name}!`, sub: `${outcome.reserves} reserve bird${outcome.reserves > 1 ? 's' : ''} still hold it, about ${outcome.waves} more wave${outcome.waves === 1 ? '' : 's'} to go. ${tallySay(kill, f.count - outcome.survivors)}${why}`, r: { gold: outcome.gold }, icon: '⚔️', tap: tapOutpost(id) });
    for (const [pid, n] of outcome.goneHome) {
      const lost = (outcome.defenders[pid] || 0) - n;
      notify(pid, { birds: Math.max(0, n), lat: place.lat, lng: place.lng, pop: 'warn', icon: '⚔️', title: `A wave was beaten at ${place.name}`, oid: id, def: { why: whyDef, res: 'wave', name: place.name, who: p.name, count: all.n, lost, back: n, kill: all.lost }, text: `${p.name} beat a wave of defenders at ${place.name}.${lost > 0 ? ` ${lost} of your birds were lost` : ''}${n > 0 ? `${lost > 0 ? ' and' : ''} ${n} flew home` : ''}. ${outcome.reserves} reserve birds still hold it.` });
    }
  }
  else if (outcome.type === 'lost-it') { returnHome(f.count, f.toPos, f.fromId); logAt(place, `${place.name} changed hands before your birds arrived. They're flying home.`); }
  else if (outcome.type === 'won') {
    p.res.gold += outcome.gold; gainXp(50); bump('take'); contest.add('take', place, id);
    const loot = outcome.loot?.amt >= 1 || outcome.loot && Object.values(outcome.loot.finds).some((v) => v > 0) ? outcome.loot : null;
    const lootR = loot ? loadR({ res: place.res, amt: loot.amt, finds: loot.finds }) : {};
    for (const [k, v] of Object.entries(lootR)) { if (k === 'feathers') p.feathers = (p.feathers || 0) + v; else p.res[k] = (p.res[k] || 0) + v; }
    if (loot) logAt(place, `You took their stash at ${place.name} too: ${costText(lootR)}.`);
    logAt(place, `You took ${place.name}! ${outcome.keep} bird${outcome.keep === 1 ? '' : 's'} hold it. +${outcome.gold} gold. Its ${RES_NAME[place.res] || 'grain'} mine is now yours.${why}`, true, { they: kill, you: f.count - outcome.survivors });
    pop({ title: `You took ${place.name}!`, sub: `Its ${(RES_NAME[place.res] || 'grain').toLowerCase()} mine is now yours. ${outcome.keep} bird${outcome.keep === 1 ? '' : 's'} hold it.${loot ? ' You took their stash too.' : ''} ${tallySay(kill, f.count - outcome.survivors)}${why}`, r: { ...lootR, gold: outcome.gold + (lootR.gold || 0) }, icon: '🚩', tap: tapOutpost(id) });
    if (isNpc(outcome.wasOwner)) npcs.beaten(outcome.wasOwner, place);
    for (const [pid, n] of outcome.goneHome) {
      if (pid === p.id) continue;
      const lost = (outcome.defenders?.[pid] || n) - n;
      notify(pid, { birds: Math.max(0, n), lat: place.lat, lng: place.lng, pop: 'warn', icon: '🚩', title: `You lost ${place.name}`, oid: id, def: { why: whyDef, res: 'lost', name: place.name, who: p.name, count: all.n, lost, back: n, kill: all.lost }, text: `${p.name} took ${place.name}. ` + (loot?.by?.[pid] >= 1 ? `They took ${Math.round(loot.by[pid])} ${place.res} from your stash. ` : '') + (n > 0 ? `${n} of your birds there flew home.` : `Your birds there were beaten${lost > 0 ? ` (${lost} lost)` : ''}.`) });
    }
    if (!pageOpen() || (S.sheet?.kind === 'outpost' && S.sheet.id === id)) openOutpost(id); // never over something else you're doing
  } else {
    returnHome(outcome.home, f.toPos, f.fromId);
    gainXp(10);
    logAt(place, `Attack on ${place.name} failed.${why} ${homeSay(outcome.home)}`, true, { they: kill, you: outcome.lost });
    toast(`Attack on ${place.name} failed.${why} ${tallySay(kill, outcome.lost)} ${homeSay(outcome.home)}`);
    for (const [pid, hurt] of outcome.held) notify(pid, { pop: 'good', icon: '🛡️', title: `${place.name} held!`, oid: id, def: { why: whyDef, res: 'held', name: place.name, who: p.name, count: all.n, lost: hurt, kill: all.lost }, text: `Your birds at ${place.name} fought off ${all.n} of ${p.name}'s birds${hurt ? `, losing ${hurt}` : ''}.` });
  }
}

// Birds arriving at a watchtower or great tree: friendly ones join it, enemy ones attack it.
async function landStruct(f, cond = null) {
  const p = me(), id = f.target.id;
  let out = null, helpers = [], fightR = null, kill = 0;
  await S.store.txStruct(id, (cur) => {
    out = null;
    if (!cur) { out = { type: 'gone' }; return undefined; }
    cur.birds = cur.birds || {};
    if (cur.team === p.team) {
      const room = cur.kind === 'tower' ? Math.max(0, towerCap(cur) - birdsAt(cur)) : cur.kind === 'scout' ? Math.max(0, SCOUT.cap - birdsAt(cur)) : cur.kind === 'rookery' ? Math.max(0, ROOK.cap(cur.level) - birdsAt(cur) - musterCount(cur)) : cur.kind === 'tree' ? Infinity : 0;
      const n = Math.min(room, ownIn(p, f));
      if (cur.kind === 'rookery') { cur = tidyLend(cur); if (f.lend && n > 0) cur.lend = { ...cur.lend, [p.id]: (cur.lend?.[p.id] || 0) + n }; }
      if (n > 0) cur.birds[p.id] = (cur.birds[p.id] || 0) + n;
      out = { type: 'stationed', n, back: f.count - n, had: (cur.birds[p.id] || 0) - n - helpingAt(p, id), st: { id, kind: cur.kind, lat: cur.lat, lng: cur.lng } };
      return n > 0 ? cur : undefined;
    }
    if (f.purpose !== 'attack' || (cur.kind === 'waystation' && wayOut(cur, now()))) { out = { type: 'gone' }; return undefined; }
    if (cur.inbound?.[f.id]) { cur.inbound = { ...cur.inbound }; delete cur.inbound[f.id]; }
    // A rookery can't defend itself: it's destroyed, and 40 to 60% of every player's birds inside (gathering ones too) are lost.
    if (cur.kind === 'rookery') {
      const all = {};
      for (const [pid, n] of Object.entries(cur.birds)) all[pid] = (all[pid] || 0) + n;
      for (const m of Object.values(cur.muster || {})) for (const [pid, n] of Object.entries(musterBy(m))) all[pid] = (all[pid] || 0) + n;
      const hit = Object.entries(all).filter(([, n]) => n > 0).map(([pid, n]) => { const lost = Math.round(n * (ROOK.lossMin + Math.random() * (ROOK.lossMax - ROOK.lossMin))); return [pid, n - lost, lost]; });
      const total = hit.reduce((a, [, , l]) => a + l, 0);
      out = { type: 'won', rook: true, survivors: f.count, goneHome: hit.map(([pid, back]) => [pid, back]), hit, gold: 15 + Math.round(total / 2), st: { ...cur } };
      return null;
    }
    const defenders = Object.entries(cur.birds).filter(([, n]) => n > 0);
    const k = cur.kind === 'tree' ? groundFight(cur.team, cur) : 1;
    helpers = towerHelpers(cur.team, cur, cur.id);
    const defence = defenders.reduce((a, [pid, n]) => a + n * birdStrength(S.players[pid]) * guardWorth(cur, pid, f.arrive) * k, 0) + structDefence(cur) + teamCover(cur.team, cur) + helpStrength(helpers);
    const r = battle(f.count * (f.str || birdStrength(p)), defence, cond, cond && f.id + id);
    fightR = r;
    const share = r.attackerWins ? r.loserLossShare : r.winnerLossShare;
    kill = defenders.reduce((a, [, n]) => a + lose(n, share), 0) + helpers.reduce((a, h) => a + lose(h.n, share), 0);
    if (r.attackerWins) {
      const survivors = f.count - spared(lose(f.count, r.winnerLossShare), f.tough, f.id);
      const goneHome = defenders.map(([pid, n]) => [pid, n - lose(n, r.loserLossShare)]);
      const stage = cur.stage || 1;
      const gold = Math.round((cur.kind === 'tree' ? TREE.gold(stage) : 10 + 2 * defenders.reduce((a, [, n]) => a + n, 0)) * Math.max(0.4, r.lootShare));
      out = { type: 'won', survivors, goneHome, gold, st: { ...cur }, down: cur.kind === 'tree' && stage > 1 };
      if (out.down) return { ...cur, stage: stage - 1, visits: 0, birds: {}, fell: now() };
      // Waystations aren't destroyed: they're knocked out for a while.
      if (cur.kind === 'waystation') { out.knocked = true; return { ...cur, disabledUntil: now() + (WAY.outHours * HOUR) / speed(), birds: {} }; }
      return null;
    }
    const lost = spared(lose(f.count, r.loserLossShare), f.tough, f.id);
    for (const [pid, n] of defenders) cur.birds[pid] = Math.max(0, n - lose(n, r.winnerLossShare));
    out = { type: 'lost', home: f.count - lost, lost, st: { ...cur }, held: defenders.map(([pid, n]) => [pid, lose(n, r.winnerLossShare)]) };
    return cur;
  });
  const name = f.target.name || 'the structure';
  if (helpers.length && fightR) {
    towerAfter(helpers, fightR.attackerWins ? fightR.loserLossShare : fightR.winnerLossShare, name, !fightR.attackerWins, p.name);
    log(`${helpCount(helpers)} birds from ${TEAMS[helpers[0].st.team].name} watchtower${helpers.length > 1 ? 's' : ''} joined the defence of ${name}.`, false, { ...f.target, name, ...f.toPos });
  }
  out ||= { type: 'gone' };
  const why = fightR ? battleSay(fightR, cond) : '', whyDef = fightR ? battleSay(fightR, cond, true) : '';
  let all; ({ f, all } = shareLanding(p, f, out, kill, true));
  if (out.type === 'gone') { returnHome(f.count, f.toPos, f.fromId); log(`${name} has gone or changed, so your birds are flying home.`); return; }
  if (out.type === 'stationed') {
    if (out.n && !f.help && !GIVEN.has(out.st.kind)) notePostFrom(p, id, f.fromId, out.n, out.had, out.st);
    if (out.n) { gainXp(5); logAt({ ...f.target, name, ...f.toPos }, `${out.n} bird${out.n > 1 ? 's' : ''} joined ${name}.`); noteHelp({ ...f, count: out.n }, { name, lat: f.toPos.lat, lng: f.toPos.lng }); }
    if (out.back) { returnHome(out.back, f.toPos, f.fromId); logAt({ ...f.target, name, ...f.toPos }, `${name} is full, so ${out.back} bird${out.back > 1 ? 's' : ''} flew home.`); }
    return;
  }
  if (out.type === 'lost') { royalRest(p, f.royal); stat('lost'); stat('birdsLost', out.lost || 0); }
  const gone = out.type === 'lost' ? out.lost : f.count - out.survivors;
  noteRaid({ out: true, why, res: out.type === 'lost' ? 'fail' : 'down', name, count: f.count, lost: gone, kill: out.rook ? out.hit.reduce((a, [, , l]) => a + l, 0) : kill, back: f.count - gone, ...(out.type === 'lost' || out.down || out.knocked ? { ref: refTo({ ...f.target, name, ...f.toPos }) } : {}) });
  if (out.type === 'won') {
    if (guidingTo({ id })) setGuide(null); // you've done what you were being guided there for
    p.res.gold += out.gold; gainXp(60); bump('raid'); contest.add('raid', f.toPos);
    returnHome(out.survivors, f.toPos, f.fromId);
    if (out.rook) {
      const lost = out.hit.reduce((a, [, , l]) => a + l, 0);
      log(`You destroyed a hidden rookery! ${lost} enemy birds were lost there and the rest fled home. +${out.gold} gold.`, true, null, { they: lost, you: 0 });
      pop({ title: 'Rookery destroyed!', sub: `${lost} enemy birds were lost there and the rest fled home.`, r: { gold: out.gold }, icon: '💥' });
      for (const [pid, back, l] of out.hit) notify(pid, { birds: back, src: out.st.id, lat: out.st.lat, lng: out.st.lng, pop: 'warn', icon: '💥', title: 'Your rookery was destroyed', def: { res: 'lost', name: 'Your rookery', who: p.name, count: all.n, lost: l, back, kill: 0 }, text: `${p.name} found and destroyed your team's rookery. ${l} of your birds there were lost${back > 0 ? ` and ${back} flew home` : ''}.` });
      return;
    }
    log((out.down ? `You knocked ${name} down to a ${STAGE_NAMES[out.st.stage - 1].toLowerCase()}! +${out.gold} gold.` : out.knocked ? `You knocked out ${name} for ${WAY.outHours} hours! +${out.gold} gold.` : `You knocked down ${name}! +${out.gold} gold.`) + why, true, null, { they: kill, you: f.count - out.survivors });
    pop({ title: out.down ? `${name} knocked down a stage!` : out.knocked ? `${name} knocked out!` : `${name} knocked down!`, sub: (out.down ? `It's now a ${STAGE_NAMES[out.st.stage - 1].toLowerCase()}.` : out.knocked ? `It's out of action for ${WAY.outHours} hours.` : 'Their team will have to build it again.') + why, r: { gold: out.gold }, icon: '💥', tap: out.down || out.knocked ? tapStruct(out.st.id) : null });
    if (out.st.kind === 'fire') for (const pid of Object.keys(out.st.joined || {})) notify(pid, { cancelFire: out.st.id, pop: 'warn', icon: '🔥', title: 'Your signal fire was put out', text: `${p.name} put out your team's signal fire, so the strike on ${out.st.plan?.tname || 'its target'} is off. Birds still waiting stay at home.` });
    const owners = new Set([out.st.owner, ...out.goneHome.map(([pid]) => pid)]);
    for (const pid of owners) {
      if (pid === p.id) continue;
      const back = out.goneHome.find(([q]) => q === pid)?.[1] || 0, lost = Math.max(0, (out.st.birds?.[pid] || 0) - back);
      notify(pid, { birds: back, src: out.st.id, lat: out.st.lat, lng: out.st.lng, pop: 'warn', icon: '💥', title: out.knocked ? `Your ${name} was knocked out` : out.down ? `Your ${name} was knocked down a stage` : `Your ${name} was knocked down`, sid: out.knocked || out.down ? out.st.id : null, def: { why: whyDef, res: 'lost', name, who: p.name, count: all.n, back, lost, kill: all.lost }, text: out.knocked ? `${p.name} knocked out your team's waystation. It recovers in ${WAY.outHours} hours, or a teammate can walk there and repair it.` : `${p.name} ${out.down ? 'knocked back' : 'knocked down'} ${name}.${back > 0 ? ` ${back} of your birds flew home.` : ''}` });
    }
    return;
  }
  returnHome(out.home, f.toPos, f.fromId); gainXp(10);
  logAt({ ...f.target, name, ...f.toPos }, `Attack on ${name} failed.${why} ${homeSay(out.home)}`, true, { they: kill, you: out.lost });
  toast(`Attack on ${name} failed.${why} ${tallySay(kill, out.lost)} ${homeSay(out.home)}`);
  const kept = Object.fromEntries(out.held || []);
  for (const pid of new Set([out.st.owner, ...Object.keys(kept)])) notify(pid, { pop: 'good', icon: '🛡️', title: `${name} held!`, sid: out.st.id, def: { why: whyDef, res: 'held', name, who: p.name, count: all.n, lost: kept[pid] || 0, kill: all.lost }, text: `${name} stood firm against ${all.n} of ${p.name}'s birds${kept[pid] ? `. ${kept[pid]} of yours were lost` : ''}.` });
}

function outpostCover() { return 0; }

// Watchtowers help their own team: when something of theirs within range is attacked, up to 40% of each tower's birds join the fight.
function towerHelpers(team, pos, exceptId) {
  if (!team) return [];
  const out = [];
  for (const st of structList()) {
    if (st.kind !== 'tower' || st.team !== team || st.id === exceptId) continue;
    const have = birdsAt(st);
    if (!have || distance(st, pos) > TOWER.range(st.level || 1)) continue;
    out.push({ st, n: Math.max(1, Math.ceil(have * TOWER.catchShare)) });
  }
  return out;
}
const helpStrength = (helpers) => helpers.reduce((a, h) => a + h.n * birdStrength(S.players[h.st.owner]), 0);
const helpCount = (helpers) => helpers.reduce((a, h) => a + h.n, 0);
// After the fight, the towers that helped lose their share of birds, and their owners hear how it went.
function towerAfter(helpers, share, where, won, attacker) {
  for (const h of helpers) {
    const hurt = Math.min(h.n, lose(h.n, share));
    if (hurt > 0) S.store.txStruct(h.st.id, (cur) => {
      if (!cur) return undefined;
      let left = hurt; const birds = { ...cur.birds };
      for (const pid of Object.keys(birds)) { const k = Math.min(left, birds[pid]); birds[pid] -= k; left -= k; if (!birds[pid]) delete birds[pid]; }
      return { ...cur, birds };
    });
    notify(h.st.owner, { pop: 'good', icon: '🗼', title: 'Your watchtower joined a fight', sid: h.st.id, text: `${h.n} birds from your watchtower helped defend ${where} against ${attacker}. ${won ? 'They held it' : 'It still fell'}${hurt ? `, losing ${hurt}` : ''}.` });
  }
}

function lootText(loot) {
  return RESOURCES.filter((k) => loot[k] > 0).map((k) => `${loot[k]} ${k}`).join(', ') || 'nothing';
}

// ---------- the clock ----------
const rich = () => (dbg('rich') ? 100 : 1);
// What your Storehouses hold, and a little more for finishing a keepsake set.
const storageCap = (p) => nestStores(p) + setBonus(p, 'store');
// Add wood, grain or stone up to what your Storehouses can hold. Gold and diamonds have no limit.
function gain(p, k, n) {
  if (!n) return 0;
  const have = p.res[k] || 0;
  if (!['wood', 'grain', 'stone'].includes(k) || dbg('unlimited')) { p.res[k] = have + n; return n; }
  const room = Math.max(0, storageCap(p) - have), got = Math.min(room, n);
  p.res[k] = have + got; return got;
}
// Unlimited resources cheat: everything is affordable and nothing is taken.
const afford = (res, cost) => dbg('unlimited') || canAfford(res, cost);
const spend = (res, cost) => { if (!dbg('unlimited')) pay(res, cost); };
// Upgrades at extra nests take time (see NEST_WAIT in rules.js). gotUpgrade: what happens once one is done.
const waitText = (m) => (m < 60 ? `${m} min` : `${m / 60} hour${m === 60 ? '' : 's'}`);
const workName = (k) => (k === 'nest' ? 'nest' : BUILDINGS[k].name);
function gotUpgrade(p, n, k, quiet) {
  const l = k === 'nest' ? n.level : n.buildings[k], name = nestName(n, p.nests.indexOf(n));
  gainXp((k === 'nest' ? 40 : 20) * l);
  log(k === 'nest' ? `${name} upgraded to level ${l}.` : `${BUILDINGS[k].name} at ${name} is now level ${l}.`, quiet);
}
// Pay for an upgrade: it's done at once at your first nest, and takes a while at the others.
function startUpgrade(p, n, k, cost) {
  const to = (k === 'nest' ? n.level : n.buildings[k]) + 1, wait = upgradeWait(p, n, k, to);
  if (wait && workOn(n, k)) return; // it's busy
  spend(p.res, cost); if (k === 'nest') countStep(p, 'nest');
  if (wait) {
    startWork(n, k, to, now() + (wait * 60e3) / speed());
    log(`Work has started on the ${workName(k)} at ${nestName(n, p.nests.indexOf(n))}. Level ${to} will be ready in ${waitText(wait)}.`);
  } else { if (k === 'nest') n.level = to; else n.buildings[k] = to; gotUpgrade(p, n, k); }
  bump('build'); savePlayer(true); renderHud(); if (k === 'nest') renderMarkers(); refreshSheet();
}
function nestWorkTick(p, t) {
  let done = false;
  for (const n of p.nests) {
    for (const w of finishWork(n, t)) {
      done = true; gotUpgrade(p, n, w.k, true);
      pop({ title: `${w.k === 'nest' ? nestName(n, p.nests.indexOf(n)) : BUILDINGS[w.k].name} is now level ${w.to}!`, sub: w.k === 'nest' ? 'Its upgrade is finished. Tap to see it.' : `The work at ${nestName(n, p.nests.indexOf(n))} is finished. Tap to see it.`, icon: '🔨', tap: () => { openNest(n.id); if (S.nv) { S.nv.sel = w.k; renderNestView(); } } });
    }
  }
  if (done) { savePlayer(true); renderHud(); renderMarkers(); }
  if (S.nv && (done || p.nests.some((n) => n.work))) renderNestView(); // keeps the countdown going
}
// The upgrade button while a nest is busy, or '' if it's free. k: what the button would upgrade.
function busyButton(n, k) {
  const w = workOn(n, k); if (!w) return '';
  const left = timeLeft(w.at - now());
  return `<button class="go" disabled>${w.k === k ? `Level ${w.to} on the way<small>ready in ${left}</small>` : `Upgrade<small>busy with the ${workName(w.k)}: ${left}</small>`}</button>`;
}
// Why upgrades cost more at a later nest, or '' at your first.
const dearerNote = (p, n) => { const x = nestDearer(p, n), i = nestNumber(p, n); return x ? `<p class="note">${i}${['', '', 'nd', 'rd'][i] || 'th'} nest: upgrades take ${x === 1 ? 'twice the' : `${Math.round(x * 100)}% more`} wood, grain and stone.</p>` : ''; };
const waitNote = (p, n, k, to) => { const m = upgradeWait(p, n, k, to); return m ? ` · ${waitText(m)}` : ''; };
// Opening the game: has the shared world sent the squares your birds and builds are in? Until then, what your mines earned while you were away
// can't be worked out, so it waits (p.paidAt stays put and nothing is lost). If one square never comes, the rest are paid after 2 minutes.
let settledIn = false;
function settleIn(p) {
  if (settledIn) return true;
  const cells = Object.keys(p.watch || {});
  if (S.store.shared && cells.length && !cells.every((c) => S.store.knows(c)) && !(Date.now() - openedAt > 120e3 && cells.some((c) => S.store.knows(c)))) return false;
  settledIn = true; cutCache.at = 0; // which mines are cut off may have been worked out before your waystations were in
  // Now it's known what's where, forget old squares with nothing of yours left in them.
  if (S.store.shared) {
    const keep = new Set(myCells());
    p.watch = Object.fromEntries(Object.entries(p.watch || {}).filter(([c, t]) => keep.has(c) || !S.store.knows(c) || now() - t < 3 * 86400000));
    for (const c of keep) p.watch[c] ||= now();
    syncWatch(p);
  }
  return true;
}
async function tick() {
  const p = me();
  if (!p || S.taken) return;
  // Mines keep paying while the game is closed: pay for all the time since we last paid.
  const t = now(), dt = settleIn(p) ? Math.max(0, t - (p.paidAt || t)) : 0; if (settledIn) p.paidAt = t;
  for (const k of RESOURCES) if (p.res[k] == null) p.res[k] = k === 'stone' ? START.stone : 0; // players from before stone and diamonds
  sweepDrops(); renderDrops(); stepsTick(p, t); unlockTick(p, t); tester.tick(p, t); setup.tick(p, calmNow(), !stepsOf(p).done);
  launchMusters(p); revealRookeries(p);
  for (const f of p.flights || []) if (f.fire && !f.announced && f.depart <= now()) { const tr = f.target?.type === 'outpost' ? S.outposts[f.target.id] : S.structs[f.target?.id]; announceAttack(p, f, tr); }
  // Your lookout posts: pay the week's upkeep when it runs out, if you have a diamond.
  if (Math.floor(t / 60000) !== Math.floor((t - 1000) / 60000)) for (const st of structList()) {
    if (st.kind !== 'post' || st.owner !== p.id || postPaid(st, t)) continue;
    if (!afford(p.res, POST.upkeep)) { if (!st.warned) { S.store.txStruct(st.id, (cur) => (cur ? { ...cur, warned: true } : undefined)); log(`You need ${costText(POST.upkeep)} for the upkeep on ${postName(st)}. It's stopped working, and it's taken down in ${POST.graceDays} days unless you pay.`, true); pop({ warn: true, title: 'Lookout post stopped', sub: `You need ${costText(POST.upkeep)} for its weekly upkeep.`, icon: '🔭', tap: tapStruct(st.id) }); } continue; }
    spend(p.res, POST.upkeep);
    S.store.txStruct(st.id, (cur) => (cur ? { ...cur, paidUntil: Math.max(t, postPaidUntil(cur)) + POST.upkeepDays * 86400e3, warned: false } : undefined));
    log(`Paid ${costText(POST.upkeep)} for another week of ${postName(st)}.`);
  }
  // Hidden (level 3) waystations you built: top up a day's upkeep when less than half a day is left, if you can.
  if (Math.floor(t / 60000) !== Math.floor((t - 1000) / 60000)) for (const st of structList()) {
    if (st.kind !== 'waystation' || st.owner !== p.id || (st.level || 1) < 3 || (st.paidUntil || 0) - t > DAY / 2 / speed()) continue;
    const c = WAY_LEVELS[3].upkeep;
    if (!afford(p.res, c)) { if (!st.warned) { S.store.txStruct(st.id, (cur) => (cur ? { ...cur, warned: true } : undefined)); log(`You can't afford the upkeep (${costText(c)} a day) on your hidden waystation, so it will become visible as level 2. A teammate can pay it too.`); } continue; }
    spend(p.res, c);
    S.store.txStruct(st.id, (cur) => (cur ? { ...cur, paidUntil: Math.max(t, cur.paidUntil || 0) + DAY / speed(), warned: false } : undefined));
    log(`Paid ${costText(c)} upkeep to keep your waystation hidden for another day.`);
  }
  // mines: everyone stationed gets their own full share
  for (const o of Object.values(S.outposts)) {
    if (earnsAt(p, o)) {
      const rate = mineRate(p, o) * cutPay(p, o) * badgeBoost(p, o) * placeBoost(p, o);
      gain(p, o.res, (rate * rich() * dt * speed()) / HOUR);
    }
  }
  campTick(p); featTick(p); nestWorkTick(p, t);
  // expeditions that have come back
  for (const e of p.expeditions || []) if (!e.asked && asking(e, t)) { e.asked = true; pop({ title: 'Your flock has a question!', sub: `A message from the trip to ${(destOf(e.dest)?.name || 'far away').replace(/^The /, 'the ')}. Tap to answer.`, icon: '🧭', tap: () => { openExp(e.nest || selNest(p).id); expTrip(e.id); } }); savePlayer(); }
  for (const e of p.expeditions || []) if (!e.told && t >= e.end) { e.told = true; pop({ title: `Your flock is back from ${destOf(e.dest)?.name || 'its expedition'}!`, sub: 'Tap to open the Migration Tree and see how it went.', icon: '🧭', tap: () => openExp(e.nest || selNest(p).id) }); savePlayer(); }
  // a new week: say what's on, once
  if (!lockedAt('signal') && p.expWeek !== weekOf(t)) { p.expWeek = weekOf(t); const on = eventsNow(t); pop({ title: 'This week in the world', sub: `${on.map((v) => v.name).join(', and ')}. Better expeditions until Monday.`, icon: '🧭', tap: () => openExp(selNest(p).id) }); savePlayer(); }
  trekTick(p); trekTell(p); contest.tick(); season.tick();
  if (S.exp) renderExp(true);
  // badge points for time spent holding outposts
  for (const o of Object.values(S.outposts)) if (o.birds?.[p.id] > 0) badgePoints(o, (BADGE_POINTS.perHour * dt * speed()) / HOUR);
  // free trickle of birds for players who are nearly wiped out
  if (birdsTotal(p) < TRICKLE.floor) {
    if (!p.trickleAt) p.trickleAt = t;
    if (t - p.trickleAt >= (TRICKLE.everyHours * HOUR) / speed()) { (p.nests.find((n) => n.main) || p.nests[0]).birds++; p.trickleAt = t; log('A new bird joined your nest.'); }
  } else p.trickleAt = t;
  npcs.tick();
  scoutTick(p, t);
  stashTick(p, t);
  ambushTick(p, t);
  kingTick(p, t);
  netTick(p); flightChecks(p);
  // flights landing
  if (!S.busy) {
    const due = (p.flights || []).filter((f) => f.arrive <= t && !f.check && !(f.sky && S.skyBattle?.fl?.includes(f.id)) && !(f.scout && scoutHeld(p, f, t)) && !(['roost', 'mob'].includes(f.purpose) && kingPending(p, f.target.king || f.target.id)));
    if (due.length) {
      S.busy = true;
      try { for (const f of due) await landFlight(f); } finally { S.busy = false; }
      savePlayer(true);
    }
  }
  // pigeons push back on outposts you own
  for (const o of Object.values(S.outposts)) if (o.owner === p.id) pigeonCheck(o, t);
  // calls for help from your team
  if (S.alertTeam !== p.team) { S.alertTeam = p.team; S.alerts = {}; S.teamSeen = {}; S.air = {}; S.airKey = null; S.airTold = null; S.near = new Map(); S.nearRead = new Set(); S.store.onAlerts(p.team, gotAlert); }
  S.store.setNear(p.team, [...(S.pos ? [S.pos] : []), ...p.nests].flatMap((e) => bigsAround(e.lat, e.lng, ALLY_VIEW)), gotNear);
  shareAir(p, t);
  invites.check();
  if ((p.helping || []).length && !S.helpBusy) { S.helpBusy = true; settleHelp().finally(() => (S.helpBusy = false)); }
  renderHud(); renderFlights();
  if (Math.floor(t / 5000) !== Math.floor((t - 1000) / 5000)) { renderFeathers(); petHint(p); } // new feathers appear every so often
  if (Math.floor(t / 30000) !== Math.floor((t - 1000) / 30000)) renderMarkers(); // banners fade
  dirWatch();
  if (S.sheet) refreshSheet(true);
  savePlayer();
}

// ---------- NPC players ----------
// They fill in for real players where there aren't enough nearby (see npc.js). This is how they reach into the game.
const npcs = makeNpcs({
  S, now, speed, me, level: (p) => levelOf(p.xp), settled: (p) => !!stepsOf(p).done && now() - (p.created || 0) >= DAY / speed(), lookout: (p) => lookoutMinutes(p),
  notify: (id, m) => (id === me()?.id ? readMail({ at: now(), ...m }) : notify(id, m)), // your own phone may be the one making the moves
  env: { strOf: (id) => birdStrength(S.players[id]), bonus: (o) => outpostDefence(o) * groundFight(o.team, o), helpers: (o) => helpStrength(towerHelpers(o.team, o, o.id)), base: (st) => structDefence(st) },
  stashAt: (e) => stashAt(e), nameOf: (st) => structName(st),
  wet: (pos) => { try { return wetAt(pos, map.waterShapes()); } catch { return false; } },
  treeSpots: (trees) => { try { return S.pos ? treeSpots(map.parks(), S.pos, trees, map.waterShapes(), 2000, 12).spots : []; } catch { return []; } }, // map not ready
  alert: (team, a) => S.store.postAlert(team, a),
  truced: (at, t) => !!truceAt(at, t, true),
  towersAfter: (o, out, who) => { const h = o.owner ? towerHelpers(o.team, o, o.id) : []; if (h.length) towerAfter(h, out.r.attackerWins ? out.r.loserLossShare : out.r.winnerLossShare, o.name, !out.r.attackerWins, who); },
  changed: () => { renderFlights(); if (S.sheet?.kind === 'teams') refreshSheet(true); },
  // Things that happened to your own birds.
  condAt: (o, x) => fightCond(o, x.at, x.from, o.birds?.[me().id] > 0 || o.owner === me().id),
  tell: (what, { o, who, back, lost, count, raidCount, reserves, at, kill = 0, why = '' }) => {
    const fight = { they: kill, you: lost || 0 };
    if (what !== 'help' && what !== 'grudge') noteRaid({ res: { won: 'lost', down: 'lost', wave: 'wave' }[what] || 'held', name: STRUCTS[o.kind] ? `Your ${STRUCTS[o.kind].name.toLowerCase()}` : o.name, who, why, npc: true, count: count || raidCount, lost, back, kill, ...(what === 'down' ? {} : { ref: refTo(o) }) });
    const flew = back > 0 ? `${back} of your birds ${back === 1 ? 'is' : 'are'} flying home.` : 'Your birds there were beaten.';
    if (what === 'won' || what === 'wave') {
      returnHome(back, { id: o.id, lat: o.lat, lng: o.lng }); stat('birdsLost', lost);
      if (what === 'won') stat('outpostsLost');
      const title = what === 'won' ? `You lost ${o.name}` : `A wave was beaten at ${o.name}`;
      logAt(o, (what === 'won' ? `${who} took ${o.name}. ${flew}` : `${who} beat a wave of defenders at ${o.name}. ${flew} ${reserves} reserve bird${reserves === 1 ? ' still holds' : 's still hold'} it.`) + why, true, fight);
      pop({ warn: true, fight: true, title, sub: (what === 'won' ? `${who} took it. ${flew}` : `${reserves} reserve bird${reserves === 1 ? ' still holds' : 's still hold'} it.`) + why, icon: '🚩', tap: tapOutpost(o.id) });
    } else if (what === 'held') {
      bump('defend'); contest.add('defend', o); badgePoints(o, BADGE_POINTS.defend);
      logAt(o, `Your birds at ${o.name} fought off ${count} of ${who}'s birds.${why}`, true, fight);
      pop({ fight: true, title: 'Attack fought off!', sub: `Your birds held ${o.name} against ${who}.${why}`, icon: '🛡️', tap: tapOutpost(o.id) });
    } else if (what === 'down') {
      if (back > 0) returnHome(back, { id: o.id, lat: o.lat, lng: o.lng }); if (lost > 0) stat('birdsLost', lost);
      const mine = STRUCTS[o.kind].name.toLowerCase(), home = back > 0 ? ` ${flew}` : '';
      log(`${who} knocked down your ${mine}.${home}${why}`, true, null, fight);
      pop({ warn: true, fight: true, title: `Your ${mine} was knocked down`, sub: `${who} did it.${home}${why}`, icon: '💥' });
      renderMarkers();
    } else if (what === 'stood') {
      const mine = STRUCTS[o.kind].name.toLowerCase(); bump('defend'); contest.add('defend', o);
      logAt({ ...o, name: mine }, `Your ${mine} stood firm against ${count} of ${who}'s birds.${why}`, true, fight);
      pop({ fight: true, title: 'Attack fought off!', sub: `Your ${mine} stood firm against ${who}.${why}`, icon: '🛡️', tap: tapStruct(o.id) });
    } else if (what === 'grudge') {
      logAt(o, `${who} hasn't forgotten you took ${o.name}, and is coming to take it back.`, true);
    } else if (what === 'help') {
      logAt(o, `🤝 ${who} is sending ${count} bird${count === 1 ? '' : 's'} to help hold ${o.name}. They land in ${timeLeft(at - now())}.`, true);
      helpSoon({ who, count, name: o.name });
    }
    savePlayer(true);
  },
});
const npcTag = (id) => (isNpc(id) ? ' <span class="npc-tag">NPC</span>' : '');

const pigeonPending = new Set();
// Pigeons give warning: an attack is announced, then lands PIGEON.warnMinutes later.
// Birds you add before then join the fight.
async function pigeonCheck(o, t) {
  const every = (PIGEON.checkEveryHours * HOUR * (o.upgrades?.scarecrow ? PIGEON.scarecrowSlow : 1)) / speed(), warn = ((PIGEON.warnMinutes + lookoutMinutes(me())) * 60e3) / speed();
  const raid = o.pigeonRaid, off = !!raid && !!calmAt(o, raid.at), quietTill = calmOver(o, t); // off: the Pigeon King was beaten before they got here
  if (calmUnknown(o) || (!raid && calmAt(o, t))) return;
  if (raid ? t < raid.at && !off : t - Math.max(o.lastPigeonCheck || 0, quietTill) < every) return;
  if (pigeonPending.has(o.id)) return;
  pigeonPending.add(o.id);
  const p = me();
  let outcome = null;
  try {
    await S.store.txOutpost(o.id, (cur) => {
      outcome = null;
      if (!cur || cur.owner !== p.id) return undefined;
      const r0 = cur.pigeonRaid;
      if (!r0) {
        const due = Math.max(cur.lastPigeonCheck || 0, quietTill) + every;
        if (t < due) return undefined;
        const start = Math.max(due, t - warn);
        cur.lastPigeonCheck = start;
        if (start - (cur.lastTopUp || 0) < (PIGEON.graceHours * HOUR) / speed()) return cur;
        if (start - (cur.takenAt || 0) < (PIGEON.takenDays * 24 * HOUR) / speed()) return cur; // newly taken: pigeons keep away
        const rnd = seeded(hash(o.id + start));
        const towerBirds = structList().filter((x) => x.kind === 'tower' && x.team === cur.team && distance(x, cur) <= TOWER.range(x.level || 1)).reduce((a, x) => a + birdsAt(x), 0);
        const pigeons = Math.max(1, PIGEON.attackMin + Math.floor(rnd() * (PIGEON.attackMax - PIGEON.attackMin + 1)) - Math.floor(towerBirds / 3));
        // It came due while you were away: it lands a little after you're back instead, so there's always time to do something about it.
        const soonest = t + (PIGEON.peaceMinutes * 60e3) / speed(), at = start + warn >= soonest ? start + warn : soonest + Math.round((rnd() * PIGEON.peaceSpread * 60e3) / speed());
        cur.pigeonRaid = { count: pigeons, at, start };
        outcome = { type: 'warn', pigeons, at, team: cur.team };
        return cur;
      }
      if (calmAt(cur, r0.at)) { outcome = { type: 'calm' }; return { ...cur, pigeonRaid: null, lastPigeonCheck: Math.min(t, r0.at) }; }
      if (t < r0.at) return undefined;
      const pigeons = r0.count;
      cur = landHelp(cur, r0.at); // an NPC teammate's birds may have got there in time
      cur.pigeonRaid = null; cur.lastPigeonCheck = r0.at;
      const bonus = outpostDefence(cur) * groundFight(cur.team, cur);
      const defence = Object.entries(cur.birds || {}).reduce((a, [pid, n]) => a + n * birdStrength(S.players[pid]) * guardWorth(cur, pid, r0.at) * bonus, 0) + outpostCover(cur);
      const r = fight(pigeons * PIGEON.strength, defence);
      if (r.attackerWins) {
        const back = cur.birds?.[p.id] ? cur.birds[p.id] - lose(cur.birds[p.id], r.loserLossShare) : 0;
        const others = Object.entries(cur.birds || {}).filter(([pid, n]) => pid !== p.id && n > 0).map(([pid, n]) => [pid, n - lose(n, r.loserLossShare), n]);
        outcome = { type: 'lost', back, pigeons, others, kill: Math.min(pigeons - 1, lose(pigeons, r.winnerLossShare)), lost: (cur.birds?.[p.id] || 0) - back };
        return { ...cur, owner: null, team: null, kind: null, birds: {}, pigeons: Math.max(1, pigeons - lose(pigeons, r.winnerLossShare)), upgrades: null };
      }
      const had = cur.birds?.[p.id] || 0;
      for (const pid of Object.keys(cur.birds || {})) if (r.ratio < PIGEON.easyWin) cur.birds[pid] = Math.max(1, cur.birds[pid] - lose(cur.birds[pid], r.winnerLossShare)); // an easy win costs nothing
      outcome = { type: 'held', pigeons, lost: had - (cur.birds?.[p.id] || 0), kill: lose(pigeons, r.loserLossShare) };
      return cur;
    });
  } finally { pigeonPending.delete(o.id); }
  if (outcome?.type === 'warn' && outcome.at > now()) S.store.postAlert(outcome.team, { kind: 'outpost', tid: o.id, name: o.name, lat: o.lat, lng: o.lng, at: outcome.at, who: 'Pigeons', count: outcome.pigeons, owner: me().id });
  if (outcome?.type === 'lost') for (const [pid, n, had] of outcome.others) notify(pid, { birds: Math.max(0, n), lat: o.lat, lng: o.lng, pop: 'warn', icon: '🐦', title: `Pigeons took back ${o.name}`, oid: o.id, def: { res: 'lost', name: o.name, who: 'Pigeons', count: outcome.pigeons, lost: Math.max(0, had - n), back: Math.max(0, n), kill: outcome.kill }, text: `Pigeons took back ${o.name}. ` + (n > 0 ? `${n} of your birds there flew home.` : `Your ${had} birds there were beaten.`) });
  if (outcome?.type === 'calm') { logAt(o, `The pigeons heading for ${o.name} turned back. The Pigeon King has been beaten.`, true); renderFlights(); renderMarkers(); }
  if (outcome?.type === 'warn') {
    const m = Math.max(1, Math.round((outcome.at - now()) / 60000));
    logAt(o, `${outcome.pigeons} pigeons are heading for ${o.name}! They attack in about ${m} min. Send birds to help.`, true);
    if (outcome.at > now()) {
      // the pop-up comes from the incoming-attack watcher in renderHud
    }
    renderFlights(); renderMarkers();
  }
  if (outcome?.type === 'lost' || outcome?.type === 'held') noteRaid({ res: outcome.type, name: o.name, who: 'Pigeons', count: outcome.pigeons, lost: outcome.lost, back: outcome.back, kill: outcome.kill, ref: refTo(o) });
  if (outcome?.lost > 0) stat('birdsLost', outcome.lost);
  if (outcome?.type === 'lost') { stat('outpostsLost'); noteBeen(o.id, BEEN.taken | BEEN.lost); }
  if (outcome?.type === 'lost') { returnHome(outcome.back, { id: o.id, lat: o.lat, lng: o.lng }); logAt(o, `Pigeons took back ${o.name}! ${homeSay(outcome.back)}`, true, { they: outcome.kill, you: outcome.lost }); pop({ warn: true, fight: true, title: `Pigeons took back ${o.name}`, sub: `${tallySay(outcome.kill, outcome.lost)} ${homeSay(outcome.back)}`, icon: '🐦', tap: tapOutpost(o.id) }); savePlayer(true); }
  if (outcome?.type === 'held') { bump('defend'); contest.add('defend', o); badgePoints(o, BADGE_POINTS.defend); }
  if (outcome?.type === 'held') { logAt(o, `Your birds at ${o.name} fought off ${outcome.pigeons} pigeons. Top it up to keep it safe.`, true, { they: outcome.kill, you: outcome.lost }); pop({ fight: true, title: 'Pigeons fought off!', sub: `Your birds held ${o.name} against ${outcome.pigeons} pigeons.`, icon: '🛡️', tap: tapOutpost(o.id) }); }
}

// ---------- HUD ----------
// XP: earned from fights, upgrades and building. Level L needs 50 * (L-1)^2 XP.
function levelOf(xp) { return Math.floor(Math.sqrt((xp || 0) / 50)) + 1; }
// What's open is decided in unlocks.js. lockedAt: the level something unlocks at, or 0 if this player already has it. You can
// be past that level and still be waiting for its turn, so use lockWhy for what to tell them.
const lockedAt = (key, p = me()) => { const f = featureOf(key); return f && p && !isOpen(p, f, levelOf(p.xp)) ? f.level || 1 : 0; };
const lockWhy = (key, p = me()) => lockText(key, levelOf(p?.xp));
// You've used a feature: the next one can have its turn.
function tried(key) { const p = me(), f = featureOf(key); if (p && f && markTried(p, f.id, levelOf(p.xp), now())) savePlayer(); }
const nextLine = (f, p) => (levelOf(p.xp) < f.level ? `Next: ${f.name} at level ${f.level}` : `Next: ${f.name}, coming soon`);
// Has something come up that calls for one of the need-based features? (NEEDED in unlocks.js)
const NEED = {
  defence: (p) => !!p.sawAttack,
  help: (p) => Object.values(S.alerts || {}).some((a) => a.kind !== 'fire' && a.kind !== 'muster' && helpOption(p, a)),
  camp: (p) => !!S.pos && !campOf(p) && !campNo(p) && !canReach(p, S.pos),
  convoy: (p) => myStashes(p).some((x) => x.amt >= 20),
  badge: (p) => Object.values(p.badges || {}).some((b) => badgeTier(b.pts).i >= 0),
  tags: (p) => Object.values(S.outposts).filter((o) => o.owner === p.id).length >= 6,
};
// The town map views you have so far. Players from before all this have the lot.
function viewOpen(id) { const p = me(), f = viewFeature(id); return !f || !p || stepsOf(p).done === 1 || !lockedAt(f.keys[0], p); }
// Back on the map with nothing else on the screen: a good time to show something.
const calmNow = () => !(document.hidden || awayFrom || S.sheet || S.nv || S.look || S.exp || popQueue.length || inTown() || document.querySelector('.ask, .lvlup, #profile:not([hidden]), .onboard:not([hidden])'));
// Opens the next feature when it's due, at a calm moment: back on the map with nothing else on the screen.
function unlockTick(p, t) {
  const L = levelOf(p.xp), u = unlocksOf(p, L);
  for (const f of NEEDED) if (f.now && !u.open[f.id] && NEED[f.id](p)) {
    openFeature(p, f, L, t, today()); log(`New: ${f.name}. ${f.say} ${f.where}`, true); savePlayer(true); renderHud();
  }
  if (!calmNow()) return;
  while (u.cards?.length) { // something that couldn't wait: skip its card if you've already found your way
    const id = u.cards.shift(); savePlayer();
    if (!u.tried[id]) return pop({ feature: ALL.find((f) => f.id === id) });
  }
  if (!stepsClear(p, t)) return; // First steps come first
  const f = dueFeature(p, L, t, today(), (id) => NEED[id](p)); if (!f) return;
  openFeature(p, f, L, t, today());
  log(`New: ${f.name}. ${f.say} ${f.where}`, true);
  savePlayer(true); renderHud(); renderMarkers();
  pop({ feature: f });
}
// Where Show me goes for each feature, and what gets the gold ring there: the first of these that's on the page.
const atNest = (sel) => () => { openNest(realNests(me())[0]?.id); if (S.nv) { S.nv.sel = sel; renderNestView(); } };
const SHOW = {
  daily: [() => openSheet('journal'), '#sheetBody .daily'],
  lookout: [atNest('lookout'), '#nestView [data-act="nv-look"]'],
  ambush: [atNest('lookout'), '#nestView [data-act="amb-pick"]'],
  signal: [atNest('signal'), '#nestView [data-act="exp-open"]'],
  nest2: [() => openSheet('build', { bk: 'nest' }), '#sheetBody .build-row[data-k="nest"]'],
  defence: [() => openSheet('defence'), '#sheetBody [data-act="def-send"]', '#sheetBody li.raid:first-child'], // the attack itself, if you've enough birds there already
  help: [() => openSheet('defence'), '#sheetBody [data-act^="help-"]'],
  camp: [() => openSheet('camp'), '#sheetBody [data-act="camp-up"]'],
  convoy: [() => openSheet('birds', { tab: 'convoys' }), '#sheetBody [data-act="cv-send"], #sheetBody [data-act="cv-all"]', '#sheetBody li.raid:first-child'],
  badge: [() => openProfile('progress'), '#profile .pr-badges'],
  tags: [() => dirAct('dir'), '#sheetBody [data-act="tag-new"]'],
};
let ringT = 0;
// Brings something on a page that's just opened into view, and looks again in case the page was redrawn. Stops if you start scrolling yourself.
function reveal(sel) {
  let mine = false; const touch = () => { mine = true; };
  addEventListener('pointerdown', touch, { capture: true, once: true });
  for (const ms of [300, 700, 1300]) setTimeout(() => {
    const el = !mine && document.querySelector(sel), q = el && el.getBoundingClientRect();
    const box = el && el.closest('.nv-card')?.getBoundingClientRect(); // a building's card scrolls by itself, inside the page
    if (el && (q.top < (box ? box.top + 50 : innerHeight * 0.2) || q.bottom > (box ? box.bottom - 10 : innerHeight - 20))) el.scrollIntoView({ block: 'center' });
    if (ms === 1300) removeEventListener('pointerdown', touch, true);
  }, ms);
}
// A gold ring round one thing, until you tap it or a little while has passed. It's a style rule, so it survives the page being redrawn.
function ring(sel) {
  let el = $('#ring'); if (!el) { el = document.createElement('style'); el.id = 'ring'; document.head.appendChild(el); }
  clearTimeout(ringT); el.textContent = sel ? `:is(${sel}) { outline: 4px solid #f5c400; outline-offset: 2px; border-radius: 14px; }` : ''; S.ring = sel;
  if (sel) ringT = setTimeout(() => ring(null), 12000);
}
document.addEventListener('click', (e) => { if (S.ring && e.target.closest(S.ring)) ring(null); }, true);
function showMe(f) {
  const [go, ...sels] = SHOW[f.id] || [() => openSheet('build', { bk: f.keys[0] }), `#sheetBody .build-row[data-k="${f.keys[0]}"]`];
  closeProfile(); closeNestView(); overview.close(); if (S.sheet) closeSheet();
  if (f.id === 'badge') tried('badge'); // nothing to do there but look
  go(); const sel = sels.find((x) => document.querySelector(x)) || sels[0];
  ring(sel); reveal(sel);
}
// A picture of what it is, or its icon while the picture's being drawn.
const featPic = (f, size = 74) => { if (f.id === 'badge') return badgeSvg(0, size); const t = buildThumbs()[{ nest2: 'nest' }[f.id] || f.keys[0]]; return t ? `<img src="${t}" alt="">` : f.icon; };
// A new feature's card. Show me: takes you there. Later: put it aside, so the next one isn't kept waiting.
function showFeature(f, after) {
  const p = me(), box = document.createElement('div');
  box.className = 'lvlup feat';
  box.innerHTML = `<div class="lvlup-card" role="alertdialog" aria-modal="true" aria-labelledby="ftT" style="--c:${TEAMS[p?.team]?.color || '#e0a43a'}">
    <div class="lvlup-burst"><span>${featPic(f)}</span></div>
    <h3>New</h3><h2 id="ftT">${upFirst(f.name)}</h2>
    <p>${f.say}</p>
    <button class="go" data-show>Show me</button><button class="ghost" data-later>Later</button></div>`;
  let gone = false, looks = 0;
  const pic = setInterval(() => { const h = featPic(f); if (h !== f.icon || ++looks > 12) { clearInterval(pic); if (h !== f.icon) box.querySelector('.lvlup-burst span').innerHTML = h; } }, 700);
  box.addEventListener('click', (e) => {
    const show = e.target.closest('[data-show]'); if (gone || !(show || e.target.closest('[data-later]'))) return;
    gone = true; clearInterval(pic); if (!show) tried(f.keys[0]);
    box.classList.add('out'); setTimeout(() => { box.remove(); after(); if (show) showMe(f); }, 250);
  });
  document.body.appendChild(box);
  box.querySelector('[data-show]').focus();
}
// How to play: the basics, then every new thing you've been shown, so you can look back.
function howtoSheet() {
  const p = me(), L = levelOf(p.xp), next = nextFeature(p, L), got = ALL.filter((f) => isOpen(p, f, L));
  const row = (icon, name, say, extra = '') => `<div class="bld howto"><span class="ico" aria-hidden="true">${icon}</span><span class="txt"><b>${upFirst(name)}</b><small>${say}</small>${extra}</span></div>`;
  return `<div class="head" style="--c:${TEAMS[p.team].color}"><h2>How to play</h2><p>Everything you've unlocked so far, in a sentence each</p></div>
  <h3>The basics</h3>${STEPS.filter((x) => x.say).map((x) => row(x.icon, x.name, x.say)).join('')}${row(`<img src="assets/birds/${p.team}.webp" alt="" width="36">`, `Your own ${p.team}`, `Tap your character and it flies off to show you further round, scouts enemy outposts within ${PET.spy} m, and picks up the feathers and supplies close by. It can go every ${PET.everyMins} minutes.`)}
  ${foundAll(p) ? row(artPic('acorn', 34), 'Artifacts', 'Real places hide little treasures. Each kind of place has its own collection of six, and finishing one earns a title and something to show off.', '<button data-act="arts-open">Show me</button>') : ''}
  ${stepNow(p) ? '' : row('🏆', 'Weekly contest', 'Every town has a contest between the four teams, from Monday to Monday. Holding outposts, fighting, helping and exploring all score. Your best 3 areas count.', '<button data-act="con-open">Show me</button>')}
  ${got.length ? `<h3>What you can use now</h3>${got.map((f) => row(featPic(f, 36), f.name, f.say, `<small class="feat-where">${f.where}</small><button data-act="show-${f.id}">Show me</button>`)).join('')}` : ''}
  ${next ? `<p class="next-up">🔒 ${nextLine(next, p)}</p>` : ''}`;
}
// More nests, from the third on: not a new idea, so they open by level alone.
const unlockedAt = (L) => { const list = []; for (let c = 3; c < 30; c++) if (nestsUnlockLevel(c) === L) list.push(`nest number ${c}`); return list; };
function gainXp(n) {
  const p = me(); if (!p) return;
  const before = levelOf(p.xp);
  p.xp = (p.xp || 0) + n;
  const after = levelOf(p.xp);
  if (after > before) {
    const fresh = [], got = {};
    for (let L = before + 1; L <= after; L++) {
      fresh.push(...unlockedAt(L));
      for (const [k, v] of Object.entries(levelReward(L))) got[k] = (got[k] || 0) + v;
    }
    // the rewards go straight in, even past your storage limit
    for (const [k, v] of Object.entries(got)) if (k === 'feathers') p.feathers = (p.feathers || 0) + v; else p.res[k] = (p.res[k] || 0) + v;
    const say = fresh.length ? ` You can now use ${fresh.length > 1 ? fresh.slice(0, -1).join(', ') + ' and ' + fresh.at(-1) : fresh[0]}.` : '';
    log(`Level ${after}! ${Object.entries(got).map(([k, v]) => `+${fmt(v)} ${k === 'feathers' ? 'feathers' : RES_NAME[k].toLowerCase()}`).join(', ')}.${say}`, true); // quiet: the level-up screen says it
    try { navigator.vibrate?.([80, 60, 80]); } catch { /* */ }
    savePlayer(true); renderHud();
    queueLevelUp(after, got, fresh);
  }
}
// A level-up waits for the pop-up that's showing (or about to: what earned the XP is usually announced just after it), then
// goes next. If another is still waiting its turn, the two become one screen with everything from both.
function queueLevelUp(L, got, fresh) {
  const own = justTapped();
  setTimeout(() => {
    const up = popQueue.find((x) => x.levelUp && !x.shown), wait = up?.levelUp;
    if (wait) { up.own ||= own; wait.L = L; wait.fresh.push(...fresh); for (const [k, v] of Object.entries(got)) wait.got[k] = (wait.got[k] || 0) + v; return; }
    popQueue.splice(1, 0, { own, levelUp: { L, got: { ...got }, fresh: [...fresh] } });
    nextPop();
  }, 0);
}
// The level-up screen: what you got and what's new. after(): called once it's gone.
function showLevelUp(L, got, fresh, after) {
  const next = me() && nextFeature(me(), L);
  const box = document.createElement('div');
  box.className = 'lvlup';
  const color = TEAMS[me()?.team]?.color || '#e0a43a';
  box.innerHTML = `<div class="lvlup-card" role="alertdialog" aria-modal="true" aria-labelledby="lvT" style="--c:${color}">
    <div class="lvlup-burst"><span>${L}</span></div>
    <h2 id="lvT">Level ${L}!</h2>
    <h3>Rewards</h3>
    <div class="lvlup-rew">${Object.entries(got).map(([k, v]) => `<div>${k === 'feathers' ? `<span class="fth">${featherIcon(30)}</span>` : resIcon(k, 34)}<b>+${fmt(v)}</b><small>${k === 'feathers' ? 'Feathers' : RES_NAME[k]}</small></div>`).join('')}</div>
    ${fresh.length ? `<h3>New for you</h3><ul class="lvlup-new">${fresh.map((x) => `<li>🔓 ${x[0].toUpperCase() + x.slice(1)}</li>`).join('')}</ul>` : ''}
    ${next && L < next.level ? `<p class="feat-where">${upFirst(nextLine(next, me()))}</p>` : ''}
    <button class="go" data-ok>Collect</button></div>`;
  let gone = false;
  const done = () => { if (gone) return; gone = true; box.classList.add('out'); setTimeout(() => { box.remove(); after?.(); }, 250); };
  box.addEventListener('click', (e) => { if (e.target.closest('[data-ok]') || e.target === box) done(); });
  document.body.appendChild(box); sound('level');
  box.querySelector('[data-ok]').focus();
}
// How far down the top bar reaches (its rows wrap on narrow screens), so what sits below it can keep clear
new ResizeObserver(() => document.body.style.setProperty('--hud-h', `${Math.ceil($('.hud').getBoundingClientRect().bottom)}px`)).observe($('.hud'));
// Your character's face. While a new one is being drawn, the last one stays up.
let faceBusy = false, lastFace = null;
function myFace(color, look) {
  const pic = facePic(color, look);
  if (pic === null && !faceBusy) { faceBusy = true; drawFace(color, look).finally(() => { faceBusy = false; renderHud(); }); }
  if (pic) lastFace = pic;
  return pic === '' ? faceSvg(color, 50, look) : lastFace ? `<img src="${lastFace}" alt="">` : '';
}
function renderHud() {
  const p = me();
  if (!p) return;
  const color = TEAMS[p.team].color;
  const L = levelOf(p.xp), lo = 50 * (L - 1) ** 2, hi = 50 * L ** 2;
  const pct = Math.round(((p.xp || 0) - lo) / (hi - lo) * 100);
  const html = `<span class="face" style="border-color:${color}">${myFace(color, p.look)}<i style="background:${color}">${teamLogo(p.team, 18)}</i></span>
    <span class="who-txt"><b>${esc(p.name)}</b><span class="lv">Lvl. ${L}</span><span class="xp" role="img" aria-label="${pct}% of the way to level ${L + 1}"><i style="width:${pct}%"></i></span></span>`;
  if ($('#who')._html !== html) { $('#who').innerHTML = html; $('#who')._html = html; }
  const capR = storageCap(p);
  $('#res').innerHTML = RESOURCES.map((k) => `<span class="pill p-${k}${!dbg('unlimited') && ['wood', 'grain', 'stone'].includes(k) && (p.res[k] || 0) >= capR ? ' full' : ''}" aria-label="${RES_NAME[k]} ${fmt(p.res[k] || 0)}${!dbg('unlimited') && ['wood', 'grain', 'stone'].includes(k) && (p.res[k] || 0) >= capR ? ', full' : ''}">${resIcon(k, 20)}<b>${dbg('unlimited') ? '∞' : fmt(p.res[k] || 0)}</b></span>`).join('');
  $('#birdsBadge').textContent = homeBirds(p); $('#stashMark').hidden = !!lockedAt('convoy') || !fullStashes(p);
  const dd = dailyFor(p), left = dd.picks.length - dd.done.length + (p.treats || 0); // challenges to do, and prizes to pick
  $('#journalBadge').textContent = left > 0 ? left : '';
  const inc = incoming(), al = $('#alertChip');
  if (inc.length && !p.sawAttack) p.sawAttack = 1;
  showMenu(p);
  // a pop-up the first time each attack on you is seen (pigeons or players), tap to open what's under attack
  S.seenInc = S.seenInc || new Set();
  if (inc.some((a) => !S.seenInc.has(`${a.id}:${a.at}`))) for (const { a, odds } of ratedAttacks(p, inc)) {
    const k = `${a.id}:${a.at}`; if (S.seenInc.has(k)) continue; S.seenInc.add(k);
    const who = a.who === 'Pigeons' ? `${a.count} pigeons` : `${a.count} of ${a.who}'s birds`;
    pop({ warn: true, raid: a.at, lvl: odds.level, title: `Attack on ${a.name}!`, sub: `${who} land in ${timeLeft(a.at - now())}. ${{ hold: 'Your birds there should hold it.', even: 'It will be close. Send birds to help.', fall: odds.never ? 'Birds can\'t defend it.' : 'Send birds to help defend it.' }[odds.level]}`, icon: '⚠️', tap: tapDefence });
  }
  // new daily challenges: once a day, the first time the game is open after midnight
  { const d = dailyFor(p); if (!d.off && p.popDay !== d.day) { const first = !p.popDay; p.popDay = d.day; if (!first) pop({ title: 'New daily challenges!', sub: 'Three new challenges are ready. Tap to see them.', icon: '📖', tap: () => openSheet('journal') }); } }
  const atext = inc.length ? `⚠ ${inc.length} attack${inc.length > 1 ? 's' : ''} incoming · ${timeLeft(inc[0].at - now())}` : '';
  if (al.textContent !== atext) al.textContent = atext;
  al.hidden = !inc.length;
  { const cc = $('#campChip'), show = !!S.pos && !campNo(p) && !canReach(p, S.pos), say = campOf(p) ? '⛺ Move camp here' : '⛺ Set up camp'; if (cc.hidden === show) cc.hidden = !show; if (cc.textContent !== say) cc.textContent = say; }
  const db = $('#defenceBadge'), dtext = inc.length ? String(inc.length) : ''; if (db.textContent !== dtext) db.textContent = dtext;
  const bo = spawnBoost(p), bc = $('#boostChip'), btxt = bo.mult > 1 ? (bo.why === 'table' ? `${featherIcon(14)} ×${bo.mult} near a bird table` : `${featherIcon(14)} ×${bo.mult} for ${timeLeft(bo.until - Date.now())}`) : '';
  if (bc._html !== btxt) { bc.innerHTML = btxt; bc._html = btxt; }
  bc.hidden = !btxt;
  const flags = [dbg('fast') && 'fast time', dbg('rich') && 'rich', dbg('unlimited') && 'unlimited', dbg('seeAll') && 'see everything'].filter(Boolean);
  $('#mode').textContent = 'Test: ' + flags.join(' · '); $('#mode').hidden = !flags.length; // only shown while a test switch is on
  // the menu button carries the most urgent badge: attacks first, then today's challenges
  const mb = $('#menuBadge'), mtxt = inc.length ? '!' : left > 0 ? String(left) : '';
  if (mb.textContent !== mtxt) mb.textContent = mtxt;
  mb.classList.toggle('alarm', inc.length > 0);
}
function setTab(name) {
  document.querySelectorAll('.tabs button').forEach((b) => b.classList.toggle('on', b.dataset.tab === name));
}

let toastTimer;
swipeUp($('#toast'), () => { const el = $('#toast'); clearTimeout(toastTimer); el.style.transition = 'translate .2s, opacity .2s'; el.style.translate = '0 -90px'; el.style.opacity = 0; toastTimer = setTimeout(() => (el.hidden = true), 200); });
function toast(text) {
  const el = $('#toast');
  el.style.transition = el.style.translate = el.style.opacity = ''; // it may have been swiped away last time
  el.textContent = text; el.hidden = false;
  clearTimeout(toastTimer); toastTimer = setTimeout(() => (el.hidden = true), 4500);
}

// ---------- sheets ----------
const TAB_FOR = { nest: 'nest', birds: 'birds', dir: 'birds', defence: 'defence', journal: 'journal', teams: 'teams' };
function openSheet(kind, data = {}) {
  if (!me() && kind !== 'settings') { toast('Build your nest first: tap "Build my nest here" at the top.'); return; }
  if (kind !== 'nest' && kind !== 'settings') closeNestView();
  if (kind === 'teams' && S.store.shared) S.store.teamCounts().then((c) => { S.teamCounts = c; if (S.sheet?.kind === 'teams') refreshSheet(); }).catch(() => {});
  if (kind !== 'explore') overview.setTrip(null);
  if (kind !== 'flag') overview?.setFlag(null);
  if (kind === 'journal') tried('daily');
  if (kind === 'defence') { tried('defence'); tried('help'); }
  tester.saw(kind);
  S.sheet = { kind, ...data, count: data.count ?? null }; refreshSheet(); $('#sheet').hidden = false; $('#sheet .panel').scrollTop = 0; // always start at the top, not where the last page was left
  document.body.classList.add('sheet-open'); setTab(TAB_FOR[kind] || 'map');
  if (inTown()) overview.select(`${kind}:${data.id}`);
}
// Is the town map open? Cards then slide up over it, and it stays where it was underneath.
const inTown = () => document.body.classList.contains('in-town');
function closeSheet() { S.sheet = null; overview?.setTrip(null); overview?.setFlag(null); $('#sheet').hidden = true; document.body.classList.remove('sheet-open'); setTab(S.nv ? 'nest' : 'map'); if (S.nv) renderNestView(); if (inTown() && me()) { overview.select(null); overview.refresh(townData()); } }
$('#sheet').addEventListener('click', (e) => { if (e.target.id === 'sheet') closeSheet(); });
// Pull a page down from the top to close it.
{
  const panel = $('#sheet .panel'), frame = $('#sheetFrame'); let pull = null; // the sign pulls too, however far down you've scrolled
  let side = null; // swiping sideways between your outposts
  frame.addEventListener('touchstart', (e) => {
    side = S.sheet?.kind === 'outpost' && e.touches.length === 1 && !e.target.closest('input, textarea, .picker') ? { x: e.touches[0].clientX, y: e.touches[0].clientY } : null;
    const sign = e.target.closest('.tw-sign'); pull = (sign || panel.scrollTop <= 0) && e.touches.length === 1 && !e.target.closest('input, textarea, .picker') ? { y: e.touches[0].clientY, dy: 0, sign } : null;
  }, { passive: true });
  frame.addEventListener('touchend', (e) => {
    if (!side) return; const t = e.changedTouches[0], dx = t.clientX - side.x, dy = t.clientY - side.y; side = null;
    if (Math.abs(dx) > 70 && Math.abs(dx) > Math.abs(dy) * 1.6) { pull = null; frame.style.transform = ''; stepOutpost(dx < 0 ? 1 : -1); }
  });
  frame.addEventListener('touchmove', (e) => {
    if (!pull) return;
    if (side && Math.abs(e.touches[0].clientX - side.x) > Math.abs(e.touches[0].clientY - side.y)) { frame.style.transform = ''; return; } // sideways, not a pull
    pull.dy = e.touches[0].clientY - pull.y;
    if (pull.dy < 0 || (!pull.sign && panel.scrollTop > 0)) { pull = null; frame.style.transform = ''; return; }
    frame.style.transition = 'none'; frame.style.transform = `translateY(${Math.min(pull.dy, 400) * 0.8}px)`;
  }, { passive: true });
  frame.addEventListener('touchend', () => {
    if (!pull) return;
    const go = pull.dy > 90; pull = null;
    frame.style.transition = 'transform .18s ease-out';
    if (go) { frame.style.transform = 'translateY(100%)'; setTimeout(() => { closeSheet(); frame.style.transition = ''; frame.style.transform = ''; }, 170); }
    else frame.style.transform = '';
  });
}

function refreshSheet(fromTick = false) {
  if (S.nv) renderNestView();
  const s = S.sheet; if (!s) return;
  if (fromTick && s.kind === 'dir') return dirPaint();
  if (fromTick && !['birds', 'defence', 'outpost', 'journal', 'struct', 'camp', 'roost', 'mob', 'flock'].includes(s.kind)) return; // avoid redrawing forms every second
  const html = { sky: skySheet, roost: roostSheet, mob: mobSheet, flock: flockSheet, aviary: aviarySheet, kshop: kshopSheet, arts: artsSheet, contest: () => contest.sheet(S.sheet.area), season: () => season.sheet(), camp: campSheet, ambush: ambushSheet, scout: scoutSheet, outpost: outpostSheet, old: oldSheet, explore: () => exploreSheet() + guideRow({ lat: S.sheet.lat, lng: S.sheet.lng }), flag: flagSheet, stop: stopSheet, finds: findsSheet, nest: nestSheet, birds: birdsSheet, dir: dirSheet, defence: defenceSheet, settings: settingsSheet, journal: journalSheet, howto: howtoSheet, test: () => tester.sheet(), teams: teamsSheet, build: buildSheet, struct: () => (S.sheet.back ? `<div class="op-nav">${backBtn()}</div>` : "") + structSheet(), seed: seedSheet }[s.kind]();
  const body = $('#sheetBody'), spot = s.kind === 'outpost' ? outpostView(s.id) : s.kind === 'old' ? explored?.get(s.id) : null;
  body.parentElement.dataset.res = spot ? resOf(spot) : '';
  if (body._html === html) { landTimes(); return signTitle(); }
  // Anything you'd opened with More stays open when the page updates itself.
  const page = `${s.kind}:${s.id || ''}:${s.tab || ''}`, name = (d) => (d.querySelector('summary > b') || d.querySelector('summary'))?.textContent || '';
  const count = (list) => { const seen = {}; return list.map((d) => { const k = d.dataset.k || name(d); seen[k] = (seen[k] || 0) + 1; return [`${k}#${d.dataset.k ? 1 : seen[k]}`, d]; }); };
  const open = body._page === page ? new Map(count([...body.querySelectorAll('details')]).map(([k, d]) => [k, d.open])) : new Map();
  body._html = html; body._page = page; body.innerHTML = html;
  if (open.size) for (const [k, d] of count([...body.querySelectorAll('details')])) if (open.has(k)) d.open = open.get(k);
  landTimes();
  signTitle();
}
// The page's own heading goes up on the carved sign, on a ribbon in its colour, with your team's bird beside it:
// jumping and wide-eyed if an attack is coming, asleep on Defence when all's quiet.
function signTitle() {
  const head = $('#sheetBody .head'), h = head?.querySelector('h2'), sign = $('#sheetTitle'), bird = $('#sheetBird'), p = me(), html = h?.innerHTML || '', n = h?.textContent.trim().length || 0;
  $('#sheet').dataset.kind = S.sheet?.kind || '';
  if (sign._html !== html) { sign._html = html; sign.innerHTML = html; sign.className = 'tw-sign' + (n > 30 ? ' longer' : n > 15 ? ' long' : ''); }
  // A ribbon in a team's colour gets that team's pattern (it may not be your team's page). The banners are always yours.
  const c = head?.style.getPropertyValue('--c') || '', rib = teamLook(Object.keys(TEAMS).find((k) => TEAMS[k].color === c.trim())), yours = teamLook(p?.team), look = $('#sheetFrame').style;
  look.setProperty('--c', rib?.rib || c); look.setProperty('--pat', rib?.pat || 'none'); look.setProperty('--banner', yours?.banner || 'none');
  $('#sheet').dataset.team = p?.team || '';
  const mood = !p ? '' : incoming().length ? 'alarm' : S.sheet?.kind === 'defence' ? 'asleep' : '', key = (p?.team || '') + mood;
  if (bird._key !== key) { bird._key = key; bird.className = 'tw-bird ' + mood; bird.innerHTML = p ? `<img src="assets/birds/${p.team}${mood && '-' + mood}.webp" alt="" width="84" height="95">` + (mood === 'alarm' ? '<i>!</i>' : mood === 'asleep' ? '<i>z z</i>' : '') : ''; }
}
const photos = {}; // id -> undefined (not asked), 'loading', null (none) or a photo
function loadPhoto(id, tries = 0) {
  if (photos[id] !== undefined && photos[id] !== 'failed') return;
  const place = S.places[id] || outpostView(id);
  if (!place || id.startsWith('grid-')) { photos[id] = null; return; }
  if (!tries) photos[id] = 'loading';
  // The photo library is sometimes busy: show the drawing meanwhile, and try twice more by itself while the place is open.
  photoFor(place).then((ph) => { photos[id] = ph; }, (e) => {
    photos[id] = 'failed'; console.warn('No photo:', e?.message);
    if (tries < 2) setTimeout(() => { if (S.sheet?.kind === 'outpost' && S.sheet.id === id) loadPhoto(id, tries + 1); }, tries ? 15000 : 4000);
  }).finally(() => {
    if (S.sheet?.kind === 'outpost' && S.sheet.id === id) refreshSheet();
  });
}
const openOutpost = (id) => { loadPhoto(id); openSheet('outpost', { id }); };

function photoBlock(o, size = '') {
  const ph = photos[o.id];
  if (ph === 'loading') return `<div class="photo loading ${size}" aria-hidden="true"></div>`;
  if (ph && typeof ph === 'object') {
    const credit = `${ph.nearby ? 'Photo taken nearby' : 'Photo'}: ${esc(ph.author)}, ${esc(ph.licence)}`;
    return `<figure class="photo ${size}"><img src="${esc(ph.url)}" alt="Photo of ${esc(o.name)}" loading="lazy" referrerpolicy="no-referrer"><button class="ph-info" data-act="ph-info" aria-label="Photo credit">i</button><figcaption>${ph.link ? `<a href="${esc(ph.link)}" target="_blank" rel="noopener">${credit}</a>` : credit}</figcaption></figure>`;
  }
  return `<div class="photo drawn ${size}"><img src="assets/wild/${['stone', 'diamonds', 'wood'].includes(o.res) ? o.res : 'grain'}.webp" alt="" width="960" height="500" decoding="sync"></div>`; // no photo: a picture of what's mined there
}
// ---------- the nest as a 3D place ----------
// ---------- the Lookout Tower's bird's eye view ----------
// Climbing a nest's Lookout Tower shows the area round that nest from above, wherever you are. Pan anywhere within
// its view (wider at higher levels) and tap things to see them. Attacking still means walking there yourself.
function startLookout(nestId) {
  const p = me(), n = p?.nests.find((x) => x.id === nestId); if (!n) return;
  tried('lookout');
  lookFrom(n, lookoutView(n.buildings?.lookout), `Lookout · ${nestName(n, p.nests.indexOf(n))}`, n.camp ? 'your camp' : 'this nest');
}
function lookFrom(n, r, title, what, quiet = false) {
  overview.close();
  endRide(); closeNestView(); closeSheet();
  S.look = { centre: { lat: n.lat, lng: n.lng }, r };
  document.body.classList.add('in-look');
  $('#lookTitle').textContent = title;
  $('#lookSub').textContent = `You can see ${metres(r)} around ${what}${(me().trails || []).length ? ', and everywhere shaded that your scouts have been' : ''}. Drag to look around, tap things to see them.`;
  map.setTrails(me().trails || []);
  $('#lookBar').hidden = false;
  followMe = false; map.setLocked(false);
  map.setView([n.lat, n.lng], r > 1500 ? 15 : 16);
  map.map.easeTo({ pitch: 35, bearing: 0, duration: 700 });
  map.setRange(n.lat, n.lng, r, '#ffd36b');
  S.store.setArea(S.look.centre);
  if (!S.placesCentre || distance(S.placesCentre, n) > 1000) loadPlaces(n, quiet, quiet);
  renderMarkers();
  if (!lookBound) {
    lookBound = true;
    // Keep the view within the tower's sight, or over ground your scouts have flown over.
    map.map.on('moveend', () => {
      if (!S.look || S.look.ride) return;
      const c = map.map.getCenter(), at = { lat: c.lat, lng: c.lng }, d = distance(S.look.centre, at);
      let gap = d - S.look.r, k = S.look.r / d, back = { lat: S.look.centre.lat + (at.lat - S.look.centre.lat) * k, lng: S.look.centre.lng + (at.lng - S.look.centre.lng) * k };
      for (const tr of me()?.trails || []) { const g = trailGap(tr, at); if (g.gap < gap) { gap = g.gap; back = g.at; } }
      if (gap <= 1) { if (S.placesCentre && distance(S.placesCentre, at) > 1500) loadPlaces(at, true, true); return; }
      map.map.easeTo({ center: [back.lng, back.lat], duration: 300 });
    });
  }
}
let lookBound = false;
// Look round where one of your scouts has been.
function lookTrail(id) {
  const tr = (me()?.trails || []).find((x) => x.id === id); if (!tr) return toast('That was too long ago: what your scout saw has gone out of date.');
  lookFrom(trailEnd(tr), tr.full ? spotR(tr) : pathR(tr), `Scouted · ${tr.name}`, 'here');
}
// Fly with a scout: the camera stays on it, looking the way it's going, and you see what it sees as it sees it.
// Fly along with any of your own birds. A scout is known by its trail, which it keeps on the way home.
const rideKey = (f) => f.scout?.trail || f.id;
const ridden = (p) => (S.look?.ride && (p?.flights || []).find((x) => rideKey(x) === S.look.ride)) || null;
function startRide(id) {
  const p = me(), f = (p?.flights || []).find((x) => x.id === id); if (!f) return toast('Those birds have landed.');
  const tr = trailOf(p, f), at = flightAt(f, now());
  overview.close(); closeProfile(); closeNestView(); closeSheet();
  S.look = { centre: { lat: at.lat, lng: at.lng }, r: 0, ride: rideKey(f), to: f.toPos, haul: f.purpose === 'haul' };
  document.body.classList.add('in-look', 'in-ride');
  $('#lookBar').hidden = false;
  followMe = false;
  map.setView([at.lat, at.lng], 17); map.setLocked(true);
  let last = at;
  map.ride(() => {
    const g = ridden(me());
    if (!g) return last;
    const t = now(), a = flightAt(g, t), b = flightAt(g, t + 1000 / speed()), ky = 110540, kx = 111320 * Math.cos((a.lat * Math.PI) / 180);
    const dx = (b.lng - a.lng) * kx, dy = (b.lat - a.lat) * ky;
    return (last = { lat: a.lat, lng: a.lng, heading: Math.hypot(dx, dy) > 0.5 ? (Math.atan2(dx, dy) * 180) / Math.PI : last.heading });
  });
  if (tr) map.setTrails(p.trails);
  rideTick(p, now());
}
function endRide() { if (S.look?.ride) { map.ride(null); document.body.classList.remove('in-ride'); } }
// Every second while you're flying with your birds: load what's ahead, and come back to you a moment after they land.
// A convoy is followed there and back. Only scouts show what they pass: with other birds you see what you'd see anyway.
function rideTick(p, t) {
  if (!S.look?.ride) return;
  let f = ridden(p);
  if (!f && S.look.haul) {
    f = (p.flights || []).find((x) => x.purpose === 'return' && t - x.depart < 10000 && distance(x.from, S.look.to) < 5);
    if (f) { S.look.ride = f.id; S.look.haul = false; S.look.gone = 0; }
  }
  if (!f) {
    S.look.gone ||= performance.now(); $('#lookSub').textContent = 'Landed.';
    if (performance.now() - S.look.gone > 3000) endLookout();
    return;
  }
  const at = flightAt(f, t); S.look.centre = { lat: at.lat, lng: at.lng };
  const title = f.scout ? '🔭 Flying with your scout' : flightTitle(p, f).join(' '), lt = $('#lookTitle'); if (lt._html !== title) { lt.innerHTML = title; lt._html = title; }
  $('#lookSub').textContent = `${f.scout ? scoutStatus(f) : `${f.count} bird${f.count === 1 ? '' : 's'}, landing ${f.arrive - t < 60e3 ? 'any moment' : 'in ' + timeLeft(f.arrive - t)}`}. Drag to look round, tap things to see them.`;
  if (f.scout) map.setRange(at.lat, at.lng, t >= f.scout.cFrom && t <= f.scout.cTo ? SCOUTS.circleR * (f.scout.sight || 1) : pathR(f.scout), '#ffd36b');
  S.store.setArea(S.look.centre);
  if (!S.placesCentre || distance(S.placesCentre, at) > 1500) loadPlaces(at, true, true);
}
function endLookout() {
  if (!S.look) return;
  endRide(); map.setTrails([]);
  S.look = null; S.kb = null;
  document.body.classList.remove('in-look', 'in-king'); $('#lookBar').hidden = true;
  map.setLocked(!dbg('freeCam'), true); followMe = true;
  if (S.pos) {
    { const a = shownPos(S.pos); map.setView([a.lat, a.lng], 17); }
    map.setReach(S.pos.lat, S.pos.lng, RANGE.outpostAttack);
    S.store.setArea(S.pos);
    if (!S.placesCentre || distance(S.placesCentre, S.pos) > 1000) loadPlaces(S.pos);
  }
  renderMarkers();
}
$('#lookBack').onclick = () => endLookout();

function openNest(id) {
  tester.saw('nest');
  const p = me(); if (!p) return;
  overview.close(); endLookout();
  closeSheet();
  const n = p.nests.find((x) => x.id === id) || (S.nv && p.nests.find((x) => x.id === S.nv.nest)) || (S.pos ? nearestNest(p, S.pos).nest : p.nests.find((x) => x.main) || p.nests[0]);
  S.nv = { nest: n.id, sel: nvSel(p, n, S.nv) || (!n.camp && ['nest', 'raise'].includes(stepNow(p)?.id) ? 'nest' : null) }; // First steps: straight to the button you need
  $('#nestView').hidden = false; document.body.classList.add('in-nest'); $('#nestView canvas').after(sky.canvas); map.world.paused = true;
  if (!nestScene) {
    nestScene = new NestScene($('#nestView'));
    nestScene.onPick = (k) => { if (S.nv.deco) { S.nv.deco.pick = k?.startsWith('statue') ? 'statue' : k; S.nv.deco.move = false; return renderNestView(); } if (k === 'aviary' || k === 'kshop') return openSheet(k); // a Royal Perch, or the Pigeon King's statue
      S.nv.sel = k; S.nv.list = false; if (k) nvTapped(); renderNestView(); };
    nestScene.onMoved = (x, z, near) => { const p = me(), id = S.nv?.deco?.pick, n = decorNest(p); if (!id || !n) return; editDecor(p, n, ({ at }) => { at[id] = [x, z]; }); if (near) toast('It doesn\'t fit there, so it\'s in the nearest spot that\'s free.'); savePlayer(true); renderNestView(); };
    nestScene.setShadows(S.settings.shadows !== false);
    if (lastLight) nestScene.setLighting(lastLight);
  }
  renderNestView(); nestScene.start(); setTab('nest');
}
// What stays picked when the page changes to another nest: the camp's buildings aren't a nest's.
const nvSel = (p, n, nv) => (nv?.sel === 'nest' || !!p.nests.find((x) => x.id === nv?.nest)?.camp === !!n.camp ? nv?.sel || null : null);
// Your camp's page, or how camps work if you haven't set one up. With the tent's card open if you could move it here.
function openCamp() {
  const p = me(), c = p && campOf(p); if (!c) return openSheet('camp');
  openNest(c.id); if (!campNo(p)) { S.nv.sel = 'nest'; renderNestView(); }
}
function closeNestView() {
  if (!S.nv) return;
  S.nv = null; $('#nestView').hidden = true; document.body.classList.remove('in-nest'); document.body.append(sky.canvas); nestScene?.destroy(); nestScene = null; $('#nestView .nv-labels')._html = null;
  map.world.paused = false; map.map.triggerRepaint(); // start the map drawing again (above: the scene empties the labels, so they're drawn again next time)
}
const NV_NAMES = { nest: 'Nest', ...Object.fromEntries(Object.entries(BUILDINGS).map(([k, b]) => [k, b.name])) }; // keepsakes live on the profile and the Migration Tree, not in the nest
const CAMP_NAMES = { nest: 'Tent', ...Object.fromEntries(Object.entries(CAMP_KIT).map(([k, b]) => [k, b.name])) };
// ---------- expeditions (Migration Tree) ----------
const slotsNow = (p, lvl) => slotsFor(lvl) + setBonus(p, 'slots');
const expOf = (p, n) => (p.expeditions || []).filter((e) => e.nest === n.id);
function expCard(p, n) {
  const lvl = n.buildings.signal || 1, out = expOf(p, n), ready = out.filter((e) => now() >= e.end).length;
  const open = ROUTES.filter((r) => routeOpen(r, lvl)).length;
  const next = [[4, 'a second expedition at once'], [7, 'a third expedition at once']].find(([l]) => l > lvl);
  const nextRoute = ROUTES.find((r) => !routeOpen(r, lvl));
  return `<p class="note">${open} of ${ROUTES.length} regions open · ${out.length} of ${slotsNow(p, lvl)} expeditions out${ready ? ` · <b>${ready} back!</b>` : ''}.
    ${nextRoute ? `Level ${nextRoute.unlock} opens ${nextRoute.name}.` : ''} ${next ? `Level ${next[0]} gives ${next[1]}.` : ''}</p>
    <button class="go" data-act="exp-open">Open expeditions${ready ? ` (${ready} back)` : ''}</button>`;
}
// ---------- your profile: your character up close, how they look, your stats and progress ----------
let personView = null;
function openProfile(tab = 'stats') {
  tester.saw('profile');
  const p = me(); if (!p) return;
  overview.close(); closeSheet(); closeNestView();
  S.prof = { tab, cat: 'you' };
  $('#profile').hidden = false;
  if (!personView) personView = new PersonView($('#profile canvas'));
  wrShow(p, tab === 'look' ? S.prof : {});
  renderProfile();
}
function closeProfile() {
  if (!S.prof) return;
  S.prof = null; $('#profile').hidden = true;
  personView?.destroy(); personView = null;
  const c = $('#profile canvas'); c.replaceWith(c.cloneNode(false)); // a fresh canvas next time
}
function profileStats(p) {
  const st = p.stats || {}, km = (st.walk || 0) / 1000;
  const won = wins(p), lost = (st.lost || 0) + (st.outpostsLost || 0), open = S.prof?.feat;
  // Each total has five tiers (feats.js): the ring round its picture shows which you have. Tap one to see them all.
  const tile = (k, n, label) => {
    const f = FEATS[k], { n: have, i, next } = featOf(p, k), unit = f.unit || '';
    return `<button class="pt${open === k ? ' on' : ''}" data-act="feat-${k}" aria-expanded="${open === k}">${featRing(k, i)}<b>${n}</b><small>${label}</small>
      <span class="pt-to">${featBar(have, next)}<small>${next ? `${big(have)} of ${big(next)}${unit}` : 'Top tier'}</small></span></button>${open === k ? featCard(p, k) : ''}`;
  };
  return `${artLink(p)}${aviaryCard(p)}${kshopCard(p)}<div class="pgrid">
    ${tile('walk', km < 10 ? km.toFixed(1) + ' km' : big(km) + ' km', 'walked')}
    ${tile('visit', big(st.visit || 0), 'outposts visited')}
    ${tile('take', big(st.take || 0), 'outposts taken')}
    ${tile('won', `${big(won)}–${big(lost)}`, 'battles won–lost')}
    ${tile('raid', big(st.raid || 0), 'rival builds knocked down')}
    ${tile('defend', big(st.defend || 0), 'attacks fought off')}
    ${tile('help', big(st.help || 0), 'calls for help answered')}
    ${tile('raise', big(st.raise || 0), 'birds raised')}
    ${tile('feathers', big(st.feathers || 0), 'feathers collected')}
    ${tile('forage', big(st.forage || 0), 'forage spots gathered')}
    ${tile('hauled', big(st.hauled || 0), 'brought home by convoys')}
    ${tile('ambushes', big(st.ambushes || 0), 'ambushes sprung')}
    ${tile('build', big(st.build || 0), 'things built')}
    ${tile('exp', `${big(p.expDone || 0)}`, `expeditions back${st.expFailed ? ` · ${st.expFailed} went wrong` : ''}`)}
    ${FEATS.crown.of(p) ? tile('crown', big(FEATS.crown.of(p)), 'Pigeon Kings beaten in person') : ''}
    <div class="pt"><span class="feat-ic">🕊️</span><b>${big(st.birdsLost || 0)}</b><small>birds lost in battle</small></div>
  </div><p class="note">Tap one to see its badges. Counted since profiles were added, so older play isn't included.</p>`;
}
const big = (n) => (n >= 1e6 ? `${+(n / 1e6).toFixed(1)}m` : fmt(n).replace('.0k', 'k')); // 5,000, 25k, 2m
const featRing = (k, i) => `<span class="feat-ic${i >= 0 ? ` ft${i}` : ''}">${k === 'feathers' ? featherIcon(26) : FEATS[k].icon}${i >= 0 ? `<em>${FEAT_TIERS[i].name}</em>` : ''}</span>`;
const featBar = (n, next) => `<span class="pbar"><i style="width:${next ? Math.min(100, Math.floor((n / next) * 100)) : 100}%"></i></span>`;
function featCard(p, k) {
  const f = FEATS[k], { i } = featOf(p, k);
  return `<div class="feat-card"><b>${f.name}</b><ul>${FEAT_TIERS.map((t, n) => `<li class="${n <= i ? 'got' : ''}"><i class="ft${n}">${n <= i ? '✓' : ''}</i><span><b>${t.name}</b><small>${big(f.at[n])}${f.unit || ''}${titleAt(k, n) ? ` · title: ${titleAt(k, n)}` : ''}</small></span>
    <span class="feat-r">${Object.entries(t.r).map(([r, v]) => `${resIcon(r, 16)}${v}`).join(' ')}</span></li>`).join('')}</ul></div>`;
}
// Pay for any tiers just reached. Several at once (such as the first time, for everything you'd already done) share one pop-up.
function featTick(p) {
  const got = claimFeats(p); if (!got.length) return;
  const r = {}; for (const { i } of got) for (const [k, v] of Object.entries(FEAT_TIERS[i].r)) r[k] = (r[k] || 0) + v;
  for (const { k, i } of got) log(`${FEAT_TIERS[i].name} badge: ${FEATS[k].name.toLowerCase()}, ${big(FEATS[k].at[i])}${FEATS[k].unit || ''}.`, true);
  const top = got[got.length - 1], titles = got.filter((x) => x.title), wear = titles.length ? ` You can wear ${titles.length > 1 ? `${titles.length} new titles` : `the title ${titles[0].title}`}: see Customise.` : '';
  giveReward(r); pop({ title: got.length > 1 ? `${got.length} profile badges!` : `${FEAT_TIERS[top.i].name} badge!`, sub: (got.length > 1 ? 'For everything you\'ve done so far.' : `${FEATS[top.k].name}: ${big(FEATS[top.k].at[top.i])}${FEATS[top.k].unit || ''}.`) + wear, r, icon: featRing(top.k, top.i), tap: () => openProfile() });
  savePlayer(true); if (S.prof?.tab === 'stats') renderProfile();
}
// How to play, in Settings and at the top of your progress.
const howLink = () => `<button class="def-link" data-act="howto"><span class="ui-ic">${viewIcon('howto', 22)}</span><span><b>How to play</b><small>What everything does, in a sentence each</small></span><i>›</i></button>`;
function profileProgress(p) {
  const L = levelOf(p.xp), lo = 50 * (L - 1) ** 2, hi = 50 * L ** 2, pct = Math.round(((p.xp || 0) - lo) / (hi - lo) * 100);
  const badges = Object.entries(p.badges || {}).map(([id, b]) => ({ id, ...b, t: badgeTier(b.pts) })).filter((b) => b.t.i >= 0).sort((a, b) => b.pts - a.pts);
  const tierCount = BADGE_TIERS.map((t, i) => badges.filter((b) => b.t.i === i).length);
  const own = p.keepsakes || {}, keepHave = ROUTES.reduce((a, r) => a + r.keepsakes.filter(([id]) => own[id]).length, 0), keepTotal = ROUTES.reduce((a, r) => a + r.keepsakes.length, 0);
  const held = Object.values(S.outposts).filter((o) => o.owner === p.id).length;
  const bestTree = Math.max(...p.nests.map((n) => n.buildings.signal || 1)), regions = ROUTES.filter((r) => routeOpen(r, bestTree)).length;
  const bar = (k) => `<span class="pbar"><i style="width:${Math.round(k * 100)}%"></i></span>`;
  return `<div class="prog">${howLink()}
    <div class="pr"><b>Player level ${L}</b><small>${fmt(p.xp || 0)} XP · ${fmt(hi - (p.xp || 0))} to level ${L + 1}</small>${bar(pct / 100)}</div>
    <div class="pr"><b>Nests</b><small>${realNests(p).length} nest${realNests(p).length === 1 ? '' : 's'} · highest level ${Math.max(...p.nests.map((n) => n.level))} of ${MAX_LEVEL} · ${birdsTotal(p)} of ${birdCap(p)} birds</small></div>
    <div class="pr"><b>Outposts</b><small>${held} held right now</small></div>
    ${lockedAt('badge') ? '' : `<div class="pr pr-badges"><b>Outpost badges</b><small>${BADGE_TIERS.map((t, i) => `${badgeSvg(i, 18)} ${tierCount[i]} ${t.name}`).join(' · ')}</small>
      ${badges.length ? `<ul class="badges">${badges.slice(0, S.prof?.allBadges ? 200 : 8).map((b) => `<li>${badgeSvg(b.t.i, 30)}<span>${b.lat != null || outpostView(b.id) ? placeLink({ k: 'o', id: b.id, n: b.name, lat: b.lat, lng: b.lng, res: b.res }, b.name || 'Outpost') : `<b>${esc(b.name || 'Outpost')}</b>`}<small>${b.t.tier.name}${b.t.next ? ` · ${Math.floor(b.pts)} of ${b.t.next.at} to ${b.t.next.name}` : ' · top badge'}</small></span></li>`).join('')}</ul>${badges.length > 8 && !S.prof?.allBadges ? `<button class="ghost" data-act="prof-badges">Show all ${badges.length}</button>` : ''}` : '<small>Spend time at outposts to earn badges. Your first one comes at 100 points.</small>'}</div>`}
    ${lockedAt('signal') ? '' : `<div class="pr"><b>Keepsakes</b><small>${keepHave} of ${keepTotal} found · ${regions} of ${ROUTES.length} regions open</small>${bar(keepHave / keepTotal)}
      <div class="ks-rows">${ROUTES.map((r) => `<div class="ks-row" style="--c:${r.color}"><b>${esc(r.name)}</b><span>${r.keepsakes.map(([id, name, icon]) => (own[id] ? `<i title="${esc(name)}">${icon}</i>` : '<i class="gap">?</i>')).join('')}</span></div>`).join('')}</div></div>`}
  </div>`;
}
// ---- the wardrobe and decorating your nests (wardrobe.js) ----
// Which parts of the game are open, so nothing's shown from a place you can't get to yet.
const itemsOpen = (p) => ({ t: now(), trips: !lockedAt('signal'), king: !!(coinsOf(p) || pretendOf(p) || statueTier(p) || COIN_ITEMS.some((x) => owns(p, x.kind, x.id))), season: season.on()?.id });
// Pictures still to be drawn, a few at a time so the page never freezes, and shown as they come.
let wrBusy = false;
function wrDraw(p, looks, things) {
  if (wrBusy) return;
  const color = TEAMS[p.team].color, l = looks.filter((x) => personThumb(color, x) == null).slice(0, 4), d = things.filter((x) => !structThumbsReady([x], p.team, color)).slice(0, 4);
  if (!l.length && !d.length) return;
  wrBusy = true;
  Promise.all([l.length && personThumbs(color, l), d.length && structThumbs(d, p.team, color)]).then(() => true, () => false).then((ok) => { wrBusy = false; if (!ok) return; if (S.prof?.tab === 'look') renderProfile(); if (S.nv?.deco) renderNestView(); });
}
const lookPic = (p, k, v) => (k === 'fit' ? { ...cleanLook(v), view: 'fit' } : WORN[k] ? kshopLook(p, { kind: k, id: v }) : { ...cleanLook(p.look), hat: 'none', pack: 'none', hood: 'down', [k]: v, view: k === 'body' ? 'fit' : 'hat' });
function profileLook(p, x) {
  const color = TEAMS[p.team].color, want = [], on = itemsOpen(p);
  const pic = (k, v) => { const l = lookPic(p, k, v), got = personThumb(color, l); if (got == null) want.push(l); return got || ''; };
  const html = wardrobePage(p, x, { pic, on, titles: titlesOf(p), worn: titleOf(p), nest: decorOpen(p) });
  wrDraw(p, want, []);
  return html;
}
const wrShow = (p, x) => { personView?.show(TEAMS[p.team].color, x.try ? { ...p.look, [x.try[0]]: x.try[1] } : p.look); personView?.focus({ hat: 'head', hair: 'head', pack: 'back' }[x.cat]); };
function wrAct(p, act) {
  const x = S.prof, [, does, a, b] = act.split('-'), wore = () => { x.try = null; wrShow(p, x); savePlayer(true); renderHud(); if (S.pos) setPos(S.pos); renderProfile(); };
  if (does === 'go') return itemGo(p, a);
  if (does === 'cat') { if (a === 'nest') return openDecor(); x.cat = a; x.try = null; x.bin = false; wrShow(p, x); renderProfile(); $('#profile .prof-panel').scrollTop = 0; return; }
  if (does === 'off') { x.try = null; wrShow(p, x); return renderProfile(); }
  if (does === 'bin') { x.bin = !x.bin; return renderProfile(); }
  if (does === 'set') {
    const v = LOOKS[a]?.[+b]; if (v === undefined) return;
    if (WORN[a] && !hasItem(p, a, v)) { x.try = [a, v]; wrShow(p, x); return renderProfile(); }
    p.look = { ...(p.look || {}), [a]: v }; return wore();
  }
  if (does === 'save') { const k = SLOTS.find((q) => !p.outfits?.[q]); if (!k) return; p.outfits = { ...p.outfits, [k]: cleanLook(fullLook(p.look)) }; savePlayer(true); return renderProfile(); }
  if (does === 'fit' && p.outfits?.[a]) {
    if (x.bin) { p.outfits = { ...p.outfits }; delete p.outfits[a]; if (!Object.keys(p.outfits).length) x.bin = false; savePlayer(true); return renderProfile(); }
    p.look = wearable(p, cleanLook(p.outfits[a])); return wore();
  }
}
// To wherever something is earned or sold.
function itemGo(p, to) {
  if (to === 'friends') { if (S.prof) { S.prof.tab = 'friends'; S.prof.try = null; wrShow(p, { ...S.prof, cat: null }); return renderProfile(); } return openProfile('friends'); }
  closeProfile(); if (S.nv) S.nv.deco = null;
  if (to === 'arts') return openArts('prizes');
  if (to === 'season') return openSheet('season', {});
  if (to === 'kshop') return openSheet('kshop');
  if (to === 'shop') { openExp(selNest(p).id); S.exp.tab = 'shop'; renderExp(); }
}
const tentThing = (id) => ({ kind: 'coin-' + id, make: () => tentPic(me().team, TEAMS[me().team].color, id === 'plain' ? undefined : id) }), decorThing = (id) => ({ kind: 'coin-' + id, make: () => decorModel(id) });
// The button to decorate waits until there's something to put out, or you've settled in.
const decorOpen = (p, camp) => itemsOf(p, camp ? 'tent' : 'decor', itemsOpen(p)).mine.length > (camp ? 1 : 0) || (!camp && levelOf(p.xp) >= 5);
function openDecor() { const p = me(); closeProfile(); openNest((realNests(p).find((n) => n.id === S.nv?.nest) || realNests(p)[0])?.id); if (S.nv) { S.nv.sel = null; S.nv.deco = {}; settleDecor(p, decorNest(p)); renderNestView(); } }
function decorCard(p, n, head) {
  const color = TEAMS[p.team].color, want = [];
  const pic = (kind, id) => { const t = kind === 'tent' ? tentThing(id) : decorThing(id === 'statue' ? 'statue' + (statueTier(p) || 1) : id), got = structThumbsReady([t], p.team, color)?.[t.kind]; if (got == null) want.push(t); return got || ''; };
  const html = decorPage(p, S.nv.deco, { camp: !!n.camp, ...layoutOf(p, n), many: realNests(p).length > 1, alike: allAlike(p), pic, on: itemsOpen(p), head }); wrDraw(p, [], want); return html;
}
const seeDecor = (p, id) => nestScene?.lookAt(decorKey(p, id), $('#nestView .nv-card').getBoundingClientRect().top);
// The nest you're decorating, or nothing at your travel camp.
const decorNest = (p) => { const n = p.nests.find((x) => x.id === S.nv?.nest) || selNest(p); return n && !n.camp ? n : null; };
// Changes one nest's layout. From then on it's that nest's own, unless it's your only one. last: as for settleDecor.
function editDecor(p, n, change, last) { const l = structuredClone(layoutOf(p, n)); change(l); setLayout(p, n, l, realNests(p).length > 1); settleDecor(p, n, last); }
async function decoAct(p, act) {
  const d = S.nv?.deco, [, does, id] = act.split('-'), n = decorNest(p), camp = !n;
  if (does === 'open') { S.nv.sel = null; S.nv.list = false; S.nv.deco = {}; if (!camp) settleDecor(p, n); return renderNestView(); }
  if (!d) return;
  const mine = itemsOf(p, camp ? 'tent' : 'decor', itemsOpen(p)).mine;
  if (does === 'move') { d.move = true; renderNestView(); return seeDecor(p, d.pick); }
  if (does === 'done') { d.move = false; renderNestView(); return seeDecor(p, d.pick); }
  if (does === 'home') { editDecor(p, n, ({ at }) => { delete at[id]; }, id); if (layoutOf(p, n).at[id]) toast('Something else is in its usual spot, so it\'s as close as it fits.'); }
  else if (does === 'reset') { editDecor(p, n, (l) => { l.at = {}; }); }
  else if (does === 'all' || does === 'clear') { editDecor(p, n, ({ off }) => { for (const k of mine) off[k] = does === 'clear'; }); d.pick = null; }
  else if (does === 'copy') {
    if (!(await askChoice({ title: 'Use this layout everywhere?', text: `All your other nests will look like ${nestName(n, p.nests.indexOf(n))}. It replaces how they're decorated now.`, buttons: [{ label: 'Use it everywhere', value: true, cls: 'go' }, { label: 'Cancel', value: false }] }))) return;
    const q = me(), m = q?.nests.find((x) => x.id === n.id); if (!m || !S.nv) return; // your save may have been refreshed while you were deciding
    shareLayout(q, m); savePlayer(true); toast('All your nests look like this now.'); return renderNestView();
  }
  else {
    d.pick = id;
    if (mine.includes(id)) { if (camp) { if (id === 'plain') delete p.tent; else p.tent = id; renderMarkers(); } else if (does === 'flip' || layoutOf(p, n).off[id]) editDecor(p, n, ({ off }) => { off[id] = !off[id]; }, id); } // a tap on one that's out just picks it, to move or put away
    else if (!camp && !layOut([...decorOut(p, n), decorKey(p, id)], layoutOf(p, n).at, decorKey(p, id))[decorKey(p, id)]) toast('There\'s no room to show it. Put something away first.');
  }
  savePlayer(true); renderNestView(); if (!camp && d.pick) seeDecor(p, d.pick);
}
// Gives everything that's out a spot, and remembers any that had to make way, so nothing shifts by itself later. last: what was just put out, which makes
// way for the rest. Anything there's truly no room for is put away.
function settleDecor(p, n, last) {
  const { off, at } = structuredClone(layoutOf(p, n)), was = JSON.stringify([off, at]), ids = decorOut(p, n), spots = layOut(ids, at, last && decorKey(p, last)), full = [];
  for (const k of ids) {
    const id = k.startsWith('statue') ? 'statue' : k, q = spots[k];
    if (!q) { off[id] = true; full.push(id); } else if (!atHome(k, q)) at[id] = q; else delete at[id];
  }
  if (JSON.stringify([off, at]) !== was) setLayout(p, n, { off, at });
  if (full.length) toast(full.length > 1 ? `There's no room for ${full.length} of them, so they're put away.` : 'There\'s no room for it. Move something or put something away first.');
}
const decorKey = (p, id) => (id === 'statue' ? 'statue' + (statueTier(p) || 1) : id);
function renderProfile() {
  const p = me(), x = S.prof; if (!p || !x) return;
  const team = TEAMS[p.team], L = levelOf(p.xp);
  $('#profile .prof-sub').textContent = `${team.name} team`;
  const looking = x.tab === 'look', pan = $('#profile .prof-panel'), at = pan.scrollTop, along = $('#profile .wr-cats')?.scrollLeft || 0; $('#profile').classList.toggle('looking', looking); // the wardrobe keeps your character in view while you scroll
  $('#profile .prof-id').innerHTML = looking && x.cat !== 'title' ? tryBar(p, x, itemsOpen(p)) : `<b>${esc(p.name)}</b>${titleOf(p) ? `<em>${titleOf(p)}</em>` : ''}<span style="background:${team.color}">${teamLogo(p.team, 16)} ${team.name} · Level ${L}</span>`;
  $('#profile .prof-tabs').innerHTML = ['stats', 'progress', 'look', 'friends'].map((t) => `<button class="${x.tab === t ? 'on' : ''}" data-act="prof-${t}">${{ stats: 'Stats', progress: 'Progress', look: 'Customise', friends: 'Friends' }[t]}${t === 'friends' && giftsWaiting(p) ? ` <i class="inv-dot">${giftsWaiting(p)}</i>` : ''}</button>`).join('');
  pan.innerHTML = x.tab === 'friends' ? invites.page(p) : x.tab === 'look' ? profileLook(p, x) : x.tab === 'progress' ? profileProgress(p) : profileStats(p);
  if (looking) { pan.scrollTop = at; const c = pan.querySelector('.wr-cats'), b = c?.querySelector('.on'); if (c) { c.scrollLeft = along; if (b.offsetLeft < c.scrollLeft || b.offsetLeft + b.offsetWidth > c.scrollLeft + c.clientWidth) c.scrollLeft = b.offsetLeft - 60; } }
}
$('#profile').addEventListener('click', (e) => {
  const b = e.target.closest('[data-act]'); if (!b) return;
  const act = b.dataset.act, p = me();
  if (act.startsWith('inv-')) return invites.act(act.slice(4));
  if (act === 'arts-open') return openArts();
  if (act === 'place') { const ref = JSON.parse(b.dataset.ref); closeProfile(); return openPlace(ref, null); }
  if (act === 'howto') { closeProfile(); return openSheet('howto'); }
  if (act === 'royal-open' || act === 'kshop-open') { closeProfile(); return openSheet(act === 'royal-open' ? 'aviary' : 'kshop'); }
  if (act === 'prof-badges') { S.prof.allBadges = true; return renderProfile(); }
  if (act.startsWith('prof-')) { const was = S.prof.tab === 'look'; S.prof.tab = act.slice(5); S.prof.try = null; if (was || S.prof.tab === 'look') wrShow(p, S.prof.tab === 'look' ? S.prof : {}); $('#profile .prof-panel').scrollTop = 0; return renderProfile(); }
  if (act.startsWith('wr-')) return wrAct(p, act);
  if (act.startsWith('feat-')) { const k = act.slice(5); S.prof.feat = S.prof.feat === k ? null : k; return renderProfile(); }
  if (act.startsWith('title-')) { p.title = titlesOf(p)[act.slice(6) - 1] || 'none'; savePlayer(true); return renderProfile(); }
});
$('#profClose').onclick = closeProfile;
$('#who').onclick = () => openProfile();
function expButton(p, n) {
  const lvl = n.buildings.signal || 1, out = expOf(p, n), ready = out.filter((e) => now() >= e.end).length;
  return `<button class="go" data-act="exp-open">Expeditions${ready ? ` · ${ready} back!` : ''}<small>${out.some((e) => asking(e, now())) ? 'A flock has a question for you' : `${out.length} of ${slotsNow(p, lvl)} out`}</small></button>`;
}
function openExp(nestId) {
  tester.saw('expeditions');
  S.exp = { nest: nestId, dest: null, trip: null, mission: 0, count: null, tab: 'go', result: null };
  $('#exp').hidden = false; renderExp();
}
// Open the diary of one trip.
function expTrip(id) { S.exp.trip = id; S.exp.dest = null; S.exp.result = null; S.exp.tab = 'go'; renderExp(); $('#exp .exp-panel').scrollTop = 0; }
function closeExp() { S.exp = null; $('#exp').hidden = true; if (S.nv) renderNestView(); }
function expTimeLeft(ms) {
  const m = Math.max(0, Math.ceil(ms / 60e3));
  return m >= 60 ? `${Math.floor(m / 60)} h${m % 60 ? ` ${m % 60} min` : ''}` : `${m} min`;
}
function expNest(p) { return p.nests.find((x) => x.id === S.exp.nest) || p.nests[0]; }
function renderExp(fromTick = false) {
  const p = me(), x = S.exp; if (!p || !x) return;
  const n = expNest(p), lvl = n.buildings.signal || 1, t = now();
  $('#exp .exp-sub').textContent = `${nestName(n, p.nests.indexOf(n))} · Migration Tree level ${lvl}`;
  if (x.trip && !expOf(p, n).some((e) => e.id === x.trip)) x.trip = null;
  $('#exp').classList.toggle('picked', !!(x.dest || x.trip) && x.tab === 'go' && !x.result); // a smaller map, so the missions fit underneath
  renderExpMap();
  if (fromTick && x.dest && x.tab === 'go') { updateExpTimers(); return; } // don't redraw the form every second
  // the panel underneath
  const tabs = `<div class="exp-tabs"><button class="${x.tab === 'go' ? 'on' : ''}" data-act="exp-tab-go">Trips</button><button class="${x.tab === 'keep' ? 'on' : ''}" data-act="exp-tab-keep">Keepsakes</button><button class="${x.tab === 'shop' ? 'on' : ''}" data-act="exp-tab-shop">Shop</button><button class="${x.tab === 'lead' ? 'on' : ''}" data-act="exp-tab-lead">Leader${p.lead && !pointsLeft(p.lead) ? '' : ' <i class="inv-dot">!</i>'}</button></div>`;
  let body = '';
  if (x.result) body = expResultHtml(x.result);
  else if (x.tab === 'keep') body = keepsakesHtml(p);
  else if (x.tab === 'shop') body = shopHtml(p);
  else if (x.tab === 'lead') body = leadHtml(p);
  else if (x.trip) body = expDiaryHtml(expOf(p, n).find((e) => e.id === x.trip));
  else body = x.dest ? expDestHtml(p, n, lvl) + expListHtml(p, n, lvl) : expListHtml(p, n, lvl) + trekHtml(p) + eventsHtml(p, lvl) + '<p class="note">Or tap any place on the map to see its missions.</p>';
  const html = tabs + body;
  const pan = $('#exp .exp-panel');
  if (pan._html !== html) { pan.innerHTML = html; pan._html = html; }
}
// The world map: drag to look around, pinch (or scroll) to zoom. Pins and flocks stay the same size on screen.
function expView(mapEl) {
  const x = S.exp, cw = mapEl.clientWidth || 390, ch = mapEl.clientHeight || 300;
  if (!x.view) {
    const p = me(), n = expNest(p), [hx, hy] = expProject(n.lat, n.lng), w = 300;
    x.view = { x: hx - w / 2, y: hy - (w * ch) / cw / 2, w };
  }
  const v = x.view;
  v.w = Math.min(EXP_W, Math.max(90, v.w));
  const h = (v.w * ch) / cw;
  if (x.centre) { const [px, py] = expProject(...destOf(x.centre).at); v.x = px - v.w / 2; v.y = py - h / 2; x.centre = null; } // just tapped: bring it to the middle
  v.x = Math.min(EXP_W - v.w, Math.max(0, v.x)); v.y = h >= EXP_H ? (EXP_H - h) / 2 : Math.min(EXP_H - h, Math.max(0, v.y));
  return { ...v, h, k: v.w / cw };
}
function renderExpMap() {
  const p = me(), x = S.exp; if (!p || !x) return;
  const mapEl = $('#exp .exp-map');
  if (!mapEl.querySelector('svg')) {
    mapEl.innerHTML = `<svg preserveAspectRatio="xMidYMid meet" role="img" aria-label="Expedition map of the world"><g>${baseMap()}</g><g class="exp-dyn"></g></svg>`;
    bindExpGestures(mapEl);
  }
  const v = expView(mapEl), svg = mapEl.querySelector('svg');
  svg.setAttribute('viewBox', `${v.x.toFixed(1)} ${v.y.toFixed(1)} ${v.w.toFixed(1)} ${v.h.toFixed(1)}`);
  const n = expNest(p), lvl = n.buildings.signal || 1, t = now(), k = v.k, f1 = (z) => z.toFixed(1);
  const home = expProject(n.lat, n.lng);
  let g = '';
  for (const r of ROUTES) {
    const openR = routeOpen(r, lvl);
    for (const d of r.dests) {
      const a = arc(home, expProject(...d.at));
      g += `<path d="${arcPath(a)}" fill="none" stroke="${r.color}" stroke-width="${f1(2 * k)}" stroke-dasharray="${f1(5 * k)} ${f1(5 * k)}" stroke-linecap="round" opacity="${openR ? (x.dest && x.dest !== d.id ? 0.3 : 0.85) : 0.15}"/>`;
    }
  }
  g += `<g transform="translate(${f1(home[0])} ${f1(home[1])}) scale(${k.toFixed(3)})"><circle r="9" fill="${TEAMS[p.team].color}" stroke="#fff" stroke-width="3"/><path d="M-4 1l4-5 4 5v4h-8z" fill="#fff"/></g>`;
  let label = '';
  for (const r of ROUTES) {
    const openR = routeOpen(r, lvl);
    for (const d of r.dests) {
      const [px, py] = expProject(...d.at), on = x.dest === d.id, busy = expOf(p, n).some((e) => e.dest === d.id);
      g += `<g class="exp-pin ${openR ? '' : 'locked'}" data-dest="${d.id}" transform="translate(${f1(px)} ${f1(py)}) scale(${k.toFixed(3)})">
        <circle r="16" fill="transparent"/>
        <circle r="${on ? 11 : 8}" fill="${openR ? r.color : '#9a8b70'}" stroke="#fff" stroke-width="2.5"/>
        ${openR ? (busy ? '<path d="M-4 0q2-3 4 0q2-3 4 0" stroke="#fff" stroke-width="1.8" fill="none"/>' : '<circle r="2.6" fill="#fff"/>') : '<path d="M-3 0v-2a3 3 0 0 1 6 0v2M-4 0h8v5h-8z" stroke="#fff" stroke-width="1.4" fill="#fff" fill-opacity=".9"/>'}
      </g>`;
      if (on) label = `<g transform="translate(${f1(px)} ${f1(py)}) scale(${k.toFixed(3)})"><text y="-17" text-anchor="middle" font-family="Nunito, sans-serif" font-weight="900" font-size="13" fill="#3b2412" stroke="#fffaf0" stroke-width="4" paint-order="stroke">${esc(d.name)}</text></g>`;
    }
  }
  for (const e of expOf(p, n)) {
    const d = destOf(e.dest), r = routeOf(e.dest); if (!d) continue;
    const a = arc(home, expProject(...d.at)), fr = progressOf(e, t);
    const [fx, fy] = arcAt(a, fr < 0.5 ? fr * 2 : 2 - fr * 2); // out, then home again
    g += `<g transform="translate(${f1(fx)} ${f1(fy)}) scale(${k.toFixed(3)})"><circle r="9" fill="#fffaf0" stroke="${r.color}" stroke-width="2"/><path d="M-6 1q3-4 6 0q3-4 6 0" stroke="${r.color}" stroke-width="2" fill="none" stroke-linecap="round"/></g>`;
  }
  for (const v of eventsNow(t)) { // a star by the places with something on this week
    const [px, py] = expProject(...destOf(v.dest).at);
    g += `<path transform="translate(${f1(px)} ${f1(py)}) scale(${k.toFixed(3)})" d="M10 -17l2.4 4.9 5.4.8-3.9 3.8.9 5.4-4.8-2.6-4.8 2.6.9-5.4-3.9-3.8 5.4-.8z" fill="#ffd23d" stroke="#6b3f08" stroke-width="1.6" stroke-linejoin="round" pointer-events="none"/>`;
  }
  g += label;
  const dyn = svg.querySelector('.exp-dyn'); if (dyn._html !== g) { dyn.innerHTML = g; dyn._html = g; }
}
function bindExpGestures(mapEl) {
  const pts = new Map(); let last = null;
  const toUnits = (dx) => dx * (S.exp?.view ? S.exp.view.w / (mapEl.clientWidth || 390) : 1);
  mapEl.addEventListener('pointerdown', (e) => { pts.set(e.pointerId, [e.clientX, e.clientY]); last = null; S.expMoved = 0; try { mapEl.setPointerCapture(e.pointerId); } catch { /* */ } });
  mapEl.addEventListener('pointermove', (e) => {
    if (!pts.has(e.pointerId) || !S.exp?.view) return;
    const prev = pts.get(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]);
    const v = S.exp.view, r = mapEl.getBoundingClientRect();
    if (pts.size === 1) {
      const dx = e.clientX - prev[0], dy = e.clientY - prev[1];
      S.expMoved += Math.abs(dx) + Math.abs(dy);
      v.x -= toUnits(dx); v.y -= toUnits(dy);
    } else if (pts.size === 2) {
      const [a, b] = [...pts.values()], dist = Math.hypot(a[0] - b[0], a[1] - b[1]);
      const mid = [(a[0] + b[0]) / 2 - r.left, (a[1] + b[1]) / 2 - r.top];
      if (last) { const z = last / dist, ux = v.x + toUnits(mid[0]), uy = v.y + toUnits(mid[1]); v.w *= z; v.x = ux - (mid[0] * v.w) / r.width; v.y = uy - (mid[1] * v.w) / r.width; }
      last = dist; S.expMoved += 20;
    }
    renderExpMap();
  });
  const end = (e) => { pts.delete(e.pointerId); last = null; };
  mapEl.addEventListener('pointerup', end); mapEl.addEventListener('pointercancel', end);
  mapEl.addEventListener('wheel', (e) => {
    if (!S.exp?.view) return; e.preventDefault();
    const v = S.exp.view, r = mapEl.getBoundingClientRect(), mx = e.clientX - r.left, my = e.clientY - r.top;
    const ux = v.x + toUnits(mx), uy = v.y + toUnits(my); v.w *= e.deltaY > 0 ? 1.15 : 1 / 1.15;
    v.x = ux - (mx * v.w) / r.width; v.y = uy - (my * v.w) / r.width; renderExpMap();
  }, { passive: false });
}
// What the list shows buttons for: how many are back, and how many have a question.
const expNews = (out) => `${out.filter((e) => now() >= e.end).length}/${out.filter((e) => asking(e, now())).length}`;
function updateExpTimers() {
  const p = me(); if (!p) return;
  for (const el of document.querySelectorAll('#exp [data-end]')) {
    const left = Number(el.dataset.end) - now();
    el.textContent = left > 0 ? expTimeLeft(left) + ' left' : 'Back!';
  }
  // a flock just came back: redraw so its "See how it went" button shows
  const box = $('#exp .exp-list');
  if (box && box.dataset.ready !== expNews(expOf(p, expNest(p)))) renderExp();
}
function expListHtml(p, n, lvl) {
  const out = expOf(p, n);
  const ready = out.filter((e) => now() >= e.end).length;
  const rows = out.map((e) => {
    const d = destOf(e.dest), r = routeOf(e.dest), back = now() >= e.end;
    const c = e.pick || back ? choiceEffect(e, r.id).chance : e.chance, ask = !back && asking(e, now());
    return `<div class="exp-row" style="--c:${r.color}"><span class="exp-dot"></span><div><b>${esc(e.name)}</b><small>${esc(d.name)} · ${birdsText(e.count)} · ${Math.round(c * 100)}% chance to go well</small></div>
      <span class="exp-side">${back ? `<button class="mini" data-act="exp-collect-${e.id}">See how it went</button>` : `<span class="exp-left" data-end="${e.end}">${expTimeLeft(e.end - now())} left</span><button class="mini${ask ? '' : ' plain'}" data-act="exp-trip-${e.id}">${ask ? 'Answer' : 'Diary'}</button>`}</span></div>`;
  }).join('');
  // loot that doesn't fit is lost, so say so before they open it
  const cap = storageCap(p), full = ready ? ['wood', 'grain', 'stone'].filter((k) => (p.res[k] || 0) >= cap * 0.95) : [];
  const tight = full.length ? `<p class="note">Your storehouse is nearly full of ${listOf(full)}. Use some before you see how it went, or what comes back won't fit.</p>` : '';
  return `<div class="exp-list" data-ready="${expNews(out)}"><p class="exp-slots">${out.length} of ${slotsNow(p, lvl)} expedition${slotsNow(p, lvl) === 1 ? '' : 's'} out from this nest</p>${tight}${rows}</div>`;
}
const dayClock = (t) => (new Date(t).toDateString() === new Date(now()).toDateString() ? 'Today' : new Date(t).toLocaleDateString('en-GB', { weekday: 'short' })) + ' ' + clock(t);
function diaryList(lines) {
  return `<ol class="exp-diary">${lines.map((l) => `<li class="${l.home ? 'home' : ''}"><small>${l.home ? 'You said' : dayClock(l.at)}</small>${esc(l.text)}</li>`).join('')}</ol>`;
}
// What an answer does, in a few words.
function answerSays(e, b) {
  const says = [];
  if (b?.sooner) says.push(`home ${expTimeLeft((e.end - now()) * b.sooner)} sooner`);
  if (b?.load) says.push(`${Math.round((b.load - 1) * 100)}% more supplies`);
  if (b?.gold) says.push(`${Math.round((b.gold - 1) * 100)}% more gold`);
  if (b?.goods) says.push('twice the trade goods');
  if (b?.find) says.push('twice the keepsake chance');
  if (b?.joins) says.push('it may stay with you');
  return [...says, `${Math.round(chanceWith(e.chance, b) * 100)}% chance to go well`].join(' · ');
}
function expDiaryHtml(e) {
  const d = destOf(e.dest), r = routeOf(e.dest), t = now(), c = choiceOf(e, r.id), back = t >= e.end;
  const ask = asking(e, t) ? `<div class="exp-ask"><b>${esc(c.text)}</b>
      <button class="go alt" data-act="exp-say-safe">${esc(c.safe.name)}<small>${answerSays(e)}</small></button>
      <button class="go" data-act="exp-say-bold">${esc(c.bold.name)}<small>${answerSays(e, c.bold)}</small></button>
      <p class="note">It's ${Math.round(e.chance * 100)}% now. If you don't answer in time, they'll play it safe.</p></div>` : '';
  return `<div class="exp-dest" style="--c:${r.color}"><button class="exp-x" data-act="exp-back" aria-label="Close this diary">✕</button>
    <h3>${esc(d.name)} <small>${esc(e.name)} · ${birdsText(e.count)} · ${back ? 'back home' : `${expTimeLeft(e.end - t)} left`}</small></h3>
    ${ask}${diaryList(diaryOf(e, r.id, d.name.replace(/^The /, 'the '), t).reverse())}
    ${back ? `<button class="go" data-act="exp-collect-${e.id}">See how it went</button>` : ''}</div>`;
}
const listOf = (a) => (a.length > 1 ? `${a.slice(0, -1).join(', ')} and ${a.at(-1)}` : a[0] || '');
const birdsText = (n) => `${n} bird${n === 1 ? '' : 's'}`;
// Quick ways to pick a flock: the chance of a good or great trip that each one aims for.
const EXP_PICKS = [['Safe', 0.9], ['Balanced', 0.75], ['Risky', 0.55]];
const oddsPct = (x) => (x > 0 && x < 0.01 ? 'under 1%' : `${Math.round(x * 100)}%`);
function expOddsHtml(chance, m, count, safe) {
  const o = oddsFor(chance, m.kind), lost = lostInDisaster(count, m.hours);
  const row = (k, name, says) => `<li class="${k}"><b>${oddsPct(o[k])}</b><span><b>${name}:</b> ${says}</span></li>`;
  return `<div class="exp-bar" aria-hidden="true">${['great', 'good', 'rough', 'disaster'].map((k) => `<i class="${k}" style="flex:${o[k].toFixed(3)}"></i>`).join('')}</div>
    <ul class="exp-odds">${row('great', 'Great', 'half as much again, better keepsake chance')}${row('good', 'Good', 'everything above')}${row('rough', 'Rough', 'a smaller load, all birds safe')}${row('disaster', 'Disaster', safe ? 'no load, but the cocoa keeps every bird safe' : `no load, and ${lost} of ${birdsText(count)} lost`)}</ul>`;
}
// The team journey: how far we've got, what each stop gives, and who's helping. Last week's too, while there's a present left in it.
function trekHtml(p) {
  const t = now(), k = trekNow(p, t), s = trekAt(p, 0), was = p.trekWas?.h ? trekAt(p, 1) : null, solo = !S.store.shared, j = journeyOf(k.w), mi = (h) => fmt(Math.floor(h * MILES));
  const gift = (i) => Object.entries(TREK_STEPS[i]).map(([r, v]) => `${resIconOr(r)} ${v}`).join(' ');
  const old = was?.due.length ? `<div class="exp-found"><span>🎁</span><div><b>Last week: ${esc(journeyOf(k.w - 1).name)}</b><small>${was.due.map(gift).join(' ')}</small></div><button class="mini" data-act="exp-trek-was">Collect</button></div>` : '';
  if (!s) return `<div class="exp-week"><p class="exp-slots">Your team's journey</p><p class="exp-extra">Finding out how far everyone has flown…</p>${old}</div>`;
  const top = s.who.slice(0, 5), more = s.who.length - top.length;
  return `<div class="exp-week"><p class="exp-slots">${solo ? 'This week\'s journey' : 'Your team\'s journey'}<small>${expDays(weekEnds(t) - t)} left</small></p>${old}<div class="exp-trek" style="--c:${TEAMS[p.team].color}"><b>${esc(j.name)}</b><span>${esc(j.text)}</span>
    <span class="pbar"><i style="width:${Math.min(100, (s.done / s.goal) * 100)}%"></i></span><small>${s.done >= s.goal ? `You made it! ${mi(s.done)} miles flown` : `${mi(s.done)} of ${mi(s.goal)} miles`}</small>
    <ol>${j.stops.map((x, i) => `<li class="${i < s.reached ? 'on' : ''}"><i>${i < s.reached ? '✓' : i + 1}</i><div><b>${esc(x)}</b><small>${gift(i)}</small></div>${k.got.includes(i) ? '<small>Collected</small>' : s.due.includes(i) ? `<button class="mini" data-act="exp-trek-${i}">Collect</button>` : `<small>${i < s.reached ? 'Finish a trip first' : `${mi(Math.ceil(s.at[i] - s.done))} to go`}</small>`}</li>`).join('')}</ol>
    ${solo ? '' : `<small>${top.length ? `Flown by ${listOf([...top.map((x) => `${x.me ? 'you' : esc(x.name)} (${mi(x.h)})`), ...(more ? [`${more} more`] : [])])}` : 'Nobody has set off yet. Be the first!'}</small>`}
    <small>Every trip you finish this week adds 100 miles for each hour away${solo ? '.' : ', and everyone who helps gets the same presents.'}</small></div></div>`;
}
function trekTake(p, which) {
  const ago = which === 'was' ? 1 : 0, s = trekAt(p, ago), k = ago ? p.trekWas : trekNow(p, now()); if (!s || !k) return;
  const take = ago ? s.due : s.due.filter((i) => i === Number(which)); if (!take.length) return renderExp();
  k.got = [...k.got, ...take]; const sum = {};
  for (const i of take) for (const [r, v] of Object.entries(TREK_STEPS[i])) { sum[r] = (sum[r] || 0) + v; if (r === 'feathers') p.feathers = (p.feathers || 0) + v; else gain(p, r, v); }
  toast(`A present from the journey: ${listOf(Object.entries(sum).map(([r, v]) => `${v} ${r}`))}.`);
  savePlayer(true); renderHud(); renderExp();
}
// What's on this week, each a button to its place.
function eventsHtml(p, lvl) {
  const t = now();
  return `<div class="exp-week"><p class="exp-slots">This week in the world<small>${expDays(weekEnds(t) - t)} left</small></p>${eventsNow(t).map((v) => {
    const d = destOf(v.dest), r = routeOf(v.dest), open = routeOpen(r, lvl), got = p.postcards?.[eventKey(v, t)];
    return `<button class="exp-event" style="--c:${r.color}" data-act="exp-go-${v.dest}"><b>★ ${esc(v.name)}</b><span>${esc(v.text)}</span><small>${esc(shortName(d))}: ${eventSays(v)}${open ? '' : ` · opens at Migration Tree level ${r.unlock}`}</small><small>${got ? '✓ Postcard collected' : `First trip back: a postcard, ${POSTCARD.gold} gold and ${POSTCARD.diamonds} diamonds`}</small></button>`;
  }).join('')}</div>`;
}
const expDays = (ms) => { const h = Math.ceil(ms / HOUR); return h > 48 ? `${Math.floor(h / 24)} days` : `${h} hour${h === 1 ? '' : 's'}`; };
// Your lead bird, on the card for sending a flock.
function leadPick(p, led) {
  if (!p.lead) return '<button class="exp-lead" data-act="exp-tab-lead"><span><b>Name your lead bird</b><small>It goes in front, and learns skills from every trip.</small></span><i>›</i></button>';
  const away = leadAway(p), L = leadLevel(p.lead);
  return `<button class="exp-lead ${led ? 'on' : ''}" data-act="exp-lead-go" ${away ? 'disabled' : ''} aria-pressed="${led}">${leadPic(p)}<span><b>${esc(p.lead.name)}, level ${L}</b><small>${away ? `Away leading the trip to ${esc(shortName(destOf(away.dest)))}` : led ? 'Leading this trip. Tap to leave at home.' : 'Staying at home. Tap to lead this trip.'}</small></span>${away ? '' : `<i>${led ? '✓' : ''}</i>`}</button>`;
}
const leadPic = (p) => `<img src="assets/birds/${p.team}.webp" alt="">`;
const LEAD_NAMES = ['Pip', 'Scout', 'Biscuit', 'Captain', 'Maple', 'Skye'];
function leadHtml(p) {
  const l = p.lead;
  if (!l) return `<div class="exp-dest exp-leader" style="--c:var(--amber)">${leadPic(p)}<h3>Your lead bird</h3><p>Pick one special bird to go in front on expeditions. It gets better with every trip, it takes no room in your nest, and it always comes home.</p><button class="go" data-act="exp-lead-name">Choose a name</button></div>`;
  const L = leadLevel(l), next = leadNext(l), pts = pointsLeft(l), away = leadAway(p);
  return `<div class="exp-dest exp-leader" style="--c:var(--amber)">${leadPic(p)}<h3>${esc(l.name)} <small>Level ${L}${L >= LEAD_TOP ? ', the top level' : ''} · ${away ? `away leading the trip to ${esc(shortName(destOf(away.dest)))}` : 'at home, ready to go'}</small></h3>
    ${next ? `<span class="pbar"><i style="width:${Math.round(((next.at - next.from) / (next.need - next.from)) * 100)}%"></i></span><p class="exp-extra">${fmt(next.need - next.at)} more experience to level ${L + 1}. A good trip gives 1 for every hour.</p>` : ''}
    <p class="exp-extra">${pts ? `<b>${pts} skill point${pts === 1 ? '' : 's'} to spend!</b>` : L >= LEAD_TOP ? 'Every skill point is spent.' : 'Each new level gives a skill point.'}</p>
    <div>${SKILLS.map((s) => { const k = rankOf(l, s.id); return `<div class="exp-buy"><div><b>${s.name} <span class="exp-pips">${'●'.repeat(k)}${'○'.repeat(RANKS - k)}</span></b><small>Each step: ${s.says}</small></div><button class="mini" data-act="exp-learn-${s.id}" ${pts && k < RANKS ? '' : 'disabled'}>${k >= RANKS ? 'Full' : 'Learn'}</button></div>`; }).join('')}</div>
    <p class="note">These only help on trips ${esc(l.name)} leads, and any trip ${esc(l.name)} leads is 2 points likelier to go well.</p>
    <div class="exp-two"><button class="ghost" data-act="exp-lead-name">Change name</button><button class="ghost" data-act="exp-lead-forget" ${SKILLS.some((s) => rankOf(l, s.id)) ? '' : 'disabled'}>Pick skills again<small>${FORGET.gold} gold</small></button></div></div>`;
}
async function leadAct(p, act) {
  if (act === 'exp-lead-go') { S.exp.lead = S.exp.lead === false; return renderExp(); }
  if (act === 'exp-lead-name') {
    const name = cleanName(await askText({ title: p.lead ? 'A new name' : 'Name your lead bird', text: `Up to ${NAME_MAX} letters. Only you can see it.`, placeholder: LEAD_NAMES[hash(p.id) % LEAD_NAMES.length], ok: 'Save' }));
    if (!name) return;
    if (p.lead) p.lead.name = name; else p.lead = { name, xp: 0, skills: {} };
  } else if (act === 'exp-lead-forget') {
    if (!SKILLS.some((s) => rankOf(p.lead, s.id))) return;
    if (!afford(p.res, FORGET)) return toast(`That costs ${FORGET.gold} gold.`);
    spend(p.res, FORGET); p.lead.skills = {};
  } else if (!learn(p.lead, act.slice(10))) return;
  savePlayer(true); renderHud(); if (S.exp) renderExp();
}
// Supplies to take on a trip, one kind at a time, paid for with trade goods when the flock sets off.
const canKit = (p, id) => (p.goods?.[ROUTES.find((r) => r.id === id).goods.id] || 0) >= GOODS[id].kit.price;
function kitHtml(p, x) {
  if (!ROUTES.some((r) => p.goods?.[r.goods.id])) return ''; // nothing to buy them with yet
  return `<div class="exp-kits"><b>Take something along?</b><div>${ROUTES.map((r) => { const k = GOODS[r.id].kit; return `<button class="${x.kit === r.id ? 'on' : ''}" data-act="exp-kit-${r.id}" ${canKit(p, r.id) ? '' : 'disabled'}><b>${k.name}</b><small>${r.goods.icon} ${k.price}</small></button>`; }).join('')}</div>
    <small>${x.kit ? `${GOODS[x.kit].kit.name}: ${GOODS[x.kit].kit.says}.` : 'Bought with trade goods. Tap one to see what it does.'}</small></div>`;
}
function expDestHtml(p, n, lvl) {
  const x = S.exp, d = destOf(x.dest), r = routeOf(x.dest), shut = '<button class="exp-x" data-act="exp-back" aria-label="Close this place">✕</button>';
  if (!routeOpen(r, lvl)) return `<div class="exp-dest" style="--c:${r.color}">${shut}<h3>${esc(d.name)} <small>${esc(r.name)} · known for ${BEST[d.best]}</small></h3><p class="note">Locked. Upgrade this nest's Migration Tree to level ${r.unlock} to open ${r.name}.</p></div>`;
  const ms = missionsAt(d.id), m = ms[x.mission] || ms[0], each = nestStrength(n);
  if (x.kit && !canKit(p, x.kit)) x.kit = null;
  const led = leadHome(p) && x.lead !== false, ex = extrasFor(p, { kit: x.kit, lead: led, dest: d.id, t: now() }), on = eventAt(d.id, now());
  const full = expOf(p, n).length >= slotsNow(p, lvl), quick = (1 - upStat(n, 'trips')) * (1 - ex.quick), max = n.birds;
  if (x.count == null || x.count > max) x.count = Math.min(max, birdsFor(0.75, m.need, each));
  if (x.count < 1) x.count = Math.min(1, max);
  const chance = Math.min(0.95, chanceFor(x.count * each, m.need) + ex.chance), reward = Object.entries(m.reward).map(([k, v]) => [k, Math.round(v * (k === 'gold' ? ex.gold : k === 'feathers' ? 1 : ex.load))]).map(([k, v]) => `<span>${resIconOr(k)} ${fmt(v)}</span>`).join('');
  const left = keepsakeAt(d.id, p.keepsakes || {}), find = Math.min(0.9, keepsakeChance(d.id, m.kind, m.hours, upRank(n, 'luck') ? upStat(n, 'luck') : 1, p.expDry?.[r.id] || 0) * ex.find);
  const picks = EXP_PICKS.map(([name, c]) => [name, birdsFor(c, m.need, each)]), picked = picks.findIndex(([, c]) => c === x.count);
  return `<div class="exp-dest" style="--c:${r.color}">${shut}
    <h3>${esc(d.name)} <small>${esc(r.name)} · known for ${BEST[d.best]}</small></h3>
    ${on ? `<p class="exp-on"><b>★ ${esc(on.name)}:</b> ${eventSays(on)} this week.</p>` : ''}
    <div class="exp-missions">${ms.map((mm, i) => `<button class="${i === x.mission ? 'on' : ''}" data-act="exp-mis-${i}"><span><b>${esc(mm.name)}</b><small>${esc(mm.says)}</small></span><small>${+(mm.hours * quick).toFixed(1)} h</small></button>`).join('')}</div>
    <div class="exp-loot">${reward}<span>${r.goods.icon} ${esc(r.goods.name)}</span></div>
    <p class="exp-extra">${left ? `${oddsPct(find)} chance of ${left[3] ? "this place's keepsake" : `the last ${esc(r.name)} keepsake`}` : 'You have the keepsake from here'}${m.joins + ex.joins ? ` · about ${birdsText(m.joins + ex.joins)} may join you` : ''}${m.hours >= 24 ? ' · may find diamonds' : ''}</p>
    ${max > 0 ? `<div class="exp-picks">${picks.map(([name, c], i) => `<button class="${i === picked ? 'on' : ''}" data-act="exp-pick-${c}" ${c > max ? 'disabled' : ''}><b>${name}</b><small>${c > max ? `needs ${c}` : birdsText(c)}</small></button>`).join('')}</div>
    <div class="picker"><button data-act="exp-less" aria-label="Fewer birds">−</button><b>${x.count}</b><button data-act="exp-more" aria-label="More birds">+</button><small>of ${max} at home</small></div>
    ${leadPick(p, led)}${kitHtml(p, x)}${expOddsHtml(chance, m, x.count, ex.safe)}` : '<p class="note">No birds at home in this nest.</p>'}
    <button class="go" data-act="exp-send" ${full || max < 1 ? 'disabled' : ''}>${full ? 'All expedition slots are busy' : `Send ${birdsText(x.count)} · back in ${expTimeLeft((m.hours * quick * HOUR) / speed())}`}</button>
  </div>`;
}
function resIconOr(k) { return k === 'feathers' ? featherIcon(16) : resIcon(k, 16); }
const shortName = (d) => d.name.replace(/^The /, '').split(',')[0];
function keepsakesHtml(p) {
  const own = p.keepsakes || {};
  return `<div class="exp-keep">${Object.keys(p.postcards || {}).length ? `<p class="exp-extra">★ ${Object.keys(p.postcards).length} postcard${Object.keys(p.postcards).length === 1 ? '' : 's'} from events around the world</p>` : ''}<p class="note">Each place hides its own keepsake, and one more can turn up anywhere in the region. Every trip without one makes the next likelier.</p>${ROUTES.map((r) => {
    const have = r.keepsakes.filter(([id]) => own[id]).length, set = GOODS[r.id].set, done = setDone(p, r);
    return `<div class="exp-shelf" style="--c:${r.color}"><h4>${esc(r.name)} <small>${have} of ${r.keepsakes.length}</small></h4>
      <div class="exp-items">${r.keepsakes.map(([id, name, icon, at]) => own[id] ? `<span class="got" title="${esc(name)}">${icon}<i>${esc(name)}</i></span>` : `<span class="gap">?<i>${at ? esc(shortName(destOf(at))) : 'Anywhere'}</i></span>`).join('')}</div>
      <p class="exp-goods${done ? ' done' : ''}">${done ? '✓ Set complete:' : 'Finish the set for'} the title ${esc(set.title)}, and ${esc(set.says)}.</p></div>`;
  }).join('')}</div>`;
}
// Things to buy with trade goods. Backpacks, hats and decorations are yours for good.
function shopHtml(p) {
  const row = (r, kind, it, note, has) => {
    const have = p.goods?.[r.goods.id] || 0, on = WORN[kind] ? p.look?.[kind] === it.id : decorOn(p, it.id);
    return `<div class="exp-buy"><div><b>${esc(it.name)}</b><small>${note}</small></div>${has
      ? `<button class="mini plain" data-act="exp-use-${kind}-${r.id}">${WORN[kind] ? (on ? 'Take off' : 'Wear') : on ? 'Put away' : 'Put out'}</button>`
      : `<button class="mini" data-act="exp-buy-${kind}-${r.id}" ${have >= it.price ? '' : 'disabled'}>${r.goods.icon} ${it.price}</button>`}</div>`;
  };
  return `<div class="exp-keep"><p class="note">Spend what your flocks bring back. Gather trips bring the most.</p>${ROUTES.map((r) => {
    const g = GOODS[r.id];
    return `<div class="exp-shelf" style="--c:${r.color}"><h4>${r.goods.icon} ${fmt(p.goods?.[r.goods.id] || 0)} ${esc(r.goods.name)} <small>${esc(r.name)}</small></h4>
      ${row(r, 'pack', g.pack, 'For your character to wear', owns(p, 'pack', g.pack.id))}${row(r, 'hat', g.hat, 'For your character to wear', owns(p, 'hat', g.hat.id))}${row(r, 'decor', g.decor, 'Stands at your nests', owns(p, 'decor', g.decor.id))}
      <div class="exp-buy"><div><b>${esc(g.kit.name)}</b><small>For one trip: ${esc(g.kit.says)}. Pick it when you send a flock.</small></div><span class="exp-cost">${r.goods.icon} ${g.kit.price}</span></div></div>`;
  }).join('')}</div>`;
}
function expResultHtml(res) {
  const r = routeOf(res.dest), d = destOf(res.dest), bad = res.how === 'disaster', to = d.name.replace(/^The /, 'the ');
  const title = { great: `A great trip to ${to}!`, good: `Back from ${to}!`, rough: `A rough trip to ${to}`, disaster: `Disaster on the way to ${to}` }[res.how];
  const says = bad ? `A storm scattered the flock. ${!res.lost ? `The hot cocoa kept all ${res.back} birds safe, but they have nothing to show for it` : `${birdsText(res.lost)} ${res.lost === 1 ? 'was' : 'were'} lost`}${res.lost && res.back ? `, and ${res.back} made it home with nothing to show for it` : ''}.`
    : res.how === 'rough' ? `Bad weather turned the flock back early. ${res.back === 1 ? 'Your bird is' : `All ${res.back} birds are`} safe, with a smaller load:`
      : `${res.back === 1 ? 'Your bird' : `All ${res.back} birds`} came home with:${res.lucky ? ' (and lucky finds: bonus gold and feathers)' : ''}`;
  const ks = res.keepsake && r.keepsakes.find(([id]) => id === res.keepsake);
  const loot = Object.entries(res.reward).filter(([, v]) => v > 0).map(([k, v]) => `<span>${resIconOr(k)} ${fmt(v)}</span>`).join('');
  const missed = Object.entries(res.missed || {}).map(([k, v]) => `${fmt(v)} ${k}`), on = res.joined - res.stayed;
  return `<div class="exp-result ${res.how}${bad ? ' bad' : ''}"><h3>${esc(title)}</h3><p>${says}</p>
    ${bad ? '' : `<div class="exp-loot">${loot}<span>${r.goods.icon} ${res.goods} ${esc(r.goods.name)}</span></div>`}
    ${missed.length ? `<p class="exp-missed">Your storehouse was full, so ${listOf(missed)} didn't fit.</p>` : ''}
    ${res.joined ? `<p>${res.stayed ? `${birdsText(res.stayed)} joined you!` : ''}${on ? ` ${birdsText(on)}${res.stayed ? ' more' : ' wanted to stay but'} flew on, as you have no room.` : ''}</p>` : ''}
    ${ks ? `<div class="exp-found"><span>${ks[2]}</span><div><b>A keepsake!</b><small>${esc(ks[1])}, for your ${esc(r.name)} collection</small></div></div>` : ''}
    ${res.postcard ? `<div class="exp-found"><span>★</span><div><b>A postcard: ${esc(res.postcard)}</b><small>With a present of ${POSTCARD.gold} gold and ${POSTCARD.diamonds} diamonds. Look out for next week's!</small></div></div>` : ''}
    ${res.led ? `<div class="exp-found">${leadPic(me())}<div><b>${esc(res.led.name)} ${res.led.level ? `reached level ${res.led.level}!` : `gained ${res.led.xp} experience`}</b><small>${res.led.level ? 'There\'s a new skill point to spend, on the Leader page.' : 'Thanks for leading the way.'}</small></div></div>` : ''}
    ${res.miles ? `<p class="exp-extra">+${fmt(res.miles)} miles for ${S.store.shared ? "your team's" : "this week's"} journey</p>` : ''}
    ${res.setDone ? `<div class="exp-found"><span>🏆</span><div><b>${esc(r.name)} set complete!</b><small>You can wear the title ${esc(GOODS[r.id].set.title)}, and from now on: ${esc(GOODS[r.id].set.says)}.</small></div></div>` : ''}
    ${expAgainHtml(res)}
    ${res.diary ? `<details class="exp-read"><summary>Read their diary</summary>${diaryList(res.diary)}</details>` : ''}
    <button class="ghost" data-act="exp-ok">Done</button></div>`;
}
// The same trip again, with as many of the same number of birds as are home.
function expAgain(p, n, res) {
  const i = KINDS.findIndex((k) => k.id === res.kind), m = missionsAt(res.dest)[i], count = Math.min(res.sent, n.birds);
  return !m || count < 1 || !routeOpen(routeOf(res.dest), n.buildings.signal || 1) || expOf(p, n).length >= slotsNow(p, n.buildings.signal || 1) ? null : { i, count, chance: Math.min(0.95, chanceFor(count * nestStrength(n), m.need) + extrasFor(p, { lead: leadHome(p) }).chance) };
}
function expAgainHtml(res) {
  const p = me(), a = expAgain(p, expNest(p), res);
  return a ? `<button class="go" data-act="exp-again">Send ${birdsText(a.count)} again<small>${oddsPct(a.chance)} chance to go well</small></button>` : '';
}
function sendExp(p, n, dest, i, count, kit = null, lead = true) {
  const d = destOf(dest), r = routeOf(dest), m = missionsAt(dest)[i], lvl = n.buildings.signal || 1;
  if (!m || !routeOpen(r, lvl) || expOf(p, n).length >= slotsNow(p, lvl) || !(count >= 1) || count > n.birds) return false;
  if (kit && !canKit(p, kit)) return false;
  lead = lead && leadHome(p);
  const t = now(), on = eventAt(dest, t), { chance, quick, ...extra } = extrasFor(p, { kit, lead, dest, t });
  if (kit) p.goods[ROUTES.find((z) => z.id === kit).goods.id] -= GOODS[kit].kit.price;
  n.birds -= count;
  p.expeditions = [...(p.expeditions || []), {
    id: uid(), nest: n.id, dest: d.id, kind: m.kind, name: m.name, hours: m.hours, count,
    chance: Math.min(0.95, chanceFor(count * nestStrength(n), m.need) + chance), extra, ...(kit ? { kit } : {}), ...(lead ? { lead: p.lead.name } : {}), ...(on ? { event: eventKey(on, t), eventName: on.name } : {}), roll: Math.random(), start: t, end: t + (m.hours * (1 - upStat(n, 'trips')) * (1 - quick) * HOUR) / speed(), ...(upRank(n, 'luck') ? { luck: upStat(n, 'luck') } : {}),
  }];
  tried('signal');
  log(`${birdsText(count)} set off for ${d.name}: ${m.name}.`);
  return true;
}
function expAct(act, btn) {
  const p = me(); if (!p) return;
  if (act === 'exp-open') return lockedAt('signal') ? toast(`Expeditions: ${lockWhy('signal')}.`) : openExp(selNest(p).id);
  const x = S.exp; if (!x) return;
  const n = expNest(p);
  if (act === 'exp-close') return closeExp();
  if (act.startsWith('exp-tab-')) { x.tab = act.slice(8); x.result = null; return renderExp(); }
  if (act.startsWith('exp-mis-')) { x.mission = Number(act.slice(8)); x.count = null; return renderExp(); }
  if (act.startsWith('exp-lead-') || act.startsWith('exp-learn-')) return leadAct(p, act);
  if (act.startsWith('exp-trek-')) return trekTake(p, act.slice(9));
  if (act.startsWith('exp-go-')) { x.dest = x.centre = act.slice(7); x.trip = null; x.mission = 0; x.count = null; renderExp(); $('#exp .exp-panel').scrollTop = 0; return; }
  if (act.startsWith('exp-kit-')) { const id = act.slice(8); x.kit = x.kit === id ? null : id; return renderExp(); }
  if (act.startsWith('exp-buy-') || act.startsWith('exp-use-')) {
    const [, does, kind, rid] = act.split('-'), r = ROUTES.find((z) => z.id === rid), it = GOODS[rid]?.[kind]; if (!it) return;
    if (does === 'buy') {
      if (owns(p, kind, it.id) || (p.goods?.[r.goods.id] || 0) < it.price) return;
      p.goods[r.goods.id] -= it.price; p.got = { ...p.got, [`${kind}-${it.id}`]: now() };
      toast(WORN[kind] ? `${it.name} bought. Tap Wear to put it on.` : `${it.name} bought. It's standing beside your nests.`);
    } else if (!owns(p, kind, it.id)) return;
    else if (WORN[kind]) { p.look = { ...(p.look || {}), [kind]: p.look?.[kind] === it.id ? WORN[kind] : it.id }; if (S.pos) setPos(S.pos); }
    else flipDecor(p, it.id);
    savePlayer(true); renderHud(); return renderExp();
  }
  if (act.startsWith('exp-pick-')) { x.count = Math.max(1, Math.min(n.birds, Number(act.slice(9)))); return renderExp(); }
  if (act.startsWith('exp-trip-')) return expTrip(act.slice(9));
  if (act.startsWith('exp-say-')) {
    const e = expOf(p, n).find((z) => z.id === x.trip); if (!e) return renderExp();
    if (answer(e, routeOf(e.dest).id, act === 'exp-say-bold', now())) savePlayer(true); else toast("Too late, they've already set off for home.");
    return renderExp();
  }
  if (act === 'exp-back') { x.dest = x.trip = null; return renderExp(); }
  if (act === 'exp-less') { x.count = Math.max(1, x.count - 1); return renderExp(); }
  if (act === 'exp-more') { x.count = Math.min(n.birds, x.count + 1); return renderExp(); }
  if (act === 'exp-ok') { x.result = null; return renderExp(); }
  if (act === 'exp-send' || act === 'exp-again') {
    const a = act === 'exp-again' && x.result ? expAgain(p, n, x.result) : null;
    if (act === 'exp-again' ? !a || !sendExp(p, n, x.result.dest, a.i, a.count) : !sendExp(p, n, x.dest, x.mission, x.count, x.kit, x.lead !== false)) return renderExp();
    x.dest = null; x.trip = null; x.count = null; x.kit = null; x.lead = true; x.result = null;
    savePlayer(true); renderHud(); renderExp(); $('#exp .exp-panel').scrollTop = 0; return;
  }
  if (act.startsWith('exp-collect-')) {
    const id = act.slice(12), e = (p.expeditions || []).find((z) => z.id === id);
    if (!e || now() < e.end) return;
    const r = routeOf(e.dest), dry = p.expDry?.[r.id] || 0, hoping = !!keepsakeAt(e.dest, p.keepsakes || {}), res = outcome(e, p.keepsakes || {}, dry);
    p.expeditions = p.expeditions.filter((z) => z.id !== id);
    const home = p.nests.find((z) => z.id === e.nest) || p.nests.find((z) => z.main) || p.nests[0];
    home.birds += res.back;
    const missed = {};
    for (const [k, v] of Object.entries(res.reward)) {
      if (k === 'feathers') { p.feathers = (p.feathers || 0) + v; continue; }
      const got = gain(p, k, v); // expeditions still fill only to your storehouse limit
      if (got < v && Math.round(v - got) > 0) missed[k] = Math.round(v - got);
      res.reward[k] = Math.round(got);
    }
    let stayed = 0;
    while (stayed < res.joined && roomAt(p, home)) { home.birds++; stayed++; }
    if (res.goods) { p.goods = p.goods || {}; p.goods[r.goods.id] = (p.goods[r.goods.id] || 0) + res.goods; }
    if (hoping) p.expDry = { ...p.expDry, [r.id]: res.keepsake ? 0 : dry + 1 };
    if (res.keepsake) { p.keepsakes = p.keepsakes || {}; p.keepsakes[res.keepsake] = now(); if (setDone(p, r)) { res.setDone = true; log(`${r.name} keepsakes complete: you've earned the title ${GOODS[r.id].set.title}.`, true); } }
    res.miles = addTrip(p, e.hours, now()); trekTick(p);
    if (e.lead && p.lead) {
      const was = leadLevel(p.lead), xp = xpFor(e.hours, res.how); p.lead.xp = (p.lead.xp || 0) + xp;
      res.led = { name: p.lead.name, xp, level: leadLevel(p.lead) > was ? leadLevel(p.lead) : 0 };
    }
    if (e.event && res.how !== 'disaster' && !p.postcards?.[e.event]) {
      p.postcards = { ...p.postcards, [e.event]: now() }; res.postcard = e.eventName;
      for (const [k, v] of Object.entries(POSTCARD)) gain(p, k, v);
    }
    if (res.how === 'disaster') { gainXp(5); stat('expFailed'); stat('birdsLost', res.lost); }
    else { p.expDone = (p.expDone || 0) + 1; gainXp(Math.round((10 + e.hours) * { great: 1.5, good: 1, rough: 0.5 }[res.how])); }
    x.result = { ...res, missed, stayed, dest: e.dest, kind: e.kind || KINDS[r.hours.indexOf(e.hours)]?.id, sent: e.count, diary: diaryOf(e, r.id, destOf(e.dest).name.replace(/^The /, 'the '), e.end) };
    savePlayer(true); renderHud(); renderExp(); $('#exp .exp-panel').scrollTop = 0; return;
  }
}
// tap a place on the expedition map
$('#exp').addEventListener('click', (ev) => {
  const g = ev.target.closest('.exp-pin'); if (!g || !S.exp || (S.expMoved || 0) > 12) return;
  S.exp.dest = S.exp.centre = g.dataset.dest; S.exp.trip = null; S.exp.mission = 0; S.exp.count = null; S.exp.result = null; S.exp.tab = 'go'; renderExp();
  $('#exp .exp-panel').scrollTop = 0;
});
$('#expClose').onclick = closeExp;

// The "Tap a building" hint stops once you've tapped a few, or by level 5.
const nvTaps = () => { try { return Number(localStorage.getItem('bt-nvtaps')) || 0; } catch { return 0; } };
const nvTapped = () => { S.nvHinted = true; try { if (nvTaps() < 3) localStorage.setItem('bt-nvtaps', nvTaps() + 1); } catch { /* */ } };

function renderNestView() {
  if (!S.nv || !nestScene) return;
  const p = me(), n = p.nests.find((x) => x.camp && x.id === S.nv.nest) || selNest(p), i = p.nests.indexOf(n), team = TEAMS[p.team], sel = S.nv.sel, NAMES = n.camp ? CAMP_NAMES : NV_NAMES;
  const own = p.keepsakes || {}, keepTotal = ROUTES.reduce((a, r) => a + r.keepsakes.length, 0), keepHave = ROUTES.reduce((a, r) => a + r.keepsakes.filter(([id]) => own[id]).length, 0);
  const shelf = ROUTES.map((r) => ({ color: r.color, items: r.keepsakes.map(([id, , icon]) => (own[id] ? icon : '')) }));
  const deco = S.nv.deco, pick = deco?.pick, trying = pick && !hasItem(p, n.camp ? 'tent' : 'decor', pick); // decorating: something that isn't yours yet can still be seen in place
  nestScene.show(n, { team: p.team, color: team.color, decor: [...decorOut(p, n), ...(trying && !n.camp ? [decorKey(p, pick)] : [])], decorAt: layoutOf(p, n).at, decorLast: trying ? decorKey(p, pick) : undefined, royals: royalsAt(p, n), tent: trying && n.camp ? pick : p.tent }); nestScene.select(sel); nestScene.setDeco(!!deco, pick && decorKey(p, pick)); nestScene.setMove(deco?.move && !n.camp ? decorKey(p, pick) : null);
  $('#nestView').classList.toggle('decorating', !!deco); const db = $('#decoBtn'); db.hidden = !!(deco || sel || S.nv.list) || !decorOpen(p, n.camp); db.setAttribute('aria-label', n.camp ? 'Change the look of your tent' : 'Decorate your nests'); db.innerHTML ||= brushPic;
  const lv = (k) => (k === 'nest' ? n.level : n.camp ? kitLevel(n, k) || '+' : k === 'shelf' ? `${keepHave}/${keepTotal}` : n.buildings[k] || 1);
  const labels = Object.keys(NAMES).map((k) => `<button class="nv-label" data-k="${k}" data-act="nv-${k}"><b>${NAMES[k]}${workOn(n, k)?.k === k ? ' 🔨' : ''}</b><i>${(n.camp ? kitLocked(n, k) : lockedAt(k)) ? "🔒" : lv(k)}</i></button>`).join('');
  const lab = $('#nestView .nv-labels'); if (lab._html !== labels) { lab.innerHTML = labels; lab._html = labels; }
  // One slim bar at the bottom, in reach of your thumb. With more than one nest, arrows step through them and tapping the name lists them all.
  const many = p.nests.length > 1, tally = birdTally(p, n);
  const top = `<div class="nv-bar" style="--c:${team.color}">
      ${many ? '<button class="nv-arrow" data-act="nvgo-prev" aria-label="Previous nest">‹</button>' : ''}
      <button class="nv-name" ${many ? 'data-act="nvgo-list"' : 'disabled'}><b>${esc(nestName(n, i))}${n.main ? ' ★' : ''}${many ? ' <i>▾</i>' : ''}</b><span>${n.birds} ${many ? 'here' : 'at home'} · ${tally.have} of ${tally.cap} birds</span></button>
      ${many ? '<button class="nv-arrow" data-act="nvgo-next" aria-label="Next nest">›</button>' : ''}
      <button class="nv-more" data-act="manage" aria-label="Manage this ${n.camp ? 'camp' : 'nest'}">⋯</button>
    </div>
    ${S.nv.list && many ? `<div class="nv-list">${p.nests.map((x, j) => `<button class="${x === n ? 'on' : ''}" data-act="nvgo-${x.id}"><b>${esc(nestName(x, j))}${x.main ? ' ★' : ''}</b><span>Lv ${x.level} · ${x.birds} of ${nestCap(x)} at home${S.pos ? ' · ' + metres(distance(x, S.pos)) + ' away' : ''}</span></button>`).join('')}</div>` : ''}`;
  const tp = $('#nestView .nv-top'); if (tp._html !== top) { tp.innerHTML = top; tp._html = top; }
  // Bottom: nothing until you tap something, then a small card with just the main action.
  let card = '';
  const nextLook = (l) => (l < MAX_LEVEL ? `Level ${l + 1} adds ${NEST_LOOKS[l + 1]}.` : 'Your tree is fully grown.');
  const head = (title, small) => `<div class="nv-head"><h3>${title} <small>${small}</small></h3><button class="nv-x" data-act="nv-none" aria-label="Close">✕</button></div>`;
  if (deco) {
    card = decorCard(p, n, head);
  } else if (!sel) {
    card = '';
  } else if (n.camp) {
    card = campCard(p, n, sel, head);
  } else if (sel === 'shelf') {
    card = `${head('Keepsake shelf', `${keepHave} of ${keepTotal} found`)}
      <div class="ks-rows">${ROUTES.map((r) => `<div class="ks-row" style="--c:${r.color}"><b>${esc(r.name)}</b><span>${r.keepsakes.map(([id, name, icon]) => (own[id] ? `<i title="${esc(name)}">${icon}</i>` : '<i class="gap">?</i>')).join('')}</span></div>`).join('')}</div>
      <button class="ghost" data-act="nv-signal">Find more: Migration Tree</button>`;
  } else if (sel === 'nest') {
    const canRaise = roomAt(p, n) && afford(p.res, birdCost(n));
    card = `${head(esc(nestName(n, i)), `Level ${n.level} of ${MAX_LEVEL}`)}
      ${tallyHtml(p, n)}${guideRow(nestRef(p, n))}
      <p class="note">${nextLook(n.level)} Birds fly ${flyRange(n.level)} from this nest${n.level < MAX_LEVEL ? ` (${flyRange(n.level + 1)} at level ${n.level + 1})` : ''}. ${n.level < MAX_LEVEL ? `Level ${n.level + 1} adds room for ${nestRoom(n, n.level + 1) - nestRoom(n, n.level)} more birds, a little more range, and lets` : 'It lets'} buildings go ${n.level < MAX_LEVEL ? 'a level higher' : 'all the way to the top level'}.</p>${n.level < MAX_LEVEL ? dearerNote(p, n) : ''}
      <div class="nv-acts">${nestButton(p, n, true)}<button class="go alt" data-act="raise" data-nest="${n.id}" ${canRaise ? '' : 'disabled'}>Raise a bird<small>${roomAt(p, n) ? `${costText(birdCost(n))} · hold for more` : 'No room: you\'re full'}</small></button><button class="go feather" data-act="feather-bird" data-nest="${n.id}" ${(p.feathers || 0) >= FEATHER.perBird && roomAt(p, n) ? '' : 'disabled'}>Recruit with feathers<small>${!roomAt(p, n) ? 'No room: you\'re full' : (p.feathers || 0) < FEATHER.perBird ? `Needs ${FEATHER.perBird} ${featherIcon(14)}, you have ${p.feathers || 0}` : `Uses ${FEATHER.perBird} of your ${p.feathers || 0} ${featherIcon(14)}`}</small></button></div>`;
  } else {
    const b = BUILDINGS[sel], lvl = n.buildings[sel], c = workCost(p, n, sel), top = lvl >= MAX_LEVEL, capped = lvl >= n.level;
    const extra = sel === 'storehouse' ? ` Holds ${fmt(storageCap(p))} of each.` : sel === 'lookout' ? ` Attacks show ${20 + lookoutMinutes(p)} min ahead.` : '';
    const lk = lockedAt(sel);
    const up = lk ? `<button class="go" disabled>🔒 ${lockWhy(sel)}</button>` : top ? '<button class="go" disabled>Top level reached</button>' : capped ? `<button class="go" disabled>Needs nest level ${lvl + 1}</button>` : busyButton(n, sel) || `<button class="go" data-act="up-${sel}" ${afford(p.res, c) ? '' : 'disabled'}>Upgrade<small>${costText(c)}${waitNote(p, n, sel, lvl + 1)}</small></button>`;
    card = `${head(b.name, `Level ${lvl} of ${MAX_LEVEL}`)}
      <p class="note">${b.does}${extra}</p>${top || lk ? '' : dearerNote(p, n)}
      <div class="nv-acts">${lk ? '' : sel === 'signal' ? expButton(p, n) : ''}${!lk && sel === 'lookout' ? `<button class="go alt" data-act="nv-look">Look out<small>${metres(lookoutView(lvl))} around</small></button>` : ''}${up}</div>
      ${sel !== 'lookout' && !lk ? upTiles(p, n, sel) : ''}
      ${sel === 'lookout' && !lk ? scoutPanel(p, n) + ambushPanel(p, n) : ''}
      ${sel === 'lookout' && myPosts(p).length ? `<h4 class="nv-sub">Your lookout posts</h4><div class="nv-posts">${myPosts(p).map((x) => `<button class="ghost" data-act="postlook-${esc(x.id)}">${esc(postName(x))}<small>${metres(POST.view(x.level))} around</small></button>`).join('')}</div>` : ''}`;
  }
  const noHint = !sel && !deco && (nvTaps() >= 3 || levelOf(p.xp) >= 5);
  if (!sel && !deco) card = noHint ? '' : `<p class="nv-hint">${S.nvHinted ? 'Tap a building to see it' : 'Tap a building to see it. Drag to look around, pinch to zoom'}</p>`;
  const cd = $('#nvCard'); cd.hidden = noHint; cd.classList.toggle('empty', !sel && !deco); const all = !!sel && S.nv.more === sel; cd.classList.toggle('all', all);
  if (cd._html !== card) { const at = deco ? cd.scrollTop : 0; cd.innerHTML = card; cd._html = card; cd.scrollTop = at; }
  if (all) cd.querySelectorAll('.nv-read').forEach((b) => b.remove());
  else for (const x of cd.querySelectorAll('.note')) if (x.scrollHeight > x.clientHeight + 2 && !x.nextElementSibling?.classList.contains('nv-read')) x.insertAdjacentHTML('afterend', '<button class="link nv-read" data-act="readmore">Read more</button>');
}

function mins(m) { return m < 1 ? '<1 min' : m < 90 ? `${Math.round(m)} min` : `${(m / 60).toFixed(1)} h`; }
// "Fly from": which of your nests the birds leave from. Starts on the closest nest with birds at home.
function flyFrom(p, toPos) {
  const s = S.sheet, from = launchNest(p, toPos, s.from);
  s.from = from.id;
  const opts = [...p.nests].sort((a, b) => distance(a, toPos) - distance(b, toPos)).map((n) => {
    const i = p.nests.indexOf(n);
    const reach = canFlyFrom(p, n, toPos);
    return `<option value="${n.id}" ${n.id === from.id ? 'selected' : ''} ${n.birds > 0 && reach ? '' : 'disabled'}>${esc(nestName(n, i))} · ${n.birds} bird${n.birds === 1 ? '' : 's'} · ${reach ? mins(flightMinutes(p, n, toPos) / speed()) : 'no route'}</option>`;
  }).join('');
  const blocked = !canFlyFrom(p, from, toPos);
  const html = (p.nests.length > 1 ? `<label class="fly-from"><span>Fly from</span><select id="flyFrom">${opts}</select></label>` : '')
    + (blocked ? `<p class="note">None of your nests with birds at home has a route here. Birds can only fly ${dist(REACH.nest1)} to ${dist(REACH.nest)} from the nest they leave (more at higher nest levels), or onwards along a chain of waystations from it.</p>` : '');
  return { from, html, flight: flightMinutes(p, from, toPos) / speed(), blocked };
}
// How an attack should go, with the same sums as when it lands. mine: what each of your birds there fights like.
// need: the fewest birds that win. safe: the fewest that should win comfortably. reserves: birds left to beat after this wave.
const attackMeans = { yes: 'Should win', tight: 'Tight', no: 'Likely to lose' };
function outpostGuard(o) {
  if (!o.owner) return { defence: (o.pigeons || 0) * PIGEON.strength, reserves: 0 };
  const wave = waveOf(o.birds), sum = (x) => Object.values(x).reduce((a, b) => a + b, 0), k = outpostDefence(o) * groundFight(o.team, o);
  return { defence: Object.entries(wave).reduce((a, [id, c]) => a + c * birdStrength(S.players[id]) * guardWorth(o, id, now()) * k, 0) + helpStrength(towerHelpers(o.team, o, null)), reserves: sum(o.birds) - sum(wave) };
}
function structGuard(st) {
  if (st.kind === 'rookery') return { defence: 0, reserves: 0, none: true }; // it can't defend itself
  const k = st.kind === 'tree' ? groundFight(st.team, st) : 1;
  return { defence: Object.entries(st.birds || {}).reduce((a, [id, c]) => a + c * birdStrength(S.players[id]) * guardWorth(st, id, now()) * k, 0) + structDefence(st) + helpStrength(towerHelpers(st.team, st, st.id)), reserves: 0 };
}
// c: the conditions when they land (condNow), or null for a plain fight with no luck.
const edgeOn = (c) => (1 + Math.max(0, c?.edge || 0)) / (1 + Math.max(0, -(c?.edge || 0)));
const attackNeeds = ({ defence }, mine, c = null) => { const k = mine * edgeOn(c); return { need: Math.max(1, Math.floor(defence / k + 1e-9) + 1), safe: Math.max(1, Math.ceil((defence * 1.25) / k - 1e-9)) }; };
const attackLevel = ({ defence }, mine, n, c = null) => { if (!n) return 'no'; if (c) { const w = winChance(n * mine, defence, c.edge); return w >= 0.9 ? 'yes' : w >= 0.4 ? 'tight' : 'no'; } const x = fight(n * mine, defence); return !x.attackerWins ? 'no' : x.ratio < 1.25 ? 'tight' : 'yes'; };
// The conditions a flock should meet, from what's known of the weather now. The page redraws itself when the weather comes in.
let condDraw = 0;
const condNow = (pos, at, dir, ask = true) => conditions(peekWeather(pos, at, ask ? () => { clearTimeout(condDraw); condDraw = setTimeout(() => refreshSheet(true), 50); } : null), at, pos, dir);
// The same for settling a fight. No luck or weather while you're still on First steps.
const fightCond = async (pos, at, from, mine) => (mine && stepNow(me()) ? null : conditions(await weatherAt(pos, at), at, pos, from ? heading(from, pos) : null));
const flightCond = (p, f) => fightCond(f.toPos, f.arrive, f.from, true);
const condChips = (c, defending) => { const l = forecast(c, defending); return l.length ? `<span class="cond">${l.map(([i, say, good]) => `<i class="${good ? 'up' : 'dn'}">${i} ${upFirst(say)}</i>`).join('')}</span>` : ''; };
const myMight = (p, nest) => { const b = S.sheet?.royal ? canLead(p, now(), nest.id).find((x) => x.id === S.sheet.royal) : null; return nestStrength(nest) * (1 + (b ? worth(b, 'might') : 0)); };
// How likely, in plain words: [class, words].
function chanceSay(attack, defence, c) {
  const w = winChance(attack, defence, c.edge), tenths = Math.max(1, Math.min(9, Math.round(w * 10)));
  if (sureWin(attack, defence)) return ['hold', 'Certain win'];
  if (w <= 0) return ['fall', "Can't win"];
  return w >= 0.9 ? ['hold', 'Should win, 9 in 10'] : w >= 0.6 ? ['even', `Likely win, ${tenths} in 10`] : w >= 0.4 ? ['even', `Could go either way, ${tenths} in 10`] : ['fall', `Likely to lose, ${tenths} in 10`];
}
// The number to send, starting at what should win (and never under 4, as the ones left hold the place), and a plain word on how it would go.
function attackPicker(p, guard, nest, share, to, flight) {
  const c = stepNow(p) || guard.none ? null : condNow(to, now() + flight * 60e3, heading(nest, to));
  const each = myMight(p, nest) * share, { need, safe } = attackNeeds(guard, each, c), picker = countPicker(nest.birds, 'at home', Math.max(4, safe)), n = S.sheet.count, lv = attackLevel(guard, each, n, c);
  const [cls, words] = c ? chanceSay(n * each, guard.defence, c) : [{ yes: 'hold', tight: 'even', no: 'fall' }[lv], attackMeans[lv]];
  const more = safe <= nest.birds ? ` ${safe} would be safer.` : '';
  const say = n * each * edgeOn(c) <= guard.defence ? (need > nest.birds ? `You'd need about ${need}, more than you have at home here.` : safe === need ? `${safe} should do it.` : safe > nest.birds ? `${need} would give you an even chance.` : c ? `${need} would make it about even. ${safe} should do it.` : `You need at least ${need}. ${safe} should do it.`) : lv === 'yes' ? 'That should be plenty.' : c ? `It's close, so you'd lose a lot of birds either way.${more}` : `You'd win, but lose a lot of birds.${more}`;
  const chips = condChips(c);
  return `${picker}<p class="atk-odds"><span class="odds ${cls}">${words}</span><small>${say}${guard.reserves > 0 ? ` ${nBirds(guard.reserves)} in reserve would still hold it, so it takes more than one attack.` : ''}</small></p>${chips ? `<div class="cond-row"><small>Forecast for when they land</small>${chips}</div>` : ''}`;
}
// Your birds already on their way to a place, for its card. The time left is filled in by landTimes, so the page isn't redrawn every second.
const flyingTo = (p, id) => (p.flights || []).filter((f) => f.target?.id === id && f.purpose !== 'return').sort((a, b) => a.arrive - b.arrive);
function onWayHtml(p, id) {
  const list = flyingTo(p, id); if (!list.length) return '';
  return `<ul class="olist on-way">${list.map((f) => { const war = f.purpose === 'attack', what = war ? 'attacking' : f.purpose === 'haul' ? 'collecting your stash' : 'on the way';
    return `<li class="fly${war ? ' war' : ''}"><span class="ui-ic">${war ? '⚔️' : f.purpose === 'haul' ? '📦' : '🐦'}</span><span class="ot"><b>${nBirds(f.count)} ${what}</b><small>Landing in</small></span><b class="fly-t" data-land="${f.arrive}"></b><span class="cv-bar" aria-hidden="true"><i data-from="${f.depart}" data-to="${f.arrive}"></i></span></li>`; }).join('')}</ul>`;
}
function landTimes() {
  const t = now();
  for (const el of document.querySelectorAll('#sheetBody [data-land]')) el.textContent = countdown(Math.max(0, el.dataset.land - t));
  for (const el of document.querySelectorAll('#sheetBody [data-from]')) el.style.width = `${Math.round(100 * Math.min(1, Math.max(0, (t - el.dataset.from) / Math.max(1, el.dataset.to - el.dataset.from))))}%`;
}
// A part of a page you can fold away. What it holds shows in its heading.
const fold = (title, sum, body, open = false, cls = '') => `<details class="fold ${cls}"${open ? ' open' : ''}><summary><b>${title}</b>${sum ? `<small>${sum}</small>` : ''}</summary><div>${body}</div></details>`;
function countPicker(max, where = 'at home', start = 4) {
  const s = S.sheet; s.max = max;
  if (s.count == null || s.count > max) s.count = Math.min(max, start);
  if (s.count < 1) s.count = Math.min(1, max);
  return `<div class="picker"><button data-act="less" aria-label="Fewer birds">−</button><b>${s.count}</b><button data-act="more" aria-label="More birds">+</button><small>of ${max} ${where}</small></div>`;
}

// Who has birds at a team outpost: each player's character, name and birds, and how the waves stack up.
let peopleBusy = false;
function holdersTable(o, p) {
  const rows = Object.entries(o.birds || {}).filter(([, n]) => n > 0).sort((a, b) => (b[0] === o.owner) - (a[0] === o.owner) || b[1] - a[1]);
  const total = stationedTotal(o), waves = Math.max(1, Math.ceil(total / SHARE.wave)), helping = (q) => (S.players[q]?.helping || []).some((h) => h.tid === o.id);
  const color = TEAMS[o.team].color, people = rows.map(([q, n]) => ({ q, n, look: lookOf(q) })), missing = people.filter((x) => personThumb(color, x.look) == null);
  if (missing.length && !peopleBusy) { peopleBusy = true; personThumbs(color, missing.map((x) => x.look)).then(() => { if (S.sheet?.kind === 'outpost') refreshSheet(true); }).catch(() => {}).finally(() => { peopleBusy = false; }); }
  return `<ul class="holders" style="--c:${color}">${people.map(({ q, n, look }) => { const pic = personThumb(color, look); return `<li class="${q === p.id ? 'me' : ''}"><span class="who-pic">${pic ? `<img src="${pic}" alt="">` : pic === '' ? faceSvg(color, 62, look) : ''}</span><b>${esc(S.players[q]?.name || 'someone')}${npcTag(q)}</b><span class="who-birds" aria-label="${n} birds">${teamLogo(o.team, 20)}${n}</span>${q === o.owner || q === p.id || q === remoteAt(o) || n > SHARE.perPlayer ? `<small>${[q === o.owner ? 'owner' : '', q === p.id ? 'you' : '', q === remoteAt(o) ? 'from afar' : '', n > SHARE.perPlayer ? 'helping' : ''].filter(Boolean).join(' · ')}</small>` : ''}</li>`; }).join('')}</ul>
  <p class="note">${rows.length} of ${SHARE.seats} places taken, up to ${SHARE.perPlayer} birds each. ${total > SHARE.wave ? `Attackers face ${waves} waves of up to ${SHARE.wave} birds: the rest wait as reserves.` : `Up to ${SHARE.wave} birds defend at once.`}</p>`;
}
// ---------- attacking from afar ----------
// An outpost you have a badge at can be attacked without being there, as long as your birds have a route. They fight
// at a fraction of their strength (more with a better badge). Only one at a time, and never just after it's been taken.
const afarShare = (p, o) => badgeTier(p.badges?.[o.id]?.pts).tier?.afar || 0;
function afarWhy(p, o) {
  if (!afarShare(p, o)) return 'You need a badge here to attack from afar';
  if (o.owner && o.team !== p.team && truceAt(o)) return `Truce until ${dayClock(kingEnds(truceAt(o)))}`;
  if (o.owner && intel(o, 'outpost').fog) return 'Scout it first';
  const wait = o.owner && o.takenAt ? o.takenAt + (RANGE.afarHours * HOUR) / speed() - now() : 0;
  if (wait > 0) return `Just taken. Can be attacked from afar in ${timeLeft(wait)}`;
  const out = (p.flights || []).find((f) => f.afar && f.purpose === 'attack');
  return out ? `You already have an attack from afar in the air. It lands in ${timeLeft(out.arrive - now())}` : '';
}
// ...and more again from a nest with long-range upgrades at its Training Perch.
const afarPower = (p, o, n) => (afarShare(p, o) ? afarShare(p, o) + upStat(n, 'afar') : 0);
function afarHtml(p, o, here, flight, nest) {
  const share = afarPower(p, o, nest), why = afarWhy(p, o), n = S.sheet.count, pc = (x) => `${Math.round(x * 100)}%`;
  if (!share || lockedAt('badge')) return `<button class="go" disabled>Walk closer to attack (${metres(here)} away)</button>${lockedAt('badge') ? '' : `<p class="note">Earn a ${BADGE_TIERS[0].name} badge here and you can attack it from afar.</p>`}`;
  const next = badgeTier(p.badges[o.id].pts).next, like = (n * share).toFixed(1).replace(/\.0$/, '');
  return `<p class="note">🏠 You're not there, so your birds fight at <b>${pc(share)}</b> strength: ${n} fight${n === 1 ? 's' : ''} like ${like}.${next ? ` With a ${next.name} badge it's ${pc(next.afar + upStat(nest, 'afar'))}.` : ''} Walk within ${RANGE.outpostAttack} m for full strength.</p>`
    + (why ? `<button class="go" disabled>${esc(why)}</button>` : `<button class="go danger" data-act="attack-afar">Attack from afar with ${n} · ${mins(flight)} flight</button>`);
}
function outpostSheet() {
  const p = me(); let o = outpostView(S.sheet.id);
  if (!o) return '<p>That outpost is gone.</p>';
  const iv = intel(o, 'outpost');
  if (iv.fog) return fogOutpostCard(p, o);
  if (iv.snap) o = { ...o, birds: iv.snap.birds || {}, upgrades: iv.snap.upgrades || {} };
  const seenNote = iv.snap ? `<p class="note seen-note">🔭 Seen from the air ${ago(iv.t)}. It may have changed since.</p>` : iv.scout ? '<p class="note seen-note">🔭 Being watched from the air right now.</p>' : '';
  const ownerP = o.owner && S.players[o.owner];
  const color = o.team ? TEAMS[o.team].color : PIGEON_COLOR;
  const here = S.pos ? distance(S.pos, o) : Infinity;
  const fromNest = nearestNest(p, o);
  const fly = flyFrom(p, o), flight = fly.flight;
  const friendly = o.owner && o.team === p.team;
  const mineHere = o.birds?.[p.id] || 0;
  const ownerTitle = ownerP ? (o.owner === p.id ? titleOf(p) : ownerP.title) : '', held = o.owner ? `${esc(ownerP?.name || 'A player')}${ownerTitle ? `, ${esc(String(ownerTitle).slice(0, 24))}` : ''}${npcTag(o.owner)} · ${TEAMS[o.team].name} team` : 'Held by pigeons';
  const kindText = o.owner ? `${RES_NAME[o.res] || 'Grain'} mine` : `Take it to make it your ${RES_NAME[o.res]?.toLowerCase() || 'grain'} mine`;
  const towersHere = o.owner ? towerHelpers(o.team, o, null) : [];
  const stationed = (o.owner ? Object.entries(o.birds).filter(([, n]) => n > 0).map(([pid, n]) => `${esc(S.players[pid]?.name || 'someone')} ${n}`).join(', ') : `${o.pigeons} pigeons`) + (towersHere.length ? `, +${helpCount(towersHere)} from ${TEAMS[o.team].name} watchtower${towersHere.length > 1 ? 's' : ''} if attacked` : '');
  const sentOff = flyingTo(p, o.id).some((f) => f.purpose === 'attack');
  let actions = '', extra = '', ups = ''; // extra: what's worth knowing but not doing first. ups: upgrades, shown last, under the controls for your birds
  if (friendly) actions += attackNotes(p, S.outposts[o.id], 'outpost');
  if (o.owner === p.id && !lockedAt('defence')) {
    ups += '<p class="note">Upgrades are lost if another team captures this outpost.</p>';
    const pics = upgradeThumbs(o.res), pic = (k, built) => `<span class="up-pic${built ? ' built' : ''}" aria-hidden="true">${pics[k] ? `<img src="${pics[k]}" alt="">` : ''}</span>`;
    for (const [k, u] of Object.entries(OUTPOST_UPGRADES)) {
      if (u.only && u.only !== 'mine') continue;
      ups += o.upgrades?.[k]
        ? `<div class="bld">${pic(k, true)}<span class="txt"><b>${u.name}</b><small>${u.does} Built.</small></span></div>`
        : `<div class="bld">${pic(k)}<span class="txt"><b>${u.name}</b><small>${u.does}</small></span><button data-act="oup-${k}" ${afford(p.res, u.cost) ? '' : 'disabled'}>Build<small>${costText(u.cost)}</small></button></div>`;
    }
  }
  if (o.owner && mineHere > 0) {
    const why = [placeBoost(p, o) > 1 ? `What you earn here includes +${Math.round((placeBoost(p, o) - 1) * 100)}% from your team's territory.` : '', postShares(p, o).length > 1 ? 'Your birds here flew from different nests, and each earns for the distance from its own, so the hourly rate is the average.' : '', mineCut(p, o) ? '<b>Cut off:</b> none of your nests has a route here any more, so it pays half until one does (fix or rebuild the waystations on the way).' : ''].filter(Boolean);
    if (why.length) actions += `<p class="note">${why.join(' ')}</p>`;
  }
  if (friendly && calmAt(o)) actions += `<p class="note">🛡️ No pigeon attacks here for another ${calmLeft(calmAt(o))}: the Pigeon King was beaten near ${esc(calmAt(o).name)}. Other teams can still attack.</p>`;
  if (homeBirds(p) > 0 && !canReach(p, o)) actions += `<h3>${friendly ? 'Send birds here' : 'Attack'}</h3><p class="note">${tooFarNote}</p>${campOffer(p)}`;
  else if (homeBirds(p) > 0) {
    if (friendly) {
      const due = o.owner !== p.id ? threatAt(o, 'outpost') : null, inTime = due && now() + flight * 60e3 < due;
      if (inTime && !mineHere) actions += `<h3>Help defend it</h3><p class="note">An attack lands in ${timeLeft(due - now())}. Answer the call from anywhere: birds that land in time help hold it, earn gold if it holds, then fly home.</p>${fly.html}${countPicker(fly.from.birds)}<button class="go" data-act="station">Send ${S.sheet.count} to help · ${mins(flight)}</button>`;
      else if (mineHere > 0) { /* handled by the "Your birds here" control below */ }
      else if (!shareRoom(o, p.id)) actions += `<h3>Send birds here</h3><p class="note">Full: all ${SHARE.seats} places are taken by teammates.</p>`;
      else if (!firstStationOK(p, o)) actions += `<h3>Send birds here</h3><p class="note">${esc(afarJoinWhy(p, o))}. Walk within ${RANGE.outpostAttack} m to join; after that you can add more birds or call them home from anywhere.</p><button class="go" disabled>Walk closer to send birds (${metres(here)} away)</button>`;
      else actions += `<h3>Send birds here</h3>${fly.html}${ambushWarn(p, fly.from, o)}${countPicker(Math.min(fly.from.birds, shareRoom(o, p.id)))}${atOutpost(o) ? '' : '<p class="note">🏠 You\'re not there, so you\'ll use the one place here for a player from afar. Visit when you can, and it\'s free for a teammate again.</p>'}<button class="go" data-act="station">Send ${S.sheet.count}${atOutpost(o) ? '' : ' from afar'} · ${mins(flight)}</button>`;
    } else {
      const inRange = here <= RANGE.outpostAttack, peace = o.owner ? truceHtml(p, o, flight) : '';
      if (peace) actions += peace; else actions += `<h3>${sentOff ? 'Send more to attack' : 'Attack'}</h3>${fly.html}${ambushWarn(p, fly.from, o)}${attackPicker(p, outpostGuard(o), fly.from, inRange ? 1 : afarPower(p, o, fly.from) || 1, o, flight)}${royalPick(p, fly.from.id)}`;
      if (!peace) actions += inRange
        ? `<button class="go danger${sentOff ? ' again' : ''}" data-act="attack">${sentOff ? `Attack with ${S.sheet.count} more` : `Attack with ${S.sheet.count}`} · ${mins(flight)} flight</button>`
        : afarHtml(p, o, here, flight, fly.from);
      if (!peace) actions += rookLaunchHtml(p, o, inRange);
    }
  } else actions += '<p class="note">No birds at home right now.</p>';
  if (iv.snap) actions += `<h3>Scout it again</h3>${scoutButton(p, o, o.name)}`; // old news: send another look
  // One control for your own birds here: choose how many you want, and the button sends more or calls some home.
  if (mineHere > 0) {
    const s = S.sheet, canSend = friendly && homeBirds(p) > 0 && canReach(p, o);
    const addMax = canSend ? Math.min(fly.from.birds, shareRoom(o, p.id)) : 0, top = mineHere + addMax;
    const stuck = stuckAt(p, o, mineHere);
    if (s.want == null || s.want > top) s.want = mineHere;
    if (s.want < stuck) s.want = stuck;
    const diff = s.want - mineHere;
    const lose = s.want === 0 && o.owner === p.id && stationedTotal(o) === mineHere;
    const btn = diff > 0 ? `<button class="go" data-act="want-go">Send ${diff} more from ${esc(nestName(fly.from, p.nests.indexOf(fly.from)))} · ${mins(flight)}</button>`
      : diff < 0 ? `<button class="ghost${lose ? ' warn' : ''}" data-act="want-go">Call ${-diff} home${lose ? ' (gives it back to the pigeons)' : ''}</button>`
      : `<button class="ghost" disabled>Tap − or + to change</button>`;
    const hint = addMax > 0 ? `${fly.from.birds} at home · up to ${mineHere + Math.min(shareRoom(o, p.id), fly.from.birds)} here` : !canSend && friendly && homeBirds(p) > 0 ? 'none of your nests can reach it right now' : homeBirds(p) ? `you have the most allowed (${SHARE.perPlayer})` : 'no birds at home to send';
    actions += `<div class="want"><h3>Your birds here</h3>${diff > 0 ? fly.html : ''}<div class="picker"><button data-act="wless" aria-label="Fewer birds here">−</button><b>${s.want}</b><button data-act="wmore" aria-label="More birds here">+</button><small>now ${mineHere}<br>${hint}</small></div>${btn}${stuck ? stuckNote(stuck) : ''}</div>`;
  }
  if (friendly && !iv.snap) extra += guardBlock(p, o);
  if (friendly) extra += stashBlock(p, o, fly);
  else if (o.owner && !iv.snap) { const L = lootOf(o); if (L.amt >= 1) extra += `<p class="note">📦 Their stashes here hold about ${Math.round(L.amt / (L.share || 1))} ${o.res}. Take it and you'd win about ${Math.round(L.amt)} (up to ${STASH.lootHours / 24} days' worth).</p>`; }
  else if (o.owner && iv.snap?.loot >= 1) extra += `<p class="note">📦 When seen, taking it would have won about ${Math.round(iv.snap.loot)} ${o.res} from their stashes.</p>`;
  const ids = myOutposts(p).map((x) => x.o.id), pos = ids.indexOf(o.id);
  const nav = `<div class="op-nav">${backBtn()}${pos >= 0 && ids.length > 1 ? `<span class="op-step"><button data-act="op-prev" aria-label="Previous outpost">‹</button><small>${pos + 1} of ${ids.length}</small><button data-act="op-next" aria-label="Next outpost">›</button></span>` : ''}</div>`;
  const stats = `<div class="stats four"><div><b>${o.owner ? stationedTotal(o) : o.pigeons}</b><small>${o.owner ? (stationedTotal(o) === 1 ? 'bird here' : 'birds here') : 'pigeons (half strength)'}</small></div><div><b>${metres(here)}</b><small>from you</small></div><div><b>${mins(flight)}</b><small>flight from nest</small></div>${rateStat(p, o, fly.from)}</div>`;
  const about = `<p class="note">${kindText}. ${o.owner ? (towersHere.length ? `Plus ${helpCount(towersHere)} from ${TEAMS[o.team].name} watchtower${towersHere.length > 1 ? 's' : ''} if attacked.` : '') : 'Birds here: ' + stationed + '.'}${outpostCover(o) ? ` Protected by ${outpostCover(o) / COVER_BONUS} defence post${outpostCover(o) / COVER_BONUS === 1 ? '' : 's'} nearby.` : ''}</p>`;
  const built = Object.keys(OUTPOST_UPGRADES).filter((k) => o.upgrades?.[k]).length;
  const rest = `${stepNow(p) || o.look === 'wild' ? '' : artRow(p, o, now(), RANGE.outpostAttack)}${badgeBlock(p, o)}${tagRow(p, o)}${o.owner ? holdersTable(o, p) + (iv.snap ? '' : guardsNote(o)) : ''}`;
  const end = `${extra}${battlesHere(p, o)}${groundHtml(p, o)}${ups ? fold('Upgrades', built ? `${built} built` : 'None built', ups) : ''}`;
  // What you came to do goes first: attacking once you're close enough, or your own birds here. The picture and the rest follow.
  const top = `${nav}${mobHere(p, o.id)}`, head = `${resHead(o, color, esc(o.name), held)}${seenNote}${stats}${onWayHtml(p, o.id)}`, guide = guideRow({ type: 'outpost', id: o.id, name: o.name, lat: o.lat, lng: o.lng });
  if (!friendly && here <= RANGE.outpostAttack) return `${top}${head}${actions}${about}${photoBlock(o)}${rest}${end}`;
  if (friendly && mineHere > 0) return `${top}${photoBlock(o, 'small')}${head}${actions}${guide}${end}${rest}${about}`;
  return `${top}${photoBlock(o)}${head}${guide}${actions}${rest}${about}${end}`;
}

function badgeBlock(p, o) {
  if (lockedAt('badge')) return '';
  const pts = p.badges?.[o.id]?.pts || 0, b = badgeTier(pts);
  const title = b.tier ? `${b.tier.name} badge` : 'No badge yet';
  const sub = b.next ? `${Math.floor(pts)} of ${b.next.at} points to ${b.next.name}` : 'Top badge!';
  const perk = b.tier ? ` Mines here pay you ${Math.round(b.tier.bonus * 100)}% more, and your birds can attack it from afar at ${Math.round(b.tier.afar * 100)}% strength, or join your team here from afar.` : '';
  return `<div class="badge-box">${badgeSvg(b.i, 40)}<span><b>${title}</b><span class="bar"><i style="width:${Math.round(b.pct * 100)}%;background:${(b.next || b.tier).colour}"></i></span>
    ${S.badgeInfo ? `<small>${sub}.${perk}</small><small>Earn points by attacking here, taking it, sending birds and fighting off pigeons, and for every hour your birds hold it.</small>` : ''}</span><button class="info-i" data-act="badge-info" aria-label="About this badge" aria-expanded="${!!S.badgeInfo}">i</button></div>`;
}
// A nest's name: the one you gave it, or a plain default.
function nestName(n, i) { return n.camp ? 'Travel camp' : n.name || (n.main ? 'Home nest' : `Nest ${i + 1}`); }
// The nest the Nest tab is showing: the one you picked, or else the one you're nearest.
function selNest(p) {
  const s = (S.sheet?.kind === 'nest' && S.sheet) || S.nv || S.sheet || {};
  const real = realNests(p);
  let n = real.find((x) => x.id === s.nest) || (S.nv && real.find((x) => x.id === S.nv.nest));
  if (!n) { n = S.pos ? nearestNest({ nests: real }, S.pos).nest : p.nests.find((x) => x.main) || p.nests[0]; if (!p.nests.some((x) => x.id === s.nest)) s.nest = n.id; }
  return n;
}
// Birds already flying in to a nest (coming home or moving in), so it isn't overfilled.
function incomingTo(p, n) { return (p.flights || []).filter((f) => (f.purpose === 'migrate' || f.purpose === 'return') && f.target?.id === n.id).reduce((a, f) => a + f.count, 0); }
function nestButton(p, n, short) {
  if (n.level >= MAX_LEVEL) return '<button class="go" disabled>Top level reached</button>';
  const busy = busyButton(n, 'nest'); if (busy) return busy;
  const cost = workCost(p, n, 'nest'), wait = waitNote(p, n, 'nest', n.level + 1);
  const need = levelForNest(n.level + 1), have = levelOf(p.xp);
  if (short && have < need) return `<button class="go" disabled>Upgrade<small>needs player level ${need}</small></button>`;
  if (short) return `<button class="go" data-act="up-nest" ${afford(p.res, cost) ? '' : 'disabled'}>Upgrade<small>${costText(cost)}${wait}</small></button>`;
  if (have < need) return `<button class="go" disabled>Nest level ${n.level + 1} unlocks at player level ${need}</button><p class="note">You're level ${have}. Earn XP by taking outposts and upgrading.</p>`;
  return `<button class="go" data-act="up-nest" ${afford(p.res, cost) ? '' : 'disabled'}>Upgrade this nest to level ${n.level + 1} · ${costText(cost)}${wait}</button>`;
}
// What the 3D page has no room for: the nest's name, and moving birds between nests.
function nestSheet() {
  const p = me(), s = S.sheet, n = selNest(p), i = p.nests.indexOf(n), real = realNests(p);
  // moving birds to another of your nests
  let move = '';
  if (real.length > 1) {
    const others = real.filter((x) => x !== n);
    if (!others.some((x) => x.id === s.to)) s.to = others[0].id;
    const to = p.nests.find((x) => x.id === s.to), room = Math.max(0, nestCap(to) - to.birds - incomingTo(p, to));
    const max = Math.min(n.birds, room);
    move = `<h3>Move birds to another nest</h3>
      <label class="fly-from"><span>Move to</span><select id="moveTo">${others.map((x) => `<option value="${x.id}" ${x === to ? 'selected' : ''}>${esc(nestName(x, p.nests.indexOf(x)))} · ${nestLinked(p, n, x) ? `room for ${Math.max(0, nestCap(x) - x.birds - incomingTo(p, x))} · ${mins(flightMinutes(p, n, x) / speed())}` : 'not connected'}</option>`).join('')}</select></label>
      ${!nestLinked(p, n, to) ? `<p class="note">Your birds can't fly there yet: these nests aren't connected. Each nest covers ${dist(REACH.nest1)} to ${dist(REACH.nest)}, depending on its level. Link them with a chain of waystations (each covers ${dist(REACH.waystation)}), then birds can move along it, however far.</p>`
        : max > 0 ? `${countPicker(max)}<button class="go" data-act="migrate">Move ${s.count} bird${s.count === 1 ? '' : 's'} · ${mins(flightMinutes(p, n, to) / speed())} flight</button>` : `<p class="note">${n.birds < 1 ? 'No birds at home here to move.' : 'No room in that nest.'}</p>`}
      <p class="note">Only birds at home can move. Birds at outposts come home first.</p>`;
  }
  return `<div class="head" style="--c:${TEAMS[p.team].color}"><h2>Manage ${esc(nestName(n, i))}</h2><p>${n.main ? 'First nest' : 'Extra nest'} · ${n.birds} of ${nestCap(n)} birds at home</p></div>
  ${guideRow(nestRef(p, n))}<h3>Name</h3><div class="nest-row"><input class="nest-name" data-nest="${n.id}" maxlength="24" value="${esc(nestName(n, i))}" aria-label="Name this nest"></div>
  <p class="note">Each nest has its own birds and buildings.</p>
  ${move}`;
}

// ---------- calls for help ----------
// When a teammate's outpost (or watchtower or great tree) is about to be attacked, everyone on the team whose birds
// can land there in time is told. Birds that arrive before the attack and help hold it earn gold and XP (more the
// further they flew), then fly home by themselves.
const HELPABLE = new Set(['tower', 'tree']);
const HELP = { goldPerBird: 1, goldPerBirdMile: 0.5, maxMiles: 20, xpPerBird: 6, ownerGoldPerBird: 1 };
// The next attack due at an outpost or structure (pigeons, or another team's birds), or null.
function threatAt(rec, type) {
  const t = now(); let at = Infinity;
  if (type !== 'struct' && rec.pigeonRaid?.at > t) at = rec.pigeonRaid.at;
  for (const x of Object.values(rec.inbound || {})) if (x.team !== rec.team && x.at > t) at = Math.min(at, x.at);
  return at === Infinity ? null : at;
}
function planDistance(from, stops, to) { const pts = [from, ...(stops || []), to]; return pts.slice(1).reduce((a, b, i) => a + distance(pts[i], b), 0); }
// The quickest of your nests that can get birds there before the attack lands.
function helpOption(p, a) {
  if (!p || a.at <= now()) return null;
  const rec = a.kind === 'struct' ? S.structs[a.tid] : S.outposts[a.tid];
  if (rec && rec.team !== p.team) return null; // already lost
  let best = null;
  for (const n of p.nests) {
    if (!(n.birds > 0) || !canFlyFrom(p, n, a)) continue;
    const arrive = planFlight(p, n, a).arrive;
    if (arrive < a.at - 5000 && (!best || arrive < best.arrive)) best = { nest: n, arrive };
  }
  return best;
}
function gotSeen(a) { // a teammate's scout saw these
  for (const x of a.seen || []) if (x?.id && (!S.teamSeen[x.id] || S.teamSeen[x.id].t < x.t)) S.teamSeen[x.id] = x;
  renderMarkers(); if (S.sheet?.kind === 'outpost' || S.sheet?.kind === 'struct') refreshSheet(true);
}
function gotAlert(a) {
  const p = me(); if (!p || !a) return;
  if (a.kind === 'air') { if (a.from) gotAir(a); return; }
  if (a.from === p.id) return;
  if (a.at < now() - HOUR / 6) { S.store.dropAlert(p.team, a.id); return; } // old: tidy it away
  if (a.kind === 'seen') return gotSeen(a);
  if (a.at <= now() || a.owner === p.id || S.alerts[a.id]) return;
  S.alerts[a.id] = a;
  if (a.kind === 'fire') {
    if (a.flat != null && !S.structs[a.fid] && p.nests.some((n) => canFlyFrom(p, n, a))) loadSpot({ lat: a.flat, lng: a.flng }); // a long way off, but your birds can join in
    if (a.by !== p.id && !lockedAt('fire')) { log(`🔥 ${a.who} lit a signal fire: a team strike on ${a.name} at ${clock(a.at)}. Open Defence to join.`, true); pop({ title: `${a.who} lit a signal fire`, sub: `Team strike on ${a.name} at ${clock(a.at)}. Tap to join.`, icon: '🔥', tap: tapDefence }); }
    if (['birds', 'defence'].includes(S.sheet?.kind)) refreshSheet(true);
    return;
  }
  if (a.kind === 'muster') {
    log(`⚠ ${a.who} birds are gathering at a hidden rookery somewhere near ${a.name}, ready to attack within about ${dist(ROOK.reach)}. A scouting tower nearby can help you find it before they set off.`, true);
    pop({ warn: true, title: `${a.who} birds are gathering`, sub: `At a hidden rookery near ${a.name}, ready to attack within about ${dist(ROOK.reach)}.`, icon: '🐦‍⬛', tap: tapDefence });
    if (['birds', 'defence'].includes(S.sheet?.kind)) refreshSheet(true);
    return;
  }
  const opt = helpOption(p, a);
  if (opt) {
    const what = a.who === 'Pigeons' ? `${a.count} pigeons` : `${a.count} of ${a.who}'s birds`;
    logAt({ type: a.kind, id: a.tid, name: a.name, lat: a.lat, lng: a.lng }, `🤝 Your team needs help at ${a.name}: ${what} land in ${timeLeft(a.at - now())}. Your birds can get there in time. Open Defence to send help.`, true);
    pop({ warn: true, title: `Help needed at ${a.name}`, sub: `${what} land in ${timeLeft(a.at - now())}. Your birds can get there in time.`, icon: '🤝', tap: tapDefence });
  }
  if (['birds', 'defence'].includes(S.sheet?.kind)) refreshSheet(true);
}
// Team needs: your team's places that could do with birds, wherever they are, as long as yours can fly there. The most urgent
// first, then the quickest to reach. Only what's wanted and how far off it is: nothing about what's round it.
const NEEDS_SHOWN = 6;
function teamNeeds(p) {
  const t = now(), going = new Set((p.flights || []).filter((f) => f.target?.type === 'struct').map((f) => f.target.id));
  const all = S.store.shared ? S.needs : Object.fromEntries(Object.values(S.structs).filter((st) => st?.team === p.team).map((st) => [st.id, needRec(st, t)]));
  const out = [];
  for (const [id, r] of Object.entries(all)) {
    if (!r?.k || needOld(r, t) || going.has(id)) continue; // your birds are on their way already
    const at = { id, lat: r.lat, lng: r.lng }, nest = p.nests.filter((n) => n.birds > 0 && canFlyFrom(p, n, at)).map((n) => ({ n, mins: flightMinutes(p, n, at) / speed() })).sort((a, b) => a.mins - b.mins)[0];
    if (nest) out.push({ id, r, mins: nest.mins, rank: r.k === 'rookery' ? 0 : r.f ? 1 : r.e ? 2 : 3 });
  }
  return out.sort((a, b) => a.rank - b.rank || a.mins - b.mins);
}
const NEED_ICON = { tower: '🗼', scout: '🔭', tree: '🌳', rookery: '🪶' };
function needsHtml(p) {
  if (!homeBirds(p)) return '';
  const list = teamNeeds(p), show = S.sheet?.allNeeds ? list : list.slice(0, NEEDS_SHOWN), from = S.pos || p.nests[0]; if (!list.length) return '';
  const birds = (n) => `${n} bird${n === 1 ? '' : 's'}`;
  const say = (r) => (r.k === 'rookery' ? `${esc(r.by || 'A teammate')} is asking for up to ${birds(r.n)}, ready for an attack.`
    : r.k === 'tree' ? (r.f ? 'It was just knocked down a stage, and has no birds defending it.' : 'No birds defending it.')
    : r.e ? `Not working: it has no birds. Room for ${r.n}.` : `Short of birds. Room for ${r.n} more.`);
  const rows = show.map(({ id, r, mins: m, rank }) => `<li class="${rank < 3 ? 'low' : 'ok'}"><span class="ot"><b>${NEED_ICON[r.k]} ${r.k === 'tree' ? STAGE_NAMES[r.s || 1] : STRUCTS[r.k].name}</b><small>${say(r)}</small><small class="st">${r.nm ? `${esc(r.nm)}, ` : ''}${metres(distance(from, r))} ${dirTo(from, r)} · ${mins(m)} by air</small></span><button class="mini" data-act="need-${esc(id)}">Send birds</button></li>`).join('');
  return `<h3>Team needs</h3><ul class="olist">${rows}</ul>${list.length > show.length ? `<button class="ghost" data-act="needs-all">Show ${list.length - show.length} more</button>` : ''}`;
}
function helpWantedHtml(p) {
  const gone = (a) => { const rec = a.kind === 'struct' ? S.structs[a.tid] : S.outposts[a.tid]; return rec && rec.team !== p.team; };
  const all = Object.values(S.alerts || {}).filter((a) => a.at > now()), musters = all.filter((a) => a.kind === 'muster');
  const fires = all.filter((a) => a.kind === 'fire' && S.structs[a.fid] && !lockedAt('fire'));
  const strike = fires.length ? `<h3 class="warn-h">Team strikes</h3><ul class="olist">${fires.map((a) => `<li><span class="ot"><b>🔥 ${esc(a.name)}</b><small>${esc(a.who)}'s signal fire: everyone lands together at ${clock(a.at)} (in ${timeLeft(a.at - now())}).</small></span><button class="mini hot" data-act="stgo-${esc(a.fid)}">Join</button></li>`).join('')}</ul>` : '';
  const list = all.filter((a) => a.kind !== 'muster' && a.kind !== 'fire' && !gone(a) && helpOption(p, a)).sort((x, y) => x.at - y.at); // only what your birds can get to in time
  const warn = musters.length ? `<h3 class="warn-h">Attacks being prepared</h3><ul class="olist">${musters.map((a) => `<li class="low"><span class="ot"><b>Near ${esc(a.name)}</b><small>${esc(a.who)} birds gathering at a hidden rookery. Expect an attack within about ${dist(ROOK.reach)} in roughly ${timeLeft(a.at - now())}.</small></span></li>`).join('')}</ul>` : '';
  if (!list.length) return strike + warn;
  const rows = list.map((a) => {
    const opt = helpOption(p, a), what = a.who === 'Pigeons' ? `${a.count} pigeons` : `${a.count} of ${esc(a.who)}'s birds`;
    const link = a.kind === 'struct' ? `stgo-${esc(a.tid)}` : `goto-${esc(a.tid)}`;
    const send = opt ? Math.min(opt.nest.birds, Math.max(1, a.count)) : 0;
    const from = opt ? `From ${esc(nestName(opt.nest, p.nests.indexOf(opt.nest)))}, lands in ${timeLeft(opt.arrive - now())}` : "Your birds can't get there in time";
    return `<li class="${opt ? 'low' : 'ok'}"><span class="ot"><button class="link" data-act="${link}">${esc(a.name || 'A teammate\'s outpost')}</button><small>${what} attack in ${timeLeft(a.at - now())}</small><small class="st">${from}</small></span>
      ${opt ? `<button class="mini hot" data-act="help-${esc(a.id)}" data-n="${send}">Send ${send}</button>` : ''}</li>`;
  }).join('');
  return strike + warn + `<h3 class="warn-h">Help wanted</h3><ul class="olist">${rows}</ul><p class="note">Teammates' places about to be attacked. Birds that land in time and help hold it earn gold and XP, more the further they fly, then fly home by themselves.</p>`;
}
// The same from a building.
async function callStructHome(id) {
  const p = me(), st = S.structs[id]; let n = 0, had = 0;
  if (!st || GIVEN.has(st.kind)) return; // birds given to towers stay there
  await S.store.txStruct(id, (cur) => {
    had = cur?.birds?.[p.id] || 0; n = had - stuckAt(p, st, had); if (n < 1) return undefined;
    const birds = { ...cur.birds }; if (had > n) birds[p.id] = had - n; else delete birds[p.id]; return tidyLend({ ...cur, birds });
  });
  if (had && n < 1) return toast(stuckText);
  if (n && n === had) guardLeave(p, id);
  if (n) { sendOff(p, st, n, had); logAt({ ...st, name: structName(st) }, `${n} birds leaving ${structName(st)}.`); savePlayer(true); }
}
// Call birds home from an outpost. want: how many (all of them if not given).
// ask: check before calling the last of your birds home even when teammates would still hold it. Gives back how many left.
async function callHome(id, want, ask = false) {
  const p = me(), o = outpostView(id); let n = 0, had = 0; if (!o) return 0;
  // Calling every bird home from an outpost you hold alone hands it back to the pigeons: check first.
  const mine = o.birds?.[p.id] || 0, stuck = stuckAt(p, o, mine);
  if (stuck) { want = Math.min(want || mine, mine - stuck); if (want < 1) { toast(stuckText); return 0; } }
  const alone = o.owner === p.id && stationedTotal(o) === mine;
  if (mine > 0 && (want || mine) >= mine && (alone || ask)) {
    const them = mine > 1 ? `all ${mine} of your birds` : 'your last bird', back = ` You'd have to walk back there to station birds again.${mine > 1 ? ' Leave one behind instead?' : ''}`;
    const pick = await askChoice({
      title: alone ? 'Lose this outpost?' : 'Leave this outpost?',
      text: alone ? `Calling ${them} home leaves ${o.name} empty, so it goes back to the pigeons${o.upgrades && Object.values(o.upgrades).some(Boolean) ? ' and its upgrades are lost' : ''}.${back}`
        : `Calling ${them} home from ${o.name} ${o.owner === p.id ? 'hands it to a teammate who still has birds there' : 'leaves it to your teammates'}.${back}`,
      buttons: [
        ...(mine > 1 ? [{ label: `Leave 1 behind (call ${mine - 1} home)`, value: 'leave', cls: 'go' }] : []),
        { label: mine > 1 ? 'Call them all home' : 'Call it home', value: 'all', cls: 'danger' },
        { label: 'Cancel', value: null, cls: 'ghost' },
      ],
    });
    if (!pick) return 0;
    if (pick === 'leave') want = mine - 1;
  }
  await S.store.txOutpost(id, (cur) => {
    if (!cur) return undefined;
    const have = had = cur.birds?.[p.id] || 0;
    n = Math.min(have - stuckAt(p, o, have), want || have); if (n < 1) { n = 0; return undefined; }
    const birds = { ...cur.birds };
    if (have - n > 0) { birds[p.id] = have - n; return { ...cur, birds }; }
    delete birds[p.id];
    if (cur.owner === p.id && Object.values(birds).every((x) => !x)) return { ...cur, owner: null, team: null, kind: null, birds: {}, pigeons: 1, pigeonRaid: null, upgrades: null };
    // The owner left but teammates are still here: it passes to whoever has the most birds there.
    if (cur.owner === p.id) return { ...cur, birds, owner: Object.entries(birds).sort((a, b) => b[1] - a[1])[0][0] };
    return { ...cur, birds };
  });
  if (n && n === had) guardLeave(p, id);
  if (n) { sendOff(p, o, n, had); logAt(o, `${n} bird${n > 1 ? 's' : ''} leaving ${o.name}.`); savePlayer(true); }
  return n;
}
// Your birds got there before the attack: remember, so they can be thanked (and sent home) once it's over.
function noteHelp(f, place) {
  if (!f.help) return;
  const p = me(), late = now() > f.help.at;
  p.helping = [...(p.helping || []), { id: uid(), type: f.target.type, tid: f.target.id, name: place.name, lat: place.lat, lng: place.lng, at: late ? now() - 4000 : f.help.at, count: f.count, fromId: f.fromId, miles: f.help.miles || 0, late }];
  if (!late) logAt({ ...f.target, name: place.name, ...f.toPos }, `Your ${f.count} bird${f.count > 1 ? 's' : ''} got to ${place.name} in time to help defend it.`);
}
// After the attack: thank helpers who held it, and send their birds home.
async function settleHelp() {
  const p = me(), t = now();
  for (const h of [...(p.helping || [])]) {
    if (t < h.at + 3000) continue;
    const isStruct = h.type === 'struct', rec = isStruct ? S.structs[h.tid] : S.outposts[h.tid];
    const pending = rec && rec.team === p.team && ((!isStruct && rec.pigeonRaid && rec.pigeonRaid.at <= h.at + 1000) || Object.values(rec.inbound || {}).some((x) => x.team !== p.team && x.at <= h.at + 1000 && x.at > t - DAY / speed()));
    const tooLong = t > h.at + DAY / speed();
    if (pending && !tooLong) continue; // the fight hasn't happened yet (its attacker or owner may be offline)
    p.helping = p.helping.filter((x) => x.id !== h.id);
    const have = rec?.team === p.team ? rec.birds?.[p.id] || 0 : 0;
    if (!have) { logAt({ type: h.type, id: h.tid, name: h.name, lat: h.lat, lng: h.lng }, `${h.name} fell to the attack despite your help.`, true); pop({ warn: true, title: `${h.name} fell`, sub: 'It fell to the attack despite your help.', tap: tapOutpost(h.tid) }); continue; }
    const k = Math.min(h.count, have);
    const take = (cur) => { if (!cur || !(cur.birds?.[p.id] > 0)) return undefined; const birds = { ...cur.birds }; birds[p.id] -= Math.min(k, birds[p.id]); if (!birds[p.id]) delete birds[p.id]; return { ...cur, birds }; };
    const r = await (isStruct ? S.store.txStruct(h.tid, take) : S.store.txOutpost(h.tid, take)).catch(() => null);
    if (r?.committed) returnHome(k, { lat: h.lat, lng: h.lng }, h.fromId);
    if (pending) { logAt({ type: h.type, id: h.tid, name: h.name, lat: h.lat, lng: h.lng }, `The attack on ${h.name} hasn't happened yet, so your birds are flying home.`); continue; }
    if (h.late) { logAt({ type: h.type, id: h.tid, name: h.name, lat: h.lat, lng: h.lng }, `Your birds got to ${h.name} too late to help, so they're flying home.`); continue; }
    const gold = Math.round(h.count * (HELP.goldPerBird + HELP.goldPerBirdMile * Math.min(HELP.maxMiles, h.miles)));
    p.res.gold += gold; gainXp(HELP.xpPerBird * h.count); bump('help'); contest.add('help', h);
    logAt({ type: h.type, id: h.tid, name: h.name, lat: h.lat, lng: h.lng }, `You helped hold ${h.name}! +${gold} gold. ${k} bird${k > 1 ? 's are' : ' is'} flying home.`, true);
    pop({ title: `You helped hold ${h.name}!`, sub: `${k} bird${k > 1 ? 's are' : ' is'} flying home.`, r: { gold }, icon: '🤝', tap: tapOutpost(h.tid) });
    notify(rec.owner, { gold: HELP.ownerGoldPerBird * h.count, pop: 'good', icon: '🤝', title: `${p.name} helped you hold ${h.name}`, oid: h.tid, text: `${p.name} helped you hold ${h.name} with ${h.count} bird${h.count > 1 ? 's' : ''}. +${HELP.ownerGoldPerBird * h.count} gold team bonus.` });
  }
  savePlayer();
}
const placeName = (rec, kind) => (kind !== 'struct' ? rec.name : rec.owner === me()?.id && rec.kind !== 'post' ? `your ${STRUCTS[rec.kind].name.toLowerCase()}` : structName(rec));
// Attacks on their way to one place: pigeons, and any other team's birds noted on it.
function attacksOn(rec, kind, p = me()) {
  const t = now(), out = [], name = placeName(rec, kind);
  if (kind !== 'struct' && rec.pigeonRaid && rec.pigeonRaid.at >= t - 5000) out.push({ who: 'Pigeons', count: rec.pigeonRaid.count, at: rec.pigeonRaid.at, id: rec.id, name, kind });
  const soon = ((20 + lookoutMinutes(p)) * 60e3) / speed();     // your Lookout spots them sooner
  for (const x of Object.values(rec.inbound || {})) {
    if (x.team === p.team || x.at < t || (x.at - t > soon && !x.npc)) continue;
    out.push({ who: x.who, by: x.by, npc: !!x.npc, str: x.str, team: x.team, count: x.count, at: x.at, dir: Number.isFinite(x.dir) ? x.dir : x.from ? heading(x.from, rec) : null, id: rec.id, name, kind });
  }
  return out.sort((x, y) => x.at - y.at);
}
function incoming() {
  const p = me(), out = [];
  for (const o of Object.values(S.outposts)) if (o.birds?.[p.id] > 0 && (o.pigeonRaid || o.inbound)) out.push(...attacksOn(o, 'outpost', p));
  for (const st of structList()) if (st.inbound && (st.owner === p.id || st.birds?.[p.id] > 0)) out.push(...attacksOn(st, 'struct', p));
  return out.sort((x, y) => x.at - y.at);
}

// ---------- defence ----------
// Your birds that will get to a place before a given time.
const landingBy = (p, id, at) => (p.flights || []).filter((f) => f.target?.id === id && f.purpose === 'station' && f.arrive <= at).reduce((a, f) => a + f.count, 0);
// How a fight should go, by the same sums as the fight itself. extra: more of your birds, if you sent them.
// wear: what's left of the defence after earlier attacks on the same place.
function defenceOdds(p, a, extra = 0, wear = 1) {
  const rec = a.kind === 'struct' ? S.structs[a.id] : S.outposts[a.id]; if (!rec) return { level: 'fall', ratio: 0, coming: 0, tower: 0 };
  const coming = landingBy(p, a.id, a.at), pigeons = a.who === 'Pigeons';
  const attack = a.count * (pigeons ? PIGEON.strength : a.str || birdStrength(S.players[a.by]));
  const o = a.kind === 'struct' ? rec : landHelp(rec, a.at), birds = { ...(o.birds || {}) };
  if (coming + extra) birds[p.id] = (birds[p.id] || 0) + coming + extra;
  const worth = (list, k) => Object.entries(list).reduce((x, [id, n]) => x + n * birdStrength(S.players[id]) * guardWorth(rec, id, a.at) * k, 0);
  const helpers = pigeons ? [] : towerHelpers(rec.team, rec, rec.id);
  let defence, reserves = 0;
  if (a.kind === 'struct') {
    if (rec.kind === 'rookery') return { level: 'fall', ratio: 0, coming, tower: 0, never: true };
    defence = worth(birds, rec.kind === 'tree' ? groundFight(rec.team, rec) : 1) + structDefence(rec);
  } else {
    const k = outpostDefence(rec) * groundFight(rec.team, rec), wave = pigeons ? birds : waveOf(birds), sum = (x) => Object.values(x).reduce((m, n) => m + n, 0);
    reserves = sum(birds) - sum(wave); // one attack can only beat one wave
    defence = worth(wave, k) + (pigeons ? outpostCover(rec) : 0);
  }
  const total = (defence + helpStrength(helpers)) * wear, cond = pigeons || stepNow(p) ? null : condNow(rec, a.at, a.dir), e = cond?.edge || 0;
  const ratio = (total * (1 + Math.max(0, -e))) / Math.max(0.01, attack * (1 + Math.max(0, e)));
  // Pigeon raids and First steps have no luck in them.
  const hold = cond ? 1 - winChance(attack, total, e) : null;
  return { level: reserves > 0 || (cond ? hold >= 0.9 : ratio >= 1.25) ? 'hold' : (cond ? hold >= 0.35 : ratio >= 0.85) ? 'even' : 'fall', cond, ratio, reserves, coming, tower: helpCount(helpers) };
}
// Every attack on you with how it should go. Two on the same place: the second meets what the first one left.
function ratedAttacks(p, list = incoming()) {
  const wear = {};
  return list.map((a) => {
    const w = wear[a.id] ?? 1, odds = defenceOdds(p, a, 0, w);
    if (a.who === 'Pigeons' && odds.ratio >= PIGEON.easyWin) wear[a.id] = w; // it won't cost any birds
    else wear[a.id] = w * (odds.ratio > 1 ? 1 - Math.min(0.6, 0.5 / odds.ratio) : 0.4);
    return { a, odds, wear: w };
  });
}
// What to send: the fewest birds that should hold it, from the nest that gets there quickest and has enough.
function defenceSend(p, a, wear = 1) {
  const rec = a.kind === 'struct' ? S.structs[a.id] : S.outposts[a.id]; if (!rec) return { why: 'It has gone' };
  const going = (p.flights || []).filter((f) => f.target?.id === a.id && f.purpose === 'station').reduce((x, f) => x + f.count, 0);
  const room = a.kind !== 'struct' ? shareRoom(rec, p.id) - going : rec.kind === 'tower' ? towerCap(rec) - birdsAt(rec) - going : rec.kind === 'tree' ? 40 : -1;
  if (room < 0 && a.kind === 'struct' && rec.kind !== 'tower') return { why: `Birds can't be stationed at a ${STRUCTS[rec.kind].name.toLowerCase()}. A watchtower nearby would help defend it` };
  if (room < 1) return { why: a.kind === 'struct' ? 'It\'s full of birds already' : `You have the most birds allowed there (${SHARE.perPlayer})` };
  if (a.kind !== 'struct' && !firstStationOK(p, rec)) return { why: 'Walk there to send your first birds' };
  if (!homeBirds(p)) return { why: 'No birds at home to send' };
  const nests = p.nests.filter((n) => n.birds > 0 && canFlyFrom(p, n, rec)).map((n) => ({ nest: n, arrive: planFlight(p, n, rec).arrive })).filter((x) => x.arrive < a.at - 5000).sort((x, y) => x.arrive - y.arrive);
  if (!nests.length) return { why: "None of your birds can get there in time" };
  for (const x of nests) for (let n = 1; n <= Math.min(room, x.nest.birds); n++) if (defenceOdds(p, a, n, wear).level === 'hold') return { ...x, n, holds: true };
  const best = nests.reduce((x, y) => (Math.min(room, y.nest.birds) > Math.min(room, x.nest.birds) ? y : x));
  return { ...best, n: Math.min(room, best.nest.birds), holds: false };
}
const ODDS = { hold: 'Should hold', even: 'Close', fall: 'Likely to fall' };
const oddsChip = (odds) => `<span class="odds ${odds.level}">${ODDS[odds.level]}</span>`;
// Who's attacking, with the NPC badge where it belongs. NPCs' names arrive as "Maple (NPC)".
const raiderHtml = (a) => (a.who === 'Pigeons' ? `${a.count} pigeon${a.count === 1 ? '' : 's'}` : `${a.count} of ${esc(String(a.who).replace(/ \(NPC\)$/, ''))}${a.npc || / \(NPC\)$/.test(a.who) ? npcTag('npc-') : ''}'s birds`);
const upFirst = (x) => String(x || '').replace(/^./, (c) => c.toUpperCase());
const countdown = (ms) => { const x = Math.max(0, Math.floor(ms / 1000)); return x >= 3600 ? `${Math.floor(x / 3600)}:${String(Math.floor((x % 3600) / 60)).padStart(2, '0')}:${String(x % 60).padStart(2, '0')}` : `${Math.floor(x / 60)}:${String(x % 60).padStart(2, '0')}`; };
// The warning shown on an outpost's or building's own page.
function attackNotes(p, rec, kind) {
  if (!rec || rec.team !== p.team) return '';
  const mine = rec.birds?.[p.id] > 0 || rec.owner === p.id;
  const list = ratedAttacks(p, attacksOn(rec, kind, p));
  return list.map(({ a, odds }) => `<p class="note alarm-note">⚠ ${raiderHtml(a)} attack in ${timeLeft(a.at - now())}. ${oddsChip(odds)}</p>`).join('') + (list.length && mine ? '<button class="go alt" data-act="defence">🛡️ Open Defence</button>' : '');
}
// Remember how each fight went, for the list of battles on the Defence page and on each outpost's card. x.out: it was
// your attack. lost: your birds that died, kill: theirs. Totals for the week are kept apart, as the list only holds so many.
const BATTLES = { keep: 50, page: 15, card: 4, days: 7 };
const battleWon = (x) => (x.out ? x.res !== 'fail' : x.res === 'held');
const daysAgo = (n) => new Date(now() - n * DAY).toISOString().slice(0, 10);
function noteRaid(x) {
  const p = me(); if (!p || !x) return;
  if (!x.out) p.sawAttack = 1;
  const b = JSON.parse(JSON.stringify({ at: now(), ...x }));
  b.name = String(b.name || 'Somewhere').replace(/ (near|at) that spot$/, '').slice(0, 80); b.who = String(b.who || '').slice(0, 60); if (b.why) b.why = String(b.why).trim().slice(0, 160); else delete b.why;
  for (const k of ['count', 'lost', 'kill', 'back']) if (b[k] != null) b[k] = Math.min(1e5, Math.max(0, Math.round(Number(b[k]) || 0))); // it can come from another player's phone
  p.raids = [b, ...(p.raids || [])].slice(0, BATTLES.keep);
  const day = new Date(b.at).toISOString().slice(0, 10), first = daysAgo(BATTLES.days - 1), t = p.fights?.[day] || [0, 0, 0, 0];
  p.fights = { ...Object.fromEntries(Object.entries(p.fights || {}).filter(([d]) => d >= first)), [day]: [t[0] + (battleWon(b) ? 1 : 0), t[1] + (battleWon(b) ? 0 : 1), t[2] + (b.kill || 0), t[3] + (b.lost || 0)] };
}
function battleRow(x, here = false) {
  const [icon, word] = x.led && x.res === 'won' ? ['🚩', 'your team took it'] : x.led && x.res === 'down' ? ['💥', 'your team beat it'] : x.amb ? (x.out ? { won: ['🌩', 'your ambush won'], fail: ['🌩', 'your ambush was beaten'] }[x.res] : { held: ['🌩', 'fought through'], lost: ['🌩', 'stopped'] }[x.res]) || ['🌩', 'ambush']
    : x.out ? { won: ['🚩', 'you took it'], down: ['💥', 'you knocked it down'], wave: ['⚔️', 'wave beaten'], fail: ['✕', 'attack failed'] }[x.res] || ['⚔️', 'attack']
      : { held: ['🛡️', 'held'], wave: ['⚔️', 'wave beaten, still yours'], lost: ['🚩', 'lost'] }[x.res] || ['🛡️', 'held'];
  const cls = battleWon(x) ? 'ok' : x.res === 'wave' ? 'low' : 'bad', home = x.back > 0 ? `${x.back} flew home` : '';
  const who = x.led ? `${esc(x.who || 'A teammate')} led ${x.count} of your birds` : x.out && !x.amb ? `You sent ${x.count} bird${x.count === 1 ? '' : 's'}` : `${raiderHtml(x)}${x.out || x.amb ? '' : ' attacked'}`;
  const name = here ? `<b>${upFirst(word)}</b>` : `<span>${x.ref ? placeLink(x.ref, upFirst(x.name)) : `<b>${esc(upFirst(x.name))}</b>`}<b>: ${word}</b></span>`;
  return `<li class="${cls}"><span class="oi">${icon}</span><span class="ot">${name}<small>${who}${home ? ` · ${home}` : ''}</small>${x.kill != null ? lossesHtml({ they: x.kill, you: x.lost }) : x.lost > 0 ? `<small class="losses">⚔️ You lost <b>${Number(x.lost)}</b></small>` : ''}${x.why ? `<small class="b-why">${esc(x.why)}</small>` : ''}<small>${ago(x.at)}</small></span></li>`;
}
function battlesHtml(p) {
  const all = p.raids || [], f = S.battles || { show: 'all', more: BATTLES.page }, mine = all.filter((x) => x.out), list = { out: mine, def: all.filter((x) => !x.out) }[f.show] || all;
  const week = Object.entries(p.fights || {}).filter(([d]) => d >= daysAgo(BATTLES.days - 1)).reduce((a, [, t]) => a.map((n, i) => n + t[i]), [0, 0, 0, 0]);
  const chip = (k, label, n) => `<button class="${f.show === k ? 'on' : ''}" aria-pressed="${f.show === k}" data-act="battle-f" data-f="${k}">${label} <small>${n}</small></button>`;
  return `<h3 id="battles">Recent battles</h3>${week[0] + week[1] ? `<p class="note"><b>Last ${BATTLES.days} days:</b> won ${week[0]}, lost ${week[1]}. They lost ${week[2]} bird${week[2] === 1 ? '' : 's'}, you lost ${week[3]}.</p>` : ''}
  ${all.length ? `<div class="dir-fs">${chip('all', 'All', all.length)}${chip('out', 'Attacks', mine.length)}${chip('def', 'Defences', all.length - mine.length)}</div>` : ''}
  ${list.length ? `<ul class="olist">${list.slice(0, f.more).map((x) => battleRow(x)).join('')}</ul>${list.length > f.more ? `<button class="ghost" data-act="battle-more">Show more (${list.length - f.more} left)</button>` : ''}`
    : `<p class="note">${{ out: 'None of your attacks yet.', def: 'No attacks on you yet.' }[f.show] || 'None yet. How each of your battles went will show here.'}</p>`}`;
}
// Your last few fights at one outpost, for its card.
function battlesHere(p, o) {
  const list = (p.raids || []).filter((x) => x.ref?.k === 'o' && x.ref.id === o.id).slice(0, BATTLES.card);
  return list.length ? fold('Battles here', `${list.length} lately`, `<ul class="olist">${list.map((x) => battleRow(x, true)).join('')}</ul>`) : '';
}
function openBattles() {
  openSheet('defence');
  const panel = $('#sheet .panel'), h = $('#battles'); if (h) panel.scrollTop = h.getBoundingClientRect().top - panel.getBoundingClientRect().top + panel.scrollTop - 24;
}
function defenceSheet() {
  const p = me(), t = now(), rated = ratedAttacks(p);
  const cards = rated.map(({ a, odds, wear }) => {
    const rec = a.kind === 'struct' ? S.structs[a.id] : S.outposts[a.id], struct = a.kind === 'struct';
    const here = rec?.birds?.[p.id] || 0, link = `${struct ? 'stgo' : 'goto'}-${esc(a.id)}`, ids = `data-id="${esc(a.id)}" data-kind="${a.kind}"`;
    const who = Object.entries(rec?.birds || {}).filter(([, n]) => n > 0).sort((x, y) => (y[0] === p.id) - (x[0] === p.id)).map(([id, n]) => (id === p.id ? `you ${n}` : `${esc(S.players[id]?.name || 'a teammate')}${npcTag(id)} ${n}`));
    const h = !struct && rec?.npcHelp && !rec.npcHelp.in && rec.npcHelp.at <= a.at ? rec.npcHelp : null;
    if (odds.coming) who.push(`${odds.coming} more of yours on the way`);
    if (h) who.push(`${h.n} from ${esc(npcs.nameOf(h.id))}${npcTag(h.id)} on the way`);
    if (odds.tower) who.push(`${odds.tower} from your team's watchtower${odds.tower === 1 ? '' : 's'}`);
    const send = odds.level === 'hold' ? null : odds.never ? { why: "It can't defend itself, so bring your birds home" } : defenceSend(p, a, wear);
    const say = !send ? (odds.reserves > 0 ? 'Even if the first birds are beaten, your reserves will hold it.' : 'You have enough birds there.')
      : send.why ? `${send.why}.`
      : `From ${esc(nestName(send.nest, p.nests.indexOf(send.nest)))}, landing in ${timeLeft(send.arrive - t)}. ${send.holds ? 'That should hold it.' : "It'll help, but may not be enough."}${struct && GIVEN.has(rec.kind) ? ' Birds sent to a watchtower stay there for good.' : ''}`;
    const out = here > 0 && !(struct && GIVEN.has(rec.kind)) ? `<button class="mini plain" data-act="def-out" ${ids}>Bring ${here} home</button>` : '';
    return `<li class="raid ${odds.level}"><div class="raid-top"><span><button class="link" data-act="${link}">${esc(upFirst(a.name))}</button><small>${raiderHtml(a)}</small></span><b class="raid-t">${countdown(a.at - t)}</b></div>
      <div class="raid-mid">${oddsChip(odds)}<small>${who.length ? `Defending: ${who.join(', ')}` : 'No birds defending it'}</small></div>${condChips(odds.cond, true)}<p class="note">${say}</p>
      <div class="raid-acts">${send?.nest ? `<button class="mini hot" data-act="def-send" ${ids} data-at="${a.at}" data-n="${send.n}" data-nest="${esc(send.nest.id)}">Send ${send.n}</button>` : ''}${out}<button class="mini plain" data-act="def-map" ${ids}>See on map</button></div></li>`;
  }).join('');
  return `<div class="head" style="--c:${TEAMS[p.team].color}"><h2>Defence</h2><p>${rated.length ? `${rated.length} attack${rated.length === 1 ? '' : 's'} incoming` : 'No attacks on their way to you'} · ${homeBirds(p)} birds at home</p></div>
  <button class="ghost" data-act="map-danger">🗺️ See all your places on the map</button>
  ${kingCards(p)}${calmCards(p)}${cards ? `<ul class="raids">${cards}</ul>` : `<p class="note">All quiet. Attacks show here as soon as your Lookout spots them.</p>`}
  ${helpWantedHtml(p)}${needsHtml(p)}${battlesHtml(p)}`;
}
// A small pop-up with a question and a few buttons. Resolves with the chosen button's value (null if dismissed).
function askChoice({ title, text, html, buttons, at }) {
  return new Promise((resolve) => {
    const box = document.createElement('div');
    box.className = 'ask' + (at ? ' ask-' + at : '');
    box.innerHTML = `<div class="ask-card" role="alertdialog" aria-modal="true" aria-labelledby="askT"><h2 id="askT">${esc(title)}</h2><p>${html || esc(text)}</p>
      <div class="ask-btns">${buttons.map((b, i) => `<button class="${b.cls || 'ghost'}" data-i="${i}">${esc(b.label)}</button>`).join('')}</div></div>`;
    const done = (v) => { box.remove(); resolve(v); };
    box.addEventListener('click', (e) => {
      const b = e.target.closest('button[data-i]');
      if (b) done(buttons[+b.dataset.i].value); else if (e.target === box) done(null);
    });
    document.body.appendChild(box);
    box.querySelector('button')?.focus();
  });
}
function timeLeft(ms) {
  const m = Math.max(0, Math.ceil(ms / 60000));
  return m < 1 ? 'any moment' : m < 60 ? `${m} min` : m < 2880 ? `${Math.floor(m / 60)} h ${m % 60} min` : `${Math.floor(m / 1440)} days ${Math.floor((m % 1440) / 60)} h`;
}
// How each outpost you're in is doing, and what it needs.
function outpostStatus(o, p) {
  const t = now(), cover = outpostCover(o);
  const need = Math.max(1, Math.ceil(PIGEON.hold / (o.upgrades?.tower ? 1.5 : 1) - cover));
  const total = stationedTotal(o), mine = o.birds[p.id] || 0;
  const onWay = (p.flights || []).filter((f) => f.target?.id === o.id && f.purpose !== 'return').reduce((a, f) => a + f.count, 0);
  const bonus = outpostDefence(o), str = birdStrength(p) * guardWorth(o, p.id, t) * bonus;
  const defence = Object.entries(o.birds).reduce((a, [pid, n]) => a + n * birdStrength(S.players[pid]) * guardWorth(o, pid, t) * bonus, 0) + cover;
  // Another team's birds on the way: the soonest attack is what matters
  const first = ratedAttacks(p, attacksOn(o, 'outpost', p))[0];
  if (first && first.a.who !== 'Pigeons') {
    const { a, odds } = first, sd = odds.level === 'hold' ? null : defenceSend(p, a);
    return { level: odds.level === 'hold' ? 'low' : 'bad', send: sd?.n || 0, need, total, mine, onWay, text: `⚠ ${a.count} from ${esc(a.who)} in ${timeLeft(a.at - t)}. ${ODDS[odds.level]}.` };
  }
  if (o.pigeonRaid && o.pigeonRaid.at > t - 5000) {
    const arriving = (p.flights || []).filter((f) => f.target?.id === o.id && f.purpose !== 'return' && f.arrive <= o.pigeonRaid.at).reduce((a, f) => a + f.count, 0);
    const att = o.pigeonRaid.count * PIGEON.strength, def = defence + arriving * str;
    const short = Math.max(0, Math.ceil((att - def) / str + 1e-9));
    return { level: 'bad', send: short, need, total, mine, onWay,
      text: `${o.pigeonRaid.count} pigeons attack in ${timeLeft(o.pigeonRaid.at - t)}. ${short ? `Send ${short} more to hold it.` : 'You have enough birds to hold it.'}` };
  }
  const newlyTaken = (o.takenAt || 0) + (PIGEON.takenDays * 24 * HOUR) / speed() - t;
  if (o.owner === p.id && newlyTaken > 0 && total + onWay < need) return { level: 'ok', send: 0, need, total, mine, onWay, text: `Newly taken: pigeons leave it alone for ${timeLeft(newlyTaken)}. Have ${need} birds here by then.` };
  if (o.owner === p.id && total + onWay < need) return { level: 'low', send: need - total - onWay, need, total, mine, onWay, text: `Low. ${need} birds always beat the pigeons.` };
  const safeFor = Math.max((o.lastTopUp || 0) + (PIGEON.graceHours * HOUR) / speed(), (o.takenAt || 0) + (PIGEON.takenDays * 24 * HOUR) / speed()) - t;
  return { level: 'ok', send: 0, need, total, mine, onWay, text: o.owner !== p.id ? "Helping a teammate's outpost." : safeFor > 0 ? `Pigeons leave it alone for ${timeLeft(safeFor)}.` : 'Strong enough to beat any pigeon attack.' };
}
// Outposts where you have birds, most at risk first: the Your flock page's list, and the order you swipe through them.
function myOutposts(p) {
  const rank = { bad: 0, low: 1, ok: 2 };
  return Object.values(S.outposts).filter((o) => o.birds?.[p.id] > 0).map((o) => ({ o, st: outpostStatus(o, p) }))
    .sort((x, y) => rank[x.st.level] - rank[y.st.level] || x.st.total - y.st.total || (x.o.id < y.o.id ? -1 : 1));
}
// Step to the next or previous of your outposts (swipe, or the arrows on the outpost page).
function stepOutpost(dir) {
  const p = me(), ids = myOutposts(p).map((x) => x.o.id), i = ids.indexOf(S.sheet?.id);
  if (i < 0 || ids.length < 2) return false;
  const id = ids[(i + dir + ids.length) % ids.length];
  const panel = $('#sheet .panel');
  panel.style.transition = 'transform .14s ease-in, opacity .14s'; panel.style.transform = `translateX(${-dir * 40}%)`; panel.style.opacity = '0';
  setTimeout(() => {
    openOutpost(id); panel.scrollTop = 0;
    panel.style.transition = 'none'; panel.style.transform = `translateX(${dir * 40}%)`;
    void panel.offsetWidth; // apply the starting spot (off to the side it comes from) before sliding in
    panel.style.transition = 'transform .2s ease-out, opacity .2s'; panel.style.transform = ''; panel.style.opacity = '';
  }, 140);
  return true;
}
// Changing how many birds you have at an outpost, straight from the list: what's picked so far (+ to send, - to call home), and the limits.
function outpostAdjust(p, o) {
  const mine = o.birds?.[p.id] || 0, src = launchNest(p, o), home = homeBirds(p), reach = home > 0 && canFlyFrom(p, src, o);
  const flying = (p.flights || []).filter((f) => f.target?.id === o.id && f.purpose === 'station').reduce((a, f) => a + f.count, 0), room = Math.max(0, shareRoom(o, p.id) - flying);
  const max = reach ? Math.min(src.birds, room) : 0;
  const stuck = stuckAt(p, o, mine), min = stuck - mine, n = Math.max(min, Math.min(max, S.sheet?.adj?.[o.id] || 0));
  return { mine, src, max, min, stuck, n, why: max ? '' : !home ? 'none at home to send' : !room ? `most allowed is ${SHARE.perPlayer}` : 'no route from your nests' };
}
// Top up all: what each outpost could do with, by your own choices (topup.js), and who can send it.
function fillPlan(p) {
  const f = fillOf(p), rows = [], tired = []; let far = 0;
  for (const { o, st } of myOutposts(p)) {
    if (f.tag && !p.tagged?.[o.id]?.includes(f.tag)) continue;
    const mine = o.birds[p.id] || 0, flying = (p.flights || []).filter((x) => x.target?.id === o.id && x.purpose === 'station').reduce((a, x) => a + ownIn(p, x), 0), room = Math.max(0, shareRoom(o, p.id) - flying);
    // Full, so there's no topping it up. It gets the same quiet day from pigeons as anywhere else you've seen to.
    if (o.owner === p.id && mine >= SHARE.perPlayer && now() - (o.lastTopUp || 0) > HOUR / speed()) tired.push(o.id);
    const urgent = st.level === 'bad' && st.send > 0, want = Math.min(room, Math.max(st.send || 0, o.owner === p.id ? st.need - st.total - st.onWay : 0, f.to === 'full' ? room : f.to === 'num' ? f.num - mine - flying : 0)); if (want < 1) continue;
    const from = p.nests.filter((n) => n.birds > 0 && canFlyFrom(p, n, o)).sort((x, y) => distance(x, o) - distance(y, o)).map((n) => n.id);
    if (!from.length && homeBirds(p)) { far++; continue; }
    rows.push({ id: o.id, want, have: f.to === 'safe' ? st.total + st.onWay : mine + flying, urgent, from });
  }
  const plan = sharePlan(rows, Object.fromEntries(p.nests.map((n) => [n.id, n.birds || 0])), f.keep);
  return { ...plan, tired, far, risky: plan.go.filter((x) => ambushWarn(p, p.nests.find((n) => n.id === x.nest), S.outposts[x.id])).length };
}
function openFill() {
  const box = document.createElement('div'); box.className = 'ask away fill'; let plan;
  const some = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
  const draw = () => {
    const p = me(), f = fillOf(p); plan = fillPlan(p);
    const chip = (k, v, label, on) => `<button class="${on ? 'on' : ''}" aria-pressed="${on}" data-k="${k}" data-v="${esc(v)}">${label}</button>`;
    const step = (k, v, by, say) => `<div class="picker"><button data-k="${k}" data-v="${v - by}" aria-label="Fewer">−</button><b>${v}</b><button data-k="${k}" data-v="${v + by}" aria-label="More">+</button><small>${say}</small></div>`;
    const notes = [plan.short && `${some(plan.short, 'outpost')} could do with more, but there aren't enough birds to spare.`, plan.far && `${some(plan.far, 'outpost')} can't be reached from your nests.`, plan.risky && `⚠ ${some(plan.risky, 'flight')} would pass a place where you've been ambushed.`, plan.tired.length && `${some(plan.tired.length, 'full outpost')} will get a day without pigeons too.`].filter(Boolean);
    box.innerHTML = `<div class="ask-card" role="dialog" aria-modal="true" aria-labelledby="fiT"><h2 id="fiT">Top up all</h2>
      <h3>Fill each outpost to</h3><div class="dir-fs">${chip('to', 'safe', 'Safe from pigeons', f.to === 'safe')}${chip('to', 'full', `Full (${SHARE.perPlayer})`, f.to === 'full')}${chip('to', 'num', 'My own number', f.to === 'num')}</div>${f.to === 'num' ? step('num', f.num, 1, 'of your birds at each') : ''}
      <h3>Always keep at home</h3>${step('keep', f.keep, KEEP_STEP, `of the ${homeBirds(p)} at home now`)}
      ${(p.tags || []).length ? `<h3>Which outposts</h3><div class="dir-fs">${chip('tag', '', 'All', !f.tag)}${p.tags.map((t) => chip('tag', t.id, esc(t.name), f.tag === t.id)).join('')}</div>` : ''}
      <p class="fill-sum"><b>${plan.birds ? `Send ${some(plan.birds, 'bird')} to ${some(plan.go.length, 'outpost')}, leaving ${plan.left} at home` : plan.short ? 'No birds to spare' : 'Nobody needs more birds'}</b>${notes.map((x) => `<small>${x}</small>`).join('')}</p>
      <div class="ask-btns"><button class="go" data-send ${plan.birds || plan.tired.length ? '' : 'disabled'}>${plan.birds ? `Send ${some(plan.birds, 'bird')}` : plan.tired.length ? 'Keep pigeons away' : 'Nothing to send'}</button><button class="ghost" data-close>Close</button></div></div>`;
  };
  box.addEventListener('click', (e) => {
    const p = me(), b = e.target.closest('button'); if (!p || e.target === box || b?.dataset.close != null) return box.remove(); if (!b) return;
    if (b.dataset.send != null) { box.remove(); return sendFill(p); }
    const { k, v } = b.dataset, most = { num: SHARE.perPlayer, keep: 200 }[k];
    p.fill = { ...fillOf(p), [k]: most ? Math.max(k === 'num' ? 1 : 0, Math.min(most, +v)) : v || null }; savePlayer(); const top = box.firstElementChild.scrollTop; draw(); box.firstElementChild.scrollTop = top;
  });
  draw(); document.body.appendChild(box); box.querySelector('.go').focus();
}
function sendFill(p) {
  const plan = fillPlan(p), t = now(); let birds = 0, places = 0; // worked out afresh, as things may have changed
  for (const x of plan.go) {
    const o = S.outposts[x.id], from = p.nests.find((n) => n.id === x.nest); if (!o || !from) continue;
    const fl = sendFlight('station', { type: 'outpost', id: o.id, name: o.name, res: o.res }, { lat: o.lat, lng: o.lng }, x.n, from); if (fl) { birds += fl.count; places++; }
  }
  for (const id of plan.tired) S.store.txOutpost(id, (cur) => (cur?.owner === p.id && cur.birds?.[p.id] >= SHARE.perPlayer ? { ...cur, lastTopUp: t } : undefined)).catch(() => {});
  if (places) { const say = `${birds} bird${birds === 1 ? '' : 's'} flying to ${places} outpost${places === 1 ? '' : 's'}`; bump('topup', places); log(`Topped up: ${say}.`, true); quick(say, '🐦'); }
  else if (plan.tired.length) quick('No pigeons there for a day', '🛡️');
  savePlayer(true); if (S.sheet) refreshSheet();
}
function birdsSheet() {
  const p = me();
  const cap = birdCap(p), total = birdsTotal(p);
  const inc = incoming().length, asks = Object.values(S.alerts || {}).filter((a) => a.at > now()).length;
  const defLink = lockedAt('defence') && lockedAt('help') ? '' : `<button class="def-link${inc ? ' alarm' : ''}" data-act="defence"><span class="ui-ic">${viewIcon('danger', 22)}</span><span><b>Defence</b><small>${inc ? `${inc} attack${inc === 1 ? '' : 's'} on you` : 'No attacks on you'}${asks ? ` · ${asks} from your team` : ''}</small></span><i>›</i></button>`;
  // The list keeps its order while it's open, so rows don't jump about as you add and remove birds. Attacks still go to the top.
  const order = (S.sheet.order ||= []), mineOps = myOutposts(p);
  for (const { o } of mineOps) if (!order.includes(o.id)) order.push(o.id);
  mineOps.sort((x, y) => (y.st.level === 'bad') - (x.st.level === 'bad') || order.indexOf(x.o.id) - order.indexOf(y.o.id));
  const rows = mineOps.map(({ o, st }) => {
    const ups = Object.keys(OUTPOST_UPGRADES).filter((k) => o.upgrades?.[k]).map((k) => OUTPOST_UPGRADES[k].name.toLowerCase());
    const kind = `${RES_NAME[o.res]} mine · ${rateText(mineRate(p, o) * cutPay(p, o) * badgeBoost(p, o) * placeBoost(p, o) * rich())}/h` + (mineCut(p, o) ? ' · cut off, half pay' : '') + (ups.length ? ' · ' + ups.join(', ') : '');
    const { mine, src, max, min, stuck, n, why } = outpostAdjust(p, o), id = esc(o.id), all = n === -mine, hint = Math.min(st.send, max);
    const btn = n > 0 ? `<button class="mini go-send" data-act="ol-go" data-id="${id}">Send ${n}<small>${mins(flightMinutes(p, src, o) / speed())}</small></button>`
      : n < 0 ? `<button class="mini ${all ? 'hot' : 'plain'}" data-act="ol-go" data-id="${id}">Bring ${all && mine > 1 ? 'all ' : ''}${-n} home</button>`
      : hint > 0 ? `<button class="mini hot" data-act="topup-${id}" data-n="${hint}">Send ${hint}</button>` : '';
    const bt = badgeTier(p.badges?.[o.id]?.pts).i;
    return `<li class="ol-row ${st.level}"><span class="oi">${resIcon(o.res, 26)}</span><span class="ot"><button class="link" data-act="goto-${id}">${esc(o.name)}</button>${bt >= 0 ? `<span class="medal" title="${BADGE_TIERS[bt].name} badge">${badgeSvg(bt, 18)}</span>` : ''}<small>${kind}</small><small class="st">${st.text}</small></span>
      <div class="ol-ctl"><button class="ol-b" data-act="ol-less" data-id="${id}" aria-label="Fewer birds at ${esc(o.name)}" ${n <= min ? 'disabled' : ''}>−</button><b class="${n ? 'chg' : ''}">${mine + n}</b><button class="ol-b" data-act="ol-more" data-id="${id}" aria-label="More birds at ${esc(o.name)}" ${n >= max ? 'disabled' : ''}>+</button>
      <small>${n ? `now ${mine}` : 'yours'}${st.total > mine ? ` · ${st.total} in total` : ''} · ${st.need} needed${st.onWay ? ` · +${st.onWay} flying` : ''}${stuck ? `<br>⛺ ${stuck} left behind` : why ? `<br>${why}` : ''}</small>${btn}</div>${n > 0 ? ambushWarn(p, src, o) : ''}</li>`;
  }).join('') || '<li class="ok"><span class="ot">None yet. Walk to an outpost and take it from the pigeons.</span></li>';
  // Each flight gets a card: what it's doing, how long is left and how far along it is. The next to land comes first.
  const flights = (p.flights || []).slice().sort((x, y) => x.arrive - y.arrive).map((f) => {
    const t = now(), [icon, title] = flightTitle(p, f);
    const part = Math.round(100 * Math.min(1, Math.max(0, (t - f.depart) / Math.max(1, f.arrive - f.depart))) || 0);
    const sub = `${f.count} bird${f.count === 1 ? '' : 's'}${f.scout ? ` · ${esc(scoutStatus(f))}` : f.load ? ` carrying ${costText(loadR(f.load))}` : ''}`;
    return `<li class="fly ${f.purpose === 'attack' || f.purpose === 'ambush' ? 'war' : ''}"><span class="ui-ic">${icon}</span><span class="ot"><b>${title}</b><small>${sub}</small></span><b class="fly-t">${countdown(f.arrive - t)}</b>
      <span class="cv-bar" role="img" aria-label="${part}% of the way"><i style="width:${part}%"></i></span><button class="mini" data-act="scout-ride-${f.id}">Fly with ${f.count === 1 ? 'it' : 'them'}</button></li>`;
  }).join('');
  // what your mines bring in each hour, for each resource
  const rate = Object.fromEntries(RESOURCES.map((k) => [k, 0]));
  for (const o of Object.values(S.outposts)) if (earnsAt(p, o)) rate[o.res] += mineRate(p, o) * cutPay(p, o) * badgeBoost(p, o) * placeBoost(p, o) * rich();
  const income = `<div class="income">${RESOURCES.filter((k) => k !== 'gold').map((k) => `<span class="${rate[k] ? '' : 'none'}">${resIcon(k, 22)}<b>${rate[k] ? '+' + rateText(rate[k]) : '0'}</b><small>/hour</small></span>`).join('')}</div>
    <p class="note">${Object.values(rate).some(Boolean) ? 'What your mines bring in each hour, even while the game is closed.' : 'No mines yet. Take an outpost and make it a mine to start earning.'} Gold comes from winning fights.</p>`;
  const nestRows = p.nests.map((n, i) => `<div class="nest-birds"><span><b>${esc(nestName(n, i))}</b><small>${n.birds} of ${nestCap(n)} at home${hurtBirds(p, (h) => !h.king && h.nest === n.id) ? ` · ${hurtBirds(p, (h) => !h.king && h.nest === n.id)} resting` : ''}</small></span>
    <button class="mini" data-act="raise" data-nest="${n.id}" ${roomAt(p, n) && afford(p.res, birdCost(n)) ? '' : 'disabled'}>${roomAt(p, n) ? `Raise · ${costText(birdCost(n))}` : 'No room'}</button></div>`).join('');
  // Birds out at watchtowers and great trees
  const posts = structList().filter((x) => x.birds?.[p.id] > 0).sort((x, y) => (x.kind > y.kind) - (x.kind < y.kind));
  const postRow = (x) => `<li class="ok"><span class="oi"><span class="ui-ic">${viewIcon({ tower: 'tower', tree: 'tree', rookery: 'home' }[x.kind] || 'outposts', 22)}</span></span><span class="ot"><button class="link" data-act="stgo-${esc(x.id)}">${esc(structName(x))}</button><small>${STRUCTS[x.kind].name}${x.kind === 'tower' ? ` · level ${x.level || 1} · ${birdsAt(x)} of ${towerCap(x)} birds in all` : ` · ${birdsAt(x)} birds in all`}${S.pos ? ' · ' + metres(distance(x, S.pos)) + ' away' : ''}</small></span>
    <span class="on"><b>${x.birds[p.id]}</b><small>${GIVEN.has(x.kind) ? 'given' : 'yours'}</small></span></li>`;
  const given = posts.filter((x) => GIVEN.has(x.kind)), lent = posts.filter((x) => !GIVEN.has(x.kind));
  const postsBody = !posts.length ? '<h3>Towers and great trees</h3><ul class="olist"><li class="ok"><span class="ot">None. Send birds to your team\'s watchtowers to guard the area, or to great trees to help them grow.</span></li></ul>'
    : `${lent.length ? `<h3>Still yours</h3><p class="note">You can call these birds home.</p><ul class="olist">${lent.map(postRow).join('')}</ul>` : ''}${given.length ? `<h3>Given to the team</h3><p class="note">These birds stay for good, so they don't use up your room for birds.</p><ul class="olist">${given.map(postRow).join('')}</ul>` : ''}`;
  const atRoost = roostBirds(p) + hurtBirds(p, (h) => h.king), resting = hurtBirds(p, (h) => !h.king), inOutposts = mineOps.reduce((a, x) => a + (x.o.birds[p.id] || 0), 0), inPosts = atRoost + posts.reduce((a, x) => a + x.birds[p.id], 0);
  const flying = (p.flights || []).reduce((a, f) => a + (f.fromId === FREED ? 0 : ownIn(p, f)), 0);
  const hide = { convoys: !!lockedAt('convoy'), posts: !inPosts && !!lockedAt('tower') && !!lockedAt('tree') };
  const tab = !S.sheet.tab || hide[S.sheet.tab] ? 'all' : S.sheet.tab, stashes = fullStashes(p);
  // The cards along the top say where your birds are, and open that part of the page.
  const cards = [['all', `<svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">${TAB_ICON.birds}</svg>`, 'All', total, 'birds in all'], ['nests', viewIcon('home', 24), 'Nests', homeBirds(p) + resting, 'at home'], ['outposts', viewIcon('outposts', 24), 'Outposts', inOutposts, 'in outposts'], ['posts', viewIcon('tower', 24), 'Towers', inPosts, 'in towers and trees'], ['flying', viewIcon('flying', 24), 'Flying', flying, 'flying'], ['convoys', viewIcon('convoys', 24), 'Stashes', lockedAt('convoy') ? 0 : myStashes(p).length, 'stashes']].filter(([k]) => !hide[k]);
  const nav = `<nav class="bsum" aria-label="Parts of your flock" style="--n:${cards.length}">${cards.map(([k, ic, name, n, say]) => `<button class="${tab === k ? 'on' : ''}" data-act="btab-${k}" ${tab === k ? 'aria-current="true"' : ''} aria-label="${name}: ${n} ${say}${k === 'convoys' && stashes ? '. A stash is full' : ''}"><span class="ui-ic">${ic}</span>${k === 'convoys' && stashes ? `<i class="bs-mark">${viewIcon('convoys', 20)}</i>` : ''}<b>${fmt(n)}</b><small>${name}</small></button>`).join('')}</nav>`;
  // What's worth doing next, with a button to the right place
  const short = mineOps.filter(({ st }) => st.send > 0).length, recruit = Math.floor((p.feathers || 0) / FEATHER.perBird);
  const todo = [
    short && ['outposts', viewIcon('outposts', 22), `${short} outpost${short === 1 ? ' needs' : 's need'} more birds`, 'So nobody takes them from you'],
    stashes && ['convoys', viewIcon('convoys', 22), `${stashes} stash${stashes === 1 ? ' is' : 'es are'} full`, 'Send a convoy to bring it home'],
    recruit && realNests(p).some((n) => roomAt(p, n)) && ['nests', FEATHER_SVG(false), `Enough feathers for ${recruit === 1 ? 'a new bird' : `${recruit} new birds`}`, 'Recruit at your nest'],
  ].filter(Boolean).map(([k, ic, title, sub]) => `<button class="def-link todo" data-act="btab-${k}"><span class="ui-ic">${ic}</span><span><b>${title}</b><small>${sub}</small></span><i>›</i></button>`).join('');
  const nestsT = birdTally(p, realNests(p)[0]), campN = campOf(p), campT = campN && birdTally(p, campN);
  const roomText = (t) => (t.cap > t.have ? `Room for ${t.cap - t.have} more bird${t.cap - t.have === 1 ? '' : 's'}` : 'No room for more birds');
  const room = campT ? `Room for ${Math.max(0, nestsT.cap - nestsT.have)} more at your nests, ${Math.max(0, campT.cap - campT.have)} at camp` : roomText(nestsT);
  const body = tab === 'outposts' ? `${dirLink(p)}<h3>Your outposts</h3>${mineOps.length > 1 ? '<button class="go alt" data-act="fill-all">🐦 Top up all</button>' : ''}<ul class="olist">${rows}</ul>`
    : tab === 'posts' ? (atRoost ? `<h3>At the Rebel Roost</h3>${kingCards(p)}` : '') + (atRoost && !posts.length ? '' : postsBody)
    : tab === 'convoys' ? convoysTab(p)
    : tab === 'flying' ? `<h3>In the air</h3>${flights ? `<ul class="olist">${flights}</ul>` : '<p class="note">None of your birds are flying.</p>'}`
    : tab === 'nests' ? `<h3>At home</h3><p class="note">${nestsT.cap > nestsT.have ? 'Hold a button down to add several birds.' : `<b>You're full: ${nestsT.have} birds, with room for ${nestsT.cap}.</b> Birds that are out count too. Upgrade a nest or its Roost for more room.`}</p>${nestRows}
  <div class="feather-row"><span>${FEATHER_SVG(false)}</span><span><b>Feathers: ${p.feathers || 0}</b><small>Recruit a new bird for ${FEATHER.perBird} feathers. Find them on the map as you walk.${total >= cap ? ' Your nest is full, so save them for later.' : ''}</small></span>
    <button class="mini hot" data-act="feather-bird" ${(p.feathers || 0) >= FEATHER.perBird && realNests(p).some((n) => roomAt(p, n)) ? '' : 'disabled'}>Recruit a bird</button></div>`
    : `${kingCards(p)}${aviaryCard(p)}${kshopCard(p)}${defLink}${todo ? `<h3>Needs you</h3>${todo}` : inc || asks ? '' : `<h3>Needs you</h3><p class="quiet"><span class="ui-ic">${viewIcon('home', 22)}</span><span><b>All quiet</b><small>Nothing needs doing right now</small></span></p>`}<h3>Income</h3>${income}`;
  return `<div class="head" style="--c:${TEAMS[p.team].color}"><h2>Your flock</h2><p>${room}</p></div>${soreSay(p)}
  ${nav}${body}`;
}

// ---------- build menu and structure cards ----------
const metres = (m) => dist(m);
const flyRange = (level) => dist(nestReach({ level }), 2); // how far birds can fly from a nest or camp of this level
let buildThumbsBusy = false;
const BUILD_ICON = { banner: '🚩', waystation: '🛖', secret: '💎', table: '🌾', tower: '🗼', post: '🔭', fire: '🔥', rookery: '🪺', scout: '🔍', tree: '🌳' };
// Pictures of the real models: drawn once, the first time they're needed, then kept.
function buildThumbs() {
  const p = me(), want = [...BUILDABLE.map((k) => ({ kind: k, level: 1 })), { kind: 'tree', stage: 4 }, { kind: 'nest', level: 4 }, { kind: 'camp', level: 3 }], thumbs = structThumbsReady(want, p.team, TEAMS[p.team].color) || {};
  if (!thumbs.banner && !buildThumbsBusy) {
    buildThumbsBusy = true;
    structThumbs(want, p.team, TEAMS[p.team].color).then(() => { if (S.sheet?.kind === 'build') refreshSheet(); if (inTown() && overview.view === 'plan') overview.refresh(townData()); }).catch(() => {}).finally(() => (buildThumbsBusy = false));
  }
  return thumbs;
}
// Pictures of the outpost upgrades, from the models that stand by the outpost. The hut's crates hold what this mine digs up.
let upThumbsBusy = false;
function upgradeThumbs(res) {
  const { team } = me(), color = TEAMS[team].color, want = Object.keys(OUTPOST_UPGRADES).map((up) => ({ kind: `up-${up}-${up === 'hut' ? res : ''}`, up, res })), got = structThumbsReady(want, team, color);
  if (!got && !upThumbsBusy) {
    upThumbsBusy = true;
    structThumbs(want, team, color).then(() => { if (S.sheet?.kind === 'outpost') refreshSheet(); }).catch(() => {}).finally(() => (upThumbsBusy = false));
  }
  return Object.fromEntries(want.map((x) => [x.up, got?.[x.kind] || '']));
}
// Can you build a k right where you're standing? why: what's stopping you, if anything. clash: the build that's in the way.
function buildCheck(k) {
  const p = me(), d = { ...STRUCTS[k], cost: buildCost(p, k) }, have = structList().filter((x) => x.owner === p.id && x.kind === k).length, src = S.pos && launchNest(p, S.pos);
  const nearNest = S.pos ? Math.min(...p.nests.map((n) => distance(n, S.pos))) : 0;
  const nearStruct = S.pos ? Math.min(Infinity, ...structList().filter(wayVisible).map((x) => distance(x, S.pos))) : Infinity; // others' lookout posts are invisible, so they don't block you
  let why = '', clash = null;
  if (lockedAt(k)) why = `🔒 ${lockWhy(k)}`;
  else if (!S.pos) why = 'Waiting for your location';
  else if (have >= d.max) why = `You have the most allowed (${d.max})`;
  else if (nearNest < AWAY_FROM_NEST) why = `Too close to your nest. Walk ${Math.ceil(AWAY_FROM_NEST - nearNest)} m further away`;
  else if (k === 'banner' && !ground().canPlant(S.pos, p.team)) why = `Needs to be on your team's ground, or within ${GROUND.plantNear} m of it. Take an outpost first to claim some`;
  else if (nearStruct < STRUCT_GAP) why = `Too close to another structure. Walk ${Math.ceil(STRUCT_GAP - nearStruct)} m away`;
  else if (k === 'tower' && (clash = rivalTowerClash(p.team, S.pos, structList()))) why = `Too close to ${TEAMS[clash.team]?.name || 'another'} team's watchtower (${metres(distance(clash, S.pos))} away). Rival watchtowers must be at least ${RIVAL_TOWER_GAP} m apart`;
  else if ((clash = areaClash(k, p.team, S.pos, structList()))) why = `${AREA[k].team ? 'Your team already has' : 'There\'s already'} a ${d.name.toLowerCase()} ${AREA[k].near} (${clash.ownerName ? clash.ownerName + '\'s, ' : ''}${metres(distance(clash, S.pos))} away)`;
  else if (k !== 'table' && k !== 'waystation' && k !== 'secret' && k !== 'post' && k !== 'fire' && !canBuildAt(p, S.pos)) why = 'Too far from your nests and waystations';
  else if (d.birds && (src?.birds || 0) < d.birds) why = `Needs ${d.birds} birds at home`;
  else if (!afford(p.res, d.cost)) why = 'Not enough resources';
  return { d, have, why, clash, loose: (k === 'waystation' || k === 'secret') && !why && !wayLinks(p, routeList(), S.pos, now()) };
}
// One plain sentence, with the details folded away behind More.
const doesHtml = (d) => `<p class="does">${d.brief}</p><details class="more"><summary>More</summary><p>${d.does}</p></details>`;
// Why you can't have another nest yet ('' if you can). The second is a new idea, so it opens in turn; after that it's just your level.
const nestLocked = (p) => {
  const n = realNests(p).length + 1, L = nestsUnlockLevel(n);
  return n === 2 ? (lockedAt('nest2', p) ? `A second nest: ${lockWhy('nest2', p)}` : '') : levelOf(p.xp) < L ? `Nest number ${n} unlocks at level ${L}` : '';
};
// The next thing you'll be able to build, in one line ('' once you have them all).
function nextBuildHtml(p) {
  const builds = new Set([...BUILDABLE, 'tree', 'nest2']), f = FEATURES.find((x) => x.keys.some((k) => builds.has(k) && lockedAt(k, p)));
  return f ? `<p class="next-up">🔒 ${nextLine(f, p)}</p>` : '';
}
function buildSheet() {
  const p = me(), mine = structList().filter((x) => x.owner === p.id), thumbs = buildThumbs(), camp = campRow(p), tiles = [];
  // brand new: nothing to build yet, so just say what's coming
  if (!mine.length && !campRow(p) && nestLocked(p) && [...BUILDABLE, 'tree'].every((k) => lockedAt(k))) return `<div class="head" style="--c:${TEAMS[p.team].color}"><h2>Build</h2><p>Things you build out in the world go here</p></div>
  <p class="note">Nothing to build yet. Take outposts to level up.</p>${nextBuildHtml(p)}`;
  if (!(nestLocked(p) && realNests(p).length === 1)) tiles.push({ k: 'nest', name: 'Extra nest', cost: costText(nestCost(p, S.pos)), why: newNestWhy(p), html: nestRow(p, thumbs.nest) });
  for (const k of BUILDABLE.filter((x) => !lockedAt(x))) { // locked ones stay out of the way: see nextBuildHtml
    const { d, have, why, clash, loose } = buildCheck(k);
    tiles.push({ k, name: d.name, cost: `${costText(d.cost)}${d.birds ? ` + ${d.birds} birds` : ''}`, why, html: `<div class="bld build-row" data-k="${k}"><span class="ico" aria-hidden="true">${thumbs[k] ? `<img src="${thumbs[k]}" alt="">` : BUILD_ICON[k]}</span><span class="txt"><b>${d.name}</b><span class="have">${Number.isFinite(d.max) ? `${have} of ${d.max} built` : `${have} built`}</span></span>
      ${doesHtml(d)}
      <p class="cost">Costs ${costText(d.cost)}${d.birds ? ` + ${d.birds} birds` : ''}</p>
      ${loose ? `<p class="why">⚠ This spot is too far out to link up with your range, so a waystation here won't extend it on its own. Build within ${dist(REACH.waystation)} of your range's edge for it to link. It starts working once your range reaches it.</p>` : ''}
      ${k === 'secret' && !why && !loose ? `<p class="why tip">${linksAlone(p, S.pos) ? '✓ Reliable here: it links up using only your nests and secret waystations.' : planLinks(S.pos) ? 'It will be reliable once the rest of your plan is built. Until then it needs a shared waystation or great tree to link up.' : '⚠ Here it only links up through a shared waystation, great tree or travel camp. If that goes, this one stops working too.'}</p>` : ''}
      ${why ? `<p class="why">${esc(why)}${clash ? ` <button class="link" data-act="stgo-${esc(clash.id)}">See it</button>` : ''}</p>` : `<button data-act="build-${k}">Build here</button>`}
      ${PLANS[k] && viewOpen('plan') ? `<p class="why tip">${planHint(k)} <button class="link" data-act="plan-for-${k}">${isWay(k) && S.settings.plan ? 'See your plan' : 'Plan the best spots'}</button></p>` : ''}</div>` });
  }
  if (!lockedAt('tree')) tiles.push({ k: 'tree', name: STRUCTS.tree.name, cost: 'Only in parks', why: 'Find a seed spot', html: `<div class="bld build-row" data-k="tree"><span class="ico" aria-hidden="true">${thumbs.tree ? `<img src="${thumbs.tree}" alt="">` : BUILD_ICON.tree}</span><span class="txt"><b>${STRUCTS.tree.name}</b><span class="have">Helping ${treesHelping(p).length} of ${TREE.helpMax}</span></span>
    ${doesHtml(STRUCTS.tree)}<p class="why tip">Walk into a park and glowing seed spots show where one can grow, or find free spots below.</p></div>` });
  if (camp) tiles.push({ k: 'camp', name: 'Travel camp', cost: campOf(p) ? `Level ${campOf(p).level}` : 'Free', why: '', html: camp });
  // If the same thing is stopping most of them (your nest is too near, say), say it once instead of on every tile.
  const stops = {}; for (const t of tiles) if (t.why) stops[t.why] = (stops[t.why] || 0) + 1;
  const all = Object.keys(stops).find((w) => stops[w] > 2) || '', can = tiles.filter((t) => !t.why), cant = tiles.filter((t) => t.why);
  // The first few words of what's stopping you: the tile's details have the rest.
  const brief = (w) => esc(w.replace('🔒 ', '').split(/[.,(]/)[0].replace(/^Too close to another structure$/, 'Too close to a build').replace(/^You have the most allowed.*/, 'You have the most').replace(/^Needs to be (at least|on|within) .*/, (x) => (x.includes('first nest') ? 'Too near your first nest' : "Needs your team's ground")).replace(/^Too far from .*/, 'Too far from home'));
  const grid = (list) => {
    const at = list.findIndex((t) => t.k === S.sheet.bk), after = at < 0 ? -1 : Math.min(list.length - 1, Math.floor(at / 3) * 3 + 2);
    return `<div class="now-tiles">${list.map((t, i) => `<button class="${t.why ? 'cant' : ''}${i === at ? ' on' : ''}" data-act="tile-${t.k}" data-k="${t.k}" aria-expanded="${i === at}">${thumbs[t.k] ? `<img src="${thumbs[t.k]}" alt="">` : `<i>${{ nest: '🪺', camp: '⛺' }[t.k] || BUILD_ICON[t.k]}</i>`}<b>${t.name}</b><small>${t.cost}${t.why && t.why !== all && t.k !== 'tree' ? `<em>${brief(t.why)}</em>` : ''}</small></button>${i === after ? `<div class="tile-more">${list[at].html}</div>` : ''}`).join('')}</div>`;
  };
  const list = mine.length ? `<ul class="olist">${mine.map((x) => `<li class="ok"><span class="ot"><button class="link" data-act="stgo-${esc(x.id)}">${esc(STRUCTS[x.kind].name)}</button><small>${x.kind === 'tree' ? STAGE_NAMES[x.stage || 1] : x.kind === 'tower' ? `Level ${x.level || 1} · ${birdsAt(x)} of ${towerCap(x)} birds` : x.kind === 'post' ? `Level ${x.level || 1} · sees ${metres(POST.view(x.level))}` : x.kind === 'banner' ? `${timeLeft(bannerLife(x, now()) * BANNER.lifeDays * DAY)} left` : x.kind === 'table' ? `${timeLeft(tableLeft(x, now()))} left` : ''}${S.pos ? ' · ' + metres(distance(x, S.pos)) + ' away' : ''}</small></span></li>`).join('')}</ul>` : '<p class="note">You haven\'t built anything yet.</p>';
  return `<div class="head" style="--c:${TEAMS[p.team].color}"><h2>Build</h2><p>Builds go where you're standing, at least ${AWAY_FROM_NEST} m from your nests</p></div>
  ${can.length ? `<h3>Build right here, now</h3>${grid(can)}` : ''}
  ${cant.length ? `<h3>${can.length ? 'Not in this spot' : 'What you can build'}</h3>${all ? `<p class="note">${esc(all)}${all.startsWith('Too close to') ? ' to build' : ''}.</p>` : ''}${grid(cant)}` : ''}
  ${nextBuildHtml(p)}
  ${treeSpotList()}
  <h3>Yours</h3>${list}`;
}
// "Find great tree spots": the nearest free ones within about a mile, with a way to show them all on the map.
const COMPASS = ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west'];
function dirTo(a, b) {
  const deg = (Math.atan2((b.lng - a.lng) * Math.cos((a.lat * Math.PI) / 180), b.lat - a.lat) * 180) / Math.PI;
  return COMPASS[Math.round(((deg + 360) % 360) / 45) % 8];
}
// A tree spot's label: the park's own name if the map has one, else the nearest named place.
function spotName(sp) {
  if (sp.park) return sp.park;
  let best = null, bd = 400;
  for (const pl of Object.values(S.places || {})) { if (!pl?.name || pl.look === 'wild') continue; const d = distance(pl, sp); if (d < bd) { bd = d; best = pl; } }
  return best ? `Near ${best.name}` : 'Park';
}
// Great tree spot hunt: no list or distances. The compass grows a green leaf needle that points the way,
// and glows faster the closer you get. Find the spot (within 40 m) to reveal it.
const HUNT_FOUND = 40;
const bearingTo = (a, b) => ((Math.atan2((b.lng - a.lng) * Math.cos((a.lat * Math.PI) / 180), b.lat - a.lat) * 180) / Math.PI + 360) % 360;
function huntTarget() {
  const spots = S.treeSpotsNear || [];
  if (!S.pos || !spots.length) return null;
  // keep chasing the same spot while it's still free, so the needle doesn't jump about
  if (S.hunt?.lat != null && spots.some((x) => distance(x, S.hunt) < 30)) return S.hunt;
  return [...spots].sort((a, b) => distance(a, S.pos) - distance(b, S.pos))[0];
}
function huntTick() {
  const c = $('#compass');
  if (!S.hunt || !S.pos) { c?.classList.remove('hunting'); return; }
  const t = huntTarget();
  if (!t) { c.classList.add('hunting', 'lost'); return; }
  S.hunt = { lat: t.lat, lng: t.lng };
  const d = distance(S.pos, t);
  if (d <= HUNT_FOUND) {
    S.hunt = null; c.classList.remove('hunting', 'lost');
    S.showSeeds = true; updateSeeds(S.pos, true); S.showSeeds = false;
    pop({ title: 'You found a great tree spot!', sub: 'Plant a great tree here for your team.', icon: '🌳' });
    return openSheet('seed', { lat: t.lat, lng: t.lng });
  }
  c.classList.add('hunting'); c.classList.remove('lost');
  $('#huntNeedle').setAttribute('transform', `rotate(${bearingTo(S.pos, t).toFixed(1)} 17 17)`);
  // warmer = faster pulse: about 2.4 s a beat 1 km away, down to a quick flutter right next to it
  c.style.setProperty('--beat', `${Math.max(0.32, Math.min(2.4, d / 420)).toFixed(2)}s`);
  c.style.setProperty('--warm', Math.max(0, Math.min(1, 1 - d / 1200)).toFixed(2));
}
function treeSpotList() {
  if (lockedAt('tree')) return '';
  const any = (S.treeSpotsNear || []).length;
  if (S.hunt) return `<h3>Great tree spot hunt</h3><p class="note">Follow the green leaf on your compass. The faster it glows, the warmer you are. Walk right up to the spot to find it.</p><button class="ghost" data-act="hunt-stop">Stop the hunt</button>`;
  return `<h3>Find a great tree spot</h3><p class="note">${any ? 'Free spots are hidden in parks around you. Start a hunt and your compass will guide you to the nearest one.' : `No free great tree spots within about ${dist(MILE)} right now. Parks need to be big enough, and every tree needs 400 m to itself.`}</p>${any ? '<button class="go" data-act="hunt-start">🌳 Start the hunt</button>' : ''}`;
}
function treeSpotListOld() {
  const list = (S.treeSpotsNear || []).slice(0, 5);
  const rows = list.length ? `<ul class="olist">${list.map((sp) => `<li class="ok"><span class="ot"><button class="link" data-act="seedgo-${sp.lat.toFixed(6)}_${sp.lng.toFixed(6)}">${esc(spotName(sp))}</button><small>${metres(distance(S.pos, sp))} ${dirTo(S.pos, sp)}</small></span></li>`).join('')}</ul>`
    : `<p class="note">No free great tree spots within about ${dist(MILE)}. Parks need to be big enough, and every tree needs 400 m to itself.</p>`;
  return `<h3>Free great tree spots</h3>${rows}${list.length ? `<button class="ghost" data-act="seeds-toggle">${S.showSeeds ? 'Hide them on the map' : 'Show them all on the map'}</button>` : ''}`;
}
// Send birds, attack or call birds home from a watchtower or great tree.
const lendTick = () => `<label class="toggle"><input type="checkbox" id="lendTick" ${S.sheet.lend ? 'checked' : ''}><span><b>Let teammates lead these birds</b><small>A teammate near a target can add them to an attack. Losses and gold are shared fairly, and the ones that survive fly home.</small></span></label>`;
function structBirds(p, st, here) {
  let html = '';
  const friendly = st.team === p.team, mineHere = st.birds?.[p.id] || 0;
  const holds = st.kind === 'tower' || st.kind === 'tree' || st.kind === 'rookery' || st.kind === 'scout';
  if (homeBirds(p) > 0 && (friendly ? holds : true)) {
    if (!canReach(p, st)) html += `<p class="note">${tooFarNote}</p>${campOffer(p)}`;
    else {
      const fly = flyFrom(p, st);
      if (friendly) {
        const room = st.kind === 'tower' ? Math.max(0, towerCap(st) - birdsAt(st)) : st.kind === 'scout' ? Math.max(0, SCOUT.cap - birdsAt(st)) : st.kind === 'rookery' ? Math.max(0, ROOK.cap(st.level) - birdsAt(st) - musterCount(st)) : Infinity;
        html += room > 0 ? `<h3>${st.kind === 'rookery' ? 'Send birds here' : 'Send birds to defend it'}</h3>${fly.html}${ambushWarn(p, fly.from, st)}${countPicker(Math.min(fly.from.birds, room))}${st.kind === 'rookery' && S.store.shared ? lendTick() : ''}<button class="go" data-act="st-station">Send ${S.sheet.count} · ${mins(fly.flight)}</button>` : '<p class="note">It\'s full. Upgrade it to hold more birds.</p>';
      } else if (truceAt(st, now() + fly.flight * 60e3)) html += truceHtml(p, st, fly.flight);
      else {
        const sent = flyingTo(p, st.id).some((f) => f.purpose === 'attack');
        html += `${onWayHtml(p, st.id)}<h3>${sent ? 'Send more to attack' : 'Attack'}</h3>${fly.html}${ambushWarn(p, fly.from, st, st.id)}${attackPicker(p, structGuard(st), fly.from, 1, st, fly.flight)}${royalPick(p, fly.from.id)}`;
        const reach = st.kind === 'ambush' ? Infinity : st.kind === 'banner' ? BANNER.radius : BUILD_NEAR;
        html += here <= reach ? `<button class="go danger" data-act="st-attack">Attack with ${S.sheet.count} · ${mins(fly.flight)} flight</button>` : `<button class="go" disabled>Walk closer to attack (${metres(here)} away)</button>`;
        if (st.kind !== 'rookery') html += rookLaunchHtml(p, st, here <= reach);
      }
    }
  }
  if (mineHere > 0 && GIVEN.has(st.kind)) html += `<p class="note">You've given ${mineHere} bird${mineHere === 1 ? '' : 's'} to it. Birds given to a ${st.kind === 'scout' ? 'scouting tower' : 'watchtower'} stay for good and don't count towards your bird limit.</p>`;
  else if (mineHere > 0) {
    const stuck = st.kind === 'ambush' ? 0 : stuckAt(p, st, mineHere), free = mineHere - stuck;
    if (st.kind === 'rookery' && S.store.shared && friendly) {
      const n = lentAt(st, p.id);
      html += `<p class="note">${n ? `<b>Teammates can lead ${n === mineHere ? (n === 1 ? 'your bird' : `your ${n} birds`) : `${n} of your ${mineHere} birds`} here.</b>` : `Only you can lead your ${mineHere === 1 ? 'bird' : `${mineHere} birds`} here.`}</p><button class="ghost" data-act="lend-set">${n ? 'Stop teammates leading them' : 'Let teammates lead them'}</button>`;
    }
    if (free > 0) html += `<button class="ghost" data-act="st-recall">Call your ${free} bird${free === 1 ? '' : 's'} home</button>`;
    if (stuck) html += stuckNote(stuck);
    if (st.kind === 'tree' && friendly) html += guardBlock(p, st);
  }
  return html;
}
function structSheet() {
  const p = me(); let st = structOf(S.sheet.id);
  if (!st) return '<p>That has been knocked down or taken away.</p>';
  const iv = intel(st, 'struct');
  if (iv.fog) return fogStructCard(p, st);
  if (iv.snap) st = { ...st, ...iv.snap };
  const seenNote = iv.snap ? `<p class="note seen-note">🔭 Seen from the air ${ago(iv.t)}. It may have changed since.</p>` : iv.scout ? '<p class="note seen-note">🔭 Being watched from the air right now.</p>' : '';
  const d = STRUCTS[st.kind], color = TEAMS[st.team]?.color || '#333', t = now();
  const here = S.pos ? distance(S.pos, st) : Infinity, friendly = st.team === p.team;
  const who = st.owner === p.id ? 'Yours' : `${isNpc(st.owner) ? esc(S.players[st.owner]?.name || 'A player') + npcTag(st.owner) : esc(st.ownerName || 'A player')} · ${TEAMS[st.team]?.name} team`;
  const towersNear = towerHelpers(st.team, st, st.id);
  const stationed = Object.entries(st.birds || {}).filter(([, n]) => n > 0).map(([pid, n]) => `${esc(S.players[pid]?.name || 'someone')}${npcTag(pid)} ${n}`).join(', ') + (towersNear.length ? `${Object.keys(st.birds || {}).length ? ', ' : ''}+${helpCount(towersNear)} from ${TEAMS[st.team].name} watchtower${towersNear.length > 1 ? 's' : ''} if attacked` : '');
  let stats = `<div><b>${metres(here)}</b><small>from you</small></div>`, body = `${friendly && !iv.snap ? attackNotes(p, st, 'struct') : ''}${lockedAt(st.kind) ? `<p class="note">${d.brief || d.does} 🔒 You can't build these yourself yet. ${lockWhy(st.kind)}.</p>` : d.brief ? doesHtml(d) : `<p class="note">${d.does}</p>`}`;
  if (st.kind === 'banner') {
    stats = `<div><b>${timeLeft(bannerLife(st, t) * BANNER.lifeDays * DAY)}</b><small>left</small></div>` + stats;
    if (!friendly) body += `<p class="note">Knock it down and the border moves back. You can order the attack from anywhere within ${BANNER.radius} m of it.</p>`;
    if (!friendly) body += structBirds(p, st, here);
  }
  if (st.kind === 'table') {
    const at = p.tables?.[st.id], wait = typeof at === 'number' ? at + (TABLE.refillMins * 60e3) / speed() - now() : 0;
    stats = `<div><b>${timeLeft(tableLeft(st, t))}</b><small>left</small></div>` + stats;
    body += `<p class="note">${wait > 0 ? `It refills in ${timeLeft(wait)}.` : `Walk within ${TABLE.reach} m to collect ${TABLE.grain} grain.`} It refills every ${TABLE.refillMins} minutes, and is gone ${TABLE.lifeHours} hours after it was built.</p>
      <p class="note">${featherIcon(14)} Everyone within ${TABLE.boostRange} m finds <b>${TABLE.boost} times</b> as many feathers and forage spots.${st.owner === p.id ? (p.tableBuff?.[st.id] ? (p.tableBuff[st.id] > Date.now() ? ` Your bonus hour away from it is running: ${timeLeft(p.tableBuff[st.id] - Date.now())} left.` : ' You\'ve had your bonus hour from this one.') : ` When you walk out of its area, you'll find ${TABLE.ownerBoost} times as many wherever you go, for an hour.`) : ''}</p>`;
  }
  if (st.kind === 'waystation') {
    const out = wayOut(st, t), used = wayLastUsed(st);
    const L = st.level || 1, eff = wayLevel(st, t);
    stats = `<div><b>${L}</b><small>level of 3</small></div><div><b>${dist(REACH.waystation)}</b><small>reach</small></div>` + stats;
    if (friendly) {
      body += `<p class="note">${eff >= 3 ? 'Hidden: other teams can\'t see it at all.' : `Other teams see it within ${waySeeRange(st, t)} m.`}${L >= 3 ? ` Hidden while upkeep is paid (${costText(WAY_LEVELS[3].upkeep)} a day). ${eff >= 3 ? `Paid for ${timeLeft(st.paidUntil - t)}.` : 'Upkeep has run out, so it works as level 2 until someone pays.'}` : ''}</p>`;
      if (L < 3) {
        const c = WAY_LEVELS[L + 1].cost, what = L + 1 === 2 ? `other teams must be within ${WAY_LEVELS[2].see} m to see it` : `hidden from other teams completely, with upkeep of ${costText(WAY_LEVELS[3].upkeep)} a day`;
        body += here > BUILD_NEAR ? `<button class="go" disabled>Walk within ${BUILD_NEAR} m to upgrade (${metres(here)} away)</button>` : `<button class="go" data-act="way-up" ${afford(p.res, c) ? '' : 'disabled'}>Upgrade to level ${L + 1}: ${what} · ${costText(c)}</button>`;
      } else body += `<button class="ghost" data-act="way-pay" ${afford(p.res, WAY_LEVELS[3].upkeep) ? '' : 'disabled'}>Pay a day's upkeep · ${costText(WAY_LEVELS[3].upkeep)}</button>`;
    }
    if (out) {
      body += `<p class="note alarm-note">Knocked out. It doesn't work until it recovers in ${timeLeft(st.disabledUntil - t)}${friendly ? ', or a teammate repairs it' : ''}.</p>`;
      if (friendly) body += here > BUILD_NEAR ? `<button class="go" disabled>Walk within ${BUILD_NEAR} m to repair it (${metres(here)} away)</button>` : `<button class="go" data-act="st-repair" ${afford(p.res, WAY.repairCost) ? '' : 'disabled'}>Repair it now · ${costText(WAY.repairCost)}</button>`;
    }
    if (friendly) body += `<p class="note">Birds last rested here ${timeLeft(t - used)} ago. It fades if none rest here for ${WAY.fadeDays} days (${timeLeft(wayFadesIn(st, t, speed()))} left). Your team's birds rest here on flights that pass through.</p>`;
    else if (!out) body += `<p class="note">Beating it knocks it out for ${WAY.outHours} hours, cutting their reach.</p>` + structBirds(p, st, here);
  }
  if (st.kind === 'secret') {
    const linked = joinedSources(p, routeList(), t).some((x) => x.id === st.id);
    stats = `<div><b>${dist(REACH.waystation)}</b><small>reach</small></div>` + stats;
    body += linked ? '<p class="note">✓ Linked up: your birds can use it.</p>' : '<p class="note alarm-note">Not linked up yet. It starts working once the range of one of your nests, trees or linked waystations reaches its area.</p>';
  }
  if (st.kind === 'rookery') {
    const L = st.level || 1;
    stats = `<div><b>${L}</b><small>level of ${ROOK.maxLevel}</small></div><div><b>${birdsAt(st) + musterCount(st)}/${ROOK.cap(L)}</b><small>birds</small></div>` + stats;
    if (friendly) {
      if (stationed) body += `<p class="note">Waiting here: ${stationed}.</p>`;
      for (const [mid, m] of Object.entries(st.muster || {})) {
        const k = m.pid !== p.id && m.by?.[p.id];
        body += `<p class="note alarm-note">${esc(m.name || 'A teammate')} is gathering ${m.n} bird${m.n === 1 ? '' : 's'} to attack ${esc(m.tname || 'a target')}${k ? `, <b>${k} of them yours</b>` : ''}. They set off in ${timeLeft(m.at - t)}.</p>${k ? `<button class="ghost" data-act="lend-out" data-mid="${esc(mid)}">Take your ${k} back</button>` : ''}`;
      }
      { const lent = Object.values(lentPool(st, p.id)).reduce((a, n) => a + n, 0); if (lent) body += `<p class="note">🪶 <b>Teammates have lent ${lent} bird${lent === 1 ? '' : 's'}.</b> ${st.birds?.[p.id] > 0 ? 'You can lead them' : 'Send some of your own here and you can lead them'}: open an enemy place within ${dist(ROOK.reach)} of here and attack from the rookery.</p>`; }
      body += `<p class="note">Hidden from other teams unless their scouting tower is near and someone walks right up to it. It can't defend itself: if it's found and attacked, 40 to 60% of the birds here are lost.${(st.seen && Object.values(st.seen).some((x) => x > t)) ? ' <b>Another team has found it!</b>' : ''}</p>`;
      if (st.owner === p.id) {
        const full = birdsAt(st) + musterCount(st) >= ROOK.cap(L), on = askOn(st, t);
        if (on) body += `<p class="note">✓ You're asking your team for birds${full ? ', but it\'s full now' : ''}. It stops by itself in ${timeLeft(st.ask.at + ASK_HOURS * HOUR - t)}.</p><button class="ghost" data-act="rook-ask">Stop asking</button>`;
        else if (!full) body += `<button class="go alt" data-act="rook-ask">Ask my team for birds<small>Shows on their Defence page for ${ASK_HOURS} hours</small></button>`;
      } else if (askOn(st, t)) body += `<p class="note"><b>${esc(st.ask.by || 'Its builder')} is asking for birds here.</b></p>`;
      if (L < ROOK.maxLevel) { const c = ROOK.upgradeCost(L); body += here > BUILD_NEAR ? `<button class="go" disabled>Walk within ${BUILD_NEAR} m to upgrade (${metres(here)} away)</button>` : `<button class="go alt" data-act="rook-up" ${afford(p.res, c) ? '' : 'disabled'}>Upgrade to level ${L + 1}: holds ${ROOK.cap(L + 1)} · ${costText(c)}</button>`; }
    } else body += `<p class="note">You've found ${TEAMS[st.team]?.name} team's rookery${birdsAt(st) + musterCount(st) ? `, with ${birdsAt(st) + musterCount(st)} birds inside` : ''}. It can't defend itself: any attack destroys it, and 40 to 60% of the birds inside are lost.</p>`;
    body += structBirds(p, st, here);
  }
  if (st.kind === 'fire') {
    const plan = st.plan, joined = Object.entries(st.joined || {});
    stats = (plan ? `<div><b>${clock(plan.at)}</b><small>strike time</small></div>` : '') + `<div><b>${joined.reduce((a, [, n]) => a + n, 0)}</b><small>birds joined</small></div>` + stats;
    if (!friendly) body += `<p class="note alarm-note">${TEAMS[st.team]?.name} team are planning a strike from here${plan ? ` at ${clock(plan.at)}` : ''}. Put the fire out to call it off.</p>` + structBirds(p, st, here);
    else if (!plan && st.owner === p.id) body += fireSetupHtml(p, st);
    else if (!plan) body += `<p class="note">${esc(st.ownerName || 'A teammate')} hasn't chosen a target yet.</p>`;
    else body += fireJoinHtml(p, st);
  }
  if (st.kind === 'scout') {
    stats = `<div><b>${SCOUT.range} m</b><small>range</small></div><div><b>${birdsAt(st)}/${SCOUT.cap}</b><small>birds</small></div>` + stats;
    if (friendly && !birdsAt(st)) body += `<p class="note alarm-note">Not working yet: it starts once its birds arrive.</p>`;
    else if (friendly) {
      const near = structList().filter((x) => x.kind === 'rookery' && x.team !== p.team && distance(x, st) <= SCOUT.range).length;
      body += `<p class="note">${near ? `It has spotted ${near} hidden rooker${near === 1 ? 'y' : 'ies'} nearby: look for the question marks on the map and walk close to reveal ${near === 1 ? 'it' : 'them'}.` : 'No hidden rookeries nearby at the moment.'}</p>`;
      body += structBirds(p, st, here);
    } else body += `<p class="note">It lets ${TEAMS[st.team]?.name} team find hidden rookeries within ${SCOUT.range} m. Knocking it down destroys it.</p>` + structBirds(p, st, here);
  }
  if (st.kind === 'post') {
    const L = st.level || 1;
    stats = `<div><b>${L}</b><small>level of ${POST.maxLevel}</small></div><div><b>${metres(POST.view(L))}</b><small>view</small></div>` + stats;
    if (st.owner === p.id) {
      const paid = postPaid(st, t), until = postPaidUntil(st);
      body += paid ? `<button class="go" data-act="post-look">Look out · ${metres(POST.view(L))} around</button>` : `<p class="note alarm-note">Upkeep unpaid, so it isn't working. Pay ${costText(POST.upkeep)} to use it again, or it's taken down in ${timeLeft(until + POST.graceDays * 86400e3 - t)}.</p>`;
      body += `<p class="note">Only you can see this post. Upkeep: ${costText(POST.upkeep)} a week, paid automatically from your diamonds.${paid ? ` Paid for ${timeLeft(until - t)}.` : ''}</p><button class="ghost" data-act="post-pay" ${afford(p.res, POST.upkeep) ? '' : 'disabled'}>Pay a week ahead · ${costText(POST.upkeep)}</button>`;
      if (L < POST.maxLevel) { const c = POST.upgradeCost(L); body += here > BUILD_NEAR ? `<button class="go" disabled>Walk within ${BUILD_NEAR} m to upgrade (${metres(here)} away)</button>` : `<button class="go alt" data-act="post-up" ${afford(p.res, c) ? '' : 'disabled'}>Upgrade to level ${L + 1}: sees ${metres(POST.view(L + 1))} · ${costText(c)}</button>`; }
    }
  }
  if (st.kind === 'tower') {
    const L = st.level || 1, wait = (st.upgradedAt || st.built) + (TOWER.cooldownH * HOUR) / speed() - t, c = TOWER.upgradeCost(L);
    stats = `<div><b>${L}</b><small>level of ${TOWER.maxLevel}</small></div><div><b>${birdsAt(st)}/${towerCap(st)}</b><small>birds</small></div><div><b>${TOWER.range(L)} m</b><small>range</small></div>` + stats;
    if (stationed) body += `<p class="note">Birds here: ${stationed}.</p>`;
    if (friendly) {
      body += L >= TOWER.maxLevel ? '<button class="go" disabled>Top level reached</button>'
        : wait > 0 ? `<button class="go" disabled>Next upgrade in ${timeLeft(wait)}</button>`
        : here > BUILD_NEAR ? `<button class="go" disabled>Walk closer to upgrade (${metres(here)} away)</button>`
        : `<button class="go" data-act="st-upgrade" ${afford(p.res, c) ? '' : 'disabled'}>Upgrade to level ${L + 1} (holds ${TOWER.perLevel * (L + 1)}) · ${costText(c)}</button>`;
    }
    body += structBirds(p, st, here);
  }
  if (st.kind === 'tree') {
    const S1 = st.stage || 1, need = TREE.need[S1], pts = treePoints(st), full = S1 >= TREE.stages, c = full ? {} : TREE.tendCost(S1), worth = tendWorth(st, p.id), dry = p.treeDay?.d === today() && p.treeDay.ids.length >= TREE.loot.perDay, tended = st.tended?.[p.id] === today();
    stats = `<div><b>${S1}/5</b><small>${STAGE_NAMES[S1]}</small></div><div><b>${birdsAt(st)}</b><small>birds defending</small></div>` + stats;
    if (S1 < TREE.stages) body += `<div class="badge-box"><span><b>Growing to: ${STAGE_NAMES[S1 + 1]}</b><small>${pts} of ${need} growth. ${friendly && worth ? `Tending it now adds ${worth}. ` : ''}The first player each day adds ${TREE.worth[0]}, the second ${TREE.worth[1]}, the rest 1.</small><span class="bar"><i style="width:${Math.min(100, Math.round((pts / need) * 100))}%;background:${color}"></i></span></span></div>`;
    else { const w = p.treeWeek?.w === Math.floor((Date.parse(today()) / DAY + 3) / 7) ? p.treeWeek : null; body += `<p class="note">Fully grown! It's a landmark, so every team can see it.${friendly ? ` Visit on ${TREE.landmark.days} days in a week for ${TREE.landmark.gold} gold and ${TREE.landmark.diamonds} diamonds: ${w?.done ? 'done for this week.' : `${w?.by?.[st.id] || 0} of ${TREE.landmark.days} so far.`}` : ''}</p>`; }
    body += `${stationed ? `<p class="note">Defending: ${stationed}.</p>` : ''}<details class="more"><summary>What it does for ${friendly ? 'your' : 'their'} team</summary><p>Within ${TREE.radius(S1)} m: ${friendly ? 'your' : 'their'} team's mines pay ${Math.round(TREE.mineBonus(S1) * 100)}% more, defenders fight ${Math.round(TREE.fightBonus(S1) * 100)}% harder, more feathers and forage turn up, and ${friendly ? 'your' : 'their'} team's birds can fly ${dist(TREE.reach(S1))} from it.${TREE.lookout(S1) ? ` ${friendly ? 'Your' : 'Their'} team sees everything within ${TREE.lookout(S1)} m.` : ''}${!full ? ` <b>Next level:</b> ${TREE_NEW[S1 + 1].replace(/ now /, ' ')}` : ''}</p></details>`;
    const helping = treesHelping(p), mineTree = helping.includes(st.id), carer = npcOf(carerOf(st));
    if (carer && S1 < TREE.stages) body += `<p class="note">${esc(carer.name)} (NPC) is helping this one grow.</p>`;
    if (friendly) body += `<p class="note">You're helping ${helping.length} of ${TREE.helpMax} great trees${mineTree ? ', including this one' : ''}.</p>`;
    if (friendly) {
      if (!tended) body += `<p class="note">${dry ? `You've had drops from ${TREE.loot.perDay} trees today, so this one won't drop any until tomorrow.` : `Once a day it drops about ${costText({ wood: Math.round((TREE.loot.res * TREE.loot.mult[S1]) / 20) * 10, grain: Math.round((TREE.loot.res * TREE.loot.mult[S1]) / 20) * 10, feathers: Math.round(TREE.loot.feathers * TREE.loot.mult[S1]) })}.`}</p>`;
      body += tended ? `<button class="go" disabled>You've ${full ? 'visited' : 'tended'} it today</button>`
        : !full && !mineTree && helping.length >= TREE.helpMax ? `<button class="go" disabled>You're helping ${TREE.helpMax} trees already</button>`
        : here > BUILD_NEAR ? `<button class="go" disabled>Walk closer to ${full ? 'visit' : 'tend'} it (${metres(here)} away)</button>`
        : `<button class="go" data-act="st-tend" ${afford(p.res, c) ? '' : 'disabled'}>${full ? 'Shake the tree · free' : `Tend the tree · ${costText(c)}`}</button>`;
    }
    if (friendly && mineTree) body += '<button class="ghost" data-act="st-unhelp">Stop helping this tree</button>';
    if (!friendly) body += `<p class="note">Beat its defenders to knock it down a stage and win gold. A seedling that loses is destroyed.</p>`;
    body += structBirds(p, st, here);
  }
  if (st.kind === 'ambush') {
    const left = (st.until || 0) - t, spotted = Object.entries(st.seen || {}).filter(([tm, v]) => tm !== st.team && v > t).map(([tm]) => TEAMS[tm]?.name);
    stats = `<div><b>${birdsAt(st)}</b><small>birds</small></div><div><b>${timeLeft(left)}</b><small>left</small></div>` + stats;
    if (friendly) {
      body += `<p class="note">${st.owner === p.id ? 'Your' : `${esc(st.ownerName || 'A teammate')}'s`} flock is circling high in the clouds. It dives on any enemy convoy, attack or flight that passes within ${AMBUSH.range} m, fighting ${Math.round((AMBUSH.surprise - 1) * 100)}% harder. It stays until its time is up or it loses a fight.${st.caught ? ` It has struck ${st.caught} time${st.caught === 1 ? '' : 's'}.` : ''}</p>`;
      body += spotted.length ? `<p class="note alarm-note">⚠ Spotted by the ${spotted.join(' and ')} team. They can see it and attack it.</p>` : '<p class="note">Hidden: other teams can\'t see it unless their scouts or lookouts spot it.</p>';
      if (st.owner === p.id) body += `<button class="ghost" data-act="amb-home-${esc(st.id)}">Call home early${ambushRefund(st) ? ` (+${ambushRefund(st)} grain back)` : ''}</button>`;
    } else body += `<p class="note">An enemy ambush, circling high in the clouds. Your flights that pass within ${AMBUSH.range} m risk being caught. You can attack it from anywhere your birds can reach.</p>` + structBirds(p, st, here);
  }
  if (st.kind === 'waystation' && friendly) body += wayRemoval(p, st, here, t);
  else if (st.kind !== 'ambush' && st.owner === p.id && Object.keys(st.birds || {}).every((pid) => pid === p.id)) body += `<button class="ghost" data-act="st-remove">Take it down${st.kind === 'secret' ? ' (nothing back)' : ''}</button>`;
  const title = st.kind === 'post' && st.owner === p.id ? postName(st) : d.name;
  if (st.kind === 'post' && st.owner === p.id) body = `<label class="post-row">Name <input class="post-name" maxlength="24" value="${esc(st.name || '')}" placeholder="${esc(postName({ ...st, name: '' }))}" aria-label="Name this lookout post"></label>` + body;
  return `<div class="head" style="--c:${color}"><h2>${esc(title)}</h2><p>${st.kind === 'post' && st.owner === p.id ? 'Your lookout post' : who}</p></div>${seenNote}<div class="stats">${stats}</div>${guideRow({ type: 'struct', id: st.id, name: upFirst(placeName(st, 'struct')), lat: st.lat, lng: st.lng })}${body}${iv.snap ? `<h3>Scout it again</h3>${scoutButton(p, st, structName(st))}` : ''}`;
}
// A secret waystation goes in your own save. It's expensive and there's no refund, so always check first.
// Build where you're standing. sure: you've already been asked.
async function buildHere(k, sure) {
  const p = me(), d = { ...STRUCTS[k], cost: buildCost(p, k) };
  if (lockedAt(k)) return toast(`${lockWhy(k)}.`);
  if (!S.pos || !afford(p.res, d.cost)) return;
  const src = launchNest(p, S.pos);
  if (d.birds && src.birds < d.birds) return;
  if (areaClash(k, p.team, S.pos, structList())) return toast(`Too close to another ${d.name.toLowerCase()}.`);
  if (k === 'tower' && rivalTowerClash(p.team, S.pos, structList())) return toast(`Too close to another team's watchtower. Rival watchtowers must be at least ${RIVAL_TOWER_GAP} m apart.`);
  if (k === 'secret') return buildSecret(d.cost);
  if (!sure && k === 'waystation' && !wayLinks(p, routeList(), S.pos, now())) {
    const ok = await askChoice({ title: 'Too far out to link', text: `A waystation here won't link to your range, so on its own it won't let your birds fly any further. Build within ${dist(REACH.waystation)} of your range's edge for it to link. It starts working once your range reaches it. Build it anyway?`, buttons: [{ label: 'Build anyway', value: true, cls: 'go' }, { label: 'Cancel', value: false }] });
    if (!ok) return;
  }
  const id = uid(), rec = { id, kind: k, owner: p.id, ownerName: p.name, team: p.team, lat: S.pos.lat, lng: S.pos.lng, built: now(), refreshed: now(), level: 1, birds: {} };
  const r = await S.store.txStruct(id, (cur) => (cur ? undefined : rec));
  if (!r.committed) return toast('Could not build here. Try again.');
  spend(p.res, d.cost); tried(k);
  // Towers need birds: they fly there from your nest, and it starts working once they land.
  if (d.birds) sendFlight('station', { type: 'struct', id, name: d.name }, { lat: rec.lat, lng: rec.lng }, d.birds, src);
  gainXp(30); bump('build'); savePlayer(true); renderHud(); renderMarkers();
  log(d.birds ? `You built a ${d.name.toLowerCase()}. ${d.birds} birds are flying there from your nest; it starts working when they arrive.` : `You built a ${d.name.toLowerCase()}.`); guideBuilt(k); if (inTown()) overview.refresh(townData()); return refreshSheet();
}
// The quick way: no plan, just check you meant it and build.
async function buildNow(k) {
  const { d, why, loose } = buildCheck(k), name = d.name.toLowerCase();
  if (why) return toast(`You can't build a ${name} here. ${why}.`);
  if (k === 'secret') return buildHere(k); // asks for itself
  const ok = await askChoice({ title: `Build a ${name} here?`, text: `It goes right where you're standing and costs ${costText(d.cost)}${d.birds ? ` and ${d.birds} birds` : ''}.${loose ? " It's too far out to link to your range, so it won't help your birds fly further until your range reaches it." : ''}`, buttons: [{ label: 'Build it', value: true, cls: 'go' }, { label: 'Not now', value: false }] });
  if (!ok || !me()) return;
  const again = buildCheck(k).why; if (again) return toast(`You can't build a ${name} here. ${again}.`); // you may have walked on
  return buildHere(k, true);
}
async function buildSecret(cost) {
  const at = { lat: S.pos.lat, lng: S.pos.lng }, links = wayLinks(me(), routeList(), at, now()), alone = linksAlone(me(), at);
  const ok = await askChoice({ title: 'Build a secret waystation here?', text: `It costs ${costText(cost)}. It's permanent, it can't be moved, and you get nothing back if you take it down.${links ? '' : " This spot is too far out to link up with your range, so it won't do anything until your range reaches it."}${links && !alone ? planLinks(at) ? ' It will be reliable once the rest of your plan is built.' : ' It only links up through a shared waystation, great tree or travel camp, so it stops working if that goes.' : ''}`, buttons: [{ label: links ? 'Build it' : 'Build it anyway', value: true, cls: 'go' }, { label: 'Cancel', value: false }] });
  const p = me(); // your save may have been refreshed while you were deciding
  if (!ok || !p || !afford(p.res, cost) || secretCost((p.secrets || []).length).diamonds !== cost.diamonds) return;
  spend(p.res, cost);
  p.secrets = [...(p.secrets || []), { id: uid(), ...at, built: now() }];
  tried('secret'); gainXp(30); bump('build'); savePlayer(true); renderHud(); renderMarkers();
  log('You built a secret waystation. Only you can see it.'); guideBuilt('secret'); if (inTown()) overview.refresh(townData()); return refreshSheet();
}
// ---------- travel camp (rules in camp.js) ----------
const birdCost = (n) => (n.camp ? campBirdCost(n) : upStat(n, 'cheap'));
// How many of your birds at a place are the camp's.
function campShare(p, place, have) {
  if (!(have > 0) || !campOf(p)) return 0;
  return Math.round(have * (postShares(p, place).find((x) => x.nest.camp)?.share || 0));
}
// Where birds from a place belong: [[nest, how many]]. The camp's go to the camp, the rest to your nearest nest.
function birdHomes(p, place, count, nestId) {
  const known = p.nests.find((n) => n.id === nestId); if (known) return [[known, count]];
  const camp = campShare(p, place, count), rest = count - camp;
  return [...(camp ? [[campOf(p), camp]] : []), ...(rest ? [[nearestNest({ nests: realNests(p) }, place).nest, rest]] : [])];
}
// The camp's birds at a place that can't be called back from where it is now: they're left behind until it's in range.
function stuckAt(p, place, have) {
  const n = campShare(p, place, have);
  return n && !hearsWhistle(campOf(p), place) && !canFlyFrom(p, campOf(p), place) ? n : 0;
}
// The homing whistle: birds left behind this close can be called straight back to the camp, with no route needed.
const whistleRange = (c) => 1000 * CAMP_KIT.whistle.km[Math.min(kitTop('whistle'), kitLevel(c, 'whistle'))];
const hearsWhistle = (c, place) => distance(c, place) <= whistleRange(c);
const whistleSays = (km) => (km === Infinity ? 'anywhere' : dist(km * 1000));
const stuckText = 'Your camp left these birds behind. Move it back within flying range (or homing whistle range) to call them home.';
const stuckNote = (n) => `<p class="note">⛺ ${n} bird${n === 1 ? ' was' : 's were'} left behind by your camp. ${n === 1 ? 'It stays' : 'They stay'} here until you move it back within flying range, or its homing whistle reaches them.</p>`;
// n of the birds you had at a place set off home. What's left there is noted down, so the camp's and your nests' don't get mixed up.
function sendOff(p, place, n, had) {
  const stuck = stuckAt(p, place, had), camp = stuck ? 0 : campShare(p, place, n), c = campOf(p), next = {};
  const all = postShares(p, place), campHad = campShare(p, place, had), nestHad = had - campHad, nestLeft = nestHad - (n - camp);
  if (campHad - camp > 0) next[c.id] = campHad - camp;
  for (const x of all) if (!x.nest.camp && nestLeft > 0 && nestHad > 0) next[x.nest.id] = Math.round(((x.share * had) * nestLeft / nestHad) * 1000) / 1000;
  const at = { lat: place.lat, lng: place.lng };
  if (camp) returnHome(camp, at, c.id);
  if (n - camp) returnHome(n - camp, at, nearestNest({ nests: realNests(p) }, place).nest.id);
  p.postFrom = { ...(p.postFrom || {}), [place.id]: next };
}
// Outposts and buildings holding the camp's birds.
const campPosts = (p) => (campOf(p) ? Object.values(S.outposts).filter((o) => o?.lat != null && campShare(p, o, o.birds?.[p.id]) > 0) : []);
const campStructs = (p) => (campOf(p) ? structList().filter((st) => !GIVEN.has(st.kind) && st.kind !== 'ambush' && campShare(p, st, st.birds?.[p.id]) > 0) : []);
const campMusters = (p) => structList().filter((st) => st.kind === 'rookery').reduce((a, st) => a + campShare(p, st, musterCount(st, p.id)), 0);
const campFlights = (p, c) => (p.flights || []).filter((f) => f.purpose !== 'scout' && (f.fromId === c.id || f.target?.id === c.id)).reduce((a, f) => a + f.count, 0);
const campAmbush = (p, c) => myAmbushes(p).filter((st) => st.nestId === c.id).reduce((a, st) => a + birdsAt(st), 0);
// The camp's birds that will be flying back to it: it can't move until they have.
function campBusy(p) {
  const c = campOf(p); if (!c) return 0;
  return campFlights(p, c) + campAmbush(p, c) + scoutsOut(p, c).length + (p.helping || []).filter((h) => h.fromId === c.id).reduce((a, h) => a + h.count, 0);
}
const campNo = (p, pos = S.pos) => campWhy(p, pos, now(), HOUR / speed(), campBusy(p));
// All the birds based at the camp, wherever they are.
function campAlive(p) {
  const c = campOf(p); if (!c) return 0;
  return c.birds + roostBirds(p, c.id) + hurtBirds(p, (h) => h.nest === c.id) + campFlights(p, c) + campAmbush(p, c) + campMusters(p) + [...campPosts(p), ...campStructs(p)].reduce((a, x) => a + campShare(p, x, x.birds[p.id]), 0);
}
// Is there room for another bird at a nest? The camp's birds and room are counted apart from your nests'.
function roomAt(p, n) {
  if (n.camp) return campAlive(p) < nestCap(n);
  const c = campOf(p);
  return n.birds < nestCap(n) && birdsTotal(p) - campAlive(p) < birdCap(p) - (c ? nestCap(c) : 0);
}
// All your birds against your limit, wherever they are: { have, cap, home, out }. The camp's are counted apart, as in roomAt.
function birdTally(p, n) {
  const c = campOf(p);
  const have = n.camp ? campAlive(p) : birdsTotal(p) - campAlive(p), cap = n.camp ? nestCap(n) : birdCap(p) - (c ? nestCap(c) : 0);
  const home = n.camp ? n.birds : realNests(p).reduce((a, x) => a + x.birds, 0);
  return { have, cap, home, out: Math.max(0, have - home) };
}
function tallyHtml(p, n) {
  const t = birdTally(p, n), many = !n.camp && realNests(p).length > 1, full = t.have >= t.cap;
  return `<div class="nv-tally${full ? ' full' : ''}"><b>${n.camp ? 'Camp birds' : 'All your birds'}: ${t.have} of ${t.cap}${full ? ' (full)' : ''}</b><i><u style="width:${Math.min(100, (t.have / Math.max(1, t.cap)) * 100)}%"></u></i>
    <small>${many ? `${n.birds} of ${nestCap(n)} in this nest · ${t.home} at home in all` : `${t.home} at home`} · ${t.out} out</small>${soreSay(p, n)}</div>`;
}
// Bruised birds are still yours, so they fill up room: say so where you raise birds, or it looks as if lost ones are being counted.
function soreSay(p, n) {
  const c = campOf(p), l = (p.hurt || []).filter((h) => !n || (h.nest === c?.id) === !!n.camp), all = l.reduce((a, h) => a + h.n, 0); if (!all) return '';
  const next = l.reduce((a, h) => (h.until < a.until ? h : a));
  return `<small class="sore">🩹 ${all} bruised by pigeons and resting. ${all === 1 ? "It's" : "They're"} still yours, so ${all === 1 ? 'it counts' : 'they count'}. ${next.n === all ? 'Ready' : `The next ${next.n} ${next.n === 1 ? 'is' : 'are'} ready`} in ${timeLeft(Math.max(0, next.until - now()))}. Lost birds don't count.</small>`;
}
const bestPerch = (p) => Math.max(1, ...realNests(p).map((n) => n.buildings?.perch || 1));
// Places the camp would leave birds at if it stood at pos: [{ x, n }].
function campLeaves(p, pos) {
  const c = campOf(p); if (!c) return [];
  const at = { ...c, lat: pos.lat, lng: pos.lng }, q = { ...p, nests: p.nests.map((n) => (n === c ? at : n)) };
  return [...campPosts(p), ...campStructs(p)].filter((x) => !canFlyFrom(q, at, x)).map((x) => ({ x, n: campShare(p, x, x.birds[p.id]) }));
}
const leavesText = (list) => { const n = list.reduce((a, x) => a + x.n, 0); return `${n} bird${n === 1 ? '' : 's'} at ${list.length} place${list.length === 1 ? '' : 's'}`; };
async function pitchCamp() {
  let p = me(); const pos = S.pos && { lat: S.pos.lat, lng: S.pos.lng }, first = !campOf(p), why = campNo(p, pos); if (why) return toast(why);
  if (!first) {
    const left = campLeaves(p, pos);
    if (left.length && !(await askChoice({ title: 'Move your camp here?', text: `${leavesText(left)} will be left behind. They'll keep guarding, and still take up places at your camp. ${left.every(({ x }) => hearsWhistle({ ...campOf(p), ...pos }, x)) ? 'You can still call them with your homing whistle.' : 'Move it back within flying range to call them home.'}`, buttons: [{ label: 'Move it here', value: true, cls: 'go' }, { label: 'Cancel', value: false, cls: 'ghost' }] }))) return;
    p = me(); const again = campNo(p, pos); if (again) return toast(again); // things may have changed while you were deciding
  }
  // Note down whose birds are where before the camp's position changes, for places with nothing noted yet.
  for (const x of [...Object.values(S.outposts), ...structList().filter((st) => !GIVEN.has(st.kind) && st.kind !== 'ambush')]) {
    const have = (x?.birds?.[p.id] || 0) + (x?.kind === 'rookery' ? musterCount(x, p.id) : 0);
    if (have > 0 && x.lat != null && !Object.keys(p.postFrom?.[x.id] || {}).length) p.postFrom = { ...(p.postFrom || {}), [x.id]: Object.fromEntries(postShares(p, x).map((s) => [s.nest.id, s.share * have])) };
  }
  const t = now(); let c = campOf(p);
  tried('camp');
  if (first) { c = makeCamp(uid(), pos, t, { ...NEST_BUILDINGS(), perch: bestPerch(p) }); p.nests.push(c); }
  else {
    p.campLeft = Object.fromEntries(campPosts(p).map((o) => [o.id, p.campLeft?.[o.id] || { lat: c.lat, lng: c.lng }]));
    Object.assign(c, pos, { at: t }); c.buildings.perch = bestPerch(p);
  }
  cutCache.at = -1e9; // work out again which mines are in reach
  watchCell(c);
  walkTo(S.pos, shownPos(S.pos)); // step out of the tent
  log(first ? `You set up your travel camp, and ${c.birds} birds joined you.` : 'You moved your travel camp.', true);
  pop({ title: first ? 'Your camp is up!' : 'Your camp has moved!', sub: first ? `${c.birds} birds have joined you. Walk to an outpost and send them in.` : `${c.birds} bird${c.birds === 1 ? '' : 's'} came with it. It can move again in ${CAMP.moveHours} hours.`, icon: '⛺' });
  savePlayer(true); renderMarkers(); renderHud(); if (first) openNest(c.id); else refreshSheet();
}
function campTick(p) {
  const c = campOf(p); if (!c || c.v === 2) return;
  const haul = keepCamp(c); delete p.campPast;
  if (Object.values(haul).some((n) => n > 0)) giveReward(haul, 'Your camp\'s stashes', 'Your birds brought them along.', '📦');
  log('Your travel camp is now yours for good: no more upkeep, and you can move it.', true);
  pop({ title: 'Your camp is yours to keep!', sub: 'No more upkeep. Upgrade it, and move it wherever you go.', icon: '⛺', tap: openCamp });
  savePlayer(true); refreshSheet();
}
// Why an extra nest can't go here yet ('' if it can, cost aside).
function newNestAtWhy(p, c) {
  const lock = nestLocked(p); if (lock) return `🔒 ${lock}`;
  if (distance(c, p.nests[0]) < RANGE.extraNestMin) return `Needs to be at least ${dist(RANGE.extraNestMin)} from your first nest`;
  return '';
}
// An extra nest where you're standing: what's stopping you, if anything.
const nestTooClose = (p, at) => { const n = p.nests.find((x) => distance(x, at) < 200); return !n ? '' : n.camp ? 'Too close to your travel camp. Walk at least 200 m from it' : 'Too close to another of your nests. Walk at least 200 m from it'; };
function newNestWhy(p) {
  return !S.pos ? 'Waiting for your location' : newNestAtWhy(p, S.pos) || nestTooClose(p, S.pos) || (afford(p.res, nestCost(p, S.pos)) ? '' : 'Not enough resources');
}
function nestRow(p, thumb) {
  const real = realNests(p), why = newNestWhy(p), far = S.pos ? distance(S.pos, p.nests[0]) : 0, near = S.pos ? real.filter((n) => distance(n, S.pos) <= NEST_CROWD).length : 0;
  return `<div class="bld build-row" data-k="nest"><span class="ico" aria-hidden="true">${thumb ? `<img src="${thumb}" alt="">` : '🪺'}</span><span class="txt"><b>Extra nest</b><span class="have">You have ${real.length} nest${real.length === 1 ? '' : 's'}</span></span>
    ${doesHtml({ brief: 'Another home for your birds, so they can reach a whole new area.', does: `It has its own birds and buildings, and its upgrades take time to build and cost more than your first nest's. It must be at least ${dist(RANGE.extraNestMin)} from your first nest. Each one costs more than the last, and double for each of your nests within ${dist(NEST_CROWD)}.` })}
    <p class="cost">Costs ${costText(nestCost(p, S.pos))} here</p>${near ? `<p class="why tip">${near === 1 ? 'One of your nests is' : `${near} of your nests are`} within ${dist(NEST_CROWD)}, so it costs more here.</p>` : ''}
    ${why ? `<p class="why">${esc(why)}${S.pos && far < RANGE.extraNestMin && !why.startsWith('🔒') ? `. You're ${dist(far)} from it` : ''}</p>` : '<button data-act="new-nest">Build here</button>'}</div>`;
}
function campOffer(p) { return campNo(p) ? '' : `<button class="go alt" data-act="camp">⛺ ${campOf(p) ? 'Move your travel camp here' : 'Set up a travel camp here'}</button>`; }
function campRow(p) {
  const c = campOf(p), why = c ? '' : campNo(p);
  if (why) return ''; // only shown when you could set one up, or have one
  const pic = buildThumbs().camp;
  return `<div class="bld build-row" data-k="camp"><span class="ico" aria-hidden="true">${pic ? `<img src="${pic}" alt="">` : '⛺'}</span><span class="txt"><b>Travel camp</b><span class="have">${c ? `Level ${c.level}` : 'Free to set up'}</span></span>
    <p class="does">A nest you can take anywhere, for playing away from home. It keeps its birds and level when it moves.</p>
    <button data-act="camp">${c ? 'See or move your camp' : 'Have a look'}</button></div>`;
}
// What each of the camp's buildings gives at a level.
const KIT_SAYS = {
  bunks: (l) => `Room for ${CAMP_KIT.bunks.room * l} more birds`,
  fire: (l) => `Raising a bird here is ${upPct(CAMP_KIT.fire.off * l)} cheaper`,
  pack: (l) => `Hold ${fmt(CAMP_KIT.pack.store * l)} more of each resource`,
  glass: (l) => `See ${metres(lookoutView(l))} round your camp, with ${SCOUTS.max(l)} scout${SCOUTS.max(l) === 1 ? '' : 's'}`,
  whistle: (l) => `Call birds left behind from ${CAMP_KIT.whistle.km[l] === Infinity ? 'anywhere' : `up to ${whistleSays(CAMP_KIT.whistle.km[l])} away`}`,
};
const leftRows = (c, left) => left.map(({ x, n }) => `<div class="scout-row"><span>${hearsWhistle(c, x) ? '📯 ' : ''}${n} at ${esc(STRUCTS[x.kind] ? structName(x) : x.name)} · ${metres(distance(x, c))} from camp</span><button class="mini" data-act="${STRUCTS[x.kind] ? 'stgo' : 'goto'}-${esc(x.id)}">${hearsWhistle(c, x) ? 'Call them' : 'See it'}</button></div>`).join('');
// Is a camp building out of reach for now: a locked feature, or not open until the camp is bigger?
const kitLocked = (c, k) => CAMP_KIT[k] && ((CAMP_KIT[k].lock && lockedAt(CAMP_KIT[k].lock)) || (!kitLevel(c, k) && c.level < kitNeeds(k, 1)));
const lowerFirst = (x) => x.replace(/^./, (y) => y.toLowerCase());
// The card at the bottom of the camp's 3D page, for the tent or one of its buildings.
function campCard(p, c, k, head) {
  const raise = `<button class="go alt" data-act="raise" data-nest="${c.id}" ${roomAt(p, c) && afford(p.res, birdCost(c)) ? '' : 'disabled'}>Raise a bird<small>${roomAt(p, c) ? `${costText(birdCost(c))} · hold for more` : 'No room: you\'re full'}</small></button>`;
  const left = campLeaves(p, c);
  if (k === 'nest') {
    const why = campNo(p), going = why || !S.pos ? [] : campLeaves(p, S.pos), need = levelForNest(c.level + 1), low = levelOf(p.xp) < need, cost = nestUpgradeCost(c.level), top = c.level >= MAX_LEVEL;
    return `${head('Travel camp', `Level ${c.level} of ${MAX_LEVEL}`)}
      ${tallyHtml(p, c)}${guideRow(nestRef(p, c))}
      ${left.length ? `<div class="scout-row"><span>${leavesText(left)} left behind</span><button class="mini" data-act="manage">See them</button></div>` : ''}
      <p class="note">${top ? 'Your tent is as grand as it gets.' : `Level ${c.level + 1} adds ${CAMP_LOOKS[c.level + 1]}, room for 5 more birds and a little range.`} Birds fly ${flyRange(c.level)} from here.</p>
      ${why ? `<p class="note">${esc(why)}.</p>` : `<div class="nv-acts"><button class="go" data-act="camp-up">Move camp here<small>${going.length ? `${leavesText(going)} would be left behind` : 'Everything comes with it'}</small></button></div>`}
      <div class="nv-acts">${top ? '<button class="go" disabled>Top level reached</button>' : low ? `<button class="go" disabled>Upgrade<small>needs player level ${need}</small></button>` : `<button class="go" data-act="camp-level" ${afford(p.res, cost) ? '' : 'disabled'}>Upgrade<small>${costText(cost)}</small></button>`}${raise}<button class="go feather" data-act="feather-bird" data-nest="${c.id}" ${(p.feathers || 0) >= FEATHER.perBird && roomAt(p, c) ? '' : 'disabled'}>Recruit with feathers<small>${!roomAt(p, c) ? 'No room: you\'re full' : (p.feathers || 0) < FEATHER.perBird ? `Needs ${FEATHER.perBird} ${featherIcon(14)}, you have ${p.feathers || 0}` : `Uses ${FEATHER.perBird} of your ${p.feathers || 0} ${featherIcon(14)}`}</small></button></div>`;
  }
  const K = CAMP_KIT[k], l = kitLevel(c, k), top = l >= kitTop(k), lk = K.lock ? lockedAt(K.lock) : 0, need = kitNeeds(k, l + 1), cost = top ? null : kitCost(k, l + 1), word = l ? 'Upgrade' : 'Build';
  const up = lk ? `<button class="go" disabled>🔒 ${lockWhy(K.lock)}</button>` : top ? '<button class="go" disabled>Top level reached</button>' : c.level < need ? `<button class="go" disabled>${word}<small>needs camp level ${need}</small></button>`
    : `<button class="go" data-act="kit-${k}" ${afford(p.res, cost) ? '' : 'disabled'}>${word}<small>${costText(cost)}</small></button>`;
  const near = k === 'whistle' && l ? left.filter(({ x }) => hearsWhistle(c, x)) : [];
  return `${head(K.name, l ? `Level ${l} of ${kitTop(k)}` : 'Not built yet')}
    <p class="note">${l ? `${KIT_SAYS[k](l)}. ` : ''}${top ? '' : `${l ? 'Next' : 'Gives you'}: ${lowerFirst(KIT_SAYS[k](l + 1))}.`}</p>
    ${k === 'whistle' && l ? leftRows(c, near.slice(0, 3)) + (left.length > Math.min(3, near.length) ? `<div class="scout-row"><span>${leavesText(left)} left behind in all</span><button class="mini" data-act="manage">See them</button></div>` : left.length ? '' : '<p class="note">No birds are left behind right now.</p>') : ''}
    <div class="nv-acts">${k === 'fire' && l ? raise : ''}${k === 'glass' && l && !lk ? `<button class="go alt" data-act="nv-look">Look out<small>${metres(lookoutView(l))} around</small></button>` : ''}${up}</div>
    ${k === 'glass' && l ? scoutPanel(p, c) : ''}`;
}
function campSheet() {
  const p = me(), c = campOf(p), why = campNo(p);
  const head = (sub) => `<div class="head" style="--c:${TEAMS[p.team].color}"><h2>⛺ Travel camp</h2><p>${sub}</p></div>`;
  if (!c) return `${head('A nest you can take anywhere')}
      <ul class="camp-list">
        <li><b>🐦 Birds</b><span>${CAMP.starters} birds join you when you first set it up. They're yours to keep.</span></li>
        <li><b>⬆️ Upgrades</b><span>It goes up to level ${MAX_LEVEL} and has its own buildings, which all come with it wherever it goes.</span></li>
        <li><b>🧭 Moving</b><span>Put it down again wherever you are, once every ${CAMP.moveHours} hours. It can't go in range of your own nests, or move while its birds are flying back.</span></li>
        <li><b>🚩 Birds left behind</b><span>Birds you leave at outposts stay there and still take up places at your camp. Bring it back within flying range to call them home.</span></li>
      </ul>
      ${why ? `<p class="note">${esc(why)}.</p>` : '<button class="go" data-act="camp-up">Set up camp here · free</button>'}`;
  const left = campLeaves(p, c), hears = left.some(({ x }) => hearsWhistle(c, x));
  return `${head(`Level ${c.level} of ${MAX_LEVEL}${S.pos ? ` · ${metres(distance(S.pos, c))} from you` : ''}`)}
    ${guideRow(nestRef(p, c))}<h3>Birds left behind</h3>${left.length ? `<p class="note">They still take up places at your camp. ${hears ? 'Your homing whistle reaches the ones marked 📯. Call them and they fly back within an hour. For the rest, move it' : 'Move it'} within flying range to call them home.</p>${leftRows(c, left)}` : '<p class="note">None right now. Birds you leave at outposts when you move the camp show here.</p>'}
    <h3>Moving it</h3><p class="note">${why ? `${esc(why)}. ` : ''}Put it down again wherever you are, once every ${CAMP.moveHours} hours. It can't go in range of your own nests, or move while its birds are flying back.</p>`;
}
// Extra nests: each one costs 1.6 times the last, and twice as much again for every nest of yours nearby.
const NEST_CROWD = 5000; // metres
function nestCost(p, pos) {
  const real = realNests(p), extra = Math.max(0, real.length - 1), near = pos ? real.filter((n) => distance(n, pos) <= NEST_CROWD).length : 0;
  const k = Math.pow(1.6, extra) * Math.pow(2, near);
  return Object.fromEntries(Object.entries(COST.extraNest).map(([r, v]) => [r, Math.round((v * k) / 5) * 5]));
}
// Who can take a waystation down. It's a team asset: unused for a week, any teammate can clear it.
// If it's in use, its builder can only start a 24 hour notice, and any teammate can keep it (and take it over).
function wayRemoval(p, st, here, t) {
  const back = costText(halfCost(STRUCTS.waystation.cost));
  if (st.removeAt) {
    return `<p class="note alarm-note">${esc(st.removedByName || 'Its builder')} is taking this down. It goes in ${timeLeft(st.removeAt - t)} unless a teammate keeps it.</p>`
      + (st.removedBy === p.id ? `<button class="ghost" data-act="way-keep" ${afford(p.res, halfCost(STRUCTS.waystation.cost)) ? '' : 'disabled'}>Cancel the takedown (hand back ${back})</button>` : '<button class="go" data-act="way-keep">Keep it (you become its owner)</button>');
  }
  if (wayIdle(st, t, speed())) {
    if (st.owner !== p.id && here > BUILD_NEAR) return `<p class="note">No birds have rested here for ${WAY.clearDays} days, so any teammate can take it down. Walk within ${BUILD_NEAR} m to do that (${metres(here)} away).</p>`;
    return `<p class="note">No birds have rested here for ${WAY.clearDays} days, so ${st.owner === p.id ? 'you' : 'any teammate'} can take it down now and get ${back} back.</p><button class="ghost" data-act="st-remove">Take it down</button>`;
  }
  if (st.owner === p.id) return `<p class="note">Your team is using this, so taking it down gives teammates ${WAY.noticeHours} hours' notice, and any of them can keep it.</p><button class="ghost" data-act="way-notice">Start taking it down</button>`;
  return '';
}
const halfCost = (c) => Object.fromEntries(Object.entries(c).map(([k, v]) => [k, Math.floor(v * WAY.refund)]));
function refundTo(p, c) { for (const [k, v] of Object.entries(c)) gain(p, k, v); }
function seedSheet() {
  const p = me(), sp = S.sheet, here = S.pos ? distance(S.pos, sp) : Infinity, d = STRUCTS.tree;
  const helping = treesHelping(p).length;
  const btn = helping >= TREE.helpMax ? `<button class="go" disabled>You're helping ${TREE.helpMax} great trees already</button>`
    : here > BUILD_NEAR ? `<button class="go" disabled>Walk closer to plant (${metres(here)} ${dirTo(S.pos, sp)})</button>`
    : lockedAt('tree') ? `<button class="go" disabled>🔒 ${lockWhy('tree')}</button>` : `<button class="go" data-act="plant" ${afford(p.res, d.cost) ? '' : 'disabled'}>Plant a great tree · ${costText(d.cost)}</button>`;
  return `<div class="head" style="--c:${TEAMS[p.team].color}"><h2>Great tree spot</h2><p>A tree could grow here</p></div>
  ${doesHtml({ brief: d.brief, does: `Only one tree can grow in any small area, so the first team to plant here claims it. It grows through ${STAGE_NAMES.length - 1} stages: ${STAGE_NAMES.slice(1).join(', ')}. Tend it once a day to help it grow. That costs a few resources, but it drops more than you spend: wood, grain and feathers. The first player each day helps most, so you can grow one alone in about a month, or faster with others.` })}${btn}`;
}

function ago(t) {
  const m = Math.floor((now() - t) / 60000);
  return m < 1 ? 'just now' : m < 60 ? `${m} min ago` : m < 1440 ? `${Math.floor(m / 60)} h ago` : `${Math.floor(m / 1440)} d ago`;
}
// ---------- outpost directory and tags ----------
// Every outpost where you've earned badge points, held or not, with your own tags on them.
S.dir = { q: '', f: 'all', sort: 'near', more: 60, pick: null }; // f: 'all', 'mine', 'retake', 'none' or a tag's id. pick: the tag you're choosing places for
const dirIds = (p) => Object.keys(p.badges || {}).filter((id) => p.badges[id].pts > 0);
function dirPlaces(p) {
  return dirIds(p).map((id) => {
    const b = p.badges[id], v = outpostView(id), o = S.outposts[id], lat = v?.lat ?? b.lat, lng = v?.lng ?? b.lng;
    const known = !!o || (lat != null && S.store.cellsReady([cellOf(lat, lng)])), n = o?.birds?.[p.id] || 0;
    const held = !known ? 'unknown' : !o?.owner ? 'free' : o.owner === p.id ? 'mine' : o.team === p.team ? 'team' : 'rival';
    return { id, name: v?.name || b.name || 'Outpost', res: v?.res || b.res || 'grain', lat, lng, pts: b.pts, held, birds: n, team: o?.team, rec: o, tags: tagsAt(p, id) };
  });
}
const RETAKE = ['rival', 'free'];
function placeState(p, x) {
  const birds = x.birds ? ` · ${x.birds} of your birds` : '';
  if (x.held === 'mine') return `Yours${birds}`;
  if (x.held === 'team') return `Held by your team${birds}`;
  if (x.held === 'unknown') return x.lat == null ? 'Visit it again to see who holds it' : dirCells.includes(cellOf(x.lat, x.lng)) ? 'Checking who holds it…' : 'Tap to see who holds it';
  const o = outpostView(x.id), afar = o && !afarWhy(p, o) && p.nests.some((n) => n.birds > 0 && canFlyFrom(p, n, o));
  return `${x.held === 'free' ? 'Held by pigeons' : `Held by the ${TEAMS[x.team]?.name || 'other'} team`}${afar ? ' · ⚔ you can attack from afar' : ''}`;
}
// Keep an ear out for who holds the places you're looking at (tagged ones first), only while you're looking.
function dirWatch() {
  const p = me(); if (!p) return;
  const on = S.sheet?.kind === 'dir' || S.sheet?.back === 'dir' || (inTown() && overview.view === 'tags');
  const score = (id) => (p.tagged?.[id] ? 1e9 : 0) + p.badges[id].pts, want = new Set();
  if (on) for (const id of dirIds(p).sort((a, b) => score(b) - score(a))) { const b = p.badges[id]; if (b.lat != null) want.add(cellOf(b.lat, b.lng)); if (want.size >= 40) break; }
  const list = [...want].sort(); if (list.join() !== dirCells.join()) { dirCells = list; syncWatch(p); }
}
const dirLink = (p) => lockedAt('tags') ? '' : `<button class="def-link" data-act="dir"><span class="ui-ic">${viewIcon('tags', 22)}</span><span><b>Outpost directory</b><small>Search and tag every place you've fought for (${dirIds(p).length})</small></span><i>›</i></button>`;
function tagRow(p, o) {
  if (lockedAt('tags')) return '';
  if (!(p.badges?.[o.id]?.pts > 0)) return '<p class="note">🏷️ Attack here or send birds, and you can tag it.</p>';
  const t = tagsAt(p, o.id);
  return `<div class="tag-row card-tags">${t.map((x) => tagChip(x, esc)).join('')}<button class="swing blank" data-act="tag-place" data-id="${esc(o.id)}">${t.length ? 'Change tags' : 'Add a tag'}</button></div>`;
}
function dirList() {
  const p = me(), d = S.dir, all = dirPlaces(p), pick = (p.tags || []).find((t) => t.id === d.pick), from = S.pos || p.nests[0];
  const has = (x, id) => x.tags.some((t) => t.id === id);
  const show = all.filter((x) => pick || d.f === 'all' || (d.f === 'mine' ? x.held === 'mine' : d.f === 'retake' ? RETAKE.includes(x.held) : d.f === 'none' ? !x.tags.length : has(x, d.f)))
    .filter((x) => !d.q.trim() || matches(d.q.trim(), [x.name, RES_NAME[x.res], ...x.tags.map((t) => t.name), placeState(p, x)].join(' ')));
  // Choosing places for a tag: nearest to the ones already in it, so a cluster is quick to tick.
  const group = pick ? all.filter((x) => x.lat != null && d.near?.includes(x.id)) : [];
  const far = new Map(show.map((x) => [x.id, x.lat == null ? Infinity : distance(x, from)])), gap = (x) => (x.lat == null ? Infinity : group.length ? Math.min(...group.map((g) => distance(g, x))) : far.get(x.id));
  const by = pick ? new Map(show.map((x) => [x.id, gap(x)])) : far, cmp = (a, b) => (by.get(a.id) === by.get(b.id) ? 0 : by.get(a.id) - by.get(b.id));
  show.sort((a, b) => (!pick && d.sort === 'name' ? a.name.localeCompare(b.name) : !pick && d.sort === 'badge' ? b.pts - a.pts : cmp(a, b)) || a.name.localeCompare(b.name));
  if (!show.length) return `<p class="note">${!all.length ? 'Nothing here yet. Attack an outpost, or send birds to one, and it stays in this list for good.' : d.q.trim() ? 'Nothing matches your search.' : (p.tags || []).some((t) => t.id === d.f) ? 'No places have this tag yet. Tap <b>Add or remove places</b>.' : 'Nothing here right now.'}</p>`;
  const rows = show.slice(0, d.more).map((x) => {
    const bt = badgeTier(x.pts).i, id = esc(x.id), away = far.get(x.id), on = pick && has(x, pick.id);
    const info = `<small class="st">${esc(placeState(p, x))}</small><small>${RES_NAME[x.res] || 'Grain'}${away < Infinity ? ` · ${metres(away)} away` : ''}</small>${x.tags.length ? `<span class="tag-row">${x.tags.map((t) => tagChip(t, esc)).join('')}</span>` : ''}`;
    const medal = bt >= 0 ? `<span class="medal" title="${BADGE_TIERS[bt].name} badge">${badgeSvg(bt, 18)}</span>` : '';
    if (pick) return `<li class="dir-row ${x.held}"><button class="dir-tick" role="checkbox" aria-checked="${!!on}" data-act="dir-tick" data-id="${id}"><i>${on ? '✓' : ''}</i><span class="ot"><b>${esc(x.name)}${medal}</b>${info}</span></button></li>`;
    return `<li class="dir-row ${x.held}"><span class="oi">${resIcon(x.res, 26)}</span><span class="ot"><span><button class="link" data-act="dir-open" data-id="${id}">${esc(x.name)}</button>${medal}</span>${info}</span><button class="mini plain" data-act="tag-place" data-id="${id}" aria-label="Tags for ${esc(x.name)}">🏷️</button></li>`;
  }).join('');
  return `<ul class="olist">${rows}</ul>${show.length > d.more ? `<button class="ghost" data-act="dir-more">Show more (${show.length - d.more} left)</button>` : ''}`;
}
function dirTop() {
  const p = me(), d = S.dir, all = dirPlaces(p), n = (f) => all.filter(f).length, tag = (p.tags || []).find((t) => t.id === d.f);
  const chip = (k, label, c) => `<button class="${d.f === k ? 'on' : ''}" aria-pressed="${d.f === k}" data-act="dir-f" data-f="${k}">${label} <small>${c}</small></button>`;
  const inTag = tag ? all.filter((x) => x.tags.includes(tag)) : [], ours = inTag.filter((x) => ['mine', 'team'].includes(x.held)).length, lost = inTag.filter((x) => RETAKE.includes(x.held)).length;
  return `<div class="dir-fs">${chip('all', 'All', all.length)}${chip('mine', 'Yours now', n((x) => x.held === 'mine'))}${chip('retake', 'To retake', n((x) => RETAKE.includes(x.held)))}</div>
  <div class="tag-rack">${(p.tags || []).map((t) => tagButton(t, esc, `data-act="dir-f" data-f="${t.id}" aria-pressed="${d.f === t.id}"`, `<small>${n((x) => x.tags.includes(t))}</small>`)).join('')}${(p.tags || []).length ? `<button class="swing blank" data-act="dir-f" data-f="none" aria-pressed="${d.f === 'none'}"><b>No tag</b><small>${n((x) => !x.tags.length)}</small></button>` : ''}${(p.tags || []).length < TAG_MAX ? '<button class="swing blank" data-act="tag-new">+ New tag</button>' : ''}</div>
  ${tag ? `<div class="dir-tag" style="--c:${tagColour(tag)}"><span class="dt-ic">${tagIcon(tag, 28)}</span><b>${esc(tag.name)}</b>${inTag.length ? `<span class="dt-bar"><i style="width:${Math.round((ours / inTag.length) * 100)}%"></i></span>` : ''}<small>${inTag.length ? `${ours} of ${inTag.length} held by you or your team${lost ? ` · ${lost} to retake` : ''}` : 'No places yet'}</small><div><button class="mini" data-act="dir-pick">Add or remove places</button>${inTag.some((x) => x.lat != null) ? '<button class="mini plain" data-act="dir-map">See on map</button>' : ''}<button class="mini plain" data-act="tag-edit">Edit tag</button></div></div>` : ''}`;
}
function dirSheet() {
  const p = me(), d = S.dir, pick = (p.tags || []).find((t) => t.id === d.pick);
  if (!pick) d.pick = null;
  if (!['all', 'mine', 'retake', 'none'].includes(d.f) && !(p.tags || []).some((t) => t.id === d.f)) d.f = 'all';
  const search = `<input id="dirQ" type="search" placeholder="Search by name, tag or what it mines" aria-label="Search your outposts" autocomplete="off" enterkeyhint="search" value="${esc(d.q)}">`;
  if (pick) return `<div class="head" style="--c:${tagColour(pick)}"><h2>${esc(pick.name)}</h2><p>Tap every place that belongs in this tag</p></div>${search}<p class="note">Closest together first, so a cluster is quick to tick.</p><div id="dirList">${dirList()}</div><div class="dir-done"><button class="go" data-act="dir-done">Done</button></div>`;
  return `<div class="op-nav"><button class="op-back" data-act="op-all">‹ All my outposts</button></div><div class="head" style="--c:${TEAMS[p.team].color}"><h2>Outpost directory</h2><p>Every place you've fought for, even if you don't hold it now</p></div>
  ${search}<div id="dirTop">${dirTop()}</div>
  <label class="fly-from"><span>Sort by</span><select id="dirSort">${[['near', 'Nearest'], ['badge', 'Best badge'], ['name', 'Name']].map(([k, l]) => `<option value="${k}" ${d.sort === k ? 'selected' : ''}>${l}</option>`).join('')}</select></label><div id="dirList">${dirList()}</div>`;
}
// Bring the list up to date without touching the search box, so you can keep typing.
function dirPaint() {
  for (const [sel, html] of [['#dirTop', dirTop], ['#dirList', dirList]]) { const el = $(sel); if (!el) continue; const h = html(); if (el._html !== h) { el._html = h; el.innerHTML = h; } }
  $('#sheetBody')._html = null; // what's on the page is newer than what was last drawn
}
async function makeTag() {
  const p = me(); if ((p.tags || []).length >= TAG_MAX) { toast(`You can have up to ${TAG_MAX} tags.`); return null; }
  const x = await editTag(p, null, esc); if (!x) return null;
  const q = me(), t = { id: 't' + uid(), ...x }; q.tags = [...(q.tags || []), t]; savePlayer(true); return t.id;
}
function tagPlace(id) {
  const name = outpostView(id)?.name || me().badges?.[id]?.name || 'this outpost';
  pickTags({ name, player: me, id, esc, make: makeTag, toggle: (t, on) => { setTag(me(), id, t, on); savePlayer(true); refreshSheet(); if (inTown()) overview.refresh(townData()); } });
}
async function dirAct(act, btn) {
  const d = S.dir, p = me(), top = () => { refreshSheet(); $('#sheet .panel').scrollTop = 0; };
  tried('tags');
  if (act === 'dir') { d.pick = null; openSheet('dir'); dirWatch(); refreshSheet(); return; }
  if (act === 'dir-f') { d.f = btn.dataset.f; d.more = 60; return refreshSheet(); }
  if (act === 'dir-more') { d.more += 60; return refreshSheet(); }
  if (act === 'dir-open') {
    const id = btn.dataset.id, b = p.badges[id], v = outpostView(id), lat = v?.lat ?? b.lat;
    if (lat == null) return toast('This is an old entry with no spot saved. Visit it again and it will fill in.');
    return openPlace({ k: 'o', id, n: v?.name || b.name, lat, lng: v?.lng ?? b.lng, res: v?.res || b.res }, 'dir');
  }
  const start = (t) => { d.pick = t; d.near = taggedIds(p, t); d.q = ''; d.more = 60; top(); };
  if (act === 'dir-pick') return start(d.f);
  if (act === 'dir-tick') { setTag(p, btn.dataset.id, d.pick, btn.getAttribute('aria-checked') !== 'true'); if (!d.near.length) d.near = taggedIds(p, d.pick); savePlayer(true); return dirPaint(); }
  if (act === 'dir-done') { d.f = d.pick; d.pick = null; d.q = ''; return top(); }
  if (act === 'dir-map') { S.mapTag = d.f; closeSheet(); if (inTown()) overview.setView('tags'); else { overview.view = 'tags'; overview.onView('tags'); overview.open(townData()); } return dirWatch(); }
  if (act === 'tag-place') return tagPlace(btn.dataset.id);
  if (act === 'tag-new') { const t = await makeTag(); if (!t) return; d.f = t; if (S.sheet?.kind === 'dir') start(t); return; }
  if (act === 'tag-edit') {
    const t = p.tags.find((x) => x.id === d.f), x = t && (await editTag(p, t, esc)); if (!x) return;
    const q = me(), now_ = q.tags.find((y) => y.id === t.id); if (!now_) return;
    if (x === 'delete') {
      const n = taggedIds(q, t.id).length;
      if (!(await askChoice({ title: `Delete "${t.name}"?`, text: `${n ? `It comes off ${n} outpost${n === 1 ? '' : 's'}. ` : ''}The outposts stay in your directory.`, buttons: [{ label: 'Keep it', value: false, cls: 'go' }, { label: 'Delete the tag', value: true, cls: 'danger' }] }))) return;
      dropTag(me(), t.id); d.f = 'all';
    } else Object.assign(now_, x);
    savePlayer(true); return refreshSheet();
  }
}
$('#sheetBody').addEventListener('input', (e) => { if (e.target.id === 'dirQ') { S.dir.q = e.target.value; S.dir.more = 60; dirPaint(); } });
// Get a streak back after missing a day or more, for a few diamonds.
async function keepStreak() {
  const day = today(), x = streakLapse(me()?.streak, day); if (!x) return;
  const cost = { diamonds: x.cost }, can = afford(me().res, cost), days = `${x.missed} day${x.missed === 1 ? '' : 's'}`;
  const ok = await askChoice({ title: `Keep your ${x.count} day streak?`, text: `You missed ${days}. Keeping it costs ${costText(cost)}, and you have ${fmt(Math.floor(me().res.diamonds || 0))}.${can ? '' : ' That isn\'t enough just now.'}`, buttons: can ? [{ label: `Keep it for ${costText(cost)}`, value: true, cls: 'go' }, { label: 'Let it go', value: false }] : [{ label: 'OK', value: false }] });
  const p = me(); if (!ok || !p || today() !== day || !streakLapse(p.streak, day) || !afford(p.res, cost)) return;
  const done = p.streak.last === day; spend(p.res, cost); p.streak = streakKept(p.streak, day);
  if (done) payStreak(p, 'Your streak is back. Finish a challenge tomorrow to keep it going.');
  else quick(`${p.streak.count} day streak kept`, '🔥');
  log(`You kept your ${x.count} day streak for ${costText(cost)}.${done ? '' : ' Finish a challenge today to carry it on.'}`, true);
  savePlayer(true); renderHud(); if (S.sheet) refreshSheet();
}
function journalSheet() {
  const p = me();
  const named = placesByName(p);
  const items = (p.log || []).map((l) => `<li><span>${logText(l, named)}</span>${lossesHtml(l.fight)}<small>${ago(l.at)}</small></li>`).join('') || '<li><span>Nothing yet. Go and claim an outpost!</span></li>';
  const d = dailyFor(p), st = p.streak || { count: 0, last: null };
  const L = levelOf(p.xp), live = st.last === d.day || st.last === dayBefore(d.day) ? st.count : 0, lapse = streakLapse(st, d.day);
  const ch = d.picks.map((id) => {
    const c = CHALLENGES.find((x) => x.id === id), done = d.done.includes(id);
    const have = Math.min(c.goal, Math.floor(d.prog[c.stat] || 0));
    const shown = c.stat === 'walk' ? `${(have / 1000).toFixed(1)} of ${c.goal / 1000} km` : `${have} of ${c.goal}`;
    return `<li class="${done ? 'done' : ''}"><span class="tick">${done ? '✓' : ''}</span><span><b>${c.text}</b><small>${done ? 'Done!' : shown} · ${rewardText(rewardAt(c.reward, L))}</small>
      <span class="bar"><i style="width:${Math.round((have / c.goal) * 100)}%"></i></span></span></li>`;
  }).join('');
  const dots = STREAK_REWARDS.map((r, i) => {
    const pos = live ? (live - 1) % 7 : -1, todayDone = st.last === d.day;
    const cls = i < pos || (i === pos && todayDone) ? 'got' : i === (todayDone ? pos + 1 : pos + 1) % 7 ? 'next' : '';
    return `<li class="${cls}"><b>${i + 1}</b><small>${rewardText(rewardAt(r, L))}${i === 6 ? '<br>🎁' : ''}</small></li>`;
  }).join('');
  if (d.off) return `<div class="head" style="--c:${TEAMS[p.team].color}"><h2>Journal</h2><p>What's happened lately</p></div>
  <p class="next-up">🔒 ${nextLine(featureOf('daily'), p)}</p>
  <h3>Lately</h3><ul class="journal">${items}</ul>`;
  return `<div class="head" style="--c:${TEAMS[p.team].color}"><h2>Journal</h2><p>Today's challenges and what's happened lately</p></div>
  ${season.card(p)}${contest.card(p)}<h3>Today's challenges</h3><ul class="daily">${ch}</ul>
  <p class="note">${d.all ? 'All 3 done! Come back tomorrow for new ones.' : `Finish all 3 for a bonus: ${rewardText(rewardAt(ALL_THREE, L))}. Rewards grow with your level. New challenges at midnight.`}</p>
  <h3>Daily streak · ${live} day${live === 1 ? '' : 's'}</h3>
  <p class="note">Finish at least one challenge a day to keep it going. ${st.last === d.day ? "Today's day is done." : live ? 'Finish one today to keep your streak.' : 'Finish one today to start a streak.'}</p>
  ${lapse ? `<button class="go alt" data-act="streak-keep">🔥 Keep your ${lapse.count} day streak<small>${costText({ diamonds: lapse.cost })}, today only</small></button>` : ''}
  ${p.treats > 0 ? `<button class="go" data-act="prize">🎁 Pick your weekly prize${p.treats > 1 ? ` (${p.treats} waiting)` : ''}</button>` : ''}
  <ol class="streak">${dots}</ol>
  <p class="note">🎁 <b>Each full week:</b> pick ${WEEK_PRIZES.map((x) => x.name.toLowerCase()).join(', ').replace(/, ([^,]*)$/, ' or $1')}.<br>🥚 <b>${p.weekEgg ? `Every ${EGG_DAYS / 7} weeks in a row` : 'Your first full week'}:</b> a Royal Egg${p.weekEgg ? '' : ', with a rare bird inside'}. ${eggIn(live, p.weekEgg)} day${eggIn(live, p.weekEgg) === 1 ? '' : 's'} to go.</p>
  ${stepNow(p) ? '' : `<h3>Collections</h3>${artLink(p)}`}
  <h3>Lately</h3><ul class="journal">${items}</ul>`;
}
// A team's bird in a little frame, for where there's room to see it (teamLogo is for the tiny badges).
const birdPic = (k) => `<span class="bird-pic"><img src="assets/birds/${k}.webp" alt="" width="300" height="340"></span>`;
function teamsSheet() {
  const p = me();
  const rows = Object.entries(TEAMS).map(([k, t]) => {
    const players = S.store.shared ? [] : Object.values(S.players).filter((x) => x.team === k && !x.npc), extra = npcs.started() ? npcs.here().filter((n) => n.team === k) : [];
    const count = S.store.shared ? (S.teamCounts?.[k] || 0) : players.length;
    const held = Object.values(S.outposts).filter((o) => o.team === k && o.owner).length;
    const mine = k === p.team;
    return `<div class="team-row${mine ? ' mine' : ''}" style="--c:${t.color}">${birdPic(k)}<div><b>${t.name}${mine ? ' · your team' : ''}</b>
      <small>${count} player${count === 1 ? '' : 's'} · ${held} outpost${held === 1 ? '' : 's'}${S.store.shared ? ' near you' : ''}</small>
      <small>${players.slice(0, 6).map((x) => esc(x.name)).join(', ')}</small>${extra.length ? `<small>${extra.map((n) => esc(n.name) + npcTag(n.id)).join(', ')} playing near you</small>` : ''}</div></div>`;
  }).join('');
  const pig = allOutpostIds().size - Object.values(S.outposts).filter((o) => o.owner).length;
  return `<div class="head" style="--c:${TEAMS[p.team].color}"><h2>Teams</h2><p>${S.store.shared ? 'Everyone playing, everywhere' : 'Solo for now: only you are here'}</p></div>${groundBar(p)}${rows}
  <div class="team-row" style="--c:${PIGEON_COLOR}">${birdPic('pigeon')}<div><b>Pigeons</b><small>Holding ${pig} places near you</small></div></div>${newsHtml()}`;
}

// What the NPCs have been up to round here.
function newsHtml() {
  const list = npcs.started() ? npcs.news() : [];
  const rows = list.length ? `<ul class="olist">${list.slice(0, 8).map((x) => `<li><span class="ot"><b>${esc(x.text)}</b><small>${ago(x.at)}</small></span></li>`).join('')}</ul>` : '<p class="note">Nothing yet.</p>';
  return `<h3>Local news</h3>${rows}<p class="note">Players marked <span class="npc-tag">NPC</span> are run by the game. They fill in where there aren't enough real players nearby, and move on when real ones turn up.</p>`;
}

// The test switches (pretend walking, fast time, free resources) are only for solo play: in the shared world they'd be cheating.
function accountBox() {
  const a = S.store.account?.(); if (!a) return '';
  return a.kind === 'guest'
    ? `<div class="acct"><b>Playing as a guest</b><small>Your progress is tied to this phone. Sign in to keep it if you change or reset your phone.</small>
       <button class="go" data-act="acct-google">Sign in with Google</button><button class="ghost" data-act="acct-email">Sign in with email</button></div>`
    : `<div class="acct"><b>Signed in${a.email ? ' as ' + esc(a.email) : ''}</b><small>Your progress is kept with your ${a.kind === 'google' ? 'Google account' : 'email address'}, on any phone.</small>
       <button class="ghost" data-act="acct-out">Sign out</button></div>`;
}
function playerIdBox() {
  const id = S.store.uid; if (!id) return '';
  return `<div class="acct"><b>Your player ID</b><small>${testTools() ? 'This account has the test switches.' : 'Send this to whoever runs the game if they need to find your account.'}</small><code class="pid">${esc(id)}</code><button class="ghost" data-act="copy-id">Copy player ID</button></div>`;
}
function settingsSheet() {
  const s = S.settings;
  return `<div class="head"${me() ? ` style="--c:${TEAMS[me().team].color}"` : ''}><h2>Settings</h2><p>${S.store.shared ? 'Shared world: everyone playing sees the same map.' : 'Solo: progress is kept on this phone only.'}</p></div>
  ${howLink()}
  ${tester.active() ? `<button class="def-link" data-act="test-open"><span class="ui-ic">💬</span><span><b>Feedback</b><small>Report a problem, share an idea or sign up for updates</small></span><i>›</i></button>` : ''}
  ${homeScreenTip()}${S.store.shared ? accountBox() + link.box() + playerIdBox() : ''}
  ${testTools() ? `<label class="toggle"><input type="checkbox" id="setWalk" ${s.testWalk ? 'checked' : ''}><span><b>Test walk</b><small>Ignore GPS. Tap the map to walk there.</small></span></label>
  <label class="toggle"><input type="checkbox" id="setFast" ${s.fast ? 'checked' : ''}><span><b>Fast time</b><small>Everything runs 60 times faster, for testing.</small></span></label>
  <label class="toggle"><input type="checkbox" id="setRich" ${s.rich ? 'checked' : ''}><span><b>Rich mode</b><small>Mines pay 100 times as much, for testing.</small></span></label>
  <label class="toggle"><input type="checkbox" id="setUnlimited" ${s.unlimited ? 'checked' : ''}><span><b>Unlimited resources</b><small>Build and upgrade for free, for testing.</small></span></label>
  <label class="toggle"><input type="checkbox" id="setFreeCam" ${s.freeCam ? 'checked' : ''}><span><b>Free camera</b><small>Pan anywhere and zoom out to the whole world, for testing. With test walk on too, tap a far-off place to land there. Normally the camera stays on you.</small></span></label>
  <label class="toggle"><input type="checkbox" id="setSeeAll" ${s.seeAll ? 'checked' : ''}><span><b>See everything</b><small>No fog, for testing. Every team's birds, ambushes, rookeries and lookout posts show, and the town map loads wherever you drag it. Turn it off and your fog comes back as it was.</small></span></label>
  ${kingTools()}` : ''}
  <label class="toggle"><input type="checkbox" id="setSound" ${s.sound !== false ? 'checked' : ''}><span><b>Sounds</b><small>Short sounds for rewards, new birds and attacks.</small></span></label>
  <label class="toggle"><input type="checkbox" id="setShadows" ${s.shadows !== false ? 'checked' : ''}><span><b>Shadows</b><small>Soft shadows under buildings and trees. Turn off if the game runs slowly.</small></span></label>
  <label class="toggle"><input type="checkbox" id="setSkyShow" ${s.skyShow !== false ? 'checked' : ''}><span><b>Battles in the sky</b><small>Watch sky battles above you. Turn off if the game runs slowly: they still happen, just without the show.</small></span></label>
  <label class="toggle"><input type="checkbox" id="setSkyAlert" ${s.skyAlert ? 'checked' : ''}><span><b>Tell me about flocks</b><small>A pop-up when pigeons fly over a Pigeon King event you've joined.</small></span></label>
  <label class="toggle pick"><span><b>Time of day</b><small>Follows the real sun where you are. Pick another to preview it.</small></span>
    <select id="setSkyTime">${Object.entries(TIME_PREVIEWS).map(([k, v]) => `<option value="${k}" ${(s.skyTime || 'real') === k ? 'selected' : ''}>${v}</option>`).join('')}</select></label>
  <label class="toggle pick"><span><b>Weather</b><small>Shows the real weather where you are. Pick another to preview it.</small></span>
    <select id="setSkyWeather">${Object.entries(WEATHER_PREVIEWS).map(([k, v]) => `<option value="${k}" ${(s.skyWeather || 'real') === k ? 'selected' : ''}>${v}</option>`).join('')}</select></label>
  ${S.store.shared ? `<button class="ghost" data-act="report">Report a player</button>` : ''}<button class="ghost" data-act="privacy">Privacy</button>
  <button class="ghost danger" data-act="reset">Start over</button>${S.store.shared ? '<button class="ghost danger" data-act="acct-delete">Delete my account</button>' : ''}`;
}

// sheet buttons
$('#sheetBody').addEventListener('change', (e) => {
  if (e.target.id === 'dirSort') { S.dir.sort = e.target.value; return refreshSheet(); }
  if (e.target.id === 'guardPick') { S.sheet.guard = e.target.value; return refreshSheet(); }
  if (e.target.id === 'royalPick') { S.sheet.royal = e.target.value; return refreshSheet(); }
  if (e.target.dataset.royal) return royalPerch(e.target.dataset.royal, e.target.value);
  if (e.target.id === 'mobFrom') { S.sheet.src = e.target.value; S.sheet.count = null; return refreshSheet(); }
  if (e.target.id === 'flyFrom') { S.sheet.from = e.target.value; S.sheet.count = null; return refreshSheet(); }
  if (e.target.id === 'moveTo') { S.sheet.to = e.target.value; S.sheet.count = null; return refreshSheet(); }
  if (e.target.id === 'lendTick') { S.sheet.lend = e.target.checked; return; }
  if (e.target.classList.contains('post-name')) {
    const id = S.sheet?.id, name = e.target.value.replace(/\s+/g, ' ').trim().slice(0, 24);
    S.store.txStruct(id, (cur) => (cur && cur.owner === me().id ? { ...cur, name: name || null } : undefined)).then((r) => { if (r.committed) { toast(name ? `Lookout post renamed to ${name}.` : 'Name reset.'); refreshSheet(); renderMarkers(); } });
    return;
  }
  if (e.target.classList.contains('nest-name')) {
    const p = me(), n = p.nests.find((x) => x.id === e.target.dataset.nest); if (!n) return;
    const name = e.target.value.replace(/\s+/g, ' ').trim().slice(0, 24);
    n.name = name || undefined; savePlayer(true); renderMarkers();
    toast(name ? `Nest renamed to ${name}.` : 'Nest name reset.');
    return;
  }
  if (e.target.id === 'setCounts') { tester.setCounts(e.target.checked); saveSettings(); return; }
  if (e.target.id === 'setWalk') { S.settings.testWalk = e.target.checked; saveSettings(); startGps(); renderHud(); }
  if (e.target.id === 'setFreeCam') { S.settings.freeCam = e.target.checked; saveSettings(); map.setLocked(!dbg('freeCam'), true); if (!dbg('freeCam') && S.pos) { followMe = true; const a = shownPos(S.pos); map.panTo([a.lat, a.lng]); } }
  if (e.target.id === 'setSeeAll') { S.settings.seeAll = e.target.checked; saveSettings(); peekMove(); renderMarkers(); renderTerritory(); renderFlights(); renderHud(); if (inTown()) overview.refresh(townData()); }
  if (e.target.id === 'setSound') { S.settings.sound = e.target.checked; saveSettings(); sound('reward'); }
  if (e.target.id === 'setSkyAlert') { S.settings.skyAlert = e.target.checked; saveSettings(); }
  if (e.target.id === 'setSkyShow') { S.settings.skyShow = e.target.checked; saveSettings(); }
  if (e.target.id === 'setShadows') { S.settings.shadows = e.target.checked; saveSettings(); map.world.setShadows(S.settings.shadows); nestScene?.setShadows(S.settings.shadows); }
  if (e.target.id === 'setFast') { S.settings.fast = e.target.checked; saveSettings(); renderHud(); }
  if (e.target.id === 'setSkyTime' || e.target.id === 'setSkyWeather') {
    S.settings[e.target.id === 'setSkyTime' ? 'skyTime' : 'skyWeather'] = e.target.value; saveSettings();
    sky.setPreview(S.settings.skyTime || 'real', S.settings.skyWeather || 'real'); return;
  }
  if (e.target.id === 'setUnlimited') { S.settings.unlimited = e.target.checked; saveSettings(); renderHud(); refreshSheet(); }
  if (e.target.id === 'setRich') { S.settings.rich = e.target.checked; saveSettings(); renderHud(); }
});
async function onAct(e) {
  const btn = e.target.closest('button[data-act]'); if (!btn || btn.disabled) return;
  const act = btn.dataset.act, p = me(), s = S.sheet || S.nv || {};
  if (act.startsWith('show-')) { const f = ALL.find((x) => x.id === act.slice(5)); return f && showMe(f); }
  if (act === 'howto') { closeProfile(); return openSheet('howto'); }
  if (act === 'dir' || act.startsWith('dir-') || act.startsWith('tag-')) return dirAct(act, btn);
  if (act.startsWith('nvgo-')) {
    const k = act.slice(5), i = p.nests.findIndex((x) => x.id === S.nv.nest);
    if (k === 'list') { S.nv.list = !S.nv.list; return renderNestView(); }
    const to = k === 'prev' ? p.nests[(i - 1 + p.nests.length) % p.nests.length] : k === 'next' ? p.nests[(i + 1) % p.nests.length] : p.nests.find((x) => x.id === k);
    if (to) { if (S.nv.deco) S.nv.deco = decorOpen(p, to.camp) ? {} : null; S.nv.sel = nvSel(p, to, S.nv); S.nv.nest = to.id; S.nv.list = false; if (S.nv.deco && !to.camp) settleDecor(p, to); }
    return renderNestView();
  }
  if (act.startsWith('nv-')) {
    const k = act.slice(3);
    if (k === 'close') { closeNestView(); setTab('map'); return; }
    if (k === 'look') { const id = S.nv.nest; startLookout(id); setTab('map'); return; }
    if (k === 'none') { S.nv.sel = null; S.nv.deco = null; return renderNestView(); }
    S.nv.sel = k; S.nv.list = false; if (k) nvTapped(); return renderNestView();
  }
  if (act.startsWith('deco-')) return decoAct(p, act);
  if (act.startsWith('wr-go-')) return itemGo(p, act.slice(6));
  if (act === 'readmore') { S.nv.more = S.nv.sel; return renderNestView(); }
  if (act === 'manage') return p.nests.find((x) => x.id === S.nv?.nest)?.camp ? openSheet('camp') : openSheet('nest', { nest: S.nv?.nest });
  if (act.startsWith('exp')) return expAct(act, btn);
  if (act === 'less') { s.count = Math.max(1, s.count - 1); return refreshSheet(); }
  if (act === 'more') { s.count = Math.min(s.max ?? 1, s.count + 1); return refreshSheet(); }
  if (act === 'attack-afar') {
    const o = outpostView(s.id), why = o ? afarWhy(p, o) : 'That outpost is gone'; if (why) { toast(`${why}.`); return refreshSheet(); }
    const nest = flyFrom(p, o).from, fl = sendFlight('attack', { type: 'outpost', id: o.id, name: o.name, res: o.res }, { lat: o.lat, lng: o.lng }, s.count, nest, { afar: afarPower(p, o, nest), royal: s.royal });
    if (fl) { logAt(o, `${fl.count} birds on their way to attack ${o.name} from afar.`, true); quick(`Birds on their way to ${o.name}`, '🐦'); s.count = null; }
    return refreshSheet();
  }
  if (act === 'attack' || act === 'station') {
    const o = outpostView(s.id);
    const fl = sendFlight(act, { type: 'outpost', id: o.id, name: o.name, res: o.res }, { lat: o.lat, lng: o.lng }, s.count, p.nests.find((n) => n.id === s.from), act === 'attack' ? { royal: s.royal } : {});
    if (!fl) return refreshSheet(); // refused: it has already said why
    if (act === 'station') bump('topup');
    logAt(o, `${nBirds(fl.count)} on their way to ${o.name}.`, true); quick(`Birds on their way to ${o.name}`, '🐦'); s.count = null; refreshSheet(); $('#sheet .panel').scrollTop = 0; return; // stay on the card, which now shows them flying
  }

  if (act === 'post-look' || act.startsWith('postlook-')) {
    const st = S.structs[act === 'post-look' ? s.id : act.slice(9)]; if (st?.owner !== p.id) return;
    if (!postPaid(st, now())) { toast(`Its upkeep is unpaid. Open the post and pay ${costText(POST.upkeep)} to use it again.`); return openSheet('struct', { id: st.id }); }
    lookFrom(st, POST.view(st.level), postName(st), 'your post'); setTab('map'); return;
  }
  if (act.startsWith('fire-tgt-')) { s.fireTgt = act.slice(9); return refreshSheet(); }
  if (act.startsWith('fire-time-')) { s.fireMins = Number(act.slice(10)); return refreshSheet(); }
  if (act === 'fire-light') {
    const st = S.structs[s.id], tgt = fireTargets(p, st || {}).find((x) => x.key === s.fireTgt); if (!st || !tgt || st.owner !== p.id) return;
    const at = now() + ((s.fireMins || FIRE.times[1]) * 60e3) / speed();
    const peace = truceAt(tgt, at); if (peace) { toast(`${truceSay(peace)}.`); return refreshSheet(); }
    const plan = { at, ttype: tgt.type, tid: tgt.id, tname: tgt.name, toPos: { lat: tgt.lat, lng: tgt.lng }, res: tgt.res || null };
    const r = await S.store.txStruct(st.id, (cur) => (cur && !cur.plan ? { ...cur, plan } : undefined));
    if (!r.committed) return refreshSheet();
    S.store.postAlert(p.team, { kind: 'fire', fid: st.id, tid: 'f' + st.id, name: tgt.name, lat: tgt.lat, lng: tgt.lng, flat: st.lat, flng: st.lng, at, who: p.name, by: p.id, count: 0, owner: 'none' });
    logAt(tgt, `🔥 You lit a signal fire. Your team strikes ${tgt.name} together at ${clock(at)}.`); gainXp(10);
    return refreshSheet();
  }
  if (act.startsWith('fire-nest-')) { s.fnest = act.slice(10); s.fcount = 0; return refreshSheet(); }
  if (act === 'amb-pick') { const id = S.nv?.nest; startAmbushPick(id); setTab('map'); return; }
  if (act === 'aless' || act === 'amore') { s.acount = Math.max(1, (s.acount || 1) + (act === 'amore' ? 1 : -1)); return refreshSheet(); }
  if (act.startsWith('ahrs-')) { s.ahrs = +act.slice(5); return refreshSheet(); }
  if (act === 'amb-send') { const fl = sendAmbush(); if (fl && S.look?.pick) { closeSheet(); endLookout(); return; } return refreshSheet(); }
  if (act.startsWith('amb-home-')) { const st = S.structs[act.slice(9)]; if (st && st.owner === p.id) { S.ambDone ||= {}; S.ambDone[st.id] = true; endAmbush(p, st, true); } if (S.nv) return renderNestView(); return closeSheet(); }
  if (act.startsWith('amb-look-')) { const st = S.structs[act.slice(9)]; if (st) { overview.close(); closeNestView(); setTab('map'); map.setView([st.lat, st.lng], 16); openSheet('struct', { id: st.id }); } return; }
  if (act === 'hless' || act === 'hmore') { s.haul = Math.max(1, (s.haul || 1) + (act === 'hmore' ? 1 : -1)); return refreshSheet(); }
  if (act === 'hrec') { s.haul = null; return refreshSheet(); }
  if (act === 'haul-go') { const o = outpostView(s.id); if (o) sendHaul(o); return; }
  if (act === 'fless' || act === 'fmore') { s.fcount = Math.max(1, Math.min(s.fmax || 1, (s.fcount || 1) + (act === 'fmore' ? 1 : -1))); return refreshSheet(); }
  if (act === 'fire-join') {
    const st = S.structs[s.id], plan = st?.plan; if (!plan || plan.at <= now()) return;
    const n = p.nests.find((x) => x.id === s.fnest); if (!n) return;
    const target = plan.ttype === 'outpost' ? { type: 'outpost', id: plan.tid, name: plan.tname, res: plan.res } : { type: 'struct', id: plan.tid, name: plan.tname };
    const fl = sendFlight('attack', target, plan.toPos, Math.min(s.fcount || 1, n.birds), n, { arriveAt: plan.at, fire: st.id });
    if (!fl) return refreshSheet();
    await S.store.txStruct(st.id, (cur) => (cur ? { ...cur, joined: { ...(cur.joined || {}), [p.id]: ((cur.joined || {})[p.id] || 0) + fl.count } } : undefined));
    logAt({ ...target, ...plan.toPos }, `${fl.count} birds will set off at ${clock(fl.depart)} and land on ${plan.tname} with the rest of your team at ${clock(plan.at)}.`);
    return refreshSheet();
  }
  if (act === 'rook-up') {
    const st = S.structs[s.id]; if (!st || !S.pos || distance(S.pos, st) > BUILD_NEAR) return;
    const L = st.level || 1, c = ROOK.upgradeCost(L); if (L >= ROOK.maxLevel || !afford(p.res, c)) return;
    const r = await S.store.txStruct(s.id, (cur) => (cur && cur.team === p.team && (cur.level || 1) === L ? { ...cur, level: L + 1 } : undefined));
    if (r.committed) { spend(p.res, c); gainXp(25); bump('build'); savePlayer(true); renderHud(); log(`Rookery upgraded to level ${L + 1}: it holds ${ROOK.cap(L + 1)} birds.`); }
    return refreshSheet();
  }
  if (act === 'rook-attack') {
    const rid = btn.dataset.rid, st = S.structs[rid], n = S.sheet.rcount || 0;
    const tRec = S.sheet.kind === 'struct' ? S.structs[S.sheet.id] : outpostView(S.sheet.id);
    if (!st || !tRec || n < 1) return;
    const target = S.sheet.kind === 'struct' ? { type: 'struct', id: tRec.id, name: structName(tRec) } : { type: 'outpost', id: tRec.id, name: tRec.name, res: tRec.res };
    const at = now() + (ROOK.musterMins * 60e3) / speed(), mid = uid(), peace = tRec.team && tRec.team !== p.team && truceAt(tRec, at + (travelMinutes(distance(st, tRec)) * 60e3) / speed());
    if (peace) { toast(`${truceSay(peace)}.`); return refreshSheet(); }
    let ok = false, by = null;
    await S.store.txStruct(rid, (cur) => {
      ok = false; const have = cur?.birds?.[p.id] || 0, pool = lentPool(cur, p.id), own = Math.min(n, have), extra = n - own;
      if (own < 1 || Object.values(pool).reduce((a, k) => a + k, 0) < extra) return undefined;
      by = Object.fromEntries(Object.entries({ [p.id]: own, ...(extra ? shareOut(pool, extra) : {}) }).filter(([, k]) => k > 0));
      ok = true; const birds = { ...cur.birds }, lend = { ...(cur.lend || {}) };
      for (const [id, k] of Object.entries(by)) { birds[id] -= k; if (birds[id] <= 0) delete birds[id]; if (id !== p.id) lend[id] -= k; }
      const str = Object.entries(by).reduce((a, [id, k]) => a + k * birdStrength(id === p.id ? p : S.players[id]), 0) / n;
      return tidyLend({ ...cur, birds, lend, muster: { ...(cur.muster || {}), [mid]: { pid: p.id, name: p.name, n, ...(extra ? { by } : {}), at, target, tname: target.name, toPos: { lat: tRec.lat, lng: tRec.lng }, str } } });
    });
    if (!ok) { toast('The birds there have changed. Try again.'); return refreshSheet(); }
    for (const [id, k] of Object.entries(by)) if (id !== p.id) notify(id, { pop: 'good', icon: '🪶', title: `${p.name} is leading your birds`, sid: rid, lat: st.lat, lng: st.lng, text: `${p.name} is gathering ${k} of your birds to attack ${target.name}. They set off in ${ROOK.musterMins} minutes. Until then you can take them back at the rookery.` });
    // The defenders hear that an attack is coming, but only roughly where from.
    if (tRec.owner && tRec.team !== p.team) {
      const h = rookHint(st), fly = travelMinutes(distance(st, tRec)) * 60e3 / speed();
      S.store.postAlert(tRec.team, { kind: 'muster', tid: 'm' + mid, name: spotName(h), lat: h.lat, lng: h.lng, at: at + fly, who: TEAMS[p.team].name, count: 0, owner: 'none' });
    }
    logAt({ ...target, lat: tRec.lat, lng: tRec.lng }, `${n} birds are gathering at your rookery to attack ${target.name}. They set off in ${ROOK.musterMins} minutes.`);
    savePlayer(true); renderHud(); return refreshSheet();
  }
  if (act === 'kall') { s.rcount = s.rmax || 1; return refreshSheet(); }
  if (act === 'lend-set') { // change your mind about birds already waiting there
    const on = !lentAt(S.structs[s.id], p.id);
    await S.store.txStruct(s.id, (cur) => (cur?.birds?.[p.id] > 0 ? tidyLend({ ...cur, lend: { ...(cur.lend || {}), [p.id]: on ? cur.birds[p.id] : 0 } }) : undefined));
    return refreshSheet();
  }
  if (act === 'lend-out') { // take yours out of an attack a teammate is gathering. They wait at the rookery, not lent any more
    let k = 0, lead = null; const mid = btn.dataset.mid;
    await S.store.txStruct(s.id, (cur) => {
      k = 0; const m = cur?.muster?.[mid]; if (!m?.by?.[p.id] || m.pid === p.id) return undefined;
      k = m.by[p.id]; lead = m; const by = { ...m.by }; delete by[p.id];
      return { ...tidyLend(cur), birds: { ...(cur.birds || {}), [p.id]: (cur.birds?.[p.id] || 0) + k }, muster: { ...cur.muster, [mid]: { ...m, n: m.n - k, by } } };
    });
    if (k) { notify(lead.pid, { text: `${p.name} took ${k} bird${k === 1 ? '' : 's'} back from your attack on ${lead.tname || 'a target'}.` }); toast(`Your ${k} bird${k === 1 ? ' is' : 's are'} staying at the rookery.`); }
    else toast('Too late: they have already set off.');
    return refreshSheet();
  }
  if (act === 'kless' || act === 'kmore') { S.sheet.rcount = Math.max(1, Math.min(S.sheet.rmax || 1, (S.sheet.rcount || 1) + (act === 'kmore' ? 1 : -1))); return refreshSheet(); }
  if (act === 'post-pay') {
    if (!afford(p.res, POST.upkeep)) return;
    const r = await S.store.txStruct(s.id, (cur) => (cur && cur.owner === p.id ? { ...cur, paidUntil: Math.max(now(), postPaidUntil(cur)) + POST.upkeepDays * 86400e3 } : undefined));
    if (r.committed) { spend(p.res, POST.upkeep); savePlayer(true); renderHud(); log(`Paid a week's upkeep on ${postName(S.structs[s.id] || r.value)}.`); }
    return refreshSheet();
  }
  if (act === 'post-up') {
    const st = S.structs[s.id]; if (!st || st.owner !== p.id || !S.pos || distance(S.pos, st) > BUILD_NEAR) return;
    const L = st.level || 1, c = POST.upgradeCost(L); if (L >= POST.maxLevel || !afford(p.res, c)) return;
    const r = await S.store.txStruct(st.id, (cur) => (cur && (cur.level || 1) === L ? { ...cur, level: L + 1 } : undefined));
    if (r.committed) { spend(p.res, c); gainXp(20); bump('build'); log(`Lookout post upgraded to level ${L + 1}: it sees ${metres(POST.view(L + 1))} around.`); savePlayer(true); renderHud(); renderMarkers(); }
    return refreshSheet();
  }
  if (act.startsWith('build-') && STRUCTS[act.slice(6)]) return buildHere(act.slice(6));
  if (act.startsWith('tile-')) { // a build's details open under its row of tiles, and close if you tap it again
    const k = act.slice(5); s.bk = s.bk === k ? null : k; refreshSheet();
    if (s.bk) document.querySelector('#sheetBody .tile-more')?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    return;
  }
  if (act === 'plant' && lockedAt('tree')) return toast(`Great trees: ${lockWhy('tree')}.`);
  if (act === 'plant') {
    const d = STRUCTS.tree, sp = { lat: s.lat, lng: s.lng };
    if (!S.pos || distance(S.pos, sp) > BUILD_NEAR || !afford(p.res, d.cost)) return;
    if (!treeSpotOK(map.parks(), sp, structList().filter((x) => x.kind === 'tree'), map.waterShapes())) return toast('Another tree has been planted too close. Look for another spot.');
    const id = uid();
    if (treesHelping(p).length >= TREE.helpMax) return toast(`You're already helping ${TREE.helpMax} great trees.`);
    const r = await S.store.txStruct(id, (cur) => (cur ? undefined : { id, kind: 'tree', owner: p.id, ownerName: p.name, team: p.team, lat: sp.lat, lng: sp.lng, built: now(), stage: 1, visits: 0, tended: {}, birds: {} }));
    if (!r.committed) return;
    helpTree(p, id); spend(p.res, d.cost); gainXp(40); bump('build'); savePlayer(true); renderHud();
    S.seeds = []; updateSeeds(S.pos, true); renderMarkers();
    log(`You planted a great tree! Tend it each day, and get teammates to help it grow.`);
    return openSheet('struct', { id });
  }
  if (act === 'badge-info') { S.badgeInfo = !S.badgeInfo; return refreshSheet(); }
  if (act === 'ph-info') { btn.closest('.photo')?.classList.toggle('show-credit'); return; } // photo credit, folded behind a small i
  if (act === 'hunt-start') { S.hunt = {}; huntTick(); overview.close(); closeSheet(); toast('🌳 The hunt is on! Follow the green leaf on your compass.'); return; }
  if (act === 'plan-old') { const o = explored?.get(S.sheet?.id); if (!o) return; S.settings.planKind = 'way'; if (S.settings.plan?.grow) S.settings.plan = null; saveSettings(); closeSheet(); overview.setView('plan'); return planTo(o); }
  if (act.startsWith('plan-for-')) { S.settings.planKind = PLANS[act.slice(9)]; saveSettings(); closeSheet(); if (inTown()) overview.setView('plan'); else { overview.view = 'plan'; overview.onView('plan'); overview.open(townData()); } return; }
  if (act === 'hunt-stop') { S.hunt = null; huntTick(); return refreshSheet(); }
  if (act === 'seeds-toggle') { S.showSeeds = !S.showSeeds; if (S.pos) updateSeeds(S.pos, true); return refreshSheet(); }
  if (act.startsWith('seedgo-')) { const [la, ln] = act.slice(7).split('_').map(Number); return openSheet('seed', { lat: la, lng: ln }); }
  if (act === 'needs-all') { s.allNeeds = true; return refreshSheet(); }
  if (act.startsWith('royal-')) return royalAct(act.slice(6), btn);
  if (act.startsWith('kshop-')) return kshopAct(act.slice(6), btn);
  if (act.startsWith('arts-')) return artsAct(act.slice(5), btn);
  if (act === 'sea-open') return openSheet('season', {});
  if (act === 'sea-collect') return season.collect();
  if (act === 'con-open') return openSheet('contest', {});
  if (act === 'con-collect') return contest.collect();
  if (act === 'con-area') { S.sheet.area = btn.dataset.id; return refreshSheet(); }
  if (act.startsWith('roost-')) return roostAct(act.slice(6), btn);
  if (act.startsWith('sky-')) return skyAct(act.slice(4));
  if (act.startsWith('need-')) { // its own page, to choose how many birds and from which nest
    const id = act.slice(5), r = S.needs[id] || S.structs[id], from = S.sheet; if (!r) return refreshSheet();
    if (!S.structs[id]) { btn.disabled = true; if (!(await loadSpot(r))) { btn.disabled = false; return toast("Couldn't load that place. Check your connection and try again."); } }
    if (S.sheet !== from) return; // you've moved on
    if (S.structs[id]?.team !== p.team) { delete S.needs[id]; toast("That isn't there any more."); return refreshSheet(); }
    openSheet('struct', { id, back: 'defence' }); $('#sheet .panel').scrollTop = 0; return;
  }
  if (act === 'rook-ask') {
    const st = S.structs[s.id]; if (!st || st.owner !== p.id) return;
    const on = askOn(st, now()), nm = spotName(st);
    const r = await S.store.txStruct(s.id, (cur) => (cur && cur.owner === p.id ? { ...cur, ask: on ? null : { at: now(), by: p.name, ...(nm !== 'Park' ? { nm } : {}) } } : undefined));
    if (r.committed && !on) toast('Your team can see it now, under Team needs on their Defence page.');
    return refreshSheet();
  }
  if (act.startsWith('stgo-')) {
    if (S.sheet?.kind !== 'nest') closeNestView(); // it's out on the map
    const st = structOf(act.slice(5));
    if (st) { if (!map.locked) { followMe = false; map.setView([st.lat, st.lng]); } openSheet('struct', { id: st.id }); }
    return;
  }
  if (act === 'st-station' || act === 'st-attack') {
    const st = S.structs[s.id]; if (!st) return;
    const name = structName(st), n = s.count; // the sheet can redraw while the birds leave
    closeSheet();
    const fl = sendFlight(act === 'st-attack' ? 'attack' : 'station', { type: 'struct', id: st.id, name }, { lat: st.lat, lng: st.lng }, n, p.nests.find((x) => x.id === s.from), { ...(st.kind === 'rookery' && s.lend ? { lend: 1 } : {}), ...(act === 'st-attack' ? { royal: s.royal } : {}) });
    if (!fl) return; // refused: it has already said why
    logAt({ ...st, name }, `${n} birds on their way to ${name}.`, true); quick(`Birds on their way to ${name}`, '🐦'); return;
  }
  if (act === 'st-recall') {
    await callStructHome(s.id);
    return refreshSheet();
  }
  if (act === 'st-repair') {
    const st = S.structs[s.id]; if (!st || !afford(p.res, WAY.repairCost) || !S.pos || distance(S.pos, st) > BUILD_NEAR) return;
    let ok = false;
    await S.store.txStruct(s.id, (cur) => { ok = false; if (!cur || cur.team !== p.team || !wayOut(cur, now())) return undefined; ok = true; return { ...cur, disabledUntil: 0, used: now() }; });
    if (ok) { spend(p.res, WAY.repairCost); gainXp(15); savePlayer(true); renderHud(); renderMarkers(); log('Waystation repaired. Your team\'s birds can use it again.'); toast('Waystation repaired'); }
    return refreshSheet();
  }
  if (act === 'st-upgrade') {
    const st = S.structs[s.id]; if (!st) return;
    const L = st.level || 1, c = TOWER.upgradeCost(L);
    if (!afford(p.res, c) || !S.pos || distance(S.pos, st) > BUILD_NEAR) return;
    let ok = false;
    await S.store.txStruct(s.id, (cur) => {
      ok = false;
      if (!cur || cur.team !== p.team || (cur.level || 1) >= TOWER.maxLevel || now() < (cur.upgradedAt || cur.built) + (TOWER.cooldownH * HOUR) / speed()) return undefined;
      ok = true; return { ...cur, level: (cur.level || 1) + 1, upgradedAt: now() };
    });
    if (ok) { spend(p.res, c); gainXp(30); bump('build'); savePlayer(true); renderHud(); log(`Watchtower upgraded to level ${L + 1}. It can hold ${TOWER.perLevel * (L + 1)} birds.`); }
    return refreshSheet();
  }
  if (act === 'st-tend') return tendTree(s.id);
  if (act === 'st-unhelp') { p.trees = (p.trees || []).filter((id) => id !== s.id); savePlayer(true); return refreshSheet(); }
  if (act === 'way-up') {
    const st = S.structs[s.id]; if (!st || !S.pos || distance(S.pos, st) > BUILD_NEAR) return;
    const L = st.level || 1, c = WAY_LEVELS[L + 1]?.cost; if (!c || !afford(p.res, c)) return;
    const r = await S.store.txStruct(s.id, (cur) => (cur && cur.team === p.team && (cur.level || 1) === L ? { ...cur, level: L + 1, ...(L + 1 === 3 ? { paidUntil: now() + DAY / speed(), payer: p.id } : {}) } : undefined));
    if (r.committed) { spend(p.res, c); gainXp(25); bump('build'); savePlayer(true); renderHud(); log(L + 1 === 3 ? 'Waystation upgraded to level 3: hidden from other teams. The first day\'s upkeep is included.' : `Waystation upgraded to level 2: other teams must be within ${WAY_LEVELS[2].see} m to see it.`); }
    return refreshSheet();
  }
  if (act === 'way-pay') {
    const st = S.structs[s.id], c = WAY_LEVELS[3].upkeep; if (!st || !afford(p.res, c)) return;
    const r = await S.store.txStruct(s.id, (cur) => (cur && cur.team === p.team && (cur.level || 1) >= 3 ? { ...cur, paidUntil: Math.max(now(), cur.paidUntil || 0) + DAY / speed() } : undefined));
    if (r.committed) { spend(p.res, c); savePlayer(true); renderHud(); log('You paid a day\'s upkeep on a hidden waystation.'); }
    return refreshSheet();
  }
  if (act === 'way-notice') {
    if (btn.dataset.sure !== '1') { btn.dataset.sure = '1'; btn.textContent = `Tap again: it goes in ${WAY.noticeHours} hours unless kept`; return; }
    const st = S.structs[s.id]; if (!st || st.owner !== p.id) return;
    const r = await S.store.txStruct(s.id, (cur) => (cur && cur.owner === p.id && !cur.removeAt ? { ...cur, removeAt: now() + (WAY.noticeHours * HOUR) / speed(), removedBy: p.id, removedByName: p.name } : undefined));
    if (r.committed) {
      for (const pid of Object.keys(st.users || {})) notify(pid, { text: `${p.name} is taking down a waystation your birds rest at. It goes in ${WAY.noticeHours} hours unless you keep it: tap it on the map (walk near if you can't see it) and choose Keep it.`, lat: st.lat, lng: st.lng });
      log(`Your waystation goes in ${WAY.noticeHours} hours unless a teammate keeps it.`); refundTo(p, halfCost(STRUCTS.waystation.cost)); savePlayer(true); renderHud();
    }
    return refreshSheet();
  }
  if (act === 'way-keep') {
    const st = S.structs[s.id]; if (!st) return;
    const mine = st.removedBy === p.id;
    if (mine) { if (!afford(p.res, halfCost(STRUCTS.waystation.cost))) return; spend(p.res, halfCost(STRUCTS.waystation.cost)); savePlayer(true); renderHud(); }
    await S.store.txStruct(s.id, (cur) => (cur && cur.team === p.team && cur.removeAt ? { ...cur, removeAt: null, removedBy: null, removedByName: null, ...(mine ? {} : { owner: p.id, ownerName: p.name }) } : undefined));
    if (!mine) notify(st.removedBy, { text: `${p.name} kept the waystation you were taking down, and now looks after it.` });
    log(mine ? 'You stopped taking down your waystation.' : 'You kept the waystation. It\'s yours now.'); renderMarkers(); return refreshSheet();
  }
  if (act === 'st-remove') {
    if (btn.dataset.sure !== '1') { btn.dataset.sure = '1'; btn.textContent = 'Tap again to take it down'; return; }
    const st = structOf(s.id); if (!st) return;
    if (st.kind === 'secret') { p.secrets = p.secrets.filter((x) => x.id !== st.id); log('You took down your secret waystation.'); savePlayer(true); renderMarkers(); return closeSheet(); }
    if (st.kind === 'waystation') {
      if (st.team !== p.team || !wayIdle(st, now(), speed()) || (st.owner !== p.id && (!S.pos || distance(S.pos, st) > BUILD_NEAR))) return;
      const r = await S.store.txStruct(s.id, (cur) => (cur && cur.team === p.team && wayIdle(cur, now(), speed()) ? null : undefined));
      if (r.committed) { refundTo(p, halfCost(STRUCTS.waystation.cost)); if (st.owner !== p.id) notify(st.owner, { text: `${p.name} took down your waystation, as no birds had rested there for ${WAY.clearDays} days.` }); log('You took down an unused waystation.'); savePlayer(true); renderHud(); }
      renderMarkers(); return closeSheet();
    }
    const n = st.birds?.[p.id] || 0;
    await S.store.txStruct(s.id, (cur) => (cur && cur.owner === p.id ? null : undefined));
    if (n) returnHome(n, { id: st.id, lat: st.lat, lng: st.lng });
    log(`You took down your ${STRUCTS[st.kind].name.toLowerCase()}.`); savePlayer(true); renderMarkers(); return closeSheet();
  }
  if (act.startsWith('oup-')) {
    const k = act.slice(4), u = OUTPOST_UPGRADES[k];
    if (!u || !afford(p.res, u.cost)) return;
    let ok = false;
    await S.store.txOutpost(s.id, (cur) => { ok = false; if (!cur || cur.owner !== p.id || cur.upgrades?.[k]) return undefined; ok = true; return { ...cur, upgrades: { ...(cur.upgrades || {}), [k]: 1 } }; });
    if (ok) { spend(p.res, u.cost); gainXp(20); bump('build'); savePlayer(true); renderHud(); logAt(outpostView(s.id), `You built a ${u.name.toLowerCase()} at ${outpostView(s.id).name}.`); }
    return refreshSheet();
  }
  if (act === 'kind-mine' || act === 'kind-defence') {
    await S.store.txOutpost(s.id, (cur) => (cur && cur.owner === p.id && !cur.kind ? { ...cur, kind: act === 'kind-mine' ? 'mine' : 'defence' } : undefined));
    return refreshSheet();
  }
  if (act === 'wless' || act === 'wmore') { s.want = Math.max(0, (s.want ?? 0) + (act === 'wmore' ? 1 : -1)); return refreshSheet(); }
  if (act === 'want-go') {
    const o = outpostView(s.id), mine = o?.birds?.[p.id] || 0, diff = (s.want ?? mine) - mine; if (!o || !diff) return;
    if (diff > 0) {
      const from = p.nests.find((n) => n.id === s.from) || launchNest(p, o);
      sendFlight('station', { type: 'outpost', id: o.id, name: o.name, res: o.res }, { lat: o.lat, lng: o.lng }, Math.min(diff, from.birds), from);
      bump('topup'); logAt(o, `${Math.min(diff, from.birds)} more birds on their way to ${o.name}.`, true); quick(`Birds on their way to ${o.name}`, '🐦');
      s.want = null; return refreshSheet();
    }
    s.recall = -diff; s.want = null;
    const rb = document.createElement('button'); rb.dataset.act = 'recall';
    return onAct({ target: rb });
  }
  if (act === 'rless') { s.recall = Math.max(1, s.recall - 1); return refreshSheet(); }
  if (act === 'rmore') { s.recall = s.recall + 1; return refreshSheet(); }
  if (act === 'recall') {
    await callHome(s.id, s.recall, true);
    s.count = null; s.rcount = null; return refreshSheet(); // stay on the card
  }
  // scouts
  if (act === 'scout-send') {
    const n = p.nests.find((x) => x.id === btn.dataset.nest), at = { lat: +btn.dataset.lat, lng: +btn.dataset.lng };
    const fl = sendScout(n, at, btn.dataset.name);
    if (fl && S.look?.pick) { closeSheet(); endLookout(); return; }
    return refreshSheet();
  }
  if (act.startsWith('scout-nest-')) { S.sheet.nest = act.slice(11); if (S.sheet.kind === 'explore') { const n = p.nests.find((x) => x.id === S.sheet.nest); if (n) overview.setTrip(exploreTrip(p, n, { lat: S.sheet.lat, lng: S.sheet.lng })); } return refreshSheet(); }
  if (act === 'fog-send') { const at = { lat: S.sheet.lat, lng: S.sheet.lng }, n = p.nests.find((x) => x.id === btn.dataset.nest); if (n && sendScout(n, at, exploreName(p, n, at), true)) { closeSheet(); overview.refresh(townData()); } return; }
  if (act === 'fog-here') { const at = { lat: S.sheet.lat, lng: S.sheet.lng }; closeSheet(); if (S.look) endLookout(); goTown(at); return openExplore(at); }
  if (act === 'fog-old') { const o = explored?.get(S.sheet?.id); return o && openExplore({ lat: o.lat, lng: o.lng }); }
  if (act.startsWith('fog-tower-')) { const id = act.slice(10); closeSheet(); openNest(id); if (S.nv) { S.nv.town = true; S.nv.sel = me().nests.find((x) => x.id === id)?.camp ? 'glass' : 'lookout'; renderNestView(); } return; }
  if (act.startsWith('old-open-')) { const o = explored?.get(act.slice(9)); if (!o) return; goTown(o, 13.5); return overview.data.old.some((x) => x.id === o.id) || !outpostView(o.id) ? openSheet('old', { id: o.id }) : openOutpost(o.id); }
  if (act.startsWith('nestup-')) {
    const line = act.slice(7), U = NEST_UPS[line], n = p.nests.find((x) => x.id === S.nv?.nest); if (!U || !n || n.camp || lockedAt(U.at === 'lookout' ? 'scouts' : U.at)) return;
    const k = upRank(n, line), next = U.names[k], cost = next && nestUpCost(k + 1); if (!next || (n.buildings?.[U.at] || 1) < k + 2 || !afford(p.res, cost)) return;
    spend(p.res, cost); n[U.key] = k + 1; gainXp(10 * (k + 1));
    log(`${next} at ${nestName(n, p.nests.indexOf(n))}: ${UP_TEXT[line].says(U.values[k + 1])}.`); savePlayer(true); renderHud(); return refreshSheet();
  }
  if (act.startsWith('scout-ride-')) return startRide(act.slice(11));
  if (act.startsWith('scout-trail-')) return lookTrail(act.slice(12));
  if (act.startsWith('scout-home-')) { recallScout(act.slice(11)); return S.nv ? renderNestView() : refreshSheet(); }
  if (act === 'scout-pick') { const id = btn.dataset.nest || S.nv?.nest; startScoutPick(id); setTab('map'); return; }
  if (act === 'scout-train') {
    const n = p.nests.find((x) => x.id === (btn.dataset.nest || S.nv?.nest)); if (!n || lockedAt('scouts') || (n.camp && !kitLevel(n, 'glass'))) return;
    if ((n.scouts || 0) >= SCOUTS.max(n.buildings?.lookout || 1)) return toast(`This ${n.camp ? 'Spyglass' : 'Lookout Tower'} has no room for another scout. Upgrade it for more.`);
    if (n.birds < 1) return toast('No birds at home in this nest to train.');
    if (!afford(p.res, SCOUTS.train)) return toast(`Training a scout needs ${costText(SCOUTS.train)}.`);
    spend(p.res, SCOUTS.train); n.birds--; n.scouts = (n.scouts || 0) + 1;
    log(`You trained a scout at ${nestName(n, p.nests.indexOf(n))}.`, true); quick('A new scout is ready', '🔭');
    savePlayer(true); renderHud(); return S.nv ? renderNestView() : refreshSheet();
  }
  if (act === 'feather-bird' || act === 'raise') {
    if (Date.now() - hold.ended < 400) return; // you were holding it down: those birds are done
    if (!addBird(act, btn.dataset.nest)) return;
    sound('chirp'); savePlayer(true); renderHud(); return refreshSheet();
  }
  if (act === 'up-nest') {
    const n = selNest(p); if (n.level >= MAX_LEVEL || levelOf(p.xp) < levelForNest(n.level + 1) || !afford(p.res, workCost(p, n, 'nest'))) return;
    return startUpgrade(p, n, 'nest', workCost(p, n, 'nest'));
  }
  if (act.startsWith('pick-nest-')) { s.nest = act.slice(10); s.count = null; if (S.nv) S.nv.nest = s.nest; return refreshSheet(); }
  if (act === 'migrate') {
    const from = selNest(p), to = realNests(p).find((x) => x.id === s.to);
    if (!to || to === from || !nestLinked(p, from, to)) return;
    const n = Math.min(s.count || 0, from.birds, nestCap(to) - to.birds - incomingTo(p, to));
    if (n < 1) return;
    sendFlight('migrate', { type: 'nest', id: to.id }, { lat: to.lat, lng: to.lng }, n, from);
    log(`${n} bird${n > 1 ? 's' : ''} moving from ${nestName(from, p.nests.indexOf(from))} to ${nestName(to, p.nests.indexOf(to))}.`);
    s.count = null; return refreshSheet();
  }
  if (act.startsWith('up-') && lockedAt(act.slice(3))) return toast(`${lockWhy(act.slice(3))}.`);
  if (act.startsWith('up-')) {
    const k = act.slice(3), n = selNest(p);
    if (!BUILDINGS[k] || n.buildings[k] >= Math.min(MAX_LEVEL, n.level) || !afford(p.res, workCost(p, n, k))) return;
    return startUpgrade(p, n, k, workCost(p, n, k));
  }
  if (act === 'camp') return openCamp();
  if (act === 'camp-up') return pitchCamp();
  if (act === 'camp-level') {
    const c = campOf(p); if (!c || c.level >= MAX_LEVEL || levelOf(p.xp) < levelForNest(c.level + 1)) return;
    const cost = nestUpgradeCost(c.level); if (!afford(p.res, cost)) return;
    spend(p.res, cost); c.level++; gainXp(40 * c.level); bump('build');
    log(`Your travel camp is now level ${c.level}.`); savePlayer(true); renderHud(); renderMarkers(); return refreshSheet();
  }
  if (act.startsWith('kit-')) {
    const k = act.slice(4), K = CAMP_KIT[k], c = campOf(p); if (!K || !c || (K.lock && lockedAt(K.lock))) return;
    const l = kitLevel(c, k) + 1; if (l > kitTop(k) || c.level < kitNeeds(k, l) || !afford(p.res, kitCost(k, l))) return;
    spend(p.res, kitCost(k, l)); c.kit = { ...(c.kit || {}), [k]: l };
    if (k === 'glass') c.buildings.lookout = l;
    gainXp(20 * l); bump('build'); log(l === 1 ? `You built a ${K.name.toLowerCase()} at your travel camp.`.replace('a bunk', 'bunk') : `Your camp's ${K.name.toLowerCase()} ${k === 'bunks' ? 'are' : 'is'} now level ${l}.`);
    savePlayer(true); renderHud(); renderMarkers(); return refreshSheet();
  }
  if (act === 'build-nest' || act === 'new-nest') {
    const why = newNestWhy(p); if (why) return toast(why);
    const at = { lat: S.pos.lat, lng: S.pos.lng }, cost = nestCost(p, at);
    if (!(await askChoice({ title: 'Build a nest here?', text: `It costs ${costText(cost)}. It starts empty: raise birds there, or move some over from your other nests. Its upgrades take time, unlike your first nest's. It can't be moved later.`, buttons: [{ label: 'Build it', value: true, cls: 'go' }, { label: 'Cancel', value: false }] }))) return;
    const q = me(); if (!q || newNestAtWhy(q, at) || nestTooClose(q, at) || !afford(q.res, cost) || JSON.stringify(nestCost(q, at)) !== JSON.stringify(cost)) return refreshSheet(); // your save may have been refreshed while you were deciding
    spend(q.res, cost);
    const nn = { id: uid(), ...at, main: false, birds: 0, buildings: NEST_BUILDINGS(), level: 1 }, main = q.nests.find((x) => x.main); if (main?.decor) nn.decor = structuredClone(main.decor); q.nests.push(nn); // decorated like your main nest to start with
    tried('nest2'); gainXp(60); bump('build'); log('New nest built.'); savePlayer(true); renderHud(); renderMarkers();
    if (act === 'new-nest') { closeSheet(); return openNest(nn.id); }
    s.nest = nn.id; return refreshSheet();
  }
  if (act === 'defence') return openSheet('defence');
  if (act === 'cv-tick') { s.tick = { ...(s.tick || {}), [btn.dataset.id]: !btn.dataset.on }; return refreshSheet(); }
  if (act === 'cv-send') {
    const o = S.outposts[btn.dataset.id], pl = o && myStash(p, o) && !convoyTo(p, o.id) ? convoyPlan(p, o) : null;
    if (!pl || pl.why) return refreshSheet();
    const fl = sendConvoy(p, o, pl.n, pl.nest); if (fl) quick(`Convoy of ${fl.count} on its way to ${o.name}`, '📦');
    return refreshSheet();
  }
  if (act === 'cv-all') {
    const go = convoyBatch(p, myStashes(p)).plans.filter((x) => x.pl), sent = go.filter((x) => sendConvoy(p, x.x.o, x.pl.n, x.pl.nest)).length;
    if (sent) quick(`${sent} convoy${sent === 1 ? '' : 's'} on the way`, '📦');
    s.tick = null; return refreshSheet();
  }
  if (act === 'fill-all') return openFill();
  if (act === 'streak-keep') return keepStreak();
  if (act === 'prize') return pickPrize();
  if (act === 'def-send') {
    const { id, kind, n, nest, at } = btn.dataset, rec = kind === 'struct' ? S.structs[id] : S.outposts[id], from = p.nests.find((x) => x.id === nest);
    if (!rec || !from || planFlight(p, from, rec).arrive >= +at) { toast("Your birds can't get there in time any more."); return refreshSheet(); }
    const k = Math.min(+n, from.birds), name = placeName(rec, kind); if (k < 1) return refreshSheet();
    const fl = sendFlight('station', kind === 'struct' ? { type: 'struct', id, name } : { type: 'outpost', id, name, res: rec.res }, { lat: rec.lat, lng: rec.lng }, k, from);
    if (fl) { bump('topup'); logAt({ type: kind, id, name, lat: rec.lat, lng: rec.lng, res: rec.res }, `${fl.count} bird${fl.count > 1 ? 's' : ''} on their way to defend ${name}.`, true); quick(`${fl.count} bird${fl.count > 1 ? 's' : ''} flying to ${name}`, '🐦'); }
    return refreshSheet();
  }
  if (act === 'def-out') { if (btn.dataset.kind === 'struct') await callStructHome(btn.dataset.id); else await callHome(btn.dataset.id); return refreshSheet(); }
  if (act === 'map-danger' || act === 'map-convoys') { // the town map, showing just these
    const v = act.slice(4); closeSheet(); closeNestView();
    if (inTown()) return overview.setView(v);
    overview.view = v; overview.onView(v); return overview.open(townData());
  }
  if (act === 'def-map') {
    const rec = btn.dataset.kind === 'struct' ? S.structs[btn.dataset.id] : S.outposts[btn.dataset.id]; if (!rec) return refreshSheet();
    // the Lookout's view, over the place under attack, with its "Back to me" button
    lookFrom(rec, 500, `🛡️ ${upFirst(placeName(rec, btn.dataset.kind))}`, 'it');
    const a = attacksOn(rec, btn.dataset.kind, p)[0];
    $('#lookSub').textContent = a ? `${a.count} ${a.who === 'Pigeons' ? 'pigeons' : `of ${a.who}'s birds`} land in ${timeLeft(a.at - now())}. Drag to look around.` : 'Drag to look around.';
    return;
  }
  // the outposts list: pick more or fewer birds, then send them or call them home in one go
  if (act === 'ol-less' || act === 'ol-more') {
    const o = outpostView(btn.dataset.id); if (!o) return refreshSheet();
    const a = outpostAdjust(p, o); (s.adj ||= {})[o.id] = Math.max(a.min, Math.min(a.max, a.n + (act === 'ol-more' ? 1 : -1)));
    return refreshSheet();
  }
  if (act === 'ol-go') {
    const o = outpostView(btn.dataset.id); if (!o) return refreshSheet();
    const { n, src } = outpostAdjust(p, o), count = Math.abs(n), birds = `${count} bird${count > 1 ? 's' : ''}`; if (!n) return refreshSheet();
    if (n > 0) {
      s.adj[o.id] = 0;
      if (sendFlight('station', { type: 'outpost', id: o.id, name: o.name, res: o.res }, { lat: o.lat, lng: o.lng }, n, src)) { bump('topup'); logAt(o, `${birds} on their way to ${o.name}.`, true); quick(`${birds} flying to ${o.name}`, '🐦'); }
    } else {
      const left = await callHome(o.id, count, true);
      if (left) { s.adj[o.id] = 0; quick(`${left} bird${left > 1 ? 's' : ''} flying home`, '🐦'); }
    }
    return refreshSheet();
  }
  if (act.startsWith('topup-')) {
    const o = outpostView(act.slice(6)); const n = Math.min(Number(btn.dataset.n) || 1, o ? launchNest(p, o).birds : 0);
    if (!o || n < 1) return;
    sendFlight('station', { type: 'outpost', id: o.id, name: o.name, res: o.res }, { lat: o.lat, lng: o.lng }, n); bump('topup');
    logAt(o, `${n} bird${n > 1 ? 's' : ''} on their way to ${o.name}.`, true); quick(`${n} bird${n > 1 ? 's' : ''} flying to ${o.name}`, '🐦'); return refreshSheet();
  }
  if (act === 'guide-to') { startGuide('place', JSON.parse(btn.dataset.ref)); return kingBarTick(); }
  if (act === 'guide-stop') { setGuide(null); if (S.nv) renderNestView(); return S.sheet ? refreshSheet() : undefined; }
  if (act === 'place') return openPlace(JSON.parse(btn.dataset.ref), S.sheet?.kind === 'defence' ? 'battles' : 'journal');
  if (act === 'battles') return openBattles();
  if (act === 'battle-f') { S.battles = { show: btn.dataset.f, more: BATTLES.page }; return refreshSheet(); }
  if (act === 'cv-more') { S.sheet.allStash = true; return refreshSheet(); }
  if (act === 'battle-more') { S.battles = { show: 'all', ...S.battles, more: (S.battles?.more || BATTLES.page) + BATTLES.page }; return refreshSheet(); }
  if (act === 'journal-back') { openSheet('journal'); return; }
  if (act === 'op-all') { openSheet('birds', { tab: 'outposts' }); $('#sheet .panel').scrollTop = 0; return; }
  if (act === 'op-prev' || act === 'op-next') { stepOutpost(act === 'op-next' ? 1 : -1); return; }
  if (act.startsWith('btab-')) { S.sheet.tab = act.slice(5); $('#sheetBody').scrollTop = 0; $('#sheet .panel').scrollTop = 0; return refreshSheet(); }
  if (act.startsWith('help-')) {
    const a = S.alerts?.[act.slice(5)]; if (a) await loadSpot(a); // far off, we first need to hear how things are there
    const opt = a && helpOption(p, a);
    if (!opt) { toast("Your birds can't get there in time any more."); return refreshSheet(); }
    const n = Math.min(Number(btn.dataset.n) || 1, opt.nest.birds);
    const target = a.kind === 'struct' ? { type: 'struct', id: a.tid, name: a.name } : { type: 'outpost', id: a.tid, name: a.name, res: (S.outposts[a.tid] || outpostView(a.tid))?.res };
    if (!sendFlight('station', target, { lat: a.lat, lng: a.lng }, n, opt.nest)) return refreshSheet(); // refused: it has already said why
    logAt({ ...target, lat: a.lat, lng: a.lng }, `${n} bird${n > 1 ? 's' : ''} flying to help at ${a.name}. They land in ${timeLeft(opt.arrive - now())}, before the attack.`, true); quick(`${n} bird${n > 1 ? 's' : ''} flying to help`, '🐦'); return refreshSheet();
  }
  if (act.startsWith('goto-')) { const o = outpostView(act.slice(5)); if (o) { if (S.sheet?.kind !== 'nest') closeNestView(); if (!map.locked) { followMe = false; map.setView([o.lat, o.lng]); } openOutpost(o.id); } return; }
  if (act === 'install-app') return setup.install();
  if (act === 'copy-id') { try { await navigator.clipboard.writeText(S.store.uid); toast('Player ID copied.'); } catch { toast('Could not copy. Press and hold the ID to copy it.'); } return; }
  if (act === 'reset') {
    // Three separate checks, each in a different place with the buttons in a different order, so it can't happen by accident.
    const one = await askChoice({ at: 'top', title: 'Start over?', text: 'This deletes your whole game: nests, birds, resources, badges and everything you have built. It cannot be undone.', buttons: [{ label: 'Keep my game', value: false, cls: 'go' }, { label: 'I want to start over', value: true, cls: 'danger' }] });
    if (!one) return;
    const two = await askChoice({ at: 'bottom', title: 'Are you sure?', text: `Your outposts go back to the pigeons and your builds are taken down. ${p.name}'s progress will be gone for good.`, buttons: [{ label: 'Yes, delete everything', value: true, cls: 'danger' }, { label: 'No, go back', value: false, cls: 'go' }] });
    if (!two) return;
    const word = await askText({ title: 'Last check', text: 'Type START OVER to delete your game.', placeholder: 'START OVER', must: 'START OVER', ok: 'Delete my game', cls: 'danger', no: 'Keep my game' });
    if (!word) { toast('Nothing was deleted.'); return; }
    await wipeGame(p);
    location.reload();
  }
  if (act.startsWith('test-')) return tester.act(act.slice(5));
  if (act === 'privacy') { window.open('privacy.html', '_blank', 'noopener'); return; }
  if (act === 'report') {
    const who = await askText({ title: 'Report a player', text: "Type the player's name, just as it's shown in the game.", placeholder: 'Their name', ok: 'Next' }); if (!who) return;
    const why = await askText({ title: `Report ${who.slice(0, 60)}`, text: 'What is wrong? Only whoever runs the game sees this.', placeholder: 'A rude name, cheating…', ok: 'Send report' }); if (!why) return;
    try { await S.store.report(who.slice(0, 60), why.slice(0, 300), p.name); toast('Thank you. Your report has been sent.'); } catch { toast('Could not send your report. Please try again later.'); }
    return;
  }
  if (act === 'acct-delete') {
    const sure = await askChoice({ at: 'top', title: 'Delete your account?', text: 'This deletes your sign-in and your whole game: nests, birds, resources, badges and everything you have built. It cannot be undone.', buttons: [{ label: 'Keep my account', value: false, cls: 'go' }, { label: 'I want to delete it', value: true, cls: 'danger' }] });
    if (!sure) return;
    const word = await askText({ title: 'Last check', text: 'Type DELETE to delete your account for good.', placeholder: 'DELETE', must: 'DELETE', ok: 'Delete my account', cls: 'danger', no: 'Keep my account' });
    if (!word) { toast('Nothing was deleted.'); return; }
    if (!await S.store.fresh()) { await askChoice({ title: 'Sign in again first', text: "To be sure it's you, sign out, sign back in, then delete your account within 4 minutes. Nothing has been deleted yet.", buttons: [{ label: 'OK', value: true, cls: 'go' }] }); return; }
    const code = p.inviteCode, week = trekNow(p, now()).w, treks = Object.keys(TEAMS).flatMap((k) => [0, 1, 2, 3].map((ago) => [k, week - ago]));
    const also = [...tester.mine(p), ...contest.paths(p, p.id)];
    await wipeGame(p);
    const gone = await S.store.deleteAccount({ code, treks, also });
    try { for (const k of Object.keys(localStorage)) if (k.startsWith('bt-')) localStorage.removeItem(k); } catch { /* */ }
    await askChoice({ title: gone ? 'Your account is deleted' : 'Your game is deleted', text: gone ? 'Thank you for playing Bird Teams.' : 'Your game is gone, but your sign-in could not be removed. Sign in again and delete your account once more to finish.', buttons: [{ label: 'OK', value: true, cls: 'go' }] });
    location.reload();
  }
  if (act === 'acct-google') return withGoogle();
  if (act === 'acct-email') return withEmail();
  if (act === 'acct-out') {
    if (btn.dataset.sure !== '1') { btn.dataset.sure = '1'; btn.textContent = 'Tap again to sign out'; return; }
    savePlayer(true); forgetSpot(); await S.store.signOut(); return;
  }
}
// Signing in with an account, from Settings or a card.
async function withGoogle() {
  try { if (await S.store.signInGoogle() === 'redirect') return; toast('Signed in with Google. Your progress is safe on any phone.'); } catch (e) { toast('Google sign-in failed: ' + (e.message || e.code)); }
  if (S.sheet) refreshSheet();
}
// The link's on its way. On an iPhone, tapping it opens Safari and not the home screen app, so there it's pasted in instead.
async function linkSent() {
  if (!isIOS() || !isInstalled()) return toast('Check your email and tap the link to finish signing in.');
  const href = await askText({ title: 'Check your email', text: "Don't tap the link in it, as that opens Safari. Press and hold the link, tap Copy, then come back and paste it here.", label: 'The link from your email', placeholder: 'Paste the link', ok: 'Finish signing in' }); if (!href) return;
  try { if (await S.store.finishEmailLink(href.trim())) location.reload(); else toast("That isn't the sign-in link. Copy the whole link from the email."); } catch (e) { toast('That link did not work: ' + (e.message || e.code)); }
}
async function withEmail() {
  const email = await askText({ title: 'Sign in with email', text: "We'll send you a link. Tap it to finish signing in.", label: 'Your email address', placeholder: 'you@example.com', type: 'email', ok: 'Send the link' }); if (!email) return;
  try { await S.store.sendEmailLink(email.trim()); await linkSent(); } catch (e) { toast('Could not send the link: ' + (e.message || e.code)); }
}
// Delete this player's whole game, here and in the shared world.
async function wipeGame(p) {
  // Stop anything saving the old game back while it's being deleted (the page saves when it closes).
  S.resetting = true; clearTimeout(saveTimer); saveTimer = null;
  for (const o of Object.values(S.outposts)) if (o.birds?.[p.id]) await S.store.txOutpost(o.id, (cur) => { if (!cur) return undefined; const b = { ...cur.birds }; delete b[p.id]; return cur.owner === p.id ? { ...cur, owner: null, team: null, kind: null, birds: {}, pigeons: 2, pigeonRaid: null, upgrades: null } : { ...cur, birds: b }; });
  for (const st of Object.values(S.structs)) if (st?.owner === p.id) await S.store.txStruct(st.id, () => null);
  await S.store.txPlayer(p.id, () => null);
  delete S.players[p.id];
  if (!S.store.shared) await S.store.reset();
  explored?.forget(); forgetSpot(); try { localStorage.removeItem('bt-me'); } catch { /* */ }
}
// One more bird at a nest, paid for with grain and wood or with feathers. False if there's no room or not enough to pay.
function addBird(act, id) {
  const p = me(), pick = p.nests.find((x) => x.id === id);
  if (act === 'raise') {
    const n = pick || selNest(p); if (!n || !roomAt(p, n) || !afford(p.res, birdCost(n))) return false;
    spend(p.res, birdCost(n)); n.birds++; gainXp(5); bump('raise'); return true;
  }
  const room = pick && roomAt(p, pick) ? pick : pick ? null : realNests(p).filter((n) => roomAt(p, n)).sort((a, b) => (S.pos ? distance(a, S.pos) - distance(b, S.pos) : 0))[0];
  if (!room || (p.feathers || 0) < FEATHER.perBird) return false;
  p.feathers -= FEATHER.perBird; room.birds++; gainXp(5);
  log(`You recruited a new bird for ${FEATHER.perBird} feathers. It has joined ${nestName(room, p.nests.indexOf(room))}.`, hold.on); return true;
}
// Hold a Raise or Recruit button down to keep adding birds, a little faster as it goes, until you let go or can't add more.
const hold = { on: false, ended: 0, timer: 0, n: 0 };
function stopHold() {
  clearTimeout(hold.timer); hold.timer = 0;
  if (!hold.on) return;
  hold.on = false; hold.ended = Date.now();
  quick(`${hold.n} bird${hold.n === 1 ? '' : 's'} added`, '🐣'); savePlayer(true); renderHud(); refreshSheet();
}
document.addEventListener('pointerdown', (e) => {
  const b = e.isPrimary && e.button === 0 && e.target.closest?.('[data-act="raise"], [data-act="feather-bird"]'); if (!b || b.disabled) return;
  stopHold(); const act = b.dataset.act, id = b.dataset.nest, pointer = e.pointerId;
  const more = () => {
    if (!hold.on) { hold.on = true; hold.n = 0; try { document.documentElement.setPointerCapture(pointer); } catch { /* already let go */ } } // the button is redrawn as it counts, so the page keeps track of your finger
    if (!addBird(act, id)) return stopHold();
    hold.n++; sound('chirp'); renderHud(); refreshSheet();
    hold.timer = setTimeout(more, Math.max(90, 260 - hold.n * 20));
  };
  hold.timer = setTimeout(more, 450);
}, true);
for (const ev of ['pointerup', 'pointercancel']) document.addEventListener(ev, stopHold, true);
window.addEventListener('blur', stopHold);
document.addEventListener('contextmenu', (e) => { if (e.target.closest?.('[data-act="raise"], [data-act="feather-bird"]')) e.preventDefault(); });
$('#sheetBody').addEventListener('click', onAct);
$('#nestView').addEventListener('click', onAct);
$('#exp').addEventListener('click', onAct);

// ---------- buttons ----------
// ---------- First steps (the goals are in steps.js) ----------
// The menu starts small: the town map, your nest and your birds. The rest appear when there's something to use them for.
function showMenu(p) {
  $('#testBtn').hidden = !tester.active();
  const old = stepsOf(p).done === 1, inCamp = !!campOf(p); // done is 1 for anyone from before First steps
  const show = { '[data-tab="journal"]': old || !lockedAt('daily', p), '[data-tab="teams"]': old || !lockedAt('daily', p), '[data-tab="defence"]': old || !lockedAt('defence', p) || !lockedAt('help', p),
    '#buildBtn': old || inCamp || !nestLocked(p) || [...BUILDABLE, 'tree'].some((k) => !lockedAt(k, p)) };
  for (const [k, on] of Object.entries(show)) { const b = document.querySelector('#tabs ' + k); if (b.hidden === on) b.hidden = !on; }
}
// The nearest outpost worth walking to: a wild one if there is one, or else another team's. Sticks to its pick unless another is clearly nearer.
function stepPlace(p) {
  if (!S.pos) return null;
  const going = new Set((p.flights || []).filter((f) => f.purpose === 'attack').map((f) => f.target?.id));
  const list = [...allOutpostIds()].map(outpostView).filter((o) => o && o.lat != null && o.team !== p.team && !going.has(o.id)).map((o) => ({ o, d: distance(S.pos, o) + (o.owner ? 3000 : 0) })).sort((a, b) => a.d - b.d);
  const kept = list.find((x) => x.o.id === S.stepTo), best = kept && kept.d < list[0].d * 1.4 + 20 ? kept : list[0];
  S.stepTo = best?.o.id; return best?.o || null;
}
// Your outposts with room for more of your birds.
const roomyPosts = (p) => myOutposts(p).map((x) => x.o || x).filter((o) => o.owner === p.id && shareRoom(o, p.id) > 0);
function stepInfo(p, x) {
  const got = stepGot(p, x), some = x.goal > 1 ? ` ${got} of ${x.goal} so far.` : '';
  if (x.stat === 'take') {
    const out = (p.flights || []).filter((f) => f.purpose === 'attack').length;
    if (out && got + out >= x.goal) return { sub: 'Your birds are on their way. Watch them go!' };
    const o = stepPlace(p); if (!o) return { sub: 'Walk about to find one.' };
    const d = distance(S.pos, o); if (d <= RANGE.outpostAttack) return { sub: `You're at ${o.name}. Tap here to attack.`, go: o };
    return { sub: `${o.name}, ${metres(d)} ${dirTo(S.pos, o)}`, go: o, arrow: true };
  }
  if (x.id === 'nest') {
    const cost = nestUpgradeCost(1), need = levelForNest(2);
    if (levelOf(p.xp) < need) return { sub: `Reach player level ${need} first: take another outpost.`, go: stepPlace(p) };
    return afford(p.res, cost) ? { sub: 'Tap here, then tap Upgrade.', nest: true } : { sub: `It needs ${costText(cost)}. Your mines make more over time.`, nest: true };
  }
  if (x.id === 'raise') return { sub: `Tap here, then tap Raise a bird.${got ? some : ''}`, nest: true };
  const o = roomyPosts(p)[0];
  return o ? { sub: `More birds make it harder to take. Tap here, tap +, then send.`, go: o } : { sub: 'Take an outpost first, then send more birds there.' };
}
function stepsTick(p, t) {
  if (!stepsOf(p).done) {
    // every outpost you hold is already full: that's what sending more birds is for, so it counts
    const x = stepNow(p); if (x?.id === 'send') { const mine = myOutposts(p).map((y) => y.o || y).filter((o) => o.owner === p.id); if (mine.length && !roomyPosts(p).length) countStep(p, 'topup'); }
    const won = advanceSteps(p, t);
    if (won.length) {
      const r = {}; for (const w of won) for (const [k, v] of Object.entries(w.reward)) r[k] = (r[k] || 0) + v;
      for (const [k, v] of Object.entries(r)) gain(p, k, v);
      for (const w of won) log(`First steps: ${w.text.toLowerCase()}, done!`, true);
      if (p.steps.done) pop({ title: 'First steps done!', sub: "You know the basics. New things will open one at a time as you play.", r, icon: '🎉' });
      else S.stepWon = { text: won.map((w) => w.text).join(', '), r, until: 0 };
      savePlayer(true); renderHud();
    }
  }
  drawSteps(p);
}
function drawSteps(p) {
  const bar = $('#steps'), x = stepNow(p), hide = !x; bar.hidden = hide; document.body.classList.toggle('has-steps', !hide);
  if (hide) { delete document.body.dataset.step; return; }
  document.body.dataset.step = x.id;
  const seen = !S.sheet && !S.nv && !S.look && !inTown() && !popQueue.length && !document.hidden, w = S.stepWon;
  if (w && !w.until && seen) w.until = Date.now() + 3500; // the tick waits until you can see it
  if (w?.until && Date.now() > w.until) S.stepWon = null;
  const won = S.stepWon, info = won ? {} : stepInfo(p, x);
  bar.classList.toggle('won', !!won);
  const html = won ? `<span class="st-ic">✅</span><span><b>${esc(won.text)}: done!</b><small>+${rewardText(won.r)}</small></span>`
    : `<span class="st-ic">${info.arrow ? '<svg width="30" height="30" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2 L20 21 L12 16.5 L4 21 Z" fill="#f5c400" stroke="#4a2f1b" stroke-width="1.4" stroke-linejoin="round"/></svg>' : x.icon}</span><span><em>First steps · ${p.steps.i + 1} of ${STEPS.length}</em><b>${x.text}</b><small>${esc(info.sub)}</small></span>`;
  const go = bar.querySelector('.st-go'); if (go._html !== html) { go.innerHTML = html; go._html = html; }
  S.stepInfo = info; stepsTurn();
}
function stepsTurn() { const o = S.stepInfo?.arrow && S.stepInfo.go, a = document.querySelector('#steps .st-ic svg'); if (o && a && S.pos) a.style.transform = `rotate(${(bearingTo(S.pos, o) - map.map.getBearing()).toFixed(1)}deg)`; }
map.map.on('rotate', stepsTurn);
$('#steps').addEventListener('click', async (e) => {
  const p = me(); if (!p) return;
  if (e.target.closest('.st-x')) {
    const ok = await askChoice({ title: 'Skip First steps?', text: "It's five small goals with a reward for each. If you know your way round already, you can skip the lot.", buttons: [{ label: 'Keep going', value: false, cls: 'go' }, { label: 'Skip them', value: true }] });
    if (ok && me()) { skipSteps(me(), now()); S.stepWon = null; savePlayer(true); drawSteps(me()); }
    return;
  }
  const i = S.stepInfo; if (i?.nest) openNest(realNests(p)[0]?.id); else if (i?.go) {
    openOutpost(i.go.id);
    reveal('#sheetBody .want, #sheetBody [data-act="attack"]'); // the controls can be below the fold
  }
});
// The menu button fans out the other buttons; choosing one (or tapping elsewhere) folds them away.
const setFan = (open) => { document.body.classList.toggle('fan-open', open); $('#menuBtn').setAttribute('aria-expanded', String(open)); };
$('#menuBtn').onclick = (e) => { e.stopPropagation(); setFan(!document.body.classList.contains('fan-open')); };
document.addEventListener('pointerdown', (e) => { if (document.body.classList.contains('fan-open') && !e.target.closest('#tabs, #menuBtn')) setFan(false); }, true);
$('#tabs').addEventListener('click', () => setFan(false));
$('#tabs').onclick = (e) => {
  const b = e.target.closest('button[data-tab]'); if (!b) return;
  const t = b.dataset.tab;
  if (t === 'map') { closeNestView(); closeSheet(); followMe = true; if (S.pos) { const a = shownPos(S.pos); map.panTo([a.lat, a.lng]); } }
  else if (t === 'nest') openNest();
  else openSheet(t);
};
$('#setBtn').onclick = () => { closeProfile(); openSheet('settings'); };
// The warning chip opens the Defence page: every attack on you, and what you can do about it.
$('#alertChip').onclick = tapDefence;
$('#campChip').onclick = openCamp;
document.querySelectorAll('.tabs .ic').forEach((el) => { el.innerHTML = `<svg width="26" height="26" viewBox="0 0 24 24" aria-hidden="true">${TAB_ICON[el.dataset.ic]}</svg>`; });
$('#centreBtn').onclick = () => { followMe = true; if (S.pos) { const a = shownPos(S.pos); map.panTo([a.lat, a.lng]); } };
$('#buildBtn').onclick = () => openSheet('build');
$('#testBtn').onclick = () => openSheet('test');
// ---------- town map ----------
// The waystation plan: S.settings.plan is { lat, lng, name, fast }, worked out again only when something it depends on changes.
// Shared and secret waystations each have their own answer, for the same flag. Both are kept, as the Build page asks about both.
const wayPlans = { waystation: { sig: '', found: null }, secret: { sig: '', found: null } };
const wayKind = () => (S.settings.planKind === 'secret' ? 'secret' : 'waystation'), isWay = (kind) => kind === 'waystation' || kind === 'secret';
// Secret ones can be planned as a network that stands on its own: as if there were no shared waystations (they fade and get
// knocked out) and no great trees (they can be cut down). On unless you've switched it off.
const standAlone = (kind) => kind === 'secret' && S.settings.planAlone !== false;
const planAll = (p, kind) => routeList().filter((s) => s.kind === 'secret' || (!standAlone(kind) && (s.kind === 'waystation' || s.kind === 'tree') && s.team === p.team));
const planSeen = (kind) => (kind === 'secret' ? structList().filter(wayVisible) : []);
// Would a waystation here still link up if every shared one, and every great tree, went?
// In a green area of a plan like that, but the spots before it aren't built yet.
const planLinks = (at) => standAlone('secret') && spotsFor('secret').some((s) => inWindow(s, at));
const linksAlone = (p, at) => wayLinks({ ...p, nests: realNests(p) }, structList().filter((s) => s.kind === 'secret'), at, now());
// Planning to join up one of your nests, rather than reach a flag: the nest.
const goalNest = (p) => (S.settings.plan?.nest ? realNests(p).find((n) => n.id === S.settings.plan.nest) : null);
// Or, with no place in mind, { grow: 'any' or a compass point }: spread out from the nest nearest you.
const GROW_WAYS = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
const growNest = (p) => { const at = S.pos || p.nests[0]; return realNests(p).sort((a, b) => distance(a, at) - distance(b, at))[0]; };
let growCells = '';
function growPlan(p0, grow, kind) {
  const p = { ...p0, nests: realNests(p0) }, from = growNest(p0); if (!from) return null;
  const all = planAll(p, kind), seen = planSeen(kind), mem = wayPlans[kind];
  const places = new Map((explored?.list() || []).map((o) => [o.id, o])); for (const o of nearbyOutposts(true)) places.set(o.id, o);
  const sig = JSON.stringify([grow, from.id, places.size, p.nests.map((n) => [n.id, n.lat, n.lng, n.level]), all.map((s) => [s.id, wayOut(s, now())]), seen.map((s) => s.id)]);
  if (sig === mem.sig) return mem.found;
  const i = GROW_WAYS.indexOf(grow), spots = planGrow(p, all, from, i < 0 ? null : (i * Math.PI) / 4, [...places.values()], now(), kind, seen);
  mem.sig = sig; mem.found = { grow, from, few: { spots, trip: null, blocked: !spots.length }, mend: [] };
  // Teammates may have built out there: fetch those squares, and it's worked out again if they have.
  const cells = planCells(p0).join(); if (cells !== growCells) { growCells = cells; setTimeout(() => me() && syncWatch(me()), 0); }
  return mem.found;
}
function wayPlan(kind = wayKind()) {
  if (S.settings.plan?.grow && me()) return growPlan(me(), S.settings.plan.grow, kind);
  const goal = S.settings.plan, p0 = me(); if (!goal || !p0) return null;
  const full = { ...p0, nests: realNests(p0) }, to2 = goalNest(p0), p = to2 ? { ...full, nests: full.nests.filter((n) => n !== to2) } : full; if (!p.nests.length) return null;
  const all = planAll(p, kind), seen = planSeen(kind), mem = wayPlans[kind];
  const sig = JSON.stringify([goal.lat, goal.lng, goal.nest, full.nests.map((n) => [n.id, n.lat, n.lng, n.level]), all.map((s) => [s.id, wayOut(s, now())]), seen.map((s) => s.id)]);
  if (sig === mem.sig) return mem.found;
  const trip = (to, built) => {
    const t = now(); let best = null;
    for (const n of p.nests) {
      if (routeVia(full, built, n, to, t) == null) continue;
      const f = planFlight(full, n, to, t, built), mins = ((f.arrive - t) * speed()) / 60e3;
      if (!best || mins < best.mins) best = { mins, stops: f.stops, nest: n };
    }
    return best;
  };
  mem.sig = sig; return (mem.found = planWays(p, all, to2 ? { lat: to2.lat, lng: to2.lng, r: nestReach(to2) } : goal, now(), (to, built) => trip(to2 || to, built), kind, seen));
}
// The map squares along the way to the flag, so your team's waystations there are known about.
function planCells(p) {
  const goal = S.settings.plan; if (!goal || !p?.nests?.length) return [];
  if (goal.grow) { const near = new Set(); for (const s of wayPlans[wayKind()].found?.grow ? wayPlans[wayKind()].found.few.spots : wayPlan()?.few.spots || []) for (const a of [-0.02, 0, 0.02]) for (const b of [-0.03, 0, 0.03]) near.add(cellOf(s.lat + a, s.lng + b)); return [...near]; }
  const from = realNests(p).filter((n) => n.id !== goal.nest).sort((a, b) => distance(a, goal) - distance(b, goal))[0] || p.nests[0], n = Math.ceil(distance(from, goal) / 1500), out = new Set();
  for (let i = 0; i <= n; i++) { const la = from.lat + ((goal.lat - from.lat) * i) / (n || 1), ln = from.lng + ((goal.lng - from.lng) * i) / (n || 1); for (const [a, b] of [[0, 0], [0.015, 0], [-0.015, 0], [0, 0.024], [0, -0.024]]) out.add(cellOf(la + a, ln + b)); }
  return [...out];
}
const PLANS = { waystation: 'way', secret: 'secret', tower: 'tower', banner: 'banner' };
// The outposts you've tapped for a tower or banner plan, less any that don't fit it any more.
const planPicks = (kind, list) => (S.settings.planPick?.[kind] || []).map((id) => list.find((o) => o.id === id)).filter(Boolean);
const planSpots = (kind, p) => { const all = structList(); return allowed(kind, p, all.filter(wayVisible), reachSources(p, routeList(), now())); };
const remember = () => { let sig = '', found = null; return (key, work) => { const k = JSON.stringify(key); if (k !== sig) { found = work(); sig = k; } return found; }; };
const spotKey = (kind, p) => [p.nests.map((n) => [n.lat, n.lng, n.level]), structList().filter(wayVisible).map((s) => [s.id, s.level || 1, s.kind === 'waystation' && wayOut(s, now())])];
const towerMemo = remember(), bannerMemo = remember(), plainMemo = remember();
function towerPlan() {
  const p = me(), outposts = nearbyOutposts(true).filter((o) => o.owner && o.team === p.team), towers = structList().filter((s) => s.kind === 'tower' && s.team === p.team), picked = planPicks('tower', outposts);
  const inRange = (o, r) => towers.some((s) => distance(s, o) <= r(s)), covered = new Set(outposts.filter((o) => inRange(o, (s) => TOWER.range(s.level || 1))).map((o) => o.id));
  const want = (picked.length ? picked : outposts.filter((o) => o.owner === p.id || o.birds?.[p.id] > 0)).filter((o) => !covered.has(o.id));
  const plan = towerMemo([want.map((o) => o.id), picked.length > 0, spotKey('tower', p)], () => planTowers(want, planSpots('tower', p), picked.length ? 8 : 3));
  return { ...plan, outposts, picked, covered, upgrade: new Set(plan.left.filter((o) => inRange(o, () => TOWER.range(TOWER.maxLevel))).map((o) => o.id)) };
}
// The ground as far as you know it. Outposts you haven't scouted count as a standard size, so this never gives away how strong they are.
function plainGround(p) {
  const src = groundSources(Object.values(S.outposts), structList(), now(), speed(), (o) => !intel(o, 'outpost').fog), unsure = src.some((x) => x.hide && x.team !== p.team);
  const plain = src.map((x) => (x.hide ? { ...x, r: x.r - x.hide, w: (x.r - x.hide) / 100, hide: 0 } : x));
  return { plain, unsure, ground: plainMemo(plain, () => new Ground(plain)) };
}
function bannerPlan() {
  const p = me(), near = nearbyOutposts(true).filter((o) => o.owner), ours = near.filter((o) => o.team === p.team), rivals = near.filter((o) => o.team !== p.team), picked = planPicks('banner', near);
  const { ground: g, plain, unsure } = plainGround(p);
  const rival = picked.find((o) => o.team !== p.team), want = rival ? { push: rival } : picked.length === 2 ? { pair: picked } : {};
  const plan = picked.length === 1 && !rival ? { spots: [], why: 'more' } : bannerMemo([plain, picked.map((o) => o.id), ours.map((o) => o.id), spotKey('banner', p)], () => planBanners(p, g, ours, planSpots('banner', p), want));
  return { ...plan, ours, rivals, picked, unsure, ground: g };
}
function pickForPlan(id) {
  const kind = S.settings.planKind, p = me(), o = outpostView(id); let list = [...(S.settings.planPick?.[kind] || [])];
  if (list.includes(id)) list = list.filter((x) => x !== id);
  else if (kind === 'tower') list.push(id);
  else if (o?.team !== p.team) list = [id]; // one rival to push
  else list = [...list.filter((x) => outpostView(x)?.team === p.team).slice(-1), id]; // two of yours to join
  setPicks(list);
}
function setPicks(list) { S.settings.planPick = { ...S.settings.planPick, [S.settings.planKind]: list }; saveSettings(); showPlan(); }
// Plan waystations to a place, or to join up a nest (nest: its id).
function planTo(q) {
  if (S.settings.plan?.grow && !q.nest) { const n = growNest(me()); return setPlan({ grow: GROW_WAYS[Math.round(bearingTo(n, q) / 45 + 8) % 8] }); } // a tap picks the way to go
  const near = Math.min(...realNests(me()).filter((n) => n.id !== q.nest).map((n) => distance(n, q)));
  if (near > PLAN_MAX) return toast(`That's ${metres(near)} from your nearest nest. Plans can go up to ${dist(PLAN_MAX)}.`);
  setPlan({ lat: q.lat, lng: q.lng, name: q.name || '', ...(q.nest ? { nest: q.nest } : {}), fast: !!S.settings.plan?.fast });
}
function setPlan(plan) { S.settings.plan = plan; saveSettings(); syncWatch(me()); showPlan(true); }
function showPlan(move) {
  S.planSel = 0;
  overview.refresh(townData()); overview.map?.resize(); if (move) overview.fit();
}
// The green areas in your plan for a kind of building.
function spotsFor(kind) {
  if (!isWay(kind)) return (kind === 'tower' ? towerPlan() : bannerPlan()).spots;
  const x = wayPlan(kind); return !x || x.few.blocked ? [] : (x.fast && S.settings.plan.fast ? x.fast : x.few).spots;
}
// ---------- guide me: to a planned spot, on the normal map ----------
// S.settings.guide is { kind, lat, lng, ring, ids }: the spot as it was planned, so it doesn't move about while you walk.
// ids: the outposts a watchtower there would protect.
// kind 'place' is anywhere you picked yourself: an outpost, a building or one of your nests (type and id say which) or a flag you dropped. name: what to call it.
const placeNear = (g) => (['outpost', 'mob'].includes(g.type) ? RANGE.outpostAttack : g.type === 'struct' ? BUILD_NEAR : 30); // metres that count as being there
const guidingTo = (x) => { const g = S.settings.guide; return !!g && g.kind === 'place' && (x.id ? g.id === x.id : !g.id && distance(g, x) < 5); };
const nestRef = (p, n) => ({ type: 'nest', id: n.id, name: nestName(n, p.nests.indexOf(n)), lat: n.lat, lng: n.lng });
// For a place's card: a button to be guided there on the normal map, or to stop.
function guideRow(x) {
  if (S.pos && distance(S.pos, x) <= placeNear(x)) return '';
  if (guidingTo(x)) return '<button class="ghost guide-row" data-act="guide-stop">Stop guiding me</button>';
  return `<button class="ghost guide-row" data-act="guide-to" data-ref="${esc(JSON.stringify({ type: x.type, id: x.id, king: x.king, name: x.name, lat: x.lat, lng: x.lng }))}"><span class="guide-pin">${guidePinSvg()}</span>Guide me there</button>`;
}
// Any spot on the town map you've held your finger on, or the flag you're being guided to.
// A stop on the Routes view: what state it's in and how long your birds take to get there, and nothing about what's round it.
function stopSheet() {
  const p = me(), t = now(), net = wayNetwork(p, freshRoutes(p), t), s = net.stops.find((x) => x.id === S.sheet.id);
  if (!s) return '<div class="head"><h2>Waystation</h2></div><p class="note">This isn\'t there any more.</p>';
  const name = s.kind === 'tree' ? 'Great tree' : s.kind === 'secret' ? 'Your secret waystation' : "Your team's waystation", from = S.pos || p.nests[0];
  const n = [...p.nests].filter((x) => canFlyFrom(p, x, s)).sort((a, b) => flightMinutes(p, a, s) - flightMinutes(p, b, s))[0], joins = net.links.filter((l) => l.a.id === s.id || l.b.id === s.id).length;
  const state = s.out ? `<p class="note alarm-note">Knocked out. It works again in ${timeLeft(s.st.disabledUntil - t)}, or when a teammate repairs it.</p>`
    : s.on ? '<p class="note">✓ Joined to your nests: your birds can use it.</p>' : '<p class="note alarm-note">Not joined to your nests yet. More waystations between here and there would link it up.</p>';
  const fade = s.fades == null ? '' : `<p class="note${s.fades < 3 * 86400e3 ? ' alarm-note' : ''}">Fades in ${timeLeft(s.fades)} if no birds rest here.</p>`;
  return `<div class="head" style="--c:${TEAMS[p.team].color}"><h2>${name}</h2><p>${metres(distance(from, s))} ${dirTo(from, s)} of ${S.pos ? 'you' : 'your nest'}</p></div>
    <div class="stats"><div><b>${n && !s.out ? mins(flightMinutes(p, n, s) / speed()) : 'No route'}</b><small>${n && !s.out ? `from ${esc(nestName(n, p.nests.indexOf(n)))}` : 'from your nests'}</small></div><div><b>${joins}</b><small>link${joins === 1 ? '' : 's'}</small></div></div>
    ${state}${fade}${S.structs[s.id] ? '' : '<p class="note">You only know the route here. To see what\'s around it, walk there or send a scout.</p>'}${guideRow({ name, lat: s.lat, lng: s.lng })}`;
}
function flagSheet() {
  const x = S.sheet, on = guidingTo(x);
  return `<div class="head" style="--c:#2f8a3a"><h2>${esc(x.name || 'Your flag')}</h2><p>${S.pos ? `${metres(distance(S.pos, x))} ${dirTo(S.pos, x)} of you` : 'Waiting to find out where you are'}</p></div>
  <p class="note">${on ? 'The gold arrow on the normal map points here.' : 'Get a gold arrow that points here while you walk. Only you can see the flag.'}</p>${guideRow({ id: x.id, name: x.name, lat: x.lat, lng: x.lng }) || '<p class="note">You\'re already here.</p>'}`;
}
const GUIDE_NAME = { waystation: 'Waystation spot', secret: 'Secret waystation spot', tower: 'Watchtower spot', banner: 'Banner spot' };
let guidePin = null, guideCheck = 0, guideBad = 0;
const guiding = (kind, s) => { const g = S.settings.guide; return !!g && g.kind === kind && distance(g, s) < 30; };
function setGuide(kind, s) {
  S.settings.guide = s ? { kind, lat: s.lat, lng: s.lng, ring: s.ring, ids: s.covers?.map((o) => o.id), ...(kind === 'place' ? { type: s.type, id: s.id, name: s.name, ...(s.king ? { king: s.king } : {}) } : {}) } : null; saveSettings();
  guideCheck = now(); guideBad = 0; guideTick();
  if (inTown()) overview.refresh(townData());
}
function startGuide(kind, s) {
  overview.close(); if (S.sheet) closeSheet(); if (S.nv) { closeNestView(); setTab('map'); } setGuide(kind, s); $('#centreBtn')?.click();
  toast('Follow the gold arrow. It points straight there, so pick your own safe way round.');
}
// Can you still build there, and would it still do what it was planned for?
function guideStillGood(g) {
  const p = me();
  if (isWay(g.kind)) return !S.settings.plan || S.settings.plan.grow ? !areaClash(g.kind, p.team, g, structList()) && wayLinks({ ...p, nests: realNests(p) }, planAll(p, g.kind), g, now()) : spotsFor(g.kind).some((s) => inWindow(s, g) || inWindow(g, s));
  if (!planSpots(g.kind, p)(g)) return false;
  if (g.kind === 'tower') return (g.ids || []).some((id) => outpostView(id)?.team === p.team);
  const G = plainGround(p).ground, x = G.tryPush(g, p.team); return G.canPlant(g, p.team) && (x.joins.length > 1 || x.won.size > 0);
}
// The building or nest you were being guided to isn't there any more. Two looks in a row, once that square has loaded, as it may only have been slow to arrive.
let guideGone = 0;
function guideLost(g) {
  const p = me(); if (g?.kind !== 'place' || !p) return false;
  if (g.type === 'nest') { const n = p.nests.find((x) => x.id === g.id); if (n) { g.lat = n.lat; g.lng = n.lng; g.name = nestRef(p, n).name; return false; } } // a camp can move
  else if (g.type !== 'struct' || structOf(g.id) || !S.store.cellsReady([cellOf(g.lat, g.lng)]) || S.store.knows?.(cellOf(g.lat, g.lng)) === false) { guideGone = 0; return false; }
  else if (!guideGone || now() - guideGone < 3000) { guideGone ||= now(); return false; }
  guideGone = 0; setGuide(null);
  const say = `${g.name || 'The place you were heading for'} isn't there any more, so your guide has stopped.`;
  log(say, true); pop({ title: 'Guide stopped', sub: say, icon: '🧭' }); return true;
}
function guideTick() {
  if (guideMob() || guideLost(S.settings.guide)) return;
  const g = S.settings.guide, bar = $('#guide'), mob = g?.type === 'mob' && foeAt(me(), kingOf(me(), g.king), g.id), on = !!g && !!S.pos && !!me();
  bar.hidden = !on; $('#compass').classList.toggle('guided', on); map.setGuide(on ? g.ring : null);
  if (!on) { guidePin?.remove(); guidePin = null; return; }
  if (!guidePin) guidePin = map.marker([g.lat, g.lng], { html: `<span class="guide-pin">${guidePinSvg()}</span>`, className: 'mk-guide' }); else guidePin.setLatLng([g.lat, g.lng]);
  const d = distance(S.pos, g), place = g.kind === 'place', here = place ? d <= placeNear(g) : inWindow(g, S.pos), way = bearingTo(S.pos, g);
  if (here && place && !g.type) { const n = g.name; setGuide(null); if (navigator.userActivation?.hasBeenActive) navigator.vibrate?.(200); return toast(n ? `You've arrived at ${n}.` : "You've reached your flag."); }
  bar.classList.toggle('here', here);
  bar.querySelector('b').textContent = here ? "You're here!" : place ? g.name || 'Your flag' : GUIDE_NAME[g.kind];
  bar.querySelector('small').textContent = here ? (place ? `${g.name}${mob ? ` · ${mobCount(mob)}` : ''}` : 'Build in the green area') : `${metres(d)} ${dirTo(S.pos, g)}${mob ? ` · ${mobCount(mob)}` : ''}`;
  bar.querySelector('.go').hidden = !here; bar.querySelector('.go').textContent = g.type === 'mob' ? 'Fight' : place ? 'Open' : 'Build'; $('#guideArrow').style.display = here ? 'none' : '';
  $('#guideNeedle').setAttribute('transform', `rotate(${way.toFixed(1)} 17 17)`); guideTurn();
  if (here && !g.told) { g.told = true; saveSettings(); if (navigator.userActivation?.hasBeenActive) navigator.vibrate?.(200); toast(place ? `You've arrived at ${g.name}.` : "You're in the green area. Tap Build when you've found a good place."); }
  if (place) return; // it's wherever you said, whatever gets built there
  // Every few seconds, make sure nobody has built something that spoils it. Two bad looks in a row, once everything has loaded.
  if (now() - guideCheck < 5000 || !S.placesCentre || (S.store.cellsReady && !S.store.cellsReady([...planCells(me()), cellOf(g.lat, g.lng)].filter((c) => S.store.cells?.has(c))))) return;
  guideCheck = now(); guideBad = guideStillGood(g) ? 0 : guideBad + 1; if (guideBad < 2) return;
  const next = spotsFor(g.kind).sort((a, b) => distance(a, g) - distance(b, g))[0];
  setGuide(g.kind, next); toast(next ? "That spot doesn't work any more, so you're being guided to the next best one." : "That spot doesn't work any more, and there isn't another. Guide stopped.");
}
// The arrow on the bar points the right way however the map is turned.
function guideTurn() { const g = S.settings.guide; if (g && S.pos) $('#guideArrow').style.transform = `rotate(${(bearingTo(S.pos, g) - map.map.getBearing()).toFixed(1)}deg)`; }
map.map.on('rotate', guideTurn);
$('#guide').addEventListener('click', (e) => {
  const b = e.target.closest('[data-guide]'), g = S.settings.guide; if (!b || !g) return;
  if (b.dataset.guide === 'stop') { setGuide(null); return kingBarTick(); }
  if (g.type === 'mob') return openSheet('mob', { id: g.id, king: g.king }); // the arrow stays on until they're beaten
  if (g.kind === 'place') { setGuide(null); return g.type === 'roost' ? openSheet('roost', { id: g.id }) : g.type === 'struct' ? openSheet('struct', { id: g.id }) : g.type === 'nest' ? openNest(g.id) : openPlace({ k: 'o', id: g.id, n: g.name, lat: g.lat, lng: g.lng }); }
  openSheet('build', { bk: g.kind }); document.querySelector(`.build-row[data-k="${g.kind}"]`)?.scrollIntoView({ block: 'center' });
});
// You've built something: if it's what you were being guided to, that's done. Offer the next one.
function guideBuilt(kind) {
  if (isWay(kind) && S.settings.plan?.grow && inTown()) showPlan(true); // on to the next spot
  const g = S.settings.guide; if (!g || g.kind !== kind || !S.pos || !inWindow(g, S.pos)) return;
  setGuide(null);
  setTimeout(async () => {
    const left = spotsFor(kind).sort((a, b) => distance(a, S.pos) - distance(b, S.pos)), next = left[0];
    if (!next) { if (isWay(kind) && S.settings.plan && !S.settings.plan.grow) toast('That finishes your route. Your birds can fly all the way now.'); return; }
    const name = STRUCTS[kind].name.toLowerCase(), grow = isWay(kind) && S.settings.plan?.grow;
    if (await askChoice({ title: 'Built!', text: `${grow ? `Your birds can fly further now. Here's the next good spot${grow === 'any' ? '' : ' that way'}.` : isWay(kind) ? `${left.length} more ${name}${left.length === 1 ? '' : 's'} to finish your route.` : `There's another good ${name} spot.`} The nearest is ${metres(distance(next, S.pos))} ${dirTo(S.pos, next)}. Shall I guide you there?`, buttons: [{ label: 'Guide me', value: true, cls: 'go' }, { label: 'Not now', value: false }] })) startGuide(kind, next);
  }, 700);
}
// For the Build page: how this spot fits your plan.
function planHint(kind) {
  if (!S.pos) return '';
  const spots = spotsFor(kind); if (!spots.length) return '';
  const what = (s) => (kind === 'tower' ? `protects ${s.covers.length} outpost${s.covers.length === 1 ? '' : 's'}` : s.count ? `joins ${s.count} outposts together` : 'pushes a rival back'), i = spots.findIndex((s) => inWindow(s, S.pos));
  if (i >= 0) return isWay(kind) ? `✓ You're in the green area for spot ${i + 1} of your plan.` : `✓ Good spot: building here ${what(spots[i])}.`;
  const near = spots.map((s, k) => ({ s, k, d: distance(s, S.pos) })).sort((a, b) => a.d - b.d)[0], where = `${metres(near.d)} ${dirTo(S.pos, near.s)}`;
  return isWay(kind) ? `This spot isn't in your plan. Spot ${near.k + 1} is ${where}.` : `A good spot is ${where}: it ${what(near.s)}.`;
}
const views = makeViews({
  S, now, speed, birdStrength, homeBirds, intel, outpostView, canFlyFrom, groundFight, outpostGuard, attackNeeds, attackLevel, condFor: (p, nest, o) => (stepNow(p) ? null : condNow(o, now() + flightMinutes(p, nest, o) / speed() * 60e3, heading(nest, o), false)), helpStrength, towerHelpers, myOutposts, ratedAttacks, attacksOn, incoming,
  myStashes, findsText, convoyPlan, afarWhy, afarShare, afarPower, ground, earnsAt, mineCut, rateText, shareRoom, routeList, network: (p) => wayNetwork(p, freshRoutes(p), now()), joinAfar: (p, o) => !atOutpost(o) && !afarJoinWhy(p, o), helpOption, structs: structList, resName: RES_NAME,
  here: () => S.pos || me().nests[0], teamColor: (t) => TEAMS[t]?.color || '#333',
  mineRate: (p, o) => mineRate(p, o) * cutPay(p, o) * badgeBoost(p, o) * placeBoost(p, o) * rich(),
  wayPlan, wayKind, standAlone, aloneRange: () => joinedSources({ ...me(), nests: realNests(me()) }, planAll(me(), 'secret'), now()), growNest, nestLabel: (n) => nestName(n, me().nests.indexOf(n)), planReady: () => !S.store.cellsReady || S.store.cellsReady(planCells(me())), metres, costText, build: STRUCTS, thumb: (k) => buildThumbs()[k] || '', towerPlan, bannerPlan, guiding, goalNest, nestCount: (p) => realNests(p).length, towerRange: (s) => TOWER.range(s.level || 1), teamName: (t) => `the ${TEAMS[t]?.name || 'rival'} team`,
  circle: (c, r) => Array.from({ length: 49 }, (_, i) => { const a = (i / 48) * Math.PI * 2; return [c.lng + (Math.cos(a) * r) / (111320 * Math.cos((c.lat * Math.PI) / 180)), c.lat + (Math.sin(a) * r) / 110540]; }),
  lockedAt, lockWhy, esc, kingMap, dirTo, pigeonSvg: teamLogo('pigeon', 24), nestSvg: `<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">${TAB_ICON.nest}</svg>`,
  structIcon: { tower: '🗼', tree: '🌳', waystation: '🛖', post: '🔭', scout: '🔭', rookery: '🐦', fire: '🔥', table: '🐦', banner: '🚩' },
  resColor: { wood: '#a0612b', grain: '#c08a10', stone: '#64748b', diamonds: '#2b8fbf' },
  // Outposts on the town map. more: also ones a bit further off where you have birds or a badge.
  nearby: nearbyOutposts, dirPlaces, placeState, tagColour, tagIcon, mapTag: () => S.mapTag,
});
function nearbyOutposts(more) {
    const p = me(), at = S.pos || p.nests[0], out = [];
    for (const id of allOutpostIds()) { const o = outpostView(id); if (!o || o.lat == null) continue; const d = distance(o, at); if (d <= OV_RADIUS * 1.5 || (more && d <= 10000 && (o.birds?.[p.id] > 0 || p.badges?.[id]?.pts >= 1))) out.push(o); }
    return out;
}
const overview = new Overview($('#overview'), {
  view: S.settings.ovView, can: (id) => (id === 'king' ? !!mapEvent(me()) : viewOpen(id)),
  onView: (v) => { S.settings.ovView = v; saveSettings(); },
  getView: (id) => ({ view: views.view(id, me()), counts: views.counts(me()) }),
  onButton: (b) => openSheet(b.sheet, b.data),
  filters: S.settings.ovFilters,
  onFilters: (f) => { S.settings.ovFilters = f; saveSettings(); },
  onPick: (kind, id) => {
    // Cards open over the map. A nest fills the screen, but leaving it brings you back here.
    if (kind === 'outpost' && overview.view === 'tags' && !S.outposts[id] && me().badges?.[id]) return dirAct('dir-open', { dataset: { id } });
    if (kind === 'outpost') {
      const o = !outpostView(id) && (peekPlaces.get(id) || explored?.get(id)); // far off, but in view of a tower: bring its details in
      if (o) { S.places[id] = { ...o, look: o.look || (id.startsWith('grid-') ? 'wild' : 'banner') }; renderMarkers(); }
      openOutpost(id);
    }
    else if (kind === 'struct' && id.startsWith('sky:')) { const [, king, at] = id.split(/:(.*?):/); openSheet('flock', { id: at, king }); }
    else if (kind === 'struct' && id.startsWith('mob:')) { const [, king, at] = id.split(/:(.*?):/); openSheet('mob', { id: at, king }); }
    else if (kind === 'struct' && kingOf(me(), id)) openSheet('roost', { id });
    else if (kind === 'stop' || (kind === 'struct' && !structOf(id))) openSheet('stop', { id });
    else if (kind === 'struct') openSheet('struct', { id });
    else if (kind === 'old') { const o = explored?.get(id) || peekPlaces.get(id); if (!o) return; if (!explored?.get(id) || dbg('seeAll') && overview.view === 'all') return overview.onPick('outpost', id); if (overview.view === 'plan') return planTo(o); return openSheet('old', { id }); }
    else if (kind === 'nest' && overview.view === 'plan' && ['way', 'secret'].includes(S.settings.planKind) && realNests(me()).length > 1 && realNests(me()).some((n) => n.id === id)) { const n = realNests(me()).find((x) => x.id === id); return planTo({ lat: n.lat, lng: n.lng, name: nestName(n, me().nests.indexOf(n)), nest: n.id }); }
    else if (kind === 'nest') { closeSheet(); openNest(id); if (S.nv) S.nv.town = true; }
    else if (kind === 'scout') startRide(id);
    else if (kind === 'guide') { const g = S.settings.guide; if (g?.type === 'outpost' && outpostView(g.id)) openOutpost(g.id); else if (g?.type === 'struct' && structOf(g.id)) openSheet('struct', { id: g.id }); else if (g?.type === 'nest' && me().nests.some((n) => n.id === g.id)) { closeSheet(); openNest(g.id); if (S.nv) S.nv.town = true; } else if (g) openSheet('flag', { id: g.id, name: g.name, lat: g.lat, lng: g.lng }); }
    else if (kind === 'goal') {
      if (S.sheet) closeSheet();
      return planTo(id);
    } else if (kind === 'spot') { S.planSel = id; return overview.refresh(townData()); }
    else if (kind === 'pick') return pickForPlan(id);
    else if (kind === 'plan') {
      if (id.startsWith('king-')) {
        const k = mapEvent(me()), [what, at] = id.slice(5).split(/:(.*)/); if (!k) return;
        return what === 'visit' ? visitKing(k) : what === 'fight' ? openSheet('mob', { id: at, king: k.id }) : kbWalk(k, foeOf(k, at));
      }
      if (id === 'team-join') { S.settings.teamJoin = !S.settings.teamJoin; saveSettings(); return overview.refresh(townData()); }
      if (id === 'team-afar') { S.settings.teamAfar = !S.settings.teamAfar; saveSettings(); overview.refresh(townData()); return overview.fit(); }
      if (id === 'targets-afar') { S.settings.targetsAfar = !S.settings.targetsAfar; saveSettings(); return overview.refresh(townData()); }
      if (id === 'dir') return dirAct('dir');
      if (id === 'battles') return openBattles();
      if (id.startsWith('tag:')) { S.mapTag = id.slice(4) || null; overview.refresh(townData()); return overview.fit(); }
      if (id === 'now') return openSheet('build');
      if (id.startsWith('now-')) return buildNow(id.slice(4));
      if (id === 'menu' || id.startsWith('kind-')) { if (S.sheet) closeSheet(); S.settings.planKind = id === 'menu' ? null : PLANS[id.slice(5)]; saveSettings(); if (overview.view !== 'plan') overview.setView('plan'); return showPlan(true); }
      if (id === 'guide') { const k = Object.keys(PLANS).find((x) => PLANS[x] === S.settings.planKind), spots = spotsFor(k), s = spots[Math.min(S.planSel || 0, spots.length - 1)]; return s && startGuide(k, s); }
      if (id === 'unguide') { setGuide(null); return overview.refresh(townData()); }
      if (id === 'alone') { S.settings.planAlone = !standAlone('secret'); saveSettings(); return showPlan(); }
      if (id === 'clear' && !['way', 'secret'].includes(S.settings.planKind)) return setPicks([]);
      if (id.startsWith('grow-')) return setPlan({ grow: id.slice(5) });
      return setPlan(id === 'clear' ? null : { ...S.settings.plan, fast: id === 'fast' });
    }
    $('#sheet .panel').scrollTop = 0;
  },
  onMoved: () => peekMove(),
  // Held a finger on the map: a flag there. slip: how many metres a finger covers, for holding one on a nest.
  onHold: (at, slip) => {
    const p = me(), n = p.nests.find((x) => distance(x, at) <= slip), to = n ? { lat: n.lat, lng: n.lng, name: nestName(n, p.nests.indexOf(n)) } : at;
    if (S.sheet) closeSheet();
    openSheet('flag', to); overview.setFlag(to); navigator.vibrate?.(30);
  },
  onEmpty: (at) => {
    const kind = S.sheet?.kind, fog = at && overview.view === 'all' && !dbg('seeAll') && explored && !explored.has(at);
    if (fog && (!kind || kind === 'explore')) return openExplore(at); // tap the fog to send a scout there
    if (S.sheet) closeSheet();
  },
});
function townData() {
  const p = me(), here = S.pos || p.nests[0];
  const trails = p.trails || [];
  const spots = viewSpots(p), loaded = new Map(), ready = (x) => { const c = cellOf(x.lat, x.lng); if (!loaded.has(c)) loaded.set(c, S.store.cellsReady([c])); return loaded.get(c); };
  const about = (x) => distance(x, here) <= OV_RADIUS * 1.5 || trails.some((tr) => trailGap(tr, x).gap <= 0);
  const viewed = (x, size) => spots.some((v) => distance(v, x) <= size(v)) && ready(x); // only once we've heard who's there
  const live = (x) => about(x) || viewed(x, (v) => v.r), liveSquare = (x) => about(x) || viewed(x, fogR);
  const all = dbg('seeAll'), near = (x) => all || live(x) || x.owner === p.id || x.birds?.[p.id] > 0 || (x.kind === 'tree' && (x.stage || 1) >= TREE.stages); // your own things show wherever they are, and so do landmarks
  const outposts = [], shown = new Set();
  for (const id of allOutpostIds()) {
    const o = outpostView(id);
    if (!o || !near(o)) continue;
    const group = !o.owner ? 'pigeon' : o.owner === p.id ? 'mine' : o.team === p.team ? 'team' : 'enemy';
    shown.add(id); outposts.push({ id, lat: o.lat, lng: o.lng, res: o.res || 'grain', group, color: o.team ? TEAMS[o.team]?.color || PIGEON_COLOR : PIGEON_COLOR, count: !o.owner ? o.pigeons : (() => { const iv = intel(o, 'outpost'); return iv.fog ? '?' : stationedTotal(iv.snap ? { ...o, birds: iv.snap.birds || {} } : o); })() });
  }
  // Places you know in view of a tower or your birds, that nobody holds: they aren't in the shared world's records, so it's pigeons.
  for (const o of explored?.list() || []) if (!shown.has(o.id) && !about(o) && viewed(o, (v) => v.r)) { shown.add(o.id); outposts.push({ id: o.id, lat: o.lat, lng: o.lng, res: o.res, group: 'pigeon', color: PIGEON_COLOR, count: defaultPigeons(o.id) }); }
  const extra = []; // the same for everywhere on screen
  if (all && overview.map) {
    const b = overview.map.getBounds();
    for (const o of [...(explored?.list() || []), ...peekPlaces.values()]) if (!shown.has(o.id) && b.contains([o.lng, o.lat]) && ready(o)) { shown.add(o.id); extra.push({ id: o.id, lat: o.lat, lng: o.lng, res: o.res, group: 'pigeon', color: PIGEON_COLOR, count: defaultPigeons(o.id) }); }
  }
  const structs = structList().filter((x) => near(x) && (!all || seeHidden(x))).map((x) => ({ id: x.id, kind: x.kind, extra: all, lat: x.lat, lng: x.lng, color: TEAMS[x.team]?.color || '#333',
    badge: x.kind === 'tree' ? x.stage || 1 : x.kind === 'tower' || (all && (x.kind === 'ambush' || x.kind === 'rookery')) ? birdsAt(x) : '' }));
  for (const k of kingsNow(p)) structs.push({ id: k.id, kind: 'roost', extra: true, lat: k.lat, lng: k.lng, color: '#7c3aed', badge: roostAt(p, k.id) || '' }, ...foesOf(k).map((m) => ({ id: `mob:${k.id}:${m.id}`, kind: m.boss ? 'king' : m.guard ? 'guard' : 'mob', extra: true, lat: m.lat, lng: m.lng, color: m.boss ? '#b3202f' : PIGEON_COLOR, badge: m.left })));
  return {
    me: { lat: here.lat, lng: here.lng, color: TEAMS[p.team].color },
    nests: p.nests.map((n, i) => ({ id: n.id, lat: n.lat, lng: n.lng, name: esc(nestName(n, i)), color: TEAMS[p.team].color })),
    guide: S.settings.guide?.kind === 'place' ? { lat: S.settings.guide.lat, lng: S.settings.guide.lng } : null,
    outposts, extra, looking: !all || !peek.left ? '' : peek.slow ? 'slow, retrying…' : `${peek.left} area${peek.left > 1 ? 's' : ''} to check…`, structs, explored, noFog: all, live: liveSquare, liveSig: `${spots.map((v) => `${v.id}${v.r}${ready(v) ? 1 : 0}`).join()} ${viewCells(p).filter((c) => S.store.cellsReady([c])).length} ${here.lat.toFixed(3)} ${here.lng.toFixed(3)} ${trails.map((tr) => tr.id + Math.round(tr.d / 200) + tr.full).join()}`,
    old: (explored?.list() || []).filter((o) => !shown.has(o.id) && !live(o)), // found before, too far off to see now
    territory: territoryShapes(), ground: groundBar(p),
    range: joinedSources(p, routeList(), now()),
    trails, scouts: scoutSpots(p), flights: townFlights(p),
  };
}
// Compass: turns with the camera so the red needle always points north. Tap it to face north.
{
  const dial = $('#compassDial'); let shown = null;
  map.map.on('render', () => {
    const b = Math.round(map.map.getBearing() * 2) / 2;
    if (b !== shown) { shown = b; dial.style.transform = `rotate(${-b}deg)`; }
  });
  $('#compass').onclick = () => map.map.easeTo({ bearing: 0, duration: 500, ...(map.locked && map.lockAt ? { center: map.lockAt } : {}) });
}
// In the nest the menu becomes one big exit button back to the map
$('#nestExit').onclick = () => {
  const town = S.nv?.town;
  document.querySelector('.tabs .fan-map')?.click();
  if (town) { overview.show(); overview.refresh(townData()); }
};
$('#ovBtn').onclick = () => { if (!me()) return; closeSheet(); if (overview.view === 'danger') { overview.view = 'all'; overview.onView('all'); } overview.open(townData()); };
$('#ovClose').onclick = () => { overview.close(); closeSheet(); };
$('#closeSheet').onclick = closeSheet;

// ---------- when things go wrong ----------
// Show errors briefly, so they can be reported (once each).
const seenErr = new Set();
const showErr = (msg, stack) => { tester.oops(String(msg || ''), stack); msg = String(msg || '').slice(0, 140); if (!msg || seenErr.has(msg)) return; seenErr.add(msg); toast('Something went wrong: ' + msg); };
window.addEventListener('error', (e) => showErr(e.message, e.error?.stack));
window.addEventListener('unhandledrejection', (e) => showErr(e.reason?.message || e.reason, e.reason?.stack));
map.world.onError = (m) => showErr(m, 'map scenery');
map.onError = (m) => showErr(m, 'map');
// Phones can drop the map's graphics when memory runs low: the scenery freezes while labels keep moving.
// Save and reload if it doesn't come back by itself.
{
  const cv = map.map.getCanvas(); let back = null;
  cv.addEventListener('webglcontextlost', () => {
    tester.oops('The map stopped drawing (graphics memory lost)');
    toast('The map stopped drawing. Restarting it in a lighter mode…');
    savePlayer(true);
    // the phone ran out of graphics memory: come back without shadows and a little less sharp
    S.settings.shadows = false; saveSettings();
    try { localStorage.setItem('bt-lowgfx', '1'); } catch { /* */ }
    clearTimeout(back); back = setTimeout(() => { if (!S.taken) location.reload(); }, 2500);
  });
  let stalled = false;
  map.onStall = (msg) => {
    if (stalled) return; stalled = true;
    tester.oops('The map got stuck: ' + msg);
    savePlayer(true);
    // never restart over and over: if we already restarted in the last 3 minutes, just say what happened
    const last = Number(sessionStorage.getItem('bt-restarted') || 0);
    if (Date.now() - last < 180e3) { toast('The map got stuck (' + String(msg).slice(0, 100) + '). Try closing and reopening the game.'); return; }
    sessionStorage.setItem('bt-restarted', String(Date.now()));
    toast('The map got stuck (' + String(msg).slice(0, 100) + '). Restarting it…');
    setTimeout(() => { if (!S.taken) location.reload(); }, 3500);
  };
  cv.addEventListener('webglcontextrestored', () => { clearTimeout(back); if (!S.taken) location.reload(); });
}

// ---------- start ----------
function showOnboarding() {
  invites.onboard();
  const el = $('#onboard'); el.hidden = false;
  let team = null;
  el.querySelector('.teams').innerHTML = Object.entries(TEAMS).map(([k, t]) => `<button type="button" data-team="${k}" style="--c:${t.color}">${birdPic(k)}<span>${t.name}</span></button>`).join('');
  el.querySelector('.teams').onclick = (e) => {
    const b = e.target.closest('button[data-team]'); if (!b) return;
    team = b.dataset.team;
    el.querySelectorAll('.teams button').forEach((x) => x.classList.toggle('on', x === b));
  };
  $('#walkStart').checked = dbg('testWalk');
  $('#walkStart').closest('label').hidden = !testTools();
  $('#locate').onclick = () => {
    S.settings.testWalk = $('#walkStart').checked; saveSettings();
    if (!S.pos) locateSays('Finding you…');
    startGps();
  };
  if (S.pos) locateSays('Found you ✓');
  // Points at what's missing as well as saying it.
  const miss = (sel, say) => { const x = el.querySelector(sel); toast(say); x.scrollIntoView({ block: 'center' }); el.querySelectorAll('.miss').forEach((m) => m.classList.remove('miss')); void x.offsetWidth; x.classList.add('miss'); return false; };
  const ready = () => {
    if (!$('#name').value.trim()) return miss('#name', 'Pick a name first.');
    if (rude($('#name').value)) return miss('#name', 'Other players see your name, so please pick a different one.');
    if (!team) return miss('.teams', 'Pick a team.');
    return true;
  };
  // Explore first: close this screen and look around the map; a bar at the top builds the nest wherever you are.
  $('#exploreFirst').onclick = () => {
    if (!ready()) return;
    S.settings.testWalk = $('#walkStart').checked; saveSettings();
    if (!S.pos) startGps();
    el.hidden = true; $('#nestLater').hidden = false;
    toast('Have a look around. Build your nest when you get to the right spot.');
  };
  $('#nestHere').onclick = () => {
    if (!S.pos) { startGps(); return toast('Finding you… try again in a moment.'); }
    $('#onboardForm').requestSubmit();
  };
  $('#onboardForm').onsubmit = async (e) => {
    e.preventDefault();
    if (!ready()) return;
    const name = $('#name').value.trim();
    if (!S.pos) { miss('#locate', 'Finding you first, so your nest goes where you are. Then tap Build again.'); $('#locate').click(); return; }
    const id = S.store.shared ? S.store.uid : uid();
    const p = {
      id, name: name.slice(0, 20), team, created: now(), unl: freshUnlocks(), steps: freshSteps(),
      nests: [{ id: uid(), lat: S.pos.lat, lng: S.pos.lng, main: true, birds: START.birds, buildings: NEST_BUILDINGS(), level: 1 }],
      res: { wood: START.wood, grain: START.grain, stone: START.stone, gold: START.gold, diamonds: START.diamonds },
      flights: [], log: [{ at: now(), text: 'Welcome to Bird Teams! Walk to an outpost and attack the pigeons.' }],
    };
    S.players[id] = p; S.meId = id;
    try { localStorage.setItem('bt-me', id); } catch { /* */ }
    await S.store.savePlayer(p, publicCard(p));
    el.hidden = true; $('#nestLater').hidden = true;
    if (meMarker) { meMarker.remove(); meMarker = null; setPos(S.pos); }
    renderHud(); renderMarkers();
    toast(`Welcome to the ${TEAMS[team].name} team!`);
    invites.joined(p);
  };
}

// If a newer version has been published, load it (phones otherwise keep an old copy for a while).
async function checkForUpdate() {
  if (S.taken) return; // opening the game again here would take over from the other device
  try {
    const r = await fetch('version.json?t=' + Date.now(), { cache: 'no-store' });
    const { v } = await r.json();
    if (v > APP_VERSION && new URLSearchParams(location.search).get('v') !== String(v)) location.replace(location.pathname + '?v=' + v);
  } catch { /* offline: carry on */ }
}
checkForUpdate();
document.addEventListener('visibilitychange', () => { if (document.hidden) { savePlayer(true); if (explored?.timer) explored.save(); } else checkForUpdate(); });
window.addEventListener('pagehide', () => { savePlayer(true); if (explored?.timer) explored.save(); });

// Shared world: sign in first (Google, email link, or as a guest).
function showSignIn() {
  return new Promise((done) => {
    const el = $('#signin'); el.hidden = false;
    const busy = (on) => el.querySelectorAll('button').forEach((b) => { b.disabled = on; });
    const go = async (fn) => {
      busy(true);
      try { await fn(); el.hidden = true; done(); } catch (e) { toast('Sign-in failed: ' + (e.message || e.code)); } finally { busy(false); }
    };
    $('#siGoogle').onclick = () => go(() => S.store.signInGoogle());
    $('#siGuest').onclick = () => go(() => S.store.signInGuest());
    $('#siEmailShow').onclick = () => { $('#siEmailBox').hidden = false; $('#siEmail').focus(); };
    $('#siEmailSend').onclick = async () => {
      const email = $('#siEmail').value.trim();
      if (!/^\S+@\S+\.\S+$/.test(email)) return toast('Type your email address first.');
      busy(true);
      try { await S.store.sendEmailLink(email); $('#siEmailSend').textContent = 'Link sent. Check your email'; await linkSent(); } catch (e) { toast('Could not send the link: ' + (e.message || e.code)); }
      busy(false);
    };
  });
}
// Bring a solo save into the shared world the first time you sign in on this phone.
// Birds left at solo outposts come home, since those outposts don't exist in the shared world.
function soloSave() {
  try {
    const id = localStorage.getItem('bt-me'), all = JSON.parse(localStorage.getItem('bt-players') || '{}');
    const p = id && all[id]; if (!p || localStorage.getItem('bt-moved')) return null;
    const outs = JSON.parse(localStorage.getItem('bt-outposts') || '{}');
    normaliseNests(p);
    let away = 0;
    for (const o of Object.values(outs)) away += o.birds?.[id] || 0;
    for (const f of p.flights || []) away += f.count || 0;
    const main = p.nests.find((n) => n.main) || p.nests[0];
    if (main) main.birds += away;
    p.flights = []; delete p.watch; delete p.trees;
    return p;
  } catch { return null; }
}
// Squares on the map where I have birds or builds: keep listening to those, wherever I am.
function myCells() {
  const p = me(); if (!p) return [];
  const keep = new Set();
  for (const o of Object.values(S.outposts)) if (o.birds?.[p.id] || o.owner === p.id) keep.add(cellOf(o.lat, o.lng));
  for (const st of Object.values(S.structs)) if (st && (st.owner === p.id || st.birds?.[p.id])) keep.add(cellOf(st.lat, st.lng));
  for (const f of p.flights || []) if (f.to) keep.add(cellOf(f.to.lat, f.to.lng));
  return [...keep];
}
// Load the public cards (name, team, level) of other players who own or defend things nearby.
function wantCards() {
  const ids = new Set();
  for (const o of Object.values(S.outposts)) { if (o.owner) ids.add(o.owner); for (const k of Object.keys(o.birds || {})) ids.add(k); }
  for (const st of Object.values(S.structs)) { if (st?.owner) ids.add(st.owner); for (const k of Object.keys(st?.birds || {})) ids.add(k); }
  S.store.needCards([...ids]);
}

async function main() {
  try { S.meId = localStorage.getItem('bt-me'); } catch { /* */ }
  let first = true;
  S.store.onSky(gotSky);
  S.store.onTaken?.(() => { S.taken = true; clearTimeout(saveTimer); saveTimer = null; $('#taken').hidden = false; });
  S.store.onMail((m) => { if (m?.link) link.read(m); else if (!me()) (S.mailWaiting ||= []).push(m); else if (m?.friend) invites.read(m); else readMail(m); });
  try {
    await S.store.start(
      (players) => {
        // keep our own unsaved progress (mines tick locally between saves)
        const mine = S.players[S.meId];
        for (const x of Object.values(players)) normaliseNests(x);
        S.players = players;
        if (mine && players[S.meId]) S.players[S.meId] = mergeMe(mine, players[S.meId]);
        else if (mine && !first) S.players[S.meId] = mine;
        first = false;
        npcs.addCards();
        renderMarkers(); renderHud();
      },
      (outposts) => { for (const o of Object.values(outposts)) if (o?.owner) o.kind = 'mine'; S.outposts = outposts; peekDraw(); wantCards(); npcs.addCards(); renderMarkers(); if (S.sheet) refreshSheet(); },
      (structs) => { S.structs = structs || {}; S.structsLoaded = true; wantCards(); npcs.addCards(); renderMarkers(); if (S.sheet) refreshSheet(); },
    );
    if (S.store.shared) {
      if (S.store.linkError) toast('That sign-in link did not work: ' + (S.store.linkError.message || S.store.linkError.code));
      if (!S.store.uid) { await setup.arrive(); invites.signIn(); await showSignIn(); }
      S.meId = S.store.uid;
      if (!me()) await tester.hello(); // before the phone asks for anything
      link.start(); $('#linkFirst').hidden = false;
      map.setLocked(!dbg('freeCam'), true); openOnNest(); startGps();
      if (!me()) {
        const old = soloSave();
        if (old) {
          old.id = S.meId; S.players[S.meId] = old;
          await S.store.savePlayer(old, publicCard(old));
          try { localStorage.setItem('bt-moved', '1'); } catch { /* */ }
          toast('Your solo progress has moved into the shared world. Birds left at outposts have come home.');
        }
      }
      // Watch the squares where my birds and builds are. Old ones with nothing of mine left in them are forgotten once they've loaded (settleIn).
      const p = me();
      if (p) {
        const keep = new Set(myCells());
        p.watch = { ...(p.watch || {}) };
        // Squares used to be forgotten too soon. Find any outposts you sent birds to that are missing from the list, if you've explored there.
        if (!p.watchMended) for (const id of Object.keys(p.postFrom || {})) { const o = startExploring()?.get(id); if (o) keep.add(cellOf(o.lat, o.lng)); }
        p.watchMended = true;
        for (const c of keep) p.watch[c] ||= now();
        syncWatch(p);
      }
    } else S.store.setMe(S.meId);
  } catch (e) {
    toast('Could not connect to the shared world: ' + e.message);
  }
  noteAway(S.players[S.meId]?.paidAt); // before the time away is paid for and its battles come in
  for (const m of S.mailWaiting || []) if (m.friend) invites.read(m); else readMail(m);
  S.mailWaiting = null;
  if (!me()) showOnboarding();
  else { renderHud(); openOnNest(); startGps(); }
  setInterval(tick, 1000);
  tester.start();
}

// Another player may have raided us: their change to our record wins for resources and home birds.
function mergeMe(local, remote) {
  if (remote.log?.[0]?.at > (local.log?.[0]?.at || 0) && remote.log[0].text !== local.log?.[0]?.text) {
    toast(remote.log[0].text);
    return { ...local, res: remote.res, nests: remote.nests, secrets: remote.secrets, log: remote.log };
  }
  return local;
}

// ---------- while you were away ----------
// What changed since you last played (an hour or more ago), shown once everything that happened has been worked out.
const AWAY = { least: 3600e3, wait: 8000 };
let awayFrom = null;
function noteAway(since, had = null) { // had: what you had then, if the game was open behind other apps and may have been earning since
  const p = me(); if (!p || !since || Date.now() - since < AWAY.least || awayFrom) return;
  awayFrom = { since, news: [], res: had?.res || { ...p.res }, lost: had?.lost ?? (p.stats?.birdsLost || 0) };
  setTimeout(showAway, AWAY.wait);
}
function showAway() {
  const a = awayFrom, p = me(); if (!a || !p) { awayFrom = null; return; }
  if (document.hidden) return setTimeout(showAway, 3000); // keep it for when you're looking
  if (!settledIn) return setTimeout(showAway, 3000); // your mines haven't been paid for it yet
  if (popQueue.length || document.querySelector('.ask, .lvlup') || S.sheet || S.nv || S.prof || S.exp || inTown()) return setTimeout(showAway, 3000); // wait until you're back at the map
  awayFrom = null;
  const got = RESOURCES.map((k) => [k, Math.floor((p.res[k] || 0) - (a.res[k] || 0))]).filter(([, v]) => v > 0);
  const fights = (p.raids || []).filter((x) => x.at >= a.since), won = fights.filter(battleWon).length, gone = fights.filter((x) => !x.out && x.res === 'lost' && !x.amb);
  const lost = Math.max(0, (p.stats?.birdsLost || 0) - a.lost), full = fullStashes(p);
  const inc = incoming(), lapse = p.daily?.off ? null : streakLapse(p.streak, today()), news = a.news.slice(-3), more = a.news.length - news.length;
  if (!got.length && !fights.length && !lost && !inc.length && !lapse && !news.length) return;
  const row = (icon, text, act = '') => `<${act ? `button data-go="${act}"` : 'div'} class="aw-row"><span class="ui-ic">${icon}</span><span>${text}</span>${act ? '<i>›</i>' : ''}</${act ? 'button' : 'div'}>`;
  const box = document.createElement('div'); box.className = 'ask away';
  box.innerHTML = `<div class="ask-card" role="dialog" aria-modal="true" aria-labelledby="awT"><h2 id="awT">While you were away</h2><p>You were gone for ${timeLeft(Date.now() - a.since)}.</p>
    ${got.length ? `<div class="aw-got">${got.map(([k, v]) => `<span>${resIcon(k, 26)}<b>+${fmt(v)}</b></span>`).join('')}</div>` : ''}
    ${fights.length ? row('⚔️', `<b>${fights.length} battle${fights.length === 1 ? '' : 's'}</b><small>${won} won, ${fights.length - won} lost${lost ? `. You lost ${lost} bird${lost === 1 ? '' : 's'}` : ''}</small>`, 'battles') : lost ? row('🕊️', `<b>You lost ${lost} bird${lost === 1 ? '' : 's'}</b>`, 'journal') : ''}
    ${gone.length ? row('🚩', `<b>${gone.length} place${gone.length === 1 ? '' : 's'} taken from you</b><small>${gone.slice(0, 3).map((x) => esc(x.name)).join(', ')}${gone.length > 3 ? ` and ${gone.length - 3} more` : ''}</small>`, 'battles') : ''}
    ${full ? row('📦', `<b>${typeof full === 'number' ? `${full} full stash${full === 1 ? '' : 'es'}` : 'A stash is full'}</b><small>Send a convoy to bring it home</small>`, 'convoys') : ''}
    ${inc.length ? row('🛡️', `<b>${inc.length} attack${inc.length === 1 ? '' : 's'} on the way</b><small>${inc.length === 1 ? 'It lands' : 'The first lands'} in ${timeLeft(inc[0].at - now())}. Tap to defend</small>`, 'defence') : ''}
    ${lapse ? row('🔥', `<b>Your ${lapse.count} day streak has ended</b><small>Keep it for ${costText({ diamonds: lapse.cost })}, today only</small>`, 'streak') : ''}
    ${news.map((x, i) => row(x.icon || '⭐', `<b>${esc(x.title)}</b>${x.sub ? `<small>${esc(x.sub)}</small>` : ''}`, x.tap ? `news${i}` : '')).join('')}
    ${more > 0 ? row('📖', `<b>${more} more thing${more === 1 ? '' : 's'}</b><small>See the Journal</small>`, 'journal') : ''}
    <button class="go" data-go="">Carry on</button></div>`;
  box.addEventListener('click', (e) => {
    const b = e.target.closest('[data-go]'); if (!b && e.target !== box) return;
    box.remove(); const go = b?.dataset.go;
    if (go?.startsWith('news')) { try { news[go.slice(4)].tap(); } catch { /* it may have gone */ } }
    else if (go === 'defence') openSheet('defence'); else if (go === 'streak') keepStreak();
    else if (go === 'battles') openBattles(); else if (go === 'journal') openSheet('journal'); else if (go === 'convoys') openSheet('birds', { tab: 'convoys' });
  });
  document.body.appendChild(box); box.querySelector('.go').focus();
}
let hidAt = 0, hidWith = null;
document.addEventListener('visibilitychange', () => { if (document.hidden) { const p = me(); hidAt = Date.now(); hidWith = p && settledIn ? { res: { ...p.res }, lost: p.stats?.birdsLost || 0 } : null; } else { noteAway(hidAt, hidWith); hidAt = 0; } });

startSounds(() => S.settings.sound !== false);
drawEmoji(); // the game's own drawings instead of the phone's emoji
main();
