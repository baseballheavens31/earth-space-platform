import * as A from 'astronomy-engine';

export const PLANET_BODIES = ['Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune'] as const;
export type PlanetName = (typeof PLANET_BODIES)[number];

export interface PlanetPosition {
  name: PlanetName;
  /** Right ascension in hours and declination in degrees (of date, as seen from Earth's centre). */
  raHours: number;
  decDeg: number;
  constellation: string;
  /** Angle from the Sun in the sky, and whether the planet is east (evening sky) or west (morning sky) of it. */
  elongationDeg: number;
  side: 'evening' | 'morning';
  magnitude: number;
  distanceAu: number;
  rise: Date | null;
  set: Date | null;
}

/** Geocentric positions of the planets on a date, with rise and set times after `dayStart` for an observer. */
export function planetPositions(date: Date, lat: number, lon: number, dayStart: Date): PlanetPosition[] {
  const obs = new A.Observer(lat, lon, 0);
  return PLANET_BODIES.map((name) => {
    const body = A.Body[name];
    const eq = A.Equator(body, date, obs, true, true);
    const geo = A.Equator(body, date, obs, true, false);
    const el = A.Elongation(body, date);
    return {
      name,
      raHours: geo.ra,
      decDeg: geo.dec,
      constellation: A.Constellation(geo.ra, geo.dec).name,
      elongationDeg: el.elongation,
      side: el.visibility === 'evening' ? 'evening' : 'morning',
      magnitude: A.Illumination(body, date).mag,
      distanceAu: eq.dist,
      rise: A.SearchRiseSet(body, obs, +1, dayStart, 1)?.date ?? null,
      set: A.SearchRiseSet(body, obs, -1, dayStart, 1)?.date ?? null,
    };
  });
}

/** "5h 34m" for right ascension, "+22° 01′" for declination. */
export const fmtRa = (h: number) => {
  const m = Math.round(h * 60) % (24 * 60);
  return `${Math.floor(m / 60)}h ${String(m % 60).padStart(2, '0')}m`;
};
export const fmtDec = (d: number) => {
  const a = Math.round(Math.abs(d) * 60);
  return `${d < 0 ? '−' : '+'}${Math.floor(a / 60)}° ${String(a % 60).padStart(2, '0')}′`;
};
