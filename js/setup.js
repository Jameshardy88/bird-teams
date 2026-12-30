// Getting someone going who has just opened a link to the game: out of another app's cut-down browser, on to their home screen,
// why we ask for their location, what to do if it's blocked, and what to know before they walk. Each card shows itself once.
import { askCard } from './ask.js?v=318';

const LOC = 'bt-loc', INST = 'bt-inst', OUT = 'bt-walk';
const had = (k) => { try { return !!localStorage.getItem(k); } catch { return false; } }, mark = (k) => { try { localStorage.setItem(k, '1'); } catch { /* */ } };
// Links tapped inside these open in the app's own browser, where signing in with Google and installing often don't work.
export function insideApp(ua, standalone) {
  if (standalone) return '';
  const known = [[/FBAN|FBAV|FB_IAB/, 'Facebook'], [/Instagram/, 'Instagram'], [/musical_ly|BytedanceWebview|TikTok/i, 'TikTok'], [/Snapchat/, 'Snapchat'], [/LinkedInApp/, 'LinkedIn'], [/Twitter/, 'X'], [/Pinterest/, 'Pinterest'], [/\bLine\//, 'LINE']].find(([re]) => re.test(ua));
  return known ? known[1] : /Android.*; wv\)/.test(ua) || (/iPhone|iPad/.test(ua) && !/Safari\//.test(ua)) ? 'another app' : '';
}
export const browserOf = (ua) => (/SamsungBrowser/.test(ua) ? 'Samsung Internet' : /CriOS|Chrome\//.test(ua) && !/Edg|OPR/.test(ua) ? 'Chrome' : /FxiOS|Firefox/.test(ua) ? 'Firefox' : /EdgiOS|Edg/.test(ua) ? 'Edge' : /Version\/.*Safari/.test(ua) ? 'Safari' : 'your browser');

const pic = (d, box = 24) => `<svg width="30" height="30" viewBox="0 0 ${box} ${box}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const PIC = {
  share: pic('<path d="M8 9H6a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V10a1 1 0 0 0-1-1h-2M12 15V3M8.500 6L12 2.500 15.500 6"/>'), add: pic('<rect x="3.500" y="3.500" width="17" height="17" rx="4"/><path d="M12 8v8M8 12h8"/>'),
  dots: pic('<g fill="currentColor"><circle cx="12" cy="5" r="1.200"/><circle cx="12" cy="12" r="1.200"/><circle cx="12" cy="19" r="1.200"/></g>'), lines: pic('<path d="M4 6h16M4 12h16M4 18h16"/>'),
  cog: pic('<circle cx="12" cy="12" r="3.200"/><path d="M12 2.500v3M12 18.500v3M2.500 12h3M18.500 12h3M5.300 5.300l2.100 2.100M16.600 16.600l2.100 2.100M5.300 18.700l2.100-2.100M16.600 7.400l2.100-2.100"/>'),
  pin: pic('<path d="M12 21.500C7 15.500 5 12.500 5 9.500a7 7 0 0 1 14 0c0 3-2 6-7 12Z"/><circle cx="12" cy="9.500" r="2.500"/>'), page: pic('<rect x="3" y="8" width="18" height="8" rx="4"/><path d="M6.500 12h.01M10 12h7"/>'), copy: pic('<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>'),
  open: '<img src="icons/icon-192.png" alt="" width="34" height="34">',
};
const steps = (list) => `<ol class="how">${list.map(([p, t]) => `<li><span class="how-p">${PIC[p]}</span><span>${t}</span></li>`).join('')}</ol>`;
const btns = (...list) => `<div class="ask-btns">${list.map(([label, act, cls = 'ghost'], i) => `<button type="button" class="${cls}" ${act ? `data-do="${act}"` : 'data-no'} ${i ? '' : 'data-first'}>${label}</button>`).join('')}</div>`;

export function makeSetup({ S, $, esc, toast, isIOS, installed, prompter, invite, signIn, now, found }) {
  const ua = navigator.userAgent, android = /Android/.test(ua), phone = () => isIOS() || android, br = browserOf(ua);
  if (installed()) mark(INST);
  // A card whose buttons each do something. acts: { name: fn }, run straight from the tap, as phones insist for some of these. A fn that gives back false leaves the card up.
  const card = (cls, title, html, acts = {}) => askCard('set ' + cls, title, html, (box, done) => box.addEventListener('click', (e) => { const k = e.target.closest('[data-do]')?.dataset.do; if (k && acts[k]?.() !== false) done(k); }));

  // ---- opened inside another app ----
  const link = () => `${location.origin}${location.pathname}${invite() ? '?i=' + encodeURIComponent(invite()) : ''}`;
  async function copy() { try { await navigator.clipboard.writeText(link()); toast('Link copied.'); } catch { prompt('Press and hold to copy this link:', link()); } }
  function leaveApp(app) {
    const where = isIOS() ? 'Safari' : 'Chrome', opener = android ? [['Open in Chrome', 'chrome', 'go'], ['Copy the link', 'copy']] : [['Copy the link', 'copy', 'go']];
    return card('set-app', `Open this in ${where}`, `<p>You're looking at Bird Teams inside ${app === 'another app' ? 'another app' : esc(app)}. Signing in and finding you may not work properly here.</p>
      ${isIOS() ? steps([['copy', 'Tap <b>Copy the link</b> below.'], ['page', 'Open <b>Safari</b>, tap the address box and choose <b>Paste and Go</b>.']]) : `<p class="tst-small">If the button does nothing, copy the link, open Chrome and paste it in the address box.</p>`}${btns(...opener, ['Carry on here anyway'])}`, {
      copy: () => { copy(); return false; },
      chrome: () => { location.href = `intent://${link().replace(/^https?:\/\//, '')}#Intent;scheme=https;package=com.android.chrome;end`; return false; },
    });
  }

  // ---- on to the home screen ----
  function installSteps() {
    if (isIOS()) return steps([['share', `Tap <b>Share</b>${br === 'Safari' ? '. If you can\'t see it, tap the <b>three dots</b> first' : ', by the address box'}.`], ['add', 'Scroll down and tap <b>Add to Home Screen</b>, then <b>Add</b>.'], ['open', 'Open Bird Teams from its <b>new icon</b>.']]);
    if (br === 'Samsung Internet') return steps([['lines', 'Tap the <b>three lines</b> at the bottom.'], ['add', 'Tap <b>Add page to</b> (or <b>Add to</b>), then <b>Home screen</b>.'], ['open', 'Open Bird Teams from its <b>new icon</b>.']]);
    return steps([['dots', `Tap the <b>three dots</b> in the corner of ${esc(br)}.`], ['add', 'Tap <b>Add to Home screen</b> or <b>Install</b>.'], ['open', 'Open Bird Teams from its <b>new icon</b>.']]);
  }
  // On an iPhone the home screen app shares nothing with the browser, so it opens as if you'd never played.
  function install() {
    if (installed()) return null;
    const pr = prompter.get(), kind = S.store.shared && S.store.uid ? S.store.account?.()?.kind : '', guest = isIOS() && kind === 'guest', code = isIOS() && !kind ? invite() : '';
    const why = '<p>It gets its own icon, fills the whole screen and is easier to find again. It\'s free, and takes almost no space.</p>';
    if (pr) return card('set-inst', 'Add Bird Teams to your phone', `${why}${btns(['Add it now', 'go', 'go'], ['Not now'])}`, { go: () => { prompter.used(); pr.prompt(); } });
    if (guest) return card('set-inst', 'Sign in before you add it', `<p>On an iPhone, the app on your home screen starts out empty. You're playing as a guest, so <b>your birds wouldn't be in it</b>.</p><p>Sign in first. Then add the app, and sign in the same way when it opens.</p>${btns(['Sign in with Google', 'google', 'go'], ['Sign in with email', 'email'], ['Not now'])}`, { google: () => { signIn.google().then(() => { if (S.store.account?.()?.kind !== 'guest') install(); }); }, email: () => { signIn.email(); } });
    return card('set-inst', 'Add Bird Teams to your phone', `${why}${installSteps()}${isIOS() && kind ? '<p class="tst-small">When it opens, sign in the same way as you did here, and your birds will be there.</p>' : ''}${code ? `<p class="set-code">Your friend's code is <b>${esc(code)}</b>. Type it in when you join from the new icon, to get your gift.</p>` : ''}${btns([isIOS() && !kind ? 'Not now, play here' : 'OK'])}`);
  }

  // ---- finding you ----
  let asking = null;
  // Say why before the phone asks, the first time. Resolves when it's fine to ask.
  function before() {
    if (had(LOC) || found()) return null; // found before: it's been allowed already
    return (asking ||= (async () => {
      let state = ''; try { state = (await navigator.permissions.query({ name: 'geolocation' })).state; } catch { /* not every phone can say */ }
      if (state !== 'granted' && state !== 'denied') await card('set-loc', 'Find places near you', `<p>Bird Teams is played on a map of where you really are, so your phone will ask to share your location.</p>
        <ul class="tst-list"><li><span>📍</span><span>It's used while the game is open, to show places near you.</span></li><li><span>🛡️</span><span>Other players never see where you are, or where your nests are. They do see outposts you take.</span></li><li><span>✅</span><span>Tap <b>Allow</b>. If it offers <b>Precise</b>, leave that on.</span></li></ul>${btns(['Carry on', 'ok', 'go'])}`, { ok: () => {} });
      mark(LOC); asking = null;
    })());
  }
  let helping = false;
  async function blocked() {
    if (helping) return; helping = true;
    const app = installed(), who = app ? 'Bird Teams' : br;
    const list = isIOS()
      ? [['cog', 'Open your iPhone\'s <b>Settings</b>, then <b>Privacy & Security</b>, then <b>Location Services</b>. Make sure it\'s on.'], ['pin', `Lower down, tap <b>${app || br === 'Safari' ? 'Safari Websites' : esc(br)}</b>. Choose <b>While Using the App</b> and turn on <b>Precise Location</b>.`], ['open', 'Come back here, tap <b>Try again</b> and choose <b>Allow</b>.'], ...(app || br !== 'Safari' ? [] : [['page', 'Still stuck? Tap the button beside Safari\'s address box, find <b>Website Settings</b>, and set Location to <b>Allow</b>.']])]
      : android
        ? [['pin', 'Swipe down from the top of your screen and check <b>Location</b> is on.'], app ? ['open', 'Press and hold the <b>Bird Teams icon</b> on your home screen. Tap <b>App info</b> or the <b>i</b>, then <b>Permissions</b>, <b>Location</b>, and <b>Allow</b>.'] : ['page', `In ${esc(who)}, tap the small <b>picture beside the address</b>. Tap <b>Permissions</b>, then allow <b>Location</b>.`], ['open', 'Come back here and tap <b>Try again</b>.']]
        : [['page', 'Click the small <b>picture beside the address</b> and allow <b>Location</b>.'], ['open', 'Come back here and click <b>Try again</b>.']];
    await card('set-off', 'Turn your location on', `<p>Bird Teams can't see where you are, so it can't show the places near you.</p>${steps(list)}${btns(['Try again', 'again', 'go'], ['Close'])}`, { again: () => location.reload() });
    helping = false;
  }

  // ---- before the first walk ----
  const headOut = () => card('set-walk', 'Before you head out', `<ul class="tst-list"><li><span>📍</span><span><b>Keep the game open</b> and your screen on while you walk. It can't follow you with the screen off.</span></li>
    <li><span>🔋</span><span><b>Charge your phone first.</b> Maps and location use up the battery, so take a power bank on a long walk.</span></li><li><span>📶</span><span><b>It uses mobile data</b> as you go, for the map and the other players.</span></li>
    <li><span>🐦</span><span><b>Your birds carry on</b> flying and earning while the game is closed.</span></li><li><span>⚠️</span><span><b>Look up!</b> Stop somewhere safe before you tap.</span></li></ul>${btns(['Let\'s go', 'ok', 'go'])}`, { ok: () => {} });

  // Someone new, before they sign in.
  async function arrive() {
    const app = insideApp(ua, installed()); if (app) { await leaveApp(app); return; }
    if (isIOS() && !installed() && !had(INST)) { await install(); mark(INST); }
  }
  // From the game's own clock. calm: nothing else is on the screen. fresh: still on First steps.
  let since = 0, last = 0;
  function tick(p, calm, fresh) {
    if (!calm) return; const t = now(); since ||= t;
    if (t - last < 90e3) return;
    if (!had(OUT)) { if (fresh && t - (p.created || 0) < 2 * 864e5) { if (t - (p.created || 0) < 12e3) return; mark(OUT); last = t; headOut(); return; } mark(OUT); }
    if (t - since < 60e3 || had(INST) || !phone() || installed() || insideApp(ua, false)) return;
    mark(INST); last = t; install();
  }
  return { arrive, before, blocked, install, tick };
}
