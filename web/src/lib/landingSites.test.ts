import * as A from 'astronomy-engine';
import { describe, expect, it } from 'vitest';
import { FAR_SIDE, nextLunarEvent, nightPath, SITES, sunUpAt } from './landingSites';

describe('landing sites', () => {
  it('lists the six Apollo landings on the near side', () => {
    expect(SITES.filter((s) => s.crew).map((s) => s.name)).toEqual(['Apollo 11', 'Apollo 12', 'Apollo 14', 'Apollo 15', 'Apollo 16', 'Apollo 17']);
    for (const s of SITES) expect(Math.abs(s.lon)).toBeLessThan(90);
    for (const s of FAR_SIDE) expect(Math.abs(s.lon)).toBeGreaterThan(90);
  });

  it('puts sunrise over Tranquility Base about five and a half days after new Moon', () => {
    const nm = A.SearchMoonPhase(0, new Date('2026-12-20T00:00:00Z'), 40)!.date; // new Moon of January 2027
    const rise = nextLunarEvent(23.5, nm, 'sunrise');
    const days = (rise.getTime() - nm.getTime()) / 86_400_000;
    // Sunrise at 23.5° E needs the Sun at 113.5° E, an elongation of 66.5°: 66.5 / 12.19° a day ≈ 5.5 days.
    // The Moon's motion is uneven (about 10 to 15° a day), so allow 4.5 to 6.5 days.
    expect(days).toBeGreaterThan(4.5);
    expect(days).toBeLessThan(6.5);
    expect(A.MoonPhase(rise)).toBeCloseTo(66.5, 0);
    expect(sunUpAt(23.5, new Date(rise.getTime() + 3_600_000))).toBe(true);
    expect(sunUpAt(23.5, new Date(rise.getTime() - 3_600_000))).toBe(false);
  });

  it('puts sunset over a site half a month after its sunrise', () => {
    const from = new Date('2027-01-01T00:00:00Z');
    const rise = nextLunarEvent(-23.4, from, 'sunrise');
    const set = nextLunarEvent(-23.4, rise, 'sunset');
    // Sunrise at 23.4° W needs an elongation of 113.4°, sunset 293.4°: check against astronomy-engine's phase search.
    expect(Math.abs(rise.getTime() - A.SearchMoonPhase(113.4, from, 40)!.date.getTime())).toBeLessThan(5 * 60_000);
    expect(Math.abs(set.getTime() - A.SearchMoonPhase(293.4, rise, 40)!.date.getTime())).toBeLessThan(5 * 60_000);
    const days = (set.getTime() - rise.getTime()) / 86_400_000;
    expect(days).toBeGreaterThan(13.5);
    expect(days).toBeLessThan(16);
  });

  it('shades the near side by phase', () => {
    const full = A.SearchMoonPhase(180, new Date('2026-12-20T00:00:00Z'), 40)!.date;
    expect(nightPath(full, 150)).toBe('');
    const nm = A.SearchMoonPhase(0, new Date('2026-12-20T00:00:00Z'), 40)!.date;
    // At new Moon the dark band spans the disc from one limb to the other.
    expect(nightPath(nm, 150)).toMatch(/^M-?0\.0,150\.0L/);
    const fq = A.SearchMoonPhase(90, new Date('2026-12-20T00:00:00Z'), 40)!.date;
    // At first quarter the dark half is on the west (left, negative x) side.
    const xs = nightPath(fq, 150).slice(1, -1).split('L').map((p) => Number(p.split(',')[0]));
    expect(Math.max(...xs)).toBeLessThan(8);
    expect(Math.min(...xs)).toBeLessThan(-140);
  });
});
