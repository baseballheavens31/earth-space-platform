import { describe, expect, it } from 'vitest';
import { absorptionDb, bandsAt, hafAt, hafSubsolar, R_TABLE } from './radioAbsorption';

describe('D-RAP highest affected frequency', () => {
  it('follows HAF = 10 log10(flux) + 65 at the sub-solar point', () => {
    expect(hafSubsolar(1e-4)).toBeCloseTo(25, 6); // X1
    expect(hafSubsolar(1e-5)).toBeCloseTo(15, 6); // M1
    // SWPC's documentation: an M5 flare gives about 20 MHz at the sub-solar point (formula: 21.99).
    expect(hafSubsolar(5e-5)).toBeCloseTo(21.99, 2);
    expect(hafSubsolar(1e-7)).toBe(0); // B1: below zero, no absorption
    expect(hafSubsolar(0)).toBe(0);
  });

  it('tapers as cos(zenith)^0.75 and is zero at night', () => {
    // Sun 30° up: zenith 60°, cos = 0.5, 0.5^0.75 = 0.594604
    expect(hafAt(1e-4, 30)).toBeCloseTo(25 * 0.594604, 4);
    expect(hafAt(1e-4, 90)).toBeCloseTo(25, 6);
    expect(hafAt(1e-4, 0)).toBe(0);
    expect(hafAt(1e-3, -10)).toBe(0);
  });

  it('absorption falls as (HAF/f)^1.5 and is 1 dB at the HAF', () => {
    expect(absorptionDb(25, 25)).toBeCloseTo(1, 9);
    expect(absorptionDb(7, 14.8651)).toBeCloseTo((14.8651 / 7) ** 1.5, 9); // ≈ 3.095 dB
    expect(absorptionDb(7, 14.8651)).toBeCloseTo(3.095, 2);
    expect(absorptionDb(7, 0)).toBe(0);
  });

  it('marks the bands below the HAF as affected', () => {
    const b = bandsAt(1e-4, 30); // local HAF ≈ 14.87 MHz
    expect(b.filter((x) => x.affected).map((x) => x.band)).toEqual(['80 m', '40 m', '30 m', '20 m']);
    expect(bandsAt(1e-4, -5).every((x) => !x.affected && x.db === 0)).toBe(true);
  });

  it('keeps NOAA R thresholds in order', () => {
    expect(R_TABLE.map((r) => r.flare)).toEqual(['M1', 'M5', 'X1', 'X10', 'X20']);
  });
});
