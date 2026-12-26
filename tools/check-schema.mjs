/**
 * Checks the structured data (schema.org JSON-LD) in every prerendered page, as Google's Rich Results Test
 * would read it before any script runs:
 *  - exactly one JSON-LD block, valid JSON, @context https://schema.org, an @graph;
 *  - one WebPage (or AboutPage / CollectionPage) whose url is the page's canonical address and whose
 *    inLanguage matches <html lang>, name and description present, tied to the WebSite by @id;
 *  - a BreadcrumbList on every page but the homes: positions 1..n, absolute URLs on this site that are real
 *    prerendered pages, ending at the page itself;
 *  - the home page: Organization with a logo file that exists, WebSite with publisher;
 *  - images point at files that exist; no markup types the site must not use (Event, FAQPage, HowTo, Review,
 *    AggregateRating, Product, SearchAction).
 * Skipped when the build has no site URL (no JSON-LD is written then).
 * Usage: node tools/check-schema.mjs web/dist   (exit code 1 on any problem)
 */
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const dist = process.argv[2] ?? 'web/dist';
const files = [];
(function walk(dir) {
  for (const f of readdirSync(dir)) {
    const p = join(dir, f);
    if (statSync(p).isDirectory()) walk(p);
    else if (f.endsWith('.html') && f !== 'app-shell.html' && f !== '404.html') files.push(p);
  }
})(dist);
const pathOf = (file) => {
  const r = '/' + relative(dist, file).replace(/\\/g, '/').replace(/\.html$/, '');
  return r === '/index' ? '/' : r;
};
const pages = new Map(files.map((f) => [pathOf(f), readFileSync(f, 'utf8')]));
const site = /<link rel="canonical" href="([^"]+?)\/?" \/>/.exec(pages.get('/') ?? '')?.[1] ?? null;
if (!site) {
  console.log('Structured data: no site URL in this build, skipped.');
  process.exit(0);
}
const HOMES = new Set(['/', '/es', '/pt', '/de', '/fr']);
const FORBIDDEN = new Set(['Event', 'FAQPage', 'HowTo', 'Review', 'AggregateRating', 'Product', 'SearchAction']);
const PAGE_TYPES = new Set(['WebPage', 'AboutPage', 'CollectionPage']);
const problems = [];
const exists = (url) => {
  if (!url.startsWith(`${site}/`)) return false;
  const p = url.slice(site.length).split('#')[0] || '/';
  return pages.has(p) || pages.has(p.replace(/\/$/, '')) || existsSync(join(dist, p));
};
const types = (node, out = []) => {
  if (Array.isArray(node)) node.forEach((n) => types(n, out));
  else if (node && typeof node === 'object') {
    if (node['@type']) out.push(node['@type']);
    Object.values(node).forEach((v) => types(v, out));
  }
  return out;
};

let checked = 0;
for (const [path, html] of pages) {
  const blocks = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => m[1]);
  const bad = (msg) => problems.push(`${path}: ${msg}`);
  if (blocks.length !== 1) {
    bad(`${blocks.length} JSON-LD blocks`);
    continue;
  }
  let data;
  try {
    data = JSON.parse(blocks[0]);
  } catch (e) {
    bad(`invalid JSON-LD (${e.message})`);
    continue;
  }
  checked++;
  if (data['@context'] !== 'https://schema.org' || !Array.isArray(data['@graph'])) bad('no schema.org @graph');
  const graph = data['@graph'] ?? [];
  for (const t of types(graph)) if (FORBIDDEN.has(t)) bad(`uses ${t} markup`);
  const canonical = /<link rel="canonical" href="([^"]+)" \/>/.exec(html)?.[1];
  const htmlLang = /<html lang="([^"]+)"/.exec(html)?.[1];
  const webPages = graph.filter((n) => PAGE_TYPES.has(n['@type']));
  if (webPages.length !== 1) bad(`${webPages.length} WebPage nodes`);
  const wp = webPages[0];
  if (wp) {
    if (wp.url !== canonical && wp.url !== canonical?.replace(/\/$/, '')) bad(`WebPage url ${wp.url} is not the canonical ${canonical}`);
    if (wp.inLanguage !== htmlLang) bad(`inLanguage ${wp.inLanguage} but <html lang="${htmlLang}">`);
    if (!wp.name || !wp.description) bad('WebPage without name or description');
    if (wp.isPartOf?.['@id'] !== `${site}/#website`) bad('WebPage not tied to the WebSite');
    if (wp.primaryImageOfPage && !exists(wp.primaryImageOfPage.url)) bad(`image ${wp.primaryImageOfPage.url} missing`);
    if (wp.about?.['@type'] === 'Place') {
      const g = wp.about.geo ?? {};
      if (!(Math.abs(g.latitude) <= 90 && Math.abs(g.longitude) <= 180)) bad('Place without valid coordinates');
    }
  }
  const crumbs = graph.find((n) => n['@type'] === 'BreadcrumbList');
  if (HOMES.has(path)) {
    if (crumbs) bad('home page with a breadcrumb trail');
  } else if (!crumbs) bad('no BreadcrumbList');
  else {
    const items = crumbs.itemListElement ?? [];
    if (items.length < 2) bad('breadcrumb trail with fewer than 2 items');
    items.forEach((it, i) => {
      if (it.position !== i + 1) bad(`breadcrumb position ${it.position} at index ${i}`);
      if (!it.name) bad('breadcrumb item without a name');
      if (!exists(it.item)) bad(`breadcrumb link ${it.item} is not a page on this site`);
    });
    if (items.length && wp && items[items.length - 1].item !== wp.url) bad('breadcrumb does not end at the page');
    if (wp && wp.breadcrumb?.['@id'] !== crumbs['@id']) bad('WebPage does not reference its breadcrumb');
  }
  if (path === '/') {
    const org = graph.find((n) => n['@type'] === 'Organization');
    const web = graph.find((n) => n['@type'] === 'WebSite');
    if (!org?.logo?.url || !exists(org.logo.url)) bad('Organization logo missing');
    if (!web || web.publisher?.['@id'] !== org?.['@id']) bad('WebSite without its publisher');
  }
}

if (problems.length) {
  console.error(`Structured data: ${problems.length} problem(s)\n` + problems.slice(0, 60).join('\n'));
  process.exit(1);
}
console.log(`Structured data OK: ${checked} pages checked (WebPage, breadcrumbs, organization, images, no disallowed types).`);
