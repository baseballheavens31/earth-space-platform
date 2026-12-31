import { describe, expect, it } from 'vitest';
import { ESA_SIZES, shares, modelledPerTracked } from './spaceJunk';

describe('space junk figures', () => {
  it('works out whole-number shares', () => {
    // Mock SATCAT: 29,000 LEO, 1,000 MEO, 1,400 GEO of 35,000 in orbit.
    expect(shares([29_000, 1_000, 1_400], 35_000)).toEqual([83, 3, 4]);
    expect(shares([1, 2], 0)).toEqual([0, 0]);
  });

  it('compares the modelled 1 cm+ population with what is tracked', () => {
    // (1,500,000 + 68,450) / 35,000 = 44.8
    expect(modelledPerTracked(35_000)).toBe(45);
    expect(modelledPerTracked(0)).toBeNull();
  });

  it('keeps the size classes from biggest to smallest objects, with growing counts', () => {
    const counts = ESA_SIZES.map((s) => s.count);
    expect([...counts].sort((a, b) => a - b)).toEqual(counts);
  });
});
