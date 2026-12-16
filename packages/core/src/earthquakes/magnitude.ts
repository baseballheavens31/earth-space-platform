/**
 * Earthquake magnitude helpers.
 *
 * Energy relation: log10(E) = 1.5 M + 4.8 with E in joules (Gutenberg-Richter
 * energy-magnitude relation, the form quoted by USGS). It is an approximation
 * of radiated seismic energy and is only a scale comparison, not a prediction
 * of damage. Shaking at a site depends on depth, distance, geology and
 * construction.
 */

export type MagnitudeClassId = 'micro' | 'minor' | 'light' | 'moderate' | 'strong' | 'major' | 'great';

export interface MagnitudeClass {
  id: MagnitudeClassId;
  label: string;
  /** Inclusive lower bound. */
  min: number;
  /** Exclusive upper bound, null for open-ended. */
  max: number | null;
  rangeLabel: string;
  /** Generalised description of typical effects. Depends heavily on depth and local conditions. */
  typicalEffects: string;
}

/** USGS magnitude classes. */
export const MAGNITUDE_CLASSES: MagnitudeClass[] = [
  {
    id: 'micro',
    label: 'Micro',
    min: -Infinity,
    max: 3,
    rangeLabel: 'below 3.0',
    typicalEffects: 'Usually not felt by people, but recorded by seismographs.',
  },
  {
    id: 'minor',
    label: 'Minor',
    min: 3,
    max: 4,
    rangeLabel: '3.0 to 3.9',
    typicalEffects: 'Often felt, but rarely causes damage.',
  },
  {
    id: 'light',
    label: 'Light',
    min: 4,
    max: 5,
    rangeLabel: '4.0 to 4.9',
    typicalEffects: 'Noticeable shaking of indoor items and rattling noises. Significant damage is unlikely.',
  },
  {
    id: 'moderate',
    label: 'Moderate',
    min: 5,
    max: 6,
    rangeLabel: '5.0 to 5.9',
    typicalEffects: 'Can cause major damage to poorly constructed buildings over small regions.',
  },
  {
    id: 'strong',
    label: 'Strong',
    min: 6,
    max: 7,
    rangeLabel: '6.0 to 6.9',
    typicalEffects: 'Can be destructive in areas up to about 160 km (100 miles) across in populated areas.',
  },
  {
    id: 'major',
    label: 'Major',
    min: 7,
    max: 8,
    rangeLabel: '7.0 to 7.9',
    typicalEffects: 'Can cause serious damage over larger areas.',
  },
  {
    id: 'great',
    label: 'Great',
    min: 8,
    max: null,
    rangeLabel: '8.0 or greater',
    typicalEffects: 'Can cause serious damage in areas several hundred kilometres across.',
  },
];

export function magnitudeClass(magnitude: number): MagnitudeClass {
  for (const c of MAGNITUDE_CLASSES) {
    if (magnitude >= c.min && (c.max === null || magnitude < c.max)) return c;
  }
  // Unreachable for finite numbers; keeps the return type total.
  return MAGNITUDE_CLASSES[0]!;
}

/** Radiated seismic energy in joules (approximation, see file header). */
export function energyJoules(magnitude: number): number {
  return Math.pow(10, 1.5 * magnitude + 4.8);
}

/** One metric ton of TNT, as defined by convention. */
export const JOULES_PER_TON_TNT = 4.184e9;

export function energyTonsTnt(magnitude: number): number {
  return energyJoules(magnitude) / JOULES_PER_TON_TNT;
}

export interface MagnitudeComparison {
  /** Ground-motion amplitude ratio of A relative to B. */
  amplitudeRatio: number;
  /** Radiated-energy ratio of A relative to B. */
  energyRatio: number;
  deltaMagnitude: number;
}

export function compareMagnitudes(a: number, b: number): MagnitudeComparison {
  const delta = a - b;
  return {
    deltaMagnitude: delta,
    amplitudeRatio: Math.pow(10, delta),
    energyRatio: Math.pow(10, 1.5 * delta),
  };
}

/** Shallow < 70 km, intermediate 70-300 km, deep > 300 km (standard seismological bins). */
export type DepthClassId = 'shallow' | 'intermediate' | 'deep';

export function depthClass(depthKm: number): { id: DepthClassId; label: string; rangeLabel: string } {
  if (depthKm < 70) return { id: 'shallow', label: 'Shallow', rangeLabel: '0 to 70 km' };
  if (depthKm < 300) return { id: 'intermediate', label: 'Intermediate', rangeLabel: '70 to 300 km' };
  return { id: 'deep', label: 'Deep', rangeLabel: 'over 300 km' };
}

/** Compact, human-friendly formatting for very large or small numbers. */
export function formatRatio(ratio: number): string {
  if (!Number.isFinite(ratio)) return 'not defined';
  if (ratio === 1) return '1';
  if (ratio >= 1e6 || ratio < 1e-3) {
    const exp = Math.floor(Math.log10(ratio));
    const mant = ratio / Math.pow(10, exp);
    return `${mant.toFixed(1)} × 10^${exp}`;
  }
  if (ratio >= 100) return Math.round(ratio).toLocaleString('en-US');
  if (ratio >= 10) return ratio.toFixed(1);
  return ratio.toFixed(2);
}

export function formatEnergyJoules(j: number): string {
  if (!Number.isFinite(j)) return 'not defined';
  const exp = Math.floor(Math.log10(j));
  const mant = j / Math.pow(10, exp);
  return `${mant.toFixed(1)} × 10^${exp} J`;
}

export function formatTntTons(t: number): string {
  if (!Number.isFinite(t)) return 'not defined';
  if (t < 1) return `${(t * 1000).toFixed(0)} kg of TNT`;
  if (t < 1000) return `${t.toFixed(t < 10 ? 1 : 0)} tons of TNT`;
  if (t < 1e6) return `${(t / 1000).toFixed(t < 1e4 ? 1 : 0)} thousand tons of TNT`;
  if (t < 1e9) return `${(t / 1e6).toFixed(t < 1e7 ? 1 : 0)} million tons of TNT`;
  return `${(t / 1e9).toFixed(1)} billion tons of TNT`;
}
