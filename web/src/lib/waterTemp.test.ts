import { describe, expect, it } from 'vitest';
import { wetsuitFor } from './seaTemp';
import { bandRange, wetsuitBands } from './waterTemp';

describe('wetsuit guide rows', () => {
  const bands = wetsuitBands();
  it('lists every suit once, warmest first, with the limits wetsuitFor uses', () => {
    expect(bands.map((b) => b.suit)).toEqual(['none', 'rash', 'shorty', 'w32', 'w43', 'w54', 'w65']);
    expect(bands.map((b) => [b.minC, b.maxC])).toEqual([
      [24, null],
      [22, 24],
      [19, 22],
      [16, 19],
      [13, 16],
      [10, 13],
      [null, 10],
    ]);
  });
  it('agrees with wetsuitFor inside each row, fractions included', () => {
    for (const b of bands) {
      const probe = b.minC === null ? b.maxC! - 0.1 : b.minC + 0.5;
      expect(wetsuitFor(probe)).toBe(b.suit);
    }
  });
  it('labels each row in both units', () => {
    expect(bandRange(bands[0]!)).toBe('24°C (75°F) and up');
    expect(bandRange(bands[2]!)).toBe('19 to 22°C (66 to 72°F)');
    expect(bandRange(bands[6]!)).toBe('Below 10°C (50°F)');
  });
});
