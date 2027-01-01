/**
 * Cities with their own Sun, Moon and sky page: every city of 600,000 or more, US cities of 250,000 or more,
 * national capitals of 100,000 or more and each country's largest cities, from GeoNames (CC BY 4.0), built by
 * tools/build-cities.cjs (the rules are in its header).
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

const nameCount = new Map<string, number>();
for (const c of CITIES) nameCount.set(c.name, (nameCount.get(c.name) ?? 0) + 1);
/** True when two or more cities share this name (Hamilton, Canada and Hamilton, New Zealand): titles then add the place. */
export const nameRepeats = (c: { name: string }): boolean => (nameCount.get(c.name) ?? 0) > 1;

/** Page title for a city; aurora is only promised where it can realistically be seen (45° from the equator or more). */
export function cityTitle(c: City): string {
  const name = nameRepeats(c) ? cityLabel(c) : c.name;
  return Math.abs(c.lat) >= 45 ? `Sunrise, sunset, moon and aurora in ${name}` : `Sunrise, sunset and moon phase in ${name}`;
}
