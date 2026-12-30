// An artifact up close: the 3D model turning in the light, for when you find a new one and when you tap one in your collections.
// Drag it to spin it round. The models only load the first time one is needed.
import { sound } from './sound.js?v=324';
import { artPic } from './artpics.js?v=324';
const still = matchMedia('(prefers-reduced-motion: reduce)');

// x: { id, dark (not found yet), fresh (just found), tag, title, tier: { name, color, n }, lines: [], slots: [ids and whether each is found], button, more: { label, go }, done() }
export function showArtifact(x) {
  document.querySelector('.artshow')?.shut();
  const box = document.createElement('div'), calm = still.matches; box.className = `lvlup artshow${x.fresh ? ' fresh' : ''}`; box.style.setProperty('--c', x.tier.color);
  box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', x.title);
  box.innerHTML = `${x.dark ? '' : '<div class="hatch-rays"></div>'}<div class="artshow-view">${artPic(x.id, 230, x.dark)}</div>${x.fresh ? '<div class="hatch-flash"></div>' : ''}
    <div class="lvlup-card artshow-card">${x.tag ? `<b class="hatch-tag">${x.tag}</b>` : ''}<h2>${x.title}</h2><b class="artshow-tier">${x.tier.name}</b>${x.lines.map((l) => `<p>${l}</p>`).join('')}
    ${x.slots ? `<div class="artshow-slots">${x.slots.map(([id, got]) => `<span class="${id === x.id ? 'now' : ''}">${artPic(id, 36, !got)}</span>`).join('')}</div>` : ''}<button class="go" data-shut>${x.button || 'Close'}</button>${x.more ? `<button class="ghost" data-more>${x.more.label}</button>` : ''}</div>`;
  document.body.append(box); const view = box.querySelector('.artshow-view'), before = document.activeElement; box.querySelector('.go').focus({ preventScroll: true });
  let live = true, end = () => {};
  const shut = (box.shut = (then) => { if (!live) return; live = false; removeEventListener('keydown', key); end(); box.remove(); before?.focus?.({ preventScroll: true }); x.done?.(); then?.(); });
  const key = (e) => { if (e.key === 'Escape') shut(); }; addEventListener('keydown', key);
  box.addEventListener('click', (e) => { if (e.target.closest('[data-more]')) shut(x.more.go); else if (e.target.closest('[data-shut]') || e.target === box) shut(); });
  if (x.fresh) { sound(x.tier.n > 2 ? 'level' : 'reward'); navigator.vibrate?.(x.tier.n > 2 ? [60, 40, 120] : 50); }
  if (!x.dark) import('./artmodels.js?v=324').then(({ artModel, artStage }) => import('../vendor/three.module.min.js').then((T) => {
    if (!live) return; const r = new T.WebGLRenderer({ antialias: true, alpha: true }); end = () => { r.dispose(); r.forceContextLoss?.(); };
    r.setPixelRatio(Math.min(2, devicePixelRatio || 1)); const { scene, cam, done } = artStage(r), m = artModel(x.id); scene.add(m); view.replaceChildren(r.domElement);
    let spin = -0.32, tilt = 0, vel = 0, held = null, t0 = 0, last = 0, w = 0;
    view.addEventListener('pointerdown', (e) => { held = [e.clientX, e.clientY]; view.setPointerCapture(e.pointerId); }); const up = () => { held = null; }; view.addEventListener('pointerup', up); view.addEventListener('pointercancel', up);
    view.addEventListener('pointermove', (e) => { if (!held) return; const dx = e.clientX - held[0]; tilt = Math.max(-0.7, Math.min(0.7, tilt + (e.clientY - held[1]) * 0.008)); held = [e.clientX, e.clientY]; spin += dx * 0.012; vel = dx * 0.5; });
    const base = m.scale.x, stop = end; end = () => { done(); scene.traverse((q) => q.geometry?.dispose()); stop(); };
    const frame = (ms) => {
      if (!live) return; requestAnimationFrame(frame); if (view.clientWidth !== w) { w = view.clientWidth; r.setSize(w, w, false); }
      t0 ||= ms; const dt = Math.min(0.05, (ms - (last || ms)) / 1000), t = (ms - t0) / 1000; last = ms; vel *= 0.94 ** (dt * 60); if (!held) { spin += (calm ? 0 : 0.55 * dt) + vel * dt; tilt *= 0.96 ** (dt * 60); }
      const e = x.fresh && !calm ? Math.min(1, t / 0.8) : 1, k = e < 1 ? 1 + 2.4 * (e - 1) ** 3 + 1.4 * (e - 1) ** 2 : 1; // a new one springs up a little too big, then settles
      m.scale.setScalar(base * Math.max(0.02, k)); m.rotation.set(tilt, spin + (1 - e) * -5, 0); m.position.y = calm ? 0 : Math.sin(t * 1.6) * 0.03; r.render(scene, cam);
    };
    requestAnimationFrame(frame);
  })).catch(() => {}); // no 3D here: the picture stays
}
