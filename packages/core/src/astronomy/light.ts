/**
 * Daylight phenomena for a place and day, from the Sun's altitude (astronomy-engine):
 * golden hour (Sun between +6° and −4°), blue hour (−4° to −6°), when a rainbow is possible
 * (Sun above the horizon but below 42°, the radius of the primary bow), and shadow length.
 * The golden and blue hour limits follow common photographers' usage; they are conventions, not
 * physical boundaries.
 */
import * as A from 'astronomy-engine';

export const GOLDEN_HIGH = 6;
export const GOLDEN_LOW = -4;
export const BLUE_LOW = -6;
export const RAINBOW_MAX_SUN = 42;

export interface Window {
  start: Date;
  end: Date;
}
export interface LightDay {
  morningBlue: Window | null;
  morningGolden: Window | null;
  eveningGolden: Window | null;
  eveningBlue: Window | null;
  /** Times when a rainbow can form (rain opposite the Sun needed too). Empty if the Sun never rises. */
  rainbow: Window[];
  /** Highest the Sun gets today, degrees. */
  maxSunAltitude: number;
}

const cross = (obs: A.Observer, dir: 1 | -1, from: Date, alt: number, limitDays = 1): Date | null =>
  A.SearchAltitude(A.Body.Sun, obs, dir, from, limitDays, alt)?.date ?? null;

/** Geometric altitude of the Sun's centre (no refraction), as twilight boundaries are defined. */
export function sunAltitude(lat: number, lon: number, t: Date): number {
  const obs = new A.Observer(lat, lon, 0);
  const eq = A.Equator(A.Body.Sun, t, obs, true, true);
  return A.Horizon(t, obs, eq.ra, eq.dec).altitude;
}

/** The Sun's altitude and azimuth (degrees, azimuth clockwise from north). */
export function sunPosition(lat: number, lon: number, t: Date): { altitude: number; azimuth: number } {
  const obs = new A.Observer(lat, lon, 0);
  const eq = A.Equator(A.Body.Sun, t, obs, true, true);
  const h = A.Horizon(t, obs, eq.ra, eq.dec);
  return { altitude: h.altitude, azimuth: h.azimuth };
}

/**
 * Where a rainbow would be if there were rain in front of you now: centred on the point opposite the Sun,
 * 42° out (primary) and 51° (secondary). Null when the Sun is down or too high for any of the bow to clear the
 * horizon.
 */
export function rainbowNow(lat: number, lon: number, t: Date): { lookAzimuth: number; primaryTopDeg: number; secondaryTopDeg: number } | null {
  const s = sunPosition(lat, lon, t);
  if (s.altitude <= 0 || s.altitude >= 42) return null;
  return { lookAzimuth: (s.azimuth + 180) % 360, primaryTopDeg: 42 - s.altitude, secondaryTopDeg: 51 - s.altitude };
}

/** Windows for the local day that starts at `dayStart` (local midnight as a Date). */
export function lightDay(lat: number, lon: number, dayStart: Date): LightDay {
  const obs = new A.Observer(lat, lon, 0);
  const dayEnd = new Date(dayStart.getTime() + 86_400_000);
  const inDay = (d: Date | null) => (d && d >= dayStart && d < dayEnd ? d : null);
  const up = (alt: number) => inDay(cross(obs, 1, dayStart, alt));
  const down = (alt: number) => inDay(cross(obs, -1, dayStart, alt));
  const win = (a: Date | null, b: Date | null): Window | null => (a && b && b > a ? { start: a, end: b } : null);

  let maxSunAltitude = -90;
  for (let m = 0; m < 1440; m += 10)
    maxSunAltitude = Math.max(maxSunAltitude, sunAltitude(lat, lon, new Date(dayStart.getTime() + m * 60_000)));

  const sunrise = up(0);
  const sunset = down(0);
  const rainbow: Window[] = [];
  if (maxSunAltitude > 0) {
    if (maxSunAltitude <= RAINBOW_MAX_SUN) {
      const w = win(sunrise ?? dayStart, sunset ?? dayEnd);
      if (w) rainbow.push(w);
    } else {
      const r1 = win(sunrise ?? dayStart, up(RAINBOW_MAX_SUN));
      const r2 = win(down(RAINBOW_MAX_SUN), sunset ?? dayEnd);
      if (r1) rainbow.push(r1);
      if (r2) rainbow.push(r2);
    }
  }
  return {
    morningBlue: win(up(BLUE_LOW), up(GOLDEN_LOW)),
    morningGolden: win(up(GOLDEN_LOW), up(GOLDEN_HIGH)),
    eveningGolden: win(down(GOLDEN_HIGH), down(GOLDEN_LOW)),
    eveningBlue: win(down(GOLDEN_LOW), down(BLUE_LOW)),
    rainbow,
    maxSunAltitude,
  };
}

/** Length of the shadow of an object of height 1, or null when the Sun is down. */
export function shadowRatio(sunAltitudeDeg: number): number | null {
  return sunAltitudeDeg <= 0 ? null : 1 / Math.tan((sunAltitudeDeg * Math.PI) / 180);
}
