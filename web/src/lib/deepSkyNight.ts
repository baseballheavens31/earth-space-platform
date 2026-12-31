/**
 * Planning a deep-sky night: when the Moon is down during full darkness, how big an object looks next to the
 * Moon, and when the next new Moon is.
 */
import * as A from 'astronomy-engine';
import type { DarkWindow } from './batch5';

export interface MoonFree {
  /** Minutes of full darkness with the Moon below the horizon. */
  minutes: number;
  /** The stretches of that time, in order. */
  spans: { from: Date; to: Date }[];
}

/** The part of a dark window with the Moon below the horizon, sampled every `stepMin` minutes. */
export function moonFreeDark(lat: number, lon: number, w: DarkWindow, stepMin = 5): MoonFree {
  const obs = new A.Observer(lat, lon, 0);
  const spans: { from: Date; to: Date }[] = [];
  let open: Date | null = null;
  const end = w.end.getTime();
  for (let ms = w.start.getTime(); ; ms = Math.min(end, ms + stepMin * 60_000)) {
    const t = new Date(ms);
    const eq = A.Equator(A.Body.Moon, t, obs, true, true);
    // Up as soon as the top of the disc clears the horizon (refraction plus the Moon's half-width, about 0.8°).
    const down = A.Horizon(t, obs, eq.ra, eq.dec, 'normal').altitude < -0.8;
    if (down && !open) open = t;
    if ((!down || ms === end) && open) {
      spans.push({ from: open, to: t });
      open = null;
    }
    if (ms === end) break;
  }
  const minutes = Math.round(spans.reduce((s, x) => s + (x.to.getTime() - x.from.getTime()), 0) / 60_000);
  return { minutes, spans };
}

const MOON_ARCMIN = 31;

/** An object's apparent size: arcseconds, arcminutes or degrees, and how it compares with the full Moon when large. */
export function sizeText(arcmin: number | null): string {
  if (arcmin === null || !(arcmin > 0)) return '—';
  const size = arcmin < 1 ? `${Math.round(arcmin * 60)}″` : arcmin < 60 ? `${Math.round(arcmin)}′` : `${(arcmin / 60).toFixed(1)}°`;
  if (arcmin < MOON_ARCMIN * 0.75) return size;
  const x = arcmin / MOON_ARCMIN;
  return `${size} (${x < 1.25 ? 'about the Moon’s width' : `${x.toFixed(1)}× the Moon`})`;
}

/** The next new Moon after `from`. */
export function nextNewMoon(from: Date): Date | null {
  return A.SearchMoonPhase(0, from, 40)?.date ?? null;
}

/** "YYYY-MM-DD" from a query string, if it is a real calendar date. */
export function parseNightDate(s: string | null): string | null {
  const m = s ? /^(\d{4})-(\d{2})-(\d{2})$/.exec(s) : null;
  if (!m) return null;
  const d = new Date(Date.UTC(+m[1]!, +m[2]! - 1, +m[3]!));
  return d.getUTCFullYear() === +m[1]! && d.getUTCMonth() === +m[2]! - 1 && d.getUTCDate() === +m[3]! && +m[1]! >= 1900 && +m[1]! <= 2100 ? s : null;
}
