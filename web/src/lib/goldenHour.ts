/**
 * Golden hour and blue hour around sunrise and sunset, and where the Sun meets the horizon.
 * Photographers' usual limits: golden hour while the Sun is between 6° above and 4° below the horizon,
 * blue hour from 4° to 6° below. Times come from astronomy-engine for the place.
 */
import * as A from 'astronomy-engine';

export interface LightWindow {
  start: Date;
  end: Date;
}

export interface SunEdge {
  /** Sunrise or sunset. */
  at: Date;
  /** Compass bearing of the Sun at that moment, degrees from north. */
  azimuth: number;
  golden: LightWindow | null;
  blue: LightWindow | null;
}

const find = (obs: A.Observer, dir: 1 | -1, from: Date, alt: number): Date | null =>
  A.SearchAltitude(A.Body.Sun, obs, dir, from, 1, alt)?.date ?? null;

/** Morning (rising) and evening (setting) light for the local day that starts at `dayStart`. */
export function sunEdges(lat: number, lon: number, dayStart: Date): { rise: SunEdge | null; set: SunEdge | null } {
  const obs = new A.Observer(lat, lon, 0);
  const edge = (dir: 1 | -1): SunEdge | null => {
    const at = A.SearchRiseSet(A.Body.Sun, obs, dir, dayStart, 1)?.date ?? null;
    if (!at || at.getTime() - dayStart.getTime() > 86_400_000) return null;
    const eq = A.Equator(A.Body.Sun, at, obs, true, true);
    const azimuth = A.Horizon(at, obs, eq.ra, eq.dec, 'normal').azimuth;
    // Rising: blue (-6 → -4), then golden (-4 → +6). Setting: golden (+6 → -4), then blue (-4 → -6).
    const from = new Date(at.getTime() - 3 * 3_600_000);
    const p6 = find(obs, dir, from, 6);
    const m4 = find(obs, dir, from, -4);
    const m6 = find(obs, dir, from, -6);
    const near = (d: Date | null) => (d && Math.abs(d.getTime() - at.getTime()) < 3 * 3_600_000 ? d : null);
    const [a6, a4, a66] = [near(p6), near(m4), near(m6)];
    const golden = a6 && a4 ? (dir === 1 ? { start: a4, end: a6 } : { start: a6, end: a4 }) : null;
    const blue = a4 && a66 ? (dir === 1 ? { start: a66, end: a4 } : { start: a4, end: a66 }) : null;
    return { at, azimuth, golden, blue };
  };
  return { rise: edge(1), set: edge(-1) };
}
