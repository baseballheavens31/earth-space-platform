/** Questions about daylight and clocks across one country's cities, worked out from the cities on its page. */
import type { Faq } from './faqs';
import { dayLengthRange, zoneName, zoneYearWords } from './citySky';

interface CityLike {
  name: string;
  lat: number;
  lon: number;
  tz: string;
  pop: number;
}

const hm = (min: number) => {
  const r = Math.round(min);
  return `${Math.floor(r / 60)} hours ${r % 60} minutes`;
};
const list = (xs: string[]) => new Intl.ListFormat('en-GB', { style: 'long', type: 'conjunction' }).format(xs);
/** "Tokyo, Yokohama and Osaka" or "Tokyo, Yokohama, Osaka and 3 more". */
const some = (names: string[], max = 3) =>
  names.length <= max ? list(names) : `${names.slice(0, max).join(', ')} and ${names.length - max} more`;

const DONE = new Map<string, Faq[]>();
export function countryFaq(country: string, cities: CityLike[], year: number): Faq[] {
  const key = `${country}|${cities.length}|${year}`;
  const hit = DONE.get(key);
  if (hit) return hit;
  const out: Faq[] = [];
  if (cities.length >= 2) {
    const r = cities.map((c) => ({ c, ...dayLengthRange(c.lat, c.lon, c.tz, year) }));
    const longest = r.reduce((a, b) => (b.long > a.long ? b : a));
    const shortest = r.reduce((a, b) => (b.short < a.short ? b : a));
    const even = r.reduce((a, b) => (b.long - b.short < a.long - a.short ? b : a));
    const season = (lat: number, long: boolean) => (lat >= 0 === long ? 'June' : 'December');
    out.push({
      q: `Which city in ${country} has the longest days?`,
      a:
        `Of the ${cities.length} cities on this page, ${longest.c.name} has the longest day of ${year}: ${hm(longest.long)} of daylight around the ${season(longest.c.lat, true)} solstice. ` +
        (shortest.c === longest.c
          ? `It also has the shortest, ${hm(shortest.short)} around the ${season(shortest.c.lat, false)} solstice, because it is the farthest from the equator.`
          : `${shortest.c.name} has the shortest, ${hm(shortest.short)} around the ${season(shortest.c.lat, false)} solstice.`) +
        (even.c !== longest.c && even.c !== shortest.c
          ? ` Days change least in ${even.c.name}, nearest the equator: from ${hm(even.short)} to ${hm(even.long)} through the year.`
          : ''),
    });
  }
  // One part per clock, biggest cities first. Zones with the same time and the same changes (New York and
  // Detroit) are one clock.
  const clocks = new Map<string, CityLike[]>();
  for (const c of [...cities].sort((a, b) => b.pop - a.pop)) {
    const k = `${zoneName(c.tz, year)}: ${zoneYearWords(c.tz, year)}`;
    clocks.set(k, [...(clocks.get(k) ?? []), c]);
  }
  const parts = [...clocks.entries()].map(([k, cs]) => `${some(cs.map((c) => c.name))} ${cs.length === 1 ? 'is' : 'are'} on ${k}.`);
  const only = [...clocks.keys()][0]!;
  out.push({
    q: `What time zone is ${country} in?`,
    a:
      clocks.size === 1
        ? `${cities.length === 1 ? 'The city' : `All ${cities.length} cities`} on this page ${cities.length === 1 ? 'is' : 'are'} on ${only}.`
        : `The cities on this page keep ${clocks.size} different clocks. ${parts.join(' ')}`,
  });
  DONE.set(key, out);
  return out;
}
