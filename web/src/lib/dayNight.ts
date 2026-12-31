import * as A from 'astronomy-engine';
import { subsolar } from './batch9';

const D2R = Math.PI / 180;

/**
 * The latitudes on one meridian where the Sun's centre is below `altDeg` (geometric, no refraction), as one
 * [south, north] interval in degrees, or null when the Sun is above that height along the whole meridian.
 * `hourAngleDeg` is the meridian's longitude minus the subsolar longitude; `decDeg` the Sun's declination.
 * sin(alt) = sinφ·sinδ + cosφ·cosδ·cosH = R·sin(φ + ψ), so the edges solve sin(φ + ψ) = sin(alt)/R. The region
 * below a height of 0° or less is a cap around the anti-solar point, so each meridian crosses it at most once.
 */
export function darkInterval(hourAngleDeg: number, decDeg: number, altDeg: number): [number, number] | null {
  const a = Math.sin(decDeg * D2R), b = Math.cos(decDeg * D2R) * Math.cos(hourAngleDeg * D2R);
  const r = Math.hypot(a, b), psi = Math.atan2(b, a), s = Math.sin(altDeg * D2R);
  const f = (phi: number) => r * Math.sin(phi + psi);
  const cuts = [-Math.PI / 2, Math.PI / 2];
  if (Math.abs(s / r) <= 1) {
    const base = Math.asin(s / r);
    for (const c of [base - psi, Math.PI - base - psi])
      for (let k = -2; k <= 2; k += 1) {
        const phi = c + 2 * Math.PI * k;
        if (phi > -Math.PI / 2 && phi < Math.PI / 2) cuts.push(phi);
      }
  }
  cuts.sort((x, y) => x - y);
  let lo: number | null = null, hi: number | null = null;
  for (let i = 0; i + 1 < cuts.length; i += 1) {
    if (cuts[i + 1]! - cuts[i]! < 1e-9) continue;
    if (f((cuts[i]! + cuts[i + 1]!) / 2) < s) {
      lo = lo === null ? cuts[i]! : Math.min(lo, cuts[i]!);
      hi = hi === null ? cuts[i + 1]! : Math.max(hi, cuts[i + 1]!);
    }
  }
  return lo === null || hi === null ? null : [lo / D2R, hi / D2R];
}

/**
 * Everywhere the Sun is below `altDeg` at time `t`, as an SVG path in the 360 × 180 equirectangular box used by
 * the day and night map (x = lon + 180, y = 90 − lat). 0 gives night, −6 the end of civil twilight, −12 nautical,
 * −18 astronomical. Sampled every degree of longitude; a region that does not reach a pole becomes one or two
 * closed shapes (two when it crosses the 180° meridian).
 */
export function belowPath(t: Date, altDeg: number): string {
  const sun = subsolar(t);
  const cols: ([number, number] | null)[] = [];
  for (let lon = -180; lon <= 180; lon += 1) cols.push(darkInterval(lon - sun.lon, sun.lat, altDeg));
  const shapes: string[] = [];
  let i = 0;
  while (i < cols.length) {
    if (!cols[i]) { i += 1; continue; }
    const start = i;
    while (i < cols.length && cols[i]) i += 1;
    const run = cols.slice(start, i) as [number, number][];
    const top = run.map(([, n], k) => `${start + k},${(90 - n).toFixed(2)}`);
    const bottom = run.map(([s], k) => `${start + k},${(90 - s).toFixed(2)}`).reverse();
    shapes.push(`M${top.join('L')}L${bottom.join('L')}Z`);
  }
  return shapes.join('');
}

export type LightPhase = 'day' | 'civil' | 'nautical' | 'astronomical' | 'night';

/** Daylight, the three twilights or full night, from the Sun's altitude in degrees. */
export function lightPhase(alt: number): LightPhase {
  return alt > 0 ? 'day' : alt > -6 ? 'civil' : alt > -12 ? 'nautical' : alt > -18 ? 'astronomical' : 'night';
}

export const PHASE_WORDS: Record<LightPhase, string> = {
  day: 'Daylight',
  civil: 'Civil twilight',
  nautical: 'Nautical twilight',
  astronomical: 'Astronomical twilight',
  night: 'Night',
};

/** A wall-clock date and time ("2026-12-31", "18:30") in IANA zone `tz` (or the viewer's zone) as an instant. */
export function zonedToUtc(ymd: string, hm: string, tz: string | null): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(ymd), h = /^(\d{2}):(\d{2})$/.exec(hm);
  if (!m || !h) return null;
  const wall = Date.UTC(+m[1]!, +m[2]! - 1, +m[3]!, +h[1]!, +h[2]!);
  if (Number.isNaN(wall)) return null;
  const offset = (at: number) => {
    const p = localParts(new Date(at), tz);
    const [y, mo, d] = p.ymd.split('-').map(Number) as [number, number, number];
    const [hh, mm] = p.hm.split(':').map(Number) as [number, number];
    return Date.UTC(y, mo - 1, d, hh, mm) - Math.floor(at / 60_000) * 60_000;
  };
  let guess = wall - offset(wall);
  guess = wall - offset(guess);
  return new Date(guess);
}

/** The local date ("YYYY-MM-DD") and 24-hour time ("HH:MM") of instant `t` in zone `tz` (or the viewer's zone). */
export function localParts(t: Date, tz: string | null): { ymd: string; hm: string } {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: tz ?? undefined,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(t);
  const g = (k: string) => parts.find((p) => p.type === k)?.value ?? '00';
  return { ymd: `${g('year')}-${g('month')}-${g('day')}`, hm: `${g('hour')}:${g('minute')}` };
}

/** The year's equinoxes and solstices (astronomy-engine), for jumping the map to the turning points. */
export function turningPoints(year: number): { label: string; at: Date }[] {
  const s = A.Seasons(year);
  return [
    { label: 'March equinox', at: s.mar_equinox.date },
    { label: 'June solstice', at: s.jun_solstice.date },
    { label: 'September equinox', at: s.sep_equinox.date },
    { label: 'December solstice', at: s.dec_solstice.date },
  ];
}
