/**
 * "Is today normal?" for earthquakes. The baseline is our weekly copy of USGS counts over the last 365 days
 * (dataset `usgs-quake-baseline`); today's count comes from the live 24-hour feed. Quakes arrive roughly at
 * random, so "unusual" means outside about two standard deviations of a Poisson count.
 */
export interface QuakeBaseline {
  days: number;
  /** Count per magnitude threshold, keyed "4.5", "5", "6", "7". */
  perYear: Record<string, number>;
}

export function parseQuakeBaseline(body: unknown): QuakeBaseline | null {
  const b = body as { days?: unknown; counts?: Record<string, unknown> } | null;
  if (!b || typeof b.days !== 'number' || b.days <= 0 || !b.counts) return null;
  const perYear: Record<string, number> = {};
  for (const [k, v] of Object.entries(b.counts)) if (typeof v === 'number' && Number.isFinite(v)) perYear[String(Number(k))] = v;
  return Object.keys(perYear).length ? { days: b.days, perYear } : null;
}

export type DayVerdict = 'quieter' | 'normal' | 'busier';
export function compareDay(todayCount: number, perPeriod: number, periodDays: number): { expected: number; verdict: DayVerdict } {
  const expected = perPeriod / periodDays;
  const sd = Math.sqrt(expected);
  const verdict: DayVerdict =
    todayCount > expected + 2 * sd && todayCount >= expected * 1.5 ? 'busier' : todayCount < expected - 2 * sd && todayCount <= expected * 0.5 ? 'quieter' : 'normal';
  return { expected, verdict };
}
