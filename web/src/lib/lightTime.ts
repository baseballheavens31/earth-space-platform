import * as A from 'astronomy-engine';
import { distanceFromEarthKm } from './batch4';

const AU_KM = 149_597_870.7;
const DAY_MS = 86_400_000;

const HELIO: Record<string, A.Body> = {
  moon: A.Body.Moon,
  mercury: A.Body.Mercury,
  venus: A.Body.Venus,
  mars: A.Body.Mars,
  jupiter: A.Body.Jupiter,
  saturn: A.Body.Saturn,
  uranus: A.Body.Uranus,
  neptune: A.Body.Neptune,
  pluto: A.Body.Pluto,
};

/** Distance from the Sun's centre to the body, km, on a date (null for the Sun itself). */
export function sunToBodyKm(id: string, t: Date): number | null {
  const b = HELIO[id];
  if (b === undefined) return null;
  return A.HelioVector(b, t).Length() * AU_KM;
}

/**
 * Sampling step (days) and span needed to catch a body's closest and farthest points from Earth:
 * the Moon needs fine steps, Mars a whole 15–17-year cycle of oppositions, the outer planets a few years.
 */
const SWEEP: Record<string, { stepDays: number; maxYears?: number }> = {
  moon: { stepDays: 0.25, maxYears: 3 },
  sun: { stepDays: 1 },
  mercury: { stepDays: 0.5 },
  venus: { stepDays: 1 },
  mars: { stepDays: 1 },
  jupiter: { stepDays: 2 },
  saturn: { stepDays: 2 },
  uranus: { stepDays: 3 },
  neptune: { stepDays: 4 },
  pluto: { stepDays: 8 },
};

export interface Range {
  minKm: number;
  minAt: Date;
  maxKm: number;
  maxAt: Date;
}

/** Closest and farthest a body comes to Earth between `from` and `from + years` (the Moon: at most 3 years, which already spans its extremes), by sampling then refining each extreme. */
export function earthDistanceRange(id: string, from: Date, years: number): Range | null {
  const sweep = SWEEP[id] ?? { stepDays: 2 };
  const step = sweep.stepDays * DAY_MS;
  const end = from.getTime() + Math.min(years, sweep.maxYears ?? years) * 365.25 * DAY_MS;
  let minKm = Infinity,
    maxKm = -Infinity,
    minT = from.getTime(),
    maxT = from.getTime();
  for (let t = from.getTime(); t <= end; t += step) {
    const d = distanceFromEarthKm(id, new Date(t));
    if (d === null) return null;
    if (d < minKm) [minKm, minT] = [d, t];
    if (d > maxKm) [maxKm, maxT] = [d, t];
  }
  // Refine each extreme to within about an hour with a golden-section search on the bracketing interval.
  const refine = (t0: number, sign: 1 | -1) => {
    let a = Math.max(from.getTime(), t0 - step),
      b = Math.min(end, t0 + step);
    const f = (t: number) => sign * distanceFromEarthKm(id, new Date(t))!;
    const g = (Math.sqrt(5) - 1) / 2;
    while (b - a > 3_600_000) {
      const c = b - g * (b - a),
        d = a + g * (b - a);
      if (f(c) < f(d)) b = d;
      else a = c;
    }
    const t = (a + b) / 2;
    return { t, km: sign * f(t) };
  };
  const lo = refine(minT, 1),
    hi = refine(maxT, -1);
  return { minKm: Math.min(lo.km, minKm), minAt: new Date(lo.t), maxKm: Math.max(hi.km, maxKm), maxAt: new Date(hi.t) };
}

/** "2026-12-31" at noon UTC, or null if the text is not a real date between 1900 and 2100. */
export function parseDay(s: string | null): Date | null {
  if (!s || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return null;
  const d = new Date(`${s}T12:00:00Z`);
  if (Number.isNaN(d.getTime()) || d.toISOString().slice(0, 10) !== s) return null;
  const y = d.getUTCFullYear();
  return y >= 1900 && y <= 2100 ? d : null;
}
