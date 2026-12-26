/**
 * "The month on Earth and in the sky": one page per calendar month (UTC), /month/2027-01. The sky half is
 * computed (so it works for months ahead); the Earth half (strongest earthquakes, global temperature) is read
 * from USGS and NOAA once the month has data.
 */
import { preindustrialOffset, type TempMonth } from './batch13';
import type { RouteMeta } from './routeMeta';

export const MONTH_NAMES = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

export interface MonthRef {
  year: number;
  /** 1 to 12 */
  month: number;
}

export function parseYm(ym: string): MonthRef | null {
  const m = /^(\d{4})-(0[1-9]|1[0-2])$/.exec(ym);
  if (!m) return null;
  const year = Number(m[1]);
  return year >= 1900 && year <= 2100 ? { year, month: Number(m[2]) } : null;
}

export const ymOf = (r: MonthRef) => `${r.year}-${String(r.month).padStart(2, '0')}`;
export const monthLabel = (r: MonthRef) => `${MONTH_NAMES[r.month - 1]} ${r.year}`;
export const shiftMonth = (r: MonthRef, by: number): MonthRef => {
  const i = r.year * 12 + (r.month - 1) + by;
  return { year: Math.floor(i / 12), month: (i % 12) + 1 };
};
export const monthOfDate = (d: Date): MonthRef => ({ year: d.getUTCFullYear(), month: d.getUTCMonth() + 1 });
/** Start (inclusive) and end (exclusive) of the month, UTC. */
export const monthBounds = (r: MonthRef): [Date, Date] => [new Date(Date.UTC(r.year, r.month - 1, 1)), new Date(Date.UTC(r.year, r.month, 1))];

export type MonthStatus = 'past' | 'current' | 'future';
export function monthStatus(r: MonthRef, now: Date): MonthStatus {
  const [start, end] = monthBounds(r);
  return now < start ? 'future' : now >= end ? 'past' : 'current';
}

export const monthTitle = (r: MonthRef) => `${monthLabel(r)}: the month on Earth and in the sky`;
export const monthDescription = (r: MonthRef) =>
  `Moon phases, meteor showers, eclipses and planets in ${monthLabel(r)}, with the month’s strongest earthquakes and how warm the world was, on one page.`;

/** Prerendered months: the last 12, this one and the next, plus /month for the current one. */
export function monthRoutes(now = new Date()): RouteMeta[] {
  const here = monthOfDate(now);
  return [
    ...Array.from({ length: 14 }, (_, i) => shiftMonth(here, i - 12)).map((r) => ({
      path: `/month/${ymOf(r)}`,
      title: monthTitle(r),
      description: monthDescription(r),
    })),
    // The menu's "Month by month" link: the current month, pointing search engines at its dated page.
    { path: '/month', title: monthTitle(here), description: monthDescription(here), canonical: `/month/${ymOf(here)}` },
  ];
}

export interface MonthTemp {
  /** Anomaly against 1850–1900 (°C). */
  vsPreindustrial: number;
  /** 1 = warmest of that calendar month on record. */
  rank: number;
  of: number;
}

/** The month's global temperature against pre-industrial, and its rank among the same month in every year. */
export function monthTemperature(months: TempMonth[], r: MonthRef): MonthTemp | null {
  const same = months.filter((m) => m.month === r.month);
  const it = same.find((m) => m.year === r.year);
  if (!it) return null;
  const off = preindustrialOffset(months);
  return { vsPreindustrial: it.anomaly - off, rank: same.filter((m) => m.anomaly > it.anomaly).length + 1, of: same.length };
}

export const ordinal = (n: number) => {
  const s = n % 100 >= 11 && n % 100 <= 13 ? 'th' : (['th', 'st', 'nd', 'rd'][n % 10] ?? 'th');
  return `${n}${n % 10 > 3 ? 'th' : s}`;
};
