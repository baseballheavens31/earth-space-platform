/**
 * When each naked-eye planet can be seen during one night: from dusk (Sun 6° below the horizon) to dawn,
 * the stretch when it is at least 5° up, and when it stands highest. Sampled every 5 minutes.
 */
import * as A from 'astronomy-engine';

export interface PlanetNight {
  name: 'Mercury' | 'Venus' | 'Mars' | 'Jupiter' | 'Saturn';
  /** First and last moments it is visible tonight; null when it is not up in the dark at all. */
  from: Date | null;
  until: Date | null;
  best: { time: Date; altitudeDeg: number; azimuthDeg: number } | null;
  magnitude: number;
  /** IAU abbreviation of the constellation it is in, e.g. "Gem". */
  constellation: string;
}

const PLANETS = ['Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn'] as const;
const STEP = 5 * 60_000;

const horiz = (body: A.Body, obs: A.Observer, t: Date) => {
  const eq = A.Equator(body, t, obs, true, true);
  return A.Horizon(t, obs, eq.ra, eq.dec, 'normal');
};

/** The dark hours (Sun at or below −6°) between `noon` and the next noon, or null when the sky never gets that dark. */
export function darkHours(lat: number, lon: number, noon: Date): { dusk: Date; dawn: Date } | null {
  const obs = new A.Observer(lat, lon, 0);
  const dusk = A.SearchAltitude(A.Body.Sun, obs, -1, noon, 1, -6)?.date ?? null;
  if (!dusk) {
    // No dusk: either it is dark all the time (polar night) or never dark enough (summer near the poles).
    return horiz(A.Body.Sun, obs, noon).altitude <= -6 ? { dusk: noon, dawn: new Date(noon.getTime() + 86_400_000) } : null;
  }
  const dawn = A.SearchAltitude(A.Body.Sun, obs, +1, dusk, 1, -6)?.date ?? new Date(noon.getTime() + 86_400_000);
  return { dusk, dawn };
}

export function planetsTonight(lat: number, lon: number, noon: Date): { dark: { dusk: Date; dawn: Date } | null; planets: PlanetNight[] } {
  const obs = new A.Observer(lat, lon, 0);
  const dark = darkHours(lat, lon, noon);
  const planets = PLANETS.map((name): PlanetNight => {
    const body = A.Body[name];
    let from: Date | null = null,
      until: Date | null = null,
      best: PlanetNight['best'] = null;
    if (dark) {
      for (let t = dark.dusk.getTime(); t <= dark.dawn.getTime(); t += STEP) {
        const at = new Date(t);
        const h = horiz(body, obs, at);
        if (h.altitude >= 5) {
          from ??= at;
          until = at;
          if (!best || h.altitude > best.altitudeDeg) best = { time: at, altitudeDeg: h.altitude, azimuthDeg: h.azimuth };
        }
      }
    }
    const when = best?.time ?? dark?.dusk ?? noon;
    const eq = A.Equator(body, when, obs, true, true);
    return { name, from, until, best, magnitude: A.Illumination(body, when).mag, constellation: A.Constellation(eq.ra, eq.dec).symbol };
  });
  return { dark, planets };
}
