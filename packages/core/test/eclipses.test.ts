import { describe, expect, it } from 'vitest';
import { HYBRID_SOLAR_ECLIPSES, localSolarEclipses, lunarEclipseView, upcomingLunarEclipses, upcomingSolarEclipses } from '../src/astronomy/eclipses';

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

// Every eclipse the site can list from 2027 to 2033, with NASA's type (SEdecade2021, SEdecade2031, LEdecade2021,
// LEdecade2031 on eclipse.gsfc.nasa.gov, checked 1 January 2027).
const NASA_SOLAR_TYPES_2027_2033 = [
  '2027-02-06 annular', '2027-08-02 total', '2028-01-26 annular', '2028-07-22 total', '2029-01-14 partial', '2029-06-12 partial',
  '2029-07-11 partial', '2029-12-05 partial', '2030-06-01 annular', '2030-11-25 total', '2031-05-21 annular', '2031-11-14 hybrid',
  '2032-05-09 annular', '2032-11-03 partial', '2033-03-30 total', '2033-09-23 partial',
];
const NASA_LUNAR_TYPES_2027_2033 = [
  '2027-02-20 penumbral', '2027-07-18 penumbral', '2027-08-17 penumbral', '2028-01-12 partial', '2028-07-06 partial', '2028-12-31 total',
  '2029-06-26 total', '2029-12-20 total', '2030-06-15 partial', '2030-12-09 penumbral', '2031-05-07 penumbral', '2031-06-05 penumbral',
  '2031-10-30 penumbral', '2032-04-25 total', '2032-10-18 total', '2033-04-14 total', '2033-10-08 total',
];
const dayKind = (e: { peak: Date; kind: string }) => `${e.peak.toISOString().slice(0, 10)} ${e.kind}`;

describe('eclipse types 2027 to 2033 against NASA', () => {
  it('gives every solar eclipse NASA’s type, including the hybrid of 14 November 2031', () => {
    expect(upcomingSolarEclipses(new Date('2027-01-01T00:00:00Z'), 16).map(dayKind)).toEqual(NASA_SOLAR_TYPES_2027_2033);
  });
  it('gives every lunar eclipse NASA’s type', () => {
    expect(upcomingLunarEclipses(new Date('2027-01-01T00:00:00Z'), 17).map(dayKind)).toEqual(NASA_LUNAR_TYPES_2027_2033);
  });
  it('times the 2031 hybrid and the 2033 total where NASA does (greatest eclipse 21:07:30 and 18:02:35 TD)', () => {
    const [, nov2031, , , mar2033] = upcomingSolarEclipses(new Date('2031-05-01T00:00:00Z'), 5);
    near(nov2031!.peak, td('2031-11-14T21:07:30Z'));
    near(mar2033!.peak, td('2033-03-30T18:02:35Z'));
    // A hybrid is central: it keeps its point of greatest eclipse (NASA SEpath: 00°38.0'S 137°37.8'W, in the Pacific).
    expect(nov2031!.latitude!).toBeCloseTo(-0.63, 0);
    expect(nov2031!.longitude!).toBeCloseTo(-137.63, 0);
  });
  it('finds a central eclipse on every date of the hybrid table, and calls it hybrid', () => {
    for (const d of HYBRID_SOLAR_ECLIPSES) {
      const e = upcomingSolarEclipses(new Date(`${d}T00:00:00Z`), 1)[0]!;
      expect(dayKind(e), d).toBe(`${d} hybrid`);
      expect(e.latitude, d).not.toBeNull();
    }
  });
  it('leaves the eclipses next to a hybrid alone (2031-05-21 annular, 2023-10-14 annular)', () => {
    expect(upcomingSolarEclipses(new Date('2023-04-01T00:00:00Z'), 2).map(dayKind)).toEqual(['2023-04-20 hybrid', '2023-10-14 annular']);
  });
});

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

describe('NASA central durations', () => {
  it('match NASA within astronomy-engine’s few seconds, for every listed eclipse', async () => {
    const { NASA_CENTRAL_SECONDS, upcomingSolarEclipses, solarEclipseAt, eclipseSlug } = await import('../src/astronomy/eclipses');
    const found = upcomingSolarEclipses(new Date('2027-01-01T00:00:00Z'), 24).filter((e) => NASA_CENTRAL_SECONDS[eclipseSlug(e.peak)]);
    expect(found.length).toBe(Object.keys(NASA_CENTRAL_SECONDS).length);
    for (const e of found) {
      const v = solarEclipseAt(e.peak, e.latitude!, e.longitude!);
      const ours = (v!.central!.end.getTime() - v!.central!.start.getTime()) / 1000;
      expect(Math.abs(ours - NASA_CENTRAL_SECONDS[eclipseSlug(e.peak)]!)).toBeLessThan(12);
    }
  });
});
