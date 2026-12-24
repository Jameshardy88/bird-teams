// Your own tags for outposts, and the boxes for picking, making and changing them. Only you can see your tags.
// p.tags is [{ id, name, colour }], and p.tagged is { outpost id: [tag ids] }.
export const TAG_COLOURS = [['Red', '#c0281c'], ['Orange', '#c2560c'], ['Gold', '#946200'], ['Green', '#2f7d32'], ['Teal', '#0b7285'], ['Blue', '#2563eb'], ['Purple', '#7c3aed'], ['Pink', '#c2257a'], ['Brown', '#7a4a21'], ['Grey', '#5b6470']];
export const TAG_IDEAS = [['Favourites', '#946200'], ['Retake if lost', '#c0281c'], ['Diamond mines', '#0b7285'], ['Remote only', '#7c3aed'], ['Near home', '#2f7d32'], ['On my walk', '#2563eb'], ['Big earners', '#c2560c']];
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
export const tagChip = (t, esc) => `<span class="tag" style="--c:${colourOk(t.colour)}">${esc(t.name)}</span>`;
export const tagColour = (t) => colourOk(t.colour);

function box(html) {
  const el = document.createElement('div'); el.className = 'ask tag-box';
  el.innerHTML = `<div class="ask-card" role="dialog" aria-modal="true">${html}</div>`;
  document.body.appendChild(el); return el;
}
// Make a tag, or change one (tag). Gives back { name, colour }, 'delete', or null if you change your mind.
export function editTag(p, tag, esc) {
  return new Promise((done) => {
    const ideas = tag ? [] : TAG_IDEAS.filter(([n]) => !nameWhy(p, n)), used = new Set((p.tags || []).map((t) => t.colour));
    let colour = tag ? tagColour(tag) : (TAG_COLOURS.find(([, c]) => !used.has(c)) || TAG_COLOURS[5])[1];
    const el = box(`<h2>${tag ? 'Change this tag' : 'New tag'}</h2>${ideas.length ? `<b class="tag-lab">Ideas</b><div class="tag-row">${ideas.map(([n, c]) => `<button class="tag" style="--c:${c}" data-idea="${esc(n)}" data-c="${c}">${esc(n)}</button>`).join('')}</div>` : ''}
      <label class="tag-lab" for="tagName">${ideas.length ? 'Or your own name' : 'Name'}</label><input id="tagName" maxlength="${TAG_LEN}" autocomplete="off" enterkeyhint="done" placeholder="Such as Harbour cluster" value="${esc(tag?.name || '')}">
      <b class="tag-lab">Colour</b><div class="tag-cols">${TAG_COLOURS.map(([n, c]) => `<button style="--c:${c}" data-c="${c}" aria-label="${n}"></button>`).join('')}</div>
      <p class="tag-why" role="alert" hidden></p>
      <div class="ask-btns"><button class="go" data-do="save">${tag ? 'Save' : 'Make tag'}</button><button class="ghost" data-do="no">Cancel</button>${tag ? '<button class="tag-del" data-do="delete">Delete this tag</button>' : ''}</div>`);
    const name = el.querySelector('input'), why = el.querySelector('.tag-why');
    const paint = () => { for (const b of el.querySelectorAll('.tag-cols button')) b.setAttribute('aria-pressed', String(b.dataset.c === colour)); };
    const end = (v) => { el.remove(); done(v); };
    const save = () => { const w = nameWhy(p, name.value, tag?.id); if (w) { why.textContent = w; why.hidden = false; return; } end({ name: cleanName(name.value), colour }); };
    paint();
    name.addEventListener('input', () => { why.hidden = true; });
    name.addEventListener('keydown', (e) => { if (e.key === 'Enter') save(); });
    el.addEventListener('click', (e) => {
      if (e.target === el) return end(null);
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.idea) name.value = b.dataset.idea;
      if (b.dataset.c) { colour = b.dataset.c; why.hidden = true; return paint(); }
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
