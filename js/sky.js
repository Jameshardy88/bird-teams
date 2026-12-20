// Time of day and live local weather.
// Daylight follows the real sun where you are. Weather comes from Open-Meteo (free, no account),
// asked with your position rounded to about 1 km, and refreshed every 15 minutes.

const WEATHER_URL = 'https://api.open-meteo.com/v1/forecast';

// How high the sun is, in degrees (negative is below the horizon).
export function sunElevation(date, lat, lng) {
  const rad = Math.PI / 180, d = date.getTime() / 864e5 - 10957.5;
  const g = (357.529 + 0.98560028 * d) * rad, q = 280.459 + 0.98564736 * d;
  const L = (q + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g)) * rad, e = (23.439 - 0.00000036 * d) * rad;
  const ra = Math.atan2(Math.cos(e) * Math.sin(L), Math.cos(L)), dec = Math.asin(Math.sin(e) * Math.sin(L));
  const gmst = (18.697374558 + 24.06570982441908 * d) % 24;
  const ha = ((gmst * 15 + lng) * rad) - ra;
  return Math.asin(Math.sin(lat * rad) * Math.sin(dec) + Math.cos(lat * rad) * Math.cos(dec) * Math.cos(ha)) / rad;
}

// Turn a weather code into what we draw.
function kindOf(code) {
  if (code >= 95) return 'storm';
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) return 'snow';
  if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) return 'rain';
  if (code === 45 || code === 48) return 'fog';
  if (code >= 2) return 'cloudy';
  return 'clear';
}
const ICON = { clear: '☀️', cloudy: '☁️', rain: '🌧️', snow: '❄️', fog: '🌫️', storm: '⛈️' };
const NIGHT_ICON = { clear: '🌙' };

// Previews for the Settings menu, so you can see each look without waiting for it.
export const PREVIEWS = {
  real: 'Real (where you are)', day: 'Sunny day', sunset: 'Sunset', night: 'Night',
  cloudy: 'Cloudy', rain: 'Rain', storm: 'Storm', snow: 'Snow', fog: 'Fog',
};

const mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const css = (c) => '#' + c.map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('');

export class Sky {
  constructor(gameMap, onChange) {
    this.gm = gameMap; this.onChange = onChange;
    this.pos = null; this.wx = null; this.fetchedAt = 0; this.fetchedPos = null; this.preview = 'real';
    // falling rain or snow, drawn over the map but under the buttons
    this.canvas = document.createElement('canvas');
    this.canvas.className = 'weather-fx';
    document.body.appendChild(this.canvas);
    this.flash = 0; this.drops = [];
    const fit = () => { this.canvas.width = innerWidth * devicePixelRatio; this.canvas.height = innerHeight * devicePixelRatio; };
    addEventListener('resize', fit); fit();
    requestAnimationFrame((t) => this.draw(t));
    setInterval(() => this.update(), 60e3);
  }
  setPosition(lat, lng) {
    this.pos = { lat, lng };
    const moved = !this.fetchedPos || Math.hypot(lat - this.fetchedPos.lat, lng - this.fetchedPos.lng) > 0.05;
    if (moved || Date.now() - this.fetchedAt > 15 * 60e3) this.fetchWeather();
    else if (!this.applied) this.update();
  }
  setPreview(p) { this.preview = PREVIEWS[p] ? p : 'real'; this.update(); }
  async fetchWeather() {
    if (!this.pos || this.fetching) return;
    this.fetching = true;
    const { lat, lng } = this.pos;
    try {
      const url = `${WEATHER_URL}?latitude=${lat.toFixed(2)}&longitude=${lng.toFixed(2)}&current=temperature_2m,weather_code,cloud_cover,wind_speed_10m,precipitation`;
      const res = await fetch(url);
      if (res.ok) {
        const c = (await res.json()).current || {};
        this.wx = { kind: kindOf(c.weather_code ?? 0), temp: c.temperature_2m, cloud: (c.cloud_cover ?? 0) / 100, wind: c.wind_speed_10m ?? 8, rain: c.precipitation ?? 0 };
        this.fetchedAt = Date.now(); this.fetchedPos = { lat, lng };
      }
    } catch { /* no weather: keep the last one, or plain skies */ } finally { this.fetching = false; }
    this.update();
  }
  // Work out the look for now: sun height plus weather (or the chosen preview).
  current() {
    const p = this.preview, now = new Date();
    let elev = this.pos ? sunElevation(now, this.pos.lat, this.pos.lng) : 40;
    let wx = this.wx || { kind: 'clear', cloud: 0.1, wind: 8, rain: 0 };
    if (p !== 'real') {
      elev = p === 'night' ? -20 : p === 'sunset' ? 2 : 40;
      wx = { clear: 'clear', day: 'clear', sunset: 'clear', night: 'clear' }[p]
        ? { kind: 'clear', cloud: 0.1, wind: 8, rain: 0, temp: this.wx?.temp }
        : { kind: p, cloud: p === 'cloudy' ? 0.9 : 1, wind: p === 'storm' ? 45 : 14, rain: p === 'rain' ? 2.5 : p === 'storm' ? 8 : p === 'snow' ? 1.5 : 0, temp: this.wx?.temp };
    }
    return { elev, wx };
  }
  update() {
    const map = this.gm.map;
    if (!map.getLayer || !map.getLayer('tint')) { setTimeout(() => this.update(), 500); return; }
    const { elev, wx } = this.current();
    const night = Math.max(0, Math.min(1, (6 - elev) / 12));      // 0 in daylight, 1 once properly dark
    const golden = Math.max(0, 1 - Math.abs(elev - 2) / 8);         // strongest just around sunset and sunrise
    // one tint over the map, built up layer by layer
    let col = [0, 0, 0], a = 0;
    const over = (c, op) => { const na = op + a * (1 - op); if (na <= 0) return; col = col.map((v, i) => (c[i] * op + v * a * (1 - op)) / na); a = na; };
    const grey = wx.kind === 'clear' ? wx.cloud * 0.08 : wx.kind === 'cloudy' ? 0.1 + wx.cloud * 0.1 : wx.kind === 'fog' ? 0 : 0.24;
    if (grey > 0) over(hex('#6f7a88'), grey);
    if (wx.kind === 'fog') over(hex('#e4e9ec'), 0.38);
    if (golden > 0) over(hex('#ff8a3d'), golden * 0.16 * (1 - night * 0.5));
    if (night > 0) over(mix(hex('#4b3f8f'), hex('#0d1640'), night), 0.15 + night * 0.55);
    map.setPaintProperty('tint', 'background-color', css(col));
    map.setPaintProperty('tint', 'background-opacity', a);
    // the sky above the horizon
    const dayTop = wx.kind === 'clear' ? hex('#7cc8f2') : hex('#a9b4bf');
    const top = mix(mix(dayTop, hex('#f29a5e'), golden * 0.6), hex('#0e1638'), night);
    const horizon = mix(mix(wx.kind === 'fog' ? hex('#eef2f4') : hex('#dff1fb'), hex('#ffc58a'), golden * 0.7), hex('#2a2f5e'), night);
    try { map.setSky({ 'sky-color': css(top), 'horizon-color': css(horizon), 'fog-color': css(horizon), 'sky-horizon-blend': 0.6, 'horizon-fog-blend': wx.kind === 'fog' ? 0.95 : 0.6, 'fog-ground-blend': wx.kind === 'fog' ? 0.2 : 0.75 }); } catch { /* older map version */ }
    // 3D models: dimmer at night, warmer at sunset, lamps glowing in the dark
    this.gm.world.setLighting({ light: (1 - night * 0.7) * (1 - grey * 0.6), warm: golden * (1 - night), night, wind: 0.6 + Math.min(2.2, (wx.wind || 0) / 18) });
    // rain, snow and lightning
    this.fx = { kind: wx.kind, amount: wx.kind === 'rain' || wx.kind === 'storm' ? Math.min(1, 0.25 + wx.rain / 6) : wx.kind === 'snow' ? Math.min(1, 0.3 + wx.rain / 3) : 0, wind: wx.wind || 0 };
    this.applied = true;
    const isNight = night > 0.6;
    this.onChange?.({ icon: (isNight && NIGHT_ICON[wx.kind]) || ICON[wx.kind], temp: wx.temp, kind: wx.kind, night: isNight });
  }
  draw(t) {
    requestAnimationFrame((tt) => this.draw(tt));
    const fx = this.fx, c = this.canvas, g = c.getContext('2d');
    const want = fx && !document.hidden ? Math.round(fx.amount * (fx.kind === 'snow' ? 160 : 320)) : 0;
    if (!want && !this.drops.length && this.flash <= 0) { if (this.drawn) { g.clearRect(0, 0, c.width, c.height); this.drawn = false; } return; }
    this.drawn = true;
    const W = c.width, H = c.height, k = devicePixelRatio, snow = fx?.kind === 'snow';
    while (this.drops.length < want) this.drops.push({ x: Math.random() * W, y: Math.random() * H, s: 0.6 + Math.random() * 0.8, p: Math.random() * 6 });
    if (this.drops.length > want) this.drops.length = want;
    g.clearRect(0, 0, W, H);
    const slant = Math.min(0.5, (fx?.wind || 0) / 60);
    if (snow) {
      g.fillStyle = 'rgba(255,255,255,0.9)';
      for (const d of this.drops) {
        d.y += 1.1 * d.s * k; d.x += (Math.sin(t / 900 + d.p) * 0.6 + slant * 2) * k;
        if (d.y > H) { d.y = -5; d.x = Math.random() * W; }
        if (d.x > W) d.x -= W;
        g.beginPath(); g.arc(d.x, d.y, 1.8 * d.s * k, 0, Math.PI * 2); g.fill();
      }
    } else {
      g.strokeStyle = 'rgba(210,228,245,0.55)'; g.lineWidth = 1.2 * k; g.beginPath();
      for (const d of this.drops) {
        d.y += 14 * d.s * k; d.x += 14 * d.s * k * slant;
        if (d.y > H) { d.y = -20 * k; d.x = Math.random() * W * 1.2 - W * 0.2; }
        g.moveTo(d.x, d.y); g.lineTo(d.x - 10 * k * slant, d.y - 14 * k * d.s);
      }
      g.stroke();
    }
    // the odd lightning flash in a storm
    if (fx?.kind === 'storm' && Math.random() < 0.0025) this.flash = 1;
    if (this.flash > 0) { g.fillStyle = `rgba(255,255,255,${(this.flash * 0.55).toFixed(2)})`; g.fillRect(0, 0, W, H); this.flash -= 0.06; }
  }
}
