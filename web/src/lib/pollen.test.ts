import { describe, expect, it } from 'vitest';
import { dailyPollen, inPollenCoverage, pollenLevel } from './pollen';

describe('pollen', () => {
  it('uses the EAACI season and peak thresholds', () => {
    expect(pollenLevel('birch', 0)).toBe('none');
    expect(pollenLevel('birch', 5)).toBe('low');
    expect(pollenLevel('birch', 10)).toBe('moderate');
    expect(pollenLevel('birch', 100)).toBe('high');
    expect(pollenLevel('grass', 3)).toBe('moderate');
    expect(pollenLevel('grass', 50)).toBe('high');
    expect(pollenLevel('ragweed', null)).toBe('none');
  });
  it('covers Europe only', () => {
    expect(inPollenCoverage(40.4, -3.7)).toBe(true);
    expect(inPollenCoverage(28.1, -15.4)).toBe(false);
    expect(inPollenCoverage(40.7, -74)).toBe(false);
  });
  it('takes the highest hour of each day', () => {
    const d = dailyPollen(['2027-04-01T00:00', '2027-04-01T12:00', '2027-04-02T00:00'], { birch_pollen: [3, 40, null], grass_pollen: [0, 1, 2] });
    expect(d).toHaveLength(2);
    expect(d[0]!.max.birch).toBe(40);
    expect(d[1]!.max.birch).toBeNull();
    expect(d[1]!.max.grass).toBe(2);
  });
});
