import { describe, expect, it } from 'vitest';
import type { KpPoint } from '@esi/core';
import { activityWord, forecastPeak, kpThirds, latestKp, mergeKp, meanSpeed } from './spaceWeather';

const p = (time: string, kp: number, kind: KpPoint['kind']): KpPoint => ({ time, kp, kind, noaaScale: null });

describe('space weather helpers', () => {
  const obs = [p('2026-12-15T18:00:00.000Z', 2, 'estimated'), p('2026-12-15T21:00:00.000Z', 3, 'estimated')];
  const fc = [
    p('2026-12-15T21:00:00.000Z', 9, 'observed'),
    p('2026-12-16T00:00:00.000Z', 3.67, 'estimated'),
    p('2026-12-16T03:00:00.000Z', 5.33, 'predicted'),
  ];

  it('keeps history from the observed product and appends only later forecast rows', () => {
    const m = mergeKp(obs, fc);
    expect(m.map((x) => x.kp)).toEqual([2, 3, 3.67, 5.33]);
    expect(mergeKp(null, fc)).toEqual(fc);
  });
  it('finds the latest non-predicted value and the forecast peak', () => {
    const m = mergeKp(obs, fc);
    const late = Date.parse('2026-12-16T05:00:00Z');
    expect(latestKp(m, late)?.kp).toBe(3.67);
    expect(forecastPeak(m, late)?.kp).toBe(5.33);
  });
  it('treats an "estimated" period that has not started yet as a forecast (seen in live NOAA data)', () => {
    const m = mergeKp(obs, fc);
    const early = Date.parse('2026-12-15T22:00:00Z');
    expect(latestKp(m, early)?.time).toBe('2026-12-15T21:00:00.000Z');
    expect(forecastPeak(m, early)?.kp).toBe(5.33);
    expect(forecastPeak([p('2026-12-16T00:00:00.000Z', 4, 'estimated')], early)?.kp).toBe(4);
  });
  it('writes Kp in thirds and describes activity', () => {
    expect(kpThirds(4.67)).toBe('5-');
    expect(kpThirds(5)).toBe('5o');
    expect(kpThirds(5.33)).toBe('5+');
    expect(activityWord(2)).toBe('quiet');
    expect(activityWord(5.33)).toMatch(/G1/);
  });
  it('averages recent solar wind speed, skipping gaps', () => {
    const now = Date.parse('2026-12-16T12:00:00Z');
    const pts = [
      { time: '2026-12-16T11:50:00.000Z', speedKmS: 400, densityPerCm3: 5 },
      { time: '2026-12-16T11:55:00.000Z', speedKmS: null, densityPerCm3: 5 },
      { time: '2026-12-16T11:59:00.000Z', speedKmS: 500, densityPerCm3: 5 },
      { time: '2026-12-16T10:00:00.000Z', speedKmS: 900, densityPerCm3: 5 },
    ];
    expect(meanSpeed(pts, 30, now)).toBe(450);
  });
});
