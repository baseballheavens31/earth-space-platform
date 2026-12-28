import { describe, expect, it } from 'vitest';
import { parseForecast, skyFor } from './worldWeather';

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
