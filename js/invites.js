// Inviting friends: a link, a QR code and a six-letter code, and rewards when the people you invite get going.
//
// - Your code sits at cells/friend-CODE and only says which player it belongs to. The link and the QR code carry the code.
// - A new player who used one tells whoever invited them through their private inbox. The database rules make sure a
//   note's "from" is really who sent it.
// - A friend only counts once they reach level FRIEND_LEVEL (read from their public card), so making empty accounts earns nothing.
// - The friend's code is remembered on the phone from the moment the link is opened until they've built their nest.
import qrcode from '../vendor/qrcode.js?v=301';
import { hash } from './rules.js?v=301';

const KEY = 'bt-invite', LETTERS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; // none that look alike
const LATE = 7 * 86400e3; // how long after starting you can still type in a friend's code
export const FRIEND_LEVEL = 5;
export const GIFT = { wood: 150, grain: 150, gold: 30, diamonds: 3 }; // for the new player, straight away
export const EACH = { gold: 50, diamonds: 5 };                       // for you, for every friend who counts
export const TIERS = [ // and on top, for how many friends count
  { n: 1, title: 'Good Egg', r: { gold: 50, diamonds: 3 } },
  { n: 3, title: 'Nest Builder', r: { gold: 100, diamonds: 10 }, pack: 'gold', extra: 'golden backpack' },
  { n: 5, title: 'Flock Leader', r: { gold: 200, diamonds: 20 } },
  { n: 10, title: 'Wing Commander', r: { gold: 400, diamonds: 40 }, pack: 'diamond', extra: 'diamond backpack' },
  { n: 25, title: 'Legend of the Skies', r: { gold: 1000, diamonds: 100 } },
];
const clean = (s) => String(s || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
const codeFor = (uid, go) => Array.from({ length: 6 }, (_, i) => LETTERS[hash(`friend${go}${i}${uid}`) % LETTERS.length]).join('');

// p's friends who count, and what's waiting to be collected.
export const counted = (p) => Object.values(p.friends || {}).filter((f) => f.ok).length;
export const waiting = (p) => Object.values(p.friends || {}).filter((f) => f.ok && !f.paid).length + TIERS.filter((t) => counted(p) >= t.n && !(p.inviteTiers || []).includes(t.n)).length;
export const titlesOf = (p) => TIERS.filter((t) => (p.inviteTiers || []).includes(t.n)).map((t) => t.title); // lowest first
export const packsOf = (p) => TIERS.filter((t) => t.pack && (p.inviteTiers || []).includes(t.n)).map((t) => t.pack);

export function makeInvites({ S, $, esc, toast, pop, me, now, save, resIcon, teams, redraw, installed, isIOS, open }) {
  const store = () => S.store, url = (code) => `${location.origin}${location.pathname.replace(/index\.html$/, '')}${code ? '?i=' + code : ''}`;
  let ready = '', busy = false, by = null, looked = 0; // ready: my code, once it's really mine. by: who invited me, before my nest is built
  const kept = () => { try { return JSON.parse(localStorage.getItem(KEY))?.code || ''; } catch { return ''; } };
  const keep = (code) => { try { if (code) localStorage.setItem(KEY, JSON.stringify({ code, at: Date.now() })); else localStorage.removeItem(KEY); } catch { /* */ } };
  { const c = clean(new URLSearchParams(location.search).get('i')); if (c.length === 6) keep(c); } // opened from a friend's link
  const costs = (r) => Object.entries(r).map(([k, v]) => `<span>${resIcon(k, 17)}<b>${v}</b></span>`).join('');
  const give = (p, r) => { for (const [k, v] of Object.entries(r)) p.res[k] = (p.res[k] || 0) + v; };

  // ---------- the new player's side ----------
  // Who a code belongs to: { uid, name, team }, or null.
  async function lookUp(code) {
    if (code.length !== 6 || !store().uid) return null;
    const uid = await store().findFriendCode(code); if (!uid || uid === store().uid) return null;
    const card = await store().readCard(uid); return card?.name ? { uid, name: String(card.name).slice(0, 20), team: card.team } : null;
  }
  function signIn() { const el = $('#siInv'), c = kept(); el.hidden = !c; if (c) el.innerHTML = `<b>🎁 A friend invited you</b><small>Sign in or just play, and you'll get a welcome gift.</small>${appTip(c)}`; }
  // On an iPhone the home screen app starts afresh, so it can't know about the link.
  const appTip = (c) => (isIOS() && !installed() ? `<small>Want it as an app? Do that first: in Safari tap <b>Share</b>, then <b>Add to Home Screen</b>. Open it from there and type in the friend code <b class="inv-c">${esc(c)}</b>.</small>` : '');
  async function onboard(fresh = true) {
    const el = $('#obInv'); if (!store().shared) return;
    if (fresh && kept()) { try { by = await lookUp(kept()); } catch { by = null; } }
    el.hidden = false;
    el.innerHTML = by
      ? `<b>🎁 ${esc(by.name)} invited you!</b><small>${esc(by.name)} plays for the <b>${esc(teams[by.team]?.name || '')}</b> team. Pick the same one to play together, or another to take them on.</small><div class="inv-r">${costs(GIFT)}<small>to start you off</small></div>`
      : `<b>Got a friend code?</b><div class="inv-type"><input maxlength="8" autocomplete="off" autocapitalize="characters" placeholder="6 letters" aria-label="Friend code"><button type="button" class="ghost">Use it</button></div>`;
    const b = el.querySelector('button'); if (b) b.onclick = async () => { const c = clean(el.querySelector('input').value), x = await find(c); if (x) { by = x; keep(c); onboard(false); } };
  }
  async function find(code) {
    if (code.length !== 6) { toast('A friend code has 6 letters and numbers.'); return null; }
    try { const x = await lookUp(code); if (!x) toast(code === ready ? "That's your own code." : "That code didn't match anyone. Check it with your friend."); return x; } catch { toast('Could not check that code. Try again in a moment.'); return null; }
  }
  // Their nest is built (or they've typed a code in soon after): the gift, and tell the friend.
  function joined(p, x = by) {
    if (!x || p.invitedBy || !store().shared) return;
    p.invitedBy = x.uid; by = null; keep('');
    give(p, GIFT); store().mail(x.uid, { friend: 'joined', name: p.name, team: p.team }); save();
    pop({ title: `A gift from ${x.name}`, sub: 'Thanks for joining Bird Teams!', icon: '🎁', r: GIFT });
  }

  // ---------- the inviter's side ----------
  function read(m) { // a friend's note
    const p = me(); if (!p || !m.from || m.friend !== 'joined' || p.friends?.[m.from] || m.from === p.invitedBy || Object.keys(p.friends || {}).length >= 200) return;
    const name = String(m.name || 'A friend').slice(0, 20);
    p.friends = { ...p.friends, [m.from]: { name, team: teams[m.team] ? m.team : '', at: now(), lvl: 1 } }; save();
    pop({ title: `${name} joined!`, sub: `They used your invite. You get a reward when they reach level ${FRIEND_LEVEL}.`, icon: '🎉', tap: open }); redraw();
  }
  // Make sure my code is there and mine, and see how my friends are getting on.
  async function check(force) {
    const p = me(); if (!p || !store().shared || !store().uid || busy || (!force && Date.now() - looked < 600e3)) return;
    if (!force && !p.inviteCode && !p.friends) return;
    busy = true; looked = Date.now();
    try {
      const was = ready; let code = p.inviteCode || codeFor(store().uid, 0);
      for (let go = 1; !(await store().putFriendCode(code)); go++) { if (go > 5) throw new Error('code'); code = codeFor(store().uid, go); }
      ready = code; if (p.inviteCode !== code) { p.inviteCode = code; save(); }
      let news = was !== ready;
      for (const [uid, f] of Object.entries(p.friends || {})) {
        if (f.ok) continue;
        const c = await store().readCard(uid), q = me()?.friends?.[uid]; if (!c || !q) continue;
        if (q.lvl !== c.level || q.name !== c.name) { q.lvl = c.level || 1; q.name = String(c.name).slice(0, 20); q.team = c.team; news = true; }
        if (q.lvl >= FRIEND_LEVEL) { q.ok = now(); news = true; save(); pop({ title: `${q.name} reached level ${FRIEND_LEVEL}!`, sub: 'Tap to collect your reward for inviting them.', icon: '🎁', tap: open }); }
      }
      if (news) redraw();
    } catch { ready ||= ''; } finally { busy = false; }
  }
  function collect(what) {
    const p = me(), t = TIERS.find((x) => x.n === +what), f = p.friends?.[what]; let r = null, title = '', sub = '';
    if (t && what.length < 3) {
      if (counted(p) < t.n || (p.inviteTiers || []).includes(t.n)) return;
      p.inviteTiers = [...(p.inviteTiers || []), t.n].sort((a, b) => a - b); r = t.r; title = `You're now a ${t.title}`; sub = t.extra ? `And you've unlocked the ${t.extra}: put it on under Customise.` : 'Choose which title you wear under Customise.';
    } else if (f?.ok && !f.paid) { f.paid = 1; r = EACH; title = `Thanks for bringing ${f.name}`; }
    if (!r) return;
    give(p, r); save(); pop({ title, sub, icon: '🎁', r }); redraw();
  }

  // ---------- the page ----------
  const text = () => `Come and play Bird Teams with me! It's a walking game where teams send birds to take over real places near you. ${store().shared ? "Join with my link and you'll start with a gift" : 'Play it here'}:`;
  const link = () => url(store().shared ? ready : '');
  function matrix() { const q = qrcode(0, 'H'); q.addData(link()); q.make(); return q; }
  function qrSvg() { // four squares of white round the edge, and the icon in the middle (level H can lose far more than that)
    const q = matrix(), n = q.getModuleCount(); let d = '';
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (q.isDark(y, x)) d += `M${x + 4} ${y + 4}h1v1h-1z`;
    const k = Math.round(n * 0.2) | 1, a = (n + 8 - k) / 2;
    return `<svg viewBox="0 0 ${n + 8} ${n + 8}" role="img" aria-label="QR code that opens your invite" shape-rendering="crispEdges"><rect width="100%" height="100%" fill="#fff"/><path d="${d}" fill="#2b1a0e"/><rect x="${a - 0.5}" y="${a - 0.5}" width="${k + 1}" height="${k + 1}" fill="#fff"/><image href="icons/icon-192.png" x="${a}" y="${a}" width="${k}" height="${k}"/></svg>`;
  }
  const ICON = { share: '<path d="M12 15V3M8 7l4-4 4 4M5 12v8h14v-8"/>', wa: '<path d="M4 20l1.2-4A8 8 0 1 1 8 18.900z"/><path d="M9 8.500c0 4 2.500 6.500 6.500 6.500l.5-2-2-1-1 1c-1-.5-1.500-1-2-2l1-1-1-2z"/>', sms: '<path d="M4 5h16v11H10l-4 4v-4H4z"/>', mail: '<path d="M3 6h18v12H3zM3 7l9 7 9-7"/>', copy: '<path d="M9 9h11v11H9zM5 15H4V4h11v1"/>', pic: '<path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h2v2h-2zM18 18h2v2h-2zM18 14h2M14 18v2"/>' };
  const ic = (k) => `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#f5c400" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[k]}</svg>`;
  // All the rewards on one line, evenly spaced: how far along you are.
  function track(p, n) {
    const i = TIERS.findIndex((t) => t.n > n), lo = i > 0 ? TIERS[i - 1].n : 0, next = TIERS[i], far = i < 0 ? 100 : ((i + (n - lo) / (next.n - lo)) / TIERS.length) * 100;
    return `<div class="inv-track"><div class="inv-line" role="progressbar" aria-label="Friends who have reached level ${FRIEND_LEVEL}" aria-valuemin="0" aria-valuemax="${TIERS[TIERS.length - 1].n}" aria-valuenow="${Math.min(n, 25)}"><i style="width:${far}%"></i>${TIERS.map((t, k) => `<span class="${n >= t.n ? 'on' : t === next ? 'next' : ''}" style="left:${((k + 1) / TIERS.length) * 100}%">${(p.inviteTiers || []).includes(t.n) ? '✓' : t.n}</span>`).join('')}</div>
      <p><b>${n} friend${n === 1 ? '' : 's'} at level ${FRIEND_LEVEL}</b> ${next ? `${next.n - n} more to become a ${next.title}` : 'You have every reward!'}</p></div>`;
  }
  function page(p) {
    const online = store().shared, ok = !online || ready; if (online) check(!ready || Date.now() - looked > 30e3);
    const msg = encodeURIComponent(`${text()} ${link()}`), n = counted(p), list = Object.entries(p.friends || {}).sort((a, b) => (b[1].ok && !b[1].paid) - (a[1].ok && !a[1].paid) || b[1].at - a[1].at);
    const share = `<div class="inv-card"><h3>Invite a friend</h3>${ok ? `<div class="inv-qr">${qrSvg()}</div><p>Next to you? They point their camera at this.</p>${online ? `<p class="inv-code">Friend code <b>${ready}</b></p>` : ''}
      <div class="inv-ways">${navigator.share ? `<button data-act="inv-share">${ic('share')}Share</button>` : ''}
        <a href="https://wa.me/?text=${msg}" target="_blank" rel="noopener">${ic('wa')}WhatsApp</a><a href="sms:?&body=${msg}">${ic('sms')}Text</a>
        <a href="mailto:?subject=${encodeURIComponent('Come and play Bird Teams')}&body=${msg}">${ic('mail')}Email</a><button data-act="inv-copy">${ic('copy')}Copy link</button><button data-act="inv-pic">${ic('pic')}Picture</button></div>` : '<p class="note">Getting your invite ready… If this stays, check your internet connection.</p>'}</div>`;
    if (!online) return `${share}<p class="note">Rewards for inviting friends are for the shared world.</p>`;
    const canType = !p.invitedBy && now() - (p.created || 0) < LATE;
    return `${share}
      <div class="pr"><b>What you both get</b><small>Your friend starts with a gift:</small><div class="inv-r">${costs(GIFT)}</div><small>You get this for each friend who reaches level ${FRIEND_LEVEL}:</small><div class="inv-r">${costs(EACH)}</div></div>
      <h3>Rewards</h3>${track(p, n)}
      <div class="inv-tiers">${TIERS.map((t) => { const got = (p.inviteTiers || []).includes(t.n), can = n >= t.n && !got; return `<div class="inv-t${got ? ' got' : can ? ' can' : ''}"><span class="inv-n">${got ? '✓' : t.n}</span><div><b>${t.title}</b><div class="inv-r">${costs(t.r)}</div>${t.extra ? `<small>and a ${t.extra}</small>` : ''}<span class="pbar"><i style="width:${Math.min(100, (n / t.n) * 100)}%"></i></span></div>${can ? `<button class="mini" data-act="inv-get-${t.n}">Collect</button>` : `<small>${got ? 'Yours' : `${Math.min(n, t.n)} of ${t.n}`}</small>`}</div>`; }).join('')}</div>
      <h3>Your friends</h3>${list.length ? `<ul class="olist">${list.map(([id, f]) => `<li><span class="ot"><b>${esc(f.name)}</b><small>${f.team ? `${esc(teams[f.team].name)} · ` : ''}${f.ok ? `Reached level ${FRIEND_LEVEL}` : `Level ${f.lvl || 1} of ${FRIEND_LEVEL}`}</small>${f.ok ? '' : `<span class="pbar"><i style="width:${Math.min(100, ((f.lvl || 1) / FRIEND_LEVEL) * 100)}%"></i></span>`}</span>${f.ok && !f.paid ? `<button class="mini" data-act="inv-get-${esc(id)}">Collect</button>` : f.paid ? '<small>Collected</small>' : ''}</li>`).join('')}</ul>` : '<p class="note">Nobody yet. Friends show here once they\'ve joined with your link, QR code or friend code.</p>'}
      ${canType ? `<div class="acct"><b>Did a friend invite you?</b><small>Type in their code within a week of starting to get your gift.</small><div class="inv-type"><input id="invCode" maxlength="8" autocomplete="off" autocapitalize="characters" placeholder="6 letters" aria-label="Friend code"><button class="ghost" data-act="inv-use">Use it</button></div></div>` : ''}`;
  }
  // The QR code as a picture, to print, post or send.
  async function picture() {
    await document.fonts?.load("90px 'Lilita One'").catch(() => {});
    const c = document.createElement('canvas'), W = c.width = 1080, H = c.height = 1350, x = c.getContext('2d'), q = matrix(), n = q.getModuleCount(), u = Math.floor(720 / (n + 8)), box = u * (n + 8), ox = Math.round((W - box) / 2), oy = 330;
    x.fillStyle = '#4a2f1b'; x.fillRect(0, 0, W, H); x.textAlign = 'center';
    x.fillStyle = '#ffd36b'; x.font = "120px 'Lilita One', Nunito, sans-serif"; x.fillText('Bird Teams', W / 2, 170);
    x.fillStyle = '#fffaf0'; x.font = '800 44px Nunito, sans-serif'; x.fillText('Point your camera here to play', W / 2, 255);
    x.fillStyle = '#fff'; x.beginPath(); if (x.roundRect) x.roundRect(ox - 20, oy - 20, box + 40, box + 40, 40); else x.rect(ox - 20, oy - 20, box + 40, box + 40); x.fill();
    x.fillStyle = '#2b1a0e'; for (let r = 0; r < n; r++) for (let k = 0; k < n; k++) if (q.isDark(r, k)) x.fillRect(ox + (k + 4) * u, oy + (r + 4) * u, u, u);
    const img = new Image(); img.src = 'icons/icon-192.png'; await img.decode().catch(() => {});
    const k = (Math.round(n * 0.2) | 1) * u, a = Math.round((box - k) / 2); x.fillStyle = '#fff'; x.fillRect(ox + a - u / 2, oy + a - u / 2, k + u, k + u); if (img.width) x.drawImage(img, ox + a, oy + a, k, k);
    if (ready) { x.fillStyle = '#ffd36b'; x.font = "64px 'Lilita One', Nunito, sans-serif"; x.fillText(`Friend code ${ready}`, W / 2, oy + box + 120); }
    x.fillStyle = '#fffaf0'; x.font = '700 32px Nunito, sans-serif'; x.fillText(url('').replace(/^https?:\/\//, ''), W / 2, oy + box + 185);
    return new Promise((done) => c.toBlob(done, 'image/png'));
  }
  async function act(a) {
    if (a === 'copy') { try { await navigator.clipboard.writeText(link()); toast('Link copied. Paste it anywhere.'); } catch { toast(link()); } return; }
    if (a === 'share') return navigator.share({ title: 'Bird Teams', text: text(), url: link() }).catch(() => {});
    if (a === 'pic') {
      const blob = await picture(), file = new File([blob], 'bird-teams-invite.png', { type: 'image/png' });
      if (navigator.canShare?.({ files: [file] })) { try { return await navigator.share({ files: [file] }); } catch (e) { if (e.name === 'AbortError') return; } }
      const l = document.createElement('a'); l.href = URL.createObjectURL(blob); l.download = file.name; l.click(); setTimeout(() => URL.revokeObjectURL(l.href), 10e3); return toast('Picture saved.');
    }
    if (a === 'use') { const x = await find(clean($('#invCode')?.value)), p = me(); if (x && p) { if (p.friends?.[x.uid]) return toast('You invited them, so it can\'t go both ways.'); joined(p, x); redraw(); } return; }
    if (a.startsWith('get-')) collect(a.slice(4));
  }
  return { signIn, onboard, joined, read, check, page, act, picture };
}
