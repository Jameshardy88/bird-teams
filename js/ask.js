// Asks for a line of typing on a card of the game's own, in place of the phone's grey box. Gives back what was typed, or
// null if it was cancelled. must: the only answer it takes; the button stays off until it's typed.
export function askText({ title, text, label, placeholder = '', type = 'text', ok = 'OK', cls = 'go', no = 'Cancel', must = '' }) {
  return new Promise((resolve) => {
    const box = document.createElement('div'); box.className = 'ask';
    box.innerHTML = `<form class="ask-card" role="dialog" aria-modal="true" aria-labelledby="askTx"><h2 id="askTx"></h2><p></p>
      <input class="ask-in" autocomplete="${type === 'email' ? 'email' : 'off'}" required>
      <div class="ask-btns"><button type="submit" class="${cls}"></button><button type="button" class="ghost"></button></div></form>`;
    const $ = (s) => box.querySelector(s), input = $('input'), [yes, cancel] = box.querySelectorAll('button');
    $('h2').textContent = title; $('p').textContent = text; yes.textContent = ok; cancel.textContent = no;
    input.type = type; input.placeholder = placeholder; input.setAttribute('aria-label', label || title);
    const same = () => !must || input.value.trim().toUpperCase() === must;
    const done = (v) => { box.remove(); resolve(v); };
    yes.disabled = !!must; input.addEventListener('input', () => { yes.disabled = !same(); });
    $('form').addEventListener('submit', (e) => { e.preventDefault(); if (input.value.trim() && same()) done(input.value.trim()); });
    cancel.onclick = () => done(null);
    box.addEventListener('keydown', (e) => { if (e.key === 'Escape') done(null); });
    document.body.appendChild(box); input.focus();
  });
}
// A card with anything on it. html: goes under the title. ready(box, done): sets it up; done(value) closes it. Resolves with
// that value, or null if it was put away ([data-no], or Escape). The button or box marked [data-first] starts off chosen.
export function askCard(cls, title, html, ready = () => {}) {
  return new Promise((ok) => {
    const box = document.createElement('div'); box.className = 'ask tst ' + cls;
    box.innerHTML = `<form class="ask-card" role="dialog" aria-modal="true" aria-labelledby="tsT"><h2 id="tsT"></h2>${html}</form>`;
    box.querySelector('h2').textContent = title;
    const done = (v = null) => { box.remove(); ok(v); };
    box.addEventListener('click', (e) => { if (e.target.closest('[data-no]')) done(); });
    box.addEventListener('keydown', (e) => { if (e.key === 'Escape') done(); });
    box.querySelector('form').addEventListener('submit', (e) => e.preventDefault());
    document.body.appendChild(box); ready(box, done);
    (box.querySelector('[data-first]') || box.querySelector('button'))?.focus({ preventScroll: true });
  });
}
