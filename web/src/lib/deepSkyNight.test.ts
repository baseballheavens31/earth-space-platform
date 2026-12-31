import { describe, expect, it } from 'vitest';
import * as A from 'astronomy-engine';
import { darkWindow } from './batch5';
import { moonFreeDark, nextNewMoon, parseNightDate, sizeText } from './deepSkyNight';

const NY = { lat: 40.7128, lon: -74.006 };

describe('moonFreeDark', () => {
  it('is the whole dark window on the night of a new Moon', () => {
    const w = darkWindow(NY.lat, NY.lon, new Date('2027-01-07T17:00:00Z'))!;
    const m = moonFreeDark(NY.lat, NY.lon, w);
    expect(m.minutes).toBe(Math.round((w.end.getTime() - w.start.getTime()) / 60_000));
    expect(m.spans).toHaveLength(1);
  });
  it('is nothing on the night of a full Moon', () => {
    const w = darkWindow(NY.lat, NY.lon, new Date('2027-01-22T17:00:00Z'))!;
    expect(moonFreeDark(NY.lat, NY.lon, w)).toEqual({ minutes: 0, spans: [] });
  });
  it('starts at moonset after the first quarter, matching astronomy-engine’s own moonset search', () => {
    const w = darkWindow(NY.lat, NY.lon, new Date('2027-01-14T17:00:00Z'))!;
    const m = moonFreeDark(NY.lat, NY.lon, w);
    const set = A.SearchRiseSet(A.Body.Moon, new A.Observer(NY.lat, NY.lon, 0), -1, w.start, 1)!.date;
    expect(m.spans).toHaveLength(1);
    expect(Math.abs(m.spans[0]!.from.getTime() - set.getTime())).toBeLessThan(5 * 60_000 + 1000);
    expect(m.spans[0]!.to.getTime()).toBe(w.end.getTime());
  });
});

describe('nextNewMoon', () => {
  it('finds the new Moon of 7 January 2027 (about 20:24 UTC)', () => {
    const d = nextNewMoon(new Date('2027-01-01T00:00:00Z'))!;
    expect(Math.abs(d.getTime() - Date.parse('2027-01-07T20:24:00Z'))).toBeLessThan(5 * 60_000);
  });
});

describe('sizeText', () => {
  it('uses arcseconds, arcminutes or degrees and compares big objects with the Moon', () => {
    expect(sizeText(0.5)).toBe('30″');
    expect(sizeText(8)).toBe('8′');
    expect(sizeText(30)).toBe('30′ (about the Moon’s width)');
    // The Andromeda Galaxy in our OpenNGC copy: 177.8′ along its long axis.
    expect(sizeText(177.8)).toBe('3.0° (5.7× the Moon)');
    expect(sizeText(null)).toBe('—');
  });
});

describe('parseNightDate', () => {
  it('accepts real dates only', () => {
    expect(parseNightDate('2027-02-28')).toBe('2027-02-28');
    expect(parseNightDate('2027-02-30')).toBeNull();
    expect(parseNightDate('tonight')).toBeNull();
    expect(parseNightDate(null)).toBeNull();
  });
});
