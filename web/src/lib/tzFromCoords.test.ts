import { describe, expect, it } from 'vitest';
import cityData from '../data/cities.json';
import land from '../data/land-path.json';
import { CITY_KM, cachedZone, guessZone, longitudeZone, offsetName, pointInPath, tzFromCoords, type CityTz } from './tzFromCoords';

const cities = cityData as unknown as CityTz[];
const isLand = (lat: number, lon: number) => pointInPath((land as { d: string }).d, lat, lon);
const at = new Date('2027-07-01T12:00:00Z');
const guess = (lat: number, lon: number) => guessZone(lat, lon, cities, isLand, at);
const hourIn = (tz: string, iso: string) =>
  new Intl.DateTimeFormat('en-US', { timeZone: tz, hour: 'numeric', hourCycle: 'h23' }).format(new Date(iso));

describe('guessZone', () => {
  it('Abuja (the wildfire page example) is in Africa/Lagos, from the nearest city', () => {
    const g = guess(9.1, 7.45);
    expect(g).toMatchObject({ tz: 'Africa/Lagos', how: 'city', city: 'Abuja' });
    // 12:06 UTC is 1:06 PM in Abuja (WAT, UTC+1), not the visitor's zone.
    expect(hourIn(g.tz, '2027-01-01T12:06:00Z')).toBe('13');
  });

  it('Phoenix keeps MST all year while Denver moves to MDT in summer', () => {
    const phx = guess(33.45, -112.07);
    const den = guess(39.74, -104.99);
    expect(phx).toMatchObject({ tz: 'America/Phoenix', how: 'city' });
    expect(den).toMatchObject({ tz: 'America/Denver', how: 'city' });
    expect(hourIn(phx.tz, '2027-07-01T18:00:00Z')).toBe('11'); // UTC−7
    expect(hourIn(den.tz, '2027-07-01T18:00:00Z')).toBe('12'); // UTC−6
    expect(hourIn(phx.tz, '2027-01-15T18:00:00Z')).toBe(hourIn(den.tz, '2027-01-15T18:00:00Z')); // both UTC−7 in winter
  });

  it('a mid-ocean point gets nautical time from longitude, shown as approximate', () => {
    const g = guess(0, -30); // mid-Atlantic
    expect(g).toEqual({ tz: 'Etc/GMT+2', how: 'longitude' });
    expect(offsetName(g.tz)).toBe('UTC−2');
    expect(hourIn(g.tz, '2027-01-01T12:00:00Z')).toBe('10');
    expect(guess(-40, 100)).toMatchObject({ tz: 'Etc/GMT-7', how: 'longitude' }); // Indian Ocean
  });

  it('far inland it uses the nearest city, marked as a guess, rather than longitude', () => {
    // Taklamakan desert, western China: longitude says UTC+5, the nearest listed city keeps another zone.
    const g = guess(39, 83);
    expect(isLand(39, 83)).toBe(true);
    expect(g.how).toBe('far');
    expect(g.tz.startsWith('Etc/')).toBe(false);
  });

  it('near a border with another clock it is marked as a guess (northeast Arizona: Phoenix or Denver time)', () => {
    // Between Phoenix (no DST) and Albuquerque (DST): the nearest city is used, but flagged.
    const g = guess(35.1, -109.2);
    expect(g.how).toBe('border');
    expect(['America/Phoenix', 'America/Denver']).toContain(g.tz);
  });

  it('a border where both sides keep the same clock is not flagged (Detroit / Windsor)', () => {
    const g = guess(42.3, -83.03); // Windsor, Ontario: the nearest listed city is Detroit
    expect(g.how).toBe('city');
    expect(hourIn(g.tz, '2027-01-01T12:00:00Z')).toBe(hourIn('America/Toronto', '2027-01-01T12:00:00Z'));
  });

  it('leave-one-out on the city list: at least 95% of confident guesses keep the right clock', () => {
    let sure = 0;
    let right = 0;
    const sample = cities.filter((_, i) => i % 3 === 0);
    for (const c of sample) {
      const g = guessZone(c.lat, c.lon, cities.filter((o) => o !== c), isLand, at);
      if (g.how !== 'city') continue;
      sure++;
      const ok = [0, 3, 6, 9].every((m) => {
        const iso = new Date(Date.UTC(2027, m, 15, 12)).toISOString();
        return hourIn(g.tz, iso) === hourIn(c.tz, iso);
      });
      if (ok) right++;
    }
    expect(sure).toBeGreaterThan(200);
    expect(right / sure).toBeGreaterThan(0.95);
  });
});

describe('helpers', () => {
  it('longitudeZone rounds to whole hours and clamps at the date line', () => {
    expect(longitudeZone(0)).toBe('Etc/GMT');
    expect(longitudeZone(7.4)).toBe('Etc/GMT');
    expect(longitudeZone(7.6)).toBe('Etc/GMT-1');
    expect(longitudeZone(-74)).toBe('Etc/GMT+5');
    expect(longitudeZone(180)).toBe('Etc/GMT-12');
    expect(longitudeZone(-180)).toBe('Etc/GMT+12');
    expect(offsetName('Etc/GMT')).toBe('UTC');
    expect(offsetName('Etc/GMT-1')).toBe('UTC+1');
    expect(offsetName('Africa/Lagos')).toBe('Africa/Lagos');
  });

  it('pointInPath tells land from sea on the outline', () => {
    expect(isLand(9.1, 7.45)).toBe(true); // Nigeria
    expect(isLand(0, -30)).toBe(false); // Atlantic
    expect(isLand(-25, 134)).toBe(true); // central Australia
  });

  it('CITY_KM is the documented 300 km', () => expect(CITY_KM).toBe(300));
});

describe('tzFromCoords', () => {
  it('loads the data lazily, answers, and caches the answer for later renders', async () => {
    expect(cachedZone(9.1, 7.45)).toBeUndefined();
    const g = await tzFromCoords(9.1, 7.45);
    expect(g.tz).toBe('Africa/Lagos');
    expect(cachedZone(9.1, 7.45)).toEqual(g);
    expect((await tzFromCoords(0, -30)).tz).toBe('Etc/GMT+2');
  });
});
