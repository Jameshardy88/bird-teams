// The town map: a flat, top-down map of the area around you (about 2 km each way), with a row of one-tap views
// (mapviews.js). "Map" is the plain map, with switches behind the Show button to show
// or hide outposts by resource and holder, the things players have built, territory, how far your birds reach,
// and birds in the air with the paths they're flying.
import { resIcon, viewIcon, TAB_ICON } from './art.js?v=175';
import { VIEWS, MAIN_VIEWS } from './mapviews.js?v=175';
import { trailLayers, trailFeatures } from './trails.js?v=175';

export const OV_RADIUS = 2000; // metres around you

const STYLE = {
  version: 8,
  sources: { omt: { type: 'vector', url: 'https://tiles.openfreemap.org/planet', attribution: '© OpenFreeMap © OpenMapTiles © OpenStreetMap contributors' } },
  layers: [
    { id: 'bg', type: 'background', paint: { 'background-color': '#e9dfc4' } },
    { id: 'land', type: 'fill', source: 'omt', 'source-layer': 'landcover', paint: { 'fill-color': ['match', ['get', 'class'], 'wood', '#a9c27e', 'farmland', '#e6cf96', 'sand', '#efd59b', '#c4d79a'] } },
    { id: 'park', type: 'fill', source: 'omt', 'source-layer': 'park', paint: { 'fill-color': '#b6cf86' } },
    { id: 'water', type: 'fill', source: 'omt', 'source-layer': 'water', paint: { 'fill-color': '#8db8c0' } },
    { id: 'building', type: 'fill', source: 'omt', 'source-layer': 'building', minzoom: 14, paint: { 'fill-color': '#d9ccb2' } },
    { id: 'road', type: 'line', source: 'omt', 'source-layer': 'transportation', filter: ['!=', ['get', 'class'], 'rail'],
      paint: { 'line-color': '#fbf3dc', 'line-width': ['interpolate', ['linear'], ['zoom'], 12, ['match', ['get', 'class'], ['motorway', 'trunk', 'primary'], 2.5, 0.8], 16, ['match', ['get', 'class'], ['motorway', 'trunk', 'primary'], 9, ['path', 'track'], 1.5, 5]] } },
  ],
};

const STRUCT_ICON = { tree: '🌳', tower: '🗼', waystation: '🛖', secret: '💎', banner: '🚩', table: '🐦' };
export const OV_FILTERS = [
  { group: 'Show', items: [['territory', 'Territory'], ['range', 'Bird range'], ['scouted', 'Scouted'], ['birds', 'Birds'], ['paths', 'Flight paths']] },
  { group: 'Resources', items: [['wood', 'Wood'], ['grain', 'Grain'], ['stone', 'Stone'], ['diamonds', 'Diamonds']] },
  { group: 'Held by', items: [['mine', 'You'], ['team', 'Your team'], ['enemy', 'Other teams'], ['pigeon', 'Pigeons']] },
  { group: 'Built', items: [['tree', 'Great trees'], ['tower', 'Watchtowers'], ['waystation', 'Waystations'], ['secret', 'Secret waystations'], ['banner', 'Banners'], ['table', 'Bird tables']] },
];

function circle(lat, lng, r, n = 48) {
  const out = [], kx = 111320 * Math.cos((lat * Math.PI) / 180), ky = 110540;
  for (let i = 0; i <= n; i++) { const a = (i / n) * Math.PI * 2; out.push([lng + (Math.cos(a) * r) / kx, lat + (Math.sin(a) * r) / ky]); }
  return out;
}

const BIRD = '<svg width="13" height="8" viewBox="-7 -3 14 6" aria-hidden="true"><path d="M-6 1q3-4 6 0q3-4 6 0" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"/></svg>';

// One pin in a view. part: how full its ring is (0 to 1). hot: it matters most, so it stands out.
function viewPin(q) {
  if (q.dot) return ['<span class="ov-dot"></span>', 'ov-op dot'];
  const ring = q.part != null ? `--p:${Math.round(q.part * 100)}%;` : '', px = q.size ? `width:${Math.round(q.size)}px;height:${Math.round(q.size)}px;` : '';
  const cls = ['ov-res', q.square ? 'sq' : '', q.part != null ? 'ring' : '', q.fill ? 'fill' : '', q.dash ? 'dash' : ''].filter(Boolean).join(' ');
  return [`<span class="${cls}" style="--c:${q.color};border-color:${q.color};${ring}${px}">${q.svg || q.icon || resIcon(q.res, q.size ? Math.round(q.size * 0.62) : 18)}</span>${q.tag ? `<b style="background:${q.color}">${q.tag}</b>` : ''}`,
    `ov-op ov-v${q.hot ? ' hot' : ''}${q.faint ? ' faint' : ''}`];
}

export class Overview {
  constructor(el, { onPick, onEmpty, filters, onFilters, view, onView, getView, onButton }) {
    this.el = el; this.view = VIEWS.some((v) => v.id === view) ? view : 'all'; this.onView = onView; this.getView = getView; this.onPick = onPick; this.onEmpty = onEmpty; this.onFilters = onFilters;
    this.on = { ...Object.fromEntries(OV_FILTERS.flatMap((g) => g.items.map(([k]) => [k, true]))), ...(filters || {}) };
    this.markers = [];
    el.querySelector('.ov-chips').addEventListener('click', (e) => {
      const b = e.target.closest('button[data-f]'); if (!b) return;
      this.on[b.dataset.f] = !this.on[b.dataset.f];
      this.onFilters?.(this.on);
      this.draw(); this.drawAir();
    });
    const strip = el.querySelector('.ov-views');
    strip.innerHTML = VIEWS.slice(0, MAIN_VIEWS).map((v) => `<button data-v="${v.id}">${viewIcon(v.id)}<span>${v.name}</span><em hidden></em></button>`).join('')
      + '<button class="ov-more" aria-haspopup="true" aria-expanded="false"><i></i><span></span><em hidden></em></button>';
    strip.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.v) this.setView(b.dataset.v); else this.setMore(!this.more); });
    // The other views, in a list that opens above the More button.
    const list = el.querySelector('.ov-list');
    list.innerHTML = VIEWS.slice(MAIN_VIEWS).map((v) => `<button data-v="${v.id}">${viewIcon(v.id, 32)}<span><b>${v.name}</b><small>${v.ask}</small></span><em hidden></em></button>`).join('');
    list.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) this.setView(b.dataset.v); });
    // Tapping anywhere else puts the list away.
    document.addEventListener('pointerdown', (e) => { if (this.more && !e.target.closest('.ov-list, .ov-more')) this.setMore(false); }, true);
    document.addEventListener('keydown', (e) => { if (this.more && e.key === 'Escape') { this.setMore(false); strip.querySelector('.ov-more').focus(); } });
    this.showBtn = el.querySelector('.ov-show');
    this.showBtn.addEventListener('click', () => this.setPanel(!this.panel));
    el.querySelector('.ov-note').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.do) this.onPick('plan', b.dataset.do); else if (this.now?.btn) onButton(this.now.btn); });
  }
  setMore(open) {
    if (open) this.onEmpty?.(); // a card would cover the list
    this.more = open;
    this.el.querySelector('.ov-list').hidden = !open;
    this.el.querySelector('.ov-more').setAttribute('aria-expanded', String(open));
  }
  // The switches fold away, so the map gets the screen.
  setPanel(open) {
    this.panel = open && this.view === 'all';
    this.el.querySelector('.ov-chips').hidden = !this.panel;
    this.showBtn.hidden = this.view !== 'all'; this.showBtn.setAttribute('aria-expanded', String(!!this.panel));
    this.map?.resize();
  }
  setView(id) {
    this.view = id; this.onView?.(id); this.setMore(false);
    this.onEmpty?.(); // put any open card away: it belongs to the last view
    this.look(); this.setPanel(false); this.draw(); this.drawAir(); this.map?.resize(); this.fit();
  }
  // Work out what the view shows now. True if it's different from last time.
  look() {
    const { view, counts } = this.getView(this.view), sig = JSON.stringify([this.view, view]);
    this.now = view;
    // More takes on the look of the view you picked from it, so you can always see where you are.
    const other = VIEWS.slice(MAIN_VIEWS), cur = other.find((v) => v.id === this.view), more = this.el.querySelector('.ov-more'), n = other.reduce((a, v) => a + (v.id === cur?.id ? 0 : counts[v.id] || 0), 0);
    more.classList.toggle('on', !!cur); more.querySelector('em').hidden = !n; more.querySelector('em').textContent = n;
    if (more.dataset.is !== this.view) { more.dataset.is = this.view; more.querySelector('i').innerHTML = viewIcon(cur?.id || 'more'); more.querySelector('span').textContent = cur?.name || 'More'; more.setAttribute('aria-label', cur ? `${cur.name}: change to another view` : 'More views'); }
    for (const b of this.el.querySelectorAll('.ov-views button[data-v], .ov-list button')) {
      const n = counts[b.dataset.v] || 0, em = b.querySelector('em'), on = b.dataset.v === this.view;
      b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); em.hidden = !n; em.textContent = n;
    }
    const changed = sig !== this.nowSig; this.nowSig = sig; return changed;
  }
  // Let the map reach everything the view shows, and bring it all into sight.
  fit() {
    if (!this.map || !this.base) return;
    const b = [[...this.base[0]], [...this.base[1]]], pins = this.now?.pins || [], pad = 0.008, me = this.data.me;
    for (const q of pins) { b[0] = [Math.min(b[0][0], q.lng - pad), Math.min(b[0][1], q.lat - pad)]; b[1] = [Math.max(b[1][0], q.lng + pad), Math.max(b[1][1], q.lat + pad)]; }
    if (this.now?.room) { const kx = this.now.room / (111320 * Math.cos((me.lat * Math.PI) / 180)), ky = this.now.room / 110540; b[0] = [Math.min(b[0][0], me.lng - kx), Math.min(b[0][1], me.lat - ky)]; b[1] = [Math.max(b[1][0], me.lng + kx), Math.max(b[1][1], me.lat + ky)]; }
    this.map.setMaxBounds(b);
    if (this.now?.show) { const c = circle(me.lat, me.lng, this.now.show, 4); this.map.fitBounds([[c[2][0], c[3][1]], [c[0][0], c[1][1]]], { padding: 0, duration: 0 }); return; }
    const main = pins.filter((q) => !q.dot); if (!main.length) return;
    const xs = [me.lng, ...main.map((q) => q.lng)], ys = [me.lat, ...main.map((q) => q.lat)];
    this.map.fitBounds([[Math.min(...xs), Math.min(...ys)], [Math.max(...xs), Math.max(...ys)]], { padding: 36, maxZoom: 15.5, duration: matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 500 });
  }
  open(data) {
    this.data = data; this.sel = null; this.look();
    this.show();
    const centre = [data.me.lng, data.me.lat];
    const kx = 111320 * Math.cos((data.me.lat * Math.PI) / 180), ky = 110540, R = OV_RADIUS * 1.6;
    const bounds = [[centre[0] - R / kx, centre[1] - R / ky], [centre[0] + R / kx, centre[1] + R / ky]];
    // stretch it to take in everywhere your scouts have been, with room round the edges
    for (const [lng, lat] of trailFeatures(data.trails).features.flatMap((f) => (f.geometry.type === 'Polygon' ? f.geometry.coordinates[0] : f.geometry.coordinates))) {
      const pad = 600;
      bounds[0] = [Math.min(bounds[0][0], lng - pad / kx), Math.min(bounds[0][1], lat - pad / ky)];
      bounds[1] = [Math.max(bounds[1][0], lng + pad / kx), Math.max(bounds[1][1], lat + pad / ky)];
    }
    // and the whole of your own birds' flights
    for (const q of data.flights.filter((f) => f.own).flatMap((f) => f.pts)) {
      const pad = 600;
      bounds[0] = [Math.min(bounds[0][0], q[0] - pad / kx), Math.min(bounds[0][1], q[1] - pad / ky)];
      bounds[1] = [Math.max(bounds[1][0], q[0] + pad / kx), Math.max(bounds[1][1], q[1] + pad / ky)];
    }
    if (!this.map) {
      this.map = new maplibregl.Map({ container: this.el.querySelector('.ov-map'), style: STYLE, center: centre, zoom: 13.6, minZoom: 9, maxZoom: 17, pitchWithRotate: false, dragRotate: false, attributionControl: { compact: true } });
      this.map.touchZoomRotate.disableRotation();
      this.map.on('click', (e) => { if (this.now?.tap && !document.body.classList.contains('sheet-open')) this.onPick('goal', { lat: e.lngLat.lat, lng: e.lngLat.lng }); else this.onEmpty?.(); });
      // The map credits start folded away as a small "i": tap it to read them.
      this.map.once('load', () => this.map.getContainer().querySelector('.maplibregl-ctrl-attrib')?.classList.remove('maplibregl-compact-show'));
      this.map.on('load', () => {
        this.map.addSource('areas', { type: 'geojson', data: { type: 'FeatureCollection', features: [] } });
        this.map.addLayer({ id: 'areas-fill', type: 'fill', source: 'areas', paint: { 'fill-color': ['get', 'color'], 'fill-opacity': ['get', 'op'] } });
        this.map.addLayer({ id: 'areas-line', type: 'line', source: 'areas', paint: { 'line-color': ['get', 'color'], 'line-width': 1.5, 'line-opacity': ['*', 3, ['get', 'op']], 'line-dasharray': [2, 2] } });
        this.map.addSource('links', { type: 'geojson', data: { type: 'FeatureCollection', features: [] } });
        this.map.addLayer({ id: 'links-back', type: 'line', source: 'links', layout: { 'line-cap': 'round' }, paint: { 'line-color': '#fffdf6', 'line-width': 7, 'line-opacity': 0.85 } });
        this.map.addLayer({ id: 'links-dash', type: 'line', source: 'links', filter: ['get', 'dash'], paint: { 'line-color': ['get', 'color'], 'line-width': 3, 'line-dasharray': [2, 1] } });
        this.map.addLayer({ id: 'links', type: 'line', source: 'links', filter: ['!', ['get', 'dash']], layout: { 'line-cap': 'round' }, paint: { 'line-color': ['get', 'color'], 'line-width': 4 } });
        this.map.addSource('trails', { type: 'geojson', data: { type: 'FeatureCollection', features: [] } });
        for (const l of trailLayers('trails')) this.map.addLayer(l);
        this.map.addSource('paths', { type: 'geojson', data: { type: 'FeatureCollection', features: [] } });
        this.map.addLayer({ id: 'paths', type: 'line', source: 'paths', layout: { 'line-cap': 'round' }, paint: { 'line-color': ['get', 'color'], 'line-width': 3, 'line-dasharray': [0.1, 2], 'line-opacity': 0.9 } });
        this.loaded = true; this.draw(); this.drawAir();
      });
    } else {
      this.map.resize();
      this.map.jumpTo({ center: centre, zoom: 13.6 });
    }
    this.map.setMaxBounds(bounds); this.base = bounds;
    this.setPanel(false); this.draw(); this.drawAir();
    this.map.resize(); // the rows round the map have just been drawn, so its size has changed
    this.fit();
  }
  close() { this.setMore(false); this.el.hidden = true; document.body.classList.remove('in-town'); }
  // Bring the map back just as you left it: same spot, same zoom.
  show() { this.el.hidden = false; document.body.classList.add('in-town'); }
  // Redraw with the latest news, without moving the map.
  refresh(data) { this.data = data; this.look(); this.draw(); this.drawAir(); }
  // Ring the thing whose card is open (null for none).
  select(key) { this.sel = key; for (const m of this.markers) m.getElement().classList.toggle('sel', !!key && m.key === key); }
  // Everything in the air, and the ground your scouts have covered. air() gives { scouts, trails, flights } and is only
  // asked for while the map is open. Called every second.
  setAir(air) { if (this.data && !this.el.hidden) { Object.assign(this.data, air()); this.drawAir(); this.live(); } }
  // Countdowns and new attacks: looked at every 5 seconds, and redrawn only if something changed.
  live() { const t = Date.now(); if (t - (this.liveAt || 0) < 5000) return; this.liveAt = t; if (this.look() && this.now) this.draw(); }
  drawAir() { this.drawScouts(); this.drawFlights(); }
  // Birds in the air (scouts have their own markers), and dotted lines along the way they're going.
  drawFlights() {
    const d = this.data; if (!d || !this.map) return;
    const v = this.now, birds = v ? v.air : this.on.birds, paths = v ? v.air : this.on.paths;
    if (this.loaded) {
      const lines = paths ? d.flights.map((f) => ({ type: 'Feature', properties: { color: f.color }, geometry: { type: 'LineString', coordinates: f.pts } })) : [];
      const sig = JSON.stringify(lines);
      if (sig !== this.pathSig) { this.pathSig = sig; this.map.getSource('paths').setData({ type: 'FeatureCollection', features: lines }); }
    }
    const had = (this.birdMks ||= new Map()), show = birds ? d.flights.filter((f) => !f.scout) : [], ids = new Set(show.map((f) => f.id));
    for (const [id, m] of had) if (!ids.has(id)) { m.remove(); had.delete(id); }
    for (const f of show) {
      let m = had.get(f.id);
      if (!m) {
        const el = document.createElement('div'); el.className = 'ov-mk ov-bird'; el.style.background = f.color; el.innerHTML = BIRD + f.label;
        m = new maplibregl.Marker({ element: el }).setLngLat(f.at).addTo(this.map); had.set(f.id, m);
      }
      m.setLngLat(f.at);
    }
  }
  drawScouts() {
    const d = this.data; if (!d || !this.map) return;
    if (this.loaded) this.map.getSource('trails').setData(trailFeatures(!this.now && this.on.scouted ? d.trails : []));
    const had = (this.scoutMks ||= new Map()), scouts = !this.now && this.on.birds ? d.scouts : [], ids = new Set(scouts.map((s) => s.id));
    for (const [id, m] of had) if (!ids.has(id)) { m.remove(); had.delete(id); }
    for (const s of scouts) {
      let m = had.get(s.id);
      if (!m) {
        const el = document.createElement('button'); el.className = 'ov-mk ov-scout'; el.style.background = s.color; el.textContent = '🔭'; el.setAttribute('aria-label', 'Fly with this scout');
        el.addEventListener('click', (e) => { e.stopPropagation(); this.onPick('scout', s.id); });
        m = new maplibregl.Marker({ element: el }).setLngLat([s.lng, s.lat]).addTo(this.map); had.set(s.id, m);
      }
      m.setLngLat([s.lng, s.lat]);
    }
  }
  draw() {
    const d = this.data; if (!d || !this.map) return;
    const on = this.on, v = this.now;
    // the switches
    this.el.querySelector('.ov-chips').innerHTML = OV_FILTERS.map((g) => `<div class="ov-group"><span>${g.group}</span>${g.items.map(([k, label]) =>
      `<button data-f="${k}" class="${on[k] ? 'on' : ''}">${g.group === 'Resources' ? resIcon(k, 16) : g.group === 'Built' ? STRUCT_ICON[k] : ''}${label}</button>`).join('')}</div>`).join('');
    // territory and range
    if (this.loaded) {
      const feats = [];
      if (v ? v.range : on.range) for (const c of d.range) feats.push({ type: 'Feature', properties: { color: '#2563eb', op: v?.areas || v?.tap ? 0.13 : 0.05 }, geometry: { type: 'Polygon', coordinates: [circle(c.lat, c.lng, c.r)] } });
      if (v ? v.ground : on.territory) for (const c of d.territory) feats.push({ type: 'Feature', properties: { color: c.color, op: 0.28 * c.k }, geometry: { type: 'Polygon', coordinates: c.rings } });
      for (const a of v?.areas || []) feats.push({ type: 'Feature', properties: { color: a.color, op: 0.33 }, geometry: { type: 'Polygon', coordinates: [a.ring] } });
      this.map.getSource('areas').setData({ type: 'FeatureCollection', features: feats });
      this.map.getSource('links').setData({ type: 'FeatureCollection', features: (v?.lines || []).map((l) => ({ type: 'Feature', properties: { color: l.color, dash: !!l.dash }, geometry: { type: 'LineString', coordinates: l.pts } })) });
    }
    this.el.querySelector('.ov-ground').innerHTML = (v ? v.ground : on.territory) ? d.ground : '';
    const info = VIEWS.find((x) => x.id === this.view), note = this.el.querySelector('.ov-note');
    note.hidden = !v;
    note.innerHTML = v ? `<div class="ov-say"><p>${v.note}</p>${v.btn ? `<button${v.btn.do ? ` data-do="${v.btn.do}"` : ''}>${v.btn.label} ›</button>` : ''}</div>${v.menu ? `<div class="ov-menu">${v.menu.map((a) => `<button data-do="${a.do}">${a.img ? `<img src="${a.img}" alt="">` : viewIcon('plan', 40)}<b>${a.label}</b><small>${a.sub}</small></button>`).join('')}</div>` : ''}${v.acts ? `<div class="ov-acts">${v.acts.map((a) => `<button data-do="${a.do}" class="${a.on ? 'on' : a.go ? 'go-act' : ''}"${a.on != null ? ` aria-pressed="${!!a.on}"` : ''}>${a.label}</button>`).join('')}</div>` : ''}${v.pins.length ? `<div class="ov-key">${v.key.map(([c, l]) => `<span><i style="background:${c}"></i>${l}</span>`).join('')}</div>` : ''}` : '';
    // markers
    for (const m of this.markers) m.remove();
    this.markers = [];
    const add = (lat, lng, html, cls, pick, key, label) => {
      const el = document.createElement('div'); if (label) el.setAttribute('aria-label', label); el.className = 'ov-mk ' + cls; el.innerHTML = html;
      if (pick) el.addEventListener('click', (e) => { e.stopPropagation(); pick(); });
      const m = new maplibregl.Marker({ element: el }).setLngLat([lng, lat]).addTo(this.map);
      m.key = key; this.markers.push(m);
    };
    let shown = 0;
    if (v) for (const q of v.pins) {
      const [html, cls] = viewPin(q);
      add(q.lat, q.lng, html, cls, () => { if (q.pick[0] === 'zoom' || q.pick[0] === 'spot') this.map.easeTo({ center: [q.lng, q.lat], zoom: Math.max(14, this.map.getZoom()) }); if (q.pick[0] !== 'zoom') this.onPick(...q.pick); }, q.key, q.label);
    }
    else for (const o of d.outposts) {
      if (!on[o.res] || !on[o.group]) continue;
      shown++;
      add(o.lat, o.lng, `<span class="ov-res" style="border-color:${o.color}">${resIcon(o.res, 18)}</span>${o.count ? `<b style="background:${o.color}">${o.count}</b>` : ''}`, 'ov-op', () => this.onPick('outpost', o.id), 'outpost:' + o.id);
    }
    if (!v) for (const s of d.structs) {
      if (!on[s.kind]) continue;
      shown++;
      add(s.lat, s.lng, `<span class="ov-st" style="border-color:${s.color}">${STRUCT_ICON[s.kind]}</span>${s.badge ? `<b style="background:${s.color}">${s.badge}</b>` : ''}`, 'ov-s', () => this.onPick('struct', s.id), 'struct:' + s.id);
    }
    for (const n of d.nests) add(n.lat, n.lng, v ? `<span class="ov-home" style="background:${n.color}"><svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">${TAB_ICON.nest}</svg></span>` : `<span class="ov-nest" style="background:${n.color}">${n.name}</span>`, 'ov-n', () => this.onPick('nest', n.id), null, n.name);
    add(d.me.lat, d.me.lng, `<span class="ov-me" style="background:${d.me.color}"></span>`, 'ov-you');
    this.el.querySelector('.ov-top b').textContent = v ? info.name : 'Town map';
    this.el.querySelector('.ov-count').textContent = v ? info.ask : `${shown} shown within ${(OV_RADIUS / 1609).toFixed(1)} miles${d.trails.length ? ' or scouted' : ''}`;
    this.select(this.sel);
  }
}
