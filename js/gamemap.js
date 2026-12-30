// The game map: a tilted 3D map with game colours, built on MapLibre and free OpenFreeMap tiles.
import { World3D, REF_ZOOM } from './models.js?v=329';
import { GROUND_TILES, groundTile, townLayers, fieldEdge, roadLayers, snowGround, plainGround } from './ground.js?v=329';
import { trailLayers, trailFeatures } from './trails.js?v=329';
// It offers a few simple calls so the rest of the game doesn't need to know about MapLibre.

// A bright, cheery pastel palette: fresh green grass, sunny paths, buttery fields and clear turquoise water.
const C = {
  ground: '#b8de8e', grass: '#aadc86', wood: '#86c46e', park: '#9fd97f', farm: '#f6d88e',
  water: '#7fd0e0', waterEdge: '#effbf9', road: '#f6e3b6', roadEdge: '#dcb67a', path: '#f7dfa6', pathEdge: '#d9b478',
  building: '#fff4e2', buildingTop: '#fdebd0', rail: '#c9a684', sand: '#fde9b2',
};

// Closer in than this, buildings are drawn by the game itself, with sloping roofs.
const HOUSE_ZOOM = 15;
// How long placing scenery may hold up each frame (see scatter).
const SLICE_MS = 5;
// Further out than this the map's own water is used: rounding off whole oceans would be far too much work.
const SOFT_ZOOM = 13;
const WALL_H = ['max', 4, ['*', 0.55, ['min', ['coalesce', ['get', 'render_height'], 6], 24]]];

const farNames = (id, classes, minzoom, maxzoom, size) => ({
  id, type: 'symbol', source: 'omt', 'source-layer': 'place', minzoom, maxzoom, filter: ['in', ['get', 'class'], ['literal', classes]],
  layout: { 'text-field': ['coalesce', ['get', 'name:en'], ['get', 'name:latin'], ['get', 'name']], 'text-font': ['Noto Sans Bold'], 'text-size': size, 'text-max-width': 8, 'symbol-sort-key': ['coalesce', ['get', 'rank'], 99] },
  paint: { 'text-color': '#4a3420', 'text-halo-color': '#fff8e6', 'text-halo-width': 1.6 },
});
const STYLE = {
  version: 8,
  glyphs: 'https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf',
  sky: { 'sky-color': '#a8dcf2', 'horizon-color': '#fff4dc', 'fog-color': '#fff1d6', 'sky-horizon-blend': 0.6, 'horizon-fog-blend': 0.7, 'fog-ground-blend': 0.5 },
  sources: {
    omt: { type: 'vector', url: 'https://tiles.openfreemap.org/planet', attribution: '© OpenFreeMap © OpenMapTiles © OpenStreetMap contributors' },
    'water-soft': { type: 'geojson', data: { type: 'FeatureCollection', features: [] }, buffer: 0, tolerance: 0.1 },
    'water-soft-edge': { type: 'geojson', data: { type: 'FeatureCollection', features: [] }, buffer: 0, tolerance: 0.1 },
    territory: { type: 'geojson', data: { type: 'FeatureCollection', features: [] } },
    guide: { type: 'geojson', data: { type: 'FeatureCollection', features: [] } },
  },
  layers: [
    { id: 'bg', type: 'background', paint: { 'background-pattern': 'grass' } },
    { id: 'landcover', type: 'fill', source: 'omt', 'source-layer': 'landcover', filter: ['!', ['in', ['get', 'class'], ['literal', ['grass', 'wood', 'farmland']]]], // the rest have a picture (below)
      paint: { 'fill-color': ['match', ['get', 'class'], 'wood', C.wood, 'grass', C.grass, 'farmland', C.farm, 'sand', C.sand, 'wetland', '#a3d9c0', C.grass] } },
    { id: 'landcover-grass', type: 'fill', source: 'omt', 'source-layer': 'landcover', filter: ['in', ['get', 'class'], ['literal', ['grass', 'wood', 'farmland']]],
      paint: { 'fill-pattern': ['match', ['get', 'class'], 'wood', 'forest', 'farmland', 'wheat', 'grass'] } },
    { id: 'landuse', type: 'fill', source: 'omt', 'source-layer': 'landuse',
      paint: { 'fill-color': ['match', ['get', 'class'], 'residential', '#f9e3b2', 'commercial', '#f8dcbc', 'retail', '#f8dcbc', 'industrial', '#e9ddc6', 'cemetery', '#a6d68a', 'pitch', '#a8de7c', 'school', '#fbe4ba', '#bde09a'], 'fill-opacity': 0.7 } },
    fieldEdge, ...townLayers,
    { id: 'park', type: 'fill', source: 'omt', 'source-layer': 'park', paint: { 'fill-pattern': 'lawn' } },
    // Snow lying on the grass and parks (set by sky.js).
    { id: 'snow', type: 'background', paint: { 'background-color': '#f3f6f9', 'background-opacity': 0 } },
    // The map's own water has hard straight edges. It's hidden once our rounded copy (below) is ready.
    { id: 'water', type: 'fill', source: 'omt', 'source-layer': 'water', paint: { 'fill-pattern': 'water-anim', 'fill-opacity': 1 } },
    { id: 'water-soft', type: 'fill', source: 'water-soft', minzoom: SOFT_ZOOM, paint: { 'fill-pattern': 'water-anim', 'fill-antialias': true } },
    // a pale band of foam where water meets land
    { id: 'water-foam', type: 'line', source: 'water-soft-edge', minzoom: SOFT_ZOOM, layout: { 'line-join': 'round', 'line-cap': 'round' }, paint: { 'line-color': C.waterEdge, 'line-width': ['interpolate', ['linear'], ['zoom'], 13, 1, 16, 3, 18, 7], 'line-blur': ['interpolate', ['linear'], ['zoom'], 13, 0.5, 18, 2.5], 'line-opacity': 0.85 } },
    { id: 'waterway', type: 'line', source: 'omt', 'source-layer': 'waterway', paint: { 'line-pattern': 'water-anim', 'line-width': ['interpolate', ['linear'], ['zoom'], 12, 1, 18, 8] } },
    ...roadLayers(C),
    { id: 'rail', type: 'line', source: 'omt', 'source-layer': 'transportation', filter: ['in', ['get', 'class'], ['literal', ['rail', 'transit']]],
      paint: { 'line-color': C.rail, 'line-width': 2, 'line-dasharray': [3, 2] } },
    { id: 'buildings', type: 'fill-extrusion', source: 'omt', 'source-layer': 'building', minzoom: 14, maxzoom: HOUSE_ZOOM,
      paint: {
        'fill-extrusion-pattern': 'wall',
        'fill-extrusion-height': WALL_H,
        'fill-extrusion-base': 0,
        'fill-extrusion-opacity': 1,
      } },
    { id: 'roofs', type: 'fill-extrusion', source: 'omt', 'source-layer': 'building', minzoom: 14, maxzoom: HOUSE_ZOOM,
      paint: {
        'fill-extrusion-color': ['match', ['%', ['floor', ['/', ['to-number', ['id'], 0], 10]], 6],
          0, '#dc866a', 1, '#cf9a6a', 2, '#c97a5e', 3, '#e09c74', 4, '#94a7b5', '#abae86'],
        'fill-extrusion-base': WALL_H,
        'fill-extrusion-height': ['+', WALL_H, 1.6],
        'fill-extrusion-opacity': 1,
      } },
    { id: 'guide-fill', type: 'fill', source: 'guide', paint: { 'fill-color': '#2f8a3a', 'fill-opacity': 0.3 } },
    { id: 'guide-line', type: 'line', source: 'guide', paint: { 'line-color': '#1f7a33', 'line-width': 4, 'line-dasharray': [2, 1.5] } },
    // Time of day and weather: a see-through colour over the map (set by sky.js).
    { id: 'tint', type: 'background', paint: { 'background-color': '#000000', 'background-opacity': 0 } },
    // Team territory (territory.js): a wash of team colour, a band and a strong line just inside its edge, so both sides show
    // where two teams meet, and a thin pale line between them. Above the tint, so night and bad weather don't hide it (see setGround).
    { id: 'territory-fill', type: 'fill', source: 'territory', paint: { 'fill-color': ['get', 'color'], 'fill-opacity': ['*', 0.2, ['get', 'k']] } },
    { id: 'territory-band', type: 'line', source: 'territory', layout: { 'line-join': 'round' }, paint: { 'line-color': ['get', 'color'], 'line-width': 12, 'line-offset': 6, 'line-opacity': 0.28 } },
    { id: 'territory-line', type: 'line', source: 'territory', layout: { 'line-join': 'round' }, paint: { 'line-color': ['get', 'color'], 'line-width': 4, 'line-offset': 2.4, 'line-opacity': 0.95 } },
    { id: 'territory-edge', type: 'line', source: 'territory', layout: { 'line-join': 'round' }, paint: { 'line-color': '#fff6dc', 'line-width': 1.6, 'line-opacity': 0.8 } },
    // Borders and names for finding your way when zoomed far out. Only the free camera (a testing option) gets that far.
    { id: 'far-border', type: 'line', source: 'omt', 'source-layer': 'boundary', maxzoom: 11, filter: ['all', ['==', ['get', 'admin_level'], 2], ['!=', ['get', 'maritime'], 1]],
      layout: { 'line-join': 'round' }, paint: { 'line-color': '#8a5a3c', 'line-width': 1.6, 'line-opacity': 0.7, 'line-dasharray': [3, 2] } },
    farNames('far-town', ['city', 'town'], 5, 12, 13),
    farNames('far-country', ['country'], 0, 8, 15),
    ...trailLayers('trails'),
    { id: 'flights', type: 'line', source: 'flights', layout: { 'line-cap': 'round' },
      paint: { 'line-color': ['get', 'color'], 'line-width': 4, 'line-dasharray': [0.2, 2] } },
    { id: 'range-fill', type: 'fill', source: 'range', paint: { 'fill-color': ['get', 'color'], 'fill-opacity': 0.1 } },
    { id: 'range-line', type: 'line', source: 'range', paint: { 'line-color': ['get', 'color'], 'line-width': 2.5, 'line-opacity': 0.6 } },
  ],
};
const EMPTY = { type: 'FeatureCollection', features: [] };
STYLE.sources.flights = { type: 'geojson', data: EMPTY };
STYLE.sources.trails = { type: 'geojson', data: EMPTY };
STYLE.sources.range = { type: 'geojson', data: EMPTY };
function circle(lat, lng, metres, steps = 48) {
  const coords = [];
  for (let i = 0; i <= steps; i++) {
    const a = (i / steps) * 2 * Math.PI;
    const dLat = (metres / 111320) * Math.cos(a);
    const dLng = (metres / (111320 * Math.cos((lat * Math.PI) / 180))) * Math.sin(a);
    coords.push([lng + dLng, lat + dLat]);
  }
  return coords;
}

// Little textures, drawn once: grass with tufts and flowers, a darker forest floor, a lawn, and a wall with windows.
function rand(seed) { let x = seed; return () => ((x = (x * 16807) % 2147483647) / 2147483647); }
// Moving water: little wave marks that drift and sparkle. 24 frames, swapped a few times a second.
const WATER_FRAMES = 24;
function waterFrame(f) {
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const g = c.getContext('2d'), r = rand(4242), ph = (f / WATER_FRAMES) * Math.PI * 2;
  g.fillStyle = C.water; g.fillRect(0, 0, 64, 64);
  // soft darker bands that roll slowly
  for (let y = 0; y < 64; y += 16) {
    g.fillStyle = 'rgba(40,90,100,0.10)';
    g.beginPath();
    for (let x = 0; x <= 64; x += 4) g.lineTo(x, y + 6 + Math.sin((x / 64) * Math.PI * 2 + ph) * 2.5);
    for (let x = 64; x >= 0; x -= 4) g.lineTo(x, y + 11 + Math.sin((x / 64) * Math.PI * 2 + ph) * 2.5);
    g.fill();
  }
  // white wave marks: each fades in and out at its own time and drifts sideways, wrapping round the tile
  g.lineCap = 'round';
  for (let i = 0; i < 9; i++) {
    const x0 = r() * 64, y0 = r() * 64, off = r() * Math.PI * 2, len = 6 + r() * 6;
    const a = Math.max(0, Math.sin(ph + off));
    if (a < 0.05) continue;
    const dx = Math.sin(ph + off) * 3;
    g.strokeStyle = `rgba(235,244,240,${(0.55 * a).toFixed(2)})`; g.lineWidth = 1.4;
    for (const wx of [-64, 0, 64]) for (const wy of [-64, 0, 64]) {
      const x = x0 + dx + wx, y = y0 + wy;
      if (x < -16 || x > 80 || y < -8 || y > 72) continue;
      g.beginPath(); g.moveTo(x, y);
      g.quadraticCurveTo(x + len / 4, y - 2.2, x + len / 2, y); g.quadraticCurveTo(x + (3 * len) / 4, y + 2.2, x + len, y);
      g.stroke();
    }
  }
  return g.getImageData(0, 0, 64, 64);
}

function pattern(name) {
  const size = 32;
  const c = document.createElement('canvas'); c.width = c.height = size;
  const g = c.getContext('2d');
  if (name === 'wall') {
    g.fillStyle = '#f3e8d2'; g.fillRect(0, 0, 32, 32);
    g.fillStyle = '#dccaa6'; g.fillRect(0, 30, 32, 2);
    for (const x of [5, 19]) {
      g.fillStyle = '#8a6a4a'; g.fillRect(x - 1, 8, 10, 14);
      g.fillStyle = '#9fd0ea'; g.fillRect(x, 9, 8, 12);
      g.fillStyle = '#d8eef8'; g.fillRect(x, 9, 3, 12);
      g.fillStyle = '#8a6a4a'; g.fillRect(x, 14.5, 8, 1);
    }
  }
  return g.getImageData(0, 0, size, size);
}

const LOCK_MIN_ZOOM = 16, LOCK_MAX_ZOOM = 18.5, LOCK_MIN_PITCH = 40, LOCK_MAX_PITCH = 72; // keeps the far-off map out of view, so less has to load
const WIDE_MIN_ZOOM = 1;
const widePitch = (z) => 65 * Math.min(1, Math.max(0, (z - 8) / 5.5));
const PET_ZOOM = 15.4, PET_HOUSES = 860, PET_HAZE = 745; // while your own bird is up looking round: how far out, how far houses are drawn, and where the mist closes in (metres)
const RIDE_MAX_ZOOM = 17.6; // flying with a scout: any closer and the bird, up in the air, leaves the top of the screen
// Like other walk-around map games, zoom and tilt go together: zoomed out you look down on the map,
// zoomed in the camera drops lower towards the horizon.
// Most of the tilt comes in the last part of zooming in, so close up you see along the street to the sky.
const pitchForZoom = (z) => {
  const k = (Math.min(LOCK_MAX_ZOOM, Math.max(LOCK_MIN_ZOOM, z)) - LOCK_MIN_ZOOM) / (LOCK_MAX_ZOOM - LOCK_MIN_ZOOM);
  return LOCK_MIN_PITCH + k ** 1.4 * (LOCK_MAX_PITCH - LOCK_MIN_PITCH);
};
// You stand a little below the middle of the screen, so you see more of what's ahead.
// You stand a little below the middle of the screen, lower still when zoomed in, so you see further ahead.
const lockPadding = (z = LOCK_MIN_ZOOM) => {
  const k = (Math.min(LOCK_MAX_ZOOM, Math.max(LOCK_MIN_ZOOM, z)) - LOCK_MIN_ZOOM) / (LOCK_MAX_ZOOM - LOCK_MIN_ZOOM);
  return { top: Math.round(innerHeight * (0.22 + 0.16 * k ** 1.4)), bottom: 0, left: 0, right: 0 };
};
export class GameMap {
  // start: { lat, lng } to open on. Without one it opens on empty sea at 0, 0, behind the "Finding you" screen.
  constructor(el, start) {
    this.adrift = !start; // until setView puts the map somewhere real
    this.map = new maplibregl.Map({
      container: el, style: STYLE, center: start ? [start.lng, start.lat] : [0, 0], zoom: 16.5, pitch: 55, bearing: 0,
      maxPitch: 80, minZoom: 12, maxZoom: 18.5, attributionControl: { compact: true }, dragRotate: true, pitchWithRotate: true,
      // sharp enough; very sharp phone screens cost a lot to draw. After a graphics crash, a bit less sharp still.
      pixelRatio: Math.min(devicePixelRatio || 1, (() => { try { return localStorage.getItem('bt-lowgfx') ? 1.5 : 2; } catch { return 2; } })()),
    });
    // The map credits start folded away as a small "i": tap it to read them.
    this.map.once('load', () => this.map.getContainer().querySelector('.maplibregl-ctrl-attrib')?.classList.remove('maplibregl-compact-show'));
    // The map library keeps a list of jobs for each frame. If one job fails, or the list is started while
    // it's already being worked through, the library never marks it finished and the map stops drawing for
    // good ("Attempting to run(), but is already running"). Make it recover: skip a repeat start, and if
    // a job fails, finish the list, report the error once, and carry on with the next frame.
    {
      const q = this.map._renderTaskQueue;
      if (q && typeof q.run === 'function') {
        const run = q.run.bind(q);
        q.run = (t) => {
          if (q._currentlyRunning) return; // already working through it
          try { run(t); } catch (e) {
            q._currentlyRunning = false; q._cleared = false;
            if (!this.taskErr) { this.taskErr = true; console.error(e); this.onError?.('map job: ' + (e?.message || e)); }
          }
        };
      }
    }
    // Labels (bird counts, feathers, forage) move when the map is actually drawn, not before, so they can never
    // run ahead of the scenery or swing round on their own when drawing is slow.
    this.mks = new Set();
    {
      let camKey = '';
      this.map.on('render', () => {
        const t = this.map.transform;
        const k = [t.center.lng, t.center.lat, t.zoom, t.bearing, t.pitch, t.width, t.height, t.padding?.top].join();
        if (k === camKey) return;
        camKey = k;
        this.edges = null;
        for (const u of this.mks) u();
      });
    }
    // If frames get slow, lower the drawing quality step by step to keep the map moving.
    {
      let last = 0, slow = 0, n = 0, step = 0, coolUntil = 0;
      this.map.on('render', () => {
        const now = performance.now(), dt = now - last; last = now;
        if (document.hidden || this.world?.paused || dt > 1000 || now < coolUntil) return; // ignore pauses, the nest screen (the map barely draws then) and settling after a change
        n++; if (dt > 60) slow++;
        if (n < 40) return;
        if (slow > 24 && step < 3) {
          step++; coolUntil = now + 3000;
          if (step === 1) this.onSlow?.('shadows');
          if (step === 2) { plainGround(this.map); this.world.plain = true; } // plain: no grass by your feet either
          if (step === 2) this.map.setPixelRatio(Math.min(devicePixelRatio || 1, 1.5));
          if (step === 3) this.map.setPixelRatio(1);
        }
        n = 0; slow = 0;
      });
    }
    this.map.on('styleimagemissing', (e) => {
      if (this.map.hasImage(e.id)) return;
      if (e.id === 'wall') this.map.addImage(e.id, pattern(e.id));
      else if (GROUND_TILES.includes(e.id)) this.map.addImage(e.id, groundTile(e.id), { pixelRatio: 2 });
    });
    this.ready = new Promise((r) => this.map.once('load', r));
    // Animate the water by swapping its pattern a few times a second.
    const frames = Array.from({ length: WATER_FRAMES }, (_, i) => waterFrame(i));
    this.map.on('styleimagemissing', (e) => { if (e.id === 'water-anim' && !this.map.hasImage(e.id)) this.map.addImage(e.id, frames[0]); });
    let wf = 0;
    setInterval(() => {
      if (document.hidden || !this.map.hasImage('water-anim')) return;
      wf = (wf + 1) % WATER_FRAMES;
      this.map.updateImage('water-anim', frames[wf]);
    }, 140);
    this.world = new World3D(this.map);
    // Tap areas and badges follow the models' size; numbers and names hide when zoomed far out.
    const fit = () => {
      const z = this.map.getZoom(), k = 0.8 * 2 ** (z - REF_ZOOM);
      const c = this.map.getContainer();
      c.style.setProperty('--mk', k.toFixed(3));
      c.classList.toggle('far', z < 15.3);
    };
    this.map.on('zoom', fit); fit();
    // Trees and bushes in parks, woods and gardens, placed again whenever the map settles somewhere new.
    let last = '';
    this.map.on('idle', () => {
      const z = this.map.getZoom(), c = this.map.getCenter(), key = `${c.lng.toFixed(3)},${c.lat.toFixed(3)},${Math.round(z)},${z >= HOUSE_ZOOM}`;
      const landed = this.fromFar && z >= SOFT_ZOOM; if (landed) this.fromFar = false;
      if (key !== last || landed) { last = key; this.scatter(); }
    });
    this.ready.then(() => this.map.addLayer(this.world.layer));
    // Round off water's hard corners whenever new map pieces arrive.
    let wt = null;
    const soften = (ms) => {
      if (this.riding && wt) return; // flying with a scout never settles, so go ahead every so often instead of waiting for it to
      clearTimeout(wt); wt = setTimeout(() => { wt = null; this.softenWater(); }, this.riding ? 1000 : ms);
    };
    this.map.on('sourcedata', (e) => { if (e.sourceId === 'omt' && e.tile) soften(120); });
    this.map.on('moveend', () => { if (!this.riding) soften(60); });
    // Gone a long way (another country): measure the 3D world from here, or positions get rough and sizes come out wrong.
    this.map.on('moveend', () => {
      const o = this.world.origin?.toLngLat(), c = this.map.getCenter();
      if (this.map.getZoom() < SOFT_ZOOM) this.fromFar = true;
      if (this.adrift || !o || this.map.getZoom() < SOFT_ZOOM || o.distanceTo(c) < 50000) return;
      cancelAnimationFrame(this.placing); this.world.rebase(c.lat, c.lng);
      this.houseCache = new Map(); this.fakeAt = new Map(); this.houseKey = '';
    });
  }
  // Spots where our own models stand: map buildings and trees there are hidden so they don't clash.
  setClearings(list) {
    const key = JSON.stringify(list.map((c) => [c.lat.toFixed(5), c.lng.toFixed(5), c.r]));
    if (key === this.clearKey) return;
    this.clearKey = key; this.clearings = list;
    clearTimeout(this.clearT);
    this.clearT = setTimeout(() => this.ready.then(() => this.scatter()), 150);
  }
  // Wet roads after rain, snow over the ground, and team colours that stay clear in the dark and in fog (from sky.js).
  setGround({ wet, snow, night = 0, fog = 0 }) {
    const key = [wet, snow, night, fog].map((x) => x.toFixed(2)).join(':');
    if (key === this.groundKey) return;
    const m = this.map;
    if (!m.getLayer || !m.getLayer('snow')) { setTimeout(() => this.setGround({ wet, snow, night, fog }), 500); return; }
    this.groundKey = key;
    const mix = (a, b, k) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - k) + parseInt(b.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('');
    m.setPaintProperty('snow', 'background-opacity', snow * 0.93);
    const tone = ['get', night > 0.45 ? 'lit' : 'color'];
    m.setPaintProperty('territory-fill', 'fill-color', tone); m.setPaintProperty('territory-band', 'line-color', tone); m.setPaintProperty('territory-line', 'line-color', tone);
    m.setPaintProperty('territory-fill', 'fill-opacity', ['*', 0.2 + 0.16 * fog, ['get', 'k']]);
    m.setPaintProperty('territory-band', 'line-opacity', 0.28 + 0.1 * night + 0.3 * fog);
    m.setPaintProperty('territory-line', 'line-width', 4 + 1.5 * fog); m.setPaintProperty('territory-line', 'line-offset', 2.4 + 0.75 * fog);
    m.setPaintProperty('territory-edge', 'line-opacity', 0.8 - 0.35 * night);
    m.setPaintProperty('road', 'line-color', mix(mix(C.road, '#8f8a80', wet * 0.55), '#e9edf1', snow * 0.75));
    m.setPaintProperty('road-edge', 'line-color', mix(mix(C.roadEdge, '#6f6a60', wet * 0.5), '#c9d2da', snow * 0.7));
    m.setPaintProperty('path', 'line-color', mix(mix(C.path, '#9a8f78', wet * 0.5), '#ffffff', snow * 0.8));
    m.setPaintProperty('path-edge', 'line-color', mix(mix(C.pathEdge, '#7d7058', wet * 0.5), '#dfe5ea', snow * 0.8));
    snowGround(m, snow);
    if (snow > 0.5) m.setPaintProperty('roofs', 'fill-extrusion-color', '#f1f4f7');
    else m.setPaintProperty('roofs', 'fill-extrusion-color', ['match', ['%', ['floor', ['/', ['to-number', ['id'], 0], 10]], 6],
      0, '#dc866a', 1, '#cf9a6a', 2, '#c97a5e', 3, '#e09c74', 4, '#94a7b5', '#abae86']);
  }
  // The map's water shapes have sharp corners and long straight sides. We redraw them with every corner
  // rounded off (cutting each corner a few times, by up to 14 m, then 7 m, then 3.5 m).
  softenWater() {
    const m = this.map; if (!m.getSource('water-soft') || m.getZoom() < SOFT_ZOOM) return;
    const feats = m.querySourceFeatures('omt', { sourceLayer: 'water' });
    const KXm = 111320 * Math.cos((m.getCenter().lat * Math.PI) / 180), KYm = 110540;
    const cut = (ring, cap) => {
      const out = [], n = ring.length - 1; // rings repeat their first point at the end
      if (n < 3) return ring;
      for (let i = 0; i < n; i++) {
        const [ax, ay] = ring[i], [bx, by] = ring[(i + 1) % n];
        const L = Math.hypot((bx - ax) * KXm, (by - ay) * KYm) || 1, k = Math.min(0.25, cap / L);
        out.push([ax + (bx - ax) * k, ay + (by - ay) * k], [bx - (bx - ax) * k, by - (by - ay) * k]);
      }
      out.push(out[0]);
      return out;
    };
    const soften = (ring) => cut(cut(cut(ring, 14), 7), 3.5);
    const tileBox = (f) => {
      if (f._z == null) return null;
      const n = 2 ** f._z, lng = (x) => (x / n) * 360 - 180, lat = (y) => (Math.atan(Math.sinh(Math.PI * (1 - (2 * y) / n))) * 180) / Math.PI;
      return [lng(f._x), lat(f._y + 1), lng(f._x + 1), lat(f._y)];
    };
    const polys = [], lines = [];
    for (const f of feats) {
      const g = f.geometry, list = g.type === 'Polygon' ? [g.coordinates] : g.type === 'MultiPolygon' ? g.coordinates : [];
      const tb = tileBox(f);
      for (const poly of list) {
        const rings = poly.map(soften);
        polys.push({ type: 'Feature', properties: {}, geometry: { type: 'Polygon', coordinates: rings } });
        // Foam only along real shores: skip the straight cuts where the map is split into squares.
        for (const r of rings) {
          let run = [];
          for (let i = 0; i < r.length - 1; i++) {
            const mx = (r[i][0] + r[i + 1][0]) / 2, my = (r[i][1] + r[i + 1][1]) / 2;
            const inside = !tb || (mx > tb[0] && mx < tb[2] && my > tb[1] && my < tb[3]);
            if (inside) { if (!run.length) run.push(r[i]); run.push(r[i + 1]); }
            else if (run.length) { lines.push(run); run = []; }
          }
          if (run.length) lines.push(run);
        }
      }
    }
    m.getSource('water-soft').setData({ type: 'FeatureCollection', features: polys });
    m.getSource('water-soft-edge').setData({ type: 'Feature', properties: {}, geometry: { type: 'MultiLineString', coordinates: lines } });
    if (!this.waterSoft && polys.length) { this.waterSoft = true; m.setPaintProperty('water', 'fill-opacity', ['step', ['zoom'], 1, SOFT_ZOOM, 0]); }
  }
  // Place houses, trees and the rest for where you are now. It's a lot of work, so it's done a few milliseconds at a time
  // between frames, and the map never freezes. Starting again drops whatever was unfinished.
  scatter() {
    cancelAnimationFrame(this.placing); const steps = this.scatterSteps();
    const go = () => { const end = performance.now() + SLICE_MS; do { if (steps.next().done) { this.placing = 0; return; } } while (performance.now() < end); this.placing = requestAnimationFrame(go); };
    this.placing = requestAnimationFrame(go);
  }
  * scatterSteps() {
    // Still at the made-up starting point out at sea: place nothing yet. The 3D world measures from the first thing put
    // in it, and from thousands of miles away its positions are too rough (specks on roofs) and its sizes are wrong.
    if (this.adrift) return;
    const z = this.map.getZoom();
    // Just come in from far out: the pieces still showing are country-sized, so wait for the close-up ones (the idle handler).
    if (this.fromFar && z >= SOFT_ZOOM) return;
    if (z < 14.5) { this.world.setFoliage([]); this.world.clearBuildings(); this.world.setCritters([], []); this.world.setLand(null); this.houseCache = new Map(); this.fakeAt = new Map(); this.houseKey = ''; return; }
    let n = 0; // now and then: stop here for a moment if this slice has used up its time
    const bounds = this.map.getBounds();
    const [bw, bs, be, bn] = [bounds.getWest(), bounds.getSouth(), bounds.getEast(), bounds.getNorth()];
    // Metres per degree, fixed for each 1-degree band of latitude (not taken from the view),
    // so scenery stays in the same place when you zoom or pan.
    const lat0 = Math.floor((bs + bn) / 2) + 0.5, KX = 111320 * Math.cos((lat0 * Math.PI) / 180), KY = 110540;
    // Clearings and buildings by square of land, so each check only looks at the few close by (a city has over a thousand).
    const clear = new Squares(60), built = new Squares(25);
    for (const c of this.clearings || []) { const R = c.r + 15; clear.put(c.lng * KX - R, c.lat * KY - R, c.lng * KX + R, c.lat * KY + R, c); }
    const inClearing = (x, y, pad = 4) => clear.at(x * KX, y * KY).some((c) => metresBetween(c.lng, c.lat, x, y) < c.r + pad);
    const inView = (x0, y0, x1, y1) => x1 >= bw && x0 <= be && y1 >= bs && y0 <= bn;
    const polysOf = (f) => (f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.type === 'MultiPolygon' ? f.geometry.coordinates : []);
    const box = (ring) => { let [x0, y0, x1, y1] = [180, 90, -180, -90]; for (const [x, y] of ring) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } return [x0, y0, x1, y1]; };

    // Buildings: no tree grows through a roof, and up close we draw them ourselves (not where our models stand).
    // Once a building has been seen it stays: zooming or the map reloading its pieces never makes
    // buildings vanish and come back. Only ones well out of range (over 900 m away) are let go.
    const blds = [], cache = (this.houseCache ||= new Map()), mid = this.map.getCenter();
    const build = (b) => { blds.push(b); built.put(b[0] * KX, b[1] * KY, b[2] * KX, b[3] * KY, b); };
    const far = this.wide ? PET_HOUSES : 600;
    for (const f of this.map.querySourceFeatures('omt', { sourceLayer: 'building' })) {
      if (++n % 40 === 0) yield;
      const rh = f.properties.render_height ?? 6;
      for (const poly of polysOf(f)) {
        const [x0, y0, x1, y1] = box(poly[0]);
        const pad = 0.00006; build([x0 - pad, y0 - pad, x1 + pad, y1 + pad, poly]);
        if (z < HOUSE_ZOOM) continue;
        const k = poly[0][0].map((v) => v.toFixed(6)).join(',') + ':' + poly[0].length;
        if (cache.has(k) || metresBetween(mid.lng, mid.lat, x0, y0) > far) continue;
        cache.set(k, { ring: poly[0], x: x0, y: y0, h: Math.max(4, 0.55 * Math.min(rh, 24)), seed: Math.floor(hash2(Math.round(x0 * 1e5), Math.round(y0 * 1e5)) * 4096) });
        this.housesNew = true;
      }
    }
    yield;
    const onBuilding = (x, y) => built.at(x * KX, y * KY).some(([x0, y0, x1, y1, poly]) => x >= x0 && x <= x1 && y >= y0 && y <= y1 && inPoly(x, y, poly));

    // Roads, paths, railways and water, so nothing grows on them. Kept in a 25 m grid for quick lookups.
    const HALF = { motorway: 9, trunk: 8, primary: 7, secondary: 6, tertiary: 5, minor: 4, service: 3, track: 2.5, path: 1.8, rail: 3, transit: 3 };
    const CELL = 25, grid = new Map(), lines = [];
    const cellKey = (cx, cy) => cx + ',' + cy;
    for (const f of this.map.querySourceFeatures('omt', { sourceLayer: 'transportation' })) {
      const w = HALF[f.properties.class]; if (!w) continue;
      if (++n % 40 === 0) yield;
      const parts = f.geometry.type === 'LineString' ? [f.geometry.coordinates] : f.geometry.type === 'MultiLineString' ? f.geometry.coordinates : [];
      for (const ln of parts) for (let i = 1; i < ln.length; i++) {
        const ax = ln[i - 1][0] * KX, ay = ln[i - 1][1] * KY, bx = ln[i][0] * KX, by = ln[i][1] * KY;
        const seg = { ax, ay, bx, by, w, cls: f.properties.class };
        lines.push(seg);
        const pad = w + 3;
        for (let cx = Math.floor((Math.min(ax, bx) - pad) / CELL); cx <= Math.floor((Math.max(ax, bx) + pad) / CELL); cx++)
          for (let cy = Math.floor((Math.min(ay, by) - pad) / CELL); cy <= Math.floor((Math.max(ay, by) + pad) / CELL); cy++) {
            const k = cellKey(cx, cy); if (!grid.has(k)) grid.set(k, []); grid.get(k).push(seg);
          }
      }
    }
    const segDist = (px, py, s) => { const dx = s.bx - s.ax, dy = s.by - s.ay, L = dx * dx + dy * dy; const t = L ? Math.max(0, Math.min(1, ((px - s.ax) * dx + (py - s.ay) * dy) / L)) : 0; return Math.hypot(px - s.ax - t * dx, py - s.ay - t * dy); };
    const onRoad = (lng, lat, extra = 1.5) => { const px = lng * KX, py = lat * KY; return (grid.get(cellKey(Math.floor(px / CELL), Math.floor(py / CELL))) || []).some((s) => segDist(px, py, s) < s.w + extra); };
    const water = [];
    for (const f of this.map.querySourceFeatures('omt', { sourceLayer: 'water' })) for (const poly of polysOf(f)) water.push([...box(poly[0]), poly]);
    const onWater = (x, y) => water.some(([x0, y0, x1, y1, poly]) => x >= x0 && x <= x1 && y >= y0 && y <= y1 && inPoly(x, y, poly));
    const blocked = (lng, lat, pad) => onRoad(lng, lat) || onBuilding(lng, lat) || onWater(lng, lat) || inClearing(lng, lat, pad);

    // Grass and pebbles by your feet (tufts.js) keep off the same things.
    this.world.setLand((lng, lat) => (blocked(lng, lat, 0) ? 0 : onRoad(lng, lat, 5) ? 2 : 1));

    // Made-up houses: where the map marks an area as housing but nobody has drawn its buildings yet,
    // line houses along the streets ourselves. They're kept like real ones, and give way as soon as
    // a real building turns up nearby.
    if (z >= HOUSE_ZOOM) {
      const fakeAt = (this.fakeAt ||= new Map()), FC = 9;
      const fcell = (px, py) => Math.floor(px / FC) + ',' + Math.floor(py / FC);
      // real buildings in a 25 m grid, to check quickly whether a spot already has houses
      const realGrid = new Map();
      for (const b of blds) {
        const cx = Math.floor(((b[0] + b[2]) / 2) * KX / 25), cy = Math.floor(((b[1] + b[3]) / 2) * KY / 25);
        const k = cx + ',' + cy; if (!realGrid.has(k)) realGrid.set(k, []); realGrid.get(k).push(b);
      }
      const nearReal = (lng, lat, r) => {
        const px = lng * KX, py = lat * KY, cx = Math.floor(px / 25), cy = Math.floor(py / 25);
        for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (const b of realGrid.get((cx + i) + ',' + (cy + j)) || []) {
          const dx = Math.max(b[0] * KX - px, 0, px - b[2] * KX), dy = Math.max(b[1] * KY - py, 0, py - b[3] * KY);
          if (dx * dx + dy * dy < r * r) return true;
        }
        return false;
      };
      // a real building has appeared near a made-up one: the made-up one goes
      yield;
      for (const [k, b] of cache) if (b.fake && nearReal(b.cx, b.cy, 8)) { cache.delete(k); fakeAt.delete(b.cell); this.housesNew = true; }
      yield;
      const housing = [];
      for (const f of this.map.querySourceFeatures('omt', { sourceLayer: 'landuse' })) if (f.properties.class === 'residential') for (const poly of polysOf(f)) housing.push([...box(poly[0]), poly]);
      const inHousing = (x, y) => housing.some(([x0, y0, x1, y1, poly]) => x >= x0 && x <= x1 && y >= y0 && y <= y1 && inPoly(x, y, poly));
      const SPACE = 10, WID = 8, DEP = 8.5;
      if (housing.length) for (const sg of lines) {
        if (sg.cls !== 'minor') continue;
        if (++n % 10 === 0) yield;
        const L = Math.hypot(sg.bx - sg.ax, sg.by - sg.ay); if (L < SPACE) continue;
        const ux = (sg.bx - sg.ax) / L, uy = (sg.by - sg.ay) / L, nx = -uy, ny = ux;
        for (let d = SPACE / 2; d < L - SPACE / 2; d += SPACE) for (const side of [1, -1]) {
          const off = sg.w + 5 + DEP / 2;
          const px = sg.ax + ux * d + nx * off * side, py = sg.ay + uy * d + ny * off * side;
          const lng = px / KX, lat = py / KY;
          if (metresBetween(mid.lng, mid.lat, lng, lat) > far) continue;
          const cell = fcell(px, py); if (fakeAt.has(cell)) continue;
          const [ci, cj] = cell.split(',').map(Number);
          let crowded = false;
          for (let i = -1; i <= 1 && !crowded; i++) for (let j = -1; j <= 1; j++) { const q = fakeAt.get((ci + i) + ',' + (cj + j)); if (q && Math.hypot(q[0] - px, q[1] - py) < 9) { crowded = true; break; } }
          if (crowded || hash2(Math.round(px / 4), Math.round(py / 4)) < 0.12) continue; // the odd gap, like a real street
          if (!inHousing(lng, lat) || nearReal(lng, lat, 14)) continue;
          const corners = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, c]) => [px + ux * a * WID / 2 + nx * c * DEP / 2, py + uy * a * WID / 2 + ny * c * DEP / 2]);
          if (corners.some(([x, y]) => onRoad(x / KX, y / KY, 1) || onWater(x / KX, y / KY))) continue;
          const ring = corners.map(([x, y]) => [x / KX, y / KY]); ring.push(ring[0]);
          const seed = Math.floor(hash2(Math.round(px), Math.round(py)) * 4096);
          const rec = { ring, x: ring[0][0], y: ring[0][1], cx: lng, cy: lat, h: 4 + (seed % 3) * 0.6, seed, fake: true, cell };
          cache.set('f' + cell, rec); fakeAt.set(cell, [px, py]); this.housesNew = true;
          const xs = ring.map((q) => q[0]), ys = ring.map((q) => q[1]);
          build([Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), [ring]]);
        }
      }
    }
    for (const [k, b] of cache) if (metresBetween(mid.lng, mid.lat, b.x, b.y) > far + 300) { cache.delete(k); if (b.fake) this.fakeAt?.delete(b.cell); this.housesNew = true; }
    // rebuild only when something actually changed (new buildings, old ones let go, or our models moved)
    const key = cache.size + ':' + (this.clearKey || '');
    if (z >= HOUSE_ZOOM && (this.housesNew || key !== this.houseKey)) {
      let houses = [];
      for (const b of cache.values()) {
        if (++n % 60 === 0) yield;
        const [x0, y0, x1, y1] = (b.box ||= box(b.ring));
        if (!clear.within(x0 * KX, y0 * KY, x1 * KX, y1 * KY).some((c) => nearPoly(c, [b.ring]))) houses.push(b);
      }
      let edge = far;
      if (houses.length > 3000) {
        const near = houses.map((b) => [metresBetween(mid.lng, mid.lat, b.x, b.y), b]).sort((a, b) => a[0] - b[0]).slice(0, 3000);
        edge = near[near.length - 1][0]; houses = near.map((x) => x[1]);
      }
      this.houseEdge = edge; this.world.setHazeEdge(edge, this.wide ? PET_HAZE : undefined);
      yield* this.world.buildingSteps(houses);
      this.houseKey = key; this.housesNew = false; // only now, so if this is cut short the next go finishes it
    }

    // Trees, bushes, flowers and rocks in parks, woods and gardens.
    const STEP = 14; // metres between possible plant spots
    const seen = new Set(), out = [], pigeons = [];
    const DENSITY = { wood: 0.55, forest: 0.55, park: 0.22, grass: 0.13, residential: 0.06, cemetery: 0.18, university: 0.08, school: 0.08 };
    const feats = ['park', 'landcover', 'landuse'].flatMap((l) => this.map.querySourceFeatures('omt', { sourceLayer: l }).map((f) => ({ f, l })));
    for (const { f, l } of feats) {
      const cls = l === 'park' ? 'park' : f.properties.class;
      const dens = DENSITY[cls];
      if (!dens || !f.geometry) continue;
      for (const poly of polysOf(f)) {
        let [x0, y0, x1, y1] = box(poly[0]);
        [x0, y0, x1, y1] = [Math.max(x0, bw), Math.max(y0, bs), Math.min(x1, be), Math.min(y1, bn)];
        if (x0 > x1 || y0 > y1) continue;
        const dLat = STEP / 111320, dLng = STEP / KX;
        for (let gy = Math.floor(y0 / dLat); gy <= y1 / dLat; gy++) for (let gx = Math.floor(x0 / dLng); gx <= x1 / dLng; gx++) {
          if (++n % 60 === 0) yield;
          const k = gx + ',' + gy;
          if (seen.has(k)) continue;
          const h = hash2(gx, gy);
          const garden = cls === 'park' || cls === 'grass' || cls === 'residential' || cls === 'cemetery';
          const flower = garden && hash2(gx * 17, gy * 3) < 0.07, rock = (cls === 'park' || cls === 'wood' || cls === 'forest') && hash2(gx * 23, gy * 29) < 0.025;
          const flock = garden && pigeons.length < 150 && hash2(gx * 41, gy * 43) < 0.025;
          if (flock) {
            const plng = (gx + 0.5) * dLng, plat = (gy + 0.5) * dLat;
            if (inPoly(plng, plat, poly) && !blocked(plng, plat, 6)) {
              const n = 3 + Math.floor(hash2(gx * 3, gy * 7) * 3);
              for (let j = 0; j < n; j++) pigeons.push({ lat: plat + ((hash2(gx + j, gy * 5) - 0.5) * 5) / 111320, lng: plng + ((hash2(gx * 9, gy + j) - 0.5) * 5) / KX, r: hash2(gx * 11 + j, gy) });
            }
          }
          if (garden && hash2(gx * 31, gy * 17) < 0.08) {
            const plng = (gx + hash2(gy * 3, gx)) * dLng, plat = (gy + hash2(gx, gy * 3)) * dLat;
            if (inPoly(plng, plat, poly) && !blocked(plng, plat, 3)) out.push({ lat: plat, lng: plng, kind: 'puddle', r: hash2(gx * 7, gy * 7) });
          }
          if (h > dens && !flower && !rock) continue;
          const lng = (gx + hash2(gy, gx * 3)) * dLng, lat = (gy + hash2(gx * 7, gy)) * dLat;
          if (!inPoly(lng, lat, poly) || blocked(lng, lat, 4)) continue;
          seen.add(k);
          const r = hash2(gx * 13, gy * 5);
          if (h <= dens) {
            const big = cls === 'wood' || cls === 'forest' || cls === 'park' ? hash2(gx * 5, gy * 11) > 0.35 : hash2(gx, gy * 13) > 0.6;
            // a big tree needs more room from a road than a bush
            if (big && onRoad(lng, lat, 4)) out.push({ lat, lng, kind: 'bush', r });
            else out.push({ lat, lng, kind: big ? 'tree' : 'bush', r });
          } else out.push({ lat, lng, kind: flower ? 'flower' : 'rock', r });
          if (out.length > 3000) break;
        }
      }
    }

    // Street lamps along roads, every 32 m, alternating sides.
    let lampN = 0;
    const LAMPED = { primary: 1, secondary: 1, tertiary: 1, minor: 1 };
    const seenL = new Set();
    for (const s of lines) {
      if (!LAMPED[s.cls] || lampN > 500) continue;
      if (++n % 20 === 0) yield;
      const L = Math.hypot(s.bx - s.ax, s.by - s.ay); if (L < 8) continue;
      const ux = (s.bx - s.ax) / L, uy = (s.by - s.ay) / L;
      for (let d = 16 - ((s.ax + s.ay) % 16 + 16) % 16; d < L; d += 32) {
        const side = Math.floor((s.ax * 7 + d) / 32) % 2 ? 1 : -1, off = s.w + 1.2;
        const px = s.ax + ux * d - uy * off * side, py = s.ay + uy * d + ux * off * side;
        const lng = px / KX, lat = py / KY;
        if (lng < bw || lng > be || lat < bs || lat > bn) continue;
        const k = Math.round(px / 12) + ',' + Math.round(py / 12);
        if (seenL.has(k)) continue;
        // keep off other roads, buildings, water and our models
        if (onBuilding(lng, lat) || onWater(lng, lat) || inClearing(lng, lat, 2) || (grid.get(cellKey(Math.floor(px / CELL), Math.floor(py / CELL))) || []).some((o) => o !== s && segDist(px, py, o) < o.w + 0.8)) continue;
        seenL.add(k); out.push({ lat, lng, kind: 'lamp', r: 0 }); lampN++;
      }
    }
    // Puddles on roads and paths (only shown when it's wet).
    let pudN = 0;
    for (const s of lines) {
      if (s.cls === 'rail' || s.cls === 'transit' || pudN > 600) continue;
      if (++n % 20 === 0) yield;
      const L = Math.hypot(s.bx - s.ax, s.by - s.ay); if (L < 6) continue;
      const ux = (s.bx - s.ax) / L, uy = (s.by - s.ay) / L;
      for (let d = 7; d < L; d += 14) {
        const hk = hash2(Math.round(s.ax + ux * d), Math.round(s.ay + uy * d));
        if (hk > 0.45) continue;
        const off = (hk / 0.45 - 0.5) * s.w * 1.2;
        const px = s.ax + ux * d - uy * off, py = s.ay + uy * d + ux * off, lng = px / KX, lat = py / KY;
        if (lng < bw || lng > be || lat < bs || lat > bn || onBuilding(lng, lat) || onWater(lng, lat) || inClearing(lng, lat, 2)) continue;
        out.push({ lat, lng, kind: 'puddle', r: hash2(Math.round(px), Math.round(py) * 3) }); pudN++;
      }
    }
    yield;
    this.world.setFoliage(out);
    yield;

    // Ducks paddling on ponds, lakes and rivers (only where there's room for their little circle).
    const ducks = [];
    const DSTEP = 40, MAX_DUCKS = 36;
    for (const [x0, y0, x1, y1, poly] of water) {
      const a0 = Math.max(x0, bw), b0 = Math.max(y0, bs), a1 = Math.min(x1, be), b1 = Math.min(y1, bn);
      if (a0 > a1 || b0 > b1 || ducks.length >= MAX_DUCKS) continue;
      const dLat = DSTEP / 110540, dLng = DSTEP / KX;
      for (let gy = Math.floor(b0 / dLat); gy <= b1 / dLat; gy++) for (let gx = Math.floor(a0 / dLng); gx <= a1 / dLng; gx++) {
        if (ducks.length >= MAX_DUCKS || hash2(gx * 19, gy * 37) > 0.3) continue;
        // kept to the middle of each grid square, so neighbouring groups never paddle into each other
        const lng = (gx + 0.3 + 0.4 * hash2(gy, gx * 5)) * dLng, lat = (gy + 0.3 + 0.4 * hash2(gx * 3, gy)) * dLat;
        const room = [[0, 0], [10, 0], [-10, 0], [0, 10], [0, -10]].every(([dx, dy]) => inPoly(lng + dx / KX, lat + dy / 110540, poly));
        if (!room || inClearing(lng, lat, 10)) continue;
        // one duck, a pair or a little family, swimming in a line round the same circle
        const n = 1 + Math.floor(hash2(gx * 5, gy * 3) * 3), r = hash2(gx * 7, gy * 13);
        for (let j = 0; j < n; j++) ducks.push({ lat, lng, r, j, c: hash2(gx * 7 + j, gy * 11) });
      }
    }
    this.world.setCritters(ducks, pigeons);
  }
  on(type, cb) {
    if (type === 'click') this.map.on('click', (e) => { if (performance.now() - (this.justDragged || 0) < 300) return; const p = e.lngLat.wrap(); cb({ latlng: { lat: p.lat, lng: p.lng }, point: e.point }); });
    else if (type === 'dragstart') this.map.on('dragstart', cb);
  }
  setView([lat, lng], zoom) { this.adrift = false; this.lockAt = [lng, lat]; this.map.jumpTo({ center: [lng, lat], zoom: zoom ?? this.map.getZoom() }); }
  // Keep the camera on a moving point (your character as it walks), without easing, so it never lags or leads.
  follow([lat, lng]) { this.lockAt = [lng, lat]; if (!this.map.isEasing?.()) this.map.jumpTo({ center: this.lockAt }); }
  // Fly along with something: the camera sits behind it and turns as it turns. Dragging looks round, and it keeps that angle.
  // at() gives { lat, lng, heading } for right now. Call with nothing to stop.
  ride(at) {
    const m = this.map;
    cancelAnimationFrame(this.rideFrame); this.riding = !!at;
    if (!at) return;
    // The camera moves every frame, which would cut the map's own pinch and wheel zoom short, so setLocked's handlers do both.
    m.scrollZoom.disable(); m.touchZoomRotate.disable();
    const wrap = (d) => ((d + 540) % 360 + 360) % 360 - 180;
    let head = null, set = null, off = 0, last = performance.now();
    const step = (t) => {
      this.rideFrame = requestAnimationFrame(step);
      const p = at(), dt = Math.min(100, Math.max(0, t - last)); last = t;
      if (!p) return;
      if (set != null) off += wrap(m.getBearing() - set); // the player has turned the view
      if (p.heading != null) head = head == null ? p.heading : head + wrap(p.heading - head) * (1 - Math.exp(-dt / 900));
      this.lockAt = [p.lng, p.lat];
      m.jumpTo({ center: this.lockAt, bearing: (head || 0) + off });
      set = m.getBearing();
    };
    step(last);
  }
  panTo([lat, lng]) { this.lockAt = [lng, lat]; this.map.easeTo({ center: [lng, lat], duration: 600 }); }
  // The normal camera stays on you: one finger spins the view round you and tilts it, two fingers zoom,
  // and you can't zoom out as far. The free camera (a testing option) lets you pan anywhere.
  // wide: the free camera zooms right out to the whole world. Lookout views don't, so phones don't run out of graphics memory.
  setLocked(on, wide = false) {
    const m = this.map;
    // Further out it looks straighter down, so the far-off distance never has to load.
    m.transformCameraUpdate = !on && wide ? ({ zoom, pitch }) => ({ pitch: Math.min(pitch, widePitch(zoom)) }) : null;
    this.locked = !!on; this.stopGlide();
    this.world.hazeOn = this.locked; // no haze in the free camera or lookout views: there you're meant to see far
    document.body.classList.toggle('cam-locked', this.locked);
    if (this.locked) {
      m.dragPan.disable(); m.doubleClickZoom.disable(); m.keyboard.disable(); m.touchPitch.disable(); m.dragRotate.disable();
      m.scrollZoom.enable({ around: 'center' }); m.touchZoomRotate.enable({ around: 'center' }); m.touchZoomRotate.enableRotation(); // two fingers: pinch to zoom, twist to turn
      m.setMinZoom(this.wide ? PET_ZOOM : LOCK_MIN_ZOOM); m.setMaxPitch(LOCK_MAX_PITCH);
      m.setPadding(lockPadding(m.getZoom()));
      m.jumpTo({ center: this.lockAt || m.getCenter(), pitch: pitchForZoom(m.getZoom()) });
    } else {
      m.dragPan.enable(); m.doubleClickZoom.enable(); m.keyboard.enable(); m.touchPitch.enable(); m.dragRotate.enable();
      m.scrollZoom.enable(); m.touchZoomRotate.enable(); m.touchZoomRotate.enableRotation();
      m.setPadding({ top: 0, bottom: 0, left: 0, right: 0 });
      m.setMinZoom(wide ? WIDE_MIN_ZOOM : 13.5); m.setMaxPitch(65);
    }
    if (this.orbitBound) return;
    this.orbitBound = true;
    // Watchdog: if the camera moves but the map hasn't drawn since, the scenery is stuck while labels keep
    // moving. Try to restart drawing; if that keeps failing, tell the game (it saves and reloads).
    {
      let lastDraw = performance.now(), lastMove = 0, fails = 0;
      m.on('render', () => { lastDraw = performance.now(); fails = 0; });
      m.on('move', () => { lastMove = performance.now(); });
      let started = false; // only once the map has fully loaded and settled: while starting up it can't draw yet
      m.once('idle', () => { started = true; lastDraw = performance.now(); });
      setInterval(() => {
        const now = performance.now();
        if (!started || document.hidden || lastMove <= lastDraw || now - lastDraw < 1500) return; // moved, but nothing drawn for a while
        let err = null;
        try { m._frameRequest?.abort?.(); m._frameRequest = null; m.redraw(); } catch (e) { err = e; }
        if (performance.now() - lastDraw > 50 && ++fails >= 5) this.onStall?.(err?.message || 'the map stopped drawing');
        else if (err) console.error(err);
      }, 1000);
    }
    // zooming also tilts the camera (see pitchForZoom)
    m.on('zoom', () => { if (this.locked) { const z = m.getZoom(), p = pitchForZoom(z); if (Math.abs(m.getPitch() - p) > 0.2) m.jumpTo({ pitch: p, padding: lockPadding(z) }); } });
    addEventListener('resize', () => { if (this.locked) m.setPadding(lockPadding(m.getZoom())); });
    // after a zoom, settle back onto you if the zoom drifted the view
    m.on('moveend', () => {
      if (!this.locked || !this.lockAt || m.isEasing?.()) return;
      const c = m.getCenter();
      if (Math.abs(c.lng - this.lockAt[0]) + Math.abs(c.lat - this.lockAt[1]) > 2e-6) m.easeTo({ center: this.lockAt, duration: 250 });
    });
    // Drag one finger anywhere on the ground (not on something you can tap): the spot under your finger
    // turns round you, like turning a table top. A flick keeps it spinning, slowing down.
    // Double-tap and hold, then slide up or down: zoom with one hand. Two fingers pinch to zoom and twist to turn.
    const el = m.getCanvasContainer(), pts = new Map();
    let grab = null, spin = 0, spinFrame = null, lastTap = null;
    const pend = { turn: 0, zoom: 0, frame: null };
    let two = null; // where two fingers were last, while flying with a scout
    const stopSpin = () => { spin = 0; if (spinFrame) cancelAnimationFrame(spinFrame); spinFrame = null; };
    const coast = () => {
      spin *= 0.9;
      if (!this.locked || Math.abs(spin) < 0.05) return stopSpin();
      m.jumpTo({ center: this.lockAt || m.getCenter(), bearing: m.getBearing() + spin });
      m.redraw(); // draw the scenery now, in step with the labels
      spinFrame = requestAnimationFrame(coast);
    };
    const apply = () => {
      if (pend.frame) return;
      pend.frame = requestAnimationFrame(() => {
        pend.frame = null;
        const z = Math.min(this.riding ? RIDE_MAX_ZOOM : LOCK_MAX_ZOOM, Math.max(this.wide ? PET_ZOOM : LOCK_MIN_ZOOM, m.getZoom() + pend.zoom));
        m.jumpTo({ center: this.lockAt || m.getCenter(), bearing: m.getBearing() + pend.turn, zoom: z, pitch: pitchForZoom(z), padding: lockPadding(z) });
        m.redraw(); // draw the scenery now, in step with the labels (they move straight away)
        pend.turn = 0; pend.zoom = 0;
      });
    };
    const polar = (x, y) => {
      const r = el.getBoundingClientRect(), c = m.project(this.lockAt || m.getCenter());
      const dx = x - r.left - c.x, dy = y - r.top - c.y;
      return { a: Math.atan2(dy, dx), r: Math.hypot(dx, dy) };
    };
    el.addEventListener('pointerdown', (e) => {
      if (!this.locked) return;
      if (e.target.closest?.('.mk')) return stopSpin(); // pressing something you can tap stops a spin, but doesn't turn
      pts.set(e.pointerId, [e.clientX, e.clientY]); two = null;
      stopSpin();
      if (pts.size !== 1) { grab = null; this.stopGlide(); return; } // two fingers: pinch zoom
      const t = performance.now();
      const zoomMode = lastTap && t - lastTap.t < (this.doubleTapMs || 320) && Math.hypot(e.clientX - lastTap.x, e.clientY - lastTap.y) < 40;
      grab = { id: e.pointerId, x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY, ...polar(e.clientX, e.clientY), moved: false, v: 0, t, zoomMode };
      try { el.setPointerCapture(e.pointerId); } catch { /* */ }
    });
    const end = (e) => {
      if (!pts.delete(e.pointerId)) return;
      two = null;
      if (grab && grab.id === e.pointerId) {
        const t = performance.now();
        if (grab.moved) {
          this.justDragged = t; lastTap = null;
          if (!grab.zoomMode && Math.abs(grab.v) > 2 && t - grab.t < 220) { spin = Math.max(-8, Math.min(8, grab.v)); spinFrame = requestAnimationFrame(coast); }
        } else lastTap = grab.zoomMode ? null : { t, x: e.clientX, y: e.clientY };
      }
      grab = null;
    };
    el.addEventListener('wheel', (e) => { this.stopGlide(); if (!this.riding) return; e.preventDefault(); pend.zoom -= e.deltaY * 0.002; apply(); }, { passive: false });
    el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end);
    el.addEventListener('pointermove', (e) => {
      if (this.riding && pts.size === 2 && pts.has(e.pointerId)) { // pinch to zoom, twist to turn
        pts.set(e.pointerId, [e.clientX, e.clientY]);
        const [a, b] = [...pts.values()], q = { r: Math.max(20, Math.hypot(b[0] - a[0], b[1] - a[1])), a: Math.atan2(b[1] - a[1], b[0] - a[0]) };
        if (two) { const da = q.a - two.a; pend.zoom += Math.log2(q.r / two.r); pend.turn -= (Math.atan2(Math.sin(da), Math.cos(da)) * 180) / Math.PI; this.justDragged = performance.now(); apply(); }
        two = q; return;
      }
      if (!this.locked || !grab || grab.id !== e.pointerId || pts.size !== 1) return;
      if (!grab.moved && Math.hypot(e.clientX - grab.x0, e.clientY - grab.y0) < 8) return; // a tap, not a drag
      grab.moved = true;
      const now = performance.now();
      if (grab.zoomMode) {
        this.stopGlide();
        pend.zoom += (e.clientY - grab.y) * 0.012; // slide down to zoom in, up to zoom out
        grab.y = e.clientY; return apply();
      }
      const q = polar(e.clientX, e.clientY);
      let da = q.a - grab.a; da = Math.atan2(Math.sin(da), Math.cos(da));
      // right next to you the angle jumps about, so fall back to plain side-to-side dragging
      const turn = q.r > 50 && grab.r > 50 ? -(da * 180) / Math.PI : -(e.clientX - grab.x) * 0.35;
      grab.v = turn; grab.t = now;
      grab.a = q.a; grab.r = q.r; grab.x = e.clientX; grab.y = e.clientY;
      pend.turn += turn; apply();
    });
  }
  // Your own bird is up: draw back to see further, and let the player zoom out that far. Off: back to how it was, unless
  // they've zoomed for themselves. Only for the normal camera; other views (lookout, flying along) look after themselves.
  setWide(on) {
    if (!!on === !!this.wide) return;
    const m = this.map, z = m.getZoom(), mine = this.locked && !this.riding;
    this.wide = !!on; this.houseKey = ''; // houses are drawn further out, or not, next time the map settles
    if (on) { this.wideFrom = z; if (mine) { m.setMinZoom(PET_ZOOM); this.glide(PET_ZOOM, 1800); } return; }
    this.world.setHazeEdge(Math.min(600, this.houseEdge || 600));
    if (!mine) return;
    this.glide(z - PET_ZOOM < 0.15 ? Math.max(LOCK_MIN_ZOOM, this.wideFrom) : Math.max(LOCK_MIN_ZOOM, z), 1500, () => { if (this.locked) m.setMinZoom(LOCK_MIN_ZOOM); });
  }
  // Zoom smoothly while still keeping up with you (the map's own easing would stop each time you take a step).
  glide(to, ms, then) {
    this.stopGlide();
    const m = this.map, from = m.getZoom(), t0 = performance.now(); this.glideThen = then;
    const step = (t) => {
      const k = Math.min(1, Math.max(0, (t - t0) / ms)), z = from + (to - from) * k * k * (3 - 2 * k);
      m.jumpTo({ center: this.lockAt || m.getCenter(), zoom: z, pitch: pitchForZoom(z), padding: lockPadding(z) });
      if (k < 1) this.gliding = requestAnimationFrame(step); else this.stopGlide();
    };
    this.gliding = requestAnimationFrame(step);
  }
  stopGlide() { cancelAnimationFrame(this.gliding); this.gliding = null; const then = this.glideThen; this.glideThen = null; then?.(); }
  // Is this label on the screen, or just off it? If not it's taken off the page, which saves placing it every frame.
  nearView(el, [lat, lng]) {
    if (!this.edges) {
      const b = this.map.getBounds(), c = this.map.getCenter(), mpp = (40075016 * Math.cos((c.lat * Math.PI) / 180)) / (512 * 2 ** this.map.getZoom());
      const y = Math.max(150, 220 * mpp) / 110540, x = y / Math.cos((c.lat * Math.PI) / 180); // room for tall labels whose foot is off the screen
      this.edges = [b.getWest() - x, b.getSouth() - y, b.getEast() + x, b.getNorth() + y];
    }
    const [w, s, e, n] = this.edges, on = lng > w && lng < e && lat > s && lat < n;
    if (on === el.hasAttribute('data-off')) el.toggleAttribute('data-off', !on);
    return on;
  }
  marker([lat, lng], { html, className = '', anchor = 'bottom', onClick } = {}) {
    const el = document.createElement('div');
    el.className = 'mk ' + className;
    el.innerHTML = html || '';
    const mks = this.mks, stays = !/feather|forage|loot/.test(className), near = (q) => this.nearView(el, q); let at = [lat, lng], update = null;
    if (onClick) el.addEventListener('click', (e) => { e.stopPropagation(); onClick(); });
    const m = new maplibregl.Marker({ element: el, anchor, pitchAlignment: 'viewport', rotationAlignment: 'viewport' }).setLngLat([lng, lat]).addTo(this.map);
    if (m._update) { this.map.off('move', m._update); this.map.off('moveend', m._update); mks.add(update = () => { if (!stays || this.nearView(el, at)) m._update(); }); update(); } // see 'Labels move when the map is drawn'
    return {
      el,
      setLatLng([la, ln]) { at = [la, ln]; m.setLngLat([ln, la]); if (stays) near(at); },
      setHtml(h) { el.innerHTML = h; },
      remove() { mks.delete(update); m.remove(); },
    };
  }
  async setFlights(lines) {
    const sig = JSON.stringify(lines); if (sig === this.flightSig) return; this.flightSig = sig; // called every second, so only redraw changes
    await this.ready;
    this.map.getSource('flights').setData({ type: 'FeatureCollection', features: lines.map((l) => ({ type: 'Feature', properties: { color: l.color }, geometry: { type: 'LineString', coordinates: (l.pts || [l.from, l.to]).map((q) => [q.lng, q.lat]) } })) });
  }
  // Ground your scouts have flown over (see trails.js).
  async setTrails(trails) {
    const data = trailFeatures(trails), sig = JSON.stringify(data); if (sig === this.trailSig) return; this.trailSig = sig;
    await this.ready;
    this.map.getSource('trails').setData(data);
  }
  // patches: [{ color, lit, k, rings }] where lit is the brighter colour for the dark, k (0 to 1) is how strong the colour is, and rings are [lng, lat] outlines (then holes).
  async setTerritory(patches) {
    const sig = JSON.stringify(patches); if (sig === this.terrSig) return; this.terrSig = sig;
    await this.ready;
    this.map.getSource('territory')?.setData({ type: 'FeatureCollection', features: patches.map((c) => ({ type: 'Feature', properties: { color: c.color, lit: c.lit || c.color, k: c.k ?? 1 }, geometry: { type: 'Polygon', coordinates: c.rings } })) });
  }
  // The area a plan is guiding you to: an outline of [lng, lat], or null for none.
  async setGuide(ring) {
    const sig = JSON.stringify(ring); if (sig === this.guideSig) return; this.guideSig = sig;
    await this.ready;
    this.map.getSource('guide')?.setData({ type: 'FeatureCollection', features: ring ? [{ type: 'Feature', properties: {}, geometry: { type: 'Polygon', coordinates: [ring] } }] : [] });
  }
  // Park outlines near the middle of the map (outer rings of [lng, lat]), for great tree spots.
  parks() {
    const out = [];
    const polys = (f) => (f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.type === 'MultiPolygon' ? f.geometry.coordinates : []);
    for (const l of ['park', 'landcover', 'landuse']) {
      for (const f of this.map.querySourceFeatures('omt', { sourceLayer: l })) {
        const c = f.properties.class, sc = f.properties.subclass;
        if (l === 'park' ? false : !(c === 'park' || sc === 'park' || sc === 'recreation_ground' || sc === 'village_green' || c === 'recreation_ground')) continue;
        for (const poly of polys(f)) { const r = poly[0]; r.name = f.properties.name || f.properties['name:en'] || ''; out.push(r); }
      }
    }
    return out;
  }
  // Lakes, ponds and rivers from the map, for keeping great trees out of the water.
  waterShapes() {
    const polys = [], lines = [];
    for (const f of this.map.querySourceFeatures('omt', { sourceLayer: 'water' })) {
      const g = f.geometry;
      if (g.type === 'Polygon') polys.push(g.coordinates); else if (g.type === 'MultiPolygon') polys.push(...g.coordinates);
    }
    for (const f of this.map.querySourceFeatures('omt', { sourceLayer: 'waterway' })) {
      const g = f.geometry;
      if (g.type === 'LineString') lines.push(g.coordinates); else if (g.type === 'MultiLineString') lines.push(...g.coordinates);
    }
    return { polys, lines };
  }
  // How far you can reach from where you stand: ripples on the ground (reach.js), in place of the outlined circle below.
  setReach(lat, lng, metres) {
    this.world.setReach(lat, lng, metres);
    if (this.ranged) { this.ranged = false; this.ready.then(() => { if (!this.ranged) this.map.getSource('range').setData(EMPTY); }); }
  }
  // An outlined circle, for looking round from somewhere else (lookout, scouts, ambushes).
  async setRange(lat, lng, metres, color) {
    this.ranged = true; this.world.hideReach();
    await this.ready; if (!this.ranged) return;
    this.map.getSource('range').setData({ type: 'FeatureCollection', features: [{ type: 'Feature', properties: { color }, geometry: { type: 'Polygon', coordinates: [circle(lat, lng, metres)] } }] });
  }
}

function hash2(a, b) {
  let h = (a * 374761393 + b * 668265263) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
function metresBetween(x1, y1, x2, y2) {
  const dx = (x2 - x1) * 111320 * Math.cos((y1 * Math.PI) / 180), dy = (y2 - y1) * 110540;
  return Math.hypot(dx, dy);
}
// Is a clearing (lat, lng, radius in metres) inside or touching this building's outline?
function nearPoly(c, rings) {
  if (inPoly(c.lng, c.lat, rings)) return true;
  const kx = 111320 * Math.cos((c.lat * Math.PI) / 180), ky = 110540;
  const ring = rings[0];
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const ax = (ring[j][0] - c.lng) * kx, ay = (ring[j][1] - c.lat) * ky;
    const bx = (ring[i][0] - c.lng) * kx, by = (ring[i][1] - c.lat) * ky;
    const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy;
    const t = L ? Math.max(0, Math.min(1, -(ax * dx + ay * dy) / L)) : 0;
    if (Math.hypot(ax + t * dx, ay + t * dy) < c.r) return true;
  }
  return false;
}
// Things sorted by the squares of land they touch, for finding what's close by quickly. All in metres.
class Squares {
  constructor(size) { this.size = size; this.all = new Map(); }
  put(x0, y0, x1, y1, thing) {
    const S = this.size;
    for (let i = Math.floor(x0 / S); i <= Math.floor(x1 / S); i++) for (let j = Math.floor(y0 / S); j <= Math.floor(y1 / S); j++) { const k = i + ',' + j, l = this.all.get(k); if (l) l.push(thing); else this.all.set(k, [thing]); }
  }
  at(x, y) { return this.all.get(Math.floor(x / this.size) + ',' + Math.floor(y / this.size)) || []; }
  within(x0, y0, x1, y1) {
    const S = this.size, found = new Set();
    for (let i = Math.floor(x0 / S); i <= Math.floor(x1 / S); i++) for (let j = Math.floor(y0 / S); j <= Math.floor(y1 / S); j++) for (const t of this.all.get(i + ',' + j) || []) found.add(t);
    return [...found];
  }
}
function inPoly(x, y, rings) {
  let inside = false;
  for (const ring of rings) for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i], [xj, yj] = ring[j];
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}
