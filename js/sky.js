// Time of day and live local weather.
// Daylight follows the real sun where you are. Weather comes from Open-Meteo (free, no account),
// asked with your position rounded to about 1 km, and refreshed every 15 minutes.

const WEATHER_URL = 'https://api.open-meteo.com/v1/forecast';

// How high the sun is, in degrees (negative is below the horizon).
export const sunElevation = (date, lat, lng) => sunAt(date, lat, lng).elev;
// The same, with which way it is: degrees clockwise from north.
export function sunAt(date, lat, lng) {
  const rad = Math.PI / 180, d = date.getTime() / 864e5 - 10957.5;
  const g = (357.529 + 0.98560028 * d) * rad, q = 280.459 + 0.98564736 * d;
  const L = (q + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g)) * rad, e = (23.439 - 0.00000036 * d) * rad;
  const ra = Math.atan2(Math.cos(e) * Math.sin(L), Math.cos(L)), dec = Math.asin(Math.sin(e) * Math.sin(L));
  const gmst = (18.697374558 + 24.06570982441908 * d) % 24;
  const ha = ((gmst * 15 + lng) * rad) - ra;
  const az = Math.atan2(-Math.sin(ha), Math.tan(dec) * Math.cos(lat * rad) - Math.sin(lat * rad) * Math.cos(ha)) / rad;
  return { elev: Math.asin(Math.sin(lat * rad) * Math.sin(dec) + Math.cos(lat * rad) * Math.cos(dec) * Math.cos(ha)) / rad, az: (az + 360) % 360 };
}
// The moon's age, from 0 (new) through 0.5 (full) and back to 1.
export const moonPhase = (date) => ((((date.getTime() - Date.UTC(2000, 0, 6, 18, 14)) / 864e5 / 29.530588853) % 1) + 1) % 1;

// Turn a weather code into what we draw.
export function kindOf(code) {
  if (code >= 95) return 'storm';
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) return 'snow';
  if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) return 'rain';
  if (code === 45 || code === 48) return 'fog';
  if (code >= 2) return 'cloudy';
  return 'clear';
}

// Previews for the Settings menu, so you can see each look without waiting for it.
// Time of day and weather are picked separately, so you can see rain at night and so on.
export const TIME_PREVIEWS = { real: 'Real (where you are)', day: 'Day', sunset: 'Sunset', night: 'Night' };
export const WEATHER_PREVIEWS = { real: 'Real (where you are)', clear: 'Clear', cloudy: 'Cloudy', rain: 'Rain', storm: 'Storm', snow: 'Snow', fog: 'Fog' };

const mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const css = (c) => '#' + c.map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('');

export class Sky {
  constructor(gameMap, onChange) {
    this.gm = gameMap; this.onChange = onChange;
    this.pos = null; this.wx = null; this.fetchedAt = 0; this.fetchedPos = null; this.time = 'real'; this.weather = 'real';
    this.clouds = Array.from({ length: 7 }, (_, i) => ({ x: Math.random(), y: Math.random(), r: 0.35 + Math.random() * 0.4, p: i }));
    this.wisps = Array.from({ length: 5 }, (_, i) => ({ x: Math.random(), y: 0.15 + i * 0.17, w: 0.6 + Math.random() * 0.5, s: 0.4 + Math.random() * 0.6 }));
    // falling rain or snow, drawn over the map but under the buttons
    this.canvas = document.createElement('canvas');
    this.canvas.className = 'weather-fx';
    document.body.appendChild(this.canvas);
    this.flash = 0; this.drops = [];
    // Clouds and fog are soft and rain is a blur, so one dot per screen point is plenty (phones have up to three each way).
    const fit = () => { this.canvas.width = innerWidth; this.canvas.height = innerHeight; this.drawn = false; this.drawnAt = 0; };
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
  setPreview(time, weather) {
    this.time = TIME_PREVIEWS[time] ? time : 'real'; this.weather = WEATHER_PREVIEWS[weather] ? weather : 'real'; this.update();
  }
  async fetchWeather() {
    if (!this.pos || this.fetching) return;
    this.fetching = true;
    const { lat, lng } = this.pos;
    try {
      const url = `${WEATHER_URL}?latitude=${lat.toFixed(2)}&longitude=${lng.toFixed(2)}&current=temperature_2m,weather_code,cloud_cover,wind_speed_10m,precipitation,snow_depth`;
      const res = await fetch(url);
      if (res.ok) {
        const c = (await res.json()).current || {};
        this.wx = { kind: kindOf(c.weather_code ?? 0), temp: c.temperature_2m, cloud: (c.cloud_cover ?? 0) / 100, wind: c.wind_speed_10m ?? 8, rain: c.precipitation ?? 0, snowDepth: c.snow_depth ?? 0 };
        // remember when it last rained, so the ground stays wet for a while after
        if (this.wx.kind === 'rain' || this.wx.kind === 'storm' || (this.wx.rain > 0 && this.wx.kind !== 'snow')) try { localStorage.setItem('bt-lastrain', String(Date.now())); } catch { /* */ }
        this.fetchedAt = Date.now(); this.fetchedPos = { lat, lng };
      }
    } catch { /* no weather: keep the last one, or plain skies */ } finally { this.fetching = false; }
    this.update();
  }
  // Work out the look for now: sun height plus weather (each real, or a chosen preview).
  current() {
    const now = new Date();
    let elev = this.pos ? sunElevation(now, this.pos.lat, this.pos.lng) : 40;
    if (this.time !== 'real') elev = this.time === 'night' ? -20 : this.time === 'sunset' ? 2 : 40;
    let wx = this.wx || { kind: 'clear', cloud: 0.1, wind: 8, rain: 0, snowDepth: 0 };
    let wet = 0, snow = 0;
    if (this.weather === 'real') {
      const since = (Date.now() - Number(localStorage.getItem('bt-lastrain') || 0)) / 36e5;
      wet = wx.kind === 'rain' || wx.kind === 'storm' ? 1 : Math.max(0, 1 - since / 3); // dries over 3 hours
      snow = wx.kind === 'snow' ? 1 : Math.min(1, (wx.snowDepth || 0) / 0.02);          // 2 cm or more covers the ground
    } else {
      const k = this.weather;
      wx = { kind: k, cloud: k === 'clear' ? 0.1 : k === 'cloudy' ? 0.9 : 1, wind: k === 'storm' ? 45 : 14, rain: k === 'rain' ? 2.5 : k === 'storm' ? 8 : k === 'snow' ? 1.5 : 0, temp: this.wx?.temp };
      wet = k === 'rain' || k === 'storm' ? 1 : 0; snow = k === 'snow' ? 1 : 0;
    }
    if (snow > 0.5) wet = 0;
    return { elev, wx, wet, snow };
  }
  update() {
    const map = this.gm.map;
    if (!map.getLayer || !map.getLayer('tint')) { setTimeout(() => this.update(), 500); return; }
    const { elev, wx, wet, snow } = this.current();
    const night = Math.max(0, Math.min(1, (6 - elev) / 12));      // 0 in daylight, 1 once properly dark
    const golden = Math.max(0, 1 - Math.abs(elev - 2) / 8);         // strongest just around sunset and sunrise
    // one tint over the map, built up layer by layer
    let col = [0, 0, 0], a = 0;
    const over = (c, op) => { const na = op + a * (1 - op); if (na <= 0) return; col = col.map((v, i) => (c[i] * op + v * a * (1 - op)) / na); a = na; };
    const grey = wx.kind === 'clear' ? wx.cloud * 0.1 : wx.kind === 'cloudy' ? 0.2 + wx.cloud * 0.14 : wx.kind === 'fog' ? 0.08 : 0.3;
    if (grey > 0) over(hex('#5f6b7a'), grey);
    if (wx.kind === 'clear') over(hex('#ffc04d'), 0.13 * (1 - wx.cloud) * (1 - night)); // sunshine on the ground, to match the warm light on the models
    if (wx.kind === 'fog') over(hex('#e4e9ec'), 0.3);
    if (golden > 0) over(hex('#ff8a3d'), golden * 0.16 * (1 - night * 0.5));
    if (night > 0) over(mix(hex('#4b3f8f'), hex('#0d1640'), night), 0.15 + night * 0.55);
    map.setPaintProperty('tint', 'background-color', css(col));
    map.setPaintProperty('tint', 'background-opacity', a);
    // the sky above the horizon
    const dayTop = wx.kind === 'clear' ? hex('#a8dcf2') : hex('#aab3b6');
    const dusk = Math.max(0, night - 0.3) / 0.7; // the sky holds its colour until the sun is well down
    const top = mix(mix(dayTop, hex('#f29a5e'), golden * 0.6), hex('#0e1638'), dusk);
    const horizon = mix(mix(wx.kind === 'fog' ? hex('#eef2f4') : hex('#fff4dc'), hex('#ffc58a'), golden * 0.7), hex('#2a2f5e'), dusk);
    // The ground stops a little short of the horizon, so whatever is behind the map shows in the gap: keep it sky-coloured.
    map.getContainer().style.background = css(horizon);
    try { map.setSky({ 'sky-color': css(top), 'horizon-color': css(horizon), 'fog-color': css(horizon), 'sky-horizon-blend': 0.6, 'horizon-fog-blend': wx.kind === 'fog' ? 0.95 : 0.6, 'fog-ground-blend': wx.kind === 'fog' ? 0.2 : 0.5 }); } catch { /* older map version */ }
    // Mist in the distance, the same colour as the bottom of the sky: light on clear days, thicker in bad weather, but thin enough that landmarks still stand on visible land.
    // Things in it fade to the colour of the misty land: grass and paths, whitened by snow, under the same tint as the map.
    const land = mix(mix([202, 214, 148], [243, 246, 249], snow * 0.93), col, a);
    this.gm.world.setHaze?.(horizon, { clear: 0.62, cloudy: 0.7, fog: 0.95 }[wx.kind] || 0.75, land);
    this.gm.world.setHeavens?.({ elev, az: this.time === 'real' && this.pos ? sunAt(new Date(), this.pos.lat, this.pos.lng).az : this.time === 'sunset' ? 285 : 160, phase: moonPhase(new Date()), night, golden, kind: wx.kind, cloud: wx.cloud, top: mix(top, hex('#7cc4ec'), wx.kind === 'clear' ? 0.6 * (1 - night) * (1 - golden) : 0) });
    // 3D models: dimmer at night, warmer at sunset, lamps glowing in the dark
    // Floodlights on nests, outposts and buildings: on in the dark, and in bad weather whatever the time.
    const flood = Math.max(night, { rain: 0.6, snow: 0.6, storm: 0.75, fog: 1 }[wx.kind] || 0);
    this.gm.world.setLighting({ flood, light: (1 - night * 0.7) * (1 - grey * 0.6), warm: golden * (1 - night), night, wind: 0.6 + Math.min(2.2, (wx.wind || 0) / 18) });
    // rain, snow and lightning
    this.gm.setGround?.({ wet, snow, night, fog: wx.kind === 'fog' ? 1 : 0 });
    this.gm.world.setWeather?.({ wet, snow, raining: wx.kind === 'rain' || wx.kind === 'storm' });
    const clouds = wx.kind === 'cloudy' ? 1 : wx.kind === 'rain' || wx.kind === 'storm' || wx.kind === 'snow' ? 0.6 : wx.kind === 'clear' ? Math.max(0, wx.cloud - 0.3) : 0;
    this.fx = { night, clouds: clouds * (1 - night * 0.8), fog: wx.kind === 'fog' ? 1 : 0, kind: wx.kind, amount: wx.kind === 'rain' || wx.kind === 'storm' ? Math.min(1, 0.25 + wx.rain / 6) : wx.kind === 'snow' ? Math.min(1, 0.3 + wx.rain / 3) : 0, wind: wx.wind || 0 };
    this.applied = true;
    const isNight = night > 0.6;
    this.onChange?.({ temp: wx.temp, kind: wx.kind, night: isNight });
  }
  draw(t) {
    requestAnimationFrame((tt) => this.draw(tt));
    const fx = this.fx, c = this.canvas, g = c.getContext('2d');
    const want = fx && !document.hidden ? Math.round(fx.amount * (fx.kind === 'snow' ? 160 : 320)) : 0;
    const still = !fx || document.hidden || (!fx.clouds && !fx.fog);
    if (!want && !this.drops.length && this.flash <= 0 && still) { if (this.drawn) { g.clearRect(0, 0, c.width, c.height); this.drawn = false; } return; }
    if (!want && !this.drops.length && this.flash <= 0 && t - (this.drawnAt || 0) < 90) return; // cloud and fog only drift: about 10 times a second will do
    this.drawnAt = t; this.drawn = true;
    const W = c.width, H = c.height, k = 1, snow = fx?.kind === 'snow';
    g.clearRect(0, 0, W, H);
    // cloud shadows drifting across the ground
    if (fx?.clouds > 0) {
      const drift = t / 1000 * (0.004 + Math.min(0.02, (fx.wind || 0) / 2500));
      for (const cl of this.clouds) {
        const x = ((cl.x + drift * (0.8 + cl.r)) % 1.6 - 0.3) * W, y = (cl.y * 1.2 - 0.1) * H, r = cl.r * Math.max(W, H) * 0.6;
        const gr = g.createRadialGradient(x, y, r * 0.1, x, y, r);
        gr.addColorStop(0, `rgba(30,40,60,${(0.2 * fx.clouds).toFixed(3)})`); gr.addColorStop(1, 'rgba(30,40,60,0)');
        g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2);
      }
    }
    // fog: thick in the distance (top of the screen), thinner close up, with wisps drifting through
    if (fx?.fog > 0) {
      const col = fx.night > 0.5 ? '120,130,150' : '232,237,240';
      const lg = g.createLinearGradient(0, 0, 0, H);
      lg.addColorStop(0, `rgba(${col},0.92)`); lg.addColorStop(0.45, `rgba(${col},0.62)`); lg.addColorStop(1, `rgba(${col},0.38)`);
      g.fillStyle = lg; g.fillRect(0, 0, W, H);
      for (const w of this.wisps) {
        const x = (((w.x + t / 60000 * w.s) % 1.6) - 0.3) * W, y = w.y * H, rx = w.w * W * 0.5, ry = H * 0.07;
        g.save(); g.translate(x, y); g.scale(1, ry / rx);
        const gr = g.createRadialGradient(0, 0, 0, 0, 0, rx);
        gr.addColorStop(0, `rgba(${col},0.35)`); gr.addColorStop(1, `rgba(${col},0)`);
        g.fillStyle = gr; g.beginPath(); g.arc(0, 0, rx, 0, Math.PI * 2); g.fill(); g.restore();
      }
    }
    while (this.drops.length < want) this.drops.push({ x: Math.random() * W, y: Math.random() * H, s: 0.6 + Math.random() * 0.8, p: Math.random() * 6 });
    if (this.drops.length > want) this.drops.length = want;
    const slant = Math.min(0.5, (fx?.wind || 0) / 60);
    if (snow) {
      g.fillStyle = 'rgba(255,255,255,0.9)';
      for (const d of this.drops) {
        d.y += 1.1 * d.s * k; d.x += (Math.sin(t / 900 + d.p) * 0.6 + slant * 2) * k;
        if (d.y > H) { d.y = -5; d.x = Math.random() * W; }
        if (d.x > W) d.x -= W;
        g.beginPath(); g.arc(d.x, d.y, 1.8 * d.s * k, 0, Math.PI * 2); g.fill();
      }
    } else if (this.drops.length) {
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
