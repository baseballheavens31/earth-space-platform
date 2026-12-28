/** Context for the earthquake pages: is today busy or quiet, where the shaking is, and what is near you. */
import type { EarthquakeEvent } from '@esi/core';

export type DayVerdict = 'quiet' | 'normal' | 'busy';

/** Last 24 hours against the daily average of the 30-day feed (same magnitude floor). */
export function dayStats(events: EarthquakeEvent[], nowMs: number): { today: number; avg: number; verdict: DayVerdict } {
  const day = 86_400_000;
  const times = events.map((e) => Date.parse(e.occurredAt)).filter((t) => t <= nowMs && t > nowMs - 30 * day);
  const today = times.filter((t) => t > nowMs - day).length;
  const oldest = times.length ? Math.min(...times) : nowMs;
  const spanDays = Math.max(1, Math.min(30, (nowMs - oldest) / day));
  const avg = times.length / spanDays;
  const verdict: DayVerdict = today < avg * 0.6 ? 'quiet' : today > avg * 1.5 ? 'busy' : 'normal';
  return { today, avg, verdict };
}

const US_STATES = new Set([
  'CA',
  'AK',
  'HI',
  'NV',
  'WA',
  'OR',
  'ID',
  'MT',
  'WY',
  'UT',
  'CO',
  'NM',
  'AZ',
  'TX',
  'OK',
  'KS',
  'NE',
  'SD',
  'ND',
  'MO',
  'AR',
  'TN',
  'KY',
  'IL',
  'IN',
  'OH',
  'NY',
  'PA',
  'VA',
  'NC',
  'SC',
  'GA',
  'FL',
  'AL',
  'MS',
  'LA',
  'ME',
  'NH',
  'VT',
  'MA',
  'CT',
  'RI',
  'NJ',
  'DE',
  'MD',
  'WV',
  'MI',
  'WI',
  'MN',
  'IA',
  'California',
  'Alaska',
  'Hawaii',
  'Nevada',
  'Washington',
  'Oregon',
  'Idaho',
  'Montana',
  'Wyoming',
  'Utah',
  'Texas',
  'Oklahoma',
  'Puerto Rico',
]);
/** "245 km SSE of Severo-Kuril'sk, Russia" → "Russia"; US state codes count as the United States. */
export function regionOf(place: string | null): string | null {
  if (!place) return null;
  const tail = place.includes(',') ? place.slice(place.lastIndexOf(',') + 1).trim() : place.replace(/^.*\bof\s+/i, '').trim();
  if (US_STATES.has(tail)) return 'United States';
  return tail.replace(/\s+region$/i, '').replace(/^the\s+/i, '') || null;
}

export function topRegions(events: EarthquakeEvent[], n = 5): { region: string; count: number; max: number }[] {
  const m = new Map<string, { count: number; max: number }>();
  for (const e of events) {
    const r = regionOf(e.place);
    if (!r) continue;
    const v = m.get(r) ?? { count: 0, max: 0 };
    v.count++;
    v.max = Math.max(v.max, e.ext.magnitude ?? 0);
    m.set(r, v);
  }
  return [...m]
    .map(([region, v]) => ({ region, ...v }))
    .sort((a, b) => b.count - a.count || b.max - a.max)
    .slice(0, n);
}

export function distanceKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const r = Math.PI / 180;
  const a = Math.sin(((lat2 - lat1) * r) / 2) ** 2 + Math.cos(lat1 * r) * Math.cos(lat2 * r) * Math.sin(((lon2 - lon1) * r) / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(a));
}

/** Earthquakes within `radiusKm` of a place, nearest first. */
export function nearby(events: EarthquakeEvent[], lat: number, lon: number, radiusKm: number) {
  return events
    .map((e) => ({ e, km: distanceKm(lat, lon, e.location.lat, e.location.lon) }))
    .filter((x) => x.km <= radiusKm)
    .sort((a, b) => a.km - b.km);
}
