import { describe, expect, it } from 'vitest';
import { bestMonth, maxAltitude, NEBULAE } from './planetaryNebulae';

describe('planetary nebulae', () => {
  it('lists the Messier four with labels and the famous others', () => {
    const labels = NEBULAE.map((n) => n.label);
    expect(labels).toContain('M57 · NGC 6720');
    expect(labels).toContain('M27 · NGC 6853');
    expect(labels).toContain('M97 · NGC 3587');
    expect(labels).toContain('M76 · NGC 650');
    expect(NEBULAE.find((n) => n.name === 'Helix Nebula')?.const).toBe('Aqr');
    expect(NEBULAE.every((n) => n.type === 'Planetary nebula' && n.mag !== null && n.distanceLy > 0)).toBe(true);
  });
  it('best month follows the opposition rule', () => {
    expect(bestMonth(283.4)).toBe(6); // Ring Nebula: July
    expect(bestMonth(112.3)).toBe(0); // Eskimo: January
    expect(bestMonth(337.4)).toBe(7); // Helix: highest at midnight in late August
  });
  it('maximum altitude', () => {
    expect(maxAltitude(33, 40)).toBe(83);
    expect(maxAltitude(-40.4, 51.5)).toBeLessThan(0); // Southern Ring never rises from London
  });
});
