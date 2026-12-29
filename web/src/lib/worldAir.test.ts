import { describe, expect, it } from 'vitest';
import { cleanestWindow, euBand, parseAir, usBand } from './worldAir';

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

describe('air extras', () => {
  const hourly = {
    time: [
      '2027-01-10T12:00',
      '2027-01-10T13:00',
      '2027-01-10T14:00',
      '2027-01-10T15:00',
      '2027-01-10T16:00',
      '2027-01-10T17:00',
      '2027-01-11T09:00',
    ],
    us_aqi: [90, 80, 50, 40, 45, 70, 30],
  };
  it('names the pollutant with the highest sub-index and keeps hours from now on', () => {
    const a = parseAir({
      current: { time: '2027-01-10T13:00', us_aqi: 80, pm2_5: 20, ozone: 60, us_aqi_pm2_5: 68, us_aqi_ozone: 80 },
      hourly,
    })!;
    expect(a.main).toBe('ozone');
    expect(a.hours[0]).toEqual({ time: '2027-01-10T13:00', aqi: 80 });
    expect(a.hours).toHaveLength(6);
  });
  it('finds the cleanest three hours left today, between 7:00 and 21:00', () => {
    const a = parseAir({ current: { time: '2027-01-10T12:00', us_aqi: 90 }, hourly })!;
    expect(cleanestWindow(a.hours, '2027-01-10')).toEqual({ start: '2027-01-10T14:00', end: '2027-01-10T17:00', aqi: 45 });
    expect(cleanestWindow(a.hours.slice(4), '2027-01-10')).toBeNull();
  });
});
