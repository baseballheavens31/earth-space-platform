import { describe, expect, it } from 'vitest';
import { angularDiameterArcmin, apsidesAround, extremes, rangeRateKmh } from './moonDistanceAt';

describe('moon distance on any date', () => {
  it('sizes the Moon: about 31 arc-minutes at the average distance', () => {
    // 2·atan(1737.4 / 384,400) = 0.5179° = 31.07′
    expect(angularDiameterArcmin(384_400)).toBeCloseTo(31.07, 1);
    expect(angularDiameterArcmin(356_500)).toBeGreaterThan(33.4);
    expect(angularDiameterArcmin(406_700)).toBeLessThan(29.4);
  });
  it('finds the closest perigee of 2016: 14 November, 356,509 km, the closest since 1948', () => {
    const e = extremes(new Date('2016-01-01T00:00:00Z'), 366);
    expect(e.closest.date.toISOString().slice(0, 10)).toBe('2016-11-14');
    expect(Math.abs(e.closest.km - 356_509)).toBeLessThan(50);
    expect(e.farthest.km).toBeGreaterThan(406_000);
  });
  it('says the Moon is moving away the day after perigee and coming closer the day before', () => {
    expect(rangeRateKmh(new Date('2016-11-15T11:00:00Z'))).toBeGreaterThan(0);
    expect(rangeRateKmh(new Date('2016-11-13T11:00:00Z'))).toBeLessThan(0);
    // Eccentricity × orbital speed: 0.055 × 3,680 km/h ≈ 200 km/h, a little more when the Sun stretches the orbit.
    let max = 0;
    for (let h = 0; h < 28 * 24; h += 6) max = Math.max(max, Math.abs(rangeRateKmh(new Date(Date.UTC(2016, 10, 1) + h * 3_600_000))));
    expect(max).toBeGreaterThan(180);
    expect(max).toBeLessThan(300);
  });
  it('brackets a moment by the apsides either side', () => {
    const t = new Date('2016-11-20T00:00:00Z');
    const { before, after } = apsidesAround(t);
    expect(before.kind).toBe('perigee');
    expect(before.date.toISOString().slice(0, 10)).toBe('2016-11-14');
    expect(after.kind).toBe('apogee');
    expect(after.date.getTime()).toBeGreaterThan(t.getTime());
  });
});
