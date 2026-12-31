import type { Period } from './batch9';

export type SunEdge = 'sunrise' | 'sunset';
export interface MarkedPeriod extends Period {
  /** Set when the period starts or ends within 30 minutes of sunrise or sunset, or covers it. */
  nearSun: SunEdge | null;
}

const HALF_HOUR = 30 * 60_000;

/** Mark periods that overlap the half hour either side of sunrise or sunset: the traditional "peak" times. */
export function markNearSun(periods: Period[], sunrise: Date | null, sunset: Date | null): MarkedPeriod[] {
  const near = (p: Period, t: Date | null) => !!t && p.start.getTime() <= t.getTime() + HALF_HOUR && p.end.getTime() >= t.getTime() - HALF_HOUR;
  return periods.map((p) => ({ ...p, nearSun: near(p, sunrise) ? 'sunrise' : near(p, sunset) ? 'sunset' : null }));
}

export type DayRating = 'Best' | 'Good' | 'Average' | 'Poor';

/**
 * The usual solunar day rating: best within about three days of new or full Moon, good a little further out, poor around
 * the quarter Moons, average otherwise; a period at sunrise or sunset lifts the day one step (never above Best).
 */
export function rateDay(illuminated: number, periods: MarkedPeriod[]): DayRating {
  const fromSyzygy = Math.min(illuminated, 1 - illuminated); // 0 at new or full Moon, 0.5 at a quarter
  const base: DayRating = fromSyzygy < 0.1 ? 'Best' : fromSyzygy < 0.25 ? 'Good' : fromSyzygy > 0.4 ? 'Poor' : 'Average';
  if (!periods.some((p) => p.nearSun)) return base;
  const order: DayRating[] = ['Poor', 'Average', 'Good', 'Best'];
  return order[Math.min(3, order.indexOf(base) + 1)]!;
}
