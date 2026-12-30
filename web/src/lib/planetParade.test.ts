import { describe, expect, it } from 'vitest';
import { compassWord, findParades, FAINT } from './planetParade';

describe('planet parades', () => {
  it('finds the line-ups of early 2025 from mid-northern latitudes', () => {
    // January–February 2025: Venus, Saturn, Jupiter, Mars, Uranus and Neptune in the evening sky.
    const t0 = performance.now();
    const p = findParades(40, -74, new Date('2025-01-01T12:00:00Z'), 60);
    const ms = performance.now() - t0;
    const ev = p.find((x) => x.session === 'evening')!;
    expect(ev).toBeTruthy();
    expect(ev.most).toBeGreaterThanOrEqual(5);
    expect(ev.bright).toBeGreaterThanOrEqual(3);
    const names = ev.peak.planets.map((x) => x.name);
    expect(names).toEqual(expect.arrayContaining(['Venus', 'Jupiter', 'Mars']));
    for (const pl of ev.peak.planets) expect(pl.alt).toBeGreaterThanOrEqual(3);
    expect(ms).toBeLessThan(3000);
  });
  it('requires several naked-eye planets', () => {
    for (const p of findParades(40, -74, new Date('2025-01-01T12:00:00Z'), 60)) {
      expect(p.peak.planets.filter((x) => !FAINT.has(x.name)).length).toBeGreaterThanOrEqual(3);
      expect(p.to.getTime()).toBeGreaterThan(p.from.getTime());
    }
  });
  it('names directions', () => {
    expect(compassWord(250)).toBe('west');
    expect(compassWord(100)).toBe('east');
  });
});
