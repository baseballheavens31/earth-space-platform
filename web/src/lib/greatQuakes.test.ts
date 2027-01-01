import { describe, expect, it } from 'vitest';
import {
  bandsFromAtLeast,
  byMagnitude,
  countByYear,
  decadeCounts,
  energyJoules,
  energyRatio,
  energyShares,
  paceForYear,
  regionOf,
  topRegions,
  yearFraction,
  YEARLY_AVERAGE,
  yearsSinceLast,
  yearStats,
} from './greatQuakes';

// The five magnitude 9+ quakes since 1900, with magnitudes as the USGS catalogue gives them.
const NINES = [
  { mag: 9.5, time: '1960-05-22T19:11:20Z', place: '1960 Great Chilean Earthquake (Valdivia Earthquake)' },
  { mag: 9.2, time: '1964-03-28T03:36:16Z', place: '1964 Prince William Sound Earthquake, Alaska' },
  { mag: 9.1, time: '2004-12-26T00:58:53Z', place: '2004 Sumatra - Andaman Islands Earthquake' },
  { mag: 9.1, time: '2011-03-11T05:46:24Z', place: '2011 Great Tohoku Earthquake, Japan' },
  { mag: 9.0, time: '1952-11-04T16:58:26Z', place: 'off the east coast of the Kamchatka Peninsula, Russia' },
];

describe('energy', () => {
  it('a magnitude 6 is about 15 kilotons of TNT, about one Hiroshima bomb', () => {
    // 1 kiloton of TNT = 4.184e12 J.
    expect(energyJoules(6) / 4.184e12).toBeGreaterThan(14);
    expect(energyJoules(6) / 4.184e12).toBeLessThan(16);
  });
  it('one magnitude step is about 32 times the energy, two steps 1,000', () => {
    expect(energyRatio(7, 6)).toBeCloseTo(31.62, 1);
    expect(energyRatio(8, 6)).toBeCloseTo(1000, 6);
  });
  it('Chile 1960 (9.5) released about 5.6 times the energy of Kamchatka 1952 (9.0)', () => {
    expect(energyRatio(9.5, 9.0)).toBeCloseTo(5.62, 2);
  });
  it('shares add up to 1 and Chile has the largest share of the five 9s', () => {
    const s = energyShares(NINES);
    expect(s.reduce((a, b) => a + b, 0)).toBeCloseTo(1, 9);
    expect(Math.max(...s)).toBe(s[0]);
    // By hand: 10^2.25 / (10^2.25 + 10^1.8 + 2 x 10^1.65 + 10^1.5) = 177.8 / 361.9.
    expect(s[0]).toBeCloseTo(0.491, 3);
  });
});

describe('lists', () => {
  it('sorts strongest first, earlier first on ties', () => {
    const s = byMagnitude(NINES);
    expect(s.map((q) => q.time.slice(0, 4))).toEqual(['1960', '1964', '2004', '2011', '1952']);
  });
  it('takes the region from the last part of the USGS place text', () => {
    expect(regionOf('offshore Bio-Bio, Chile')).toBe('Chile');
    expect(regionOf('2011 Great Tohoku Earthquake, Japan')).toBe('Japan');
    expect(regionOf('off the east coast of the Kamchatka Peninsula, Russia')).toBe('Russia');
    expect(regionOf('Kuril Islands')).toBe('Kuril Islands');
    expect(regionOf('south of the Fiji Islands')).toBe('Fiji Islands');
    expect(regionOf(null)).toBe('Unnamed area');
  });
  it('counts by decade, including the current one', () => {
    const d = decadeCounts(NINES, 1900, new Date('2027-01-01T00:00:00Z'));
    expect(d).toHaveLength(13);
    expect(d.find((r) => r.decade === 1960)!.count).toBe(2);
    expect(d.find((r) => r.decade === 2000)!.count).toBe(1);
    expect(d.find((r) => r.decade === 2020)!.count).toBe(0);
    expect(d.reduce((s, r) => s + r.count, 0)).toBe(5);
  });
  it('ranks regions by count', () => {
    const r = topRegions([...NINES, { mag: 8.8, time: '2010-02-27T06:34:11Z', place: 'offshore Bio-Bio, Chile' }, { mag: 8.3, time: '2015-09-16T22:54:32Z', place: '48 km W of Illapel, Chile' }]);
    expect(r[0]).toEqual({ region: 'Chile', count: 2, largest: 8.8 });
  });
  it('years since the last quake in the list', () => {
    expect(yearsSinceLast(NINES, new Date('2027-03-11T05:46:24Z'))).toBeCloseTo(16, 1);
    expect(yearsSinceLast([], new Date())).toBeNull();
  });
});

describe('per year', () => {
  it('USGS band averages sum to about 1,469 of magnitude 5 or more', () => {
    const m5 = YEARLY_AVERAGE.filter((b) => b.min >= 5).reduce((s, b) => s + b.perYear, 0);
    expect(m5).toBe(1469);
  });
  it('turns "at least" counts into bands', () => {
    const b = bandsFromAtLeast({ 4: 14000, 5: 1500, 6: 150, 7: 16, 8: 1 });
    expect(b).toEqual({ 8: 1, 7: 15, 6: 134, 5: 1350, 4: 12500 });
    expect(bandsFromAtLeast({ 4: 10, 5: null, 6: 3, 7: 1, 8: 0 })[4]).toBeNull();
  });
  it('year fraction and pace', () => {
    expect(yearFraction(new Date('2027-01-01T00:00:00Z'))).toBe(0);
    expect(yearFraction(new Date('2027-07-02T12:00:00Z'))).toBeCloseTo(0.5, 2);
    expect(paceForYear(10, new Date('2027-01-02T00:00:00Z'))).toBeNull();
    expect(paceForYear(70, new Date('2027-07-02T12:00:00Z'))).toBeCloseTo(140, 0);
  });
  it('counts by year with zero years filled', () => {
    const rows = countByYear(NINES, 1960, 1964);
    expect(rows).toEqual([
      { year: 1960, count: 1 },
      { year: 1961, count: 0 },
      { year: 1962, count: 0 },
      { year: 1963, count: 0 },
      { year: 1964, count: 1 },
    ]);
    expect(yearStats(rows)).toEqual({ min: { year: 1961, count: 0 }, max: { year: 1960, count: 1 }, mean: 0.4 });
  });
});
