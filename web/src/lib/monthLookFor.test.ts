import { describe, expect, it } from 'vitest';
import { fullMoonSky, monthLookFor, planetView } from './monthLookFor';

describe('what to look for in a month', () => {
  it('January 2026: Jupiter at opposition, Saturn in the evening, the inner planets and Mars behind the Sun', () => {
    // Published dates: Venus superior conjunction 6 Jan 2026, Mars conjunction 9 Jan, Jupiter opposition 10 Jan,
    // Mercury superior conjunction 21 Jan. Full Moon 3 Jan 10:03 UTC, new Moon 18 Jan 19:52 UTC.
    const r = monthLookFor({ year: 2026, month: 1 });
    const where = Object.fromEntries(r.planets.map((p) => [p.planet, p.where]));
    expect(where).toEqual({ Mercury: 'sun', Venus: 'sun', Mars: 'sun', Jupiter: 'all-night', Saturn: 'evening' });
    expect(r.planets.find((p) => p.planet === 'Jupiter')!.constellation!.latin).toBe('Gemini');
    expect(r.planets.find((p) => p.planet === 'Jupiter')!.magnitude).toBeCloseTo(-2.7, 1);
    expect(r.newMoon!.toISOString().slice(0, 16)).toBe('2026-01-18T19:52');
    expect(r.fullMoon!.name).toBe('Wolf Moon');
    expect(r.fullMoon!.time.toISOString().slice(0, 13)).toBe('2026-01-03T10');
    // The Quadrantids peak under a full Moon, so the opposition is the better night out.
    expect(r.main!.info).toEqual({ kind: 'opposition', planet: 'Jupiter' });
  });

  it('puts eclipses first: 12 August 2026 total solar, 3 March 2026 total lunar', () => {
    expect(monthLookFor({ year: 2026, month: 8 }).main!.info).toEqual({ kind: 'solar-eclipse', eclipseKind: 'total' });
    const mar = monthLookFor({ year: 2026, month: 3 });
    expect(mar.main!.info).toEqual({ kind: 'lunar-eclipse', eclipseKind: 'total' });
    expect(mar.fullMoon!.name).toBe('Worm Moon');
  });

  it('splits morning and evening by the side of the Sun', () => {
    // Venus: greatest evening elongation 15 Aug 2026 (46°), inferior conjunction 24 Oct 2026, then a morning object.
    expect(planetView('Venus', new Date('2026-08-15T00:00:00Z'))).toMatchObject({ where: 'evening' });
    expect(planetView('Venus', new Date('2026-12-15T00:00:00Z'))).toMatchObject({ where: 'morning' });
    expect(planetView('Venus', new Date('2026-08-15T00:00:00Z')).elongation).toBeCloseTo(45.9, 0);
  });
});

describe('one full Moon in the sky', () => {
  it('rides high in December and low in June from 40° N', () => {
    // Full Moon 13 Dec 2027: declination about +26°, so 90 − |40 − 26| ≈ 76° from 40° N and 90 − |−35 − 26| ≈ 29° from 35° S.
    const dec = fullMoonSky(new Date('2027-12-13T16:09:18Z'), 368_131);
    expect(dec.declination).toBeCloseTo(26.4, 0);
    expect(dec.highNorth).toBeCloseTo(90 - Math.abs(40 - dec.declination), 9);
    expect(Math.round(dec.highNorth)).toBe(76);
    expect(Math.round(dec.highSouth)).toBe(29);
    // 384,400 / 368,131 − 1 = 4.4%.
    expect(dec.sizeVsAverage).toBeCloseTo(4.42, 2);
    const jun = fullMoonSky(new Date('2027-06-19T00:45:01Z'), 401_943);
    expect(Math.round(jun.highNorth)).toBe(23);
    expect(jun.sizeVsAverage).toBeLessThan(0);
  });

  it('lists bright planets close to it', () => {
    // Mars at opposition 16 Jan 2025; the full Moon of 13 Jan 2025 (22:27 UTC) passed in front of Mars hours later.
    const s = fullMoonSky(new Date('2025-01-13T22:27:00Z'), 390_000);
    expect(s.near[0]!.planet).toBe('Mars');
    expect(s.near[0]!.degrees).toBeLessThan(5);
  });
});
