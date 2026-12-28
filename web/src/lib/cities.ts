/**
 * Cities with their own Sun, Moon and sky page: every city of 1.5 million or more, US cities of 300,000 or more
 * and national capitals of 200,000 or more, from GeoNames (CC BY 4.0), built by tools/build-cities.cjs.
 */
import data from '../data/cities.json';

export interface City {
  slug: string;
  name: string;
  /** ISO 3166-1 alpha-2. */
  country: string;
  /** US state code, else null. */
  region: string | null;
  lat: number;
  lon: number;
  tz: string;
  pop: number;
  geonameId: number;
}

export const CITIES = data as City[];
const bySlug = new Map(CITIES.map((c) => [c.slug, c]));
export const cityBySlug = (slug: string): City | undefined => bySlug.get(slug);

const countryNames = (() => {
  try {
    return new Intl.DisplayNames(['en'], { type: 'region' });
  } catch {
    return null;
  }
})();
export const countryName = (code: string): string => countryNames?.of(code) ?? code;

/** URL slug of a country, from its English name: "united-states", "south-korea". The same in every language. */
const SLUG_OVERRIDES: Record<string, string> = {
  HK: 'hong-kong',
  MO: 'macao',
  MM: 'myanmar',
  CD: 'dr-congo',
  CG: 'republic-of-the-congo',
  PS: 'palestine',
};
export const countrySlug = (code: string): string =>
  SLUG_OVERRIDES[code] ??
  countryName(code)
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
/** Countries that have at least one city page, by ISO code. */
export const COUNTRY_CODES = [...new Set(CITIES.map((c) => c.country))];
const byCountrySlug = new Map(COUNTRY_CODES.map((c) => [countrySlug(c), c]));
export const countryBySlug = (slug: string): string | undefined => byCountrySlug.get(slug);
export const citiesIn = (code: string): City[] => CITIES.filter((c) => c.country === code);

/** "Portland, Oregon" style label: state code for the US, country elsewhere. */
export const cityLabel = (c: City): string =>
  c.country === 'US' && c.region ? `${c.name}, ${c.region}` : `${c.name}, ${countryName(c.country)}`;

/** URL parameters that open any place-based page on this city. */
export const cityQuery = (c: City): string =>
  new URLSearchParams({ lat: String(c.lat), lon: String(c.lon), name: c.name, tz: c.tz }).toString();

export function nearestCities(c: City, n: number): City[] {
  const d = (o: City) => {
    const dLat = ((o.lat - c.lat) * Math.PI) / 180;
    const dLon = ((o.lon - c.lon) * Math.PI) / 180;
    const a = Math.sin(dLat / 2) ** 2 + Math.cos((c.lat * Math.PI) / 180) * Math.cos((o.lat * Math.PI) / 180) * Math.sin(dLon / 2) ** 2;
    return Math.asin(Math.min(1, Math.sqrt(a)));
  };
  return CITIES.filter((o) => o !== c)
    .sort((a, b) => d(a) - d(b))
    .slice(0, n);
}

/** Page title for a city; aurora is only promised where it can realistically be seen (45° from the equator or more). */
export const cityTitle = (c: { name: string; lat: number }) =>
  Math.abs(c.lat) >= 45 ? `Sunrise, sunset, moon and aurora in ${c.name}` : `Sunrise, sunset and moon phase in ${c.name}`;
