import { describe, expect, it } from 'vitest';
import { eyepieceTable, fitsInView, jupiterVsMoon, lightGrasp, minUsefulPower, useFor } from './eyepieces';

describe('eyepieces', () => {
  it('builds the eyepiece table, with and without a Barlow', () => {
    // 130 mm f/5 (650 mm), 52° eyepieces.
    const rows = eyepieceTable(130, 650, 52, 1, [25, 6]);
    expect(rows[0]!.magnification).toBeCloseTo(26, 6);
    expect(rows[0]!.trueFovDeg).toBeCloseTo(2, 6);
    expect(rows[0]!.exitPupilMm).toBeCloseTo(5, 6);
    expect(rows[0]!.use).toBe('Finding, large clusters');
    expect(rows[1]!.magnification).toBeCloseTo(108.33, 2);
    const b = eyepieceTable(130, 650, 52, 2, [6]);
    // 2× Barlow: 1,300 mm ÷ 6 = 216.7×, under the 260× limit, exit pupil 0.6 mm.
    expect(b[0]!.magnification).toBeCloseTo(216.67, 2);
    expect(b[0]!.use).toBe('Planets, double stars');
    expect(eyepieceTable(130, 650, 52, 3, [6])[0]!.use).toBe('Too much power');
  });

  it('labels uses by exit pupil', () => {
    expect(useFor(8, 10, 200)).toBe('Too little power');
    expect(useFor(3, 50, 200)).toBe('Galaxies, nebulae');
    expect(useFor(1.5, 100, 200)).toBe('All-round, Moon');
    expect(useFor(0.8, 300, 400)).toBe('Steady nights only');
  });

  it('works out light grasp, lowest power and what fits', () => {
    expect(lightGrasp(70)).toBeCloseTo(100, 6);
    expect(lightGrasp(200)).toBeCloseTo(816.3, 1);
    expect(minUsefulPower(140)).toBeCloseTo(20, 6);
    const f = fitsInView(1.2);
    expect(f.find((t) => t.name === 'Full Moon')!.fits).toBe(true);
    expect(f.find((t) => t.name === 'Pleiades')!.fits).toBe(false);
    // At about 41× Jupiter looks as wide as the full Moon does to the naked eye.
    expect(jupiterVsMoon(41.4)).toBeCloseTo(1, 1);
  });
});
