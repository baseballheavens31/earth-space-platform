/**
 * Escape velocity calculator (/escape-velocity-calculator): v = √(2GM/r) for the Sun, the planets,
 * big moons and dwarf planets, or any mass and radius, with the circular-orbit speed and period at
 * the same distance, surface gravity and the size the body would need to be a black hole.
 */

/** Newton's constant G in km³/(kg·s²) (CODATA 2018: 6.67430e-11 m³/(kg·s²)). */
export const G_KM = 6.6743e-20;
export const C_KMS = 299_792.458;
export const EARTH_MASS_KG = 5.9722e24;

export interface Body {
  id: string;
  name: string;
  /** GM, km³/s² (JPL/NASA fact sheets). */
  gm: number;
  /** Radius, km: equatorial for the Sun and planets (at the 1-bar level for the giants), mean for moons and small worlds. */
  radiusKm: number;
  group: 'sun' | 'planet' | 'moon' | 'dwarf';
}

/** GM values from the JPL Solar System Dynamics physical data and NASA's fact sheets. */
export const BODIES: Body[] = [
  { id: 'sun', name: 'Sun', gm: 132_712_440_018, radiusKm: 695_700, group: 'sun' },
  { id: 'mercury', name: 'Mercury', gm: 22_031.9, radiusKm: 2440.5, group: 'planet' },
  { id: 'venus', name: 'Venus', gm: 324_858.6, radiusKm: 6051.8, group: 'planet' },
  { id: 'earth', name: 'Earth', gm: 398_600.4, radiusKm: 6378.1, group: 'planet' },
  { id: 'mars', name: 'Mars', gm: 42_828.4, radiusKm: 3396.2, group: 'planet' },
  { id: 'jupiter', name: 'Jupiter', gm: 126_686_534, radiusKm: 71_492, group: 'planet' },
  { id: 'saturn', name: 'Saturn', gm: 37_931_187, radiusKm: 60_268, group: 'planet' },
  { id: 'uranus', name: 'Uranus', gm: 5_793_939, radiusKm: 25_559, group: 'planet' },
  { id: 'neptune', name: 'Neptune', gm: 6_836_529, radiusKm: 24_764, group: 'planet' },
  { id: 'moon', name: 'The Moon', gm: 4902.8, radiusKm: 1737.4, group: 'moon' },
  { id: 'io', name: 'Io (Jupiter)', gm: 5959.9, radiusKm: 1821.6, group: 'moon' },
  { id: 'europa', name: 'Europa (Jupiter)', gm: 3202.7, radiusKm: 1560.8, group: 'moon' },
  { id: 'ganymede', name: 'Ganymede (Jupiter)', gm: 9887.8, radiusKm: 2631.2, group: 'moon' },
  { id: 'callisto', name: 'Callisto (Jupiter)', gm: 7179.3, radiusKm: 2410.3, group: 'moon' },
  { id: 'titan', name: 'Titan (Saturn)', gm: 8978.1, radiusKm: 2574.7, group: 'moon' },
  { id: 'triton', name: 'Triton (Neptune)', gm: 1427.6, radiusKm: 1353.4, group: 'moon' },
  { id: 'phobos', name: 'Phobos (Mars)', gm: 0.000711, radiusKm: 11.08, group: 'moon' },
  { id: 'pluto', name: 'Pluto', gm: 869.6, radiusKm: 1188.3, group: 'dwarf' },
  { id: 'ceres', name: 'Ceres', gm: 62.63, radiusKm: 469.7, group: 'dwarf' },
];

export const bodyById = (id: string) => BODIES.find((b) => b.id === id);

/** Escape velocity, km/s, at `rKm` from the centre. */
export const escapeKms = (gm: number, rKm: number) => Math.sqrt((2 * gm) / rKm);
/** Speed of a circular orbit, km/s, at `rKm` from the centre (escape velocity ÷ √2). */
export const orbitKms = (gm: number, rKm: number) => Math.sqrt(gm / rKm);
/** Time for one circular orbit, minutes. */
export const orbitMinutes = (gm: number, rKm: number) => (2 * Math.PI * Math.sqrt(rKm ** 3 / gm)) / 60;
/** Pull of gravity, m/s², at `rKm` from the centre. */
export const gravityMs2 = (gm: number, rKm: number) => (gm / (rKm * rKm)) * 1000;
/** Radius, km, the whole mass would have to be squeezed into for light not to escape: 2GM/c². */
export const blackHoleRadiusKm = (gm: number) => (2 * gm) / (C_KMS * C_KMS);
/** GM from a mass in kilograms. */
export const gmFromKg = (kg: number) => G_KM * kg;

/** Escape velocity, orbit speed and period, gravity and black-hole size for a body and a height above its surface. */
export function escapeAt(gm: number, radiusKm: number, altitudeKm = 0) {
  const r = radiusKm + Math.max(0, altitudeKm);
  return {
    r,
    escape: escapeKms(gm, r),
    orbit: orbitKms(gm, r),
    periodMin: orbitMinutes(gm, r),
    gravity: gravityMs2(gm, r),
    blackHoleKm: blackHoleRadiusKm(gm),
  };
}

/** Altitude above the surface, km, where escape velocity falls to `v` km/s (null if it is already lower at the surface). */
export function altitudeForEscape(gm: number, radiusKm: number, v: number): number | null {
  const r = (2 * gm) / (v * v);
  return r >= radiusKm ? r - radiusKm : null;
}

export const kmsToMph = (v: number) => (v * 3600) / 1.609344;
export const kmsToKmh = (v: number) => v * 3600;

/** "1 h 32 min", "27 min", "2.3 days". */
export function formatPeriod(min: number): string {
  if (min < 60) return `${Math.round(min)} min`;
  if (min < 48 * 60) return `${Math.floor(min / 60)} h ${Math.round(min % 60)} min`;
  return `${(min / 1440).toFixed(1)} days`;
}

/** "8.9 mm", "2.95 km", "40 cm". */
export function formatSmallKm(km: number): string {
  const m = km * 1000;
  if (m >= 1000) return `${km.toFixed(km < 10 ? 2 : 1)} km`;
  if (m >= 1) return `${m.toFixed(m < 10 ? 2 : 1)} m`;
  if (m >= 0.01) return `${(m * 100).toFixed(1)} cm`;
  return `${(m * 1000).toFixed(m * 1000 < 1 ? 3 : 1)} mm`;
}
