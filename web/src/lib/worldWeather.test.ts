import { describe, expect, it } from 'vitest';
import { parseForecast, skyFor, nowcast } from './worldWeather';

describe('world weather', () => {
  it('maps WMO codes', () => {
    expect([0, 2, 45, 61, 65, 75, 81, 95, 99].map(skyFor)).toEqual([
      'clear',
      'partlyCloudy',
      'fog',
      'rainLight',
      'rainHeavy',
      'snowHeavy',
      'showers',
      'thunder',
      'thunderHail',
    ]);
  });
  it('starts the next 24 hours at the current hour', () => {
    const time = Array.from({ length: 48 }, (_, i) => `2027-01-0${1 + Math.floor(i / 24)}T${String(i % 24).padStart(2, '0')}:00`);
    const f = parseForecast({
      current: {
        time: '2027-01-01T13:15',
        temperature_2m: 5,
        apparent_temperature: 2,
        relative_humidity_2m: 80,
        weather_code: 3,
        wind_speed_10m: 12,
        wind_gusts_10m: 30,
        wind_direction_10m: 250,
      },
      hourly: {
        time,
        temperature_2m: time.map((_, i) => i),
        precipitation_probability: time.map(() => 10),
        weather_code: time.map(() => 0),
      },
      daily: {
        time: ['2027-01-01'],
        weather_code: [61],
        temperature_2m_max: [7],
        temperature_2m_min: [1],
        precipitation_sum: [2],
        precipitation_probability_max: [70],
        wind_speed_10m_max: [25],
        uv_index_max: [1.2],
      },
    })!;
    expect(f.next24[0]!.time).toBe('2027-01-01T13:00');
    expect(f.next24).toHaveLength(24);
    expect(f.current.sky).toBe('overcast');
    expect(f.days[0]!.sky).toBe('rainLight');
  });
});

describe('nowcast', () => {
  const times = Array.from(
    { length: 12 },
    (_, i) => `2027-01-10T${String(13 + Math.floor(i / 4)).padStart(2, '0')}:${String((i % 4) * 15).padStart(2, '0')}`,
  );
  it('says dry when no step in the next two hours is wet', () => {
    expect(
      nowcast(
        times,
        times.map(() => 0),
        '2027-01-10T13:20',
      ),
    ).toEqual({ kind: 'dry' });
  });
  it('finds when rain starts', () => {
    const p = times.map((_, i) => (i >= 5 ? 0.4 : 0));
    expect(nowcast(times, p, '2027-01-10T13:20')).toEqual({ kind: 'starts', at: '2027-01-10T14:15' });
  });
  it('finds when rain stops, or says it lasts past the window', () => {
    const p = times.map((_, i) => (i < 3 ? 0.4 : 0));
    expect(nowcast(times, p, '2027-01-10T13:05')).toEqual({ kind: 'wet', until: '2027-01-10T13:45' });
    expect(
      nowcast(
        times,
        times.map(() => 1),
        '2027-01-10T13:05',
      ),
    ).toEqual({ kind: 'wet', until: null });
  });
  it('ignores drizzle under 0.1 mm per step', () => {
    expect(
      nowcast(
        times,
        times.map(() => 0.05),
        '2027-01-10T13:05',
      ),
    ).toEqual({ kind: 'dry' });
  });
});

describe('forecast days', () => {
  it('gives each day its own hours', () => {
    const time = ['2027-01-10T23:00', '2027-01-11T00:00', '2027-01-11T01:00'];
    const fc = parseForecast({
      current: { time: '2027-01-10T23:00' },
      hourly: { time, temperature_2m: [1, 2, 3], precipitation_probability: [0, 0, 0], weather_code: [0, 0, 0] },
      daily: {
        time: ['2027-01-10', '2027-01-11'],
        weather_code: [0, 0],
        temperature_2m_max: [5, 6],
        temperature_2m_min: [0, 1],
        precipitation_sum: [0, 0],
        precipitation_probability_max: [0, 0],
        wind_speed_10m_max: [5, 5],
        uv_index_max: [1, 1],
      },
    } as never)!;
    expect(fc.days.map((d) => d.hours.length)).toEqual([1, 2]);
    expect(fc.days[1]!.hours[0]!.feels).toBeNull();
    expect(fc.nowcast).toBeNull();
  });
});
