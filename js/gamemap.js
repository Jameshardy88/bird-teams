// The game map: a tilted 3D map with game colours, built on MapLibre and free OpenFreeMap tiles.
import { World3D, REF_ZOOM } from './models.js?v=19';
// It offers a few simple calls so the rest of the game doesn't need to know about MapLibre.

const C = {
  ground: '#9fdc86', grass: '#8fd47a', wood: '#5fb357', park: '#7fcd6a', farm: '#b7e08f',
  water: '#63c3ef', waterEdge: '#3fa7dc', road: '#f4e2b2', roadEdge: '#cfa868', path: '#ead39a',
  building: '#fbf1dc', buildingTop: '#f3dfb8', rail: '#b9a27a',
};

const WALL_H = ['max', 4, ['*', 0.55, ['min', ['coalesce', ['get', 'render_height'], 6], 24]]];

const STYLE = {
  version: 8,
  sky: { 'sky-color': '#7cc8f2', 'horizon-color': '#e9f6ff', 'fog-color': '#e4f1d6', 'sky-horizon-blend': 0.6, 'horizon-fog-blend': 0.7, 'fog-ground-blend': 0.75 },
  sources: { omt: { type: 'vector', url: 'https://tiles.openfreemap.org/planet', attribution: '© OpenFreeMap © OpenMapTiles © OpenStreetMap contributors' } },
  layers: [
    { id: 'bg', type: 'background', paint: { 'background-pattern': 'grass' } },
    { id: 'landcover', type: 'fill', source: 'omt', 'source-layer': 'landcover',
      paint: { 'fill-color': ['match', ['get', 'class'], 'wood', C.wood, 'grass', C.grass, 'farmland', C.farm, 'sand', '#f3e2a9', 'wetland', '#8fd0b0', C.grass] } },
    { id: 'landcover-grass', type: 'fill', source: 'omt', 'source-layer': 'landcover', filter: ['in', ['get', 'class'], ['literal', ['grass', 'wood']]],
      paint: { 'fill-pattern': ['match', ['get', 'class'], 'wood', 'forest', 'grass'] } },
    { id: 'landuse', type: 'fill', source: 'omt', 'source-layer': 'landuse',
      paint: { 'fill-color': ['match', ['get', 'class'], 'residential', '#a9df90', 'cemetery', '#86c977', 'pitch', '#7ccf6e', 'school', '#b2e397', '#a6dc8e'], 'fill-opacity': 0.55 } },
    { id: 'park', type: 'fill', source: 'omt', 'source-layer': 'park', paint: { 'fill-pattern': 'lawn' } },
    { id: 'water', type: 'fill', source: 'omt', 'source-layer': 'water', paint: { 'fill-color': C.water, 'fill-outline-color': C.waterEdge } },
    { id: 'waterway', type: 'line', source: 'omt', 'source-layer': 'waterway', paint: { 'line-color': C.water, 'line-width': ['interpolate', ['linear'], ['zoom'], 12, 1, 18, 8] } },
    { id: 'road-edge', type: 'line', source: 'omt', 'source-layer': 'transportation',
      filter: ['all', ['==', ['geometry-type'], 'LineString'], ['!', ['in', ['get', 'class'], ['literal', ['rail', 'transit', 'path', 'ferry']]]]],
      layout: { 'line-cap': 'round', 'line-join': 'round' },
      paint: { 'line-color': C.roadEdge, 'line-width': ['interpolate', ['exponential', 1.6], ['zoom'], 12, 1.5, 15, 7, 18, 30] } },
    { id: 'road', type: 'line', source: 'omt', 'source-layer': 'transportation',
      filter: ['all', ['==', ['geometry-type'], 'LineString'], ['!', ['in', ['get', 'class'], ['literal', ['rail', 'transit', 'path', 'ferry']]]]],
      layout: { 'line-cap': 'round', 'line-join': 'round' },
      paint: { 'line-color': C.road, 'line-width': ['interpolate', ['exponential', 1.6], ['zoom'], 12, 0.8, 15, 5, 18, 24] } },
    { id: 'path', type: 'line', source: 'omt', 'source-layer': 'transportation',
      filter: ['==', ['get', 'class'], 'path'], layout: { 'line-cap': 'round' },
      paint: { 'line-color': C.path, 'line-width': ['interpolate', ['linear'], ['zoom'], 14, 1, 18, 5], 'line-dasharray': [2, 1.5] } },
    { id: 'rail', type: 'line', source: 'omt', 'source-layer': 'transportation', filter: ['in', ['get', 'class'], ['literal', ['rail', 'transit']]],
      paint: { 'line-color': C.rail, 'line-width': 2, 'line-dasharray': [3, 2] } },
    { id: 'buildings', type: 'fill-extrusion', source: 'omt', 'source-layer': 'building', minzoom: 14,
      paint: {
        'fill-extrusion-pattern': 'wall',
        'fill-extrusion-height': WALL_H,
        'fill-extrusion-base': 0,
        'fill-extrusion-opacity': 1,
      } },
    { id: 'roofs', type: 'fill-extrusion', source: 'omt', 'source-layer': 'building', minzoom: 14,
      paint: {
        'fill-extrusion-color': ['match', ['%', ['floor', ['/', ['to-number', ['id'], 0], 10]], 6],
          0, '#c0684c', 1, '#6f7f91', 2, '#9a6a45', 3, '#7f8f5a', 4, '#b5835a', '#5f6b78'],
        'fill-extrusion-base': WALL_H,
        'fill-extrusion-height': ['+', WALL_H, 1.6],
        'fill-extrusion-opacity': 1,
      } },
    { id: 'flights', type: 'line', source: 'flights', layout: { 'line-cap': 'round' },
      paint: { 'line-color': ['get', 'color'], 'line-width': 4, 'line-dasharray': [0.2, 2] } },
    { id: 'range-fill', type: 'fill', source: 'range', paint: { 'fill-color': ['get', 'color'], 'fill-opacity': 0.1 } },
    { id: 'range-line', type: 'line', source: 'range', paint: { 'line-color': ['get', 'color'], 'line-width': 2.5, 'line-opacity': 0.6 } },
  ],
};
const EMPTY = { type: 'FeatureCollection', features: [] };
STYLE.sources.flights = { type: 'geojson', data: EMPTY };
STYLE.sources.range = { type: 'geojson', data: EMPTY };
// Map buildings come in merged blocks. When a block touches one of our models the whole block is hidden,
// and its other buildings are drawn again from here.
STYLE.sources.bldExtra = { type: 'geojson', data: EMPTY };
{
  const i = STYLE.layers.findIndex((l) => l.id === 'roofs');
  const copy = (l) => { const c = { ...l, id: l.id + '2', source: 'bldExtra' }; delete c['source-layer']; return c; };
  STYLE.layers.splice(i + 1, 0, copy(STYLE.layers[i - 1]), copy(STYLE.layers[i]));
}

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
function pattern(name) {
  const size = name === 'wall' ? 32 : 64;
  const c = document.createElement('canvas'); c.width = c.height = size;
  const g = c.getContext('2d'), r = rand(name.length * 977 + 13);
  if (name === 'wall') {
    g.fillStyle = '#f6ead1'; g.fillRect(0, 0, 32, 32);
    g.fillStyle = '#e6d5b4'; g.fillRect(0, 30, 32, 2);
    for (const x of [5, 19]) {
      g.fillStyle = '#8a6a4a'; g.fillRect(x - 1, 8, 10, 14);
      g.fillStyle = '#9fd0ea'; g.fillRect(x, 9, 8, 12);
      g.fillStyle = '#d8eef8'; g.fillRect(x, 9, 3, 12);
      g.fillStyle = '#8a6a4a'; g.fillRect(x, 14.5, 8, 1);
    }
  } else {
    const base = { grass: '#93d67c', lawn: '#86cf6c', forest: '#5fae55' }[name];
    g.fillStyle = base; g.fillRect(0, 0, 64, 64);
    const tuft = name === 'forest' ? ['#4f9a47', '#6fbe60'] : ['#7cc566', '#a9e08f'];
    for (let i = 0; i < 46; i++) {
      const x = r() * 64, y = r() * 64;
      g.strokeStyle = tuft[i % 2]; g.lineWidth = 1.3; g.beginPath();
      g.moveTo(x, y); g.lineTo(x - 1.5, y - 3.5); g.moveTo(x, y); g.lineTo(x + 0.3, y - 4); g.moveTo(x, y); g.lineTo(x + 2, y - 3); g.stroke();
    }
    if (name !== 'forest') for (let i = 0; i < 5; i++) {
      const x = r() * 64, y = r() * 64;
      g.fillStyle = ['#fff7c2', '#f9a8d4', '#fde047', '#ffffff'][i % 4];
      g.beginPath(); g.arc(x, y, 1.4, 0, Math.PI * 2); g.fill();
    }
  }
  return g.getImageData(0, 0, size, size);
}

export class GameMap {
  constructor(el) {
    this.map = new maplibregl.Map({
      container: el, style: STYLE, center: [-0.09, 51.505], zoom: 16.5, pitch: 55, bearing: 0,
      maxPitch: 70, minZoom: 12, maxZoom: 18.5, attributionControl: { compact: true }, dragRotate: true, pitchWithRotate: true,
    });
    this.map.on('styleimagemissing', (e) => {
      if (['grass', 'lawn', 'forest', 'wall'].includes(e.id) && !this.map.hasImage(e.id)) this.map.addImage(e.id, pattern(e.id));
    });
    this.ready = new Promise((r) => this.map.once('load', r));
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
      const c = this.map.getCenter(), key = `${c.lng.toFixed(3)},${c.lat.toFixed(3)},${Math.round(this.map.getZoom())}`;
      if (key !== last) { last = key; this.scatter(); } else this.hideBuildings();
    });
    this.ready.then(() => this.map.addLayer(this.world.layer));
  }
  // Spots where our own models stand: map buildings and trees there are hidden so they don't clash.
  setClearings(list) {
    const key = JSON.stringify(list.map((c) => [c.lat.toFixed(5), c.lng.toFixed(5), c.r]));
    if (key === this.clearKey) return;
    this.clearKey = key; this.clearings = list;
    clearTimeout(this.clearT);
    this.clearT = setTimeout(() => this.ready.then(() => this.scatter()), 150);
  }
  // Hide map buildings that touch a clearing. Blocks are merged shapes, so the touching block is hidden
  // and its parts that don't touch a clearing are drawn again by the copy layers.
  hideBuildings() {
    const cl = this.clearings || [];
    if (this.hiddenFor !== this.clearKey) {
      this.hiddenFor = this.clearKey;
      const byR = new Map();
      for (const c of cl) { if (!byR.has(c.r)) byR.set(c.r, []); byR.get(c.r).push([c.lng, c.lat]); }
      const tests = [...byR].map(([r, pts]) => ['>', ['distance', { type: 'MultiPoint', coordinates: pts }], r]);
      const filter = tests.length ? ['all', ...tests] : null;
      for (const l of ['buildings', 'roofs']) if (this.map.getLayer(l)) this.map.setFilter(l, filter);
    }
    const extra = [], seen = new Set();
    if (cl.length) for (const f of this.map.querySourceFeatures('omt', { sourceLayer: 'building' })) {
      const polys = f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.type === 'MultiPolygon' ? f.geometry.coordinates : [];
      const near = polys.map((poly) => cl.some((c) => nearPoly(c, poly)));
      if (!near.some(Boolean)) continue;
      polys.forEach((poly, i) => {
        if (near[i]) return;
        const k = poly[0][0].join(',') + poly[0].length;
        if (seen.has(k)) return; seen.add(k);
        extra.push({ type: 'Feature', id: f.id, properties: f.properties, geometry: { type: 'Polygon', coordinates: poly } });
      });
    }
    const key = [...seen].join('|');
    if (key !== this.extraKey) { this.extraKey = key; this.map.getSource('bldExtra')?.setData({ type: 'FeatureCollection', features: extra }); }
  }
  scatter() {
    this.hideBuildings();
    if (this.map.getZoom() < 14.5) { this.world.setFoliage([]); return; }
    const cl = this.clearings || [];
    const inClearing = (x, y) => cl.some((c) => metresBetween(c.lng, c.lat, x, y) < c.r + 4);
    const bounds = this.map.getBounds();
    const feats = ['park', 'landcover', 'landuse'].flatMap((l) => this.map.querySourceFeatures('omt', { sourceLayer: l }).map((f) => ({ f, l })));
    const [bw, bs, be, bn] = [bounds.getWest(), bounds.getSouth(), bounds.getEast(), bounds.getNorth()];
    // Buildings, so no tree grows through a roof.
    const blds = [];
    for (const f of this.map.querySourceFeatures('omt', { sourceLayer: 'building' })) {
      const polys = f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.type === 'MultiPolygon' ? f.geometry.coordinates : [];
      for (const poly of polys) {
        let [x0, y0, x1, y1] = [180, 90, -180, -90];
        for (const [x, y] of poly[0]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
        const pad = 0.00006; blds.push([x0 - pad, y0 - pad, x1 + pad, y1 + pad, poly]);
      }
    }
    const onBuilding = (x, y) => blds.some(([x0, y0, x1, y1, poly]) => x >= x0 && x <= x1 && y >= y0 && y <= y1 && inPoly(x, y, poly));
    const STEP = 14; // metres between possible plant spots
    const seen = new Set(), out = [];
    const DENSITY = { wood: 0.55, forest: 0.55, park: 0.22, grass: 0.13, residential: 0.06, cemetery: 0.18, university: 0.08, school: 0.08 };
    for (const { f, l } of feats) {
      const cls = l === 'park' ? 'park' : f.properties.class;
      const dens = DENSITY[cls];
      if (!dens || !f.geometry) continue;
      const polys = f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.type === 'MultiPolygon' ? f.geometry.coordinates : [];
      for (const poly of polys) {
        let [x0, y0, x1, y1] = [180, 90, -180, -90];
        for (const [x, y] of poly[0]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
        [x0, y0, x1, y1] = [Math.max(x0, bw), Math.max(y0, bs), Math.min(x1, be), Math.min(y1, bn)];
        if (x0 > x1 || y0 > y1) continue;
        const dLat = STEP / 111320, dLng = STEP / (111320 * Math.cos((y0 * Math.PI) / 180));
        for (let gy = Math.floor(y0 / dLat); gy <= y1 / dLat; gy++) for (let gx = Math.floor(x0 / dLng); gx <= x1 / dLng; gx++) {
          const k = gx + ',' + gy;
          if (seen.has(k)) continue;
          const h = hash2(gx, gy);
          if (h > dens) continue;
          const lng = (gx + hash2(gy, gx * 3)) * dLng, lat = (gy + hash2(gx * 7, gy)) * dLat;
          if (!inPoly(lng, lat, poly) || onBuilding(lng, lat) || inClearing(lng, lat)) continue;
          seen.add(k);
          const big = cls === 'wood' || cls === 'forest' || cls === 'park' ? hash2(gx * 5, gy * 11) > 0.35 : hash2(gx, gy * 13) > 0.6;
          out.push({ lat, lng, kind: big ? 'tree' : 'bush', r: hash2(gx * 13, gy * 5) });
          if (out.length > 2500) break;
        }
      }
    }
    this.world.setFoliage(out);
  }
  on(type, cb) {
    if (type === 'click') this.map.on('click', (e) => cb({ latlng: { lat: e.lngLat.lat, lng: e.lngLat.lng } }));
    else if (type === 'dragstart') this.map.on('dragstart', cb);
  }
  setView([lat, lng], zoom) { this.map.jumpTo({ center: [lng, lat], zoom: zoom ?? this.map.getZoom() }); }
  panTo([lat, lng]) { this.map.easeTo({ center: [lng, lat], duration: 600 }); }
  marker([lat, lng], { html, className = '', anchor = 'bottom', onClick } = {}) {
    const el = document.createElement('div');
    el.className = 'mk ' + className;
    el.innerHTML = html || '';
    if (onClick) el.addEventListener('click', (e) => { e.stopPropagation(); onClick(); });
    const m = new maplibregl.Marker({ element: el, anchor, pitchAlignment: 'viewport', rotationAlignment: 'viewport' }).setLngLat([lng, lat]).addTo(this.map);
    return {
      el,
      setLatLng([la, ln]) { m.setLngLat([ln, la]); },
      setHtml(h) { el.innerHTML = h; },
      remove() { m.remove(); },
    };
  }
  async setFlights(lines) {
    await this.ready;
    this.map.getSource('flights').setData({ type: 'FeatureCollection', features: lines.map((l) => ({ type: 'Feature', properties: { color: l.color }, geometry: { type: 'LineString', coordinates: [[l.from.lng, l.from.lat], [l.to.lng, l.to.lat]] } })) });
  }
  async setRange(lat, lng, metres, color) {
    await this.ready;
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
function inPoly(x, y, rings) {
  let inside = false;
  for (const ring of rings) for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i], [xj, yj] = ring[j];
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}
