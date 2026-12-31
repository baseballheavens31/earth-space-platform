import { sunFrom } from './batch8';

/**
 * The Sun is about 14 magnitudes (−26.7 against −12.7) brighter than the full Moon from Earth: 10^(14/2.5) ≈ 398,000 times.
 */
export const SUN_VS_FULL_MOON = 10 ** (14 / 2.5);

/**
 * How long the whole disc of the Sun takes to clear the horizon, in seconds, seen from the equator with the Sun rising
 * straight up: the Sun's width as a share of a full turn, times one solar day. Ignores air bending the light, and
 * Mercury's uneven sunrises near perihelion. Away from the equator the Sun rises at a slant and takes longer.
 */
export function sunriseSeconds(au: number, solarDayHours: number): number {
  return (sunFrom(au).deg / 360) * solarDayHours * 3600;
}

/** How many times brighter than Earth's full Moon the Sun looks from this distance. */
export const sunVsFullMoon = (au: number) => sunFrom(au).brightness * SUN_VS_FULL_MOON;

/** Width of the Sun in arcminutes (about 32 from Earth). */
export const sunArcmin = (au: number) => sunFrom(au).deg * 60;

/** "6 seconds", "2.1 minutes", "63 minutes", "5.7 hours", "16 hours". */
export function formatSpan(sec: number): string {
  if (sec < 60) return `${Math.round(sec)} second${Math.round(sec) === 1 ? '' : 's'}`;
  if (sec < 7200) return `${sec < 600 ? (sec / 60).toFixed(1) : Math.round(sec / 60)} minutes`;
  const h = sec / 3600;
  return `${h < 10 ? h.toFixed(1) : Math.round(h)} hours`;
}
