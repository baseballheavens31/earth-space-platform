import { describe, expect, it } from 'vitest';
import { eveningOf, flip, terminatorNights } from './moonNights';

describe('moon nights', () => {
  it('reads a date as 9 pm local and rejects bad ones', () => {
    const t = eveningOf('2027-01-15')!;
    expect([t.getFullYear(), t.getMonth(), t.getDate(), t.getHours()]).toEqual([2027, 0, 15, 21]);
    expect(eveningOf('2027-02-30')).toBeNull();
    expect(eveningOf('1800-01-01')).toBeNull();
    expect(eveningOf('soon')).toBeNull();
  });
  it('puts the central craters on the sunrise line at first quarter (15 January 2027, about 20:35 UTC)', () => {
    // First quarter 15 Jan 2027 about 20:35 UTC; the sunrise terminator then runs down the middle of the disc.
    const [n] = terminatorNights(new Date('2027-01-15T20:34:00Z'), 1);
    expect(n!.lit).toBeGreaterThan(0.45);
    expect(n!.lit).toBeLessThan(0.55);
    expect(n!.waxing).toBe(true);
    const names = n!.craters.map((c) => c.name);
    expect(names).toEqual(expect.arrayContaining(['Ptolemaeus', 'Alphonsus', 'Archimedes']));
    expect(n!.craters.find((c) => c.name === 'Ptolemaeus')!.edge).toBe('sunrise');
    expect(names).not.toContain('Langrenus'); // far east, long since in daylight
  });
  it('steps a day at a time and flips for the south', () => {
    const ns = terminatorNights(new Date('2027-01-15T20:34:00Z'), 7);
    expect(ns).toHaveLength(7);
    expect(ns[6]!.lit).toBeGreaterThan(ns[0]!.lit);
    expect(flip({ x: 3, y: -2 }, true)).toEqual({ x: -3, y: 2 });
    expect(flip({ x: 3, y: -2 }, false)).toEqual({ x: 3, y: -2 });
  });
});
