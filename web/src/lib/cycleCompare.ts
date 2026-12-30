import type { CycleMonth } from './batch4';

/** Start months (solar minima, SILSO) of recent cycles; each ends where the next begins. */
export const CYCLE_STARTS: { n: number; start: string }[] = [
  { n: 21, start: '1976-03' },
  { n: 22, start: '1986-09' },
  { n: 23, start: '1996-08' },
  { n: 24, start: '2008-12' },
  { n: 25, start: '2019-12' },
];

const monthsBetween = (a: string, b: string) => {
  const [ya, ma] = a.split('-').map(Number) as [number, number];
  const [yb, mb] = b.split('-').map(Number) as [number, number];
  return (yb - ya) * 12 + (mb - ma);
};

export interface CycleCurve {
  n: number;
  start: string;
  /** Smoothed sunspot number by months since the cycle began. */
  points: { k: number; v: number }[];
  peak: { k: number; v: number; month: string } | null;
  /** Months from start to the next cycle's start, or null for the running cycle. */
  lengthMonths: number | null;
}

export function compareCycles(obs: CycleMonth[]): CycleCurve[] {
  return CYCLE_STARTS.map((c, i) => {
    const next = CYCLE_STARTS[i + 1]?.start ?? null;
    const rows = obs.filter((m) => m.month >= c.start && (!next || m.month < next) && m.smoothed !== null);
    const points = rows.map((m) => ({ k: monthsBetween(c.start, m.month), v: m.smoothed! }));
    const top = rows.reduce<CycleMonth | null>((a, m) => (!a || m.smoothed! > a.smoothed! ? m : a), null);
    return {
      n: c.n,
      start: c.start,
      points,
      peak: top ? { k: monthsBetween(c.start, top.month), v: top.smoothed!, month: top.month } : null,
      lengthMonths: next ? monthsBetween(c.start, next) : null,
    };
  });
}

/**
 * Where the running cycle stands: months since its smoothed peak and how far the smoothed number has fallen
 * from it (0–1). "past peak" once it is 6+ months on and 10%+ down, a common reading of when a maximum is over.
 */
export function peakStatus(c: CycleCurve): { monthsSincePeak: number; dropShare: number; pastPeak: boolean } | null {
  if (!c.peak || !c.points.length) return null;
  const last = c.points[c.points.length - 1]!;
  const monthsSincePeak = last.k - c.peak.k;
  const dropShare = c.peak.v > 0 ? (c.peak.v - last.v) / c.peak.v : 0;
  return { monthsSincePeak, dropShare, pastPeak: monthsSincePeak >= 6 && dropShare >= 0.1 };
}
