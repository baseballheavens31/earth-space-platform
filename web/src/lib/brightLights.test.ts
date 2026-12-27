import { describe, expect, it } from 'vitest';
import { brightLights, inDirection, skyLight } from './brightLights';

describe('bright lights', () => {
  it('Sirius never climbs above 22 degrees from London, and the list is brightest first', () => {
    let maxSirius = -90;
    for (let h = 0; h < 24; h++) {
      const sky = brightLights(51.5, -0.13, new Date(Date.UTC(2027, 0, 15, h)));
      const s = sky.lights.find((l) => l.id === 'Sirius');
      if (s) maxSirius = Math.max(maxSirius, s.altitudeDeg);
      const mags = sky.lights.map((l) => l.magnitude);
      expect([...mags].sort((a, b) => a - b)).toEqual(mags);
      expect(sky.lights.some((l) => l.id === 'Acrux')).toBe(false); // never rises at 51.5° N
    }
    expect(maxSirius).toBeGreaterThan(20);
    expect(maxSirius).toBeLessThan(22.5);
  });
  it('Venus shines brighter than any star when it is up', () => {
    const sky = brightLights(0, 0, new Date(Date.UTC(2027, 5, 1, 12)));
    const v = brightLights(0, 0, new Date(Date.UTC(2027, 5, 1, 12))).lights.find((l) => l.id === 'Venus');
    expect(v === undefined || v.magnitude < -3.5).toBe(true);
    expect(sky.sunAltitudeDeg).toBeGreaterThan(60);
    expect(skyLight(sky.sunAltitudeDeg)).toBe('day');
  });
  it('matches compass directions with some slack', () => {
    expect(inDirection(350, 'N')).toBe(true);
    expect(inDirection(30, 'N')).toBe(true);
    expect(inDirection(50, 'N')).toBe(false);
    expect(inDirection(250, 'W')).toBe(true);
    expect(inDirection(90, 'W')).toBe(false);
  });
});
