/**
 * A time zone for a point given only by coordinates (?lat=&lon=, "use my location", typed coordinates), worked out
 * in the browser with no network call, so custom places stop showing times in the visitor's own zone.
 *
 * There is no time-zone map on the site, so the guess comes from data we already ship:
 * - the 989-city list (`data/cities.json`, GeoNames, each with its IANA zone), and
 * - the Natural Earth 1:110m land outline (`data/land-path.json`, public domain) to tell sea from land.
 *
 * Rules (checked leave-one-out on the city list itself, see tzFromCoords.test.ts):
 * 1. The nearest listed city is within CITY_KM and every city keeping a different clock is at least
 *    BORDER_RATIO times as far away: use that city's zone ('city'). In the leave-one-out check about 98% of
 *    these were right; the misses are cities just across a border (Batam/Singapore, Osh/Andijan).
 * 2. A city is within CITY_KM but another zone's city is nearly as close: the nearest city's zone, marked as a
 *    guess near a time-zone border ('border'), because about a third of these were wrong.
 * 3. No city within CITY_KM, on land: the nearest city's zone, marked as a guess ('far'). Far inland, the zone
 *    of a country usually reaches much further than one hour of longitude (western China keeps Beijing time),
 *    so the nearest city was right more often than longitude (70% against 55%).
 * 4. No city within CITY_KM, at sea (or on an island too small for the outline): nautical time from longitude,
 *    a whole-hour offset such as UTC+1 ('longitude'), always shown as approximate.
 * CITY_KM is 300 km: at that distance most points are still in the country of the nearest city; beyond it,
 * half the misses of the first rule would be another country's zone.
 *
 * A better answer needs a time-zone boundary map, e.g. the npm package `@photostructure/tz-lookup` (CC0-1.0),
 * which could replace `guessZone` behind the same `tzFromCoords` without changing any page.
 */

export type ZoneGuess = {
  /** IANA zone, or Etc/GMT±N for a longitude offset. Always one that Intl accepts. */
  tz: string;
  how: 'city' | 'border' | 'far' | 'longitude';
  /** The city whose zone was used (not for 'longitude'). */
  city?: string;
  km?: number;
};

export type CityTz = { name: string; lat: number; lon: number; tz: string };

export const CITY_KM = 300;
export const BORDER_RATIO = 2;

const rad = Math.PI / 180;
export function distanceKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const a = Math.sin(((lat2 - lat1) * rad) / 2) ** 2 + Math.cos(lat1 * rad) * Math.cos(lat2 * rad) * Math.sin(((lon2 - lon1) * rad) / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.min(1, Math.sqrt(a)));
}

function offsetMinutes(tz: string, t: number): number {
  const p = new Intl.DateTimeFormat('en-US', {
    timeZone: tz,
    hourCycle: 'h23',
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
    hour: 'numeric',
    minute: 'numeric',
  }).formatToParts(t);
  const g = (k: string) => Number(p.find((x) => x.type === k)?.value);
  return (Date.UTC(g('year'), g('month') - 1, g('day'), g('hour'), g('minute')) - Math.floor(t / 60000) * 60000) / 60000;
}

const clocks = new Map<string, string>();
/** Two zones "keep the same clock" when their UTC offsets agree in the middle of every month of the year. */
function clock(tz: string, year: number): string {
  const key = `${tz}|${year}`;
  let s = clocks.get(key);
  if (!s) {
    s = Array.from({ length: 12 }, (_, m) => offsetMinutes(tz, Date.UTC(year, m, 15, 12))).join(',');
    clocks.set(key, s);
  }
  return s;
}

/** Nautical time: whole hours from longitude, as Etc/GMT-N (the sign in these names is reversed: Etc/GMT-1 is UTC+1). */
export function longitudeZone(lon: number): string {
  const h = Math.max(-12, Math.min(12, Math.round(lon / 15)));
  return h === 0 ? 'Etc/GMT' : `Etc/GMT${h > 0 ? '-' : '+'}${Math.abs(h)}`;
}

/** "UTC+1", "UTC−3", "UTC" for a longitude zone. */
export function offsetName(tz: string): string {
  const m = /^Etc\/GMT(?:([+-])(\d+))?$/.exec(tz);
  if (!m) return tz;
  if (!m[1]) return 'UTC';
  return `UTC${m[1] === '-' ? '+' : '−'}${m[2]}`;
}

/** Even-odd test against an SVG path of M/L/Z commands in x = lon + 180, y = 90 − lat (the land outline). */
export function pointInPath(d: string, lat: number, lon: number): boolean {
  const x = lon + 180;
  const y = 90 - lat;
  let inside = false;
  for (const ring of d.split(/[Mm]/)) {
    const n = ring.replace(/[LlZz]/g, ' ').trim().split(/[\s,]+/).map(Number);
    for (let i = 0, j = n.length - 2; i + 1 < n.length; j = i, i += 2) {
      const xi = n[i]!, yi = n[i + 1]!, xj = n[j]!, yj = n[j + 1]!;
      if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
    }
  }
  return inside;
}

/** The rules above, on any city list. `isLand` is asked only when no city is within CITY_KM. */
export function guessZone(lat: number, lon: number, cities: readonly CityTz[], isLand: (lat: number, lon: number) => boolean, at = new Date()): ZoneGuess {
  const year = at.getUTCFullYear();
  let best: CityTz | null = null;
  let bestKm = Infinity;
  for (const c of cities) {
    const d = distanceKm(lat, lon, c.lat, c.lon);
    if (d < bestKm) {
      best = c;
      bestKm = d;
    }
  }
  if (!best) return { tz: longitudeZone(lon), how: 'longitude' };
  const km = Math.round(bestKm);
  if (bestKm > CITY_KM) {
    return isLand(lat, lon) ? { tz: best.tz, how: 'far', city: best.name, km } : { tz: longitudeZone(lon), how: 'longitude' };
  }
  const mine = clock(best.tz, year);
  let otherKm = Infinity;
  for (const c of cities) {
    const d = distanceKm(lat, lon, c.lat, c.lon);
    if (d < otherKm && d < BORDER_RATIO * bestKm && clock(c.tz, year) !== mine) otherKm = d;
  }
  return { tz: best.tz, how: otherKm < BORDER_RATIO * bestKm ? 'border' : 'city', city: best.name, km };
}

const cache = new Map<string, ZoneGuess>();
const keyOf = (lat: number, lon: number) => `${lat.toFixed(3)},${lon.toFixed(3)}`;

/** The guess for this point if it was already worked out on this page view (so later renders need no wait). */
export function cachedZone(lat: number, lon: number): ZoneGuess | undefined {
  return cache.get(keyOf(lat, lon));
}

/** Loads the city list (and the land outline if needed) only when a custom point is shown, then guesses. */
export async function tzFromCoords(lat: number, lon: number): Promise<ZoneGuess> {
  const hit = cachedZone(lat, lon);
  if (hit) return hit;
  const cities = ((await import('../data/cities.json')).default as unknown as CityTz[]).filter((c) => {
    try {
      new Intl.DateTimeFormat('en-US', { timeZone: c.tz });
      return true;
    } catch {
      return false;
    }
  });
  let land: string | null = null;
  const nearest = Math.min(...cities.map((c) => distanceKm(lat, lon, c.lat, c.lon)));
  if (nearest > CITY_KM) land = ((await import('../data/land-path.json')).default as { d: string }).d;
  const guess = guessZone(lat, lon, cities, (a, b) => (land ? pointInPath(land, a, b) : false));
  cache.set(keyOf(lat, lon), guess);
  return guess;
}
