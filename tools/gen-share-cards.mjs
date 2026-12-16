/**
 * Generates the 1200x630 link-preview images (og:image / twitter:image) in web/public/share/,
 * one per prerendered route. Run after changing a route's title or description:
 *
 *   node tools/gen-share-cards.mjs   (needs Google Chrome; the PNGs are committed)
 *
 * The card reuses the site's chart-paper look: a seismograph trace across ruled paper, the page
 * title in Fraunces, the description in Atkinson Hyperlegible Next. No live data is drawn, so a
 * card never goes stale or shows a number that is no longer true.
 */
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const out = join(root, 'web/public/share');
mkdirSync(out, { recursive: true });

// Load routes from the TypeScript source (bundled on the fly with esbuild, already a dev dependency).
const { build } = await import('esbuild');
const tmpMod = join(mkdtempSync(join(tmpdir(), 'routes-')), 'routes.mjs');
await build({
  entryPoints: [join(root, 'web/src/lib/routeMeta.ts')],
  bundle: true,
  format: 'esm',
  platform: 'node',
  outfile: tmpMod,
  logLevel: 'silent',
});
const { STATIC_ROUTES: routes } = await import(pathToFileURL(tmpMod).href);

export const slugFor = (path) => (path === '/' ? 'home' : path.slice(1).replace(/\//g, '-'));
const font = (pkg, file) => `file://${join(root, 'node_modules/@fontsource-variable', pkg, 'files', file)}`;
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');

// A deterministic seismogram: quiet noise, one burst. Seeded per route so each card differs a little.
function trace(seed) {
  let s = seed;
  const rnd = () => ((s = (s * 1103515245 + 12345) % 2147483648) / 2147483648) * 2 - 1;
  const at = 640 + (seed % 7) * 40;
  const pts = [];
  for (let x = 0; x <= 1200; x += 3) {
    const d = x - at;
    const env = d < 0 ? 0 : Math.exp(-d / 110) * (1 - Math.exp(-d / 6));
    pts.push(`${x},${(110 + rnd() * 3 + rnd() * env * 80).toFixed(1)}`);
  }
  return pts.join(' ');
}

const dir = mkdtempSync(join(tmpdir(), 'share-'));
for (const [i, r] of routes.entries()) {
  const heading = r.path === '/' ? 'Earthquakes, space weather and the sky, from the agencies that measure them' : r.title;
  const html = `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face{font-family:F;src:url(${font('fraunces', 'fraunces-latin-wght-normal.woff2')});font-weight:100 900}
@font-face{font-family:A;src:url(${font('atkinson-hyperlegible-next', 'atkinson-hyperlegible-next-latin-wght-normal.woff2')});font-weight:200 800}
html,body{margin:0;width:1200px;height:630px;overflow:hidden}
body{background:#0b1220;color:#eef2f7;font-family:A;position:relative}
.paper{position:absolute;left:0;right:0;bottom:0;height:220px;background-color:#e9edf2;
  background-image:linear-gradient(#c9d3df 1px,transparent 1px),linear-gradient(90deg,#c9d3df 1px,transparent 1px),
  linear-gradient(#aebbcb 1px,transparent 1px),linear-gradient(90deg,#aebbcb 1px,transparent 1px);
  background-size:20px 20px,20px 20px,100px 100px,100px 100px}
.paper svg{position:absolute;inset:0}
.top{position:absolute;top:44px;left:64px;right:120px;display:flex;flex-direction:column;gap:22px}
.brand{display:flex;align-items:center;gap:14px;font-family:F;font-size:30px;font-weight:600}
.brand svg{width:40px;height:40px}
h1{margin:0;font-family:F;font-weight:600;font-size:${heading.length > 40 ? 54 : 68}px;line-height:1.05;letter-spacing:-0.01em}
p{margin:0;max-width:960px;font-size:25px;line-height:1.35;color:#b8c4d4}
</style></head><body>
<div class="top"><div class="brand"><svg viewBox="0 0 40 40"><rect width="40" height="40" rx="8" fill="#1a2436"/><polyline points="4,21 12,21 15,14 18,29 21,8 24,31 27,17 30,22 36,21" fill="none" stroke="#ff8466" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"/></svg>Earth &amp; Space Intelligence</div>
<h1>${esc(heading)}</h1>
${r.path === '/' ? '' : `<p>${esc(r.description.length > 120 ? r.description.slice(0, r.description.lastIndexOf(' ', 117)) + '…' : r.description)}</p>`}</div>
<div class="paper"><svg viewBox="0 0 1200 220" preserveAspectRatio="none"><polyline points="${trace(i * 7919 + 17)}" fill="none" stroke="#c2331c" stroke-width="2.4" stroke-linejoin="round"/></svg></div>
</body></html>`;
  const page = join(dir, `${i}.html`);
  writeFileSync(page, html);
  const png = join(out, `${slugFor(r.path)}.png`);
  execFileSync(
    'google-chrome',
    [
      '--headless=new',
      '--no-sandbox',
      '--disable-gpu',
      '--hide-scrollbars',
      '--allow-file-access-from-files',
      '--window-size=1200,630',
      '--virtual-time-budget=3000',
      `--screenshot=${png}`,
      `file://${page}`,
    ],
    { stdio: 'ignore' },
  );
  console.log(`${r.path} -> web/public/share/${slugFor(r.path)}.png`);
}
