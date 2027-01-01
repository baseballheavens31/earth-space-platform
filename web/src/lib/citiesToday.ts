/**
 * The /cities hub's table: sunrise, sunset and day length on one calendar day in the biggest cities, each in its
 * own time zone. The prerendered page carries the build day (shown with the table); the browser then works out
 * the visitor's own day.
 */
import { sunDay, type SunDay } from '@esi/core/sky';
import { CITIES, type City } from './cities';
import { localMidnight } from './localDate';

/** The biggest cities by population, at most `perCountry` from any one country, so the table spans the world. */
export function biggestCities(n = 20, perCountry = 2): City[] {
  const seen = new Map<string, number>();
  const out: City[] = [];
  for (const c of [...CITIES].sort((a, b) => b.pop - a.pop)) {
    const k = seen.get(c.country) ?? 0;
    if (k >= perCountry) continue;
    seen.set(c.country, k + 1);
    out.push(c);
    if (out.length === n) break;
  }
  return out;
}

/** "2027-01-01" for an instant, in a time zone (the visitor's own when `tz` is undefined). */
export const isoDay = (at: Date, tz?: string): string => new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit' }).format(at);

/** The Sun on calendar day `day` ("2027-01-01") in each city, from that city's own local midnight. */
export function sunOnDay(cities: City[], day: string): { c: City; s: SunDay }[] {
  const [y, m, d] = day.split('-').map(Number) as [number, number, number];
  return cities.map((c) => ({ c, s: sunDay(c.lat, c.lon, localMidnight(y, m, d, c.tz)) }));
}
