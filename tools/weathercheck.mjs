// Checks the weather for fights with the real service: node --use-env-proxy tools/weathercheck.mjs
// Asks once for each of five places, checks every hour reads properly, and says how often each condition comes up.
globalThis.location = { hostname: 'x', search: '' }; globalThis.localStorage = { getItem: () => null, setItem() {} }; globalThis.matchMedia = () => ({ matches: false });
globalThis.window = globalThis; globalThis.document = { addEventListener() {} };
const { weatherAt, conditions, EDGE } = await import('../js/conditions.js');
const PLACES = { 'St Ives': [52.32, -0.07], Penzance: [50.1, -5.3], Skye: [57.4, -6.2], London: [51.5, -0.1], Lerwick: [60.2, -1.1] };
const KINDS = ['clear', 'cloudy', 'rain', 'snow', 'fog', 'storm'], seen = {}; let n = 0, calm = 0, bad = 0;
for (const [name, [lat, lng]] of Object.entries(PLACES)) {
  const pos = { lat, lng }, t = Date.now(), wx = await weatherAt(pos, t, 8000);
  console.log(name, JSON.stringify(wx)); if (!wx) { bad++; continue; }
  for (let h = -48; h <= 48; h++) {
    const at = t + h * 36e5, w = await weatherAt(pos, at);
    if (!w || !KINDS.includes(w.kind) || !(w.wind >= 0 && w.wind < 250) || !(w.from >= 0 && w.from <= 360)) { bad++; console.log('BAD', name, h, w); continue; }
    for (const dir of [0, 90, 180, 270]) { const c = conditions(w, at, pos, dir); n++; if (Math.abs(c.edge) > EDGE.max + EDGE.sun + 1e-9) bad++; if (!c.why.length) calm++; for (const [k] of c.why) seen[k] = (seen[k] || 0) + 1; }
  }
}
const pc = (x) => `${Math.round((100 * x) / n)}%`;
if (n) console.log(`Nothing special ${pc(calm)}. ${Object.entries(seen).map(([k, x]) => `${k} ${pc(x)}`).join(', ')}`);
console.log(bad ? `FAILED: ${bad} problems` : 'PASSED'); process.exit(bad ? 1 : 0);
