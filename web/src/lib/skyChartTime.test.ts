import { describe, expect, it } from 'vitest';
import * as A from 'astronomy-engine';
import { instantFromLocal, localInputs, nextRise } from './skyChartTime';

describe('instantFromLocal', () => {
  it('reads wall-clock time in the place’s zone, winter and summer', () => {
    // New York is UTC−5 in January and UTC−4 in July.
    expect(instantFromLocal('2027-01-15', '21:30', 'America/New_York')!.toISOString()).toBe('2027-01-16T02:30:00.000Z');
    expect(instantFromLocal('2027-07-04', '22:00', 'America/New_York')!.toISOString()).toBe('2027-07-05T02:00:00.000Z');
    // Tokyo is UTC+9 all year.
    expect(instantFromLocal('2027-01-01', '00:00', 'Asia/Tokyo')!.toISOString()).toBe('2026-12-31T15:00:00.000Z');
  });
  it('rejects malformed input', () => {
    expect(instantFromLocal('2027-13-01', '10:00', 'UTC')).toBeNull();
    expect(instantFromLocal('2027-01-01', '25:00', 'UTC')).toBeNull();
    expect(instantFromLocal('', '10:00', 'UTC')).toBeNull();
  });
});

describe('localInputs', () => {
  it('gives the date and 24-hour time in the zone', () => {
    expect(localInputs(new Date('2027-01-16T02:30:00Z'), 'America/New_York')).toEqual({ date: '2027-01-15', time: '21:30' });
    expect(localInputs(new Date('2026-12-31T15:00:00Z'), 'Asia/Tokyo')).toEqual({ date: '2027-01-01', time: '00:00' });
  });
  it('round-trips with instantFromLocal', () => {
    const t = new Date('2027-03-20T18:45:00Z');
    const { date, time } = localInputs(t, 'Europe/Paris');
    expect(instantFromLocal(date, time, 'Europe/Paris')!.getTime()).toBe(t.getTime());
  });
});

describe('nextRise', () => {
  it('finds New York’s sunrise on 1 January 2027 at about 7:20 am EST', () => {
    const r = nextRise(A.Body.Sun, 40.7128, -74.006, new Date('2027-01-01T05:00:00Z'))!;
    // Published tables give 7:20 am EST (12:20 UTC) for New York on 1 January.
    expect(Math.abs(r.getTime() - Date.parse('2027-01-01T12:20:00Z'))).toBeLessThan(3 * 60_000);
  });
  it('returns a time when a planet is at the horizon', () => {
    const lat = 40.7128, lon = -74.006;
    const r = nextRise(A.Body.Jupiter, lat, lon, new Date('2027-01-01T12:00:00Z'))!;
    const obs = new A.Observer(lat, lon, 0);
    const eq = A.Equator(A.Body.Jupiter, r, obs, true, true);
    const alt = A.Horizon(r, obs, eq.ra, eq.dec, 'normal').altitude;
    expect(Math.abs(alt)).toBeLessThan(0.2);
    expect(r.getTime()).toBeGreaterThan(Date.parse('2027-01-01T12:00:00Z'));
  });
});
