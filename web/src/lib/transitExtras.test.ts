import { describe, expect, it } from 'vitest';
import { findTransits, type OmmRecord } from '@esi/core/passes';
import { angularSizeArcsec, cloudAtHour, mergeTransits, searchPieces } from './transitExtras';

const ISS: OmmRecord = { OBJECT_NAME: 'ISS (ZARYA)', OBJECT_ID: '1998-067A', EPOCH: '2026-12-18T05:21:43.628832', MEAN_MOTION: 15.4991342, ECCENTRICITY: 0.00069578, INCLINATION: 51.6314, RA_OF_ASC_NODE: 109.237, ARG_OF_PERICENTER: 140.9633, MEAN_ANOMALY: 219.1859, EPHEMERIS_TYPE: 0, CLASSIFICATION_TYPE: 'U', NORAD_CAT_ID: 25544, ELEMENT_SET_NO: 999, REV_AT_EPOCH: 60028, BSTAR: 0.000072265182, MEAN_MOTION_DOT: 0.00003658, MEAN_MOTION_DDOT: 0 } as OmmRecord;

describe('searchPieces', () => {
  it('covers the whole span with overlapping day-long pieces', () => {
    const start = new Date('2027-01-01T00:00:00Z');
    const p = searchPieces(start, 3);
    expect(p).toHaveLength(3);
    expect(p[0]).toEqual({ from: start, days: 1 });
    expect(p[1]!.from.toISOString()).toBe('2027-01-01T23:58:00.000Z');
    const end = p[2]!.from.getTime() + p[2]!.days * 86_400_000;
    expect(new Date(end).toISOString()).toBe('2027-01-04T00:00:00.000Z');
  });
  it('finds the same transits as one long search', () => {
    const start = new Date('2026-12-18T12:00:00Z');
    const whole = findTransits(ISS, 40.7128, -74.006, start, 3, 250);
    expect(whole.length).toBeGreaterThan(0);
    const pieces = mergeTransits(searchPieces(start, 3).flatMap((x) => findTransits(ISS, 40.7128, -74.006, x.from, x.days, 250)));
    expect(pieces.map((t) => `${t.body}${Math.round(t.time.getTime() / 1000)}`)).toEqual(whole.map((t) => `${t.body}${Math.round(t.time.getTime() / 1000)}`));
  }, 20_000);
});

describe('mergeTransits', () => {
  it('keeps one of two finds of the same crossing, and separate stations apart', () => {
    const t = (s: number, d: number, sat = 'ISS', body: 'Sun' | 'Moon' = 'Sun') => ({ body, sat, time: new Date(1_800_000_000_000 + s * 1000), distanceKm: d });
    const m = mergeTransits([t(10, 5), t(0, 3), t(4, 2, 'Tiangong'), t(500, 9, 'ISS', 'Moon')]);
    expect(m.map((x) => [x.sat, x.distanceKm])).toEqual([['ISS', 3], ['Tiangong', 2], ['ISS', 9]]);
  });
});

describe('cloudAtHour', () => {
  it('reads the nearest hour', () => {
    const hourly = { time: ['2027-01-02T03:00', '2027-01-02T04:00'], cloud_cover: [20, 75] };
    expect(cloudAtHour(hourly, new Date('2027-01-02T03:40:00Z'))).toBe(75);
    expect(cloudAtHour(hourly, new Date('2027-01-02T03:10:00Z'))).toBe(20);
    expect(cloudAtHour(hourly, new Date('2027-01-05T03:10:00Z'))).toBeNull();
    expect(cloudAtHour(undefined, new Date())).toBeNull();
  });
});

describe('angularSizeArcsec', () => {
  it('gives the ISS about 56″ at 400 km, a bit over a thirtieth of the Sun’s 32′', () => {
    // 109 m / 400 km = 2.725e-4 rad = 56.2″.
    expect(angularSizeArcsec(109, 400)).toBeCloseTo(56.2, 1);
  });
});
