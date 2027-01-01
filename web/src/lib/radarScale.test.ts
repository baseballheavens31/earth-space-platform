import { describe, expect, it } from 'vitest';
import { bandRate, RADAR_BANDS, rainRateMmH } from './radarScale';

describe('radar colour key', () => {
  it('rain rates match NOAA JetStream’s reflectivity table (Marshall–Palmer)', () => {
    // JetStream: 25 dBZ ≈ 1 mm/h, 40 ≈ 12, 50 ≈ 47, 55 ≈ 100, 65 ≈ 420.
    expect(rainRateMmH(25)).toBeCloseTo(1.3, 1);
    expect(rainRateMmH(40)).toBeGreaterThan(11);
    expect(rainRateMmH(40)).toBeLessThan(12.5);
    expect(Math.round(rainRateMmH(50))).toBeGreaterThanOrEqual(47);
    expect(Math.round(rainRateMmH(50))).toBeLessThanOrEqual(49);
    expect(rainRateMmH(55)).toBeCloseTo(100, -1);
    expect(rainRateMmH(65)).toBeCloseTo(421, -1);
  });
  it('bands run in 5 dBZ steps without gaps, one colour per step', () => {
    let next = 5;
    for (const b of RADAR_BANDS) {
      expect(b.from).toBe(next);
      const steps = b.to === null ? b.swatches.length : (b.to - b.from) / 5 + 1;
      expect(b.swatches.length).toBe(steps);
      next = (b.to ?? 0) + 5;
    }
  });
  it('rate text', () => {
    expect(bandRate(RADAR_BANDS[0]!)).toBe('a trace at most');
    expect(bandRate(RADAR_BANDS[2]!)).toBe('about 0.2 to 0.5 in (5.6 to 12 mm) an hour');
    expect(bandRate(RADAR_BANDS[3]!)).toBe('about 0.9 in (24 mm) an hour');
    expect(bandRate(RADAR_BANDS[5]!)).toMatch(/^over 16\.\d in \(421 mm\)/);
  });
});
