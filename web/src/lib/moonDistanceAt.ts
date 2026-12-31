import { moonDistanceKm, nextApsides, type Apsis } from './batch8';

const HOUR = 3_600_000;
const DAY = 86_400_000;
/** Mean radius of the Moon, km (IAU). */
export const MOON_RADIUS_KM = 1737.4;

/** How wide the Moon looks from Earth's centre at a distance, in arc-minutes. */
export function angularDiameterArcmin(km: number): number {
  return (2 * Math.atan(MOON_RADIUS_KM / km) * 180 * 60) / Math.PI;
}

/** How fast the distance is changing, km per hour: positive when the Moon is moving away. */
export function rangeRateKmh(t: Date): number {
  return (moonDistanceKm(new Date(t.getTime() + HOUR)) - moonDistanceKm(new Date(t.getTime() - HOUR))) / 2;
}

/** The perigee and apogee either side of a moment. */
export function apsidesAround(t: Date): { before: Apsis; after: Apsis } {
  // Apsides come about every 14 days; start the search 16 days earlier so the one before is caught.
  const list = nextApsides(new Date(t.getTime() - 16 * DAY), 4);
  const i = list.findIndex((a) => a.date.getTime() > t.getTime());
  return { before: list[i - 1]!, after: list[i]! };
}

/** The closest perigee and the farthest apogee in the `days` after a moment. */
export function extremes(from: Date, days = 365): { closest: Apsis; farthest: Apsis } {
  const end = from.getTime() + days * DAY;
  const list = nextApsides(from, Math.ceil(days / 13.5) + 2).filter((a) => a.date.getTime() <= end);
  const per = list.filter((a) => a.kind === 'perigee');
  const apo = list.filter((a) => a.kind === 'apogee');
  return {
    closest: per.reduce((x, y) => (y.km < x.km ? y : x)),
    farthest: apo.reduce((x, y) => (y.km > x.km ? y : x)),
  };
}
