/**
 * Internal links for every page we want search engines to show (owner's linking rules, 28 Dec 2026).
 * Writes web/src/data/page-links/<lang>.json: for each page, a link to its parent (pages inside a
 * section) and a link to its language's homepage, each as [href, before, anchor, after].
 *
 * Rules applied here: homepage link words describe the whole site; parent link words describe the parent;
 * each phrase is used at most 6 times (parent) or 15 times (homepage) per language; every sentence differs.
 * Run: npx tsx tools/build-page-links.ts (also run by `npm run build`).
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { STATIC_ROUTES } from '../web/src/lib/allRoutes';
import { CITIES, cityBySlug, citiesIn, COUNTRY_CODES, countryBySlug, type City } from '../web/src/lib/cities';
import { constellations } from '../web/src/lib/constellations';
import { cityNameIn, countryIn } from '../web/src/i18n/cityLocale';
import { conName } from '../web/src/i18n/constellationLocale';
import { CITY_MESSAGES } from '../web/src/i18n/messages/city';
import { LOCALES, type Locale } from '../web/src/i18n/locales';
import { SUPPORT_MESSAGES } from '../web/src/i18n/messages/support';
import { meteorBase, showerBySlug } from '../web/src/lib/meteorShowerPages';
import { fullMoonBase, monthOfSlug } from '../web/src/lib/fullMoonPages';
import { showerName } from '../web/src/i18n/messages/meteors';
import { POSTS, postBySlug } from '../web/src/lib/blog';

/** Pages kept out of search for now (see docs/serp-audit.md), so they get no links (rule 6). */
export const HELD = new Set(['/tide-times', '/es/mareas', '/pt/tabua-de-mares', '/de/gezeiten', '/fr/horaires-des-marees']);
export const PARENT_CAP = 6;
export const HOME_CAP = 15;

type Link = [href: string, before: string, anchor: string, after: string];
export type PageLinks = { p?: Link; h: Link };

const langOf = (path: string): Locale => {
  const m = /^\/(es|pt|de|fr)(\/|$)/.exec(path);
  return (m?.[1] as Locale) ?? 'en';
};
const homeOf = (l: Locale) => (l === 'en' ? '/' : `/${l}`);

// ---- Homepage link words: three of the site's subjects, so they describe the whole site.
const SUBJECTS: Record<Locale, string[]> = {
  en: [
    'earthquakes',
    'volcanoes',
    'hurricanes',
    'wildfires',
    'the weather',
    'air quality',
    'the northern lights',
    'eclipses',
    'the Moon',
    'the planets',
    'the night sky',
    'satellites',
    'space weather',
    'the tides',
    'climate',
  ],
  es: [
    'terremotos',
    'volcanes',
    'huracanes',
    'incendios forestales',
    'el tiempo',
    'la calidad del aire',
    'auroras',
    'eclipses',
    'la Luna',
    'los planetas',
    'el cielo nocturno',
    'satélites',
    'el clima espacial',
    'mareas',
    'el clima',
  ],
  pt: [
    'terremotos',
    'vulcões',
    'furacões',
    'incêndios florestais',
    'o tempo',
    'a qualidade do ar',
    'auroras',
    'eclipses',
    'a Lua',
    'os planetas',
    'o céu noturno',
    'satélites',
    'o clima espacial',
    'marés',
    'o clima',
  ],
  // Dative after "zu" and "mit".
  de: [
    'Erdbeben',
    'Vulkanen',
    'Hurrikanen',
    'Waldbränden',
    'Wetter',
    'Luftqualität',
    'Polarlicht',
    'Finsternissen',
    'Mond',
    'Planeten',
    'Nachthimmel',
    'Satelliten',
    'Weltraumwetter',
    'Gezeiten',
    'Klima',
  ],
  fr: [
    'les séismes',
    'les volcans',
    'les ouragans',
    'les feux de forêt',
    'la météo',
    'la qualité de l’air',
    'les aurores',
    'les éclipses',
    'la Lune',
    'les planètes',
    'le ciel nocturne',
    'les satellites',
    'la météo spatiale',
    'les marées',
    'le climat',
  ],
};
const HOME_SHAPES: Record<Locale, ((a: string, b: string, c: string) => string)[]> = {
  en: [
    (a, b, c) => `live data on ${a}, ${b} and ${c}`,
    (a, b, c) => `guides to ${a}, ${b}, ${c} and more`,
    (a, b, c) => `everything from ${a} to ${b} and ${c}`,
  ],
  es: [
    (a, b, c) => `datos en directo sobre ${a}, ${b} y ${c}`,
    (a, b, c) => `información sobre ${a}, ${b}, ${c} y mucho más`,
    (a, b, c) => `guías sobre ${a}, ${b}, ${c} y más`,
  ],
  pt: [
    (a, b, c) => `dados ao vivo sobre ${a}, ${b} e ${c}`,
    (a, b, c) => `informações sobre ${a}, ${b}, ${c} e muito mais`,
    (a, b, c) => `guias sobre ${a}, ${b}, ${c} e mais`,
  ],
  de: [
    (a, b, c) => `Live-Daten zu ${a}, ${b} und ${c}`,
    (a, b, c) => `Infos zu ${a}, ${b}, ${c} und vielem mehr`,
    (a, b, c) => `Seiten zu ${a}, ${b}, ${c} und mehr`,
  ],
  fr: [
    (a, b, c) => `des données en direct sur ${a}, ${b} et ${c}`,
    (a, b, c) => `tout sur ${a}, ${b}, ${c} et plus encore`,
    (a, b, c) => `des pages sur ${a}, ${b}, ${c} et bien plus`,
  ],
};
/** Sentences around the homepage link, in turn, so that pages next to each other read differently. The page's own
 * title is in each one, which keeps every sentence unique even where an anchor is used twice. */
const HOME_SENTENCES: Record<Locale, ((title: string) => [string, string])[]> = {
  en: [
    (t) => [`“${t}” is one of the pages on a site with `, '.'],
    (t) => [`Beyond “${t}”, Planetary Now has `, '.'],
    (t) => [`After “${t}”, explore the rest of the site: `, '.'],
    (t) => [`Alongside “${t}”, you will find `, ' here.'],
  ],
  es: [
    (t) => [`«${t}» es una de las páginas de un sitio con `, '.'],
    (t) => [`Además de «${t}», Planetary Now ofrece `, '.'],
    (t) => [`Después de «${t}», explora el resto del sitio: `, '.'],
    (t) => [`Junto a «${t}», aquí encontrarás `, '.'],
  ],
  pt: [
    (t) => [`“${t}” é uma das páginas de um site com `, '.'],
    (t) => [`Além de “${t}”, o Planetary Now tem `, '.'],
    (t) => [`Depois de “${t}”, explore o resto do site: `, '.'],
    (t) => [`Junto com “${t}”, aqui você encontra `, '.'],
  ],
  de: [
    (t) => [`„${t}“ ist eine von vielen Seiten mit `, '.'],
    (t) => [`Neben „${t}“ bietet Planetary Now `, '.'],
    (t) => [`Nach „${t}“ geht es weiter mit `, '.'],
    (t) => [`Außer „${t}“ finden Sie hier `, '.'],
  ],
  fr: [
    (t) => [`« ${t} » fait partie d’un site qui rassemble `, '.'],
    (t) => [`Au-delà de « ${t} », Planetary Now propose `, '.'],
    (t) => [`Après « ${t} », explorez le reste du site : `, '.'],
    (t) => [`En plus de « ${t} », vous trouverez ici `, '.'],
  ],
};
/** Every combination of three subjects in each shape, in a fixed order, handed out in turn. */
function homeAnchors(l: Locale): string[] {
  const s = SUBJECTS[l],
    out: string[] = [];
  for (let i = 0; i < s.length; i++)
    for (let j = i + 1; j < s.length; j++)
      for (let k = j + 1; k < s.length; k++) out.push(HOME_SHAPES[l][(i + j + k) % HOME_SHAPES[l].length]!(s[i]!, s[j]!, s[k]!));
  // Spread neighbouring pages across different subjects.
  return out.filter((_, n) => n % 7 === 0).concat(out.filter((_, n) => n % 7 !== 0));
}

// ---- Parent link words, by section. Each depends on the child page, so phrases stay unique and natural.
const T = {
  // The country is named so that cities with the same name (Tripoli, Barcelona, San Juan) never share a sentence.
  // A colon or brackets keep it out of grammar that would need an article (no Brasil, in den USA, au Canada).
  cityToCountry: {
    en: (city: string, many: boolean, country: string) =>
      many
        ? [`See how ${city} compares: `, `${country}, with ${city} and the country’s other cities`, '.']
        : [`See also `, `the country page for ${city} (${country}), with today’s sunrise and sunset`, '.'],
    es: (city: string, many: boolean, country: string) =>
      many
        ? [`Compara ${city}: `, `${country}, con ${city} y las demás ciudades del país`, '.']
        : [`Consulta también `, `la página del país de ${city} (${country}), con el sol de hoy`, '.'],
    pt: (city: string, many: boolean, country: string) =>
      many
        ? [`Compare ${city}: `, `${country}, com ${city} e as outras cidades do país`, '.']
        : [`Veja também `, `a página do país de ${city} (${country}), com o sol de hoje`, '.'],
    de: (city: string, many: boolean, country: string) =>
      many
        ? [`Vergleichen Sie ${city}: `, `${country}, mit ${city} und weiteren Städten des Landes`, '.']
        : [`Siehe auch `, `die Länderseite zu ${city} (${country}) mit der Sonne von heute`, '.'],
    fr: (city: string, many: boolean, country: string) =>
      many
        ? [`Comparez ${city} : `, `${country}, avec ${city} et les autres villes du pays`, '.']
        : [`Voir aussi `, `la page pays de ${city} (${country}), avec le soleil du jour`, '.'],
  },
  // The two nearest cities in other countries, so each country's sentence is its own and says something true.
  // Other languages keep the country in brackets, out of grammar that would need an article (en el Reino Unido).
  countryToList: {
    en: (n: number, x: string, y: string, country: string, k: number) =>
      [
        [`Outside ${country}, the nearest cities on our list are `, `${x} and ${y}, two of the ${n} cities we cover`, '.'],
        [`To compare ${country} with nearby places, see `, `the full list of ${n} cities, with ${x} and ${y}`, '.'],
        [`Beyond ${country}, the same times are worked out for `, `${x}, ${y} and every other city in our list of ${n}`, '.'],
      ][k % 3]!,
    es: (n: number, x: string, y: string, country: string, k: number) =>
      [
        [`Las ciudades más cercanas fuera de este país (${country}) son `, `${x} y ${y}, dos de las ${n} de nuestra lista`, '.'],
        [`Para comparar este país (${country}) con sus vecinos, consulta `, `la lista completa de ${n} ciudades, con ${x} y ${y}`, '.'],
        [`Más allá de este país (${country}), las mismas horas se calculan para `, `${x}, ${y} y el resto de nuestras ${n} ciudades`, '.'],
      ][k % 3]!,
    pt: (n: number, x: string, y: string, country: string, k: number) =>
      [
        [`As cidades mais próximas fora deste país (${country}) são `, `${x} e ${y}, duas das ${n} da nossa lista`, '.'],
        [`Para comparar este país (${country}) com os vizinhos, veja `, `a lista completa de ${n} cidades, com ${x} e ${y}`, '.'],
        [`Além deste país (${country}), os mesmos horários são calculados para `, `${x}, ${y} e as demais cidades da nossa lista de ${n}`, '.'],
      ][k % 3]!,
    de: (n: number, x: string, y: string, country: string, k: number) =>
      [
        [`Die nächsten Städte außerhalb dieses Landes (${country}) sind `, `${x} und ${y}, zwei unserer ${n} Städte`, '.'],
        [`Um dieses Land (${country}) mit seinen Nachbarn zu vergleichen, öffnen Sie `, `die ganze Liste mit ${n} Städten, darunter ${x} und ${y}`, '.'],
        [`Über dieses Land (${country}) hinaus berechnen wir dieselben Zeiten für `, `${x}, ${y} und alle anderen unserer ${n} Städte`, '.'],
      ][k % 3]!,
    fr: (n: number, x: string, y: string, country: string, k: number) =>
      [
        [`Hors de ce pays (${country}), les villes les plus proches sont `, `${x} et ${y}, deux des ${n} villes de notre liste`, '.'],
        [`Pour comparer ce pays (${country}) à ses voisins, ouvrez `, `la liste complète des ${n} villes, avec ${x} et ${y}`, '.'],
        [`Au-delà de ce pays (${country}), les mêmes horaires sont calculés pour `, `${x}, ${y} et toutes les autres villes de notre liste de ${n}`, '.'],
      ][k % 3]!,
  },
  constellationToList: {
    en: (name: string) => [`${name} has neighbours across the sky: see `, `all 88 constellations, ${name} among them`, '.'],
    es: (name: string) => [`${name} tiene vecinas por todo el cielo: consulta `, `las 88 constelaciones, ${name} entre ellas`, '.'],
    pt: (name: string) => [`${name} tem vizinhas por todo o céu: veja `, `as 88 constelações, entre elas ${name}`, '.'],
    de: (name: string) => [`${name} hat Nachbarn am ganzen Himmel: Sehen Sie `, `alle 88 Sternbilder, darunter ${name}`, '.'],
    fr: (name: string) => [`${name} a des voisines dans tout le ciel : voyez `, `les 88 constellations, dont ${name}`, '.'],
  },
  eclipseToList: {
    en: (d: string) => ['For the dates around it, see ', `every eclipse before and after ${d}`, '.'],
    es: (d: string) => ['Para las fechas cercanas, consulta ', `todos los eclipses antes y después del ${d}`, '.'],
    pt: (d: string) => ['Para as datas próximas, veja ', `todos os eclipses antes e depois de ${d}`, '.'],
    de: (d: string) => ['Für die Termine davor und danach siehe ', `alle Finsternisse vor und nach dem ${d}`, '.'],
    fr: (d: string) => ['Pour les dates voisines, voyez ', `toutes les éclipses avant et après le ${d}`, '.'],
  },
  showerToList: {
    en: (n: string) => [`The ${n} are one of ten major showers a year: see `, `every meteor shower of the year, ${n} included`, '.'],
    es: (n: string) => [
      `Las ${n} son una de las diez grandes lluvias del año: consulta `,
      `todas las lluvias de estrellas del año, ${n} incluidas`,
      '.',
    ],
    pt: (n: string) => [
      `As ${n} são uma das dez grandes chuvas do ano: veja `,
      `todas as chuvas de meteoros do ano, incluindo as ${n}`,
      '.',
    ],
    de: (n: string) => [
      `Die ${n} sind einer von zehn großen Strömen im Jahr: Sehen Sie `,
      `alle Sternschnuppenströme des Jahres, die ${n} eingeschlossen`,
      '.',
    ],
    fr: (n: string) => [
      `Les ${n} sont l’un des dix grands essaims de l’année : voyez `,
      `toutes les pluies d’étoiles filantes de l’année, dont les ${n}`,
      '.',
    ],
  },
  moonToCalendar: {
    en: (m: string) => [
      `For the full moons either side of ${m}, open `,
      `the full moon calendar for the next twelve months, ${m} included`,
      '.',
    ],
    es: (m: string) => [
      `Para ver las lunas llenas antes y después de ${m}, abre `,
      `las fases de la Luna de los próximos meses, ${m} incluido`,
      '.',
    ],
    pt: (m: string) => [`Para as luas cheias antes e depois de ${m}, abra `, `as fases da Lua dos próximos meses, incluindo ${m}`, '.'],
    de: (m: string) => [
      `Für die Vollmonde vor und nach dem ${m} öffnen Sie `,
      `die Mondphasen der kommenden Monate, den ${m} eingeschlossen`,
      '.',
    ],
    fr: (m: string) => [
      `Pour les pleines lunes autour du mois ${/^[aeiouâéèêîôh]/i.test(m) ? 'd’' : 'de '}${m}, ouvrez `,
      `les phases de la Lune des prochains mois, ${m} compris`,
      '.',
    ],
  },
  learnToHub: {
    en: (t: string) => [`${t} is one of several explainers: see `, 'the full set of plain-language science guides', '.'],
  },
} as const;

/** English country names that read with "the" (as on the country pages). */
const WITH_THE = new Set(['AE', 'BS', 'CF', 'DO', 'GB', 'NL', 'PH', 'US']);
const km = (a: { lat: number; lon: number }, b: { lat: number; lon: number }) => {
  const r = Math.PI / 180;
  const h = Math.sin(((b.lat - a.lat) * r) / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(((b.lon - a.lon) * r) / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(h));
};
/** The nearest city in another country to a country's biggest city, and the nearest after it in a third country. */
function nearestAbroad(code: string): [City, City] {
  const home = [...citiesIn(code)].sort((a, b) => b.pop - a.pop)[0]!;
  const abroad = CITIES.filter((c) => c.country !== code).sort((a, b) => km(home, a) - km(home, b));
  const x = abroad[0]!;
  return [x, abroad.find((c) => c.country !== x.country) ?? abroad[1]!];
}

const CON_BY_SLUG = new Map(constellations().map((c) => [c.slug, c]));
const CON_BASES: Record<Locale, string> = {
  en: '/constellations',
  es: '/es/constelaciones',
  pt: '/pt/constelacoes',
  de: '/de/sternbilder',
  fr: '/fr/constellations',
};
const ECL_BASES: Record<Locale, string> = {
  en: '/eclipses',
  es: '/es/eclipses',
  pt: '/pt/eclipses',
  de: '/de/finsternisse',
  fr: '/fr/eclipses',
};

function parentLink(path: string, l: Locale, title: string, routes: Set<string>): Link | undefined {
  const cityBase = CITY_MESSAGES[l].base;
  if (path.startsWith(`${cityBase}/`)) {
    const rest = path.slice(cityBase.length + 1).split('/');
    if (rest.length === 2) {
      const c = cityBySlug(rest[1]!);
      if (!c) return undefined;
      const [b, a, e] = T.cityToCountry[l](cityNameIn(c, l), citiesIn(c.country).length > 1, countryIn(c.country, l));
      return [`${cityBase}/${rest[0]}`, b, a, e];
    }
    const code = countryBySlug(rest[0]!);
    if (!code) return undefined;
    const [x, y] = nearestAbroad(code);
    const name = l === 'en' && WITH_THE.has(code) ? `the ${countryIn(code, l)}` : countryIn(code, l);
    const [b, a, e] = T.countryToList[l](CITIES.length, cityNameIn(x, l), cityNameIn(y, l), name, COUNTRY_CODES.indexOf(code));
    return [cityBase, b, a, e];
  }
  if (path.startsWith(`${CON_BASES[l]}/`)) {
    const c = CON_BY_SLUG.get(path.slice(CON_BASES[l].length + 1));
    if (!c) return undefined;
    // Latin names in English: two constellations are both called "Compass" in English.
    const [b, a, e] = T.constellationToList[l](l === 'en' ? c.latin : conName(c, l));
    return [CON_BASES[l], b, a, e];
  }
  if (path.startsWith(`${ECL_BASES[l]}/`) && routes.has(ECL_BASES[l])) {
    const iso = path.slice(ECL_BASES[l].length + 1);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return undefined;
    const d = new Intl.DateTimeFormat(l === 'en' ? 'en-US' : LOCALES[l].intl, {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      timeZone: 'UTC',
    }).format(new Date(`${iso}T12:00:00Z`));
    const [b, a, e] = T.eclipseToList[l](d);
    return [ECL_BASES[l], b, a, e];
  }
  if (l === 'en' && path.startsWith('/blog/') && routes.has('/blog')) {
    const post = postBySlug(path.slice('/blog/'.length));
    if (!post) return undefined;
    // Four wordings in turn, each sentence naming its own post, so no phrase passes the cap.
    const i = POSTS.indexOf(post) % 4;
    const q = post.h1.replace(/[?.]$/, '');
    const forms: [string, string, string][] = [
      [`After "${q}", find more plain answers on the `, 'Planetary Now blog', '.'],
      [`This explainer on ${post.topic.toLowerCase()} is one of many: browse `, 'all our sky and weather explainers', '.'],
      [`Questions like "${q}" are answered one at a time; see `, 'the full list of blog posts', ' for the rest.'],
      [`For more ${post.topic.toLowerCase()} questions answered in plain language, visit `, 'the blog', '.'],
    ];
    const [b, a, e] = forms[i]!;
    return ['/blog', b, a, e];
  }
  const mBase = meteorBase(l);
  if (path.startsWith(`${mBase}/`) && routes.has(mBase)) {
    const sh = showerBySlug(path.slice(mBase.length + 1));
    if (!sh) return undefined;
    const [b, a, e] = T.showerToList[l](showerName(sh.name, l));
    return [mBase, b, a, e];
  }
  const fBase = fullMoonBase(l);
  if (path.startsWith(`${fBase}/`) && routes.has(fBase)) {
    const k = monthOfSlug(path.slice(fBase.length + 1));
    if (k < 0) return undefined;
    const mn = new Intl.DateTimeFormat(l === 'en' ? 'en-US' : LOCALES[l].intl, { month: 'long', timeZone: 'UTC' }).format(
      new Date(Date.UTC(2001, k, 15)),
    );
    const [b, a, e] = T.moonToCalendar[l](mn);
    return [fBase, b, a, e];
  }
  if (l === 'en' && path.startsWith('/learn/') && routes.has('/learn')) {
    const [b, a, e] = T.learnToHub.en(title.split(':')[0]!.trim());
    return ['/learn', b, a, e];
  }
  return undefined;
}

export function buildPageLinks(): Record<Locale, Record<string, PageLinks>> {
  // The support page is built only when VITE_TIP_URL is set, which this script cannot see; give it links anyway.
  const all = [...STATIC_ROUTES];
  for (const l of ['en', 'es', 'pt', 'de', 'fr'] as Locale[])
    if (!all.some((r) => r.path === SUPPORT_MESSAGES[l].path))
      all.push({ path: SUPPORT_MESSAGES[l].path, title: SUPPORT_MESSAGES[l].metaTitle, description: '' });
  const routes = new Set(all.map((r) => r.path));
  const out = { en: {}, es: {}, pt: {}, de: {}, fr: {} } as Record<Locale, Record<string, PageLinks>>;
  const pool = Object.fromEntries((['en', 'es', 'pt', 'de', 'fr'] as Locale[]).map((l) => [l, homeAnchors(l)])) as Record<Locale, string[]>;
  const used = Object.fromEntries((['en', 'es', 'pt', 'de', 'fr'] as Locale[]).map((l) => [l, 0])) as Record<Locale, number>;
  const pages = all
    .filter((r) => !HELD.has(r.path) && !/^\/(es|pt|de|fr)?$/.test(r.path) && r.path !== '/')
    .sort((a, b) => a.path.localeCompare(b.path));
  for (const r of pages) {
    const l = langOf(r.path);
    const title = r.title.replace(/\s*\|\s*Planetary Now$/, '');
    const p = parentLink(r.path, l, title, routes);
    // One anchor per page in turn: with hundreds of combinations each is used once or twice, far under the cap.
    const anchor = pool[l][used[l]++ % pool[l].length]!;
    const shapes = HOME_SENTENCES[l];
    const [before, after] = shapes[(used[l] - 1) % shapes.length]!(title);
    out[l][r.path] = { ...(p ? { p } : {}), h: [homeOf(l), before, anchor, after] };
  }
  return out;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const dir = join(dirname(fileURLToPath(import.meta.url)), '../web/src/data/page-links');
  mkdirSync(dir, { recursive: true });
  const all = buildPageLinks();
  for (const [l, m] of Object.entries(all)) writeFileSync(join(dir, `${l}.json`), JSON.stringify(m));
  console.log(
    Object.entries(all)
      .map(([l, m]) => `${l}: ${Object.keys(m).length} pages`)
      .join(', '),
  );
}
