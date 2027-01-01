import type { Launch } from './serverCopies';

export interface LaunchTally {
  name: string;
  launches: number;
  successes: number;
  /** Failures and partial failures. */
  failures: number;
}

export const isFailure = (l: Launch) => l.status === 'Failure' || l.status === 'Partial Failure';

/** Launches grouped by `key`, most launches first (ties by name), with how many reached orbit and how many failed. */
export function tallyOutcomes(list: Launch[], key: (l: Launch) => string): LaunchTally[] {
  const m = new Map<string, LaunchTally>();
  for (const l of list) {
    const k = key(l);
    const t = m.get(k) ?? { name: k, launches: 0, successes: 0, failures: 0 };
    t.launches += 1;
    if (l.status === 'Success') t.successes += 1;
    else if (isFailure(l)) t.failures += 1;
    m.set(k, t);
  }
  return [...m.values()].sort((a, b) => b.launches - a.launches || a.name.localeCompare(b.name));
}

/** Share that reached orbit, of launches with a known outcome; null when none is known. */
export function successRate(t: LaunchTally): number | null {
  const known = t.successes + t.failures;
  return known ? t.successes / known : null;
}

/** Days covered from the oldest to the newest launch, and the average launches per week over that span. */
export function launchPace(list: Launch[]): { days: number; perWeek: number } | null {
  const times = list.map((l) => Date.parse(l.net)).filter(Number.isFinite);
  if (times.length < 2) return null;
  const days = (Math.max(...times) - Math.min(...times)) / 86_400_000;
  if (days <= 0) return null;
  // n launches span n − 1 gaps.
  return { days, perWeek: ((times.length - 1) / days) * 7 };
}

/**
 * After `n` launches in a row without a failure, the highest failure rate still consistent with that record at
 * 95% confidence: the rate p at which n straight successes would happen only 5% of the time, (1 − p)^n = 0.05.
 * Close to 3/n for large n (the "rule of three").
 */
export const failureUpperBound = (n: number): number => (n > 0 ? 1 - Math.pow(0.05, 1 / n) : 1);
