import { scope } from './batch8';

/** Eyepiece focal lengths most sets and starter kits include, mm. */
export const EYEPIECE_SET = [40, 32, 25, 20, 15, 12, 9, 6, 4];

export const BARLOWS = [1, 2, 2.5, 3, 5];

export type Use = 'Too little power' | 'Finding, large clusters' | 'Galaxies, nebulae' | 'All-round, Moon' | 'Planets, double stars' | 'Steady nights only' | 'Too much power';

/** What an eyepiece is good for, from its exit pupil (mm) and power against the telescope's useful maximum. */
export function useFor(exitPupilMm: number, magnification: number, maxUseful: number): Use {
  if (magnification > maxUseful) return 'Too much power';
  if (exitPupilMm > 7) return 'Too little power';
  if (exitPupilMm >= 4) return 'Finding, large clusters';
  if (exitPupilMm >= 2) return 'Galaxies, nebulae';
  if (exitPupilMm >= 1) return 'All-round, Moon';
  if (magnification <= 250) return 'Planets, double stars';
  return 'Steady nights only';
}

export interface EyepieceRow {
  eyepieceMm: number;
  magnification: number;
  trueFovDeg: number;
  exitPupilMm: number;
  use: Use;
}

export function eyepieceTable(apertureMm: number, focalMm: number, afovDeg: number, barlow = 1, set = EYEPIECE_SET): EyepieceRow[] {
  return set.map((e) => {
    const s = scope(apertureMm, focalMm * barlow, e, afovDeg);
    return { eyepieceMm: e, magnification: s.magnification, trueFovDeg: s.trueFovDeg, exitPupilMm: s.exitPupilMm, use: useFor(s.exitPupilMm, s.magnification, s.maxUseful) };
  });
}

/** Light collected compared with a dark-adapted 7 mm eye pupil. */
export const lightGrasp = (apertureMm: number) => (apertureMm / 7) ** 2;

/** Lowest useful power: below it the exit pupil is wider than a 7 mm eye pupil. */
export const minUsefulPower = (apertureMm: number) => apertureMm / 7;

/** Sizes of familiar targets, degrees across (long side), rounded from published values. */
export const FIELD_TARGETS = [
  { name: 'Andromeda Galaxy', deg: 3.2 },
  { name: 'Pleiades', deg: 1.8 },
  { name: 'Orion Nebula', deg: 1.1 },
  { name: 'Full Moon', deg: 0.52 },
  { name: 'Ring Nebula', deg: 0.024 },
] as const;

/** Which targets fit whole in a true field of view. */
export const fitsInView = (fovDeg: number) => FIELD_TARGETS.map((t) => ({ ...t, fits: t.deg <= fovDeg }));

/** Jupiter is about 45″ across near opposition; the full Moon to the eye is about 1,865″. */
export const JUPITER_ARCSEC = 45;
export const MOON_ARCSEC = 1865;
/** How big Jupiter looks at a power, as a share of the naked-eye full Moon's width. */
export const jupiterVsMoon = (magnification: number) => (JUPITER_ARCSEC * magnification) / MOON_ARCSEC;
