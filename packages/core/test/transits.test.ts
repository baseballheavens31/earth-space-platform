import { describe, expect, it } from 'vitest';
import * as S from 'satellite.js';
import * as A from 'astronomy-engine';
import { findTransits, type OmmRecord } from '../src/astronomy/passes';

const ISS = {
  OBJECT_NAME: 'ISS (ZARYA)', OBJECT_ID: '1998-067A', EPOCH: '2026-12-20T12:00:00.000', MEAN_MOTION: 15.49891222, ECCENTRICITY: 0.0007036,
  INCLINATION: 51.6313, RA_OF_ASC_NODE: 119.1403, ARG_OF_PERICENTER: 134.057, MEAN_ANOMALY: 226.0999, EPHEMERIS_TYPE: 0,
  CLASSIFICATION_TYPE: 'U', NORAD_CAT_ID: 25544, ELEMENT_SET_NO: 999, REV_AT_EPOCH: 59997, BSTAR: 0.000096173365, MEAN_MOTION_DOT: 0.00005017, MEAN_MOTION_DDOT: 0,
} as unknown as OmmRecord;

/** Separation between satellite and body seen from a point. */
function sepFrom(lat: number, lon: number, t: Date, body: 'Sun' | 'Moon'): number {
  const rec = S.json2satrec(ISS as unknown as S.OMMJsonObject);
  const pv = S.propagate(rec, t)!;
  const look = S.ecfToLookAngles({ latitude: (lat * Math.PI) / 180, longitude: (lon * Math.PI) / 180, height: 0 }, S.eciToEcf(pv.position as S.EciVec3<number>, S.gstime(t)));
  const obs = new A.Observer(lat, lon, 0);
  const eq = A.Equator(body === 'Sun' ? A.Body.Sun : A.Body.Moon, t, obs, true, true);
  const h = A.Horizon(t, obs, eq.ra, eq.dec);
  const r = Math.PI / 180;
  const ba = h.altitude * r, bz = h.azimuth * r;
  return Math.acos(Math.min(1, Math.sin(ba) * Math.sin(look.elevation) + Math.cos(ba) * Math.cos(look.elevation) * Math.cos(bz - look.azimuth))) / r;
}

describe('ISS transits', () => {
  it('finds transits whose centre line really puts the ISS on the disc', () => {
    const list = findTransits(ISS, 39.0, -98.0, new Date('2026-12-20T12:00:00Z'), 7, 400);
    expect(list.length).toBeGreaterThan(0);
    for (const tr of list) {
      expect(sepFrom(tr.lat, tr.lon, tr.time, tr.body)).toBeLessThan(0.01);
      expect(tr.distanceKm).toBeLessThanOrEqual(400);
      expect(tr.crossingSeconds).toBeGreaterThan(0.2);
      expect(tr.crossingSeconds).toBeLessThan(5);
    }
    // From the observer, an offset of d km at range R appears as roughly d/R radians.
    const near = list.reduce((a, b) => (a.distanceKm < b.distanceKm ? a : b));
    expect(near.separationDeg).toBeLessThan(((near.distanceKm / near.rangeKm) * 180) / Math.PI * 1.6 + 0.3);
  });
});
