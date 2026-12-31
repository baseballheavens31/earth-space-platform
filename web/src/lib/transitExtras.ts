/**
 * Helpers for the Sun and Moon transit finder: splitting the week's search into day-long pieces, merging their
 * results, the cloud forecast for the hour of a transit, and how big the space station looks.
 */
import type { Transit } from '@esi/core/passes';

const DAY = 86_400_000;
/** Each piece starts this much before the previous one ends, so a transit right on a boundary is still found. */
const OVERLAP = 120_000;

/** Day-long search pieces covering `days` days from `start`, each overlapping the one before. */
export function searchPieces(start: Date, days: number): { from: Date; days: number }[] {
  return Array.from({ length: days }, (_, k) => {
    const from = start.getTime() + k * DAY - (k === 0 ? 0 : OVERLAP);
    return { from: new Date(from), days: (DAY + (k === 0 ? 0 : OVERLAP)) / DAY };
  });
}

/** The same transit found by two overlapping pieces counts once (the nearer centre line wins), in time order. */
export function mergeTransits<T extends Pick<Transit, 'body' | 'time' | 'distanceKm'> & { sat?: string }>(list: T[]): T[] {
  const sorted = [...list].sort((a, b) => a.time.getTime() - b.time.getTime());
  const out: T[] = [];
  for (const t of sorted) {
    const prev = out.findIndex((o) => o.body === t.body && o.sat === t.sat && Math.abs(o.time.getTime() - t.time.getTime()) < 30_000);
    if (prev < 0) out.push(t);
    else if (t.distanceKm < out[prev]!.distanceKm) out[prev] = t;
  }
  return out;
}

/** Open-Meteo hourly cloud cover (UTC times, "YYYY-MM-DDTHH:MM") for the hour nearest `t`, or null if outside the forecast. */
export function cloudAtHour(hourly: { time: string[]; cloud_cover: (number | null)[] } | undefined, t: Date): number | null {
  if (!hourly?.time?.length) return null;
  const key = new Date(Math.round(t.getTime() / 3_600_000) * 3_600_000).toISOString().slice(0, 13);
  const i = hourly.time.findIndex((x) => x.startsWith(key));
  const v = i >= 0 ? hourly.cloud_cover[i] : null;
  return typeof v === 'number' ? v : null;
}

/** The ISS is about 109 m across its solar-panel truss (NASA). */
export const ISS_SPAN_M = 109;

/** Apparent size in arcseconds of something `spanM` metres across at `rangeKm`. */
export function angularSizeArcsec(spanM: number, rangeKm: number): number {
  return (spanM / (rangeKm * 1000)) * (180 / Math.PI) * 3600;
}
