import { describe, expect, it } from 'vitest';
import { altAz, project } from './skyChart';

describe('star chart', () => {
  it('puts Polaris at the observer’s latitude in the north', () => {
    // Polaris RA 37.95°, Dec +89.26°: from New York it sits about 40.7° up, due north, at any time.
    const p = altAz(37.95, 89.26, 40.71, -74.01, new Date('2026-12-20T03:00:00Z'));
    expect(p.alt).toBeGreaterThan(39.5);
    expect(p.alt).toBeLessThan(41.8);
    expect(Math.min(p.az, 360 - p.az)).toBeLessThan(1.5);
  });
  it('has Orion’s Betelgeuse high in the south-southeast from New York on a December night', () => {
    // Betelgeuse RA 88.79°, Dec +7.41°; 11 pm local, 20 Dec.
    const b = altAz(88.79, 7.41, 40.71, -74.01, new Date('2026-12-21T04:00:00Z'));
    expect(b.alt).toBeGreaterThan(35);
    expect(b.az).toBeGreaterThan(110);
    expect(b.az).toBeLessThan(200);
  });
  it('projects the zenith to the centre and the facing direction to the bottom', () => {
    const z = project(90, 0, 100);
    expect(Math.abs(z.x) + Math.abs(z.y)).toBeLessThan(1e-9);
    const s = project(0, 180, 100, 180);
    expect(s.y).toBeCloseTo(100, 6);
    const e = project(0, 90, 100, 180);
    expect(e.x).toBeCloseTo(-100, 6); // facing south, east is on the left
  });
});
