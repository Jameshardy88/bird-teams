// The page where whoever runs the game reads what testers send (inbox.html). Only the accounts in config.js (ADMIN_IDS) can
// see anything here: the server's rules check, not just this page. Everything shown was typed by players, so it all goes through esc.
import { FIREBASE_CONFIG, ADMIN_IDS } from '../config.js?v=327';

const $ = (s) => document.querySelector(s), esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const EMU = /^(localhost|127\.0\.0\.1)$/.test(location.hostname) && new URLSearchParams(location.search).has('emu'); // the practice server
const KIND = { bug: '🐞 Bug', idea: '💡 Idea', confusing: '🤔 Confusing' }, DAY = 864e5;
const STEP = ['take an outpost', 'upgrade the nest', 'raise 2 birds', 'take a second outpost', 'send extra birds'];
let db, auth, D = {}, tab = 'feedback', all = false;
const when = (at) => (at ? new Date(at).toLocaleString([], { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '');
let sayT; const say = (t) => { const el = $('#say'); el.textContent = t; el.hidden = false; clearTimeout(sayT); sayT = setTimeout(() => { el.hidden = true; }, 4000); };
const rows = (o) => Object.entries(o || {}).map(([id, x]) => ({ id, ...x })).sort((a, b) => (b.at || 0) - (a.at || 0));
const none = (t) => `<p class="say">${t}</p>`;

function script(src) { return new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = no; document.head.appendChild(s); }); }
async function open() {
  for (const f of ['app', 'auth', 'database']) await script(`vendor/firebase/firebase-${f}-compat.js?v=327`);
  const app = window.firebase.initializeApp(EMU ? { apiKey: 'demo-key', authDomain: 'demo-bird.firebaseapp.com', projectId: 'demo-bird', databaseURL: 'http://127.0.0.1:9000?ns=demo-bird-default-rtdb', appId: 'demo' } : FIREBASE_CONFIG);
  auth = app.auth(); db = app.database();
  if (EMU) { auth.useEmulator('http://127.0.0.1:9099', { disableWarnings: true }); db.useEmulator('127.0.0.1', 9000); window.btAuth = auth; }
  if (auth.isSignInWithEmailLink(location.href)) await emailBack().catch((e) => say('That link did not work: ' + e.message));
  auth.onAuthStateChanged((u) => (!u ? signIn() : ADMIN_IDS.includes(u.uid) ? load() : refused(u)));
}
async function emailBack() {
  const email = localStorage.getItem('bt-email') || prompt('Type the email address you asked for the link with.'); if (!email) return;
  await auth.signInWithEmailLink(email, location.href); localStorage.removeItem('bt-email'); history.replaceState(null, '', location.pathname);
}
function signIn() {
  $('#again').hidden = true;
  $('#main').innerHTML = `<div class="box"><h2>Sign in</h2><p>Use the same account you play Bird Teams with.</p><button class="go" id="g">Sign in with Google</button><label for="em">Or get a link by email</label><input id="em" type="email" autocomplete="email" placeholder="you@example.com"><div class="acts"><button id="el">Send the link</button></div></div>`;
  $('#g').onclick = () => auth.signInWithPopup(new window.firebase.auth.GoogleAuthProvider()).catch((e) => say('Could not sign in: ' + e.message));
  $('#el').onclick = async () => { const email = $('#em').value.trim(); if (!email) return; try { await auth.sendSignInLinkToEmail(email, { url: location.origin + location.pathname, handleCodeInApp: true }); localStorage.setItem('bt-email', email); say('Check your email and tap the link.'); } catch (e) { say('Could not send it: ' + e.message); } };
}
function refused(u) {
  $('#main').innerHTML = `<div class="box"><h2>This account can't see the inbox</h2><p>Only the accounts that run the game can. This one's player ID is:</p><p><code>${esc(u.uid)}</code></p><button id="out">Use another account</button></div>`;
  $('#out').onclick = async () => { if (!u.isAnonymous || confirm('This phone is playing as a guest. Signing out here loses that game for good. Carry on?')) auth.signOut(); };
}
async function load() {
  $('#again').hidden = false;
  try {
    const get = async (p, q = (r) => r) => (await q(db.ref(p)).get()).val();
    const [feedback, errors, testers, tally, polls, reports, msgs, links] = await Promise.all([get('feedback', (r) => r.limitToLast(500)), get('errors', (r) => r.limitToLast(300)), get('testers'), get('tally'), get('polls'), get('reports', (r) => r.limitToLast(300)), get('board/msgs'), get('board/links')]);
    D = { feedback: rows(feedback), testers: rows(testers), tally: rows(tally), polls: Object.entries(polls || {}).flatMap(([d, o]) => rows(o).map((x) => ({ ...x, d: +d.slice(1) }))).sort((a, b) => b.at - a.at), reports: rows(reports), msgs: rows(msgs), links: links || {},
      errors: Object.entries(errors || {}).map(([id, o]) => { const l = rows(o); return { id, ...l[0], l }; }).sort((a, b) => b.l.length - a.l.length || b.at - a.at) };
    draw();
  } catch (e) {
    $('#main').innerHTML = /permission/i.test(e.message) ? '<div class="box"><h2>The database rules need updating</h2><p>Copy the whole of database.rules.json into the Rules tab of the database in Firebase, and press Publish. Then come back and refresh.</p></div>' : `<div class="box"><h2>Could not load the inbox</h2><p>${esc(e.message)}</p></div>`;
  }
}

const TABS = {
  feedback: ['Feedback', () => D.feedback.filter((x) => !x.done).length], errors: ['Problems', () => D.errors.length], players: ['Players', () => D.tally.length], polls: ['Answers', () => D.polls.length],
  emails: ['Emails', () => D.testers.length], board: ['Messages', () => D.msgs.length], reports: ['Player reports', () => D.reports.length],
};
const VIEW = {
  feedback() {
    const list = D.feedback.filter((x) => all || !x.done);
    return `<h2>Feedback</h2><p class="say">What testers typed. Replies pop up in their game. <button id="all">${all ? 'Hide finished' : 'Show finished too'}</button></p>${list.map((x) => `<div class="box${x.done ? ' done' : ''}"><b>${KIND[x.kind] || 'Other'}</b> <small>from ${esc(x.by)}, level ${esc(x.level)}, ${when(x.at)}</small><p>${esc(x.text)}</p>
      <small>Version ${esc(x.v)}. ${esc(x.phone)}. Pages: ${esc(x.page)}.${Number.isFinite(x.lat) && Number.isFinite(x.lng) ? ` <a target="_blank" rel="noopener" href="https://www.openstreetmap.org/?mlat=${x.lat}&mlon=${x.lng}#map=17/${x.lat}/${x.lng}">See where they were</a>` : ''}</small>
      <div class="acts">${x.done ? `<button data-do="undone" data-id="${esc(x.id)}">Not finished</button>` : `<button class="go" data-do="fixed" data-id="${esc(x.id)}">Fixed: tell them</button>`}<button data-do="reply" data-id="${esc(x.id)}">Reply</button>${x.done ? '' : `<button data-do="done" data-id="${esc(x.id)}">Finished, say nothing</button>`}<button class="bad" data-do="fdel" data-id="${esc(x.id)}">Delete</button></div></div>`).join('') || none('Nothing waiting.')}`;
  },
  errors: () => `<h2>Problems</h2><p class="say">Things that broke on testers' phones, sent by the game itself. The most common come first.</p>${D.errors.map((x) => `<div class="box"><b>${esc(x.msg)}</b><br><small>${x.l.length} phone${x.l.length === 1 ? '' : 's'}, version ${esc(x.v)}, last ${when(x.at)}</small>
      <details><summary>Details</summary><pre>${esc(x.stack)}\n\nPages: ${esc(x.page)}\n${x.l.slice(0, 10).map((y) => esc(y.phone)).join('\n')}</pre></details><div class="acts"><button data-do="copy" data-id="${esc(x.id)}">Copy for Claude</button><button class="bad" data-do="edel" data-id="${esc(x.id)}">Clear</button></div></div>`).join('') || none('Nothing has broken.')}`,
  players() {
    const T = D.tally, now = Date.now(), at = (d) => Date.parse(d + 'T12:00:00'), n = (x, k) => Object.keys(x.days || {}).some((d) => k(Math.round((at(d) - at(x.first)) / DAY)));
    const old = (k) => T.filter((x) => now - at(x.first) >= (k + 0.5) * DAY), back = old(1), week = old(7), pct = (a, b) => (b ? `${Math.round((a / b) * 100)}%` : 'Too soon');
    const mins = T.flatMap((x) => Object.values(x.days || {})).filter((m) => m > 0), gone = T.filter((x) => now - at(x.last) > 3.5 * DAY);
    const bars = (list) => { const top = Math.max(1, ...list.map((x) => x[1])); return `<div class="box bars">${list.map(([k, v]) => `<span>${k}</span><i style="width:${(v / top) * 100}%"></i><b>${v}</b>`).join('')}</div>`; };
    const lv = {}; for (const x of gone) lv[x.level] = (lv[x.level] || 0) + 1;
    return `<h2>Players</h2><p class="say">Counts from everyone who shares them. No names are kept with these.</p><div class="tiles">
      <div class="box"><b>${T.length}</b>players counted</div><div class="box"><b>${T.filter((x) => now - at(x.last) < 1.5 * DAY).length}</b>played since yesterday</div>
      <div class="box"><b>${pct(back.filter((x) => n(x, (d) => d === 1)).length, back.length)}</b>came back the next day<br><small>of ${back.length}</small></div><div class="box"><b>${pct(week.filter((x) => n(x, (d) => d >= 7)).length, week.length)}</b>still playing after a week<br><small>of ${week.length}</small></div>
      <div class="box"><b>${mins.length ? Math.round(mins.reduce((a, b) => a + b, 0) / mins.length) : 0}</b>minutes on a typical day</div></div>
      <h3>First steps</h3>${T.length ? bars([['Finished', T.filter((x) => x.step === 9).length], ['Skipped', T.filter((x) => x.step === 8).length], ...STEP.map((s, i) => [`On: ${s}`, T.filter((x) => x.step === i).length])]) : none('Nobody yet.')}
      <h3>Where people stopped</h3><p class="say">The level reached by anyone who hasn't played for 3 days.</p>${gone.length ? bars(Object.entries(lv).sort((a, b) => a[0] - b[0]).map(([k, v]) => ['Level ' + esc(k), v])) : none('Nobody has stopped.')}`;
  },
  polls() {
    return `<h2>Answers</h2><p class="say">Asked after 1, 3 and 7 days: how fun is it out of 5, and what nearly made you stop?</p><div class="tiles">${[1, 3, 7].map((d) => { const l = D.polls.filter((x) => x.d === d); return `<div class="box"><b>${l.length ? (l.reduce((a, x) => a + x.score, 0) / l.length).toFixed(1) : 'None'}</b>${l.length ? 'out of 5 ' : 'yet '}after ${d} day${d > 1 ? 's' : ''}<br><small>${l.length} answer${l.length === 1 ? '' : 's'}</small></div>`; }).join('')}</div>
      <h3>What nearly made them stop</h3>${D.polls.filter((x) => x.text).map((x) => `<div class="box"><p>${esc(x.text)}</p><small>Gave it ${esc(x.score)} out of 5, after ${esc(x.d)} days, at level ${esc(x.level)}</small></div>`).join('') || none('Nothing yet.')}`;
  },
  emails: () => `<h2>Emails</h2><p class="say">Everyone here ticked the box to get updates. Put the addresses in <b>Bcc</b>, so nobody sees anyone else's, and end every email with "Reply STOP to stop these emails". If someone replies STOP, remove them here.</p>
      ${D.testers.length ? '<button class="go" data-do="mails">Copy all the addresses</button><br><br>' : ''}${D.testers.map((x) => `<div class="box"><b>${esc(x.email)}</b><br><small>${esc(x.by)}, signed up ${when(x.at)}</small><div class="acts"><button class="bad" data-do="tdel" data-id="${esc(x.id)}">Remove</button></div></div>`).join('') || none('Nobody has signed up yet.')}`,
  board: () => `<h2>Messages</h2><p class="say">These pop up for everyone playing, and stay on their Feedback page until you delete them.</p><div class="box"><label for="mk">What sort?</label><select id="mk"><option value="known">Known problem: we're on it</option><option value="news">News</option></select><label for="mt">Message</label><textarea id="mt" rows="3" maxlength="500"></textarea><div class="acts"><button class="go" data-do="post">Send to everyone</button></div></div>
      ${D.msgs.map((x) => `<div class="box"><b>${x.kind === 'known' ? 'Known problem' : 'News'}</b> <small>${when(x.at)}</small><p>${esc(x.text)}</p><div class="acts"><button class="bad" data-do="mdel" data-id="${esc(x.id)}">Delete</button></div></div>`).join('')}
      <h2>Links</h2><p class="say">Leave one empty to hide it.</p><div class="box"><label for="lc">Testers' chat (a Discord or WhatsApp invite link)</label><input id="lc" type="url" placeholder="https://" value="${esc(D.links.chat)}"><label for="le">Email address to contact you. Anyone can see this, so don't use a private one.</label><input id="le" type="email" value="${esc(D.links.contact)}"><div class="acts"><button class="go" data-do="links">Save</button></div></div>`,
  reports: () => `<h2>Player reports</h2><p class="say">Players reported by other players.</p>${D.reports.map((x) => `<div class="box"><b>${esc(x.who)}</b><p>${esc(x.why)}</p><small>Reported by ${esc(x.by)}, ${when(x.at)}</small><div class="acts"><button class="bad" data-do="rdel" data-id="${esc(x.id)}">Delete</button></div></div>`).join('') || none('No reports.')}`,
};
function draw() {
  $('#main').innerHTML = `<nav>${Object.entries(TABS).map(([k, [name, n]]) => `<button data-tab="${k}" class="${k === tab ? 'on' : ''}" ${k === tab ? 'aria-current="page"' : ''}>${name} (${n()})</button>`).join('')}</nav>${VIEW[tab]()}`;
}
const tell = (x, title, text) => db.ref('inbox/' + x.from).push({ at: Date.now(), from: auth.currentUser.uid, pop: 'good', icon: '💬', title, text });
const copy = async (t, ok) => { try { await navigator.clipboard.writeText(t); say(ok); } catch { prompt('Copy this:', t); } };
const quote = (x) => `"${x.text.slice(0, 60)}${x.text.length > 60 ? '…' : ''}"`;
const DO = {
  fixed: async (x) => { await tell(x, 'You reported it, we fixed it!', `You told us: ${quote(x)}. Thank you, that's sorted now.`); await db.ref(`feedback/${x.id}/done`).set(true); say('They will be told.'); },
  reply: async (x) => { const t = prompt(`Reply to ${x.by}`); if (!t?.trim()) return false; await tell(x, 'A reply from the game makers', `${t.trim().slice(0, 500)} (You said: ${quote(x)})`); say('Reply sent.'); },
  done: (x) => db.ref(`feedback/${x.id}/done`).set(true), undone: (x) => db.ref(`feedback/${x.id}/done`).remove(),
  fdel: (x) => confirm('Delete this feedback for good?') && db.ref('feedback/' + x.id).remove(),
  edel: (x) => db.ref('errors/' + x.id).remove(), tdel: (x) => confirm(`Remove ${x.email}?`) && db.ref('testers/' + x.id).remove(),
  mdel: (x) => db.ref('board/msgs/' + x.id).remove(), rdel: (x) => confirm('Delete this report?') && db.ref('reports/' + x.id).remove(),
  copy: (x) => copy(`Bird Teams error, version ${x.v}, ${x.l.length} phone(s)\n${x.msg}\n${x.stack}\nPages: ${x.page}\nPhone: ${x.phone}`, 'Copied. Paste it to Claude.').then(() => false),
  mails: () => copy([...new Set(D.testers.map((x) => x.email))].join(', '), 'Copied. Paste them into Bcc.').then(() => false),
  post: async () => { const text = $('#mt').value.trim(); if (!text) { say('Type a message first.'); return false; } await db.ref('board/msgs').push({ text, kind: $('#mk').value, at: Date.now() }); say('Sent to everyone.'); },
  links: async () => { const chat = $('#lc').value.trim(), contact = $('#le').value.trim(); if (chat && !chat.startsWith('https://')) { say('The chat link needs to start with https://'); return false; } await db.ref('board/links').set({ chat: chat || null, contact: contact || null }); say('Saved.'); },
};
const LIST = { edel: 'errors', copy: 'errors', tdel: 'testers', mdel: 'msgs', rdel: 'reports' };
$('#main').addEventListener('click', async (e) => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.tab) { tab = b.dataset.tab; return draw(); }
  if (b.id === 'all') { all = !all; return draw(); }
  const k = b.dataset.do; if (!k) return;
  b.disabled = true;
  try { const r = await DO[k](D[LIST[k] || 'feedback'].find((x) => x.id === b.dataset.id)); if (r !== false) await load(); } catch (err) { say('That did not work: ' + err.message); }
  b.disabled = false;
});
$('#again').onclick = load;
open().catch((e) => { $('#main').innerHTML = `<div class="box"><p>Could not open the inbox: ${esc(e.message)}</p></div>`; });
