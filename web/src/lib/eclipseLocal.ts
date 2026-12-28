/**
 * Extras for one solar eclipse seen from one place: where the Moon sits on the Sun at the peak (to scale,
 * from topocentric positions), and how often the sky was clear around that date and hour in past years.
 */
import * as A from 'astronomy-engine';

const SUN_RADIUS_KM = 695_700;
const MOON_RADIUS_KM = 1_737.4;

export interface SkyView {
  /** Sun height above the horizon and compass bearing (degrees). */
  alt: number;
  az: number;
  /** Apparent radii in degrees. */
  sunR: number;
  moonR: number;
  /** Moon centre relative to the Sun centre, in degrees: x to the right (towards higher azimuth), y up. */
  dx: number;
  dy: number;
}

/** Topocentric Sun and Moon at a moment, as an observer facing the Sun would see them. */
export function skyView(lat: number, lon: number, at: Date): SkyView {
  const obs = new A.Observer(lat, lon, 0);
  const se = A.Equator(A.Body.Sun, at, obs, true, true);
  const me = A.Equator(A.Body.Moon, at, obs, true, true);
  const sh = A.Horizon(at, obs, se.ra, se.dec, 'normal');
  const mh = A.Horizon(at, obs, me.ra, me.dec, 'normal');
  const AU_KM = 149_597_870.7;
  const deg = 180 / Math.PI;
  let daz = mh.azimuth - sh.azimuth;
  if (daz > 180) daz -= 360;
  if (daz < -180) daz += 360;
  return {
    alt: sh.altitude,
    az: sh.azimuth,
    sunR: Math.asin(SUN_RADIUS_KM / (se.dist * AU_KM)) * deg,
    moonR: Math.asin(MOON_RADIUS_KM / (me.dist * AU_KM)) * deg,
    dx: daz * Math.cos((sh.altitude * Math.PI) / 180),
    dy: mh.altitude - sh.altitude,
  };
}

/** Dates (YYYY-MM-DD) from `days` before to `days` after the same month and day in `year`. */
export function windowDates(year: number, month: number, day: number, days = 3): { start: string; end: string } {
  const iso = (t: number) => new Date(t).toISOString().slice(0, 10);
  const mid = Date.UTC(year, month - 1, day);
  return { start: iso(mid - days * 86_400_000), end: iso(mid + days * 86_400_000) };
}

/** Cloud cover (%) at one UTC hour on each day of an hourly series (times like "2024-08-02T10:00"). */
export function atHour(times: string[], cover: (number | null)[], utcHour: number): number[] {
  const hh = `T${String(utcHour).padStart(2, '0')}:00`;
  const out: number[] = [];
  times.forEach((t, i) => {
    const v = cover[i];
    if (t.endsWith(hh) && typeof v === 'number') out.push(v);
  });
  return out;
}

export interface CloudOdds {
  n: number;
  clear: number;
  partly: number;
  cloudy: number;
}

/** Share of samples that were mostly clear (≤ 25 % cloud), partly cloudy, or mostly cloudy (≥ 75 %). */
export function cloudOdds(samples: number[]): CloudOdds | null {
  if (samples.length === 0) return null;
  const n = samples.length;
  const clear = samples.filter((v) => v <= 25).length / n;
  const cloudy = samples.filter((v) => v >= 75).length / n;
  const partly = samples.filter((v) => v > 25 && v < 75).length / n;
  return { n, clear, partly, cloudy };
}

/** Whole days from `now` until `at` (0 when it is today or past). */
export const daysUntil = (at: Date, now: Date) => Math.max(0, Math.ceil((at.getTime() - now.getTime()) / 86_400_000));
