import type { WorldFacts } from './batch4';

export interface ExtraWorld extends WorldFacts {
  /** The planet a moon travels round the Sun with, so its year is that planet's. */
  parent?: string;
}

/**
 * The Sun, the biggest moons and the largest asteroid, for the "more worlds" view.
 * Surface gravity in m/s² from NASA's Sun Fact Sheet (274.0) and the JPL/NASA physical data for each moon and Ceres.
 * The Sun has no surface: its figure is at the visible surface (photosphere).
 */
export const EXTRA_WORLDS: ExtraWorld[] = [
  { id: 'sun', name: 'The Sun', gravity: 274.0, yearDays: null, dayHours: 609.1, color: '#f6c445' },
  { id: 'io', name: 'Io (moon of Jupiter)', gravity: 1.796, yearDays: null, dayHours: 42.5, color: '#e6d36a', parent: 'Jupiter' },
  { id: 'europa', name: 'Europa (moon of Jupiter)', gravity: 1.314, yearDays: null, dayHours: 85.2, color: '#d9c7a8', parent: 'Jupiter' },
  { id: 'ganymede', name: 'Ganymede (moon of Jupiter)', gravity: 1.428, yearDays: null, dayHours: 171.7, color: '#a99a88', parent: 'Jupiter' },
  { id: 'callisto', name: 'Callisto (moon of Jupiter)', gravity: 1.235, yearDays: null, dayHours: 400.5, color: '#7d6f62', parent: 'Jupiter' },
  { id: 'titan', name: 'Titan (moon of Saturn)', gravity: 1.352, yearDays: null, dayHours: 382.7, color: '#d9a650', parent: 'Saturn' },
  { id: 'triton', name: 'Triton (moon of Neptune)', gravity: 0.779, yearDays: null, dayHours: 141.0, color: '#c9cfd6', parent: 'Neptune' },
  { id: 'ceres', name: 'Ceres (dwarf planet)', gravity: 0.28, yearDays: 1680, dayHours: 9.07, color: '#9a948c' },
];

export const EARTH_G = 9.8;

/** Pull of gravity compared with Earth's: 0.38 for Mars. */
export const gravityVsEarth = (g: number) => g / EARTH_G;

/**
 * How high the same push off the ground would lift you there, for a jump of `earthJump` on Earth (same units).
 * Take-off speed is the same, so height scales with 1/g. Ignores air, and the weight of a spacesuit.
 */
export const jumpThere = (earthJump: number, g: number) => (earthJump * EARTH_G) / g;

/** A typical standing jump, used for the jump column: 50 cm, or 20 inches. */
export const TYPICAL_JUMP = { cm: 50, in: 20 } as const;

/** "1 ft 8 in", "10 ft", "3.1 m", "35 cm", "0.7 in". */
export function formatJump(value: number, unit: 'in' | 'cm'): string {
  if (unit === 'cm') {
    if (value < 1) return `${value.toFixed(1)} cm`;
    if (value < 100) return `${Math.round(value)} cm`;
    return `${(value / 100).toFixed(value < 1000 ? 1 : 0)} m`;
  }
  if (value < 1) return `${value.toFixed(1)} in`;
  if (value < 12) return `${Math.round(value)} in`;
  const ft = Math.floor(value / 12),
    inch = Math.round(value % 12);
  if (ft >= 10 || inch === 0) return `${Math.round(value / 12)} ft`;
  if (inch === 12) return `${ft + 1} ft`;
  return `${ft} ft ${inch} in`;
}
