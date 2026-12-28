// Fails the build when a page we want search engines to show is missing its internal links, or the
// linking rules are broken (owner's rules, 28 Dec 2026). Usage: node tools/check-internal-links.mjs web/dist
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const dist = process.argv[2] ?? 'web/dist';
const here = dirname(fileURLToPath(import.meta.url));
const dataDir = join(here, '../web/src/data/page-links');
const HELD = ['/world-tides', '/es/mareas', '/pt/tabua-de-mares', '/de/gezeiten', '/fr/horaires-des-marees'];
const SKIP = new Set(['/', '/es', '/pt', '/de', '/fr', ...HELD]);
const PARENT_CAP = 6, HOME_CAP = 15;

const problems = [];
const pages = [];
(function walk(dir, rel) {
  for (const f of readdirSync(dir, { withFileTypes: true })) {
    if (f.isDirectory()) walk(join(dir, f.name), `${rel}/${f.name}`);
    else if (f.name.endsWith('.html') && !['app-shell.html', '404.html'].includes(f.name)) {
      const p = f.name === 'index.html' ? rel || '/' : `${rel}/${f.name.replace(/\.html$/, '')}`;
      pages.push([p, join(dir, f.name)]);
    }
  }
})(dist, '');

const tables = Object.fromEntries(readdirSync(dataDir).filter((f) => f.endsWith('.json')).map((f) => [f.replace('.json', ''), JSON.parse(readFileSync(join(dataDir, f), 'utf8'))]));
const entryFor = (p) => {
  const l = /^\/(es|pt|de|fr)(\/|$)/.exec(p)?.[1] ?? 'en';
  return tables[l]?.[p];
};
const decode = (s) => s.replace(/&amp;/g, '&').replace(/&#x27;|&#39;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>');

const counts = { parent: new Map(), home: new Map() };
const sentences = new Map();
let checked = 0;
for (const [p, file] of pages) {
  if (SKIP.has(p)) continue;
  const e = entryFor(p);
  if (!e) {
    problems.push(`${p}: no internal links (add it to tools/build-page-links.ts)`);
    continue;
  }
  const html = readFileSync(file, 'utf8');
  const find = (kind) => {
    const m = new RegExp(`<a[^>]*href="([^"]*)"[^>]*data-link="${kind}"[^>]*>([^<]*)</a>`).exec(html) ?? new RegExp(`<a[^>]*data-link="${kind}"[^>]*href="([^"]*)"[^>]*>([^<]*)</a>`).exec(html);
    return m ? { href: m[1], text: decode(m[2]), at: m.index } : null;
  };
  const h = find('home');
  if (!h) problems.push(`${p}: homepage link missing from the page`);
  else if (h.href !== e.h[0]) problems.push(`${p}: homepage link goes to ${h.href}, not ${e.h[0]}`);
  if (e.p) {
    const par = find('parent');
    if (!par) problems.push(`${p}: parent link missing from the page`);
    else {
      if (par.href !== e.p[0]) problems.push(`${p}: parent link goes to ${par.href}, not ${e.p[0]}`);
      if (h && par.at > h.at) problems.push(`${p}: parent link must come before the homepage link`);
    }
    const k = `${p.slice(0, 3)}|${e.p[2]}`;
    counts.parent.set(k, (counts.parent.get(k) ?? 0) + 1);
    const pageSlash = p.lastIndexOf('/');
    if (e.p[0] !== p.slice(0, pageSlash)) problems.push(`${p}: parent ${e.p[0]} is not one folder up`);
  }
  const k = `${p.slice(0, 3)}|${e.h[2]}`;
  counts.home.set(k, (counts.home.get(k) ?? 0) + 1);
  for (const s of [e.p, e.h].filter(Boolean)) {
    const full = s[1] + s[2] + s[3];
    if (sentences.has(full)) problems.push(`${p}: same sentence as ${sentences.get(full)}: "${full}"`);
    else sentences.set(full, p);
  }
  checked++;
}
const lang = (k) => (/^\/(es|pt|de|fr)/.exec(k)?.[1] ?? 'en');
const over = (map, cap, what) => {
  const byLang = new Map();
  for (const [k, n] of map) {
    const [prefix, words] = [k.slice(0, k.indexOf('|')), k.slice(k.indexOf('|') + 1)];
    const id = `${lang(prefix)}|${words}`;
    byLang.set(id, (byLang.get(id) ?? 0) + n);
  }
  for (const [id, n] of byLang) if (n > cap) problems.push(`${what} link words used ${n} times (limit ${cap}): ${id}`);
};
over(counts.parent, PARENT_CAP, 'Parent');
over(counts.home, HOME_CAP, 'Homepage');

if (problems.length) {
  console.error(`Internal links: ${problems.length} problem(s)\n` + problems.slice(0, 40).join('\n'));
  process.exit(1);
}
console.log(`Internal links OK: ${checked} pages have a homepage link, ${[...counts.parent.values()].reduce((a, b) => a + b, 0)} a parent link; caps and unique sentences hold.`);
