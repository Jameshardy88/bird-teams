// Where the birds circling a watchtower or waiting in an ambush are, so that none ever flies through another:
// they share a few circles, well apart from each other, and the birds on one circle go the same way at the same speed.
// All in the model's own units. R is the edge of the place's range.
const rnd = (i, k) => { const x = Math.sin((i + 1) * 12.9898 + k * 78.233) * 43758.5453; return x - Math.floor(x); };
const smooth = (k) => k * k * (3 - 2 * k);
// Share n birds between the circles, more on the wider ones. Gives each bird its circle and its place on it.
function places(n, shares) {
  const count = shares.map(() => 0), out = [];
  for (let i = 0; i < n; i++) { let c = 0; for (let j = 1; j < shares.length; j++) if (count[j] / shares[j] < count[c] / shares[c]) c = j; out.push([c, count[c]++]); }
  return out.map(([c, k]) => ({ c, turn: (k + rnd(c, 1) + (rnd(c * 9 + k, 2) - 0.5) * 0.3) / count[c] * Math.PI * 2, way: c % 2 ? -1 : 1 }));
}

// Pigeons wheeling over a mobbed outpost, in three rings one above the other, so you can spot the place from streets away.
// wide: how many times as big, for the King's own flock.
export function mobPatrol(n, wide = 1) {
  return places(n, [3, 4, 5]).map(({ c, turn, way }, i) => (t) => {
    const r = [42, 64, 86][c] * wide, a = turn + (way * 36 * t) / r;
    return { x: Math.cos(a) * r, y: ([70, 112, 154][c] + Math.sin(t * 0.7 + i) * 5) * wide, z: Math.sin(a) * r, down: 0, way };
  });
}

// Watchtower: wide circles, and the birds take turns to come in, rest on the platform (at height top) and set off again.
// The outer circles are lower, so a bird coming in passes under the ones circling closer. down: 0 out circling, 1 on the platform.
export function towerPatrol(n, top) {
  const at = places(n, [3, 4, 5]), every = Math.max(60, 15 * n);
  return at.map(({ c, turn, way }, i) => {
    const perch = [(rnd(i, 3) - 0.5) * 9, top, (rnd(i, 4) - 0.5) * 9];
    return (t, R) => {
      const r = R * [0.38, 0.66, 0.94][c], a = turn + (way * 26 * t) / Math.max(30, r), y = [160, 115, 70][c] + Math.sin(t * 0.7 + i) * 2;
      const u = (t + (i * every) / n) % every, fly = every - 14; // 4 s down, 6 s resting, 4 s back up
      const k = u < fly ? 0 : u < fly + 4 ? smooth((u - fly) / 4) : u < fly + 10 ? 1 : 1 - smooth((u - fly - 10) / 4);
      const x = Math.cos(a) * r, z = Math.sin(a) * r;
      return { x: x + (perch[0] - x) * k, y: y + (perch[1] - y) * k, z: z + (perch[2] - z) * k, down: k, way };
    };
  });
}

// Ambush: a flock wheeling high in the clouds, each bird now and then dipping lower, but never as low as a passing scout (up to about 205 here, wings and all).
export function ambushPatrol(n) {
  return places(n, [2, 3, 5]).map(({ c, turn, way }, i) => (t, R) => {
    const r = [1, 2, 3][c] * Math.max(38, R * 0.1), a = turn + (way * 30 * t) / r;
    return { x: Math.cos(a) * r, y: 250 + rnd(i, 5) * 60 + Math.sin(t * 0.5 + i) * 8 - Math.max(0, Math.sin(t * 0.13 + i * 2)) ** 8 * 25, z: Math.sin(a) * r, down: 0, way };
  });
}
