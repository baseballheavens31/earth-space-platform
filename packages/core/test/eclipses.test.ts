import { describe, expect, it } from 'vitest';
import { localSolarEclipses, lunarEclipseView, upcomingLunarEclipses, upcomingSolarEclipses } from '../src/astronomy/eclipses';

// NASA eclipse catalogue (eclipse.gsfc.nasa.gov, SEdecade2021 / LEdecade2021), greatest eclipse in TD.
// UT = TD - Delta T; Delta T is about 69-70 s in this decade, so we compare after subtracting 70 s.
const td = (iso: string) => new Date(Date.parse(iso) - 70_000);
const near = (a: Date, b: Date, minutes = 2) => expect(Math.abs(a.getTime() - b.getTime()) / 60_000).toBeLessThan(minutes);

const NASA_SOLAR: [string, string][] = [
  ['2026-02-17T12:13:05Z', 'annular'],
  ['2026-08-12T17:47:05Z', 'total'],
  ['2027-02-06T16:00:47Z', 'annular'],
  ['2027-08-02T10:07:49Z', 'total'],
  ['2028-01-26T15:08:58Z', 'annular'],
  ['2028-07-22T02:56:39Z', 'total'],
  ['2029-01-14T17:13:47Z', 'partial'],
  ['2029-06-12T04:06:13Z', 'partial'],
];
const NASA_LUNAR: [string, string][] = [
  ['2026-03-03T11:34:52Z', 'total'],
  ['2026-08-28T04:14:04Z', 'partial'],
  ['2027-02-20T23:14:06Z', 'penumbral'],
  ['2027-07-18T16:04:09Z', 'penumbral'],
  ['2027-08-17T07:14:59Z', 'penumbral'],
  ['2028-01-12T04:14:13Z', 'partial'],
  ['2028-07-06T18:20:57Z', 'partial'],
  ['2028-12-31T16:53:15Z', 'total'],
];

describe('eclipses against the NASA catalogue', () => {
  it('finds the same solar eclipses, kinds and times', () => {
    const got = upcomingSolarEclipses(new Date('2026-01-01T00:00:00Z'), NASA_SOLAR.length);
    got.forEach((e, i) => {
      expect(e.kind).toBe(NASA_SOLAR[i]![1]);
      near(e.peak, td(NASA_SOLAR[i]![0]));
    });
  });
  it('places greatest eclipse where NASA does', () => {
    const [, aug2026, , aug2027] = upcomingSolarEclipses(new Date('2026-01-01T00:00:00Z'), 4);
    // NASA: 2026 Aug 12 at 65°10'N 25°14'W; 2027 Aug 2 at 25°31'N 33°13'E (Egypt).
    expect(aug2026!.latitude!).toBeCloseTo(65.17, 0);
    expect(aug2026!.longitude!).toBeCloseTo(-25.23, 0);
    expect(aug2027!.latitude!).toBeCloseTo(25.52, 0);
    expect(aug2027!.longitude!).toBeCloseTo(33.22, 0);
  });
  it('gives partial solar eclipses no central point', () => {
    const p = upcomingSolarEclipses(new Date('2029-01-01T00:00:00Z'), 1)[0]!;
    expect(p.kind).toBe('partial');
    expect(p.latitude).toBeNull();
  });
  it('finds the same lunar eclipses, kinds and times', () => {
    const got = upcomingLunarEclipses(new Date('2026-01-01T00:00:00Z'), NASA_LUNAR.length);
    got.forEach((e, i) => {
      expect(e.kind).toBe(NASA_LUNAR[i]![1]);
      near(e.peak, td(NASA_LUNAR[i]![0]));
    });
  });
  it('matches NASA phase durations for the 3 March 2026 total lunar eclipse (partial 3h27m, total 58m)', () => {
    const e = upcomingLunarEclipses(new Date('2026-02-01T00:00:00Z'), 1)[0]!;
    expect((e.partial!.end.getTime() - e.partial!.start.getTime()) / 60_000).toBeCloseTo(207, -1);
    expect((e.total!.end.getTime() - e.total!.start.getTime()) / 60_000).toBeCloseTo(58, -1);
    expect(e.obscuration).toBe(1);
  });
});

describe('eclipses from a place', () => {
  it('7 September 2025 total lunar eclipse: all from Delhi, rising during it in London, not from New York', () => {
    const e = upcomingLunarEclipses(new Date('2025-09-01T00:00:00Z'), 1)[0]!;
    expect(e.kind).toBe('total');
    expect(lunarEclipseView(e, 28.61, 77.21).visibility).toBe('all');
    expect(lunarEclipseView(e, 51.51, -0.13).visibility).toBe('part');
    expect(lunarEclipseView(e, 40.71, -74.01).visibility).toBe('none');
  });
  it('Luxor sees the 2 August 2027 eclipse as total for over six minutes', () => {
    const [e] = localSolarEclipses(new Date('2027-07-01T00:00:00Z'), 25.687, 32.639, 1);
    expect(e!.kind).toBe('total');
    expect(e!.peak.time.toISOString().slice(0, 10)).toBe('2027-08-02');
    const mins = (e!.central!.end.getTime() - e!.central!.start.getTime()) / 60_000;
    expect(mins).toBeGreaterThan(6);
    expect(mins).toBeLessThan(6.5);
    expect(e!.visibility).toBe('all');
  });
  it('New York saw 8 April 2024 as a deep partial eclipse (about 90%)', () => {
    const [e] = localSolarEclipses(new Date('2024-04-01T00:00:00Z'), 40.71, -74.01, 1);
    expect(e!.kind).toBe('partial');
    expect(e!.peak.time.toISOString().slice(0, 13)).toBe('2024-04-08T19');
    expect(e!.obscuration).toBeGreaterThan(0.85);
    expect(e!.obscuration).toBeLessThan(0.95);
  });
  it('skips eclipses that happen while the Sun is down', () => {
    for (const e of localSolarEclipses(new Date('2026-01-01T00:00:00Z'), 51.51, -0.13, 3)) {
      expect(Math.max(e.start.sunAltitude, e.peak.sunAltitude, e.end.sunAltitude)).toBeGreaterThan(0);
    }
  });
});
