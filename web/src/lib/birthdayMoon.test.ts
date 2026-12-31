import { describe, expect, it } from 'vitest';
import { birthdayMoons, fullMoonsBetween, phasesAround } from './birthdayMoon';

describe('birthday Moon', () => {
  it('finds the full and new Moons around a date', () => {
    // 20 July 1969 (Apollo 11 landing): new Moon 14 July 1969, full Moon 29 July 1969 at about 03:00 UTC (the evening of the 28th in the US).
    const p = phasesAround(new Date(Date.UTC(1969, 6, 20, 12)));
    expect(p.before.kind).toBe('new');
    expect(p.before.date.getUTCDate()).toBe(14);
    expect(p.after.kind).toBe('full');
    expect(p.after.date.getUTCMonth()).toBe(6);
    expect(p.after.date.getUTCDate()).toBe(29);
    expect(p.before.days).toBeLessThan(0);
    expect(p.after.days).toBeGreaterThan(0);
  });

  it('lists the Moon on each birthday', () => {
    // Full Moon on 25 Dec 2015 (11:11 UTC); 19 years later (the Metonic cycle) the Moon is nearly full again on 25 Dec 2034.
    const rows = birthdayMoons(12, 25, 2015, 20);
    expect(rows).toHaveLength(20);
    expect(rows[0]!.phaseName).toBe('Full Moon');
    expect(rows[0]!.lit).toBeGreaterThan(0.99);
    expect(rows[19]!.year).toBe(2034);
    expect(rows[19]!.lit).toBeGreaterThan(0.9);
  });

  it('moves 29 February to the 28th in common years', () => {
    const rows = birthdayMoons(2, 29, 2027, 2);
    expect(rows[0]!.shifted).toBe(true);
    expect(rows[1]!.shifted).toBe(false); // 2028 is a leap year
    expect(birthdayMoons(2, 29, 2100, 1)[0]!.shifted).toBe(true); // 2100 is not
  });

  it('counts full Moons', () => {
    // 30 years ≈ 371 lunar months.
    expect(fullMoonsBetween(new Date(Date.UTC(1990, 0, 1)), new Date(Date.UTC(2020, 0, 1)))).toBe(371);
  });
});
