/**
 * Prerender static routes after `vite build` so search engines and link previews get real HTML:
 * page text, a title, a description and a canonical link per route. Live data is NOT baked in:
 * data sections render their loading state and fill in in the browser. Answers worked out locally (Moon, Sun,
 * sky, city times) ARE baked in, for New York or the address's place on the build day, in that place's zone and
 * with a dated "Prepared for" note (src/lib/prerender.ts); the daily rebuild keeps them within a day.
 *
 * Writes dist/<route>.html (served at /<route> with clean URLs on Vercel and Netlify), dist/app-shell.html
 * (the SPA fallback for all other routes),
 * dist/robots.txt, and dist/sitemap.xml when a site URL is known
 * (SITE_URL, otherwise PLANNED_SITE below).
 */
import { existsSync, readFileSync, readdirSync, writeFileSync, mkdirSync, rmSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const dist = resolve(here, '../dist');
const ssrDir = resolve(here, '../dist-ssr');
const { render, STATIC_ROUTES, SITE_NAME, titleForRoute, alternates, LOCALES, localeOfPath } = await import(pathToFileURL(resolve(ssrDir, 'entry-server.js')).href);

// The address search engines should know the site by (canonical, hreflang, sitemap, structured data, share
// previews). PLACEHOLDER until the owner confirms the domain: change this one line, or set SITE_URL.
// Embed codes and alert emails keep using the Vercel address (PUBLIC_SITE_URL) until the domain is owned.
const SITE_CONFIG = JSON.parse(readFileSync(new URL('../../site.config.json', import.meta.url), 'utf8'));
const PLANNED_SITE = SITE_CONFIG.domain;
const rawSite = process.env.SITE_URL || PLANNED_SITE;
const GOOGLE_CODE = process.env.GOOGLE_SITE_VERIFICATION || SITE_CONFIG.googleSiteVerification || '';
const BING_CODE = process.env.BING_SITE_VERIFICATION || SITE_CONFIG.bingSiteVerification || '';
const site = rawSite.replace(/\/$/, '');
// Search engine ownership checks (Google Search Console, Bing Webmaster Tools): paste the code each one gives
// for the "HTML tag" method into GOOGLE_SITE_VERIFICATION / BING_SITE_VERIFICATION. Home page only.
const verifyTags = [
  GOOGLE_CODE && `<meta name="google-site-verification" content="${GOOGLE_CODE.replace(/[^\w-]/g, '')}" />`,
  BING_CODE && `<meta name="msvalidate.01" content="${BING_CODE.replace(/[^\w-]/g, '')}" />`,
].filter(Boolean);
// Search engines are kept out until launch: every page says noindex and there is no sitemap, unless the
// build has SITE_INDEXING=on (set it in Vercel's environment variables and redeploy to go public).
const indexing = process.env.SITE_INDEXING ? process.env.SITE_INDEXING === 'on' : SITE_CONFIG.indexing === true;
const robotsMeta = indexing ? '' : '<meta name="robots" content="noindex, nofollow" />';
// Languages open to search engines once indexing is on. English alone by default, so that switching the site
// public never publishes a translation before its native review; add a language when it has been checked,
// e.g. SITE_LANGS=en,es. Other languages stay online, reachable from the language switch, but noindex, out of
// the sitemap and out of hreflang.
const publicLangs = new Set((process.env.SITE_LANGS ?? SITE_CONFIG.langs.join(',')).split(',').map((x) => x.trim()).filter(Boolean));
publicLangs.add('en');
const NOINDEX = new Set(STATIC_ROUTES.filter((r) => r.noindex).map((r) => r.path));
const isPublic = (path) => indexing && publicLangs.has(localeOfPath(path)) && !NOINDEX.has(path);
const robotsFor = (path) => (isPublic(path) ? '' : '<meta name="robots" content="noindex, nofollow" />');
// Speed on phones: the stylesheet (about 11 KB compressed) is inlined so the first paint does not wait for a
// second download, and the two text fonts are fetched early instead of after the CSS is parsed.
const template = (() => {
  let t = readFileSync(resolve(dist, 'index.html'), 'utf8');
  const link = /<link rel="stylesheet"[^>]*href="(\/assets\/[^"]+\.css)"[^>]*>/.exec(t);
  if (link) {
    const css = readFileSync(resolve(dist, link[1].slice(1)), 'utf8').replace(/<\/style/gi, '<\\/style');
    t = t.replace(link[0], `<style>${css}</style>`);
  }
  const fonts = readdirSync(resolve(dist, 'assets')).filter((f) => /^(fraunces|atkinson-hyperlegible-next)-latin-wght-normal-.*\.woff2$/.test(f));
  const preload = fonts.map((f) => `<link rel="preload" href="/assets/${f}" as="font" type="font/woff2" crossorigin />`).join('\n    ');
  return preload ? t.replace('</head>', `    ${preload}\n  </head>`) : t;
})();
const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
// Untouched shell for every other URL (event pages, unknown paths): the host rewrites to it, so those
// pages never inherit the home page's text or canonical link.
// Link-preview images: web/public/share/<slug>.png, made by tools/gen-share-cards.mjs. Crawlers need
// absolute URLs, so the image tags are only written when the site URL is known.
const slugFor = (path) => (path === '/' ? 'home' : path.slice(1).replace(/\//g, '-'));
// A page without its own card uses the nearest parent section's card (a city uses the Cities card, a
// constellation the Constellations card), then the home card, so every shared link shows a picture.
const cardFor = (path) => {
  const parts = path === '/' ? [] : path.slice(1).split('/');
  for (let n = parts.length; n > 0; n--) {
    const slug = slugFor('/' + parts.slice(0, n).join('/'));
    if (existsSync(resolve(dist, 'share', `${slug}.png`))) return { slug, own: n === parts.length };
  }
  return { slug: 'home', own: path === '/' };
};
const imageTags = (path, alt) =>
  site && existsSync(resolve(dist, 'share', `${cardFor(path).slug}.png`))
    ? [
        `<meta property="og:image" content="${site}/share/${cardFor(path).slug}.png" />`,
        '<meta property="og:image:width" content="1200" />',
        '<meta property="og:image:height" content="630" />',
        `<meta property="og:image:alt" content="${esc(cardFor(path).own ? alt : `${SITE_NAME}: section card over a seismograph trace on chart paper`)}" />`,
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
  '/es/fase-lunar-hoy': '/es',
  '/pt/fase-da-lua-hoje': '/pt',
  '/de/mondphase-heute': '/de',
  '/fr/phase-de-la-lune-aujourdhui': '/fr',
  '/es/mareas': '/es',
  '/pt/tabua-de-mares': '/pt',
  '/de/gezeiten': '/de',
  '/fr/horaires-des-marees': '/fr',
  '/es/calidad-del-aire': '/es',
  '/pt/qualidade-do-ar': '/pt',
  '/de/luftqualitaet': '/de',
  '/fr/qualite-de-l-air': '/fr',
  '/es/el-tiempo': '/es',
  '/pt/previsao-do-tempo': '/pt',
  '/de/wetter': '/de',
  '/fr/meteo': '/fr',
  '/es/mejor-epoca-para-viajar': '/es',
  '/pt/melhor-epoca-para-viajar': '/pt',
  '/de/beste-reisezeit': '/de',
  '/fr/meilleure-periode-pour-partir': '/fr',
  '/es/probabilidad-de-nieve-en-navidad': '/es',
  '/pt/chance-de-neve-no-natal': '/pt',
  '/de/weisse-weihnachten-wahrscheinlichkeit': '/de',
  '/fr/noel-blanc-probabilite': '/fr',
  '/es/prevision-arcoiris': '/es',
  '/pt/previsao-arco-iris': '/pt',
  '/de/regenbogen-vorhersage': '/de',
  '/fr/prevision-arc-en-ciel': '/fr',
  '/es/distancia-de-una-tormenta': '/es',
  '/pt/distancia-do-trovao': '/pt',
  '/de/gewitter-entfernung': '/de',
  '/fr/distance-orage': '/fr',
  '/es/sensacion-termica': '/es',
  '/pt/sensacao-termica': '/pt',
  '/de/gefuehlte-temperatur': '/de',
  '/fr/temperature-ressentie': '/fr',
  '/es/tender-la-ropa': '/es',
  '/pt/secar-roupa-no-varal': '/pt',
  '/de/waesche-trocknen-wetter': '/de',
  '/fr/secher-le-linge-dehors': '/fr',
  '/es/temperatura-del-mar': '/es',
  '/pt/temperatura-do-mar': '/pt',
  '/de/wassertemperatur-meer': '/de',
  '/fr/temperature-de-la-mer': '/fr',
  '/es/que-es-esa-luz-en-el-cielo': '/es',
  '/pt/que-luz-e-essa-no-ceu': '/pt',
  '/de/was-ist-das-licht-am-himmel': '/de',
  '/fr/quelle-est-cette-lumiere-dans-le-ciel': '/fr',
  '/es/salida-y-puesta-de-la-luna': '/es',
  '/pt/nascer-e-por-da-lua': '/pt',
  '/de/mondaufgang': '/de',
  '/fr/lever-et-coucher-de-la-lune': '/fr',
  '/es/prevision-atardecer': '/es',
  '/pt/previsao-por-do-sol': '/pt',
  '/de/sonnenuntergang-vorhersage': '/de',
  '/fr/prevision-coucher-soleil': '/fr',
  '/es/riesgo-desastres-naturales': '/es',
  '/pt/risco-desastres-naturais': '/pt',
  '/de/naturgefahren-usa': '/de',
  '/fr/risques-naturels-usa': '/fr',
  '/es/cambio-climatico-local': '/es',
  '/pt/mudanca-climatica-local': '/pt',
  '/de/klimawandel-vor-ort': '/de',
  '/fr/climat-local': '/fr',
  '/es/polen': '/es',
  '/pt/polen': '/pt',
  '/de/pollenflug': '/de',
  '/fr/pollens': '/fr',
  '/es/cambio-de-hora': '/es',
  '/pt/horario-de-verao': '/pt',
  '/de/zeitumstellung': '/de',
  '/fr/changement-heure': '/fr',
  '/es/heladas': '/es',
  '/pt/geadas': '/pt',
  '/de/frosttermine': '/de',
  '/fr/gelees': '/fr',
  '/eclipse-2027': '/eclipses',
  '/es/eclipse-2027': '/es/eclipses',
  '/pt/eclipse-2027': '/pt/eclipses',
  '/de/sonnenfinsternis-2027': '/de/finsternisse',
  '/fr/eclipse-2027': '/fr/eclipses',
  '/es/privacidad': '/es',
  '/es/condiciones': '/es',
  '/es/acerca-de': '/es',
  '/pt/privacidade': '/pt',
  '/pt/termos-de-uso': '/pt',
  '/pt/sobre': '/pt',
  '/de/datenschutz': '/de',
  '/de/nutzungsbedingungen': '/de',
  '/de/ueber-uns': '/de',
  '/fr/confidentialite': '/fr',
  '/fr/conditions-utilisation': '/fr',
  '/fr/a-propos': '/fr',
  '/meteor-showers': '/sky-tonight',
  '/eclipses': '/sky-tonight',
  '/planets': '/sky-tonight',
  '/seasons': '/sky-tonight',
  '/full-moons': '/sky-tonight',
  '/learn/magnitude': '/earthquakes',
  '/hurricane-history': '/hurricane-tracker',
  '/earthquake-history': '/earthquakes',
  '/largest-earthquakes': '/earthquakes',
  '/earthquakes-per-year': '/earthquakes',
  '/moon-calendar': '/sky-tonight',
  '/sunrise-sunset': '/sky-tonight',
  '/night-sky': '/sky-tonight',
  '/astronomy-calendar': '/sky-tonight',
  '/spacecraft': '/planets',
  '/how-long-to-get-to-mars': '/planets',
  '/escape-velocity-calculator': '/planets',
  '/es/terremotos': '/es',
  '/es/luna': '/es',
  '/es/eclipses': '/es',
  '/es/huracanes': '/es',
  '/fr/ouragans': '/fr',
  '/pt/eclipses': '/pt',
  '/de/finsternisse': '/de',
  '/fr/eclipses': '/fr',
  '/es/lluvias-de-estrellas': '/es',
  '/pt/chuvas-de-meteoros': '/pt',
  '/de/sternschnuppen': '/de',
  '/fr/etoiles-filantes': '/fr',
  '/pt/fases-da-lua': '/pt',
  '/de/mondphasen': '/de',
  '/fr/phases-de-la-lune': '/fr',
  '/es/auroras': '/es',
  '/pt/auroras': '/pt',
  '/de/polarlicht': '/de',
  '/fr/aurores': '/fr',
  '/pt/terremotos': '/pt',
  '/de/erdbeben': '/de',
  '/fr/seismes': '/fr',
  '/es/amanecer-y-atardecer': '/es',
  '/pt/nascer-e-por-do-sol': '/pt',
  '/de/sonnenaufgang': '/de',
  '/fr/lever-et-coucher-du-soleil': '/fr',
  '/es/calendario-lunar': '/es',
  '/pt/calendario-lunar': '/pt',
  '/de/mondkalender': '/de',
  '/fr/calendrier-lunaire': '/fr',
  // translation batches
  ...(await import('./batches/t09.mjs')).T09_PARENT,
  ...Object.fromEntries(['/es/el-sol-hoy', '/pt/o-sol-hoje', '/de/sonne-heute', '/fr/le-soleil-aujourdhui', '/es/amanecer-en-otros-planetas', '/pt/nascer-do-sol-em-outros-planetas', '/de/sonnenaufgang-auf-anderen-planeten', '/fr/lever-de-soleil-sur-d-autres-planetes', '/es/calculadora-telescopio', '/pt/calculadora-de-telescopio', '/de/teleskop-rechner', '/fr/calculateur-telescope', '/es/indice-de-explosividad-volcanica', '/pt/indice-de-explosividade-vulcanica', '/de/vulkanexplosivitaetsindex', '/fr/indice-d-explosivite-volcanique', '/es/placas-tectonicas', '/pt/placas-tectonicas', '/de/tektonische-platten', '/fr/plaques-tectoniques', '/es/indice-uv', '/pt/indice-uv', '/de/uv-index', '/fr/indice-uv', '/es/tsunamis', '/pt/tsunamis', '/de/tsunami', '/fr/tsunamis'].map((p) => [p, p.slice(0, 3)])), // t11
  ...(await import('./batches/x3.mjs')).X3_PARENT,
};
const parentOf = (path) => PARENT[path] ?? (/^\/(full-moons|es\/luna|pt\/fases-da-lua|de\/mondphasen|fr\/phases-de-la-lune)\/(january|february|march|april|may|june|july|august|september|october|november|december)$/.test(path) ? path.slice(0, path.lastIndexOf('/')) : undefined) ?? (/^\/((es\/lluvias-de-estrellas|pt\/chuvas-de-meteoros|de\/sternschnuppen|fr\/etoiles-filantes)|meteor-showers)\/[a-z-]+$/.test(path) ? path.slice(0, path.lastIndexOf('/')) : undefined) ?? (/^\/(es\/ciudades|pt\/cidades|de\/staedte|fr\/villes|es\/constelaciones|pt\/constelacoes|de\/sternbilder|fr\/constellations)$/.test(path) ? path.slice(0, 3) : undefined) ?? (/^\/(es\/ciudades|pt\/cidades|de\/staedte|fr\/villes|es\/constelaciones|pt\/constelacoes|de\/sternbilder|fr\/constellations)\//.test(path) ? path.slice(0, path.lastIndexOf('/')) : undefined) ?? (/^\/(es|pt)\/mes\/|^\/de\/monat\/|^\/fr\/mois\//.test(path) ? path.slice(0, 3) : undefined) ?? (/^\/(es|pt|fr)\/eclipses\/|^\/de\/finsternisse\//.test(path) ? path.slice(0, path.lastIndexOf('/')) : path.startsWith('/eclipses/') ? '/eclipses' : path.startsWith('/cities/') ? (path.split('/').length > 3 ? path.slice(0, path.lastIndexOf('/')) : '/cities') : path.startsWith('/constellations/') ? '/constellations' : path.startsWith('/blog/') ? '/blog' : undefined);
// Breadcrumb names are short, like the on-page trail; the long search title is for the <title> only.
const SHORT = { '/es': 'Inicio', '/pt': 'Início', '/de': 'Startseite', '/fr': 'Accueil', '/es/eclipses': 'Eclipses', '/pt/eclipses': 'Eclipses', '/de/finsternisse': 'Finsternisse', '/fr/eclipses': 'Éclipses', '/hurricane-tracker': 'Hurricanes', '/planets': 'Planets', '/sky-tonight': 'Sky', '/eclipses': 'Eclipses', '/earthquakes': 'Earthquakes', '/cities': 'Cities', ...(await import('./batches/x3.mjs')).X3_SHORT };
const titleOf = (path) => SHORT[path] ?? STATIC_ROUTES.find((x) => x.path === path)?.title.split(':')[0];
// Structured data (schema.org JSON-LD), one @graph per page, following Google's guidance:
// - every page: a WebPage (AboutPage, CollectionPage where that is what it is) tied to the WebSite by @id,
//   with its language, share image and breadcrumb trail (matching the on-page breadcrumbs);
// - home page: the WebSite and the Organization that publishes it, with its logo;
// - city pages: the Place they are about, with coordinates; eclipse pages: what they are about.
// Deliberately absent: Event (Google's event results are for bookable events at a venue), FAQPage and HowTo
// (Google shows these only for a few site types now), SearchAction (the sitelinks search box is retired), and
// any rating, review or Dataset markup, which would claim things the pages do not offer.
// tools/check-schema.mjs checks every page's markup at the end of the build.
const COLLECTIONS = new Set(['/eclipses', '/es/eclipses', '/pt/eclipses', '/de/finsternisse', '/fr/eclipses', '/cities', '/constellations', '/coverage', '/widgets', '/past-eclipses']);
const HOMES = new Set(['/', '/es', '/pt', '/de', '/fr']);
const jsonLd = (r) => {
  if (!site) return '';
  const loc = localeOfPath(r.path);
  const lang = LOCALES[loc].htmlLang;
  const url = `${site}${r.canonical ?? r.path}`;
  const orgId = `${site}/#organization`;
  const siteId = `${site}/#website`;
  const graph = [];
  if (r.path === '/') {
    graph.push(
      {
        '@type': 'Organization',
        '@id': orgId,
        name: SITE_NAME,
        url: `${site}/`,
        logo: { '@type': 'ImageObject', url: `${site}/icon-512.png`, width: 512, height: 512 },
      },
      {
        '@type': 'WebSite',
        '@id': siteId,
        name: SITE_NAME,
        url: `${site}/`,
        description: r.description,
        inLanguage: ['en', 'es', 'pt-BR', 'de', 'fr'],
        publisher: { '@id': orgId },
      },
    );
  }
  const crumbs = HOMES.has(r.path)
    ? null
    : {
        '@type': 'BreadcrumbList',
        '@id': `${url}#breadcrumb`,
        itemListElement: [
          ...(loc !== 'en' ? [] : [{ name: 'Home', path: '/' }]),
          ...(() => {
            // A grandparent too (eclipse page -> eclipses -> sky), so the trail matches the on-page breadcrumbs.
            const up = [parentOf(parentOf(r.path) ?? ''), parentOf(r.path)].filter((p) => p && titleOf(p));
            // Other languages: start at that language's home when no listed parent leads there (support, legal).
            const home = `/${loc}`;
            if (loc !== 'en' && !up.includes(home) && titleOf(home)) up.unshift(home);
            return up.map((p) => ({ name: titleOf(p), path: p }));
          })(),
          { name: r.title.split(/\s?:/)[0], path: r.canonical ?? r.path },
        ].map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.name, item: `${site}${c.path}` })),
      };
  const image = existsSync(resolve(dist, 'share', `${slugFor(r.path)}.png`))
    ? { '@type': 'ImageObject', url: `${site}/share/${slugFor(r.path)}.png`, width: 1200, height: 630 }
    : undefined;
  const isEclipse = /^\/((es|pt|fr)\/eclipses|de\/finsternisse|eclipses)\/\d{4}-\d{2}-\d{2}$/.test(r.path);
  graph.push({
    '@type': r.path === '/about' ? 'AboutPage' : COLLECTIONS.has(r.path) ? 'CollectionPage' : 'WebPage',
    '@id': `${url}#webpage`,
    url,
    name: r.title,
    description: r.description,
    inLanguage: lang,
    isPartOf: r.path === '/' ? { '@id': siteId } : { '@type': 'WebSite', '@id': siteId, name: SITE_NAME, url: `${site}/` },
    ...(r.path === '/' ? { publisher: { '@id': orgId } } : {}),
    ...(crumbs ? { breadcrumb: { '@id': crumbs['@id'] } } : {}),
    ...(image ? { primaryImageOfPage: image } : {}),
    ...(r.place
      ? { about: { '@type': 'Place', name: r.place.name, geo: { '@type': 'GeoCoordinates', latitude: r.place.lat, longitude: r.place.lon } } }
      : isEclipse
        ? { about: { '@type': 'Thing', name: r.title.split(/\s?:/)[0] } }
        : {}),
  });
  // Blog posts: the article itself, published by the site's organization.
  if (r.article) {
    graph.push({
      '@type': 'BlogPosting',
      '@id': `${url}#article`,
      headline: r.title,
      description: r.description,
      inLanguage: lang,
      datePublished: r.article.published,
      dateModified: r.article.modified,
      mainEntityOfPage: { '@id': `${url}#webpage` },
      author: { '@type': 'Organization', name: SITE_NAME, url: `${site}/` },
      publisher: { '@type': 'Organization', '@id': orgId, name: SITE_NAME, logo: { '@type': 'ImageObject', url: `${site}/icon-512.png` } },
      ...(image ? { image } : {}),
    });
  }
  if (crumbs) graph.push(crumbs);
  return `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c')}</script>`;
};

// Language versions of a page point at each other (hreflang), English as the default, from the one table of
// translations (web/src/i18n/twins.ts). Pages with no translation get no hreflang.
const hreflangLinks = (path) => {
  // Only languages open to search engines are listed (when indexing is off, all are, so the tags can be tested).
  const alt = Object.fromEntries(Object.entries(alternates(path)).filter(([l]) => !indexing || publicLangs.has(l)));
  // A hidden (noindex) language version carries no hreflang of its own.
  if (indexing && !isPublic(path)) return [];
  if (!site || Object.keys(alt).length < 2 || !alt.en) return [];
  const u = (p) => `${site}${p}`;
  const links = [];
  for (const [loc, p] of Object.entries(alt)) for (const h of LOCALES[loc].hreflang) links.push(`<link rel="alternate" hreflang="${h}" href="${u(p)}" />`);
  links.push(`<link rel="alternate" hreflang="x-default" href="${u(alt.en)}" />`);
  return links;
};
const ogLocales = (path) => {
  const alt = alternates(path);
  const own = localeOfPath(path);
  return [
    `<meta property="og:locale" content="${LOCALES[own].ogLocale}" />`,
    ...Object.keys(alt).filter((l) => l !== own).map((l) => `<meta property="og:locale:alternate" content="${LOCALES[l].ogLocale}" />`),
  ];
};

for (const r of STATIC_ROUTES) {
  const body = await render(r.path);
  const title = titleForRoute(r);
  const head = [
    robotsFor(r.path),
    ...(r.path === '/' ? verifyTags : []),
    `<title>${esc(title)}</title>`,
    `<meta name="description" content="${esc(r.description)}" />`,
    `<meta property="og:title" content="${esc(r.title)}" />`,
    `<meta property="og:description" content="${esc(r.description)}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="${esc(SITE_NAME)}" />`,
    site ? `<link rel="canonical" href="${site}${r.canonical ?? (r.path === '/' ? '/' : r.path)}" />` : '',
    site ? `<meta property="og:url" content="${site}${r.canonical ?? r.path}" />` : '',
    ...hreflangLinks(r.path),
    ...ogLocales(r.path),
    ...imageTags(r.path, `${r.title}: page title over a seismograph trace on chart paper`),
    jsonLd(r),
    `<meta name="twitter:title" content="${esc(r.title)}" />`,
    `<meta name="twitter:description" content="${esc(r.description)}" />`,
  ]
    .filter(Boolean)
    .join('\n    ');
  const htmlLang = LOCALES[localeOfPath(r.path)].htmlLang;
  let html = (htmlLang !== 'en' ? template.replace('<html lang="en">', `<html lang="${htmlLang}">`) : template)
    .replace(/<title>[\s\S]*?<\/title>/, '')
    .replace(/<meta\s+name="description"[\s\S]*?\/>/, '')
    .replace('</head>', `    ${head}\n  </head>`)
    .replace('<div id="root"></div>', `<div id="root">${body}</div>`);
  const file = r.path === '/' ? resolve(dist, 'index.html') : resolve(dist, `${r.path.slice(1)}.html`);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, html);
  console.log(`prerendered ${r.path} -> ${file.replace(dist, 'dist')} (${body.length} chars of HTML)`);
}

// Real 404s: Vercel serves dist/404.html, with status 404, for any address that is neither a built page nor one
// of the dynamic routes rewritten to the app shell in vercel.json. Never indexed, no canonical.
{
  const body = await render('/__no-such-page__');
  const html = template
    .replace(/<title>[\s\S]*?<\/title>/, '')
    .replace(/<meta\s+name="description"[\s\S]*?\/>/, '')
    .replace('</head>', `    <meta name="robots" content="noindex" />\n    <title>${esc(`Page not found | ${SITE_NAME}`)}</title>\n  </head>`)
    .replace('<div id="root"></div>', `<div id="root">${body}</div>`);
  writeFileSync(resolve(dist, '404.html'), html);
}

// Crawling stays allowed so search engines can read the noindex tags; a robots.txt block would hide them.
writeFileSync(resolve(dist, 'robots.txt'), `User-agent: *\nAllow: /\n${site && indexing ? `Sitemap: ${site}/sitemap.xml\n` : ''}`);
if (!indexing) console.log('SITE_INDEXING is not "on": every page is noindex and no sitemap is written.');
else console.log(`Open to search engines: ${[...publicLangs].join(', ')}. Other languages are noindex and out of the sitemap.`);
if (site && indexing) {
  const today = new Date().toISOString().slice(0, 10);
  // Each page lists its language versions too (the sitemap form of hreflang).
  const urls = STATIC_ROUTES.filter((r) => !r.canonical && isPublic(r.path)).map((r) => {
    const alt = hreflangLinks(r.path).map((l) => '\n    ' + l.replace('<link rel="alternate"', '<xhtml:link rel="alternate"'));
    return `  <url><loc>${site}${r.path}</loc><lastmod>${today}</lastmod>${alt.join('')}${alt.length ? '\n  ' : ''}</url>`;
  }).join('\n');
  writeFileSync(
    resolve(dist, 'sitemap.xml'),
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls}\n</urlset>\n`,
  );
  console.log(`sitemap.xml written for ${site}`);
} else if (!site) {
  console.log('No site URL: skipped sitemap.xml and canonical links.');
}
rmSync(ssrDir, { recursive: true, force: true });
