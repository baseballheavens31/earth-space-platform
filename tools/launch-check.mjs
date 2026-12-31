/**
 * Launch-day check of the live site, from outside, the way a visitor and a search engine see it.
 * Usage: node tools/launch-check.mjs https://planetarynow.com [--langs en,es]
 * Checks: home and key pages load over HTTPS without noindex; robots.txt names the sitemap; the sitemap lists
 * only this domain and only the public languages; canonicals use this domain; hidden languages are noindex;
 * unknown addresses are 404; trailing slashes redirect; security headers; the old vercel.app address
 * redirects here; structured data present; share image reachable. Exit code 1 on any failure.
 */
const site = (process.argv[2] ?? '').replace(/\/$/, '');
// http://localhost is allowed for a rehearsal against a local launch build (vite preview has no vercel.json headers or redirects).
if (!/^https:\/\/|^http:\/\/localhost(:\d+)?$/.test(site)) {
  console.error('Usage: node tools/launch-check.mjs https://<domain> [--langs en,es]');
  process.exit(2);
}
const li = process.argv.indexOf('--langs');
const langs = new Set((li > 0 ? process.argv[li + 1] : 'en').split(','));
const results = [];
const ok = (name, pass, detail = '') => results.push({ name, pass, detail });
const get = async (path, opts = {}) => {
  const res = await fetch(path.startsWith('http') ? path : site + path, { redirect: opts.redirect ?? 'follow' });
  return { res, text: opts.body === false ? '' : await res.text() };
};

const PAGES = ['/', '/earthquakes', '/aurora-forecast', '/eclipses', '/hurricane-tracker', '/cities/united-kingdom/london', '/privacy', '/terms', '/about'];
for (const p of PAGES) {
  const { res, text } = await get(p);
  ok(`${p} loads`, res.status === 200, `HTTP ${res.status}`);
  ok(`${p} is indexable`, !/<meta name="robots" content="noindex/.test(text));
  const canon = /<link rel="canonical" href="([^"]+)"/.exec(text)?.[1];
  ok(`${p} canonical on this domain`, canon === `${site}${p === '/' ? '/' : p}`, canon ?? 'none');
  ok(`${p} structured data`, /"@graph"/.test(text));
}
{
  const { text } = await get('/robots.txt');
  ok('robots.txt names the sitemap', text.includes(`Sitemap: ${site}/sitemap.xml`), text.trim().replace(/\n/g, ' / '));
  ok('robots.txt allows crawling', /Allow: \//.test(text) && !/Disallow: \/\s*$/m.test(text));
}
{
  const { res, text } = await get('/sitemap.xml');
  const locs = [...text.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  ok('sitemap.xml loads', res.status === 200 && locs.length > 100, `${locs.length} URLs`);
  ok('sitemap URLs all on this domain', locs.every((u) => u.startsWith(site + '/')));
  const hidden = locs.filter((u) => {
    const l = /^\/(es|pt|de|fr)(\/|$)/.exec(u.slice(site.length))?.[1];
    return l && !langs.has(l);
  });
  ok('sitemap has only public languages', hidden.length === 0, hidden.slice(0, 3).join(', '));
}
for (const [l, p] of [['es', '/es/huracanes'], ['pt', '/pt/eclipses'], ['de', '/de/finsternisse'], ['fr', '/fr/ouragans']]) {
  const { res, text } = await get(p);
  const noindex = /<meta name="robots" content="noindex/.test(text);
  ok(`${p} ${langs.has(l) ? 'indexable' : 'hidden (noindex)'}`, res.status === 200 && noindex === !langs.has(l));
}
{
  const { res } = await get('/no-such-page-' + Date.now(), { body: false });
  ok('unknown address is 404', res.status === 404, `HTTP ${res.status}`);
  const r2 = await fetch(site + '/hurricanes/', { redirect: 'manual' });
  ok('trailing slash redirects', r2.status >= 300 && r2.status < 400 && /\/hurricanes$/.test(r2.headers.get('location') ?? ''), `${r2.status} ${r2.headers.get('location')}`);
}
{
  const { res } = await get('/', { body: false });
  const h = (k) => res.headers.get(k) ?? '';
  ok('HSTS', /max-age=\d{7,}/.test(h('strict-transport-security')), h('strict-transport-security'));
  ok('frame protection', /frame-ancestors 'self'/.test(h('content-security-policy')));
  ok('referrer policy', h('referrer-policy') === 'strict-origin-when-cross-origin');
  ok('no X-Robots-Tag noindex', !/noindex/i.test(h('x-robots-tag')));
  const e = await get('/embed/moon', { body: false });
  ok('widgets can be embedded', !/frame-ancestors/.test(e.res.headers.get('content-security-policy') ?? ''));
}
if (!site.startsWith('http://localhost')) {
  const r = await fetch('https://earth-space-platform.vercel.app/earthquakes', { redirect: 'manual' });
  const loc = r.headers.get('location') ?? '';
  ok('old vercel.app address redirects here', r.status >= 300 && r.status < 400 && loc.startsWith(site), `${r.status} ${loc}`);
}
{
  const { res } = await get('/share/home.png', { body: false });
  ok('share image reachable', res.status === 200 && (res.headers.get('content-type') ?? '').startsWith('image/png'));
}

const failed = results.filter((r) => !r.pass);
for (const r of results) console.log(`${r.pass ? 'PASS' : 'FAIL'}  ${r.name}${r.detail && !r.pass ? `  (${r.detail})` : ''}`);
console.log(`\n${results.length - failed.length} of ${results.length} checks passed for ${site}.`);
process.exit(failed.length ? 1 : 0);
