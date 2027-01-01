import type { ReefStation } from './batch2';
import { distanceKm } from './geo';

/** The reef regions closest to a place, nearest first, with their distance in km. */
export function nearestReefs(reefs: ReefStation[], lat: number, lon: number, n = 3): (ReefStation & { km: number })[] {
  return reefs
    .map((r) => ({ ...r, km: distanceKm(lat, lon, r.lat, r.lon) }))
    .sort((a, b) => a.km - b.km)
    .slice(0, n);
}

const fold = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();

/** Reef regions whose name contains every word typed, ignoring case, accents and punctuation. */
export function searchReefs(reefs: ReefStation[], query: string): ReefStation[] {
  const words = fold(query).split(' ').filter(Boolean);
  if (words.length === 0) return reefs;
  return reefs.filter((r) => {
    const name = fold(r.name);
    return words.every((w) => name.includes(w));
  });
}

/** Past global bleaching events: share of the world's reef area under bleaching-level heat stress (alert level 1 or higher). */
export const GLOBAL_EVENTS = [
  { years: '1998', pct: 21 },
  { years: '2010', pct: 37 },
  { years: '2014–2017', pct: 66 },
  { years: '2023–2025', pct: 84, note: 'by mid-2025' },
] as const;
