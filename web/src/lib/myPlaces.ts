/**
 * Logic for /my-places: every saved place side by side. Saved places stay in this browser (see savedPlaces.ts);
 * nothing here sends them anywhere. Each card reuses the lookups other pages already make for one place.
 */
import { haversineKm, inNwsCoverage, type EarthquakeEvent } from '@esi/core';
import { PLACES, placeQuery, type Place } from './places';
import type { SavedPlace } from './savedPlaces';
import type { WorldForecast } from './worldWeather';

/** Earthquakes are counted within this distance, as on /place: a strong one can be felt several hundred kilometres away. */
export const QUAKE_KM = 500;

/** A saved place as the pages use it: a built-in city keeps its time zone; other places have none of their own. */
export function savedAsPlace(s: SavedPlace): Place {
  const preset = s.id ? PLACES.find((p) => p.id === s.id) : undefined;
  return preset ?? { id: 'custom', name: s.name, lat: s.lat, lon: s.lon, tz: null };
}

/** A copy of `list` with the item at `from` moved to `to` (clamped to the ends). The same list when nothing moves. */
export function moveItem<T>(list: readonly T[], from: number, to: number): T[] {
  const dest = Math.max(0, Math.min(list.length - 1, to));
  if (from < 0 || from >= list.length || dest === from) return [...list];
  const out = [...list];
  const [item] = out.splice(from, 1);
  out.splice(dest, 0, item!);
  return out;
}

/** The time zone name a forecast answered with (Open-Meteo, timezone=auto), if this browser knows it. */
export function zoneFrom(json: unknown): string | null {
  const tz = (json as { timezone?: unknown } | null)?.timezone;
  if (typeof tz !== 'string' || !tz || tz === 'GMT' || tz === 'UTC') return null;
  try {
    new Intl.DateTimeFormat('en-US', { timeZone: tz });
    return tz;
  } catch {
    return null;
  }
}

/** Today's high and low at the place: the forecast day that holds its current local time. */
export function todayHighLow(fc: WorldForecast): { high: number; low: number } | null {
  const date = fc.current.time.slice(0, 10);
  const day = fc.days.find((d) => d.date === date) ?? null;
  return day ? { high: day.high, low: day.low } : null;
}

export interface QuakesNear {
  /** Magnitude 2.5 and up within `km`, past 24 hours. */
  day: number;
  /** The same, past 7 days. */
  week: number;
  /** The largest of the week, with its distance. */
  largest: { event: EarthquakeEvent; km: number } | null;
}

/** Counts from the 7-day feed of magnitude 2.5+ earthquakes, for one place. */
export function quakesNear(events: readonly EarthquakeEvent[], lat: number, lon: number, nowMs: number, km = QUAKE_KM): QuakesNear {
  let day = 0;
  let week = 0;
  let largest: QuakesNear['largest'] = null;
  for (const e of events) {
    const t = Date.parse(e.occurredAt);
    if (!(t <= nowMs && t > nowMs - 7 * 86_400_000)) continue;
    const d = haversineKm(lat, lon, e.location.lat, e.location.lon);
    if (d > km) continue;
    week++;
    if (t > nowMs - 86_400_000) day++;
    if (!largest || (e.ext.magnitude ?? -9) > (largest.event.ext.magnitude ?? -9)) largest = { event: e, km: d };
  }
  return { day, week, largest };
}

/** Whether official alerts can be shown here: the site shows National Weather Service alerts, which cover the US and its territories. */
export const alertsCovered = (p: { lat: number; lon: number }) => inNwsCoverage(p.lat, p.lon);

/** The query that opens another page on this place; a custom place carries the time zone its forecast gave. */
export function placeLinkQuery(p: Place, tz: string | null): string {
  const q = placeQuery(p);
  return p.id === 'custom' && tz ? `${q}&tz=${encodeURIComponent(tz)}` : q;
}

/** Links from a card to the full pages for the place. */
export function cardLinks(p: Place, tz: string | null): { to: string; label: string }[] {
  const q = placeLinkQuery(p, tz);
  return [
    { to: `/place?${q}`, label: 'Everything here' },
    { to: `/sunrise-sunset?${q}`, label: 'Sunrise and sunset' },
    { to: `/sky-tonight?${q}`, label: 'Sky tonight' },
    { to: `/aurora-forecast?${q}`, label: 'Aurora forecast' },
    alertsCovered(p) ? { to: `/weather?${q}`, label: 'Weather and warnings' } : { to: `/world-weather?${q}`, label: '14-day forecast' },
  ];
}

/** Temperature as the worldwide forecast page writes it in English: Celsius first, Fahrenheit after. */
export const tempCF = (c: number) => `${Math.round(c)} °C (${Math.round((c * 9) / 5 + 32)} °F)`;
