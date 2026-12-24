import * as A from 'astronomy-engine';
import * as geomagnetismNs from 'geomagnetism';

// geomagnetism is CommonJS: Node's ESM loader (used by the prerender) exposes it only as a default export.
type MagModel = (typeof import('geomagnetism'))['model'];
const magModel: MagModel =
  (geomagnetismNs as unknown as { model?: MagModel }).model ?? (geomagnetismNs as unknown as { default: { model: MagModel } }).default.model;

const D2R = Math.PI / 180;

// ---------- Darkness and deep-sky objects ----------

export interface DarkWindow {
  start: Date;
  end: Date;
}

/** Tonight's astronomical darkness (Sun below −18°), starting from local evening; null in polar summer. */
export function darkWindow(lat: number, lon: number, from: Date): DarkWindow | null {
  const obs = new A.Observer(lat, lon, 0);
  const start = A.SearchAltitude(A.Body.Sun, obs, -1, from, 1, -18);
  if (!start) return null;
  const end = A.SearchAltitude(A.Body.Sun, obs, +1, start.date, 1, -18);
  if (!end) return null;
  return { start: start.date, end: end.date };
}

export interface DeepSky {
  m: number;
  ngc: string | null;
  name: string | null;
  type: string;
  ra: number;
  dec: number;
  mag: number | null;
  const: string | null;
  sizeArcmin: number | null;
}

export interface Placed {
  obj: DeepSky;
  bestAlt: number;
  bestTime: Date;
  bestAz: number;
}

/** Highest altitude of each object during the window, sampled every 15 minutes. */
export function placeObjects(objs: DeepSky[], lat: number, lon: number, w: DarkWindow): Placed[] {
  const obs = new A.Observer(lat, lon, 0);
  const times: Date[] = [];
  for (let t = w.start.getTime(); t <= w.end.getTime(); t += 15 * 60_000) times.push(new Date(t));
  return objs.map((obj) => {
    let best = { alt: -90, az: 0, t: times[0] ?? w.start };
    for (const t of times) {
      const h = A.Horizon(t, obs, obj.ra / 15, obj.dec, 'normal');
      if (h.altitude > best.alt) best = { alt: h.altitude, az: h.azimuth, t };
    }
    return { obj, bestAlt: best.alt, bestTime: best.t, bestAz: best.az };
  });
}

/** What you need to see it: eyes, binoculars or a telescope, by brightness and how spread out it is. */
export function gear(mag: number | null): 'Eyes in a dark sky' | 'Binoculars' | 'Small telescope' | 'Telescope' {
  if (mag === null) return 'Telescope';
  if (mag <= 4.5) return 'Eyes in a dark sky';
  if (mag <= 8) return 'Binoculars';
  if (mag <= 10) return 'Small telescope';
  return 'Telescope';
}

export const COMPASS = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
export const compass8 = (az: number) => COMPASS[Math.round((((az % 360) + 360) % 360) / 45) % 8]!;

// ---------- Magnetic declination (NOAA/NGA World Magnetic Model 2025) ----------

export interface Magnetic {
  declination: number;
  inclination: number;
  totalNt: number;
  /** Change in declination per year, degrees (positive = moving east). */
  yearlyChange: number;
  model: string;
}

export function magneticAt(lat: number, lon: number, t: Date): Magnetic {
  const m = magModel(t);
  const p = m.point([lat, lon]);
  const next = magModel(new Date(t.getTime() + 365.25 * 86_400_000)).point([lat, lon]);
  return { declination: p.decl, inclination: p.incl, totalNt: p.f, yearlyChange: next.decl - p.decl, model: 'WMM-2025' };
}

/** "12.5° W" / "3.1° E". */
export const declText = (d: number) => `${Math.abs(d).toFixed(1)}° ${d < 0 ? 'W' : 'E'}`;

// ---------- Sun geometry ----------

export function sunAt(lat: number, lon: number, t: Date): { alt: number; az: number } {
  const obs = new A.Observer(lat, lon, 0);
  const eq = A.Equator(A.Body.Sun, t, obs, true, true);
  const h = A.Horizon(t, obs, eq.ra, eq.dec, 'normal');
  return { alt: h.altitude, az: h.azimuth };
}

/** Shadow length for an object of `height`, or null when the Sun is down or too low to cast a measurable shadow. */
export function shadowLength(height: number, sunAltDeg: number): number | null {
  if (sunAltDeg <= 0.5) return null;
  return height / Math.tan(sunAltDeg * D2R);
}

/** The Sun's height at solar noon on a date: 90° − |latitude − solar declination|. */
export function noonAltitude(lat: number, t: Date): number {
  const eq = A.Equator(A.Body.Sun, t, new A.Observer(0, 0, 0), true, true);
  return 90 - Math.abs(lat - eq.dec);
}

/** Rule-of-thumb fixed tilts for solar panels facing the equator. */
export function panelTilt(lat: number): { yearRound: number; winter: number; summer: number } {
  const a = Math.abs(lat);
  return { yearRound: Math.round(a), winter: Math.min(90, Math.round(a + 15)), summer: Math.max(0, Math.round(a - 15)) };
}

// ---------- Astrophotography exposure ----------

export const SENSORS = [
  { id: 'ff', label: 'Full frame (36 × 24 mm)', crop: 1, widthMm: 36 },
  { id: 'apsc-nikon', label: 'APS-C, Nikon, Sony, Fujifilm (crop 1.5)', crop: 1.5, widthMm: 23.5 },
  { id: 'apsc-canon', label: 'APS-C, Canon (crop 1.6)', crop: 1.6, widthMm: 22.3 },
  { id: 'mft', label: 'Micro Four Thirds (crop 2)', crop: 2, widthMm: 17.3 },
  { id: 'phone', label: 'Phone main camera (about crop 6)', crop: 6, widthMm: 6 },
] as const;

/** The classic 500 rule: longest exposure, seconds, before stars visibly trail. */
export const rule500 = (focalMm: number, crop: number) => 500 / (focalMm * crop);

/**
 * The simplified NPF rule (Frédéric Michaud, Société Astronomique de France): (35 × N + 30 × p) ÷ f,
 * with N the f-number, p the pixel pitch in micrometres and f the real focal length in millimetres.
 * Stars near the celestial poles move more slowly, so the time can be divided by cos(declination).
 */
export function npf(focalMm: number, fNumber: number, pixelUm: number, decDeg = 0): number {
  const t = (35 * fNumber + 30 * pixelUm) / focalMm;
  return t / Math.max(0.1, Math.cos(Math.min(85, Math.abs(decDeg)) * D2R));
}

/** Pixel pitch, micrometres, from sensor width and megapixels on a 3:2 sensor. */
export function pixelPitch(widthMm: number, megapixels: number): number {
  const across = Math.sqrt((megapixels * 1e6 * 3) / 2);
  return (widthMm * 1000) / across;
}
