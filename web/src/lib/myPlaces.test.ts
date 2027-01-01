import { describe, expect, it } from 'vitest';
import type { EarthquakeEvent } from '@esi/core';
import { alertsCovered, cardLinks, moveItem, placeLinkQuery, quakesNear, savedAsPlace, tempCF, todayHighLow, zoneFrom } from './myPlaces';
import { tonightWindow } from './darkSky';
import { parseForecast } from './worldWeather';

const NOW = Date.parse('2027-01-10T12:00:00Z');
const quake = (id: string, lat: number, lon: number, hoursAgo: number, magnitude: number) =>
  ({
    id,
    providerEventId: id,
    occurredAt: new Date(NOW - hoursAgo * 3_600_000).toISOString(),
    location: { lat, lon, depthKm: 10 },
    ext: { magnitude },
  }) as unknown as EarthquakeEvent;

describe('my places', () => {
  it('moves a saved place up, down and to the ends, without changing the original list', () => {
    const list = ['a', 'b', 'c', 'd'];
    expect(moveItem(list, 2, 1)).toEqual(['a', 'c', 'b', 'd']);
    expect(moveItem(list, 0, 1)).toEqual(['b', 'a', 'c', 'd']);
    expect(moveItem(list, 3, 0)).toEqual(['d', 'a', 'b', 'c']);
    expect(moveItem(list, 0, -1)).toEqual(list);
    expect(moveItem(list, 3, 9)).toEqual(list);
    expect(list).toEqual(['a', 'b', 'c', 'd']);
  });

  it('a saved built-in city keeps its time zone; a custom place has none', () => {
    expect(savedAsPlace({ id: 'london', name: 'London', lat: 51.5, lon: -0.13 }).tz).toBe('Europe/London');
    expect(savedAsPlace({ name: 'Cabin', lat: 61.2, lon: 10.4 })).toEqual({ id: 'custom', name: 'Cabin', lat: 61.2, lon: 10.4, tz: null });
  });

  it('counts earthquakes within 500 km in the past day and week, and finds the largest', () => {
    // Tokyo (35.68, 139.69). Sendai is about 300 km away, Osaka about 400 km, Sapporo about 830 km.
    const events = [
      quake('sendai', 38.27, 140.87, 3, 4.1),
      quake('osaka', 34.69, 135.5, 60, 5.2),
      quake('sapporo', 43.06, 141.35, 2, 6.0),
      quake('old', 35.7, 139.7, 24 * 8, 7.0),
    ];
    const r = quakesNear(events, 35.68, 139.69, NOW);
    expect(r.day).toBe(1);
    expect(r.week).toBe(2);
    expect(r.largest?.event.id).toBe('osaka');
    expect(Math.round(r.largest!.km / 10) * 10).toBe(400);
    expect(quakesNear([], 0, 0, NOW)).toEqual({ day: 0, week: 0, largest: null });
  });

  it('takes the time zone from the forecast only when the browser knows it', () => {
    expect(zoneFrom({ timezone: 'Europe/Oslo' })).toBe('Europe/Oslo');
    expect(zoneFrom({ timezone: 'GMT' })).toBeNull();
    expect(zoneFrom({ timezone: 'Not/AZone' })).toBeNull();
    expect(zoneFrom(null)).toBeNull();
  });

  it('today is the forecast day that holds the current local time', () => {
    const fc = parseForecast({
      current: { time: '2027-01-10T13:15', temperature_2m: 6.4 },
      hourly: { time: ['2027-01-10T13:00'], temperature_2m: [6], precipitation_probability: [0], weather_code: [0] },
      daily: {
        time: ['2027-01-09', '2027-01-10', '2027-01-11'],
        weather_code: [0, 0, 0],
        temperature_2m_max: [5, 8, 9],
        temperature_2m_min: [-1, 2, 3],
        precipitation_sum: [0, 0, 0],
        precipitation_probability_max: [0, 0, 0],
        wind_speed_10m_max: [0, 0, 0],
        uv_index_max: [1, 1, 1],
      },
    })!;
    expect(todayHighLow(fc)).toEqual({ high: 8, low: 2 });
    expect(tempCF(6.4)).toBe('6 °C (44 °F)');
    expect(tempCF(-40)).toBe('-40 °C (-40 °F)');
  });

  it('links carry the place, and a custom place its forecast time zone; alerts only inside NWS coverage', () => {
    const ny = savedAsPlace({ id: 'new-york', name: 'New York', lat: 40.7128, lon: -74.006 });
    const cabin = savedAsPlace({ name: 'Cabin', lat: 61.2, lon: 10.4 });
    expect(alertsCovered(ny)).toBe(true);
    expect(alertsCovered(cabin)).toBe(false);
    expect(placeLinkQuery(ny, 'America/New_York')).toBe('place=new-york');
    expect(placeLinkQuery(cabin, 'Europe/Oslo')).toBe('lat=61.2&lon=10.4&name=Cabin&tz=Europe%2FOslo');
    expect(cardLinks(ny, null).map((l) => l.to)).toContain('/weather?place=new-york');
    expect(cardLinks(cabin, null).map((l) => l.to)).toContain('/world-weather?lat=61.2&lon=10.4&name=Cabin');
  });

  it('tonight before dawn is the night under way; in the evening it is the coming night', () => {
    // London, 10 January 2027: full darkness from about 17:50 to about 06:20 UTC.
    const early = tonightWindow(51.507, -0.128, 'Europe/London', new Date('2027-01-10T03:00:00Z'));
    expect(early.kind).toBe('astro');
    expect(early.from!.toISOString().slice(0, 10)).toBe('2027-01-09');
    const evening = tonightWindow(51.507, -0.128, 'Europe/London', new Date('2027-01-10T20:00:00Z'));
    expect(evening.from!.toISOString().slice(0, 10)).toBe('2027-01-10');
    expect([17, 18]).toContain(evening.from!.getUTCHours());
    expect([5, 6]).toContain(evening.to!.getUTCHours());
  });
});
