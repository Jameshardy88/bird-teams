// Top up all: works out which birds go where when you top up every outpost at once. Your choices are kept in p.fill.
//   to: 'safe' (enough to beat any pigeon attack), 'full' (the most you can have there) or 'num' (num birds of yours at each)
//   keep: how many birds always stay at home. tag: only outposts with this tag, or null for all of them.
export const FILL = { to: 'safe', num: 6, keep: 5, tag: null };
export const KEEP_STEP = 5;
export const fillOf = (p) => { const f = { ...FILL, ...p?.fill }; return f.tag && !(p.tags || []).some((t) => t.id === f.tag) ? { ...f, tag: null } : f; };

// rows: [{ id, want: birds it could do with, have: birds there now, urgent: under attack, from: nests that can reach it, nearest first }].
// nests: { nest id: birds at home }. Places under attack go first, then whoever has the fewest birds, a bird at a time.
// Each outpost gets its birds from one nest. Returns { go: [{ id, nest, n }], birds, left: still at home, short: places that needed more }.
export function sharePlan(rows, nests, keep = 0) {
  const at = { ...nests }, home = Object.values(at).reduce((a, n) => a + n, 0), sent = {};
  let spare = Math.max(0, home - keep);
  const list = rows.filter((r) => r.want > 0);
  const give = (r) => {
    const s = (sent[r.id] ||= { nest: r.from.find((n) => at[n] > 0), n: 0 });
    if (!spare || s.n >= r.want || !(at[s.nest] > 0)) return false;
    at[s.nest]--; s.n++; spare--; return true;
  };
  for (const r of list) if (r.urgent) while (give(r));
  for (let open = list.filter((r) => !r.urgent); open.length;) {
    const low = open.reduce((a, r) => (r.have + (sent[r.id]?.n || 0) < a.have + (sent[a.id]?.n || 0) ? r : a));
    if (!give(low)) open = open.filter((r) => r !== low);
  }
  const go = list.filter((r) => sent[r.id]?.n).map((r) => ({ id: r.id, nest: sent[r.id].nest, n: sent[r.id].n })), birds = go.reduce((a, x) => a + x.n, 0);
  return { go, birds, left: home - birds, short: list.filter((r) => (sent[r.id]?.n || 0) < r.want).length };
}
