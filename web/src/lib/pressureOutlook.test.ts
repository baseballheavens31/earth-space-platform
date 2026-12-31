import { describe, expect, it } from 'vitest';
import { parsePressureSeries, pressureOutlook } from './pressureOutlook';

const t0 = Date.UTC(2027, 0, 10, 0);
const series = (f: (h: number) => number) => ({
  hourly: {
    time: Array.from({ length: 120 }, (_, h) => new Date(t0 + h * 3_600_000).toISOString().slice(0, 16)),
    pressure_msl: Array.from({ length: 120 }, (_, h) => f(h)),
  },
});

describe('pressure outlook', () => {
  it('parses Open-Meteo hourly pressure in UTC', () => {
    const s = parsePressureSeries(series(() => 1013));
    expect(s).toHaveLength(120);
    expect(s[0]).toEqual({ t: t0, hpa: 1013 });
    expect(parsePressureSeries({})).toEqual([]);
  });
  it('a storm: falling fast, with the first sharp drop found', () => {
    const s = parsePressureSeries(series((h) => (h < 50 ? 1015 : h < 60 ? 1015 - (h - 50) * 1.5 : 1000)));
    const o = pressureOutlook(s, t0 + 48 * 3_600_000)!;
    expect(o.now).toBe(1015);
    expect(o.change24).toBeCloseTo(-15);
    expect(o.word).toMatch(/falling fast/);
    expect(o.sharpDrop?.at).toBe(t0 + 49 * 3_600_000);
  });
  it('steady and rising', () => {
    expect(pressureOutlook(parsePressureSeries(series(() => 1013)), t0 + 48 * 3_600_000)!.word).toMatch(/steady/);
    expect(pressureOutlook(parsePressureSeries(series((h) => 1000 + h * 0.2)), t0 + 48 * 3_600_000)!.word).toMatch(/^rising over/);
  });
  it('no forecast that far ahead', () => {
    expect(pressureOutlook(parsePressureSeries(series(() => 1013)), t0 + 110 * 3_600_000)).toBeNull();
  });
});
