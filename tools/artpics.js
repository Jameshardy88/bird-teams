// Redraws the artifacts' pictures (assets/arts) from their 3D models (js/artmodels.js). Serve the repository on port 8099, then: node tools/artpics.js [id ...]
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
(async () => {
  const b = await chromium.launch(), p = await b.newPage(), only = process.argv.slice(2), out = path.join(__dirname, '../assets/arts'); fs.mkdirSync(out, { recursive: true }); let bad = 0;
  p.on('pageerror', (e) => { console.error(e.message); process.exit(1); });
  await p.route('**/artpics.html', (r) => r.fulfill({ contentType: 'text/html', body: `<script type="module">
    import * as T from '/vendor/three.module.min.js'; import { artModel, artStage, MODEL_IDS } from '/js/artmodels.js';
    const r = new T.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true }); r.setSize(512, 512); const { scene, cam } = artStage(r), c = document.createElement('canvas'); c.width = c.height = 224; const g = c.getContext('2d'); window.pics = {};
    window.ids = MODEL_IDS; window.draw = (id) => { let m; try { m = artModel(id); } catch (e) { return 'ERR ' + id + ' ' + e.message; } m.rotation.y = -0.32; scene.add(m); r.render(scene, cam); scene.remove(m); g.clearRect(0, 0, 224, 224); g.imageSmoothingQuality = 'high'; g.drawImage(r.domElement, 16, 16, 480, 480, 0, 0, 224, 224); return c.toDataURL('image/webp', 0.9); };
    window.done = 1;</script>` }));
  await p.goto('http://localhost:8099/artpics.html'); await p.waitForFunction(() => window.done, null, { timeout: 40000 });
  for (const id of only.length ? only : await p.evaluate(() => window.ids)) { const d = await p.evaluate((i) => window.draw(i), id); if (d.startsWith('ERR')) { console.log(d); bad = 1; continue; } fs.writeFileSync(path.join(out, id + '.webp'), Buffer.from(d.split(',')[1], 'base64')); }
  await b.close(); process.exit(bad);
})().catch((e) => { console.error(e.message); process.exit(1); });
