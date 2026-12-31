import * as A from 'astronomy-engine';

/**
 * The constellation the Sun stood in front of at `at` (by the official IAU boundaries). This is the astronomical
 * answer, not the astrology sign: the signs keep dates fixed about 2,000 years ago, and Earth's slow wobble has
 * since shifted the Sun's real background by about a month, adding Ophiuchus on the way.
 */
export function sunConstellation(at: Date): { abbr: string; name: string } {
  const eq = A.Equator(A.Body.Sun, at, new A.Observer(0, 0, 0), false, true);
  const c = A.Constellation(eq.ra, eq.dec);
  return { abbr: c.symbol, name: c.name };
}

/** The Moon's constellation at `at`, seen from the given place. */
export function moonConstellation(at: Date, lat: number, lon: number): { abbr: string; name: string } {
  const eq = A.Equator(A.Body.Moon, at, new A.Observer(lat, lon, 0), false, true);
  const c = A.Constellation(eq.ra, eq.dec);
  return { abbr: c.symbol, name: c.name };
}

const PLANETS: [string, A.Body][] = [['Mercury', A.Body.Mercury], ['Venus', A.Body.Venus], ['Mars', A.Body.Mars], ['Jupiter', A.Body.Jupiter], ['Saturn', A.Body.Saturn]];

/**
 * Bright planets below the horizon at `at` that rose later the same night, before the Sun did, with their rise
 * times. Mercury and Venus rising just before the Sun count; a planet still in twilight glare is not checked.
 */
export function planetsLaterThatNight(at: Date, lat: number, lon: number): { name: string; rises: Date }[] {
  const obs = new A.Observer(lat, lon, 0);
  const sunrise = A.SearchRiseSet(A.Body.Sun, obs, +1, at, 1);
  const out: { name: string; rises: Date }[] = [];
  for (const [name, body] of PLANETS) {
    const eq = A.Equator(body, at, obs, true, true);
    if (A.Horizon(at, obs, eq.ra, eq.dec, 'normal').altitude > 0) continue;
    const r = A.SearchRiseSet(body, obs, +1, at, 1);
    if (r && sunrise && r.date < sunrise.date) out.push({ name, rises: r.date });
  }
  return out.sort((a, b) => a.rises.getTime() - b.rises.getTime());
}

/** Sunset before and sunrise after `at` (the evening and morning around a night-time moment). */
export function nightAround(at: Date, lat: number, lon: number): { sunset: Date | null; sunrise: Date | null } {
  const obs = new A.Observer(lat, lon, 0);
  return { sunset: A.SearchRiseSet(A.Body.Sun, obs, -1, at, -1)?.date ?? null, sunrise: A.SearchRiseSet(A.Body.Sun, obs, +1, at, 1)?.date ?? null };
}
