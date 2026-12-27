import { describe, expect, it } from 'vitest';
import { dryingDays, dryLevel, type DryHourly } from './laundry';

function day(date: string, f: (h: number) => { vpd: number; wind: number; rain: number }): DryHourly {
  const h: DryHourly = {
    time: [],
    temperature_2m: [],
    relative_humidity_2m: [],
    vapour_pressure_deficit: [],
    wind_speed_10m: [],
    precipitation: [],
    precipitation_probability: [],
    is_day: [],
  };
  for (let i = 0; i < 24; i++) {
    const v = f(i);
    h.time.push(`${date}T${String(i).padStart(2, '0')}:00`);
    h.temperature_2m.push(18);
    h.relative_humidity_2m.push(50);
    h.vapour_pressure_deficit.push(v.vpd);
    h.wind_speed_10m.push(v.wind);
    h.precipitation.push(v.rain);
    h.precipitation_probability.push(v.rain > 0 ? 80 : 10);
    h.is_day.push(i >= 7 && i < 20 ? 1 : 0);
  }
  return h;
}

describe('laundry drying', () => {
  it('rates warm, breezy, dry days great and finds the window', () => {
    const [d] = dryingDays(day('2027-06-01', () => ({ vpd: 1.2, wind: 15, rain: 0 })));
    expect(d!.level).toBe('great');
    expect(d!.window).toEqual([8, 19]);
  });
  it('a shower at noon leaves the longer dry stretch', () => {
    const [d] = dryingDays(day('2027-06-01', (h) => ({ vpd: 0.6, wind: 10, rain: h === 12 ? 1 : 0 })));
    expect(d!.window).toEqual([13, 19]);
    expect(d!.level).toBe('good');
  });
  it('rain all day, and damp still air', () => {
    expect(dryingDays(day('2027-06-01', () => ({ vpd: 0.1, wind: 5, rain: 2 })))[0]!.level).toBe('none');
    expect(dryLevel(0.1, 2, 8)).toBe('poor');
    expect(dryLevel(0.25, 10, 8)).toBe('fair');
  });
});
