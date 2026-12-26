/**
 * Checks the built site the way a search engine sees it, before any script runs:
 *  - each translated page's HTML has the right lang, its own canonical, Spanish or Portuguese text in the body,
 *    and hreflang links that every named version returns (reciprocal, full URLs, x-default to English);
 *  - the sitemap (when written) lists each translated page with the same alternates.
 * Usage: node tools/check-i18n-html.mjs web/dist   (exit code 1 on any problem)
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
const problems = [];
const attr = (tag, name) => new RegExp(`${name}="([^"]*)"`).exec(tag)?.[1];
const alts = (html) =>
  [...html.matchAll(/<link rel="alternate" hreflang="[^"]+" href="[^"]+" \/>/g)].map((m) => ({ lang: attr(m[0], 'hreflang'), href: attr(m[0], 'href') }));
const WORDS = {
  es: /\b(el|la|los|las|del|que|para|con)\b/g,
  'pt-BR': /\b(o|a|os|as|do|da|que|para|com)\b/g,
  de: /\b(der|die|das|und|ist|mit|für|den)\b/g,
  fr: /\b(le|la|les|des|du|et|pour|est)\b/g,
};
const LANG_OF = { es: 'es', pt: 'pt-BR', de: 'de', fr: 'fr' };

// The site address, from the home page's canonical link (null when built without a site URL).
let site = /<link rel="canonical" href="([^"]+?)\/?" \/>/.exec(pages.get('/') ?? '')?.[1] ?? null;
for (const [path, html] of pages) {
  const lang = /<html lang="([^"]+)"/.exec(html)?.[1];
  const translated = LANG_OF[/^\/(es|pt|de|fr)(\/|$)/.exec(path)?.[1]] ?? null;
  if (translated && lang !== translated) problems.push(`${path}: <html lang="${lang}">, expected ${translated}`);
  const canon = /<link rel="canonical" href="([^"]+)"/.exec(html)?.[1];
  if (canon) {
    if ((translated || alts(html).length) && canon !== `${site}${path === '/' ? '/' : path}`) problems.push(`${path}: canonical ${canon} is not its own address`);
  }
  if (translated) {
    const body = /<div id="root">([\s\S]*)<\/div>/.exec(html)?.[1].replace(/<[^>]+>/g, ' ') ?? '';
    const hits = body.toLowerCase().match(WORDS[translated])?.length ?? 0;
    if (body.trim().length < 400 || hits < 10) problems.push(`${path}: prerendered body has little ${translated} text (${body.trim().length} chars, ${hits} common words)`);
  }
  const a = alts(html);
  if (!a.length) continue;
  if (!a.every((x) => /^https?:\/\//.test(x.href))) problems.push(`${path}: hreflang URLs must be full URLs`);
  const xdef = a.find((x) => x.lang === 'x-default');
  const en = a.find((x) => x.lang === 'en');
  if (!xdef || !en || xdef.href !== en.href) problems.push(`${path}: x-default must point to the English page`);
  if (!a.some((x) => site && x.href === `${site}${path === '/' ? '/' : path}`)) problems.push(`${path}: hreflang does not list the page itself`);
  for (const x of a) {
    const target = site ? x.href.slice(site.length) || '/' : null;
    if (!target || !pages.has(target)) {
      problems.push(`${path}: hreflang ${x.lang} points to ${x.href}, which was not built`);
      continue;
    }
    const back = alts(pages.get(target));
    if (JSON.stringify(back) !== JSON.stringify(a)) problems.push(`${path}: ${target} does not return the same hreflang set`);
  }
}

const sitemapFile = join(dist, 'sitemap.xml');
const noindex = (html) => /<meta name="robots" content="noindex/.test(html);
// A search-visible page never points search engines at a hidden one.
for (const [path, html] of pages) {
  if (noindex(html)) continue;
  for (const x of alts(html)) {
    const t = site ? x.href.slice(site.length) || '/' : null;
    if (t && pages.has(t) && noindex(pages.get(t))) problems.push(`${path}: hreflang ${x.lang} points to ${t}, which is noindex`);
  }
}
if (existsSync(sitemapFile)) {
  const xml = readFileSync(sitemapFile, 'utf8');
  for (const [path, html] of pages)
    if (noindex(html) && xml.includes(`<loc>${site}${path === '/' ? '/' : path}</loc>`)) problems.push(`sitemap: lists ${path}, which is noindex`);
  for (const [path, html] of pages) {
    const n = alts(html).length;
    if (!n || noindex(html)) continue;
    const entry = new RegExp(`<url><loc>${(site + (path === '/' ? '/' : path)).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}</loc>[\\s\\S]*?</url>`).exec(xml)?.[0];
    if (!entry) problems.push(`sitemap: ${path} missing`);
    else if ((entry.match(/<xhtml:link /g)?.length ?? 0) !== n) problems.push(`sitemap: ${path} has a different set of alternates from its page`);
  }
}

const translatedCount = [...pages.keys()].filter((p) => /^\/(es|pt|de|fr)(\/|$)/.test(p)).length;
if (problems.length) {
  console.error(`${problems.length} problem(s) in translated pages:\n- ${problems.slice(0, 40).join('\n- ')}`);
  process.exit(1);
}
console.log(`Translated pages OK: ${translatedCount} pages checked for lang, canonical, body text and hreflang${existsSync(sitemapFile) ? ', and the sitemap' : ''}.`);
