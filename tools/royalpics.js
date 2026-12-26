// Redraws the Royal Birds' pictures (assets/royal) from their 3D models. Serve the repository on port 8099, then: node tools/royalpics.js
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
(async () => {
  const b = await chromium.launch(), p = await b.newPage(), v = JSON.parse(fs.readFileSync(path.join(__dirname, '../version.json'))).v;
  p.on('pageerror', (e) => { console.error(e.message); process.exit(1); });
  await p.route('**/royalpics.html', (r) => r.fulfill({ contentType: 'text/html', body: `<script type="module">
    import * as T from '/vendor/three.module.min.js'; import { royalModel } from '/js/royalshapes.js?v=${v}';
    const r = new T.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true }), s = new T.Scene(), cam = new T.PerspectiveCamera(20, 1, 1, 900); r.setSize(512, 512);
    s.add(new T.HemisphereLight('#ffffff', '#b09a80', 1.9)); const l = new T.DirectionalLight('#fff3dd', 2); l.position.set(-25, 45, 60); s.add(l);
    const AIM = { eagle: [8, 25], kite: [7.5, 22], snowy: [7, 24], barn: [7.5, 22.5], falcon: [7.3, 22], fisher: [4, 21], harpy: [8, 27], grey: [7, 26], knight: [5, 19], scarlet: [9, 30] }, small = document.createElement('canvas'); small.width = small.height = 256; const g = small.getContext('2d');
    window.pics = {};
    for (const sp in AIM) for (const gold of ['harpy', 'grey', 'knight', 'scarlet'].includes(sp) ? [false] : [false, true]) {
      const m = royalModel(sp, gold).group, [y, size] = AIM[sp]; m.rotation.y = sp === 'fisher' ? 0.75 : 0.42; s.add(m);
      const c = new T.Box3().setFromObject(m), top = c.max.y; cam.position.set(0, top - size / 2 + 5, size / 2 / Math.tan(Math.PI / 18)); cam.lookAt(0, top - size / 2 + 0.6, 2); if (sp === 'fisher') cam.setViewOffset(512, 512, 45, 0, 512, 512); else cam.clearViewOffset();
      r.render(s, cam); g.clearRect(0, 0, 256, 256); g.imageSmoothingQuality = 'high'; g.drawImage(r.domElement, 0, 0, 256, 256); window.pics[sp + (gold ? '-gold' : '')] = small.toDataURL('image/webp', 0.88); s.remove(m);
    }
    window.done = 1;</script>` }));
  await p.goto('http://localhost:8099/royalpics.html'); await p.waitForFunction(() => window.done, null, { timeout: 40000 });
  for (const [k, d] of Object.entries(await p.evaluate(() => window.pics))) fs.writeFileSync(path.join(__dirname, '../assets/royal', k + '.webp'), Buffer.from(d.split(',')[1], 'base64'));
  await b.close();
})().catch((e) => { console.error(e.message); process.exit(1); });
