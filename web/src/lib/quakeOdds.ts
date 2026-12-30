/**
 * Chance of at least one earthquake in a span of years, from how often they happened nearby before, treating
 * them as random in time (a Poisson process). A rough guide: aftershock sequences and short catalogs skew it.
 */
export function chanceInYears(count: number, catalogYears: number, years: number): number {
  if (catalogYears <= 0) return 0;
  const rate = count / catalogYears;
  return 1 - Math.exp(-rate * years);
}

/** "about 1 in 4", "less than 1 in 100", "very likely" for a probability. */
export function oddsWords(p: number): string {
  if (p >= 0.95) return 'very likely (more than 95%)';
  if (p < 0.01) return 'less than 1 in 100';
  if (p >= 0.5) return `about ${Math.round(p * 100)}%`;
  return `about 1 in ${Math.max(2, Math.round(1 / p))}`;
}

/** Average years between events, or null when none happened. */
export const yearsBetween = (count: number, catalogYears: number) => (count > 0 ? catalogYears / count : null);
