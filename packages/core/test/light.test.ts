import { describe, expect, it } from 'vitest';
import { lightDay, shadowRatio, sunAltitude } from '../src/astronomy/light';

const nyMidnight = (iso: string) => new Date(`${iso}T05:00:00Z`); // local midnight in New York in winter (UTC-5)
const ldnMidnightSummer = new Date('2026-06-20T23:00:00Z'); // 21 June local midnight in London (UTC+1)

describe('golden hour, blue hour and rainbows', () => {
  it('orders the windows through a New York winter day and checks each edge against the Sun altitude', () => {
    const d = lightDay(40.71, -74.01, nyMidnight('2026-12-17'));
    const ws = [d.morningBlue!, d.morningGolden!, d.eveningGolden!, d.eveningBlue!];
    for (let i = 0; i < ws.length; i += 1) {
      expect(ws[i]!.end > ws[i]!.start).toBe(true);
      if (i > 0) expect(ws[i]!.start >= ws[i - 1]!.end).toBe(true);
    }
    expect(sunAltitude(40.71, -74.01, d.morningBlue!.start)).toBeCloseTo(-6, 1);
    expect(sunAltitude(40.71, -74.01, d.morningGolden!.end)).toBeCloseTo(6, 1);
    expect(sunAltitude(40.71, -74.01, d.eveningBlue!.end)).toBeCloseTo(-6, 1);
    // Winter: the Sun peaks near 26°, below 42°, so a rainbow is possible all day long.
    expect(d.maxSunAltitude).toBeGreaterThan(24);
    expect(d.maxSunAltitude).toBeLessThan(28);
    expect(d.rainbow).toHaveLength(1);
  });
  it('London midsummer: no rainbow around midday because the Sun is above 42°', () => {
    const d = lightDay(51.51, -0.13, ldnMidnightSummer);
    expect(d.maxSunAltitude).toBeGreaterThan(61);
    expect(d.rainbow).toHaveLength(2);
    expect(sunAltitude(51.51, -0.13, d.rainbow[0]!.end)).toBeCloseTo(42, 1);
    expect(d.eveningGolden).not.toBeNull();
  });
  it('polar night in Tromsø: no golden sunlight, no rainbow', () => {
    const d = lightDay(69.65, 18.96, new Date('2026-12-16T23:00:00Z'));
    expect(d.maxSunAltitude).toBeLessThan(0);
    expect(d.rainbow).toEqual([]);
    expect(d.morningGolden).toBeNull();
  });
  it('shadow length: a 1 m pole casts 1 m at 45°, none at night', () => {
    expect(shadowRatio(45)).toBeCloseTo(1, 6);
    expect(shadowRatio(-3)).toBeNull();
  });
});

describe('rainbow now', () => {
  it('points away from the Sun with the top of the bow 42° minus the Sun’s height', async () => {
    const { rainbowNow, sunPosition } = await import('../src/astronomy/light');
    // London, late afternoon in June: Sun in the west-southwest, about 20° up.
    const t = new Date('2026-06-21T17:30:00Z');
    const s = sunPosition(51.5, -0.13, t);
    const r = rainbowNow(51.5, -0.13, t)!;
    expect(r.primaryTopDeg).toBeCloseTo(42 - s.altitude, 5);
    expect(Math.abs(((r.lookAzimuth - s.azimuth + 360) % 360) - 180)).toBeLessThan(1e-6);
    expect(r.lookAzimuth).toBeGreaterThan(45);
    expect(r.lookAzimuth).toBeLessThan(135); // east
    // Noon in June: Sun above 42°, no bow possible.
    expect(rainbowNow(51.5, -0.13, new Date('2026-06-21T12:00:00Z'))).toBeNull();
  });
});
