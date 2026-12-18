import { describe, expect, it } from 'vitest';
import { fullMoonNames, fullMoons, nextSeasonEvents, seasonsOf, SUPERMOON_KM } from '../src/astronomy/calendar';
import { ECLIPSE_CITIES, eclipseOnDate, eclipseSlug, solarEclipseAt, upcomingSolarEclipses } from '../src/astronomy/eclipses';

const near = (a: Date, iso: string, minutes = 2) => expect(Math.abs(a.getTime() - Date.parse(iso)) / 60_000).toBeLessThan(minutes);

describe('solstices and equinoxes', () => {
  it('match published times (US Naval Observatory, UT)', () => {
    near(seasonsOf(2026).decemberSolstice, '2026-12-21T20:50Z');
    near(seasonsOf(2027).marchEquinox, '2027-03-20T20:25Z');
    near(seasonsOf(2027).juneSolstice, '2027-06-21T14:11Z');
  });
  it('lists the next events in order', () => {
    const ev = nextSeasonEvents(new Date('2026-12-18T00:00Z'), 5);
    expect(ev.map((e) => e.key)).toEqual(['decemberSolstice', 'marchEquinox', 'juneSolstice', 'septemberEquinox', 'decemberSolstice']);
  });
});

describe('full Moons', () => {
  const moons = fullMoons(new Date('2026-12-18T00:00Z'), 13);
  it('finds a full Moon about every 29.5 days', () => {
    for (let i = 1; i < moons.length; i += 1) {
      const gap = (moons[i]!.time.getTime() - moons[i - 1]!.time.getTime()) / 86_400_000;
      expect(gap).toBeGreaterThan(29.2);
      expect(gap).toBeLessThan(29.9);
    }
  });
  it('marks the 24 December 2026 full Moon as a supermoon', () => {
    near(moons[0]!.time, '2026-12-24T01:28Z');
    expect(moons[0]!.distanceKm).toBeLessThan(SUPERMOON_KM);
    expect(moons[0]!.size).toBe('supermoon');
  });
  it('names the Harvest Moon (nearest the September equinox), the Hunter’s Moon after it, and Blue Moons', () => {
    const names = fullMoonNames(moons.map((m) => ({ time: m.time, month: m.time.getUTCMonth(), year: m.time.getUTCFullYear() })));
    expect(names[0]).toBe('Cold Moon');
    expect(names[1]).toBe('Wolf Moon');
    expect(names[9]).toBe('Harvest Moon');
    expect(names[10]).toBe("Hunter's Moon");
    const blue = fullMoonNames([
      { time: new Date('2028-12-02T01:40Z'), month: 11, year: 2028 },
      { time: new Date('2028-12-31T16:48Z'), month: 11, year: 2028 },
    ]);
    expect(blue[1]).toBe('Blue Moon');
  });
});

describe('eclipse pages', () => {
  it('finds the eclipse for a date slug, and nothing for other dates', () => {
    expect(eclipseOnDate('2027-08-02')?.body).toBe('solar');
    expect(eclipseOnDate('2028-12-31')?.body).toBe('lunar');
    expect(eclipseOnDate('2027-08-03')).toBeNull();
    expect(eclipseOnDate('not-a-date')).toBeNull();
  });
  it('gives Luxor about 6 minutes 20 seconds of totality on 2 August 2027 (NASA: up to 6 min 23 s)', () => {
    const e = upcomingSolarEclipses(new Date("2027-08-01T00:00Z"), 1)[0]!;
    expect(eclipseSlug(e.peak)).toBe('2027-08-02');
    const luxor = ECLIPSE_CITIES.find((c) => c.name === 'Luxor')!;
    const local = solarEclipseAt(e.peak, luxor.lat, luxor.lon)!;
    expect(local.kind).toBe('total');
    const secs = (local.central!.end.getTime() - local.central!.start.getTime()) / 1000;
    expect(secs).toBeGreaterThan(370);
    expect(secs).toBeLessThan(390);
  });
  it('returns null where the eclipse cannot be seen', () => {
    const e = upcomingSolarEclipses(new Date("2027-08-01T00:00Z"), 1)[0]!;
    expect(solarEclipseAt(e.peak, 34.05, -118.24)).toBeNull(); // Los Angeles: night
  });
});

describe('full Moon rise and set', () => {
  it('rises around sunset and sets around sunrise (New York, 24 December 2026)', async () => {
    const { fullMoonRiseSet } = await import('../src/astronomy/calendar');
    const r = fullMoonRiseSet(new Date('2026-12-24T01:28Z'), 40.71, -74.01);
    // Sunset in New York that day is about 4:32 PM EST and sunrise about 7:18 AM; a full Moon rises and sets near them.
    expect(Math.abs(r.rise!.getTime() - Date.parse('2026-12-23T21:32Z')) / 60_000).toBeLessThan(90);
    expect(Math.abs(r.set!.getTime() - Date.parse('2026-12-24T12:18Z')) / 60_000).toBeLessThan(90);
    expect(r.rise!.getTime()).toBeLessThan(r.set!.getTime());
  });
});
