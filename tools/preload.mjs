// Lists every file the game loads at the start in index.html, so phones fetch them all side by side instead of finding
// them one after another. Run it after adding or removing a file in js/:  node tools/preload.mjs
// Nothing breaks if you forget: a file that isn't listed just loads a little later.
import { readFileSync, writeFileSync } from 'fs'; import { dirname, normalize, join } from 'path';
const root = join(dirname(new URL(import.meta.url).pathname), '..'), read = (f) => readFileSync(join(root, f), 'utf8'), seen = new Map();
const visit = (url) => {
  const f = url.split('?')[0]; if (seen.has(f)) return; seen.set(f, url);
  for (const m of read(f).matchAll(/^(?:import|export)\b[^;'"]*?(?:from\s*)?['"](\.{1,2}\/[^'"]+)['"]|^\}\s*from\s*['"](\.{1,2}\/[^'"]+)['"]/gm)) { const [p, q] = (m[1] || m[2]).split('?'); visit(normalize(join(dirname(f), p)) + (q ? '?' + q : '')); }
};
const page = read('index.html'); visit(/src="(js\/app\.js[^"]*)"/.exec(page)[1]);
const list = '<!-- preload: made by tools/preload.mjs -->\n' + [...seen.values()].map((u) => `<link rel="modulepreload" href="${u}">`).join('\n') + '\n<!-- /preload -->\n';
writeFileSync(join(root, 'index.html'), /<!-- preload:[\s\S]*?<!-- \/preload -->\n/.test(page) ? page.replace(/<!-- preload:[\s\S]*?<!-- \/preload -->\n/, list) : page.replace('</head>', list + '</head>'));
console.log(seen.size + ' files listed');
