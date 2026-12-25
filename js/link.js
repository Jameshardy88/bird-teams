// Linking a phone and a tablet: a tablet without GPS (a Kindle Fire on a phone's hotspot, say) walks wherever the phone does.
//
// The tablet shows a code, the phone types it in, and from then on the phone sends where it is.
// - The code sits at cells/link-CODE for as long as the tablet is showing it. It only says which player to write to.
// - Everything after that, positions included, goes through the private inboxes, so nobody else can see it.
//   The database rules make sure a note's "from" is really who sent it.
// - Only the newest position waits in the tablet's inbox: the phone can't leave another until the tablet has taken it.
const KEY = 'bt-link';
const LETTERS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; // none that look alike
const SEND_GAP = 2000, HEARTBEAT = 8000, STALE = 30e3, QUIET = 25e3;

export function makeLink({ S, $, esc, toast, setPos, restartGps, myName, testWalk }) {
  let link = null;    // { role: 'tablet' | 'phone', peer, name, uid }
  let pairing = null; // the tablet: { code, off }
  let asking = null;  // the phone: { code, peer, timer }
  let view = null;    // which page of the box is open: 'pick', 'code', 'type' or 'on'
  let lastSent = 0, sending = false, lastHeard = Date.now(), lock = null;
  let early = [];     // notes that arrive before we've looked up who we're linked to
  const store = () => S.store;
  const save = () => { try { if (link) localStorage.setItem(KEY, JSON.stringify(link)); else localStorage.removeItem(KEY); } catch { /* */ } };
  const role = () => link?.role || null;
  const quiet = () => !!link && Date.now() - lastHeard > QUIET; // nothing from the other device lately
  const peerName = () => (link?.name ? `${link.name}'s` : 'the');

  // ---------- starting and stopping ----------
  function start() {
    try { link = JSON.parse(localStorage.getItem(KEY)); } catch { link = null; }
    if (link && (link.uid !== store().uid || !link.peer)) link = null; // someone else is signed in now
    lastHeard = Date.now();
    const wait = early; early = null; wait.forEach(read);
    setInterval(() => { send(); draw(); }, 1000);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) keepAwake(); });
    keepAwake(); draw();
  }
  function join(r, peer, name) {
    link = { role: r, peer, name: String(name || '').slice(0, 20), uid: store().uid };
    lastHeard = Date.now(); lastSent = 0; save(); stopPairing(); view = null;
    if (r === 'tablet') restartGps();
    keepAwake(); send(); draw();
  }
  function drop(tell) {
    const was = link; if (!was) return;
    if (tell) store().mail(was.peer, { link: 'bye' });
    link = null; save(); view = null;
    if (was.role === 'tablet') restartGps();
    keepAwake(); draw();
  }
  function stopPairing() { pairing?.off(); pairing = null; }
  // A phone that goes to sleep stops finding itself, so keep its screen on while sharing (where the browser can).
  async function keepAwake() {
    if (role() !== 'phone') { lock?.release().catch(() => {}); lock = null; return; }
    if (document.hidden || (lock && !lock.released)) return;
    try { lock = await navigator.wakeLock.request('screen'); } catch { lock = null; }
  }

  // ---------- the phone's side ----------
  async function askTablet(typed) {
    const code = typed.toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (code.length !== 6) return toast('The code has 6 letters and numbers. It shows on the tablet.');
    if (asking) return;
    asking = { code }; draw();
    const fail = (text) => { clearTimeout(asking?.timer); asking = null; draw(); toast(text); };
    let peer;
    try { peer = await store().findLinkCode(code); } catch { return fail('Could not check the code. Is the phone online?'); }
    if (!peer) return fail('That code was not found. Check it matches the one on the tablet now.');
    if (peer === store().uid) return fail('Both devices are signed in as the same player. Sign out on this phone, then choose "Just play (guest)" or another account.');
    asking.peer = peer;
    asking.timer = setTimeout(() => fail('The tablet did not answer. Keep the code showing on it and try again.'), 12e3);
    store().mail(peer, { link: 'hello', code, name: myName() });
  }
  // Send where we are: as we move, and every few seconds standing still, so the tablet knows we're still here.
  function send() {
    if (role() !== 'phone' || sending || document.hidden || !S.pos) return;
    const t = Date.now(), moved = S.pos !== send.last;
    if (t - lastSent < (quiet() || !moved ? HEARTBEAT : SEND_GAP)) return;
    lastSent = t; send.last = S.pos; sending = true;
    const { lat, lng, acc } = S.pos;
    // Refused while the last one is still waiting, which means the tablet isn't listening.
    store().sendLinkPos(link.peer, { lat, lng, acc: acc || 0 }).then(() => { lastHeard = Date.now(); }, () => {}).finally(() => { sending = false; draw(); });
  }

  // ---------- notes from the other device ----------
  function read(m) {
    if (early) { early.push(m); return; }
    if (m.link === 'hello') {
      if (!pairing || m.code !== pairing.code) return;
      store().mail(m.from, { link: 'ok', name: myName() });
      join('tablet', m.from, m.name);
      toast('Linked! Your player now follows the phone.');
    } else if (m.link === 'ok') {
      if (!asking || m.from !== asking.peer) return;
      clearTimeout(asking.timer); asking = null;
      join('phone', m.from, m.name);
      toast('Linked! Keep Bird Teams open on this phone, with the screen on.');
    } else if (m.link === 'bye') {
      if (m.from !== link?.peer) return;
      const r = link.role; drop(false);
      toast(r === 'tablet' ? 'The phone has stopped sharing its location.' : 'The tablet has stopped using your location.');
    } else if (m.link === 'pos') {
      if (role() !== 'tablet' || m.from !== link.peer) { store().mail(m.from, { link: 'bye' }); return; }
      if (!Number.isFinite(m.lat) || !Number.isFinite(m.lng) || Math.abs(m.lat) > 90 || Math.abs(m.lng) > 180) return;
      if (store().serverNow() - m.at > STALE) return; // left over from last time
      lastHeard = Date.now();
      if (!testWalk()) setPos({ lat: m.lat, lng: m.lng, acc: Number(m.acc) || 0 });
      draw();
    }
  }

  // ---------- what you see ----------
  function draw() {
    const chip = $('#linkChip');
    const text = role() === 'phone' ? (quiet() ? "Tablet isn't answering" : 'Sharing location')
      : role() === 'tablet' && (quiet() || !S.pos) ? `Waiting for ${peerName()} phone…` : '';
    chip.hidden = !text; chip.classList.toggle('fine', role() === 'phone' && !quiet()); if (chip.textContent !== text) chip.textContent = text;
    if (role() === 'tablet' && !S.pos) $('#gps').hidden = true;
    const box = $('#linkBox'); box.hidden = !view; if (!view) { box._html = null; box.firstElementChild.innerHTML = ''; return; }
    if (view === 'on' && !link) { view = null; return draw(); }
    const html = page(); if (box._html === html) return; // don't wipe a half-typed code
    box._html = html; box.firstElementChild.innerHTML = html;
  }
  function page() {
    const close = '<button type="button" class="ghost" data-link="close">Close</button>';
    if (view === 'pick') return `<h2>Link a phone and a tablet</h2>
      <p>For tablets with no GPS. The tablet's player walks wherever the phone goes, so keep them together.</p>
      <button type="button" class="go" data-link="code">This is the tablet</button>
      <button type="button" class="go" data-link="type">This is the phone</button>${close}`;
    if (view === 'code') return `<h2>On the phone</h2>
      <ol><li>Open Bird Teams. It needs to be a different player from this one. "Just play (guest)" is fine.</li><li>Tap <b>Link a phone and a tablet</b>. It's on the first screen, or in Settings.</li><li>Tap <b>This is the phone</b> and type this code:</li></ol>
      <output class="link-code">${pairing ? esc(pairing.code) : '……'}</output>
      <p class="small">Keep this showing until the phone says it's linked.</p>${close}`;
    if (view === 'type') return `<h2>Type the tablet's code</h2>
      <p>On the tablet, tap <b>Link a phone and a tablet</b>, then <b>This is the tablet</b>.</p>
      <label for="linkCode">Code</label>
      <input id="linkCode" maxlength="8" autocomplete="off" autocapitalize="characters" spellcheck="false">
      <p class="small">This shares your location with that tablet's player, and nobody else, until you stop. Only link with someone you're out with.</p>
      <button type="button" class="go" data-link="ask" ${asking ? 'disabled' : ''}>${asking ? 'Linking…' : 'Share my location'}</button>${close}`;
    const who = link.name ? ` (${esc(link.name)})` : '';
    return role() === 'phone'
      ? `<h2>Sharing your location</h2><p>${quiet() ? `The tablet${who} isn't answering. Check it's online with Bird Teams open.` : `The tablet${who} is following this phone.`}</p>
        <p>Keep Bird Teams open here with the screen on. If the phone locks or you switch apps, the tablet stops moving.</p>
        <button type="button" class="ghost danger" data-link="stop">Stop sharing</button>${close}`
      : `<h2>Using a phone's location</h2><p>${quiet() ? `Nothing from the phone${who} lately. Check Bird Teams is open on it, with the screen on.` : `Your player is following the phone${who}.`}</p>
        <button type="button" class="ghost danger" data-link="stop">Stop using the phone</button>${close}`;
  }
  function open() { if (!store().uid) return; view = link ? 'on' : 'pick'; draw(); }
  document.addEventListener('click', (e) => {
    const act = e.target.closest('[data-link]')?.dataset.link; if (!act) return;
    if (act === 'open') open();
    if (act === 'close') { stopPairing(); view = null; draw(); }
    if (act === 'stop') drop(true);
    if (act === 'type') { view = 'type'; draw(); $('#linkCode').focus(); }
    if (act === 'ask') askTablet($('#linkCode').value);
    if (act === 'code') {
      const code = Array.from(crypto.getRandomValues(new Uint32Array(6)), (n) => LETTERS[n % LETTERS.length]).join('');
      stopPairing();
      pairing = { code, off: store().showLinkCode(code, () => { stopPairing(); view = null; draw(); toast('Could not make a code. Try again in a moment.'); }) };
      view = 'code'; draw();
    }
  });
  // For the Settings page.
  const box = () => `<div class="acct"><b>${link ? (role() === 'phone' ? "Sharing this phone's location" : "Using a phone's location") : 'No GPS on your tablet?'}</b>
    <small>${link ? 'See how it is going, or stop.' : "Link a phone, and the tablet's player walks wherever the phone goes."}</small>
    <button class="ghost" data-link="open">${link ? 'Phone and tablet link' : 'Link a phone and a tablet'}</button></div>`;
  return { start, read, box, role };
}
