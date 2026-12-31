import * as A from 'astronomy-engine';
import { moonState } from '@esi/core/sky';

const DAY = 86_400_000;
export const SYNODIC_DAYS = 29.530589;

export interface PhaseNear {
  kind: 'new' | 'full';
  date: Date;
  /** Days from the given date, negative before it. */
  days: number;
}

/** The new and full Moons just before and just after a moment. */
export function phasesAround(at: Date): { before: PhaseNear; after: PhaseNear } {
  const all: PhaseNear[] = [];
  for (const [lon, kind] of [[0, 'new'], [180, 'full']] as const) {
    const b = A.SearchMoonPhase(lon, at, -32);
    const f = A.SearchMoonPhase(lon, at, 32);
    if (b) all.push({ kind, date: b.date, days: (b.date.getTime() - at.getTime()) / DAY });
    if (f) all.push({ kind, date: f.date, days: (f.date.getTime() - at.getTime()) / DAY });
  }
  const before = all.filter((p) => p.days <= 0).sort((a, b) => b.days - a.days)[0]!;
  const after = all.filter((p) => p.days > 0).sort((a, b) => a.days - b.days)[0]!;
  return { before, after };
}

export interface BirthdayMoon {
  year: number;
  /** Feb 29 birthdays fall on Feb 28 in common years. */
  shifted: boolean;
  phaseName: string;
  lit: number;
  waxing: boolean;
}

/** The Moon at midday UTC on the same birthday in each of `count` years from `fromYear`. */
export function birthdayMoons(month: number, day: number, fromYear: number, count: number): BirthdayMoon[] {
  const out: BirthdayMoon[] = [];
  for (let y = fromYear; y < fromYear + count; y++) {
    const leap = (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
    const shifted = month === 2 && day === 29 && !leap;
    const m = moonState(new Date(Date.UTC(y, month - 1, shifted ? 28 : day, 12)));
    out.push({ year: y, shifted, phaseName: m.phaseName, lit: m.illuminatedFraction, waxing: m.waxing });
  }
  return out;
}

/** About how many full Moons have passed between two moments. */
export const fullMoonsBetween = (from: Date, to: Date) => Math.max(0, Math.round((to.getTime() - from.getTime()) / DAY / SYNODIC_DAYS));
