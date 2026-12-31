// What a fight is up against besides birds: the real weather and sun where it happens, and luck.
// The weather is looked up for the hour the birds land, so what's shown when they set off is only a forecast.
// Pigeon raids on outposts, ambushes and the Pigeon King's battles don't use any of this.
import { fight, hash } from './rules.js?v=333';
import { sunAt, kindOf } from './sky.js?v=333';

export const EDGE = {
  wet: 0.05, storm: 0.1, fog: 0.1, cloud: 0.05, wind: 0.05, max: 0.1, // weather: the parts add up or cancel out, but never past max
  sun: 0.05, low: 10,    // on top of that, with clear skies and the sun no more than this many degrees up
  strong: 20,            // km/h (about 12 mph): enough wind to matter. In Britain that's about a quarter of daytime hours
  thick: 95,             // % of the sky under low cloud, with no rain: attackers can hide in it. Without this, defenders got nearly all the help
  cone: 60,              // how close to dead ahead or dead behind the wind or sun has to be, in degrees
  luck: 0.15,            // each side's strength goes up or down by as much as this on the day
};
const rad = Math.PI / 180, apart = (a, b) => Math.abs((((a - b) % 360) + 540) % 360 - 180);
export const heading = (a, b) => (Math.atan2((b.lng - a.lng) * Math.cos(a.lat * rad), b.lat - a.lat) / rad + 360) % 360;

// wx: { kind, low (% of low cloud), wind (km/h), from (where the wind comes from, in degrees) }. dir: which way the attackers fly, in degrees.
// edge: over 0 helps the attackers, under 0 the defenders. why: [what, how much], the biggest first.
export function conditions(wx, at, pos, dir) {
  if (!wx) return { edge: 0, why: [], known: false };
  const why = [], add = (k, n) => why.push([k, n]);
  if (wx.kind === 'storm') add('storm', -EDGE.storm);
  else if (wx.kind === 'rain' || wx.kind === 'snow') add(wx.kind, -EDGE.wet);
  else if (wx.kind === 'fog') add('fog', EDGE.fog);
  else if (wx.low >= EDGE.thick) add('cloud', EDGE.cloud);
  if (dir != null && wx.wind >= EDGE.strong && wx.from != null) {
    if (apart(wx.from + 180, dir) <= EDGE.cone) add('tail', EDGE.wind); else if (apart(wx.from, dir) <= EDGE.cone) add('head', -EDGE.wind);
  }
  let edge = Math.max(-EDGE.max, Math.min(EDGE.max, why.reduce((a, [, n]) => a + n, 0)));
  if (dir != null && wx.kind === 'clear') {
    const s = sunAt(new Date(at), pos.lat, pos.lng);
    if (s.elev > 0 && s.elev <= EDGE.low) {
      if (apart(s.az + 180, dir) <= EDGE.cone) { add('sunback', EDGE.sun); edge += EDGE.sun; } else if (apart(s.az, dir) <= EDGE.cone) { add('suneyes', -EDGE.sun); edge -= EDGE.sun; }
    }
  }
  return { edge, why: why.sort((a, b) => Math.abs(b[1]) - Math.abs(a[1])), known: true, kind: wx.kind };
}

const SAY = { // for the attackers, then the defenders
  storm: ['The storm wore your birds out', 'The storm wore them out'], rain: ['Your birds arrived wet from the rain', 'They arrived wet from the rain'], snow: ['The snow slowed your birds', 'The snow slowed them'],
  fog: ['The fog hid your birds', 'The fog hid them'], cloud: ['Your birds dropped out of the low cloud', 'They dropped out of the low cloud'], tail: ['The wind was behind you', 'The wind was behind them'], head: ['The wind was against you', 'The wind was against them'],
  sunback: ['The sun was behind you', 'The sun was behind them'], suneyes: ['The sun was in your eyes', 'The sun was in their eyes'],
};
const AHEAD = { storm: ['⛈️', 'storm'], rain: ['🌧️', 'rain'], snow: ['🌨️', 'snow'], fog: ['🌫️', 'fog'], cloud: ['☁️', 'low cloud'], tail: ['💨', 'wind behind you'], head: ['💨', 'wind against you'], sunback: ['☀️', 'sun behind you'], suneyes: ['☀️', 'sun in your eyes'] };
const AHEAD_DEF = { ...AHEAD, tail: ['💨', 'wind behind them'], head: ['💨', 'wind against them'], sunback: ['☀️', 'sun behind them'], suneyes: ['☀️', 'sun in their eyes'] };
// What's expected when they land: [icon, words, helps you?] each.
export const forecast = (c, defending = false) => (c?.why || []).map(([k, n]) => [...(defending ? AHEAD_DEF : AHEAD)[k], defending ? n < 0 : n > 0]);

// The two sides' strength once the conditions are counted: whoever they help gets stronger.
const tilt = (attack, defence, edge) => [attack * (1 + Math.max(0, edge)), defence * (1 + Math.max(0, -edge))];
// Luck comes from the flight, so every phone that works a fight out gets the same answer.
const roll = (key) => 1 + EDGE.luck * ((hash(key) % 100003) / 50001 - 1);

// A fight with all of it. c: from conditions(). key: the flight and place. No key means no luck.
export function battle(attack, defence, c, key) {
  const [a, d] = tilt(attack, defence, c?.edge || 0), plain = fight(attack, defence).attackerWins;
  const r = key ? fight(a * roll('a' + key), d * roll('d' + key)) : fight(a, d);
  return { ...r, upset: r.attackerWins !== plain, lucky: r.attackerWins !== (a > d) }; // lucky: luck alone decided it
}
// How it went, in words, for whoever's reading.
export function battleSay(r, c, defending = false) {
  const out = (c?.why || []).map(([k]) => SAY[k][defending ? 1 : 0]);
  if (r?.lucky) out.push(r.attackerWins === !defending ? 'Luck was on your side' : 'Luck was against you');
  return out.length ? ` ${out.join('. ')}.` : '';
}
// The attackers' chance of winning: how often their luck beats the defenders', with both anywhere in their range.
export function winChance(attack, defence, edge = 0) {
  if (!(attack > 0)) return 0; if (!(defence > 0)) return 1;
  const [a, d] = tilt(attack, defence, edge), lo = 1 - EDGE.luck, wide = 2 * EDGE.luck; let sum = 0; const N = 60;
  for (let i = 0; i < N; i++) sum += Math.max(0, Math.min(1, ((a * (lo + (wide * (i + 0.5)) / N)) / d - lo) / wide));
  return sum / N;
}
export const sureWin = (attack, defence) => winChance(attack, defence, -(EDGE.max + EDGE.sun)) > 0.9999; // whatever the weather does

// ---------- the weather, by place and hour ----------
// Asked for in squares about 10 km across, so the weather service never learns exactly where an outpost is.
const URL = 'https://api.open-meteo.com/v1/forecast', FRESH = 30 * 60e3, RETRY = 3 * 60e3, HOUR = 36e5, cells = new Map();
const keyOf = (pos) => `${pos.lat.toFixed(1)},${pos.lng.toFixed(1)}`;
export function readHours(j) {
  const h = j?.hourly, out = new Map(); if (!Array.isArray(h?.time)) return out;
  h.time.forEach((t, i) => { if (h.weather_code?.[i] != null) out.set(Math.round((t * 1000) / HOUR), { kind: kindOf(h.weather_code[i]), low: h.cloud_cover_low?.[i] ?? 0, wind: h.wind_speed_10m?.[i] ?? 0, from: h.wind_direction_10m?.[i] ?? null }); });
  return out;
}
function load(pos) {
  const k = keyOf(pos), c = cells.get(k) || {}, t = Date.now(); cells.set(k, c);
  if (c.busy) return c.busy;
  if (t - (c.at || -1e12) < FRESH || t - (c.failed || -1e12) < RETRY) return null;
  const [lat, lng] = k.split(','), stop = new AbortController(), bell = setTimeout(() => stop.abort(), 5000);
  c.busy = fetch(`${URL}?latitude=${lat}&longitude=${lng}&hourly=weather_code,wind_speed_10m,wind_direction_10m,cloud_cover_low&past_days=3&forecast_days=3&timeformat=unixtime`, { signal: stop.signal })
    .then(async (r) => { const hours = r.ok ? readHours(await r.json()) : null; if (!hours?.size) throw new Error('no weather'); c.hours = hours; c.at = Date.now(); c.failed = 0; return true; })
    .catch(() => { c.failed = Date.now(); return false; }).finally(() => { clearTimeout(bell); c.busy = null; });
  return c.busy;
}
const hourAt = (pos, at) => cells.get(keyOf(pos))?.hours?.get(Math.round(at / HOUR)) || null;
// What's known now, for showing. onLoad: called if better news arrives. Leave it out to only use what's already here.
export function peekWeather(pos, at, onLoad) {
  if (onLoad) load(pos)?.then((ok) => { if (ok) onLoad(); });
  return hourAt(pos, at);
}
// For settling a fight: waits a moment for the weather, and does without it if it won't come.
export async function weatherAt(pos, at, wait = 3000) {
  const job = load(pos); if (job) await Promise.race([job, new Promise((r) => setTimeout(r, wait))]);
  return hourAt(pos, at);
}
