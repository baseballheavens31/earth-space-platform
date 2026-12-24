/**
 * Prerender static routes after `vite build` so search engines and link previews get real HTML:
 * page text, a title, a description and a canonical link per route. Live data is NOT baked in:
 * data sections render their loading state and fill in in the browser.
 *
 * Writes dist/<route>.html (served at /<route> with clean URLs on Vercel and Netlify), dist/app-shell.html
 * (the SPA fallback for all other routes),
 * dist/robots.txt, and dist/sitemap.xml when a site URL is known
 * (SITE_URL, or Vercel's VERCEL_PROJECT_PRODUCTION_URL).
 */
import { existsSync, readFileSync, writeFileSync, mkdirSync, rmSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const dist = resolve(here, '../dist');
const ssrDir = resolve(here, '../dist-ssr');
const { render, STATIC_ROUTES, SITE_NAME, titleForRoute } = await import(pathToFileURL(resolve(ssrDir, 'entry-server.js')).href);

const rawSite =
  process.env.SITE_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : '');
const site = rawSite.replace(/\/$/, '');
// Search engines are kept out until launch: every page says noindex and there is no sitemap, unless the
// build has SITE_INDEXING=on (set it in Vercel's environment variables and redeploy to go public).
const indexing = process.env.SITE_INDEXING === 'on';
const robotsMeta = indexing ? '' : '<meta name="robots" content="noindex, nofollow" />';
const template = readFileSync(resolve(dist, 'index.html'), 'utf8');
const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
// Untouched shell for every other URL (event pages, unknown paths): the host rewrites to it, so those
// pages never inherit the home page's text or canonical link.
// Link-preview images: web/public/share/<slug>.png, made by tools/gen-share-cards.mjs. Crawlers need
// absolute URLs, so the image tags are only written when the site URL is known.
const slugFor = (path) => (path === '/' ? 'home' : path.slice(1).replace(/\//g, '-'));
const imageTags = (path, alt) =>
  site && existsSync(resolve(dist, 'share', `${slugFor(path)}.png`))
    ? [
        `<meta property="og:image" content="${site}/share/${slugFor(path)}.png" />`,
        '<meta property="og:image:width" content="1200" />',
        '<meta property="og:image:height" content="630" />',
        `<meta property="og:image:alt" content="${esc(alt)}" />`,
        '<meta name="twitter:card" content="summary_large_image" />',
      ]
    : ['<meta name="twitter:card" content="summary" />'];
writeFileSync(
  resolve(dist, 'app-shell.html'),
  template.replace('</head>', `    ${[robotsMeta, ...imageTags('/', `${SITE_NAME}: a seismograph trace on chart paper`)].filter(Boolean).join('\n    ')}\n  </head>`),
);

// Structured data (schema.org JSON-LD): the site name on the home page, a breadcrumb trail on every
// other page. Needs absolute URLs, so only written when the site URL is known. "<" is escaped so the
// JSON can never close the script element.
const PARENT = {
  '/meteor-showers': '/sky',
  '/eclipses': '/sky',
  '/planets': '/sky',
  '/seasons': '/sky',
  '/full-moons': '/sky',
  '/learn/magnitude': '/earthquakes',
  '/hurricane-history': '/hurricanes',
  '/earthquake-history': '/earthquakes',
  '/moon-calendar': '/sky',
  '/sunrise-sunset': '/sky',
  '/night-sky': '/sky',
  '/spacecraft': '/planets',
  '/es/terremotos': '/es',
  '/es/luna': '/es',
  '/es/eclipses': '/es',
  '/es/huracanes': '/es',
};
const parentOf = (path) => PARENT[path] ?? (path.startsWith('/eclipses/') ? '/eclipses' : path.startsWith('/cities/') ? '/cities' : path.startsWith('/constellations/') ? '/constellations' : undefined);
// Breadcrumb names are short, like the on-page trail; the long search title is for the <title> only.
const SHORT = { '/es': 'Inicio', '/hurricanes': 'Hurricanes', '/planets': 'Planets', '/sky': 'Sky', '/eclipses': 'Eclipses', '/earthquakes': 'Earthquakes', '/cities': 'Cities' };
const titleOf = (path) => SHORT[path] ?? STATIC_ROUTES.find((x) => x.path === path)?.title.split(':')[0];
const jsonLd = (r) => {
  if (!site) return '';
  const data =
    r.path === '/'
      ? {
          '@context': 'https://schema.org',
          '@type': 'WebSite',
          name: SITE_NAME,
          url: `${site}/`,
          description: r.description,
          inLanguage: 'en',
        }
      : {
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          inLanguage: r.lang ?? 'en',
          itemListElement: [
            ...(r.path.startsWith('/es') ? [] : [{ name: 'Home', path: '/' }]),
            // A grandparent too (eclipse page -> eclipses -> sky), so the trail matches the on-page breadcrumbs.
            ...[parentOf(parentOf(r.path) ?? ''), parentOf(r.path)]
              .filter((p) => p && titleOf(p))
              .map((p) => ({ name: titleOf(p), path: p })),
            { name: r.title.split(':')[0], path: r.path },
          ].map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.name, item: `${site}${c.path}` })),
        };
  return `<script type="application/ld+json">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>`;
};

// English and Spanish twins point at each other (hreflang), with English as the default.
const ES_PAIRS = { '/es': '/', '/es/terremotos': '/earthquakes', '/es/luna': '/full-moons', '/es/eclipses': '/eclipses', '/es/huracanes': '/hurricanes' };
const EN_TO_ES = Object.fromEntries(Object.entries(ES_PAIRS).map(([es, en]) => [en, es]));
const hreflang = (path) => {
  const en = ES_PAIRS[path] ?? (EN_TO_ES[path] ? path : null);
  const es = EN_TO_ES[path] ?? (ES_PAIRS[path] ? path : null);
  if (!site || !en || !es) return [];
  const u = (p) => `${site}${p}`;
  return [
    `<link rel="alternate" hreflang="en" href="${u(en)}" />`,
    `<link rel="alternate" hreflang="es" href="${u(es)}" />`,
    `<link rel="alternate" hreflang="x-default" href="${u(en)}" />`,
  ];
};

for (const r of STATIC_ROUTES) {
  const body = await render(r.path);
  const title = titleForRoute(r);
  const head = [
    robotsMeta,
    `<title>${esc(title)}</title>`,
    `<meta name="description" content="${esc(r.description)}" />`,
    `<meta property="og:title" content="${esc(r.title)}" />`,
    `<meta property="og:description" content="${esc(r.description)}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="${esc(SITE_NAME)}" />`,
    site ? `<link rel="canonical" href="${site}${r.path === '/' ? '/' : r.path}" />` : '',
    site ? `<meta property="og:url" content="${site}${r.path}" />` : '',
    ...hreflang(r.path),
    r.lang ? `<meta property="og:locale" content="es_ES" />` : '',
    ...imageTags(r.path, `${r.title}: page title over a seismograph trace on chart paper`),
    jsonLd(r),
    `<meta name="twitter:title" content="${esc(r.title)}" />`,
    `<meta name="twitter:description" content="${esc(r.description)}" />`,
  ]
    .filter(Boolean)
    .join('\n    ');
  let html = (r.lang ? template.replace('<html lang="en">', `<html lang="${r.lang}">`) : template)
    .replace(/<title>[\s\S]*?<\/title>/, '')
    .replace(/<meta\s+name="description"[\s\S]*?\/>/, '')
    .replace('</head>', `    ${head}\n  </head>`)
    .replace('<div id="root"></div>', `<div id="root">${body}</div>`);
  const file = r.path === '/' ? resolve(dist, 'index.html') : resolve(dist, `${r.path.slice(1)}.html`);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, html);
  console.log(`prerendered ${r.path} -> ${file.replace(dist, 'dist')} (${body.length} chars of HTML)`);
}

// Crawling stays allowed so search engines can read the noindex tags; a robots.txt block would hide them.
writeFileSync(resolve(dist, 'robots.txt'), `User-agent: *\nAllow: /\n${site && indexing ? `Sitemap: ${site}/sitemap.xml\n` : ''}`);
if (!indexing) console.log('SITE_INDEXING is not "on": every page is noindex and no sitemap is written.');
if (site && indexing) {
  const today = new Date().toISOString().slice(0, 10);
  const urls = STATIC_ROUTES.map((r) => `  <url><loc>${site}${r.path}</loc><lastmod>${today}</lastmod></url>`).join('\n');
  writeFileSync(
    resolve(dist, 'sitemap.xml'),
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
  );
  console.log(`sitemap.xml written for ${site}`);
} else if (!site) {
  console.log('No SITE_URL or VERCEL_PROJECT_PRODUCTION_URL: skipped sitemap.xml and canonical links.');
}
rmSync(ssrDir, { recursive: true, force: true });
