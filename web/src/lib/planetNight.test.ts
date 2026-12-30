import { describe, expect, it } from 'vitest';
import { darkHours, planetsTonight } from './planetNight';

describe('planets tonight', () => {
  it('finds the dark hours of a London winter night', () => {
    const d = darkHours(51.507, -0.128, new Date('2027-01-10T12:00:00Z'))!;
    expect(d.dusk.toISOString().slice(11, 13)).toBe('16');
    expect(d.dawn.toISOString().slice(11, 13)).toBe('07');
  });
  it('has no dark hours in a Tromsø midsummer', () => {
    expect(darkHours(69.65, 18.96, new Date('2027-06-21T12:00:00Z'))).toBeNull();
  });
  it('gives each visible planet a window inside the dark hours, with its best moment highest', () => {
    const { dark, planets } = planetsTonight(51.507, -0.128, new Date('2027-01-10T12:00:00Z'));
    expect(planets).toHaveLength(5);
    const seen = planets.filter((p) => p.from);
    expect(seen.length).toBeGreaterThan(0);
    for (const p of seen) {
      expect(p.from!.getTime()).toBeGreaterThanOrEqual(dark!.dusk.getTime());
      expect(p.until!.getTime()).toBeLessThanOrEqual(dark!.dawn.getTime());
      expect(p.best!.altitudeDeg).toBeGreaterThanOrEqual(5);
      expect(p.constellation).toMatch(/^[A-Z][a-z]{2}$/);
    }
  });
});
