import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { inNwsCoverage, nwsAlertsUrl, nwsPointUrl, parseAlerts, parseForecast, parsePoint } from '../src/providers/nws';

const rec = (f: string) => JSON.parse(readFileSync(resolve(__dirname, 'recorded', f), 'utf8'));

describe('National Weather Service (recorded)', () => {
  it('reads the forecast link and nearest city for a point', () => {
    expect(parsePoint(rec('nws-points-nyc.json'))).toEqual({
      forecastUrl: 'https://api.weather.gov/gridpoints/OKX/33,42/forecast',
      office: 'OKX',
      timeZone: 'America/New_York',
      city: 'New York',
      state: 'NY',
    });
  });
  it('refuses forecast links to another host', () => {
    expect(() => parsePoint({ properties: { forecast: 'https://evil.example/forecast' } })).toThrow(/forecast link/);
  });
  it('reads forecast periods with times in UTC', () => {
    const f = parseForecast(rec('nws-forecast-okx-33-42.json'));
    expect(f.periods).toHaveLength(3);
    expect(f.periods[1]).toMatchObject({
      name: 'Tonight',
      isDaytime: false,
      temperature: 36,
      temperatureUnit: 'F',
      shortForecast: 'Mostly Clear',
      precipChance: 2,
      wind: '9 to 25 mph W',
    });
    expect(f.periods[1]!.start).toBe('2026-12-16T23:00:00.000Z');
    expect(f.updated).toBe('2026-12-16T18:38:46.000Z');
  });
  it('reads alerts, keeps only actual ones, and orders by severity then newest', () => {
    const a = parseAlerts(rec('nws-alerts-ak.json'));
    expect(a.map((x) => x.event)).toEqual(['Special Weather Statement', 'Winter Weather Advisory']);
    expect(a[1]).toMatchObject({
      severity: 'Moderate',
      sender: 'NWS Anchorage AK',
      ends: '2026-12-17T21:00:00.000Z',
      area: 'Southern Kenai Mtns',
    });
    const mixed = parseAlerts({
      features: [
        { properties: { id: 'a', event: 'Test Message', status: 'Test', severity: 'Extreme' } },
        { properties: { id: 'b', event: 'Flood Watch', status: 'Actual', severity: 'Moderate', sent: '2026-12-16T10:00:00Z' } },
        { properties: { id: 'c', event: 'Tornado Warning', status: 'Actual', severity: 'Extreme', sent: '2026-12-16T09:00:00Z' } },
      ],
    });
    expect(mixed.map((x) => x.id)).toEqual(['c', 'b']);
  });
  it('rounds coordinates to four decimals (NWS redirects longer ones)', () => {
    expect(nwsPointUrl(40.712776, -74.005974)).toBe('https://api.weather.gov/points/40.7128,-74.0060');
    expect(nwsAlertsUrl(40.712776, -74.005974)).toContain('status=actual&point=40.7128,-74.0060');
  });
  it('knows roughly where NWS forecasts', () => {
    for (const [lat, lon] of <[number, number][]>[
      [40.71, -74.01],
      [64.84, -147.72],
      [21.31, -157.86],
      [18.47, -66.11],
      [13.44, 144.79],
      [-14.28, -170.7],
      [51.88, 176.65],
    ]) {
      expect(inNwsCoverage(lat, lon), `${lat},${lon}`).toBe(true);
    }
    for (const [lat, lon] of <[number, number][]>[
      [51.51, -0.13],
      [69.65, 18.96],
      [-33.87, 151.21],
      [35.68, 139.69],
      [19.43, -99.13],
    ]) {
      expect(inNwsCoverage(lat, lon), `${lat},${lon}`).toBe(false);
    }
  });
});
