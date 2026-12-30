import * as A from 'astronomy-engine';

export const PARADE_PLANETS = ['Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune'] as const;
export type ParadePlanet = (typeof PARADE_PLANETS)[number];
/** Planets that need binoculars or a telescope. */
export const FAINT = new Set<ParadePlanet>(['Uranus', 'Neptune']);

export interface PlanetInSky {
  name: ParadePlanet;
  alt: number;
  az: number;
  mag: number;
}

export interface ParadeNight {
  session: 'evening' | 'morning';
  /** The moment checked: 45 minutes after sunset, or 45 minutes before sunrise. */
  time: Date;
  planets: PlanetInSky[];
}

export interface Parade {
  session: 'evening' | 'morning';
  from: Date;
  to: Date;
  /** The best night: most planets up, then most bright ones, then the lowest bright planet highest. */
  peak: ParadeNight;
  /** Largest number of planets up on any night, and of naked-eye planets. */
  most: number;
  bright: number;
}

const MIN_ALT = 3;

/** Planets above the horizon (3° or more) at a moment, brightest first. */
export function planetsUp(obs: A.Observer, t: Date): PlanetInSky[] {
  return PARADE_PLANETS.flatMap((name) => {
    const eq = A.Equator(A.Body[name], t, obs, true, true);
    const h = A.Horizon(t, obs, eq.ra, eq.dec, 'normal');
    return h.altitude >= MIN_ALT ? [{ name, alt: h.altitude, az: h.azimuth, mag: A.Illumination(A.Body[name], t).mag }] : [];
  }).sort((a, b) => a.mag - b.mag);
}

/**
 * Evenings and mornings over `days` from `start` when four or more planets are up together, at least three of
 * them bright enough to see without binoculars, grouped into runs of consecutive nights.
 */
export function findParades(lat: number, lon: number, start: Date, days: number): Parade[] {
  const obs = new A.Observer(lat, lon, 0);
  const out: Parade[] = [];
  for (const session of ['evening', 'morning'] as const) {
    let run: ParadeNight[] = [];
    const close = () => {
      if (run.length >= 2) {
        const most = Math.max(...run.map((n) => n.planets.length));
        // Best night: the most planets, then the most bright ones, then the lowest bright planet highest up.
        const score = (n: ParadeNight) => {
          const b = n.planets.filter((p) => !FAINT.has(p.name));
          return n.planets.length * 1000 + b.length * 100 + Math.min(...b.map((p) => p.alt));
        };
        const peak = run.reduce((a, n) => (score(n) > score(a) ? n : a));
        out.push({
          session,
          from: run[0]!.time,
          to: run[run.length - 1]!.time,
          peak,
          most,
          bright: Math.max(...run.map((n) => n.planets.filter((p) => !FAINT.has(p.name)).length)),
        });
      }
      run = [];
    };
    for (let d = 0; d < days; d++) {
      const day = new Date(start.getTime() + d * 86_400_000);
      const ev = A.SearchRiseSet(A.Body.Sun, obs, session === 'evening' ? -1 : +1, day, 1);
      if (!ev) {
        close();
        continue;
      }
      const t = new Date(ev.date.getTime() + (session === 'evening' ? 45 : -45) * 60_000);
      const planets = planetsUp(obs, t);
      const bright = planets.filter((p) => !FAINT.has(p.name)).length;
      if (planets.length >= 4 && bright >= 3) run.push({ session, time: t, planets });
      else close();
    }
    close();
  }
  return out.sort((a, b) => a.from.getTime() - b.from.getTime());
}

/** Compass word for an azimuth. */
export const compassWord = (az: number) =>
  ['north', 'northeast', 'east', 'southeast', 'south', 'southwest', 'west', 'northwest'][Math.round(az / 45) % 8]!;
