/**
 * The planets right now and their next best-viewing dates, computed with astronomy-engine:
 * oppositions for the planets beyond Earth, greatest elongations for Mercury and Venus.
 */
import * as A from 'astronomy-engine';

export type PlanetName = 'Mercury' | 'Venus' | 'Mars' | 'Jupiter' | 'Saturn' | 'Uranus' | 'Neptune';
export const PLANETS: PlanetName[] = ['Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune'];
const AU_KM = 149_597_870.7;
const LIGHT_KM_S = 299_792.458;

export interface PlanetNow {
  name: PlanetName;
  distanceAu: number;
  distanceKm: number;
  lightMinutes: number;
  magnitude: number;
  constellation: string;
  /** Angle from the Sun as seen from Earth, degrees. Small values mean lost in the Sun's glare. */
  elongation: number;
}

export interface BestViewing {
  kind: 'opposition' | 'evening elongation' | 'morning elongation';
  time: Date;
  /** For elongations, the angle from the Sun in degrees. */
  elongation?: number;
}

export function planetNow(name: PlanetName, t: Date): PlanetNow {
  const body = A.Body[name];
  const distanceAu = A.GeoVector(body, t, true).Length();
  const eq = A.Equator(body, t, new A.Observer(0, 0, 0), true, true);
  return {
    name,
    distanceAu,
    distanceKm: distanceAu * AU_KM,
    lightMinutes: (distanceAu * AU_KM) / LIGHT_KM_S / 60,
    magnitude: A.Illumination(body, t).mag,
    constellation: A.Constellation(eq.ra, eq.dec).name,
    elongation: A.Elongation(body, t).elongation,
  };
}

export function nextBestViewing(name: PlanetName, from: Date): BestViewing {
  const body = A.Body[name];
  if (name === 'Mercury' || name === 'Venus') {
    const e = A.SearchMaxElongation(body, from);
    return { kind: e.visibility === 'evening' ? 'evening elongation' : 'morning elongation', time: e.time.date, elongation: e.elongation };
  }
  // Opposition is defined (as by the almanacs) by geocentric ecliptic longitude: planet and Sun 180°
  // apart as seen from Earth. astronomy-engine's relative-longitude search is heliocentric (0° there
  // is close to opposition but can be hours off), so it gives the starting point and the geocentric
  // difference is then solved for nearby.
  const approx = A.SearchRelativeLongitude(body, 0, from);
  const f = (t: A.AstroTime) => {
    const d = A.PairLongitude(body, A.Body.Sun, t) - 180;
    return ((d + 540) % 360) - 180;
  };
  const exact = A.Search(f, approx.AddDays(-5), approx.AddDays(5), { dt_tolerance_seconds: 1 });
  return { kind: 'opposition', time: (exact ?? approx).date };
}
