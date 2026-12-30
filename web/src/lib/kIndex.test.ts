import { describe, expect, it } from 'vitest';
import { byUtcDay, dailyAp, geomagLat, kpNeeded, kpToAp, overheadEdge } from './kIndex';

describe('kIndex', () => {
  it('geomagnetic latitude is near 90 at the dipole pole and lower than geographic latitude in Europe', () => {
    expect(geomagLat(80.8, -72.7)).toBeCloseTo(90, 3);
    // Tromsø sits near 67° geomagnetic; London about 54°.
    expect(geomagLat(69.65, 18.96)).toBeGreaterThan(65);
    expect(geomagLat(69.65, 18.96)).toBeLessThan(69);
    expect(geomagLat(51.5, -0.13)).toBeGreaterThan(52);
    expect(geomagLat(51.5, -0.13)).toBeLessThan(56);
    // New York is higher geomagnetically than geographically (pole is on the American side).
    expect(geomagLat(40.71, -74.0)).toBeGreaterThan(48);
  });
  it('Kp needed follows the 2° per step rule and gives up past Kp 9', () => {
    expect(overheadEdge(0)).toBe(66.5);
    expect(kpNeeded(67)).toEqual({ overhead: 0, horizon: 0 });
    expect(kpNeeded(56.3).overhead).toBe(5);
    expect(kpNeeded(56.3).horizon).toBe(3);
    expect(kpNeeded(-56.3).overhead).toBe(5);
    expect(kpNeeded(30)).toEqual({ overhead: null, horizon: null });
  });
  it('converts Kp to ap with the standard table', () => {
    expect(kpToAp(0)).toBe(0);
    expect(kpToAp(5)).toBe(48);
    expect(kpToAp(5.33)).toBe(56);
    expect(kpToAp(9)).toBe(400);
    expect(dailyAp([1, 1, 1, 1, 1, 1, 1, 1])).toBe(4);
  });
  it('groups by UTC day and only gives daily ap for complete days', () => {
    const p = (time: string, kp: number) => ({ time, kp, kind: 'observed' as const, noaaScale: null });
    const days = byUtcDay([p('2026-12-29T21:00:00Z', 2), ...Array.from({ length: 8 }, (_, i) => p(`2026-12-30T${String(i * 3).padStart(2, '0')}:00:00Z`, i === 4 ? 5 : 1))]);
    expect(days.map((d) => d.day)).toEqual(['2026-12-29', '2026-12-30']);
    expect(days[0]!.ap).toBeNull();
    expect(days[1]!.max).toBe(5);
    expect(days[1]!.ap).toBe(Math.round((7 * 4 + 48) / 8));
  });
});
