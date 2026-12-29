import { describe, expect, it } from 'vitest';
import { bestDryDay, dryingDays, dryLevel, dryTime, type DryHourly } from './laundry';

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
  it('says when rain ends the window and estimates drying times', () => {
    const [d] = dryingDays(day('2027-06-01', (h) => ({ vpd: 1, wind: 20, rain: h >= 15 ? 1 : 0 })));
    expect(d!.window).toEqual([8, 15]);
    expect(d!.rainFrom).toBe(15);
    expect(d!.dryHours).toEqual({ light: 0.5, heavy: 1.5 });
    expect(d!.windy).toBe(false);
    const [w] = dryingDays(day('2027-06-02', () => ({ vpd: 0.3, wind: 40, rain: 0 })));
    expect(w!.rainFrom).toBeNull();
    expect(w!.windy).toBe(true);
    expect(dryTime(3, 0.1)).toBe(10);
  });
  it('picks the best day of the week', () => {
    const days = [
      ...dryingDays(day('2027-06-01', () => ({ vpd: 0.3, wind: 5, rain: 0 }))),
      ...dryingDays(day('2027-06-02', () => ({ vpd: 1.5, wind: 15, rain: 0 }))),
      ...dryingDays(day('2027-06-03', () => ({ vpd: 1, wind: 5, rain: 1 }))),
    ];
    expect(bestDryDay(days)!.date).toBe('2027-06-02');
    expect(bestDryDay(dryingDays(day('2027-06-04', () => ({ vpd: 1, wind: 5, rain: 1 }))))).toBeNull();
  });
});
