// Picks the local areas for the weekly contest (js/contest.js) from places/towns.json: towns first, then villages, busiest first and never
// closer together than GAP. Every spot on the map belongs to the nearest one, so no town is cut in half.   node tools/areas.mjs
// An area is known by where its middle is, so running this again only changes the areas that move. Do it early in a week if you can.
import { readFileSync, writeFileSync, readdirSync } from 'fs'; import { dirname, join } from 'path';
const GAP = 5000, dir = join(dirname(new URL(import.meta.url).pathname), '../places'), read = (f) => JSON.parse(readFileSync(join(dir, f), 'utf8'));
const cell = (a, b) => `${Math.floor(a / 0.05)}_${Math.floor(b / 0.08)}`, near = (m, a, b) => { const y = Math.floor(a / 0.05), x = Math.floor(b / 0.08), out = []; for (let i = -1; i < 2; i++) for (let j = -2; j < 3; j++) out.push(...(m.get(`${y + i}_${x + j}`) || [])); return out; };
const add = (m, a, b, v) => { const k = cell(a, b); if (m.has(k)) m.get(k).push(v); else m.set(k, [v]); }, metres = (a, b, c, d) => Math.hypot((a - c) * 111320, (b - d) * 111320 * Math.cos((a * Math.PI) / 180));
const spots = new Map(); for (const f of readdirSync(dir)) if (/^-?\d+_-?\d+\.json$/.test(f)) for (const [, a, b, , , fill] of read(f)) if (!fill) add(spots, a, b, [a, b]);
const list = read('towns.json').map(([name, a, b, small]) => ({ name, a, b, small, n: near(spots, a, b).filter((q) => metres(a, b, q[0], q[1]) < 1500).length }));
list.sort((p, q) => p.small - q.small || q.n - p.n || (p.name < q.name ? -1 : 1));
const got = new Map(), out = []; for (const x of list) { if (near(got, x.a, x.b).some((q) => metres(x.a, x.b, q.a, q.b) < GAP)) continue; add(got, x.a, x.b, x); out.push([x.name, +x.a.toFixed(3), +x.b.toFixed(3)]); }
out.sort((p, q) => p[1] - q[1] || p[2] - q[2]); writeFileSync(join(dir, 'areas.json'), '[\n' + out.map((x) => JSON.stringify(x)).join(',\n') + '\n]\n'); console.log(out.length + ' areas');
