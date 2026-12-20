// The game map: a tilted 3D map with game colours, built on MapLibre and free OpenFreeMap tiles.
import { World3D, REF_ZOOM } from './models.js?v=16';
// It offers a few simple calls so the rest of the game doesn't need to know about MapLibre.

const C = {
  ground: '#9fdc86', grass: '#8fd47a', wood: '#5fb357', park: '#7fcd6a', farm: '#b7e08f',
  water: '#63c3ef', waterEdge: '#3fa7dc', road: '#f4e2b2', roadEdge: '#cfa868', path: '#ead39a',
  building: '#fbf1dc', buildingTop: '#f3dfb8', rail: '#b9a27a',
};

const STYLE = {
  version: 8,
  sources: { omt: { type: 'vector', url: 'https://tiles.openfreemap.org/planet', attribution: '© OpenFreeMap © OpenMapTiles © OpenStreetMap contributors' } },
  layers: [
    { id: 'bg', type: 'background', paint: { 'background-color': C.ground } },
    { id: 'landcover', type: 'fill', source: 'omt', 'source-layer': 'landcover',
      paint: { 'fill-color': ['match', ['get', 'class'], 'wood', C.wood, 'grass', C.grass, 'farmland', C.farm, 'sand', '#f3e2a9', 'wetland', '#8fd0b0', C.grass] } },
    { id: 'landuse', type: 'fill', source: 'omt', 'source-layer': 'landuse',
      paint: { 'fill-color': ['match', ['get', 'class'], 'residential', '#a9df90', 'cemetery', '#86c977', 'pitch', '#7ccf6e', 'school', '#b2e397', '#a6dc8e'], 'fill-opacity': 0.8 } },
    { id: 'park', type: 'fill', source: 'omt', 'source-layer': 'park', paint: { 'fill-color': C.park } },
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
        'fill-extrusion-color': ['interpolate', ['linear'], ['coalesce', ['get', 'render_height'], 6], 0, C.building, 24, C.buildingTop],
        'fill-extrusion-height': ['*', 0.5, ['min', ['coalesce', ['get', 'render_height'], 6], 24]],
        'fill-extrusion-base': 0,
        'fill-extrusion-opacity': 0.8,
        'fill-extrusion-vertical-gradient': true,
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

export class GameMap {
  constructor(el) {
    this.map = new maplibregl.Map({
      container: el, style: STYLE, center: [-0.09, 51.505], zoom: 16.5, pitch: 55, bearing: 0,
      maxPitch: 70, minZoom: 12, maxZoom: 18.5, attributionControl: { compact: true }, dragRotate: true, pitchWithRotate: true,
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
    this.ready.then(() => this.map.addLayer(this.world.layer));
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
