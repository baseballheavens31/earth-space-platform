import { describe, expect, it } from 'vitest';
import { tidalRange, tideTurns } from './worldTides';

describe('world tides', () => {
  it('finds highs and lows of a semidiurnal tide', () => {
    // 12.42-hour tide, 2 m amplitude, high at 03:00.
    const time = Array.from(
      { length: 48 },
      (_, i) => `2027-01-${String(10 + Math.floor(i / 24)).padStart(2, '0')}T${String(i % 24).padStart(2, '0')}:00`,
    );
    const level = time.map((_, i) => 2 * Math.cos((2 * Math.PI * (i - 3)) / 12.42));
    const turns = tideTurns(time, level);
    expect(turns[0]!.kind).toBe('high');
    expect(new Date(turns[0]!.at).getUTCHours()).toBe(3);
    expect(turns[0]!.height).toBeCloseTo(2, 1);
    expect(turns[1]!.kind).toBe('low');
    // Lows fall about 6.2 hours after highs.
    expect((turns[1]!.at - turns[0]!.at) / 3_600_000).toBeCloseTo(6.21, 0);
    expect(tidalRange(turns)).toBeCloseTo(4, 1);
  });
  it('ignores gaps', () => {
    expect(tideTurns(['a', 'b', 'c'], [null, 1, 0])).toEqual([]);
  });
});
