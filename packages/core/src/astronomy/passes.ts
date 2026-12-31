/**
 * Satellite pass prediction from CelesTrak GP elements (OMM JSON), using satellite.js (SGP4, MIT).
 * A pass is "visible" when the satellite is above 10 degrees, the observer's sky is dark enough
 * (Sun at least 4 degrees below the horizon; space stations are bright enough to see in civil twilight)
 * and the satellite itself is in sunlight. Checked against Heavens-Above for London, 17 to 19 Dec 2026
 * (test/near-earth.test.ts): start times within a minute, peak altitudes within 3 degrees.
 * Earth's shadow is modelled as a cylinder, which is accurate to well under a minute for low orbits.
 */
import * as S from 'satellite.js';
import * as A from 'astronomy-engine';
import { z } from 'zod';
import { ProviderError } from '../types';

export const Omm = z
  .object({
    OBJECT_NAME: z.string(),
    OBJECT_ID: z.string(),
    EPOCH: z.string(),
    MEAN_MOTION: z.number(),
    ECCENTRICITY: z.number(),
    INCLINATION: z.number(),
    RA_OF_ASC_NODE: z.number(),
    ARG_OF_PERICENTER: z.number(),
    MEAN_ANOMALY: z.number(),
    NORAD_CAT_ID: z.number(),
    BSTAR: z.number(),
    MEAN_MOTION_DOT: z.number(),
    MEAN_MOTION_DDOT: z.number(),
    EPHEMERIS_TYPE: z.number().optional(),
    CLASSIFICATION_TYPE: z.string().optional(),
    ELEMENT_SET_NO: z.number().optional(),
    REV_AT_EPOCH: z.number().optional(),
  })
  .passthrough();
export type OmmRecord = z.infer<typeof Omm>;

export function parseGp(json: unknown): OmmRecord[] {
  if (!Array.isArray(json)) throw new ProviderError('schema', 'The CelesTrak response was not a list of orbital elements.');
  return json.flatMap((x) => {
    const r = Omm.safeParse(x);
    return r.success ? [r.data] : [];
  });
}

const RAD = 180 / Math.PI;
const EARTH_RADIUS_KM = 6371;

export interface PassPoint {
  time: Date;
  altitudeDeg: number;
  azimuthDeg: number;
}

export interface Pass {
  start: PassPoint;
  peak: PassPoint;
  end: PassPoint;
  /** True when at least part of the pass is visible to the eye (dark sky, satellite sunlit). */
  visible: boolean;
  /** The visible stretch, when there is one: where it appears, where it is highest, where it disappears. */
  visibleFrom: PassPoint | null;
  visiblePeak: PassPoint | null;
  visibleUntil: PassPoint | null;
  /** How the visible stretch ends: it drops below the minimum altitude, enters Earth's shadow, or the dawn sky gets too bright. */
  endReason: 'sets' | 'shadow' | 'daylight' | null;
}

/** Sun altitude at or below which the sky is dark enough to see a bright satellite. */
export const SKY_DARK_SUN_ALT_DEG = -4;

/** Visible stretches shorter than this are too brief to be useful and are not counted as visible. */
export const MIN_VISIBLE_SECONDS = 60;

function sunUnitVector(t: Date): [number, number, number] {
  const v = A.GeoVector(A.Body.Sun, t, true);
  const len = Math.hypot(v.x, v.y, v.z);
  return [v.x / len, v.y / len, v.z / len];
}

/** True when the satellite at ECI position r (km) is in sunlight (cylindrical shadow model). */
export function isSunlit(r: { x: number; y: number; z: number }, sun: [number, number, number]): boolean {
  const p = r.x * sun[0] + r.y * sun[1] + r.z * sun[2];
  if (p > 0) return true;
  const dx = r.x - p * sun[0];
  const dy = r.y - p * sun[1];
  const dz = r.z - p * sun[2];
  return Math.hypot(dx, dy, dz) > EARTH_RADIUS_KM;
}

export function satelliteAltitudeKm(omm: OmmRecord, at: Date): number | null {
  const pv = S.propagate(S.json2satrec(omm as unknown as S.OMMJsonObject), at);
  if (!pv || typeof pv.position === 'boolean' || !pv.position) return null;
  return S.eciToGeodetic(pv.position, S.gstime(at)).height;
}

export interface GroundPoint {
  lat: number;
  lon: number;
  altKm: number;
  /** Speed relative to the Earth's centre, km/s. */
  speedKms: number;
}

/** Where a satellite is over the Earth at a moment (sub-satellite point). */
export function groundPoint(omm: OmmRecord, at: Date): GroundPoint | null {
  const pv = S.propagate(S.json2satrec(omm as unknown as S.OMMJsonObject), at);
  if (!pv || typeof pv.position === 'boolean' || !pv.position || typeof pv.velocity === 'boolean' || !pv.velocity) return null;
  const g = S.eciToGeodetic(pv.position, S.gstime(at));
  const v = pv.velocity;
  return { lat: S.degreesLat(g.latitude), lon: S.degreesLong(g.longitude), altKm: g.height, speedKms: Math.hypot(v.x, v.y, v.z) };
}

/** The ground track from `before` minutes ago to `after` minutes ahead, split where it crosses the date line. */
export function groundTrack(omm: OmmRecord, at: Date, before = 45, after = 90, stepSec = 30): [number, number][][] {
  const rec = S.json2satrec(omm as unknown as S.OMMJsonObject);
  const lines: [number, number][][] = [[]];
  let prevLon: number | null = null;
  for (let s = -before * 60; s <= after * 60; s += stepSec) {
    const t = new Date(at.getTime() + s * 1000);
    const pv = S.propagate(rec, t);
    if (!pv || typeof pv.position === 'boolean' || !pv.position) continue;
    const g = S.eciToGeodetic(pv.position, S.gstime(t));
    const lon = S.degreesLong(g.longitude);
    if (prevLon !== null && Math.abs(lon - prevLon) > 180) lines.push([]);
    lines[lines.length - 1]!.push([lon, S.degreesLat(g.latitude)]);
    prevLon = lon;
  }
  return lines.filter((l) => l.length > 1);
}

export function predictPasses(omm: OmmRecord, lat: number, lon: number, start: Date, hours = 72, minAltitudeDeg = 10, stepSec = 20): Pass[] {
  const rec = S.json2satrec(omm as unknown as S.OMMJsonObject);
  const observerGd = { latitude: lat / RAD, longitude: lon / RAD, height: 0 };
  const obs = new A.Observer(lat, lon, 0);
  const passes: Pass[] = [];
  let cur: { start: PassPoint; peak: PassPoint; last: PassPoint; visFrom: PassPoint | null; visPeak: PassPoint | null; visUntil: PassPoint | null; afterVis: { lit: boolean; dark: boolean } | null } | null = null;

  // Far below the horizon the satellite can't reach the pass threshold for a while, so step further: a low orbit's
  // elevation changes by well under 10° a minute while below the horizon. Near the horizon, the normal step,
  // so pass times are exactly as with the normal step everywhere.
  let next = stepSec;
  for (let s = 0; s <= hours * 3600; s += next) {
    next = stepSec;
    const t = new Date(start.getTime() + s * 1000);
    const pv = S.propagate(rec, t);
    if (!pv || typeof pv.position === 'boolean' || !pv.position) continue;
    const look = S.ecfToLookAngles(observerGd, S.eciToEcf(pv.position, S.gstime(t)));
    const pt: PassPoint = { time: t, altitudeDeg: look.elevation * RAD, azimuthDeg: ((look.azimuth * RAD) % 360 + 360) % 360 };
    if (!cur && pt.altitudeDeg < minAltitudeDeg - 15) next = stepSec * Math.min(24, Math.max(1, Math.floor((minAltitudeDeg - 5 - pt.altitudeDeg) / 3)));
    if (pt.altitudeDeg >= minAltitudeDeg) {
      if (!cur) cur = { start: pt, peak: pt, last: pt, visFrom: null, visPeak: null, visUntil: null, afterVis: null };
      if (pt.altitudeDeg > cur.peak.altitudeDeg) cur.peak = pt;
      cur.last = pt;
      const eq = A.Equator(A.Body.Sun, t, obs, true, true);
      const sunAlt = A.Horizon(t, obs, eq.ra, eq.dec, 'normal').altitude;
      const lit = isSunlit(pv.position, sunUnitVector(t));
      const dark = sunAlt <= SKY_DARK_SUN_ALT_DEG;
      if (dark && lit) {
        cur.visFrom ??= pt;
        if (!cur.visPeak || pt.altitudeDeg > cur.visPeak.altitudeDeg) cur.visPeak = pt;
        cur.visUntil = pt;
        cur.afterVis = null;
      } else if (cur.visUntil && !cur.afterVis) {
        // First sample after the visible stretch: records why it ended.
        cur.afterVis = { lit, dark };
      }
    } else if (cur) {
      const seconds = cur.visFrom && cur.visUntil ? (cur.visUntil.time.getTime() - cur.visFrom.time.getTime()) / 1000 : 0;
      const visible = cur.visFrom !== null && seconds >= MIN_VISIBLE_SECONDS;
      passes.push({
        start: cur.start,
        peak: cur.peak,
        end: cur.last,
        visible,
        visibleFrom: visible ? cur.visFrom : null,
        visiblePeak: visible ? cur.visPeak : null,
        visibleUntil: visible ? cur.visUntil : null,
        endReason: !visible ? null : !cur.afterVis ? 'sets' : !cur.afterVis.lit ? 'shadow' : 'daylight',
      });
      cur = null;
    }
  }
  return passes;
}

// ---------- Transits of the Sun and Moon ----------

export interface Transit {
  body: 'Sun' | 'Moon';
  /** Moment the transit centre line passes closest to the observer. */
  time: Date;
  /** Distance (km) from the observer to the nearest point of the centre line, and the compass bearing to it. */
  distanceKm: number;
  bearingDeg: number;
  /** The nearest centre-line point. */
  lat: number;
  lon: number;
  /** Where the body and the satellite are in the observer's sky at that moment. */
  bodyAltitudeDeg: number;
  satAltitudeDeg: number;
  /** Angular separation (degrees) between satellite and body centre, seen from the observer. */
  separationDeg: number;
  /** Approximate time the satellite takes to cross the disc on the centre line (seconds). */
  crossingSeconds: number;
  /** Range from the observer to the satellite (km). */
  rangeKm: number;
}

const WGS_A = 6378.137;
const WGS_B = 6356.752314245;
const AU_KM = 149_597_870.7;

/** Body position (km) in the true-of-date equatorial frame, which matches SGP4's TEME to about a second of arc. */
function bodyOfDate(body: 'Sun' | 'Moon', t: Date): [number, number, number] {
  const v = A.RotateVector(A.Rotation_EQJ_EQD(t), A.GeoVector(body === 'Sun' ? A.Body.Sun : A.Body.Moon, t, true));
  return [v.x * AU_KM, v.y * AU_KM, v.z * AU_KM];
}

/**
 * Where the line from the body through the satellite meets the ground (WGS84 ellipsoid): standing there, the
 * satellite is exactly in front of the body's centre. Returns null when the line misses Earth.
 */
export function centreLinePoint(sat: [number, number, number], body: [number, number, number], gmst: number): { lat: number; lon: number } | null {
  const d: [number, number, number] = [sat[0] - body[0], sat[1] - body[1], sat[2] - body[2]];
  const len = Math.hypot(d[0], d[1], d[2]);
  const k = WGS_A / WGS_B; // stretch z so the ellipsoid becomes a sphere of radius a
  const p = [sat[0], sat[1], sat[2] * k];
  const u = [d[0] / len, d[1] / len, (d[2] / len) * k];
  const a = u[0]! ** 2 + u[1]! ** 2 + u[2]! ** 2;
  const b = 2 * (p[0]! * u[0]! + p[1]! * u[1]! + p[2]! * u[2]!);
  const c = p[0]! ** 2 + p[1]! ** 2 + p[2]! ** 2 - WGS_A ** 2;
  const disc = b * b - 4 * a * c;
  if (disc < 0) return null;
  const s = (-b - Math.sqrt(disc)) / (2 * a);
  if (s <= 0) return null;
  const hit = { x: sat[0] + (s * d[0]) / len, y: sat[1] + (s * d[1]) / len, z: sat[2] + (s * d[2]) / len };
  const g = S.eciToGeodetic(hit, gmst);
  return { lat: S.degreesLat(g.latitude), lon: ((S.degreesLong(g.longitude) + 540) % 360) - 180 };
}

function haversineKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const r = Math.PI / 180;
  const h = Math.sin(((lat2 - lat1) * r) / 2) ** 2 + Math.cos(lat1 * r) * Math.cos(lat2 * r) * Math.sin(((lon2 - lon1) * r) / 2) ** 2;
  return 2 * 6371.0088 * Math.asin(Math.min(1, Math.sqrt(h)));
}

function bearing(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const r = Math.PI / 180;
  const y = Math.sin((lon2 - lon1) * r) * Math.cos(lat2 * r);
  const x = Math.cos(lat1 * r) * Math.sin(lat2 * r) - Math.sin(lat1 * r) * Math.cos(lat2 * r) * Math.cos((lon2 - lon1) * r);
  return ((Math.atan2(y, x) / r) + 360) % 360;
}

/**
 * Upcoming moments when a satellite crosses the Sun or Moon as seen from somewhere within `radiusKm` of the observer.
 * Coarse 10 s search, then 0.2 s refinement around each close approach of the centre line.
 */
export function findTransits(omm: OmmRecord, lat: number, lon: number, start: Date, days = 7, radiusKm = 100): Transit[] {
  const rec = S.json2satrec(omm as unknown as S.OMMJsonObject);
  const observerGd = { latitude: lat / RAD, longitude: lon / RAD, height: 0 };
  const out: Transit[] = [];
  const end = start.getTime() + days * 86_400_000;

  const distAt = (body: 'Sun' | 'Moon', ms: number, bodyPos: [number, number, number]) => {
    const t = new Date(ms);
    const pv = S.propagate(rec, t);
    if (!pv || typeof pv.position === 'boolean' || !pv.position) return null;
    const pos: [number, number, number] = [pv.position.x, pv.position.y, pv.position.z];
    const pt = centreLinePoint(pos, bodyPos, S.gstime(t));
    if (!pt) return null;
    return { d: haversineKm(lat, lon, pt.lat, pt.lon), pt, pos, t };
  };

  for (const body of ['Sun', 'Moon'] as const) {
    let bodyPos = bodyOfDate(body, start);
    let bodyAt = start.getTime();
    let prev: number | null = null;
    let falling = false;
    for (let ms = start.getTime(); ms <= end; ms += 10_000) {
      if (ms - bodyAt > 600_000) { bodyPos = bodyOfDate(body, new Date(ms)); bodyAt = ms; }
      const r = distAt(body, ms, bodyPos);
      const d = r ? r.d : null;
      // A local minimum of distance in the coarse grid that is not too far away: refine it.
      if (d !== null && prev !== null && d > prev && falling && prev < radiusKm + 1_500) {
        let best: NonNullable<ReturnType<typeof distAt>> | null = null;
        const bp = bodyOfDate(body, new Date(ms - 10_000));
        for (let f = ms - 20_000; f <= ms; f += 200) {
          const x = distAt(body, f, bp);
          if (x && (!best || x.d < best.d)) best = x;
        }
        if (best && best.d <= radiusKm) {
          const ecf = S.eciToEcf({ x: best.pos[0], y: best.pos[1], z: best.pos[2] }, S.gstime(best.t));
          const look = S.ecfToLookAngles(observerGd, ecf);
          const obs = new A.Observer(lat, lon, 0);
          const eq = A.Equator(body === 'Sun' ? A.Body.Sun : A.Body.Moon, best.t, obs, true, true);
          const hor = A.Horizon(best.t, obs, eq.ra, eq.dec); // no refraction: it bends the satellite and the body alike
          const satAlt = look.elevation * RAD;
          if (hor.altitude > 0 && satAlt > 0) {
            const satAz = look.azimuth;
            const ba = hor.altitude / RAD, bz = hor.azimuth / RAD, sa = look.elevation;
            const sep = Math.acos(Math.min(1, Math.sin(ba) * Math.sin(sa) + Math.cos(ba) * Math.cos(sa) * Math.cos(bz - satAz))) * RAD;
            // Angular speed of the satellite across the sky from a 1 s step.
            const t2 = new Date(best.t.getTime() + 1000);
            const pv2 = S.propagate(rec, t2);
            let crossing = 0;
            if (pv2 && typeof pv2.position !== 'boolean' && pv2.position) {
              const l2 = S.ecfToLookAngles(observerGd, S.eciToEcf(pv2.position, S.gstime(t2)));
              const w = Math.acos(Math.min(1, Math.sin(sa) * Math.sin(l2.elevation) + Math.cos(sa) * Math.cos(l2.elevation) * Math.cos(satAz - l2.azimuth))) * RAD;
              crossing = w > 0 ? (body === 'Sun' ? 0.533 : 0.518) / w : 0;
            }
            out.push({
              body, time: best.t, distanceKm: best.d, bearingDeg: bearing(lat, lon, best.pt.lat, best.pt.lon), lat: best.pt.lat, lon: best.pt.lon,
              bodyAltitudeDeg: hor.altitude, satAltitudeDeg: satAlt, separationDeg: sep, crossingSeconds: crossing, rangeKm: look.rangeSat,
            });
          }
        }
      }
      if (d !== null && prev !== null) falling = d < prev;
      else falling = false;
      prev = d;
    }
  }
  return out.sort((a, b) => a.time.getTime() - b.time.getTime());
}
