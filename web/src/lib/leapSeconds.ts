import { LEAP_SECONDS } from './batch9';

/** TAI − UTC when UTC began its leap-second rules on 1 January 1972 (IERS). */
export const TAI_UTC_1972 = 10;
/** GPS time was set equal to UTC on 6 January 1980, when TAI − UTC was 19 s, and has never had leap seconds. */
export const TAI_GPS = 19;
const GPS_EPOCH = Date.UTC(1980, 0, 6);
const UTC_1972 = Date.UTC(1972, 0, 1);

/** The moment each leap second ended (midnight UTC after the 23:59:60 it added) and TAI − UTC from then on. */
export const LEAP_TABLE = LEAP_SECONDS.map((d, i) => {
  const [y, m, day] = d.split('-').map(Number) as [number, number, number];
  return { date: d, effective: new Date(Date.UTC(y, m - 1, day + 1)), taiMinusUtc: TAI_UTC_1972 + i + 1 };
});

/** TAI − UTC in seconds at a moment (null before 1972, when UTC was run with rubber seconds). */
export function taiMinusUtc(t: Date): number | null {
  if (t.getTime() < UTC_1972) return null;
  let n = TAI_UTC_1972;
  for (const l of LEAP_TABLE) if (t.getTime() >= l.effective.getTime()) n = l.taiMinusUtc;
  return n;
}

/** GPS − UTC in seconds (null before GPS time began in 1980). */
export function gpsMinusUtc(t: Date): number | null {
  const tai = taiMinusUtc(t);
  if (tai === null || t.getTime() < GPS_EPOCH) return null;
  return tai - TAI_GPS;
}

/** Leap seconds added between two moments. */
export const leapSecondsBetween = (from: Date, to: Date) =>
  LEAP_TABLE.filter((l) => l.effective.getTime() > from.getTime() && l.effective.getTime() <= to.getTime()).length;
