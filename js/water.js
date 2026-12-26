// Where the water is, so no wild spot is put in a lake, a river or the sea. It reads the same free map tiles the maps are drawn from,
// a big square (about 4 miles) at a time, whether or not that ground is on screen.
const Z = 12, N = 2 ** Z, BANK = 15; // BANK: metres of dry ground a spot needs
const xOf = (lng) => ((lng + 180) / 360) * N, yOf = (lat) => { const s = Math.sin((lat * Math.PI) / 180); return (0.5 - Math.log((1 + s) / (1 - s)) / (4 * Math.PI)) * N; };
const tiles = new Map(); // 'x/y' -> its water: [{ box, rings }], in parts of a tile. Missing until it has loaded.
const asked = new Map(), failed = new Map();
let source = null;
const tileUrl = () => (source ||= fetch('https://tiles.openfreemap.org/planet').then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); }).then((j) => j.tiles[0]).catch((e) => { source = null; throw e; }));

// Map tiles are packed small (the "vector tile" format). This unpacks just the shapes in the water layer.
function read(b, from, to, each) {
  let p = from;
  const num = () => { let v = 0, m = 1, c; do { c = b[p++]; v += (c & 127) * m; m *= 128; } while (c > 127); return v; };
  while (p < to) {
    const key = num(), kind = key & 7, field = key >>> 3;
    if (kind === 2) { const n = num(); each(field, p, p + n); p += n; } else if (kind === 0) each(field, num()); else p += kind === 5 ? 4 : 8;
  }
}
export function waterIn(b) {
  const out = [];
  read(b, 0, b.length, (f, s, e) => {
    if (f !== 3) return;
    let name = '', size = 4096; const shapes = [];
    read(b, s, e, (g, v, w) => {
      if (g === 1) name = String.fromCharCode(...b.subarray(v, w)); else if (g === 5) size = v;
      else if (g === 2) { const x = {}; read(b, v, w, (h, q, r) => { if (h === 3) x.type = q; else if (h === 4) x.at = [q, r]; }); if (x.type === 3 && x.at) shapes.push(x.at); }
    });
    if (name !== 'water') return;
    for (const [q, r] of shapes) {
      let p = q, x = 0, y = 0, ring = null; const rings = [], box = [Infinity, Infinity, -Infinity, -Infinity];
      const num = () => { let v = 0, m = 1, c; do { c = b[p++]; v += (c & 127) * m; m *= 128; } while (c > 127); return v; }, step = () => { const v = num(); return v % 2 ? -(v + 1) / 2 : v / 2; };
      while (p < r) {
        const c = num(), what = c & 7, n = Math.floor(c / 8);
        if (what === 7) { ring?.push(ring[0]); continue; }
        for (let i = 0; i < n; i++) {
          x += step(); y += step(); const at = [x / size, y / size];
          if (what === 1) rings.push((ring = [at])); else ring.push(at);
          box[0] = Math.min(box[0], at[0]); box[1] = Math.min(box[1], at[1]); box[2] = Math.max(box[2], at[0]); box[3] = Math.max(box[3], at[1]);
        }
      }
      out.push({ box, rings });
    }
  });
  return out;
}
async function load(key) {
  const [x, y] = key.split('/'), stop = new AbortController(), timer = setTimeout(() => stop.abort(), 12000);
  try {
    const r = await fetch((await tileUrl()).replace('{z}', Z).replace('{x}', x).replace('{y}', y), { signal: stop.signal });
    if (!r.ok && r.status !== 404) throw new Error(r.status);
    tiles.set(key, r.ok && r.status !== 204 ? waterIn(new Uint8Array(await r.arrayBuffer())) : []); failed.delete(key);
  } catch { failed.set(key, Date.now()); } finally { clearTimeout(timer); asked.delete(key); } // tried again the next time it's wanted, after half a minute
}
const need = (key) => { if (tiles.has(key) || Date.now() - (failed.get(key) || 0) < 30e3) return null; if (!asked.has(key)) asked.set(key, load(key)); return asked.get(key); };
// Get the water for a box { south, west, north, east }. Waits until it's there, or has failed: it never throws.
export function waterFor(b) {
  const jobs = []; for (let x = Math.floor(xOf(b.west)); x <= Math.floor(xOf(b.east)); x++) for (let y = Math.floor(yOf(b.north)); y <= Math.floor(yOf(b.south)); y++) jobs.push(need(`${x}/${y}`));
  return Promise.all(jobs);
}
// true: in water or right at its edge, false: dry, null: not known yet (the map for it is asked for).
// bank: how many metres from the edge still count.
export function inWater(p, bank = BANK) {
  const X = xOf(p.lng), Y = yOf(p.lat), tx = Math.floor(X), ty = Math.floor(Y), key = `${tx}/${ty}`, list = tiles.get(key);
  if (!list) { need(key); return null; }
  const x = X - tx, y = Y - ty, pad = bank / ((40075016 * Math.cos((p.lat * Math.PI) / 180)) / N);
  for (const { box, rings } of list) {
    if (x < box[0] - pad || x > box[2] + pad || y < box[1] - pad || y > box[3] + pad) continue;
    let inside = false;
    for (const r of rings) for (let i = 1; i < r.length; i++) {
      const [ax, ay] = r[i - 1], [bx, by] = r[i], dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy, k = L ? Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / L)) : 0;
      if (Math.hypot(ax + dx * k - x, ay + dy * k - y) < pad) return true;
      if (ay > y !== by > y && x < (dx * (y - ay)) / dy + ax) inside = !inside; // islands are rings too, so they come out dry
    }
    if (inside) return true;
  }
  return false;
}
