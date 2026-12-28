import { describe, expect, it } from 'vitest';
import { euBand, parseAir, usBand } from './worldAir';

describe('world air quality', () => {
  it('bands', () => {
    expect([10, 75, 120, 180, 250, 400].map(usBand)).toEqual(['good', 'moderate', 'sensitive', 'unhealthy', 'veryUnhealthy', 'hazardous']);
    expect([15, 35, 55, 75, 95, 120].map(euBand)).toEqual(['good', 'fair', 'moderate', 'poor', 'veryPoor', 'extremelyPoor']);
  });
  it('parses and finds each day’s worst hour', () => {
    const a = parseAir({
      current: { us_aqi: 62, european_aqi: 38, pm2_5: 14.2, pm10: 20, ozone: 60, nitrogen_dioxide: null },
      hourly: { time: ['2027-01-10T00:00', '2027-01-10T12:00', '2027-01-11T06:00'], us_aqi: [40, 88, 55] },
    })!;
    expect(a.days).toEqual([
      { date: '2027-01-10', maxAqi: 88 },
      { date: '2027-01-11', maxAqi: 55 },
    ]);
    expect(a.pollutants.map((p) => p.key)).toEqual(['pm2_5', 'pm10', 'ozone']);
    expect(parseAir({ current: { us_aqi: null } })).toBeNull();
  });
});
