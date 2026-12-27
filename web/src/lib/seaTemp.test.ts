import { describe, expect, it } from 'vitest';
import { distanceKm, fromPoint, parseMarine, swimFeel } from './seaTemp';

describe('sea temperature', () => {
  it('averages hourly sea temperature per day and keeps the waves', () => {
    const r = parseMarine({
      latitude: 36.71,
      longitude: -4.37,
      current: { sea_surface_temperature: 15, wave_height: 0.2, wave_direction: 213, wave_period: 3.4 },
      hourly: { time: ['2026-12-27T00:00', '2026-12-27T12:00', '2026-12-28T00:00'], sea_surface_temperature: [14, 16, null] },
      daily: {
        time: ['2026-12-27', '2026-12-28'],
        wave_height_max: [0.4, 1.2],
        wave_direction_dominant: [210, 270],
        wave_period_max: [5, 8],
      },
    })!;
    expect(r.days[0]!.sst).toBe(15);
    expect(r.days[1]!.sst).toBeNull();
    expect(r.days[1]!.waveMax).toBe(1.2);
    expect(fromPoint(213)).toBe('SW');
  });
  it('returns nothing inland', () => {
    expect(
      parseMarine({
        current: { sea_surface_temperature: null, wave_height: null },
        hourly: { time: ['2026-12-27T00:00'], sea_surface_temperature: [null] },
        daily: { time: ['2026-12-27'], wave_height_max: [null], wave_direction_dominant: [null], wave_period_max: [null] },
      }),
    ).toBeNull();
  });
  it('bands and distances', () => {
    expect([10, 14, 18, 23, 27].map(swimFeel)).toEqual(['icy', 'cold', 'cool', 'mild', 'warm']);
    expect(Math.round(distanceKm([36.72, -4.42], [36.71, -4.37]))).toBe(5);
  });
});
