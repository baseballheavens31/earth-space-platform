/** Facts for the space junk page that the daily SATCAT count cannot give: models of untracked debris, how long debris stays up, big break-ups. */

/** ESA Space Debris Office, "Space environment statistics" (DISCOSweb), figures as updated on this date. */
export const ESA_UPDATED = '2026-11-17';
export const ESA_SIZES: { size: string; count: number; note: string }[] = [
  { size: 'Larger than 10 cm', count: 68_450, note: 'about the size of a grapefruit and up; most of these are tracked' },
  { size: '1 cm to 10 cm', count: 1_500_000, note: 'too small to track, big enough to destroy a satellite' },
  { size: '1 mm to 1 cm', count: 230_000_000, note: 'can pit windows and damage sensors' },
];
export const ESA_TOTALS = { massTonnes: 17_600, fragmentations: 660 };

/** NASA Orbital Debris Program Office: how long debris lasts at a given height. */
export const LIFETIMES: { height: string; stays: string }[] = [
  { height: 'Below 600 km', stays: 'usually falls back within several years' },
  { height: 'Around 800 km', stays: 'often centuries' },
  { height: 'Above 1,000 km', stays: 'usually 1,000 years or more' },
];

/** The events that made the most tracked fragments (rounded, as widely reported). */
export const BREAKUPS: { year: number; what: string; pieces: string }[] = [
  { year: 2007, what: 'China destroyed its old Fengyun-1C weather satellite with a missile', pieces: 'more than 3,000' },
  { year: 2009, what: 'The working Iridium 33 and the dead Kosmos 2251 collided by accident', pieces: 'more than 2,000' },
  { year: 2021, what: 'Russia destroyed its dead Kosmos 1408 satellite with a missile', pieces: 'more than 1,500' },
];

/** Whole-number percentages of a total, for each value. */
export function shares(values: number[], total: number): number[] {
  if (!(total > 0)) return values.map(() => 0);
  return values.map((v) => Math.round((v / total) * 100));
}

/** Modelled objects of 1 cm and up (ESA) for each tracked object, rounded. */
export function modelledPerTracked(tracked: number): number | null {
  if (!(tracked > 0)) return null;
  return Math.round((ESA_SIZES[1]!.count + ESA_SIZES[0]!.count) / tracked);
}
