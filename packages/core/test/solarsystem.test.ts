import { describe, expect, it } from 'vitest';
import { nextBestViewing, planetNow, PLANETS } from '../src/astronomy/solarsystem';

// National Astronomical Observatory of Japan, Celestial Phenomena 2027, fetched with "LST: UT+1h".
// EarthSky gives Jupiter's opposition as 0:21 UTC on 11 February 2027, agreeing within 8 minutes.
const naoj = (s: string) => new Date(Date.parse(`${s}:00+01:00`));
const hours = (a: Date, b: Date) => Math.abs(a.getTime() - b.getTime()) / 3_600_000;

describe('planet best-viewing dates against NAOJ 2027', () => {
  const from = new Date('2027-01-01T00:00:00Z');
  it('Jupiter opposition 2027-02-11 01:29 (UT+1), within 30 minutes', () => {
    const v = nextBestViewing('Jupiter', from);
    expect(v.kind).toBe('opposition');
    expect(hours(v.time, naoj('2027-02-11T01:29'))).toBeLessThan(0.5);
  });
  it('Mars opposition 2027-02-19 16:51 (UT+1), within 30 minutes', () => {
    expect(hours(nextBestViewing('Mars', from).time, naoj('2027-02-19T16:51'))).toBeLessThan(0.5);
  });
  it('Saturn opposition 18 October 2027 (Heidelberg astronomical calendar)', () => {
    expect(nextBestViewing('Saturn', from).time.toISOString().slice(0, 10)).toBe('2027-10-18');
  });
  it('Mercury greatest western (morning) elongation around 15 July 2027, 20°42′', () => {
    const v = nextBestViewing('Mercury', new Date('2027-07-01T00:00:00Z'));
    expect(v.kind).toBe('morning elongation');
    expect(v.time.toISOString().slice(0, 10)).toBe('2027-07-15');
    expect(v.elongation!).toBeCloseTo(20.7, 0);
  });
});

describe('planets now', () => {
  it('gives sensible distances, light times and constellations', () => {
    const t = new Date('2027-02-19T08:00:00Z');
    const mars = planetNow('Mars', t);
    expect(mars.distanceAu).toBeGreaterThan(0.6);
    expect(mars.distanceAu).toBeLessThan(0.7); // a distant opposition: about 101 million km
    expect(mars.constellation).toBe('Leo');
    expect(mars.elongation).toBeGreaterThan(170);
    const nep = planetNow('Neptune', t);
    expect(nep.lightMinutes).toBeGreaterThan(240);
    expect(PLANETS).toHaveLength(7);
  });
});
