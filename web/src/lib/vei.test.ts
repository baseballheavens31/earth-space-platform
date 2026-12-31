import { describe, expect, it } from 'vitest';
import { compareEruptions, FAMOUS, sizeRatio, toCubicMetres, veiFromVolume, VEI_HOW_OFTEN } from './vei';

const byId = (id: string) => FAMOUS.find((e) => e.id === id)!;

describe('VEI from volume', () => {
  it('uses the Newhall and Self thresholds', () => {
    expect(veiFromVolume(5000)).toBe(0);
    expect(veiFromVolume(1e4)).toBe(1);
    expect(veiFromVolume(5e5)).toBe(1);
    expect(veiFromVolume(1e6)).toBe(2);
    expect(veiFromVolume(toCubicMetres(0.1, 'km3'))).toBe(4);
    // Mount St. Helens 1980: about 1 km³ bulk → VEI 5; Pinatubo about 10 km³ → VEI 6; Tambora over 100 km³ → VEI 7.
    expect(veiFromVolume(toCubicMetres(1.2, 'km3'))).toBe(5);
    expect(veiFromVolume(toCubicMetres(10, 'km3'))).toBe(6);
    expect(veiFromVolume(toCubicMetres(150, 'km3'))).toBe(7);
    expect(veiFromVolume(toCubicMetres(2450, 'km3'))).toBe(8); // Huckleberry Ridge
    expect(veiFromVolume(-1)).toBeNull();
  });
  it('converts cubic miles (1 mi³ ≈ 4.17 km³)', () => {
    expect(toCubicMetres(1, 'mi3') / 1e9).toBeCloseTo(4.168, 3);
    expect(veiFromVolume(toCubicMetres(1, 'mi3'))).toBe(5);
  });
});

describe('comparing eruptions', () => {
  it('is ten times per level, except a hundred from 1 to 2', () => {
    expect(sizeRatio(5, 7)).toBe(100);
    expect(sizeRatio(1, 2)).toBe(100);
    expect(sizeRatio(2, 3)).toBe(10);
  });
  it('writes a sentence with the bigger eruption first', () => {
    const s = compareEruptions(byId('st-helens'), byId('tambora'));
    expect(s.startsWith('Tambora')).toBe(true);
    expect(s).toContain('100 times');
    expect(compareEruptions(byId('vesuvius'), byId('st-helens'))).toContain('both VEI 5');
    expect(compareEruptions(byId('kilauea'), byId('pinatubo'))).toContain('not really comparable');
  });
  it('has a frequency for every level and unique eruption ids', () => {
    expect(VEI_HOW_OFTEN).toHaveLength(9);
    expect(new Set(FAMOUS.map((e) => e.id)).size).toBe(FAMOUS.length);
  });
});
