/** Helpers for /did-you-feel-it: what was recorded nearby, felt reports or not. */

/**
 * Plain words for how likely a quake of this magnitude is to be felt near its centre, following the USGS
 * guide to magnitude effects (2.5 or less: usually not felt; 2.5 to 5.4: often felt, little damage;
 * 5.5 and up: felt widely, damage possible).
 */
export function feltWords(mag: number | null): string {
  if (mag === null) return 'Its size is not known yet.';
  if (mag < 2.5) return 'Quakes this small are usually not felt, except right above them by people sitting still.';
  if (mag < 4) return 'Quakes this size are often felt close to the centre, as a jolt or rattle, usually within a few dozen miles.';
  if (mag < 5.5) return 'Quakes this size are felt over tens of miles, the larger ones a hundred miles or more away, and rarely cause more than minor damage.';
  return 'Quakes this size are felt over hundreds of miles and can cause damage near the centre.';
}

export interface Recorded {
  id: string;
  occurredAt: string;
  feltReports: number | null;
}

/**
 * The newest quake recorded nearby that is more recent than the newest felt one, if any: the one people
 * who "just felt something" most likely mean, before felt reports come in.
 */
export function newerThanFelt<T extends Recorded>(recorded: T[], latestFelt: Recorded | undefined): T | null {
  const newest = [...recorded].sort((a, b) => Date.parse(b.occurredAt) - Date.parse(a.occurredAt))[0];
  if (!newest) return null;
  if (latestFelt && (newest.id === latestFelt.id || Date.parse(newest.occurredAt) <= Date.parse(latestFelt.occurredAt))) return null;
  return newest;
}
