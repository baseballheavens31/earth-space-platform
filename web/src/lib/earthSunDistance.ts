import * as A from 'astronomy-engine';

/**
 * Earth's distance from the Sun (centre to centre), computed with astronomy-engine (VSOP87). Used by
 * /earth-sun-distance: the distance now or on any date, perihelion and aphelion, the year's curve, and what the
 * change does to the Sun's size, sunlight and Earth's speed.
 */

export const KM_PER_AU = A.KM_PER_AU;
export const KM_PER_MILE = 1.609344;
/** The Sun's radius in km (IAU 2015 nominal). */
export const SUN_RADIUS_KM = 695_700;
const C_KM_S = 299_792.458;
const DAY = 86_400_000;

/** Earth-centre to Sun-centre distance in km. */
export function sunDistanceKm(at: Date): number {
  return A.HelioDistance(A.Body.Earth, at) * KM_PER_AU;
}

/** km per hour the distance is changing: positive means moving away from the Sun. */
export function rangeRateKmh(at: Date): number {
  const h = 30 * 60_000;
  return (sunDistanceKm(new Date(at.getTime() + h)) - sunDistanceKm(new Date(at.getTime() - h)));
}

/** Earth's speed along its orbit around the Sun, km/s. */
export function orbitalSpeedKms(at: Date): number {
  const dt = 60_000;
  const a = A.HelioVector(A.Body.Earth, new Date(at.getTime() - dt));
  const b = A.HelioVector(A.Body.Earth, new Date(at.getTime() + dt));
  const d = Math.hypot(b.x - a.x, b.y - a.y, b.z - a.z) * KM_PER_AU;
  return d / ((2 * dt) / 1000);
}

/** The Sun's apparent width in arcminutes at this distance. */
export const sunDiameterArcmin = (km: number) => ((2 * Math.atan(SUN_RADIUS_KM / km) * 180) / Math.PI) * 60;

/** Sunlight reaching Earth compared with the amount at 1 au, in percent (inverse square). */
export const sunlightVsAveragePct = (km: number) => ((KM_PER_AU / km) ** 2 - 1) * 100;

/** Seconds light takes from the Sun at this distance. */
export const lightSeconds = (km: number) => km / C_KM_S;

export interface Apsis {
  kind: 'perihelion' | 'aphelion';
  date: Date;
  km: number;
}

const toApsis = (ap: A.Apsis): Apsis => ({
  kind: ap.kind === A.ApsisKind.Pericenter ? 'perihelion' : 'aphelion',
  date: ap.time.date,
  km: ap.dist_au * KM_PER_AU,
});

/** Perihelia and aphelia from `from` on, `n` of them in time order. */
export function apsidesFrom(from: Date, n: number): Apsis[] {
  const out: Apsis[] = [];
  let ap = A.SearchPlanetApsis(A.Body.Earth, from);
  while (out.length < n) {
    out.push(toApsis(ap));
    ap = A.NextPlanetApsis(A.Body.Earth, ap);
  }
  return out;
}

/** Every perihelion and aphelion that falls in the calendar years `y0` to `y1` (UTC). */
export function apsidesForYears(y0: number, y1: number): Apsis[] {
  const end = Date.UTC(y1 + 1, 0, 1);
  return apsidesFrom(new Date(Date.UTC(y0, 0, 1)), (y1 - y0 + 2) * 2).filter((a) => a.date.getTime() < end);
}

/** The perihelion or aphelion just before `at` and the next one after it. */
export function apsidesAround(at: Date): { before: Apsis; after: Apsis } {
  const [a, b, c] = apsidesFrom(new Date(at.getTime() - 190 * DAY), 3) as [Apsis, Apsis, Apsis];
  return b.date.getTime() > at.getTime() ? { before: a, after: b } : { before: b, after: c };
}

/** Where a distance sits between a typical perihelion (0) and aphelion (100). */
export const rangePct = (km: number) => Math.max(0, Math.min(100, ((km - 147_095_000) / (152_105_000 - 147_095_000)) * 100));

/** One distance per day of a UTC year, at 00:00 UTC, for the chart. */
export function yearCurve(year: number): { t: number; km: number }[] {
  const out: { t: number; km: number }[] = [];
  for (let t = Date.UTC(year, 0, 1); t < Date.UTC(year + 1, 0, 1); t += DAY) out.push({ t, km: sunDistanceKm(new Date(t)) });
  return out;
}

/**
 * The length of each astronomical season, in days, starting with the March equinox of `year`: Earth moves
 * slower when farther from the Sun, so the seasons around aphelion last longer.
 */
export function seasonLengths(year: number): { mar: number; jun: number; sep: number; dec: number } {
  const s = A.Seasons(year);
  const next = A.Seasons(year + 1);
  const d = (a: A.AstroTime, b: A.AstroTime) => (b.date.getTime() - a.date.getTime()) / DAY;
  return { mar: d(s.mar_equinox, s.jun_solstice), jun: d(s.jun_solstice, s.sep_equinox), sep: d(s.sep_equinox, s.dec_solstice), dec: d(s.dec_solstice, next.mar_equinox) };
}
