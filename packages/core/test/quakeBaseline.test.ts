import { describe, expect, it } from 'vitest';
import { compareDay, parseQuakeBaseline } from '../src/providers/quakeBaseline';

describe('is today normal for earthquakes', () => {
  const b = parseQuakeBaseline({ from: '2025-12-20', to: '2026-12-20', days: 365, counts: { '4.5': 7858, '5': 2019, '6': 143, '7': 15 } })!;
  it('reads the weekly copy', () => {
    expect(b.perYear['4.5']).toBe(7858);
    expect(b.perYear['7']).toBe(15);
    expect(parseQuakeBaseline({ days: 0, counts: {} })).toBeNull();
  });
  it('a typical day has about 21 quakes of 4.5+, and 18 to 30 is normal', () => {
    expect(compareDay(21, b.perYear['4.5']!, 365).expected).toBeCloseTo(21.5, 0);
    expect(compareDay(18, b.perYear['4.5']!, 365).verdict).toBe('normal');
    expect(compareDay(30, b.perYear['4.5']!, 365).verdict).toBe('normal');
    expect(compareDay(45, b.perYear['4.5']!, 365).verdict).toBe('busier');
    expect(compareDay(6, b.perYear['4.5']!, 365).verdict).toBe('quieter');
  });
  it('one magnitude 6 in a day is normal; three is not', () => {
    expect(compareDay(1, b.perYear['6']!, 365).verdict).toBe('normal');
    expect(compareDay(3, b.perYear['6']!, 365).verdict).toBe('busier');
    expect(compareDay(0, b.perYear['6']!, 365).verdict).toBe('normal');
  });
});
