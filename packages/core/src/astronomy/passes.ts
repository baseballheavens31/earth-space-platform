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

  for (let s = 0; s <= hours * 3600; s += stepSec) {
    const t = new Date(start.getTime() + s * 1000);
    const pv = S.propagate(rec, t);
    if (!pv || typeof pv.position === 'boolean' || !pv.position) continue;
    const look = S.ecfToLookAngles(observerGd, S.eciToEcf(pv.position, S.gstime(t)));
    const pt: PassPoint = { time: t, altitudeDeg: look.elevation * RAD, azimuthDeg: ((look.azimuth * RAD) % 360 + 360) % 360 };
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
