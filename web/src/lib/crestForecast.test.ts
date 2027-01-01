import { describe, expect, it } from 'vitest';
import { crestOf, forecastUrl, levelFor, parseForecast } from './crestForecast';

const T = { action: 18, flood: 22, moderate: 26, major: 30 };
const NOW = Date.parse('2026-12-31T12:00:00Z');
const at = (h: number) => new Date(NOW + h * 3_600_000).toISOString();
const series = (vals: number[]) => ({
  issuedTime: '2026-12-31T10:15:00Z',
  primaryUnits: 'ft',
  data: vals.map((v, k) => ({ validTime: at(k * 6), generatedTime: '2026-12-31T10:15:00Z', primary: v, secondary: -999 })),
});

describe('forecastUrl', () => {
  it('builds the per-gauge forecast path', () => {
    expect(forecastUrl('https://api.water.noaa.gov/nwps/v1', 'btrl1')).toBe('https://api.water.noaa.gov/nwps/v1/gauges/BTRL1/stageflow');
  });
});

describe('parseForecast', () => {
  it('reads the single series and the combined answer, dropping -999 and 0001 times', () => {
    const one = series([20, -999, 24]);
    one.data.push({ validTime: '0001-01-01T00:00:00Z', generatedTime: '', primary: 5, secondary: -999 });
    const f = parseForecast(one)!;
    expect(f.points.map((p) => p.value)).toEqual([20, 24]);
    expect(f.issued).toBe('2026-12-31T10:15:00.000Z');
    expect(parseForecast({ observed: series([1]), forecast: series([3, 4]) })!.points).toHaveLength(2);
  });
  it('returns null when there is no forecast', () => {
    expect(parseForecast({ forecast: { data: [] } })).toBeNull();
    expect(parseForecast(null)).toBeNull();
  });
});

describe('levelFor', () => {
  it('uses the gauge thresholds, highest first', () => {
    expect(levelFor(31, T)).toBe('major');
    expect(levelFor(26, T)).toBe('moderate');
    expect(levelFor(22.5, T)).toBe('minor');
    expect(levelFor(19, T)).toBe('action');
    expect(levelFor(10, T)).toBe('none');
    expect(levelFor(10, null)).toBe('unknown');
  });
});

describe('crestOf', () => {
  it('finds a crest inside the forecast and when it drops below flood stage', () => {
    const c = crestOf(parseForecast(series([21, 24, 27.2, 25, 21.5, 19]))!, T, NOW)!;
    expect(c.shape).toBe('crest');
    expect(c.peak).toEqual({ time: at(12), value: 27.2 });
    expect(c.level).toBe('moderate');
    expect(c.belowFloodAt).toBe(at(24));
  });
  it('says falling when the highest point is now, and rising when it is the last', () => {
    expect(crestOf(parseForecast(series([25, 23, 20]))!, T, NOW)!.shape).toBe('falling');
    const r = crestOf(parseForecast(series([20, 22, 23]))!, T, NOW)!;
    expect(r.shape).toBe('rising');
    expect(r.belowFloodAt).toBeNull();
    expect(crestOf(parseForecast(series([20, 20.02, 20]))!, T, NOW)!.shape).toBe('steady');
  });
  it('ignores forecast hours already past', () => {
    expect(crestOf(parseForecast(series([30, 20]))!, T, NOW + 7 * 3_600_000)!.peak.value).toBe(20);
    expect(crestOf(parseForecast(series([30]))!, T, NOW + 10 * 3_600_000)).toBeNull();
  });
});
