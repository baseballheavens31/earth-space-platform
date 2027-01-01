/**
 * Which pages are translations of each other. This one table drives hreflang, canonical twins, the sitemap's
 * alternates and the language switch, so they cannot disagree. A page is listed only once its translation is
 * complete and reviewed: listing it is what makes it public in that language.
 *
 * Translated addresses are permanent once live (renaming one needs a permanent redirect).
 */
import { LOCALE_LIST, localeOfPath, type Locale } from './locales';
import { T12_TWINS } from './batches/t12';
import { T09_TWINS } from './batches/t09';
import { T10_TWINS } from './batches/t10';
// translation batches
import { T14_TWINS } from './batches/t14';
import { T13_TWINS } from './batches/t13';
import { T08_TWINS } from './batches/t08';
import { T11_TWINS } from './batches/t11';
import { T07_TWINS } from './batches/t07';
import { T06_TWINS } from './batches/t06';
import { T04_TWINS } from './batches/t04';
import { T02_TWINS } from './batches/t02';
import { T05_TWINS } from './batches/t05';
import { T03_TWINS } from './batches/t03';
import { T01_TWINS } from './batches/t01';

type Twin = Partial<Record<Locale, string>> & { en: string };

/** Eclipse list in each language; each eclipse's own page is this plus /<date>. */
export const ECLIPSES: Twin = { en: '/eclipses', es: '/es/eclipses', pt: '/pt/eclipses', de: '/de/finsternisse', fr: '/fr/eclipses' };

/** Fixed pages. */
export const TWINS: Twin[] = [
  { en: '/', es: '/es', pt: '/pt', de: '/de', fr: '/fr' },
  { en: '/privacy', es: '/es/privacidad', pt: '/pt/privacidade', de: '/de/datenschutz', fr: '/fr/confidentialite' },
  { en: '/terms', es: '/es/condiciones', pt: '/pt/termos-de-uso', de: '/de/nutzungsbedingungen', fr: '/fr/conditions-utilisation' },
  { en: '/about', es: '/es/acerca-de', pt: '/pt/sobre', de: '/de/ueber-uns', fr: '/fr/a-propos' },
  { en: '/eclipse-2027', es: '/es/eclipse-2027', pt: '/pt/eclipse-2027', de: '/de/sonnenfinsternis-2027', fr: '/fr/eclipse-2027' },
  { en: '/frost-dates', es: '/es/heladas', pt: '/pt/geadas', de: '/de/frosttermine', fr: '/fr/gelees' },
  {
    en: '/daylight-saving-time',
    es: '/es/cambio-de-hora',
    pt: '/pt/horario-de-verao',
    de: '/de/zeitumstellung',
    fr: '/fr/changement-heure',
  },
  { en: '/pollen', es: '/es/polen', pt: '/pt/polen', de: '/de/pollenflug', fr: '/fr/pollens' },
  {
    en: '/moon-phase-today',
    es: '/es/fase-lunar-hoy',
    pt: '/pt/fase-da-lua-hoje',
    de: '/de/mondphase-heute',
    fr: '/fr/phase-de-la-lune-aujourdhui',
  },
  { en: '/tide-times', es: '/es/mareas', pt: '/pt/tabua-de-mares', de: '/de/gezeiten', fr: '/fr/horaires-des-marees' },
  { en: '/world-air-quality', es: '/es/calidad-del-aire', pt: '/pt/qualidade-do-ar', de: '/de/luftqualitaet', fr: '/fr/qualite-de-l-air' },
  { en: '/world-weather', es: '/es/el-tiempo', pt: '/pt/previsao-do-tempo', de: '/de/wetter', fr: '/fr/meteo' },
  {
    en: '/best-time-to-visit',
    es: '/es/mejor-epoca-para-viajar',
    pt: '/pt/melhor-epoca-para-viajar',
    de: '/de/beste-reisezeit',
    fr: '/fr/meilleure-periode-pour-partir',
  },
  {
    en: '/white-christmas-odds',
    es: '/es/probabilidad-de-nieve-en-navidad',
    pt: '/pt/chance-de-neve-no-natal',
    de: '/de/weisse-weihnachten-wahrscheinlichkeit',
    fr: '/fr/noel-blanc-probabilite',
  },
  {
    en: '/rainbow-forecast',
    es: '/es/prevision-arcoiris',
    pt: '/pt/previsao-arco-iris',
    de: '/de/regenbogen-vorhersage',
    fr: '/fr/prevision-arc-en-ciel',
  },
  {
    en: '/thunder-distance',
    es: '/es/distancia-de-una-tormenta',
    pt: '/pt/distancia-do-trovao',
    de: '/de/gewitter-entfernung',
    fr: '/fr/distance-orage',
  },
  {
    en: '/feels-like-temperature',
    es: '/es/sensacion-termica',
    pt: '/pt/sensacao-termica',
    de: '/de/gefuehlte-temperatur',
    fr: '/fr/temperature-ressentie',
  },
  {
    en: '/laundry-drying-forecast',
    es: '/es/tender-la-ropa',
    pt: '/pt/secar-roupa-no-varal',
    de: '/de/waesche-trocknen-wetter',
    fr: '/fr/secher-le-linge-dehors',
  },
  {
    en: '/sea-temperature',
    es: '/es/temperatura-del-mar',
    pt: '/pt/temperatura-do-mar',
    de: '/de/wassertemperatur-meer',
    fr: '/fr/temperature-de-la-mer',
  },
  {
    en: '/whats-that-light',
    es: '/es/que-es-esa-luz-en-el-cielo',
    pt: '/pt/que-luz-e-essa-no-ceu',
    de: '/de/was-ist-das-licht-am-himmel',
    fr: '/fr/quelle-est-cette-lumiere-dans-le-ciel',
  },
  {
    en: '/moonrise-moonset',
    es: '/es/salida-y-puesta-de-la-luna',
    pt: '/pt/nascer-e-por-da-lua',
    de: '/de/mondaufgang',
    fr: '/fr/lever-et-coucher-de-la-lune',
  },
  {
    en: '/sunset-forecast',
    es: '/es/prevision-atardecer',
    pt: '/pt/previsao-por-do-sol',
    de: '/de/sonnenuntergang-vorhersage',
    fr: '/fr/prevision-coucher-soleil',
  },
  {
    en: '/natural-hazard-risk',
    es: '/es/riesgo-desastres-naturales',
    pt: '/pt/risco-desastres-naturais',
    de: '/de/naturgefahren-usa',
    fr: '/fr/risques-naturels-usa',
  },
  {
    en: '/how-has-my-climate-changed',
    es: '/es/cambio-climatico-local',
    pt: '/pt/mudanca-climatica-local',
    de: '/de/klimawandel-vor-ort',
    fr: '/fr/climat-local',
  },
  { en: '/cities', es: '/es/ciudades', pt: '/pt/cidades', de: '/de/staedte', fr: '/fr/villes' },
  { en: '/constellations', es: '/es/constelaciones', pt: '/pt/constelacoes', de: '/de/sternbilder', fr: '/fr/constellations' },
  { en: '/earthquakes', es: '/es/terremotos', pt: '/pt/terremotos', de: '/de/erdbeben', fr: '/fr/seismes' },
  { en: '/full-moons', es: '/es/luna', pt: '/pt/fases-da-lua', de: '/de/mondphasen', fr: '/fr/phases-de-la-lune' },
  ECLIPSES,
  { en: '/hurricane-tracker', es: '/es/huracanes', fr: '/fr/ouragans' },
  { en: '/aurora-forecast', es: '/es/auroras', pt: '/pt/auroras', de: '/de/polarlicht', fr: '/fr/aurores' },
  { en: '/moon-calendar', es: '/es/calendario-lunar', pt: '/pt/calendario-lunar', de: '/de/mondkalender', fr: '/fr/calendrier-lunaire' },
  {
    en: '/sunrise-sunset',
    es: '/es/amanecer-y-atardecer',
    pt: '/pt/nascer-e-por-do-sol',
    de: '/de/sonnenaufgang',
    fr: '/fr/lever-et-coucher-du-soleil',
  },
  {
    en: '/meteor-showers',
    es: '/es/lluvias-de-estrellas',
    pt: '/pt/chuvas-de-meteoros',
    de: '/de/sternschnuppen',
    fr: '/fr/etoiles-filantes',
  },
  // translation batches
  ...T14_TWINS,
  ...T13_TWINS,
  ...T12_TWINS,
  ...T09_TWINS,
  ...T10_TWINS,
  ...T08_TWINS,
  ...T11_TWINS,
  ...T07_TWINS,
  ...T06_TWINS,
  ...T04_TWINS,
  ...T02_TWINS,
  ...T05_TWINS,
  ...T03_TWINS,
  ...T01_TWINS,
];

/** Families of generated pages: the same slug after a translated base. */
export const CITY_PAGES: Twin = { en: '/cities', es: '/es/ciudades', pt: '/pt/cidades', de: '/de/staedte', fr: '/fr/villes' };
export const CONSTELLATION_PAGES: Twin = {
  en: '/constellations',
  es: '/es/constelaciones',
  pt: '/pt/constelacoes',
  de: '/de/sternbilder',
  fr: '/fr/constellations',
};
export const MONTHS: Twin = { en: '/month', es: '/es/mes', pt: '/pt/mes', de: '/de/monat', fr: '/fr/mois' };
export const PATTERN_TWINS: { base: Twin; slug: RegExp }[] = [
  { base: ECLIPSES, slug: /^\d{4}-\d{2}-\d{2}$/ },
  { base: MONTHS, slug: /^\d{4}-\d{2}$/ },
  { base: CITY_PAGES, slug: /^[a-z0-9-]+(\/[a-z0-9-]+)?$/ },
  { base: CONSTELLATION_PAGES, slug: /^[a-z0-9-]+$/ },
  {
    base: {
      en: '/meteor-showers',
      es: '/es/lluvias-de-estrellas',
      pt: '/pt/chuvas-de-meteoros',
      de: '/de/sternschnuppen',
      fr: '/fr/etoiles-filantes',
    },
    slug: /^(quadrantids|lyrids|eta-aquariids|southern-delta-aquariids|perseids|draconids|orionids|leonids|geminids|ursids)$/,
  },
  {
    base: { en: '/full-moons', es: '/es/luna', pt: '/pt/fases-da-lua', de: '/de/mondphasen', fr: '/fr/phases-de-la-lune' },
    slug: /^(january|february|march|april|may|june|july|august|september|october|november|december)$/,
  },
];

/** Every language version of a page, itself included; just the page itself when it has no translation. */
export function alternates(path: string): Partial<Record<Locale, string>> {
  const fixed = TWINS.find((t) => LOCALE_LIST.some((l) => t[l] === path));
  if (fixed) return { ...fixed };
  for (const { base, slug } of PATTERN_TWINS) {
    for (const l of LOCALE_LIST) {
      const b = base[l];
      if (!b || !path.startsWith(`${b}/`)) continue;
      const rest = path.slice(b.length + 1);
      if (!slug.test(rest)) continue;
      const out: Partial<Record<Locale, string>> = {};
      for (const k of LOCALE_LIST) if (base[k]) out[k] = `${base[k]}/${rest}`;
      return out;
    }
  }
  return { [localeOfPath(path)]: path };
}

/** The page in another language, or null when it has not been translated. */
export const twinFor = (path: string, locale: Locale): string | null => alternates(path)[locale] ?? null;

/** Address of the eclipse list in a language (each eclipse page is this plus /<date>). */
export const eclipseBase = (locale: Locale): string => ECLIPSES[locale] ?? ECLIPSES.en;
