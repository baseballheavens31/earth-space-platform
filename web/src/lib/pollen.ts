/** Pollen levels from CAMS concentrations, using the EAACI thresholds shown on the EU's pollen viewer. */
import type { PollenLevel, PollenType } from '../i18n/messages/pollen';

export const POLLEN_TYPES: PollenType[] = ['birch', 'alder', 'olive', 'grass', 'mugwort', 'ragweed'];
/** Grains per cubic metre: [start of the season, peak]. */
const THRESHOLDS: Record<PollenType, [number, number]> = {
  alder: [10, 100],
  birch: [10, 100],
  olive: [10, 100],
  mugwort: [10, 100],
  grass: [3, 50],
  ragweed: [3, 50],
};
export function pollenLevel(type: PollenType, grains: number | null): PollenLevel {
  if (grains == null || grains < 1) return 'none';
  const [season, peak] = THRESHOLDS[type];
  return grains >= peak ? 'high' : grains >= season ? 'moderate' : 'low';
}
/** The CAMS European domain. */
export const inPollenCoverage = (lat: number, lon: number) => lat >= 30 && lat <= 72 && lon >= -25 && lon <= 45;

export interface PollenDay {
  date: string;
  max: Record<PollenType, number | null>;
}
/** Daily maxima from hourly values; days in the place's own time zone, as the API returns them. */
export function dailyPollen(time: string[], hourly: Partial<Record<string, (number | null)[]>>): PollenDay[] {
  const days = new Map<string, PollenDay>();
  time.forEach((t, i) => {
    const date = t.slice(0, 10);
    let d = days.get(date);
    if (!d) days.set(date, (d = { date, max: Object.fromEntries(POLLEN_TYPES.map((p) => [p, null])) as PollenDay['max'] }));
    for (const p of POLLEN_TYPES) {
      const v = hourly[`${p}_pollen`]?.[i];
      if (v != null && (d.max[p] == null || v > d.max[p]!)) d.max[p] = v;
    }
  });
  return [...days.values()];
}
