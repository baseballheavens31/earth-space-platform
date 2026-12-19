/**
 * Comets from NASA/JPL's Small-Body Database: where each is and how bright it should be, from its orbital
 * elements (two-body motion around the Sun) and JPL's total-magnitude parameters M1 and K1:
 *   m = M1 + 5 log10(Δ) + K1 log10(r)   (Δ = distance from Earth, r = from the Sun, in AU).
 * Comets often brighten or fade unexpectedly, so these are predictions, and the page says so.
 */
import * as A from 'astronomy-engine';

export interface CometElements {
  name: string;
  designation: string;
  /** Perihelion distance (AU), eccentricity, and angles in degrees, ecliptic J2000. */
  q: number;
  e: number;
  i: number;
  node: number;
  peri: number;
  /** Time of perihelion, Julian Date (TDB). */
  tp: number;
  M1: number | null;
  K1: number | null;
}

const GAUSS_K = 0.01720209895; // rad/day, Gaussian gravitational constant
const OBLIQUITY = (23.4392911 * Math.PI) / 180;
const RAD = Math.PI / 180;
const jd = (d: Date) => d.getTime() / 86_400_000 + 2440587.5;

/** Parse the SBDB query API's { fields, data } table. Rows without usable elements are skipped. */
export function parseSbdbComets(json: unknown): CometElements[] {
  const o = json as { fields?: unknown; data?: unknown } | null;
  if (!o || !Array.isArray(o.fields) || !Array.isArray(o.data)) return [];
  const f = o.fields as string[];
  const col = (row: unknown[], name: string) => row[f.indexOf(name)];
  const num = (v: unknown) => (v === null || v === undefined || v === '' ? NaN : Number(v));
  return (o.data as unknown[][]).flatMap((row) => {
    const q = num(col(row, 'q'));
    const e = num(col(row, 'e'));
    const i = num(col(row, 'i'));
    const node = num(col(row, 'om'));
    const peri = num(col(row, 'w'));
    const tp = num(col(row, 'tp'));
    if (![q, e, i, node, peri, tp].every(Number.isFinite) || q <= 0) return [];
    const M1 = num(col(row, 'M1'));
    const K1 = num(col(row, 'K1'));
    return [
      {
        name: String(col(row, 'full_name') ?? '').trim(),
        designation: String(col(row, 'pdes') ?? '').trim(),
        q,
        e,
        i,
        node,
        peri,
        tp,
        M1: Number.isFinite(M1) ? M1 : null,
        K1: Number.isFinite(K1) ? K1 : null,
      },
    ];
  });
}

/** Heliocentric position (AU, equatorial J2000, same frame as astronomy-engine's EQJ vectors). */
export function cometHelio(c: CometElements, t: Date): [number, number, number] {
  const dt = jd(t) - c.tp;
  let x: number;
  let y: number;
  if (Math.abs(c.e - 1) < 1e-4) {
    // Parabolic: Barker's equation.
    const W = (3 * GAUSS_K * dt) / Math.sqrt(2 * c.q * c.q * c.q);
    const s = Math.cbrt(W / 2 + Math.sqrt((W * W) / 4 + 1)) - Math.cbrt(-(W / 2) + Math.sqrt((W * W) / 4 + 1));
    const nu = 2 * Math.atan(s);
    const r = c.q * (1 + s * s);
    x = r * Math.cos(nu);
    y = r * Math.sin(nu);
  } else if (c.e < 1) {
    const a = c.q / (1 - c.e);
    const M = (GAUSS_K / Math.sqrt(a * a * a)) * dt;
    let E = c.e < 0.8 ? M : Math.PI * Math.sign(Math.sin(M)) || M;
    for (let k = 0; k < 60; k += 1) {
      const d = (E - c.e * Math.sin(E) - M) / (1 - c.e * Math.cos(E));
      E -= d;
      if (Math.abs(d) < 1e-12) break;
    }
    x = a * (Math.cos(E) - c.e);
    y = a * Math.sqrt(1 - c.e * c.e) * Math.sin(E);
  } else {
    const a = c.q / (c.e - 1);
    const M = (GAUSS_K / Math.sqrt(a * a * a)) * dt;
    let H = Math.asinh(M / c.e);
    for (let k = 0; k < 60; k += 1) {
      const d = (c.e * Math.sinh(H) - H - M) / (c.e * Math.cosh(H) - 1);
      H -= d;
      if (Math.abs(d) < 1e-12) break;
    }
    x = a * (c.e - Math.cosh(H));
    y = a * Math.sqrt(c.e * c.e - 1) * Math.sinh(H);
  }
  // Orbit plane -> ecliptic J2000.
  const [w, i, om] = [c.peri * RAD, c.i * RAD, c.node * RAD];
  const cw = Math.cos(w), sw = Math.sin(w), ci = Math.cos(i), si = Math.sin(i), co = Math.cos(om), so = Math.sin(om);
  const xe = (co * cw - so * sw * ci) * x + (-co * sw - so * cw * ci) * y;
  const ye = (so * cw + co * sw * ci) * x + (-so * sw + co * cw * ci) * y;
  const ze = sw * si * x + cw * si * y;
  // Ecliptic -> equatorial J2000.
  return [xe, ye * Math.cos(OBLIQUITY) - ze * Math.sin(OBLIQUITY), ye * Math.sin(OBLIQUITY) + ze * Math.cos(OBLIQUITY)];
}

export interface CometView {
  comet: CometElements;
  /** Distances in AU. */
  sunAu: number;
  earthAu: number;
  /** Predicted total magnitude (smaller is brighter), or null without M1/K1. */
  magnitude: number | null;
  /** Angle between the comet and the Sun as seen from Earth, degrees. Under about 20° it is lost in twilight. */
  elongationDeg: number;
  constellation: string;
  ra: number;
  dec: number;
}

export function cometView(c: CometElements, t: Date): CometView {
  const h = cometHelio(c, t);
  const at = A.MakeTime(t);
  const earth = A.HelioVector(A.Body.Earth, at);
  // Light-time: where the comet was when the light we see left it.
  const geo0: [number, number, number] = [h[0] - earth.x, h[1] - earth.y, h[2] - earth.z];
  const lt = Math.hypot(...geo0) * 0.0057755183; // days per AU
  const h2 = cometHelio(c, new Date(t.getTime() - lt * 86_400_000));
  const g: [number, number, number] = [h2[0] - earth.x, h2[1] - earth.y, h2[2] - earth.z];
  const earthAu = Math.hypot(...g);
  const sunAu = Math.hypot(...h2);
  const eq = A.EquatorFromVector(new A.Vector(g[0], g[1], g[2], at));
  const sunGeo = [-earth.x, -earth.y, -earth.z];
  const cosE = (g[0] * sunGeo[0]! + g[1] * sunGeo[1]! + g[2] * sunGeo[2]!) / (earthAu * Math.hypot(earth.x, earth.y, earth.z));
  return {
    comet: c,
    sunAu,
    earthAu,
    magnitude: c.M1 !== null && c.K1 !== null ? c.M1 + 5 * Math.log10(earthAu) + c.K1 * Math.log10(sunAu) : null,
    elongationDeg: (Math.acos(Math.max(-1, Math.min(1, cosE))) * 180) / Math.PI,
    constellation: A.Constellation(eq.ra, eq.dec).name,
    ra: eq.ra,
    dec: eq.dec,
  };
}

/** Altitude and azimuth (degrees) of a comet for an observer. */
export function cometHorizon(v: Pick<CometView, 'ra' | 'dec'>, t: Date, lat: number, lon: number): { altitude: number; azimuth: number } {
  const h = A.Horizon(A.MakeTime(t), new A.Observer(lat, lon, 0), v.ra, v.dec, 'normal');
  return { altitude: h.altitude, azimuth: h.azimuth };
}

/**
 * The best time to look tonight: during astronomical darkness (Sun below -12°, nautical, so twilight comets
 * count) in the next 24 hours, the moment the comet is highest. Null if it is never up then.
 */
export function bestCometTime(v: Pick<CometView, 'ra' | 'dec'>, from: Date, lat: number, lon: number): { time: Date; altitude: number; azimuth: number } | null {
  const obs = new A.Observer(lat, lon, 0);
  let best: { time: Date; altitude: number; azimuth: number } | null = null;
  for (let m = 0; m <= 24 * 60; m += 10) {
    const t = new Date(from.getTime() + m * 60_000);
    const at = A.MakeTime(t);
    const sun = A.Equator(A.Body.Sun, at, obs, true, true);
    if (A.Horizon(at, obs, sun.ra, sun.dec, 'normal').altitude > -12) continue;
    const h = cometHorizon(v, t, lat, lon);
    if (h.altitude > 8 && (!best || h.altitude > best.altitude)) best = { time: t, ...h };
  }
  return best;
}

/** Plain words for a magnitude. */
export function cometBrightnessWords(m: number | null): string {
  if (m === null) return 'Brightness not predicted';
  if (m <= 4) return 'Easy to see with the naked eye from a dark place';
  if (m <= 6) return 'At the limit of the naked eye in a dark sky; easy in binoculars';
  if (m <= 9) return 'Binoculars or a small telescope';
  if (m <= 12) return 'A small telescope';
  return 'A large telescope';
}
