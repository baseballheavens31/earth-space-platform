import * as A from 'astronomy-engine';
import { describe, expect, it } from 'vitest';
import { subsolar } from './batch9';
import { belowPath, darkInterval, lightPhase, localParts, turningPoints, zonedToUtc } from './dayNight';

/** Geometric solar altitude (no refraction), computed independently with astronomy-engine. */
const geoAlt = (lat: number, lon: number, t: Date) => {
  const obs = new A.Observer(lat, lon, 0);
  const eq = A.Equator(A.Body.Sun, t, obs, true, true);
  return A.Horizon(t, obs, eq.ra, eq.dec).altitude;
};

describe('darkInterval', () => {
  const times = [new Date('2026-12-31T18:00:00Z'), new Date('2026-06-21T03:00:00Z'), new Date('2026-03-20T12:00:00Z'), new Date('2026-09-23T21:30:00Z')];
  for (const t of times)
    for (const thr of [0, -6, -12, -18])
      it(`edges sit at ${thr}° on ${t.toISOString()}`, () => {
        const sun = subsolar(t);
        for (let lon = -180; lon <= 180; lon += 15) {
          const iv = darkInterval(lon - sun.lon, sun.lat, thr);
          if (!iv) {
            // Sun above the threshold all along this meridian.
            for (let lat = -88; lat <= 88; lat += 8) expect(geoAlt(lat, lon, t)).toBeGreaterThan(thr - 0.05);
            continue;
          }
          const [s, n] = iv;
          if (s > -89.99) expect(geoAlt(s, lon, t)).toBeCloseTo(thr, 1);
          if (n < 89.99) expect(geoAlt(n, lon, t)).toBeCloseTo(thr, 1);
          expect(geoAlt((s + n) / 2, lon, t)).toBeLessThan(thr);
        }
      });

  it('covers the winter pole in December and leaves the summer pole lit', () => {
    const t = new Date('2026-12-21T12:00:00Z');
    const sun = subsolar(t);
    const iv = darkInterval(0 - sun.lon, sun.lat, 0)!;
    expect(iv[1]).toBeCloseTo(90, 5);
    expect(iv[0]).toBeGreaterThan(0);
  });

  it('at an equinox the deep twilight edge does not reach the poles', () => {
    // Sun's declination is near 0, so both poles sit near the horizon, above -18°.
    const t = turningPoints(2026)[0]!.at;
    const sun = subsolar(t);
    expect(Math.abs(sun.lat)).toBeLessThan(0.1);
    const iv = darkInterval(180, sun.lat, -18)!;
    expect(iv[0]).toBeGreaterThan(-89);
    expect(iv[1]).toBeLessThan(89);
    // On the midnight meridian the region spans the equator, from about 72° S to 72° N.
    expect(iv[0]).toBeCloseTo(-72, 0);
    expect(iv[1]).toBeCloseTo(72, 0);
  });
});

describe('belowPath', () => {
  it('draws one closed shape for night and none where the Sun is never that low', () => {
    const p = belowPath(new Date('2026-12-31T18:00:00Z'), 0);
    expect(p.startsWith('M')).toBe(true);
    expect(p.match(/Z/g)).toHaveLength(1);
    // December: night covers the North Pole (y = 0); at the equinox full darkness touches neither pole.
    expect(p).toMatch(/,0\.00L/);
    const eq = belowPath(turningPoints(2026)[0]!.at, -18);
    expect(eq).not.toMatch(/,(0|180)\.00[LZ]/);
  });
});

describe('lightPhase', () => {
  it('names the bands', () => {
    expect([5, -0.5, -7, -13, -20].map(lightPhase)).toEqual(['day', 'civil', 'nautical', 'astronomical', 'night']);
  });
});

describe('zonedToUtc and localParts', () => {
  it('turns wall-clock time into the instant, across daylight saving', () => {
    expect(zonedToUtc('2026-12-31', '12:00', 'America/New_York')!.toISOString()).toBe('2026-12-31T17:00:00.000Z');
    expect(zonedToUtc('2026-07-01', '12:00', 'America/New_York')!.toISOString()).toBe('2026-07-01T16:00:00.000Z');
    expect(zonedToUtc('2026-12-31', '12:00', 'Australia/Sydney')!.toISOString()).toBe('2026-12-31T01:00:00.000Z');
    expect(zonedToUtc('2026-06-15', '05:30', 'Asia/Kolkata')!.toISOString()).toBe('2026-06-15T00:00:00.000Z');
    expect(zonedToUtc('bad', '12:00', 'UTC')).toBeNull();
  });
  it('round-trips', () => {
    const t = new Date('2026-03-08T07:30:00Z');
    const p = localParts(t, 'America/Los_Angeles');
    expect(p).toEqual({ ymd: '2026-03-07', hm: '23:30' });
    expect(zonedToUtc(p.ymd, p.hm, 'America/Los_Angeles')!.getTime()).toBe(t.getTime());
  });
});

describe('turningPoints', () => {
  it('matches published 2026 times within a minute', () => {
    // USNO: March equinox 2026 Mar 20 14:46 UT, June solstice Jun 21 08:24, Sep equinox Sep 23 00:05, Dec solstice Dec 21 20:50.
    const want = ['2026-03-20T14:46Z', '2026-06-21T08:24Z', '2026-09-23T00:05Z', '2026-12-21T20:50Z'];
    turningPoints(2026).forEach((p, i) => expect(Math.abs(p.at.getTime() - Date.parse(want[i]!))).toBeLessThan(90_000));
  });
});
