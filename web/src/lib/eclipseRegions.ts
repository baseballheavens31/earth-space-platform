/**
 * Where on Earth each listed eclipse can be seen, for the whole planet (the eclipse pages' city tables cover only
 * our 52 eclipse cities). Written in our own words from NASA's decade tables (eclipse.gsfc.nasa.gov, "Geographic
 * Region of Eclipse Visibility", Espenak) and checked against the Wikipedia article for each eclipse; central
 * paths list the countries the path crosses over land. Cross-checked with our own calculator for 6 Feb 2027
 * (Abidjan to Lagos are inside the ring at sunset).
 *
 * Covers every eclipse from 2027 to 2033; eclipseRegions.test.ts fails when the five-year list on /eclipses
 * reaches an eclipse that is not here, so add the next ones from the NASA tables before that (about early 2028).
 */
import type { Locale } from '../i18n/locales';
import { LOCALES } from '../i18n/locales';
import { REGION_WORDS, type RegionKey } from '../i18n/messages/eclipseRegions';

export type { RegionKey };

export interface EclipseRegion {
  /** UTC date of greatest eclipse, as in the page address. */
  date: string;
  body: 'solar' | 'lunar';
  /** NASA's type (2031-11-14 is hybrid in NASA's tables). */
  kind: 'total' | 'annular' | 'hybrid' | 'partial' | 'penumbral';
  /** Solar: where at least a partial eclipse is seen. Lunar: where the Moon is up for all or part of it. */
  seen: RegionKey[];
  /** Solar central eclipses: countries the path of totality or annularity crosses over land (ISO 3166 codes), in path order, and open sea it crosses. */
  path?: { land: string[]; sea?: RegionKey[] };
}

export const ECLIPSE_REGIONS: EclipseRegion[] = [
  { date: '2027-02-06', body: 'solar', kind: 'annular', seen: ['south-america', 'antarctica', 'west-africa', 'southern-africa'], path: { land: ['CL', 'AR', 'UY', 'BR', 'CI', 'GH', 'TG', 'BJ', 'NG'], sea: ['south-atlantic'] } },
  { date: '2027-02-20', body: 'lunar', kind: 'penumbral', seen: ['americas', 'europe', 'africa', 'asia'] },
  { date: '2027-07-18', body: 'lunar', kind: 'penumbral', seen: ['east-africa', 'asia', 'australia', 'pacific'] },
  { date: '2027-08-02', body: 'solar', kind: 'total', seen: ['europe', 'africa', 'middle-east', 'south-asia'], path: { land: ['ES', 'GI', 'MA', 'DZ', 'TN', 'LY', 'EG', 'SA', 'YE', 'SO'] } },
  { date: '2027-08-17', body: 'lunar', kind: 'penumbral', seen: ['pacific', 'americas'] },
  { date: '2028-01-12', body: 'lunar', kind: 'partial', seen: ['americas', 'europe', 'africa'] },
  { date: '2028-01-26', body: 'solar', kind: 'annular', seen: ['eastern-north-america', 'central-america', 'caribbean', 'northern-south-america', 'western-europe', 'northwest-africa'], path: { land: ['EC', 'PE', 'BR', 'SR', 'GF', 'PT', 'MA', 'ES'], sea: ['north-atlantic'] } },
  { date: '2028-07-06', body: 'lunar', kind: 'partial', seen: ['europe', 'africa', 'asia', 'australia'] },
  { date: '2028-07-22', body: 'solar', kind: 'total', seen: ['southeast-asia', 'australia', 'new-zealand'], path: { land: ['AU', 'NZ'] } },
  { date: '2028-12-31', body: 'lunar', kind: 'total', seen: ['europe', 'africa', 'asia', 'australia', 'pacific'] },
  { date: '2029-01-14', body: 'solar', kind: 'partial', seen: ['north-america', 'central-america'] },
  { date: '2029-06-12', body: 'solar', kind: 'partial', seen: ['arctic', 'scandinavia', 'alaska', 'northern-canada', 'northern-asia'] },
  { date: '2029-06-26', body: 'lunar', kind: 'total', seen: ['americas', 'europe', 'africa', 'middle-east'] },
  { date: '2029-07-11', body: 'solar', kind: 'partial', seen: ['far-south-chile-argentina'] },
  { date: '2029-12-05', body: 'solar', kind: 'partial', seen: ['far-south-chile-argentina', 'antarctica'] },
  { date: '2029-12-20', body: 'lunar', kind: 'total', seen: ['americas', 'europe', 'africa', 'asia'] },
  { date: '2030-06-01', body: 'solar', kind: 'annular', seen: ['europe', 'north-africa', 'middle-east', 'asia', 'arctic', 'alaska', 'northern-canada'], path: { land: ['DZ', 'TN', 'LY', 'MT', 'GR', 'TR', 'BG', 'UA', 'RU', 'KZ', 'CN', 'JP'] } },
  { date: '2030-06-15', body: 'lunar', kind: 'partial', seen: ['europe', 'africa', 'asia', 'australia'] },
  { date: '2030-11-25', body: 'solar', kind: 'total', seen: ['southern-africa', 'central-africa', 'south-indian-ocean', 'southeast-asia', 'australia', 'antarctica'], path: { land: ['NA', 'BW', 'ZA', 'LS', 'AU'], sea: ['south-indian-ocean'] } },
  { date: '2030-12-09', body: 'lunar', kind: 'penumbral', seen: ['americas', 'europe', 'africa', 'asia'] },
  { date: '2031-05-07', body: 'lunar', kind: 'penumbral', seen: ['americas', 'europe', 'africa'] },
  { date: '2031-05-21', body: 'solar', kind: 'annular', seen: ['africa', 'middle-east', 'south-asia', 'southeast-asia', 'australia'], path: { land: ['AO', 'CD', 'ZM', 'MW', 'TZ', 'IN', 'LK', 'TH', 'MY', 'ID'] } },
  { date: '2031-06-05', body: 'lunar', kind: 'penumbral', seen: ['southeast-asia', 'australia', 'pacific'] },
  { date: '2031-10-30', body: 'lunar', kind: 'penumbral', seen: ['americas'] },
  { date: '2031-11-14', body: 'solar', kind: 'hybrid', seen: ['pacific', 'hawaii', 'southern-us', 'central-america', 'caribbean', 'northwest-south-america'], path: { land: ['PA'], sea: ['pacific'] } },
  { date: '2032-04-25', body: 'lunar', kind: 'total', seen: ['east-africa', 'asia', 'australia', 'pacific'] },
  { date: '2032-05-09', body: 'solar', kind: 'annular', seen: ['southern-south-america', 'southern-africa'], path: { land: [], sea: ['south-atlantic'] } },
  { date: '2032-10-18', body: 'lunar', kind: 'total', seen: ['africa', 'europe', 'asia', 'australia'] },
  { date: '2032-11-03', body: 'solar', kind: 'partial', seen: ['asia'] },
  { date: '2033-03-30', body: 'solar', kind: 'total', seen: ['north-america', 'russian-far-east'], path: { land: ['RU', 'US'] } },
  { date: '2033-04-14', body: 'lunar', kind: 'total', seen: ['europe', 'africa', 'asia', 'australia'] },
  { date: '2033-09-23', body: 'solar', kind: 'partial', seen: ['southern-south-america', 'antarctica'] },
  { date: '2033-10-08', body: 'lunar', kind: 'total', seen: ['asia', 'australia', 'pacific', 'americas'] },
];

const BY_DATE = new Map(ECLIPSE_REGIONS.map((r) => [r.date, r]));
export const eclipseRegion = (date: string): EclipseRegion | null => BY_DATE.get(date) ?? null;

/** English country names, kept by hand so the English page never changes with the browser's data. */
const COUNTRY_EN: Record<string, string> = {
  AO: 'Angola', AR: 'Argentina', AU: 'Australia', BG: 'Bulgaria', BJ: 'Benin', BR: 'Brazil (coast)', BW: 'Botswana',
  CD: 'DR Congo', CI: 'Côte d’Ivoire', CL: 'Chile', CN: 'China', DZ: 'Algeria', EC: 'Ecuador', EG: 'Egypt', ES: 'Spain',
  GF: 'French Guiana', GH: 'Ghana', GI: 'Gibraltar', GR: 'Greece', ID: 'Indonesia', IN: 'India', JP: 'Japan', KZ: 'Kazakhstan',
  LK: 'Sri Lanka', LS: 'Lesotho', LY: 'Libya', MA: 'Morocco', MT: 'Malta', MW: 'Malawi', MY: 'Malaysia', NA: 'Namibia',
  NG: 'Nigeria', NZ: 'New Zealand', PA: 'Panama', PE: 'Peru', PT: 'Portugal', RU: 'Russia', SA: 'Saudi Arabia', SO: 'Somalia',
  SR: 'Suriname', TG: 'Togo', TH: 'Thailand', TN: 'Tunisia', TR: 'Turkey', TZ: 'Tanzania', UA: 'Ukraine', US: 'the United States (Alaska)',
  UY: 'Uruguay', YE: 'Yemen', ZA: 'South Africa', ZM: 'Zambia',
};
/** Notes after a country's name where the path only touches part of it, in the other languages. */
const COUNTRY_NOTE: Partial<Record<string, Record<Exclude<Locale, 'en'>, string>>> = {
  BR: { es: ' (costa)', pt: ' (litoral)', de: ' (Küste)', fr: ' (côte)' },
  US: { es: ' (Alaska)', pt: ' (Alasca)', de: ' (Alaska)', fr: ' (Alaska)' },
};

const names = new Map<Locale, Intl.DisplayNames | null>();
export function countryIn(code: string, locale: Locale): string {
  if (locale === 'en') return COUNTRY_EN[code] ?? code;
  if (!names.has(locale)) {
    try {
      names.set(locale, new Intl.DisplayNames([LOCALES[locale].intl], { type: 'region' }));
    } catch {
      names.set(locale, null);
    }
  }
  return (names.get(locale)?.of(code) ?? COUNTRY_EN[code] ?? code) + (COUNTRY_NOTE[code]?.[locale] ?? '');
}

const lists = new Map<Locale, Intl.ListFormat>();
export function listIn(xs: string[], locale: Locale): string {
  let f = lists.get(locale);
  if (!f) lists.set(locale, (f = new Intl.ListFormat(LOCALES[locale].intl, { style: 'long', type: 'conjunction' })));
  return f.format(xs);
}

export interface RegionText {
  /** "Seen from" label and the list, e.g. "South America, Antarctica, West Africa and southern Africa". */
  seenLabel: string;
  seen: string;
  /** Central path, when there is one. */
  pathLabel: string | null;
  path: string | null;
  /** The list in a short form for a table cell. */
  short: string;
}

/** The region lines for one eclipse, in the page's language. */
export function regionText(r: EclipseRegion, locale: Locale): RegionText {
  const w = REGION_WORDS[locale];
  const seen = listIn(r.seen.map((k) => w.regions[k]), locale);
  let pathLabel: string | null = null;
  let path: string | null = null;
  if (r.path) {
    pathLabel = r.kind === 'total' ? w.pathTotal : r.kind === 'annular' ? w.pathAnnular : w.pathHybrid;
    const land = r.path.land.map((c) => countryIn(c, locale));
    const sea = (r.path.sea ?? []).map((k) => w.regions[k]);
    if (!land.length) pathLabel = '';
    path = land.length ? (sea.length ? w.landAndSea(listIn(land, locale), listIn(sea, locale)) : listIn(land, locale)) : w.seaOnly(listIn(sea, locale));
  }
  return { seenLabel: r.body === 'solar' ? w.seenSolar : w.seenLunar, seen, pathLabel, path, short: seen };
}
