/** Helpers for /earthquake-history: sort orders and a plain yearly chance from the past rate. */

export type HistorySort = 'newest' | 'biggest' | 'closest';

export interface HistoryItem {
  mag: number;
  km: number;
  t: Date;
}

export function sortHistory<T extends HistoryItem>(items: T[], by: HistorySort): T[] {
  const out = [...items];
  if (by === 'newest') out.sort((a, b) => b.t.getTime() - a.t.getTime());
  else if (by === 'biggest') out.sort((a, b) => b.mag - a.mag || b.t.getTime() - a.t.getTime());
  else out.sort((a, b) => a.km - b.km || b.t.getTime() - a.t.getTime());
  return out;
}

/**
 * Chance of at least one such quake in a year if they keep coming at the past average rate
 * (a Poisson process: 1 - e^(-rate)). `count` quakes over `years` years.
 */
export function yearlyChance(count: number, years: number): number {
  if (years <= 0 || count <= 0) return 0;
  return 1 - Math.exp(-count / years);
}

/** "about 1 in 8", "about 45%", "almost every year": plain words for a yearly chance. */
export function chanceWords(p: number): string {
  if (p <= 0) return 'none on record';
  if (p >= 0.95) return 'almost every year';
  if (p >= 0.1) return `about ${Math.round(p * 100)}%`;
  return `about 1 in ${Math.round(1 / p)}`;
}
