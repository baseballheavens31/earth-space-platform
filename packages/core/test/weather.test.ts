import { describe, expect, it } from 'vitest';
import { nightSky } from '../src/astronomy/nights';
import { parseGridSeries, parsePointLinks, parseValidTime, scoreNight, seriesAt, uvCategory, uvIndex } from '../src/providers/weather';

describe('NWS forecast pieces', () => {
  it('reads ISO 8601 durations', () => {
    expect(parseValidTime('2026-12-19T22:00:00+00:00/PT3H')).toEqual([Date.parse('2026-12-19T22:00:00Z'), Date.parse('2026-12-20T01:00:00Z')]);
    expect(parseValidTime('2026-12-19T00:00:00+00:00/P1DT6H')![1] - Date.parse('2026-12-19T00:00:00Z')).toBe(30 * 3_600_000);
    expect(parseValidTime('garbage')).toBeNull();
  });
  it('reads a grid layer and looks values up', () => {
    const s = parseGridSeries({ properties: { skyCover: { values: [{ validTime: '2026-12-19T22:00:00+00:00/PT2H', value: 80 }, { validTime: 'x', value: 5 }] } } }, 'skyCover');
    expect(s).toHaveLength(1);
    expect(seriesAt(s, Date.parse('2026-12-19T23:30:00Z'))).toBe(80);
    expect(seriesAt(s, Date.parse('2026-12-20T00:30:00Z'))).toBeNull();
  });
  it('only follows forecast links on the NWS host', () => {
    const ok = { properties: { forecast: 'https://api.weather.gov/a', forecastHourly: 'https://api.weather.gov/b', forecastGridData: 'https://api.weather.gov/c' } };
    expect(parsePointLinks(ok).hourly).toBe('https://api.weather.gov/b');
    expect(() => parsePointLinks({ properties: { ...ok.properties, forecastGridData: 'https://evil.example/c' } })).toThrow();
  });
});

describe('UV index estimate', () => {
  it('peaks near 12 with the Sun overhead and clear sky, and is zero at night', () => {
    expect(uvIndex(90)).toBeCloseTo(12.5, 1);
    expect(uvIndex(-5)).toBe(0);
    // Sun 60° up: about 8.5 clear; overcast cuts it by three quarters.
    expect(uvIndex(60)).toBeGreaterThan(8);
    expect(uvIndex(60, 100)).toBeCloseTo(uvIndex(60) * 0.25, 5);
  });
  it('uses the WHO categories', () => {
    expect(uvCategory(2.4).label).toBe('Low');
    expect(uvCategory(6).label).toBe('High');
    expect(uvCategory(11).label).toBe('Extreme');
  });
});

describe('stargazing', () => {
  it('scores clear moonless nights highly and cloudy bright ones poorly', () => {
    expect(scoreNight(0, 0, 0)).toEqual({ score: 100, label: 'Excellent' });
    expect(scoreNight(100, 1, 1)).toEqual({ score: 0, label: 'Poor' });
    expect(scoreNight(null, 0.5, 1).score).toBe(65);
    // A bright Moon up most of the night is not a good stargazing night, even with little cloud.
    expect(scoreNight(18, 0.88, 0.91).label).toBe('Fair');
    expect(scoreNight(28, 0.8, 0.79).score).toBeLessThan(55);
    expect(scoreNight(0, 1, 1)).toEqual({ score: 30, label: 'Poor' });
    expect(scoreNight(10, 0.05, 0.2).label).toBe('Excellent');
  });
  it('finds about 11 hours of astronomical darkness in New York near the December solstice, none in London in June', () => {
    const ny = nightSky(40.71, -74.01, new Date('2026-12-21T17:00:00Z'));
    expect(ny.darkHours).toBeGreaterThan(10.5);
    expect(ny.darkHours).toBeLessThan(12);
    expect(nightSky(51.5, -0.13, new Date('2026-06-21T11:00:00Z')).darkHours).toBe(0);
  });
});

describe('hourly forecast periods', () => {
  it('keeps hourly periods, which the Weather Service sends with an empty name', async () => {
    const { parseForecast } = await import('../src/providers/nws');
    const out = parseForecast({
      properties: {
        periods: [
          { name: '', startTime: '2026-12-20T01:00:00Z', endTime: '2026-12-20T02:00:00Z', temperature: 38, temperatureUnit: 'F', shortForecast: 'Clear' },
          { name: '', startTime: '2026-12-20T02:00:00Z', endTime: '2026-12-20T03:00:00Z', temperature: 37, temperatureUnit: 'F', shortForecast: 'Clear' },
        ],
      },
    });
    expect(out.periods.length).toBe(2);
    expect(out.periods[0]!.name).toBe('');
  });
});

describe('snowfall totals', () => {
  it('splits a grid period between days by overlap', async () => {
    const { amountByWindow } = await import('../src/providers/weather');
    const h = 3_600_000;
    const series = [
      { start: 18 * h, end: 30 * h, value: 120 }, // 12 h: 6 h in day 0, 6 h in day 1
      { start: 30 * h, end: 36 * h, value: 30 },
    ];
    expect(amountByWindow(series, [0, 24 * h, 48 * h, 72 * h])).toEqual([60, 90, null]);
  });
});
