// Everything for the people testing the game: feedback, error reports, the welcome card, what's new, messages from whoever
// runs the game, quick questions, sign-up for emails, simple play counts and the thank-you reward.
// What testers send is read on inbox.html. To end the test, turn TESTING off in config.js: all of this goes away.
//
// Kept in your save as p.test: { hi: saw the welcome, at: when you joined the test, v: news seen up to, board: last message seen,
// play: { day: minutes }, sent: [your feedback], mail: address signed up, ask: { card: when it last asked }, polls: { d1: when } }.
// p.founder: when you earned the reward.
import { newsSince, NEWS } from './whatsnew.js?v=316';

export const KIND = { bug: ['🐞', 'Something broke'], idea: ['💡', 'I have an idea'], confusing: ['🤔', 'This confused me'] };
export const POLL_DAYS = [1, 3, 7];
export const FOUNDER = { title: 'Founding Flock', pack: 'founder', days: 3 }; // days: how many days of play earn it, if you haven't sent feedback
const DAY = 864e5, OUT = 'bt-outbox', ERRS = 'bt-errs', HI = 'bt-hi', DRAFT = 'bt-draft', DEV = 'bt-dev';
const read = (k, or) => { try { return JSON.parse(localStorage.getItem(k)) ?? or; } catch { return or; } };
const write = (k, v) => { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch { /* storage full or blocked */ } };
export const okEmail = (s) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s) && s.length <= 120;
export const scrub = (s) => String(s || '').replace(/-?\d+\.\d{3,}/g, '#').replace(/\S+@\S+\.\w+/g, '#'); // no positions or addresses in an error report
export const hashOf = (s) => { let h = 5381; for (const c of s) h = (Math.imul(h, 33) ^ c.charCodeAt(0)) >>> 0; return h.toString(36); };
// Lost signal and the like: nothing we could fix.
const NOISE = /failed to fetch|networkerror|load failed|network ?(request|error)|internet|offline|aborted|timed? ?out|resizeobserver loop|^script error\.?$/i;
export const localDay = (t) => { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
// Which question is due: the latest one reached that hasn't been asked. Earlier ones you missed are let go.
export function pollDue(t, now) {
  const d = Math.floor((now - (t.at || now)) / DAY), n = POLL_DAYS.filter((x) => d >= x).pop();
  return n && !t.polls?.['d' + n] ? n : null;
}
export const earnedFounder = (t) => (t.sent?.length || 0) > 0 || Object.keys(t.play || {}).length >= FOUNDER.days;

export function makeTester({ S, $, esc, pop, toast, me, now, save, on, version, calm, level, step, stepsClear, signIn, installed, page, redraw, openPage }) {
  const active = () => on && !!S.store.shared, store = () => S.store;
  const T = () => { const p = me(); if (!p) return null; p.test ||= { at: now() }; return p.test; };
  let was = false, busy = false, board = [], links = {}, heard = false, asked = 0, mins = 0, lastMin = 0, lastSent = '', told = 0, model = '';
  const trail = []; // the last few pages opened, so a report says where you were
  navigator.userAgentData?.getHighEntropyValues?.(['model', 'platformVersion']).then((d) => { model = [d.model, d.platformVersion && 'Android ' + d.platformVersion.split('.')[0]].filter(Boolean).join(', '); }).catch(() => {});

  // ---- sending. Anything that can't go now waits on the phone, and is tried again each minute and next time you play. ----
  const going = new Set();
  function send(path, val) {
    const id = now().toString(36) + Math.random().toString(36).slice(2, 6), x = { id, u: store().uid, path, val, at: now() };
    write(OUT, [...read(OUT, []).filter((y) => y.path !== path), x].slice(-60));
    return post(x);
  }
  async function post(x) {
    if (going.has(x.id)) return false; going.add(x.id);
    try { await store().testPut(x.path, x.val); write(OUT, read(OUT, []).filter((y) => y.id !== x.id)); return true; } catch { return false; } finally { going.delete(x.id); }
  }
  function flush() {
    if (!store().uid || S.taken) return;
    const all = read(OUT, []), keep = all.filter((x) => now() - x.at < 60 * DAY); if (keep.length < all.length) write(OUT, keep);
    for (const x of keep) if (!x.u || x.u === store().uid) post(x);
  }
  // Did it get there within a few seconds?
  const soon = (sent) => Promise.race([sent, new Promise((r) => setTimeout(() => r(false), 4000))]);

  function phone() {
    const ua = navigator.userAgent, ios = ua.match(/(iPhone|iPad).*?OS (\d+[_\d]*)/), and = ua.match(/Android ([\d.]+)(?:; ([^;)]+))?/);
    const app = ua.match(/(SamsungBrowser|Edg|OPR|CriOS|FxiOS|Firefox|Chrome)\/(\d+)/) || ua.match(/(Version)\/(\d+)/);
    return [model || (ios ? `${ios[1]}, iOS ${ios[2].replace(/_/g, '.')}` : and ? `${and[2] && and[2] !== 'K' ? and[2] + ', ' : ''}Android ${and[1]}` : 'Computer'),
      app && `${{ Version: 'Safari', CriOS: 'Chrome', FxiOS: 'Firefox', Edg: 'Edge', OPR: 'Opera', SamsungBrowser: 'Samsung browser' }[app[1]] || app[1]} ${app[2]}`, `${innerWidth}x${innerHeight}`, installed() ? 'installed' : 'in browser'].filter(Boolean).join(', ').slice(0, 160);
  }
  const place = () => trail.slice(-6).join(' > ').slice(0, 160) || 'map';
  function saw(name) { if (name !== 'test' && trail.at(-1) !== name) trail.push(name); if (trail.length > 12) trail.shift(); }

  // ---- errors ----
  function oops(msg, stack = '') {
    if (!on || !store().shared || NOISE.test(msg) || told >= 20) return;
    const m = scrub(msg).slice(0, 300), key = hashOf(version + m), had = read(ERRS, []); if (!m || had.includes(key)) return;
    told++; write(ERRS, [...had, key].slice(-200));
    let dev = read(DEV); if (!dev) write(DEV, dev = Math.random().toString(36).slice(2, 12)); // a random name for this phone, not who you are
    const rec = { msg: m, at: now(), v: version, phone: phone(), page: place(), level: me() ? level() : 0, stack: scrub(String(stack || '').split('\n').slice(0, 5).join('\n').replaceAll(location.origin, '')).slice(0, 800) };
    const x = { id: key, path: `errors/${key}/${dev}`, val: rec, at: now() };
    write(OUT, [...read(OUT, []), x].slice(-60)); if (store().uid) post(x);
  }

  // ---- cards ----
  // One of the game's own cards. ready(box): sets it up. Resolves with what a button's act gave back; null if it was put away.
  function card(cls, title, html, ready = () => {}) {
    busy = true;
    return new Promise((ok) => {
      const box = document.createElement('div'); box.className = 'ask tst ' + cls;
      box.innerHTML = `<form class="ask-card" role="dialog" aria-modal="true" aria-labelledby="tsT"><h2 id="tsT">${esc(title)}</h2>${html}</form>`;
      const done = (v = null) => { box.remove(); busy = false; asked = now(); ok(v); };
      box.addEventListener('click', (e) => { if (e.target.closest('[data-no]')) done(); });
      box.addEventListener('keydown', (e) => { if (e.key === 'Escape') done(); });
      box.querySelector('form').addEventListener('submit', (e) => e.preventDefault());
      document.body.appendChild(box); ready(box, done);
      (box.querySelector('[data-first]') || box.querySelector('button'))?.focus();
    });
  }
  const pick = (box, sel, fn) => box.querySelectorAll(sel).forEach((b) => { b.onclick = () => { box.querySelectorAll(sel).forEach((x) => { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', String(x === b)); }); fn(b.dataset.v); }; });

  function welcome() {
    return card('tst-hi', 'Welcome, tester!', `<ul class="tst-list">
      <li><span>🔨</span><span><b>This is an early test.</b> Things will break, and some of it will change.</span></li>
      <li><span>🪺</span><span><b>Your progress might be wiped.</b> We'll try to keep it, but we can't promise.</span></li>
      <li><span>💬</span><span><b>Tell us anything.</b> Open the menu and tap Feedback.</span></li>
      <li><span>⚠️</span><span><b>Stay safe.</b> Look up, watch for traffic, keep off private land, and never play while driving.</span></li></ul>
      <p class="tst-small">To help us fix things, the game tells us when something breaks, which days you play and how far you get. You can turn the play counts off on the Feedback page. <a href="privacy.html" target="_blank" rel="noopener">Privacy</a></p>
      <div class="ask-btns"><button type="button" class="go" data-ok data-first>Got it</button></div>`, (box, done) => {
      box.querySelector('[data-ok]').onclick = () => { write(HI, now()); const t = T(); if (t) { t.hi = now(); save(); } done(true); };
    });
  }
  function whatsNew(list = NEWS.filter((n) => n.v <= version).slice(0, 5)) {
    return card('tst-new', "What's new", `<ul class="tst-list">${list.flatMap((n) => n.items).slice(0, 12).map((x) => `<li><span>${x.fix ? '🔨' : '⭐'}</span><span>${x.fix ? '<b>Fixed:</b> ' : ''}${esc(x.text)}</span></li>`).join('') || '<li><span>⭐</span><span>Nothing yet. Look here after the next update.</span></li>'}</ul>
      <div class="ask-btns"><button type="button" class="go" data-no data-first>Carry on</button></div>`);
  }
  async function feedback(kind) {
    const at = place(), old = read(DRAFT, {});
    const got = await card('tst-fb', 'Send feedback', `<div class="fb-kinds" role="group" aria-label="What sort of feedback?">${Object.entries(KIND).map(([k, [ic, name]]) => `<button type="button" data-v="${k}" class="${k === kind ? 'on' : ''}" aria-pressed="${k === kind}"><span>${ic}</span>${name}</button>`).join('')}</div>
      <textarea class="ask-in" maxlength="1000" rows="5" aria-label="Your feedback" placeholder="What happened? What did you expect?"></textarea>
      <label class="fb-tick"><input type="checkbox" ${S.pos ? '' : 'disabled'}><span>Add exactly where I am now<small>Only tick this if the place matters</small></span></label>
      <p class="tst-small">Sent with it: your player name and level, your phone (${esc(phone())}), the game's version and the pages you had open.</p>
      <div class="ask-btns"><button type="submit" class="go">Send</button><button type="button" class="ghost" data-no>Cancel</button></div>`, (box, done) => {
      const text = box.querySelector('textarea'), go = box.querySelector('[type=submit]');
      text.value = old.text || ''; const check = () => { go.disabled = text.value.trim().length < 3 || !kind; write(DRAFT, text.value.trim() ? { text: text.value } : null); }; check();
      text.oninput = check; pick(box, '.fb-kinds button', (v) => { kind = v; check(); });
      box.querySelector('form').addEventListener('submit', () => { if (!go.disabled) done({ kind, text: text.value.trim(), here: box.querySelector('.fb-tick input').checked }); });
      setTimeout(() => text.focus(), 0);
    });
    if (!got) return;
    const p = me(), t = T(), id = store().testKey(), pos = got.here && S.pos;
    const sent = send('feedback/' + id, { from: store().uid, by: p.name.slice(0, 20), kind: got.kind, text: got.text, at: now(), v: version, level: level(), team: p.team, phone: phone(), page: at, ...(pos ? { lat: pos.lat, lng: pos.lng } : {}) });
    write(DRAFT, null); t.sent = [{ id, kind: got.kind, text: got.text.slice(0, 80), at: now() }, ...(t.sent || [])].slice(0, 40); save(); redraw();
    toast(await soon(sent) ? 'Thank you! Your feedback has been sent.' : "Thank you! It's saved on your phone, and will be sent as soon as it can be.");
    award();
  }
  async function join() {
    const t = T(), acc = store().account?.();
    const email = await card('tst-mail', 'Keep in touch', `<p>We'll email you about updates and future tests. Nothing else, and you can stop whenever you like.</p>
      <input class="ask-in" type="email" autocomplete="email" maxlength="120" placeholder="you@example.com" aria-label="Your email address" data-first>
      <label class="fb-tick"><input type="checkbox"><span>Yes, email me about updates and future tests</span></label>
      <div class="ask-btns"><button type="submit" class="go" disabled>Sign me up</button><button type="button" class="ghost" data-no>Not now</button></div>`, (box, done) => {
      const [inp, tick] = box.querySelectorAll('input'), go = box.querySelector('[type=submit]'); inp.value = t.mail || acc?.email || '';
      const check = () => { go.disabled = !okEmail(inp.value.trim()) || !tick.checked; }; inp.oninput = tick.onchange = check;
      box.querySelector('form').addEventListener('submit', () => { if (!go.disabled) done(inp.value.trim()); });
    });
    if (!email) return;
    t.mail = email; save(); redraw();
    toast(await soon(send('testers/' + store().uid, { email, by: me().name.slice(0, 20), at: now() })) ? "You're signed up. Thank you!" : "Saved. You'll be signed up as soon as it can be sent.");
  }
  function leave() { const t = T(); delete t.mail; save(); redraw(); send('testers/' + store().uid, null); toast("You won't get any more emails from us."); }
  const keepSafe = () => card('tst-safe', 'Keep your birds safe', `<p>You're playing as a guest, so your game lives only on this phone. If you lose it or clear your browser, your birds are gone.</p><p>Signing in is free and takes a few seconds.</p>
      <div class="ask-btns"><button type="button" class="go" data-in="google" data-first>Sign in with Google</button><button type="button" class="ghost" data-in="email">Sign in with email</button><button type="button" class="ghost" data-no>Later</button></div>`, (box, done) => {
    box.querySelectorAll('[data-in]').forEach((b) => { b.onclick = () => { const how = b.dataset.in; done(how); signIn[how](); }; }); // straight from the tap, or phones block Google's window
  });
  async function poll(n) {
    let score = 0; const t = T(), id = 'd' + n;
    const got = await card('tst-poll', 'Two quick questions', `<p>How fun has it been so far?</p><div class="poll-five" role="group" aria-label="How fun, from 1 to 5">${[1, 2, 3, 4, 5].map((i) => `<button type="button" data-v="${i}" aria-pressed="false">${i}</button>`).join('')}</div><div class="poll-ends"><small>Not fun</small><small>Loved it</small></div>
      <p>What nearly made you stop playing?</p><textarea class="ask-in" maxlength="500" rows="3" aria-label="What nearly made you stop playing?" placeholder="You can leave this empty"></textarea>
      <div class="ask-btns"><button type="submit" class="go" disabled>Send</button><button type="button" class="ghost" data-no>Skip</button></div>`, (box, done) => {
      pick(box, '.poll-five button', (v) => { score = +v; box.querySelector('[type=submit]').disabled = false; });
      box.querySelector('form').addEventListener('submit', () => { if (score) done({ score, text: box.querySelector('textarea').value.trim() }); });
    });
    (t.polls ||= {})[id] = now(); save();
    if (got) { send(`polls/${id}/${store().uid}`, { ...got, at: now(), v: version, level: level() }); toast('Thank you, that really helps.'); }
  }

  // ---- the thank-you ----
  function award(quiet) {
    const p = me(); if (!p || p.founder) return;
    p.founder = now(); p.got = { ...(p.got || {}), ['pack-' + FOUNDER.pack]: now() }; save();
    send('founders/' + store().uid, true);
    if (!quiet) pop({ title: "You're a founder!", sub: `Thank you for testing. The ${FOUNDER.title} title and backpack are yours: see Customise.`, icon: '🏅', tap: () => openPage('look') });
  }

  // ---- play counts: one small record each, with no name on it ----
  function count() {
    const t = T(), p = me(); if (!t || S.settings.noCounts) return;
    const days = Object.keys(t.play || {}).sort(); if (!days.length) return;
    const rec = { first: days[0], last: days.at(-1), days: t.play, level: level(), step: step(p), v: version }, s = JSON.stringify(rec);
    if (s !== lastSent) { lastSent = s; send('tally/' + store().uid, rec); }
  }

  // Once we know who you are.
  function start() {
    if (!active()) return;
    if (!read(HI)) welcome();
    flush(); setInterval(flush, 60e3);
    store().testWatch('board/msgs', (v) => { board = Object.entries(v || {}).map(([id, m]) => ({ id, ...m })).filter((m) => m.text).sort((a, b) => b.at - a.at).slice(0, 10); heard = true; if (S.sheet?.kind === 'test') redraw(); });
    store().testWatch('board/links', (v) => { links = v || {}; if (S.sheet?.kind === 'test') redraw(); });
    store().testGet('founders/' + store().uid).then((v) => { was = !!v; }).catch(() => {}); // still theirs after starting over
    document.addEventListener('visibilitychange', () => { if (document.hidden) count(); });
  }
  // Every second, from the game's own clock.
  function tick(p, at) {
    if (!active()) return;
    const t = T(), day = localDay(at);
    if (!t.hi && read(HI)) t.hi = read(HI);
    if (t.v == null) t.v = p.created > at - 60e3 ? version : version - 1; // brand new players have no news to catch up on
    if (!document.hidden && at - lastMin >= 60e3) {
      if (lastMin) { mins++; (t.play ||= {})[day] = Math.min(1440, (t.play[day] || 0) + 1); } else (t.play ||= {})[day] ||= 0;
      const old = Object.keys(t.play).sort(); while (old.length > 60) delete t.play[old.shift()];
      lastMin = at; if (mins % 5 === 0) count();
      if (!p.founder && earnedFounder(t)) award();
    }
    if (was && !p.founder) award(true);
    if (busy) return;
    if (heard) {
      const newest = board[0]?.at || 0;
      if (t.board == null) t.board = newest || 1;
      else if (newest > t.board) { const m = board[0]; t.board = newest; save(); pop({ title: m.kind === 'known' ? "Known problem: we're on it" : 'A message from the game makers', sub: m.text.slice(0, 140), icon: m.kind === 'known' ? '🔨' : '📯', tap: () => openPage('test') }); return; }
    }
    if (!calm() || !read(HI)) return;
    const news = newsSince(t.v, version); if (t.v < version) { t.v = version; save(); }
    if (news.length) { whatsNew(news); return; }
    // The rest ask something of you, so they're spaced out, and not before you've played a few minutes.
    if (mins < 2 || at - asked < 5 * 60e3 || !stepsClear(p, at)) return;
    const ask = (t.ask ||= {}), once = (k, days, most) => { const [n, last] = ask[k] || [0, 0]; if (n >= most || at - last < days * DAY) return false; ask[k] = [n + 1, at]; save(); return true; };
    if (store().account?.()?.kind === 'guest' && level() >= 3 && once('safe', 2, 4)) return keepSafe();
    const due = pollDue(t, at); if (due) return poll(due);
    if (!t.mail && once('mail', 4, 2)) return join();
  }

  // ---- the Feedback page ----
  const ago = (at) => { const d = Math.floor((now() - at) / DAY); return d < 1 ? 'today' : d === 1 ? 'yesterday' : `${d} days ago`; };
  const row = (act, ic, name, say) => `<button class="def-link" data-act="test-${act}"><span class="ui-ic">${ic}</span><span><b>${name}</b><small>${say}</small></span><i>›</i></button>`;
  const safeUrl = (u) => (/^https:\/\/[^\s"'<>]+$/.test(u || '') ? u : '');
  function sheet() {
    const p = me(), t = T(), chat = safeUrl(links.chat), mail = okEmail(links.contact || '') ? links.contact : '', days = Object.keys(t.play || {}).length;
    return `<div class="head"><h2>Feedback</h2><p>You're testing an early version. Tell us anything!</p></div>
    <div class="fb-kinds">${Object.entries(KIND).map(([k, [ic, name]]) => `<button data-act="test-fb-${k}"><span>${ic}</span>${name}</button>`).join('')}</div>
    ${board.length ? `<h3>Messages from us</h3>${board.map((m) => `<div class="acct tst-msg"><b>${m.kind === 'known' ? '🔨 Known problem' : '📯 News'}</b><span>${esc(m.text)}</span><small>${ago(m.at)}</small></div>`).join('')}` : ''}
    ${chat ? `<a class="def-link" href="${esc(chat)}" target="_blank" rel="noopener noreferrer"><span class="ui-ic">💬</span><span><b>Join the testers' chat</b><small>Talk to us and the other testers</small></span><i>›</i></a>` : ''}
    ${row('new', '⭐', "What's new", 'The latest changes and fixes')}
    <h3>Your thank-you</h3><div class="acct"><b>🏅 ${p.founder ? `You're in the ${FOUNDER.title}` : FOUNDER.title}</b><small>${p.founder ? `The title and backpack are yours to keep. Put them on from your profile, under Customise.` : `Send feedback, or play on ${FOUNDER.days} days (${Math.min(days, FOUNDER.days)} so far), to earn a title and a backpack only testers can have.`}</small>${p.founder ? '<button class="ghost" data-act="test-look">Customise</button>' : ''}</div>
    <h3>Keep in touch</h3><div class="acct">${t.mail ? `<b>You're signed up</b><small>We'll email ${esc(t.mail)} about updates and future tests.</small><button class="ghost" data-act="test-leave">Stop the emails</button>` : `<b>Hear about updates and future tests</b><small>By email, only when there's something to say. Stop whenever you like.</small><button class="go" data-act="test-join">Sign up for emails</button>`}</div>
    ${t.sent?.length ? `<h3>What you've sent</h3><ul class="olist tst-sent">${t.sent.slice(0, 8).map((x) => `<li><span>${KIND[x.kind]?.[0] || '💬'}</span><span>${esc(x.text)}<small>${ago(x.at)}</small></span></li>`).join('')}</ul><p class="note">We'll message you in the game when we fix something you told us about.</p>` : ''}
    <h3>What we learn from you</h3><label class="toggle"><input type="checkbox" id="setCounts" ${S.settings.noCounts ? '' : 'checked'}><span><b>Share play counts</b><small>Which days you play, for how long, and how far you've got. Never where you are.</small></span></label>
    ${mail ? `<p class="note">You can also write to <a href="mailto:${esc(mail)}">${esc(mail)}</a>.</p>` : ''}
    <button class="ghost" data-act="privacy">Privacy</button>`;
  }
  function act(a) {
    if (a.startsWith('fb-')) return feedback(a.slice(3));
    return { new: () => whatsNew(), join, leave, look: () => openPage('look'), open: () => openPage('test') }[a]?.();
  }
  function setCounts(yes) { S.settings.noCounts = !yes; lastSent = ''; if (yes) count(); else send('tally/' + store().uid, null); }
  // Everything of yours the test holds, to be deleted with your account.
  const mine = (p) => { const u = store().uid; return [`testers/${u}`, `tally/${u}`, `founders/${u}`, ...POLL_DAYS.map((d) => `polls/d${d}/${u}`), ...(p?.test?.sent || []).map((x) => `feedback/${x.id}`)]; };
  return { start, tick, sheet, act, saw, oops, setCounts, mine, active };
}
