// The town map: a flat, top-down map. It opens on the area around you, and you can drag it anywhere: ground you've never been
// near is under fog, and ground you've explored shows its places but not who holds them (explore.js). It has a row of one-tap views
// (mapviews.js). "Map" is the plain map, with switches behind the Show button to show
// or hide outposts by resource and holder, the things players have built, territory, how far your birds reach,
// and birds in the air with the paths they're flying.
import { emblemSvg, resIcon, viewIcon, TAB_ICON, guidePinSvg } from './art.js?v=325';
import { VIEWS, MAIN_VIEWS, AFAR_MARK } from './mapviews.js?v=325';
import { trailLayers, trailFeatures } from './trails.js?v=325';

export const OV_RADIUS = 2000; // metres around you

const STYLE = {
  version: 8,
  glyphs: 'https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf',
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

// Street and town names, for views that ask for them.
const nameLayer = (id, from, extra) => ({ id, type: 'symbol', source: 'omt', 'source-layer': from, ...extra, paint: { 'text-color': '#4a2f1b', 'text-halo-color': '#fffaf0', 'text-halo-width': 1.6 },
  layout: { visibility: 'none', 'text-field': ['coalesce', ['get', 'name:en'], ['get', 'name:latin'], ['get', 'name']], 'text-font': ['Noto Sans Bold'], 'text-size': 12, ...extra.layout } });
const NAMES = [
  nameLayer('names-road', 'transportation_name', { minzoom: 13.5, layout: { 'symbol-placement': 'line', 'text-size': ['interpolate', ['linear'], ['zoom'], 14, 10, 17, 14] } }),
  nameLayer('names-place', 'place', { filter: ['in', ['get', 'class'], ['literal', ['city', 'town', 'village', 'suburb', 'hamlet']]], layout: { 'text-size': ['match', ['get', 'class'], ['city', 'town'], 16, 12] } }),
];

const STRUCT_ICON = { tree: '🌳', tower: '🗼', waystation: '🛖', secret: '💎', banner: '🚩', table: '🐦', post: '🔭', scout: '🔭', fire: '🔥', rookery: '🪶', ambush: '🌩', roost: '👑', mob: emblemSvg('pigeon', 20), guard: '🛡️', king: '👑' };
export const OV_FILTERS = [
  { group: 'Show', items: [['territory', 'Territory'], ['range', 'Bird range'], ['scouted', 'Scouted'], ['birds', 'Birds'], ['paths', 'Flight paths'], ['old', 'Found before']] },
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
  const cls = ['ov-res', q.square ? 'sq' : '', q.part != null ? 'ring' : '', q.fill ? 'fill' : '', q.dash ? 'dash' : '', q.solid ? 'solid' : '', q.size && q.icon ? 'sm' : ''].filter(Boolean).join(' ');
  return [`<span class="${cls}" style="--c:${q.color};border-color:${q.color};${ring}${px}">${q.svg || q.icon || resIcon(q.res, q.size ? Math.round(q.size * 0.62) : 18)}</span>${q.tag ? `<b style="background:${q.color}">${q.tag}</b>` : ''}${q.home ? AFAR_MARK : ''}`,
    `ov-op ov-v${q.hot ? ' hot' : ''}${q.faint ? ' faint' : ''}`];
}

export class Overview {
  constructor(el, { onPick, onEmpty, onHold, onMoved, filters, onFilters, view, onView, getView, onButton, can = () => true }) {
    this.can = can; // which views this player has so far
    this.el = el; this.view = VIEWS.some((v) => v.id === view) ? view : 'all'; this.onView = onView; this.getView = getView; this.onPick = onPick; this.onEmpty = onEmpty; this.onHold = onHold; this.onMoved = onMoved; this.onFilters = onFilters;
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
    list.innerHTML = VIEWS.slice(MAIN_VIEWS).filter((v) => !v.hide).map((v) => `<button data-v="${v.id}">${viewIcon(v.id, 32)}<span><b>${v.name}</b><small>${v.ask}</small></span><em hidden></em></button>`).join('');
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
    if (!this.can(this.view)) this.view = 'all';
    const { view, counts } = this.getView(this.view), sig = JSON.stringify([this.view, view]);
    this.now = view;
    // More takes on the look of the view you picked from it, so you can always see where you are.
    const other = VIEWS.slice(MAIN_VIEWS).filter((v) => this.can(v.id)), cur = other.find((v) => v.id === this.view), more = this.el.querySelector('.ov-more'), n = other.reduce((a, v) => a + (v.id === cur?.id || v.hide ? 0 : counts[v.id] || 0), 0);
    more.classList.toggle('on', !!cur); more.querySelector('em').hidden = !n; more.querySelector('em').textContent = n;
    if (more.dataset.is !== this.view) { more.dataset.is = this.view; more.querySelector('i').innerHTML = viewIcon(cur?.id || 'more'); more.querySelector('span').textContent = cur?.name || 'More'; more.setAttribute('aria-label', cur ? `${cur.name}: change to another view` : 'More views'); }
    for (const b of this.el.querySelectorAll('.ov-views button[data-v], .ov-list button')) {
      const n = counts[b.dataset.v] || 0, em = b.querySelector('em'), on = b.dataset.v === this.view;
      b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); em.hidden = !n; em.textContent = n;
    }
    // Views you haven't got yet stay out of sight, and with only the plain map there's nothing to choose.
    for (const b of this.el.querySelectorAll('.ov-views button[data-v], .ov-list button')) b.hidden = !this.can(b.dataset.v);
    more.hidden = !other.length;
    const strip = this.el.querySelector('.ov-views'), shown = [...strip.children].filter((b) => !b.hidden).length;
    strip.hidden = shown < 2; strip.style.gridTemplateColumns = `repeat(${shown}, 1fr)`;
    const changed = sig !== this.nowSig; this.nowSig = sig; return changed;
  }
  // Let the map reach everything the view shows, and bring it all into sight.
  fit() {
    if (!this.map) return;
    const pins = this.now?.pins || [], me = this.data.me, far = (q) => Math.hypot((q.lat - me.lat) * 110540, (q.lng - me.lng) * 111320 * Math.cos((me.lat * Math.PI) / 180)) > 10000;
    if (this.now?.show) { const c = circle(me.lat, me.lng, this.now.show, 4); this.map.fitBounds([[c[2][0], c[3][1]], [c[0][0], c[1][1]]], { padding: 0, duration: 0 }); return; }
    const main = [...pins, ...(this.now?.include || [])].filter((q) => !q.dot && !q.off && (this.now.tap || this.now.wide || !far(q))); if (!main.length) return;
    const seen = this.now.away ? main : [me, ...main], xs = seen.map((q) => q.lng), ys = seen.map((q) => q.lat);
    this.map.fitBounds([[Math.min(...xs), Math.min(...ys)], [Math.max(...xs), Math.max(...ys)]], { padding: 36, maxZoom: 15.5, duration: matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 500 });
  }
  open(data) {
    this.data = data; this.sel = null; this.look();
    this.show();
    const centre = [data.me.lng, data.me.lat];
    if (!this.map) {
      this.map = new maplibregl.Map({ container: this.el.querySelector('.ov-map'), style: STYLE, center: centre, zoom: 13.6, minZoom: 7, maxZoom: 17, pitchWithRotate: false, dragRotate: false, attributionControl: { compact: true } });
      this.map.touchZoomRotate.disableRotation(); this.holds(); this.map.on('moveend', () => this.onMoved?.());
      this.map.on('click', (e) => { const old = this.oldAt(e.point); if (old) this.onPick('old', old.properties.id); else if (this.now?.tap && !document.body.classList.contains('sheet-open')) this.onPick('goal', { lat: e.lngLat.lat, lng: e.lngLat.lng }); else this.onEmpty?.({ lat: e.lngLat.lat, lng: e.lngLat.lng }); });
      // The map credits start folded away as a small "i": tap it to read them.
      this.map.once('load', () => this.map.getContainer().querySelector('.maplibregl-ctrl-attrib')?.classList.remove('maplibregl-compact-show'));
      this.map.on('move', () => { this.drawFog(); this.homeBtn(); this.el.classList.toggle('far-out', this.map.getZoom() < 12); });
      this.map.on('load', () => {
        this.fogCv = document.createElement('canvas'); this.fogCv.width = this.fogCv.height = 1;
        this.map.addSource('fog', { type: 'canvas', canvas: this.fogCv, animate: false, coordinates: [[0, 1], [1, 1], [1, 0], [0, 0]] });
        this.map.addLayer({ id: 'fog', type: 'raster', source: 'fog', paint: { 'raster-fade-duration': 0 } });
        this.map.addSource('areas', { type: 'geojson', data: { type: 'FeatureCollection', features: [] } });
        this.map.addLayer({ id: 'areas-fill', type: 'fill', source: 'areas', paint: { 'fill-color': ['get', 'color'], 'fill-opacity': ['get', 'op'] } });
        this.map.addLayer({ id: 'areas-line', type: 'line', source: 'areas', paint: { 'line-color': ['get', 'color'], 'line-width': 1.5, 'line-opacity': ['*', 3, ['get', 'op']], 'line-dasharray': [2, 2] } });
        this.map.addSource('links', { type: 'geojson', data: { type: 'FeatureCollection', features: [] } });
        this.map.addLayer({ id: 'links-back', type: 'line', source: 'links', layout: { 'line-cap': 'round' }, paint: { 'line-color': '#fffdf6', 'line-width': 7, 'line-opacity': 0.85 } });
        this.map.addLayer({ id: 'links-dash', type: 'line', source: 'links', filter: ['get', 'dash'], paint: { 'line-color': ['get', 'color'], 'line-width': 3, 'line-dasharray': [2, 1] } });
        this.map.addLayer({ id: 'links', type: 'line', source: 'links', filter: ['!', ['get', 'dash']], layout: { 'line-cap': 'round' }, paint: { 'line-color': ['get', 'color'], 'line-width': 4 } });
        this.map.addSource('trails', { type: 'geojson', data: { type: 'FeatureCollection', features: [] } });
        for (const l of trailLayers('trails')) this.map.addLayer(l);
        for (const l of NAMES) this.map.addLayer(l);
        this.map.addSource('paths', { type: 'geojson', data: { type: 'FeatureCollection', features: [] } });
        this.map.addLayer({ id: 'paths', type: 'line', source: 'paths', layout: { 'line-cap': 'round' }, paint: { 'line-color': ['get', 'color'], 'line-width': 3, 'line-dasharray': [0.1, 2], 'line-opacity': 0.9 } });
        // Places you've found but can't see now: coloured dots when zoomed out, faded pins when zoomed in. The same for every kind.
        this.map.addSource('old', { type: 'geojson', data: { type: 'FeatureCollection', features: [] } });
        this.map.addLayer({ id: 'old-dots', type: 'circle', source: 'old', maxzoom: 12, paint: { 'circle-color': ['match', ['get', 'res'], 'wood', '#8a5a2b', 'grain', '#c98a10', 'stone', '#7b8794', 'diamonds', '#1fa3dc', '#b08900'], 'circle-radius': ['interpolate', ['linear'], ['zoom'], 7, 1, 12, 4], 'circle-opacity': 0.75 } });
        this.map.addLayer({ id: 'old-pins', type: 'symbol', source: 'old', minzoom: 12, layout: { 'icon-image': ['concat', 'old-', ['get', 'res']], 'icon-allow-overlap': true, 'icon-size': 0.9 } });
        for (const k of ['wood', 'grain', 'stone', 'gold', 'diamonds']) {
          const im = new Image(54, 54); im.onload = () => { if (!this.map.hasImage('old-' + k)) this.map.addImage('old-' + k, im, { pixelRatio: 2 }); };
          im.src = 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="54" height="54" viewBox="0 0 27 27"><circle cx="13.5" cy="13.5" r="12" fill="#f3efe4" stroke="#8b8577" stroke-width="2" stroke-dasharray="3.4 2"/><g opacity=".85">${resIcon(k, 17).replace('<svg ', '<svg x="5" y="5" ')}</g></svg>`);
        }
        this.loaded = true; this.draw(); this.drawAir();
      });
    } else {
      this.map.resize();
      this.map.jumpTo({ center: centre, zoom: 13.6 });
    }
    this.setPanel(false); this.draw(); this.drawAir();
    this.map.resize(); // the rows round the map have just been drawn, so its size has changed
    this.fit();
  }
  // Hold a finger still on the map (or right click) to pick that exact spot. The tap that ends the hold is swallowed.
  holds() {
    const box = this.map.getContainer(); let timer = null, from = null, held = 0;
    const stop = () => { clearTimeout(timer); timer = null; };
    const pick = (e) => {
      stop(); if (Date.now() - held < 800) return; held = Date.now();
      const b = box.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top, at = this.map.unproject([x, y]), side = this.map.unproject([x + 22, y]);
      this.onHold?.({ lat: at.lat, lng: at.lng }, at.distanceTo(side));
    };
    box.addEventListener('pointerdown', (e) => { stop(); held = 0; if (!e.isPrimary || e.button || e.target.closest('button, a, .maplibregl-ctrl')) return; from = e; timer = setTimeout(() => pick(from), 550); });
    box.addEventListener('pointermove', (e) => { if (timer && (!e.isPrimary || Math.hypot(e.clientX - from.clientX, e.clientY - from.clientY) > 9)) stop(); });
    for (const k of ['pointerup', 'pointercancel', 'pointerleave', 'wheel']) box.addEventListener(k, stop, { passive: true });
    box.addEventListener('contextmenu', (e) => { e.preventDefault(); if (!e.target.closest('button, a')) pick(e); });
    box.addEventListener('click', (e) => { if (held) { held = 0; e.stopPropagation(); e.preventDefault(); } }, true);
  }
  // Show (or with null, clear) the flag you're about to drop.
  setFlag(at) { if (!at && !this.flag) return; this.flag = at; if (this.data && !this.el.hidden) this.draw(); }
  // The remembered place under a tap, if any. Fingers are wide, so look a little way round it.
  oldAt(pt) {
    if (!this.loaded) return null;
    const hits = this.map.queryRenderedFeatures([[pt.x - 12, pt.y - 12], [pt.x + 12, pt.y + 12]], { layers: ['old-dots', 'old-pins'] }), d = (f) => { const q = this.map.project(f.geometry.coordinates); return Math.hypot(q.x - pt.x, q.y - pt.y); };
    return hits.sort((a, b) => d(a) - d(b))[0] || null;
  }
  // The fog is painted a bit wider than the screen, and again when you drag past the edge of it or something changes.
  drawFog() {
    const e = this.data?.explored; if (!this.loaded || !e) return;
    const off = !!this.data.noFog || !!this.now?.clear; if (off !== !!this.fogOff) { this.fogOff = off; this.map.setLayoutProperty('fog', 'visibility', off ? 'none' : 'visible'); }
    if (off) return;
    const b = this.map.getBounds(), w = b.getWest(), ea = b.getEast(), so = b.getSouth(), n = b.getNorth(), z = Math.floor(this.map.getZoom()), c = this.fogBox, sig = `${e.rev} ${z} ${this.data.liveSig}`;
    if (sig === this.fogSig && w >= c.w && ea <= c.e && so >= c.s && n <= c.n) return;
    const px = (ea - w) * 0.6, py = (n - so) * 0.6; this.fogSig = sig; this.fogBox = { w: w - px, e: ea + px, s: so - py, n: n + py };
    const corners = e.paint(this.fogCv, this.fogBox, this.data.live), src = this.map.getSource('fog');
    src.play(); src.setCoordinates(corners); this.map.once('render', () => src.pause());
  }
  // A button back to where you are, once you've dragged away.
  homeBtn() {
    const me = this.data?.me; if (!me) return;
    const q = this.map.project([me.lng, me.lat]), box = this.map.getContainer(), off = q.x < 0 || q.y < 0 || q.x > box.clientWidth || q.y > box.clientHeight;
    if (!this.home) {
      this.home = document.createElement('button'); this.home.className = 'ov-home-btn'; this.home.setAttribute('aria-label', 'Back to where you are');
      this.home.innerHTML = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/></svg>';
      this.home.onclick = (ev) => { ev.stopPropagation(); this.map.jumpTo({ center: [this.data.me.lng, this.data.me.lat], zoom: Math.max(13, this.map.getZoom()) }); };
      box.appendChild(this.home);
    }
    this.home.hidden = !off;
  }
  // While there's a Pigeon King event, a crown on the map goes to its own view.
  kingBtn() {
    if (!this.king) {
      this.king = document.createElement('button'); this.king.className = 'ov-king';
      this.king.innerHTML = '<span>👑</span>Event map'; this.king.onclick = (ev) => { ev.stopPropagation(); this.setView('king'); };
      this.map.getContainer().appendChild(this.king);
    }
    this.king.hidden = this.view === 'king' || !this.can('king');
  }
  // Show (or with null, clear) a scout trip being planned: { from, to, r }.
  setTrip(trip) { if (!trip && !this.trip) return; this.trip = trip; if (this.data && !this.el.hidden) this.draw(); }
  close() { this.trip = null; this.flag = null; this.setMore(false); this.el.hidden = true; document.body.classList.remove('in-town'); this.onMoved?.(); }
  // Bring the map back just as you left it: same spot, same zoom.
  show() { this.el.hidden = false; document.body.classList.add('in-town'); if (this.map) this.onMoved?.(); }
  // Redraw with the latest news, without moving the map.
  refresh(data) { this.data = data; this.look(); this.draw(); this.drawAir(); this.reframe(); }
  // Some views ask to be brought into sight again when something big changes (the Pigeon King lands somewhere new).
  reframe() { const f = this.now?.frame; if (f && this.framed && f !== this.framed) this.fit(); this.framed = f; }
  // Ring the thing whose card is open (null for none).
  select(key) { this.sel = key; for (const m of this.markers) m.getElement().classList.toggle('sel', !!key && m.key === key); }
  // Everything in the air, and the ground your scouts have covered. air() gives { scouts, trails, flights } and is only
  // asked for while the map is open. Called every second.
  setAir(air) { if (this.data && !this.el.hidden) { Object.assign(this.data, air()); this.drawAir(); this.live(); } }
  // Countdowns and new attacks: looked at every 5 seconds, and redrawn only if something changed.
  live() { const t = Date.now(); if (t - (this.liveAt || 0) < 5000) return; this.liveAt = t; if (this.look()) { this.draw(); this.drawAir(); this.reframe(); } else this.kingBtn(); }
  drawAir() { this.drawScouts(); this.drawFlights(); }
  // Birds in the air (scouts have their own markers), and dotted lines along the way they're going.
  drawFlights() {
    const d = this.data; if (!d || !this.map) return;
    const v = this.now, birds = v ? v.air : this.on.birds, paths = v ? v.air : this.on.paths;
    if (this.loaded) {
      const lines = paths ? d.flights.filter((f) => f.pts).map((f) => ({ type: 'Feature', properties: { color: f.color }, geometry: { type: 'LineString', coordinates: f.pts } })) : [];
      const sig = JSON.stringify(lines);
      if (sig !== this.pathSig) { this.pathSig = sig; this.map.getSource('paths').setData({ type: 'FeatureCollection', features: lines }); }
    }
    const had = (this.birdMks ||= new Map()), show = birds ? d.flights.filter((f) => !f.scout) : [], ids = new Set(show.map((f) => f.id));
    for (const [id, m] of had) if (!ids.has(id)) { m.remove(); had.delete(id); }
    for (const f of show) {
      let m = had.get(f.id);
      if (!m) {
        const el = document.createElement(f.own ? 'button' : 'div'); el.className = 'ov-mk ov-bird' + (f.own ? ' mine' : ''); el.style.background = f.color; el.innerHTML = BIRD + f.label;
        if (f.own) { el.setAttribute('aria-label', 'Fly with these birds'); el.addEventListener('click', (e) => { e.stopPropagation(); this.onPick('scout', f.id); }); }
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
    this.kingBtn();
    if (this.loaded && !!this.now?.names !== !!this.named) { this.named = !!this.now?.names; for (const l of NAMES) this.map.setLayoutProperty(l.id, 'visibility', this.named ? 'visible' : 'none'); }
    const on = this.on, v = this.now;
    // the switches
    this.el.querySelector('.ov-chips').innerHTML = OV_FILTERS.map((g) => `<div class="ov-group"><span>${g.group}</span>${g.items.map(([k, label]) =>
      `<button data-f="${k}" class="${on[k] ? 'on' : ''}">${g.group === 'Resources' ? resIcon(k, 16) : g.group === 'Built' ? STRUCT_ICON[k] : ''}${label}</button>`).join('')}</div>`).join('');
    // territory and range
    if (this.loaded) {
      const feats = [];
      if (v ? v.range : on.range) for (const c of v?.reach || d.range) feats.push({ type: 'Feature', properties: { color: '#2563eb', op: v?.areas || v?.tap ? 0.13 : 0.05 }, geometry: { type: 'Polygon', coordinates: [circle(c.lat, c.lng, c.r)] } });
      if (v ? v.ground : on.territory) for (const c of d.territory) feats.push({ type: 'Feature', properties: { color: c.color, op: 0.28 * c.k }, geometry: { type: 'Polygon', coordinates: c.rings } });
      const trip = v ? null : this.trip; // a scout trip being planned: how far it can go, and the way there
      if (trip) feats.push({ type: 'Feature', properties: { color: '#d98a00', op: 0.1 }, geometry: { type: 'Polygon', coordinates: [circle(trip.from.lat, trip.from.lng, trip.r, 96)] } });
      for (const a of v?.areas || []) feats.push({ type: 'Feature', properties: { color: a.color, op: a.op || 0.33 }, geometry: { type: 'Polygon', coordinates: [a.ring] } });
      this.map.getSource('areas').setData({ type: 'FeatureCollection', features: feats });
      this.map.getSource('links').setData({ type: 'FeatureCollection', features: (v?.lines || (trip ? [{ color: '#7a4a22', dash: true, pts: (trip.pts || [trip.from, trip.to]).map((q) => [q.lng, q.lat]) }] : [])).map((l) => ({ type: 'Feature', properties: { color: l.color, dash: !!l.dash }, geometry: { type: 'LineString', coordinates: l.pts } })) });
    }
    // Extra places the "see everything" switch adds: pins if there's room, or dots like the ones found before.
    const extra = v ? [] : (d.extra || []).filter((o) => on[o.res] && on[o.group]), dots = extra.length > 250 ? extra : [];
    // places you've found before
    if (this.loaded) {
      const old = !v ? (on.old ? d.old.filter((o) => on[o.res] !== false) : []) : v.tap || this.view === 'history' ? d.old : [];
      this.map.getSource('old').setData({ type: 'FeatureCollection', features: [...old, ...dots].map((o) => ({ type: 'Feature', properties: { id: o.id, res: o.res }, geometry: { type: 'Point', coordinates: [o.lng, o.lat] } })) });
      this.drawFog(); this.homeBtn();
    }
    this.el.querySelector('.ov-fog').hidden = !!v || !!d.noFog;
    this.el.querySelector('.ov-ground').innerHTML = (v ? v.ground : on.territory) ? d.ground : '';
    const info = VIEWS.find((x) => x.id === this.view), note = this.el.querySelector('.ov-note');
    note.hidden = !v;
    note.innerHTML = v ? `<div class="ov-say"><p>${v.note}</p>${v.btn ? `<button${v.btn.do ? ` data-do="${v.btn.do}"` : ''}>${v.btn.label} ›</button>` : ''}</div>${v.menu ? `<div class="ov-menu">${v.menu.map((a) => `<button data-do="${a.do}">${a.img ? `<img src="${a.img}" alt="">` : viewIcon('plan', 40)}<b>${a.label}</b><small>${a.sub}</small></button>`).join('')}</div>` : ''}${[v.toggle || []].flat().map((q) => `<button class="ov-toggle${q.on ? ' on' : ''}" role="switch" aria-checked="${!!q.on}" data-do="${q.do}"><span><b>${q.label}</b><small>${q.sub}</small></span><i></i></button>`).join('')}${v.dirs ? `<div class="ov-dirs" role="group" aria-label="Which way">${v.dirs.map((a) => `<button data-do="${a.do}" class="${a.on ? 'on' : ''}" aria-label="${a.name}" aria-pressed="${!!a.on}">${a.label}</button>`).join('')}</div>` : ''}${v.acts ? `<div class="ov-acts">${v.acts.map((a) => `<button data-do="${a.do}" class="${a.on ? 'on' : a.go ? 'go-act' : ''}"${a.on != null ? ` aria-pressed="${!!a.on}"` : ''}>${a.label}</button>`).join('')}</div>` : ''}${v.pins.length ? `<div class="ov-key">${v.key.map(([c, l]) => `<span>${c ? `<i style="background:${c}"></i>` : AFAR_MARK}${l}</span>`).join('')}</div>` : ''}` : '';
    // markers
    for (const m of this.markers) m.remove();
    this.markers = [];
    const add = (lat, lng, html, cls, pick, key, label) => {
      const el = document.createElement('div'); if (label) el.setAttribute('aria-label', label); el.className = 'ov-mk ' + cls; el.innerHTML = html;
      if (pick) el.addEventListener('click', (e) => { e.stopPropagation(); pick(); });
      const m = new maplibregl.Marker({ element: el }).setLngLat([lng, lat]).addTo(this.map);
      m.key = key; this.markers.push(m);
    };
    let shown = dots.length;
    if (v) for (const q of v.pins) {
      const [html, cls] = viewPin(q);
      add(q.lat, q.lng, html, cls, () => { if (q.pick[0] === 'zoom' || q.pick[0] === 'spot') this.map.easeTo({ center: [q.lng, q.lat], zoom: Math.max(14, this.map.getZoom()) }); if (q.pick[0] !== 'zoom') this.onPick(...q.pick); }, q.key, q.label);
    }
    else for (const o of dots.length ? d.outposts : [...d.outposts, ...extra]) {
      if (!on[o.res] || !on[o.group]) continue;
      shown++;
      add(o.lat, o.lng, `<span class="ov-res" style="border-color:${o.color}">${resIcon(o.res, 18)}</span>${o.count ? `<b style="background:${o.color}">${o.count}</b>` : ''}`, 'ov-op', () => this.onPick('outpost', o.id), 'outpost:' + o.id);
    }
    if (!v) for (const s of d.structs) {
      if (s.kind in on ? !on[s.kind] : !s.extra) continue; // extra: things only the see everything switch shows
      shown++;
      add(s.lat, s.lng, `<span class="ov-st" style="border-color:${s.color}">${STRUCT_ICON[s.kind]}</span>${s.badge ? `<b style="background:${s.color}">${s.badge}</b>` : ''}`, 'ov-s' + (['roost', 'mob', 'guard', 'king'].includes(s.kind) ? ' ov-ev' : ''), () => this.onPick('struct', s.id), 'struct:' + s.id);
    }
    if (!v && this.trip) add(this.trip.to.lat, this.trip.to.lng, '<span class="ov-goal"></span>', 'ov-you');
    for (const n of d.nests) add(n.lat, n.lng, v ? `<span class="ov-home" style="background:${n.color}"><svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">${TAB_ICON.nest}</svg></span>` : `<span class="ov-nest" style="background:${n.color}">${n.name}</span>`, 'ov-n', () => this.onPick('nest', n.id), null, n.name);
    add(d.me.lat, d.me.lng, `<span class="ov-me" style="background:${d.me.color}"></span>`, 'ov-you');
    const pin = `<span class="guide-pin">${guidePinSvg()}</span>`;
    if (d.guide) add(d.guide.lat, d.guide.lng, pin, 'ov-flag', () => this.onPick('guide'), null, "Where you're being guided to");
    if (this.flag) add(this.flag.lat, this.flag.lng, pin, 'ov-flag');
    // With "see everything" on, say what's still switched off under Show, so nothing seems to be missing.
    const hidden = OV_FILTERS.filter((g) => g.group !== 'Show').flatMap((g) => g.items).filter(([k]) => !on[k]).map(([, l]) => l.toLowerCase());
    this.el.querySelector('.ov-top b').textContent = v ? info.name : 'Town map';
    this.el.querySelector('.ov-count').textContent = v ? info.ask : [`${shown} in view now`, d.looking || (d.old.length && !d.noFog ? `${d.old.length} found before` : ''), d.noFog && hidden.length ? `${hidden.join(', ')} hidden` : ''].filter(Boolean).join(' · ');
    this.select(this.sel);
  }
}
