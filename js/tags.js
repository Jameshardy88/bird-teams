// Your own tags for outposts, and the boxes for picking, making and changing them. Only you can see your tags.
// Each is a little painted wooden tag on twine, with a picture. p.tags is [{ id, name, colour, icon }], and p.tagged is { outpost id: [tag ids] }.
export const TAG_COLOURS = [['Red', '#c0281c'], ['Orange', '#c2560c'], ['Gold', '#946200'], ['Green', '#2f7d32'], ['Teal', '#0b7285'], ['Blue', '#2563eb'], ['Purple', '#7c3aed'], ['Pink', '#c2257a'], ['Brown', '#7a4a21'], ['Grey', '#5b6470']];
export const TAG_IDEAS = [['Favourites', '#946200', 'star'], ['Retake if lost', '#c0281c', 'swords'], ['Diamond mines', '#0b7285', 'gem'], ['Remote only', '#7c3aed', 'feather'], ['Near home', '#2f7d32', 'nest'], ['On my walk', '#2563eb', 'steps'], ['Big earners', '#c2560c', 'coin']];
// The pictures, one colour each (24 x 24), so they take the colour of what they're on.
const line = (d, w = 2.4) => `<path d="${d}" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`, fill = (d) => `<path d="${d}" fill="currentColor"/>`;
export const TAG_ICONS = {
  feather: ['Feather', fill('M21 2.6 C12 2.4 5.6 7.4 5.4 16.6 L3 20.6 L4.8 21.8 L7.4 18 C16.6 18.4 21.4 12 21 2.6 Z M16 8 L8.6 16 L8 15.4 Z')],
  star: ['Star', fill('M12 1.8 L15.1 8.6 L22.4 9.4 L17 14.3 L18.5 21.6 L12 17.9 L5.5 21.6 L7 14.3 L1.6 9.4 L8.9 8.6 Z')],
  swords: ['Crossed swords', line('M4 3.4 L16.6 16 M20 3.4 L7.4 16') + line('M13.2 18.6 L18.8 13 M10.8 18.6 L5.2 13 M17.4 17.2 L20.6 20.6 M6.6 17.2 L3.4 20.6')],
  shield: ['Shield', fill('M12 1.8 L20.6 4.8 V11 C20.6 16.6 17 20.6 12 22.4 C7 20.6 3.4 16.6 3.4 11 V4.8 Z')],
  gem: ['Gem', fill('M6.8 3 H10 L8 8.4 H2.4 Z M11.4 3 H12.6 L14.6 8.4 H9.4 Z M14 3 H17.2 L21.6 8.4 H16 Z M2.6 10 H8 L11 20.6 Z M9.6 10 H14.4 L12 19.6 Z M16 10 H21.4 L13 20.6 Z')],
  coin: ['Coin', '<path d="M12 2 A10 10 0 1 0 12 22 A10 10 0 1 0 12 2 Z M12 6.4 L13.6 10.2 L17.6 10.6 L14.6 13.2 L15.5 17.2 L12 15.1 L8.5 17.2 L9.4 13.2 L6.4 10.6 L10.4 10.2 Z" fill="currentColor" fill-rule="evenodd"/>'],
  nest: ['Nest', fill('M8.6 4.4 C10.6 4.4 11.6 7.6 11.4 10.6 H5.6 C5.6 7.4 6.8 4.4 8.6 4.4 Z M15.4 4.4 C17.2 4.4 18.4 7.4 18.4 10.6 H12.8 C12.6 7.6 13.4 4.4 15.4 4.4 Z M1.6 12.2 H22.4 C22 17.4 18 20.4 12 20.4 C6 20.4 2 17.4 1.6 12.2 Z')],
  steps: ['Footprints', fill('M7.4 2.6 C10 2.6 10.8 5.4 10.4 8.2 L9.8 11.4 H5.4 L4.6 8.2 C4 5.2 5 2.6 7.4 2.6 Z M5.6 13 H9.6 C9.8 15.2 9 16.6 7.6 16.6 C6.2 16.6 5.4 15.2 5.6 13 Z M16.6 7 C19 7 20 9.6 19.4 12.6 L18.6 15.8 H14.2 L13.6 12.6 C13.2 9.8 14 7 16.6 7 Z M14.4 17.4 H18.4 C18.6 19.6 17.8 21 16.4 21 C15 21 14.2 19.6 14.4 17.4 Z')],
  heart: ['Heart', fill('M12 21 C5 15.6 2 12 2 8.2 C2 5 4.4 3 7 3 C9.2 3 11 4.2 12 6.2 C13 4.2 14.8 3 17 3 C19.6 3 22 5 22 8.2 C22 12 19 15.6 12 21 Z')],
  tree: ['Tree', fill('M12 1.6 C16 1.6 18 4 17.8 6.6 C20.4 7.4 21.4 10 20.4 12.4 C19.4 14.8 16.8 15.6 13.6 15 V22.4 H10.4 V15 C7.2 15.6 4.6 14.8 3.6 12.4 C2.6 10 3.6 7.4 6.2 6.6 C6 4 8 1.6 12 1.6 Z')],
  anchor: ['Anchor', line('M12 7.6 V21 M7.6 10.8 H16.4 M3 13.4 C3.6 18.4 7.4 21 12 21 C16.4 21 20.4 18.4 21 13.4', 2.6) + '<circle cx="12" cy="4.8" r="2.4" fill="none" stroke="currentColor" stroke-width="2.4"/>'],
  eye: ['Eye', '<path d="M1.4 12 C5 6.4 8.4 4.8 12 4.8 C15.6 4.8 19 6.4 22.6 12 C19 17.6 15.6 19.2 12 19.2 C8.4 19.2 5 17.6 1.4 12 Z M12 7.8 A4.2 4.2 0 1 0 12 16.2 A4.2 4.2 0 1 0 12 7.8 Z" fill="currentColor" fill-rule="evenodd"/><circle cx="12" cy="12" r="2" fill="currentColor"/>'],
};
// A tag's picture: the one you picked, or for older tags the one that goes with its name.
export const iconOf = (t) => (Object.hasOwn(TAG_ICONS, t?.icon || '') ? t.icon : TAG_IDEAS.find(([n]) => n === t?.name)?.[2] || 'feather');
export const tagIcon = (t, size = 14) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true">${TAG_ICONS[iconOf(t)][1]}</svg>`;
export const TAG_MAX = 20, TAG_LEN = 20;
export const cleanName = (s) => String(s || '').replace(/\s+/g, ' ').trim().slice(0, TAG_LEN);
export const tagsAt = (p, id) => { const has = p.tagged?.[id] || []; return (p.tags || []).filter((t) => has.includes(t.id)); };
export const taggedIds = (p, tag) => Object.keys(p.tagged || {}).filter((id) => p.tagged[id].includes(tag));
export function setTag(p, id, tag, on) {
  const now = (p.tagged?.[id] || []).filter((x) => x !== tag); if (on) now.push(tag);
  p.tagged = { ...(p.tagged || {}), [id]: now }; if (!now.length) delete p.tagged[id];
}
export function dropTag(p, tag) {
  for (const id of taggedIds(p, tag)) setTag(p, id, tag, false);
  p.tags = (p.tags || []).filter((t) => t.id !== tag);
}
// What's wrong with a name for a tag, if anything. id: the tag being changed, if it isn't a new one.
export function nameWhy(p, name, id) {
  const n = cleanName(name).toLowerCase();
  return !n ? 'Give your tag a name.' : (p.tags || []).some((t) => t.id !== id && t.name.toLowerCase() === n) ? 'You already have a tag with that name.' : '';
}
// Does a place match what's typed? Every word has to be somewhere in its name, what it mines, its tags or who holds it.
export const matches = (words, text) => { const t = text.toLowerCase(); return words.toLowerCase().split(/\s+/).every((w) => t.includes(w)); };

const colourOk = (c) => (TAG_COLOURS.some(([, x]) => x === c) ? c : '#5b6470'); // it goes straight into the page's styles
const inside = (t, esc, size) => `${tagIcon(t, size)}<b>${esc(t.name)}</b>`;
export const tagChip = (t, esc) => `<span class="swing" style="--c:${colourOk(t.colour)}">${inside(t, esc, 14)}</span>`;
// The same tag as a button. more: its other attributes, end: what follows the name.
export const tagButton = (t, esc, more, end = '') => `<button class="swing" style="--c:${colourOk(t.colour)}" ${more}>${inside(t, esc, 17)}${end}</button>`;
export const tagColour = (t) => colourOk(t.colour);

function box(html) {
  const el = document.createElement('div'); el.className = 'ask tag-box';
  el.innerHTML = `<div class="ask-card" role="dialog" aria-modal="true">${html}</div>`;
  document.body.appendChild(el); return el;
}
// Make a tag, or change one (tag). Gives back { name, colour, icon }, 'delete', or null if you change your mind.
export function editTag(p, tag, esc) {
  return new Promise((done) => {
    const ideas = tag ? [] : TAG_IDEAS.filter(([n]) => !nameWhy(p, n)), used = new Set((p.tags || []).map((t) => t.colour));
    let colour = tag ? tagColour(tag) : (TAG_COLOURS.find(([, c]) => !used.has(c)) || TAG_COLOURS[5])[1];
    let icon = tag ? iconOf(tag) : 'feather';
    const el = box(`<h2>${tag ? 'Change this tag' : 'New tag'}</h2><div class="tag-peg" aria-hidden="true"></div>${ideas.length ? `<b class="tag-lab">Ideas</b><div class="tag-row">${ideas.map(([n, c, k]) => tagButton({ name: n, colour: c, icon: k }, esc, `data-idea="${esc(n)}" data-c="${c}" data-i="${k}"`)).join('')}</div>` : ''}
      <label class="tag-lab" for="tagName">${ideas.length ? 'Or your own name' : 'Name'}</label><input id="tagName" maxlength="${TAG_LEN}" autocomplete="off" enterkeyhint="done" placeholder="Such as Harbour cluster" value="${esc(tag?.name || '')}">
      <b class="tag-lab">Colour</b><div class="tag-cols">${TAG_COLOURS.map(([n, c]) => `<button style="--c:${c}" data-c="${c}" aria-label="${n}"></button>`).join('')}</div>
      <b class="tag-lab">Picture</b><div class="tag-icons">${Object.entries(TAG_ICONS).map(([k, [n]]) => `<button data-i="${k}" aria-label="${n}">${tagIcon({ icon: k }, 24)}</button>`).join('')}</div>
      <p class="tag-why" role="alert" hidden></p>
      <div class="ask-btns"><button class="go" data-do="save">${tag ? 'Save' : 'Make tag'}</button><button class="ghost" data-do="no">Cancel</button>${tag ? '<button class="tag-del" data-do="delete">Delete this tag</button>' : ''}</div>`);
    const name = el.querySelector('input'), why = el.querySelector('.tag-why');
    const peg = el.querySelector('.tag-peg');
    const paint = () => {
      for (const b of el.querySelectorAll('.tag-cols button')) b.setAttribute('aria-pressed', String(b.dataset.c === colour));
      for (const b of el.querySelectorAll('.tag-icons button')) b.setAttribute('aria-pressed', String(b.dataset.i === icon));
      el.style.setProperty('--c', colour); peg.innerHTML = tagChip({ name: cleanName(name.value) || 'Your tag', colour, icon }, esc); // how it will look
    };
    const end = (v) => { el.remove(); done(v); };
    const save = () => { const w = nameWhy(p, name.value, tag?.id); if (w) { why.textContent = w; why.hidden = false; return; } end({ name: cleanName(name.value), colour, icon }); };
    paint();
    name.addEventListener('input', () => { why.hidden = true; paint(); });
    name.addEventListener('keydown', (e) => { if (e.key === 'Enter') save(); });
    el.addEventListener('click', (e) => {
      if (e.target === el) return end(null);
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.idea) name.value = b.dataset.idea;
      if (b.dataset.c) { colour = b.dataset.c; why.hidden = true; }
      if (b.dataset.i) icon = b.dataset.i;
      if (b.dataset.c || b.dataset.i) return paint();
      if (b.dataset.do === 'save') save(); else end(b.dataset.do === 'delete' ? 'delete' : null);
    });
  });
}
// Tick the tags for one outpost. toggle(tag id, on) saves each tap, and make() makes a new one and gives back its id.
export function pickTags({ name, player, id, esc, toggle, make }) {
  const el = box('');
  const paint = () => {
    const p = player(), on = p.tagged?.[id] || [], list = p.tags || [];
    el.firstChild.innerHTML = `<h2>Tags for ${esc(name)}</h2>${list.length ? `<div class="tag-list">${list.map((t) => `<button role="checkbox" aria-checked="${on.includes(t.id)}" data-t="${t.id}"><i>${on.includes(t.id) ? '✓' : ''}</i>${tagChip(t, esc)}</button>`).join('')}</div>` : '<p>Tags help you find places again, even when you don\'t hold them. Make your first one.</p>'}
      <div class="ask-btns">${list.length < TAG_MAX ? `<button class="${list.length ? 'ghost' : 'go'}" data-new>+ New tag</button>` : ''}<button class="${list.length ? 'go' : 'ghost'}" data-done>Done</button></div>`;
  };
  paint();
  el.addEventListener('click', async (e) => {
    const b = e.target.closest('button');
    if (e.target === el || b?.dataset.done != null) return el.remove();
    if (!b) return;
    if (b.dataset.t) { toggle(b.dataset.t, b.getAttribute('aria-checked') !== 'true'); return paint(); }
    el.hidden = true; const t = await make(); if (t) toggle(t, true); el.hidden = false; paint();
  });
}
