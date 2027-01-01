import { describe, expect, it } from 'vitest';
import { cToF, fToC, pressureAtHpa, stullWetBulbC, wetBulbBand, wetBulbC, wetBulbTableF } from './wetBulb';

describe('wet-bulb temperature', () => {
  it('matches Stull (2011): 20 °C and 50% gives 13.7 °C', () => {
    expect(stullWetBulbC(20, 50)).toBeCloseTo(13.7, 1);
    // The psychrometer solution agrees to a few tenths (a sea-level psychrometric chart reads 13.8 °C).
    expect(wetBulbC(20, 50)!).toBeCloseTo(13.85, 1);
  });
  it('matches the psychrometric chart: 30 °C and 50% is about 22 °C, 35 °C and 75% about 31 °C', () => {
    expect(Math.abs(wetBulbC(30, 50)! - 22.0)).toBeLessThan(0.25);
    expect(Math.abs(wetBulbC(35, 75)! - 31.0)).toBeLessThan(0.25);
  });
  it('equals the air temperature in saturated air and falls in dry air', () => {
    expect(wetBulbC(25, 100)!).toBeCloseTo(25, 2);
    expect(wetBulbC(40, 20)!).toBeLessThan(23);
    expect(wetBulbC(40, 20)!).toBeGreaterThan(21.5);
  });
  it('is a little lower at altitude', () => {
    expect(pressureAtHpa(1500)).toBeCloseTo(845.6, 0);
    expect(wetBulbC(30, 50, pressureAtHpa(1500))!).toBeLessThan(wetBulbC(30, 50)!);
  });
  it('rejects nonsense', () => {
    expect(wetBulbC(30, 0)).toBeNull();
    expect(wetBulbC(30, 120)).toBeNull();
    expect(wetBulbC(NaN, 50)).toBeNull();
  });
  it('agrees with Stull within about 1 °C across his range', () => {
    for (const t of [-10, 0, 10, 20, 30, 40, 48]) for (const rh of [10, 30, 50, 70, 90]) expect(Math.abs(wetBulbC(t, rh)! - stullWetBulbC(t, rh))).toBeLessThan(1.2);
  });
  it('bands and chart', () => {
    expect(wetBulbBand(36).label).toBe('Beyond survivable');
    expect(wetBulbBand(31.5).label).toBe('Extreme');
    expect(wetBulbBand(15).label).toBe('Comfortable');
    const t = wetBulbTableF();
    expect(t[0]!.tF).toBe(70);
    // 95 °F at 50%: 79 °F wet bulb (26.3 °C).
    expect(t.find((r) => r.tF === 95)!.cells.find((c) => c.rh === 50)!.wF).toBe(Math.round(cToF(wetBulbC(fToC(95), 50)!)));
    expect(t.find((r) => r.tF === 95)!.cells.find((c) => c.rh === 50)!.wF).toBe(79);
  });
});
