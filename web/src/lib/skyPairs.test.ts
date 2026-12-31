import { describe, expect, it } from 'vitest';
import { bestView, constellationOf, moonPasses, planetPairings, sepWords, skySide } from './skyPairs';
import * as A from 'astronomy-engine';

describe('planet pairings', () => {
  it('finds Venus and Jupiter half a degree apart in Pisces in the evening sky, 1–2 March 2023', () => {
    const c = planetPairings(new Date('2023-02-15T00:00:00Z'), 30).find((x) => x.a === 'Venus' && x.b === 'Jupiter')!;
    expect(c.date.toISOString().slice(0, 10) >= '2023-03-01' && c.date.toISOString().slice(0, 10) <= '2023-03-02').toBe(true);
    expect(c.sepDeg).toBeLessThan(0.7);
    expect(c.sky).toBe('evening');
    expect(c.constellation).toBe('Pisces');
    expect(c.magA).toBeLessThan(-3.5); // Venus about −3.9
    expect(c.magB).toBeLessThan(-1.8); // Jupiter about −2.1
    expect(c.binoculars).toBe(false);
  });
  it('finds the great conjunction of Jupiter and Saturn, 21 December 2020, about 0.1° apart', () => {
    const c = planetPairings(new Date('2020-12-01T00:00:00Z'), 40).find((x) => x.a === 'Jupiter' && x.b === 'Saturn')!;
    expect(c.date.toISOString().slice(0, 10)).toBe('2020-12-21');
    expect(c.sepDeg).toBeGreaterThan(0.08);
    expect(c.sepDeg).toBeLessThan(0.12);
  });
  it('includes Neptune only when asked, and marks it for binoculars', () => {
    // Venus passed Neptune about 0.1° apart on 27 April 2022 (morning sky).
    const without = planetPairings(new Date('2022-04-20T00:00:00Z'), 15);
    expect(without.some((x) => x.b === 'Neptune')).toBe(false);
    const withN = planetPairings(new Date('2022-04-20T00:00:00Z'), 15, 5, ['venus', 'neptune']);
    const vn = withN.find((x) => x.a === 'Venus' && x.b === 'Neptune')!;
    expect(vn.date.toISOString().slice(0, 10)).toBe('2022-04-27');
    expect(vn.binoculars).toBe(true);
    expect(vn.sky).toBe('morning');
  });
});

describe('moon passes', () => {
  it('finds the Moon covering Mars on 8 December 2022', () => {
    const m = moonPasses(new Date('2022-12-01T00:00:00Z'), 14).find((x) => x.b === 'Mars')!;
    expect(m.date.toISOString().slice(0, 10)).toBe('2022-12-08');
    expect(m.sepDeg).toBeLessThan(0.6);
  });
});

describe('where to look', () => {
  it('puts Venus and Jupiter in the west after dusk from New York on 1 March 2023', () => {
    const v = bestView(40.71, -74.01, { date: new Date('2023-03-01T23:00:00Z'), a: 'Venus', b: 'Jupiter' })!;
    expect(v.az).toBeGreaterThan(240);
    expect(v.az).toBeLessThan(290);
    expect(v.alt).toBeGreaterThan(8);
    expect(v.alt).toBeLessThan(25);
    // Evening, a little after sunset (about 22:55 UTC): between 23:00 and 01:00 UTC.
    const h = v.time.getUTCHours();
    expect(h === 23 || h === 0).toBe(true);
  });
  it('gives nothing where the Sun never sets far enough', () => {
    expect(bestView(-89, 0, { date: new Date('2023-03-01T23:00:00Z'), a: 'Venus', b: 'Jupiter' })).toBeNull();
  });
  it('names sides of the Sun and constellations', () => {
    expect(skySide(A.Body.Venus, new Date('2023-03-01T00:00:00Z'))).toBe('evening');
    expect(constellationOf(A.Body.Jupiter, new Date('2020-12-21T00:00:00Z'))).toBe('Capricornus');
    expect(sepWords(0.25)).toMatch(/15 arc-minutes/);
    expect(sepWords(3.2)).toMatch(/3\.2° apart/);
  });
});
