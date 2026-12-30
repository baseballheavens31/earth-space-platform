import { describe, expect, it } from 'vitest';
import { burnMinutes, parseUvForecast } from './uvForecast';

describe('UV forecast', () => {
  it('keeps today’s hours and the daily maxima', () => {
    const f = parseUvForecast({
      hourly: {
        time: ['2026-12-30T12:00', '2026-12-30T13:00', '2026-12-31T12:00'],
        uv_index: [9.5, 10.2, 8],
        uv_index_clear_sky: [11, 11.4, 11],
      },
      daily: { time: ['2026-12-30', '2026-12-31'], uv_index_max: [10.4, 8.1] },
    })!;
    expect(f.today).toEqual([
      { time: '2026-12-30T12:00', uvi: 9.5, clear: 11 },
      { time: '2026-12-30T13:00', uvi: 10.2, clear: 11.4 },
    ]);
    expect(f.days).toEqual([
      { date: '2026-12-30', max: 10.4 },
      { date: '2026-12-31', max: 8.1 },
    ]);
    expect(parseUvForecast({})).toBeNull();
  });
  it('estimates minutes to burn by skin type', () => {
    expect(burnMinutes(8, 2)).toBe(21);
    expect(burnMinutes(8, 6)).toBe(83);
    expect(burnMinutes(10, 1)).toBe(13);
    expect(burnMinutes(0.5, 1)).toBeNull();
  });
});
