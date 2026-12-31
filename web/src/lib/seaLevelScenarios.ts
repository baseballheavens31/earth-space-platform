/**
 * NOAA's 2022 sea level rise scenarios for the average of the contiguous US coast (Sweet et al., 2022,
 * "Global and Regional Sea Level Rise Scenarios for the United States", Tables 2.1 and 2.3): median rise in
 * metres above the year-2000 level. Local rise differs, mostly with land sinking or rising.
 */
export const SCENARIOS = ['Low', 'Intermediate-Low', 'Intermediate', 'Intermediate-High', 'High'] as const;
export type Scenario = (typeof SCENARIOS)[number];
export const SCENARIO_YEARS = [2030, 2040, 2050, 2100, 2150] as const;
export type ScenarioYear = (typeof SCENARIO_YEARS)[number];

export const US_RISE_M: Record<Scenario, Record<ScenarioYear, number>> = {
  Low: { 2030: 0.18, 2040: 0.25, 2050: 0.31, 2100: 0.6, 2150: 0.8 },
  'Intermediate-Low': { 2030: 0.2, 2040: 0.28, 2050: 0.36, 2100: 0.7, 2150: 1.2 },
  Intermediate: { 2030: 0.21, 2040: 0.3, 2050: 0.4, 2100: 1.2, 2150: 2.2 },
  'Intermediate-High': { 2030: 0.22, 2040: 0.33, 2050: 0.46, 2100: 1.7, 2150: 2.8 },
  High: { 2030: 0.22, 2040: 0.35, 2050: 0.52, 2100: 2.2, 2150: 3.9 },
};

export const M_PER_FT = 0.3048;
export const mToFeet = (m: number) => m / M_PER_FT;

/** The first of NOAA's listed years by which a scenario reaches this many feet, or null if not by 2150. */
export function firstListedYear(scenario: Scenario, feet: number): ScenarioYear | null {
  const target = feet * M_PER_FT;
  // A tiny allowance so 0.6 m counts as reaching 0.6 m after the feet round trip.
  return SCENARIO_YEARS.find((y) => US_RISE_M[scenario][y] >= target - 1e-9) ?? null;
}

/** Plain-language summary of when the US-average sea reaches this height, using only NOAA's listed years. */
export function whenSummary(feet: number): string {
  const groups: string[] = [];
  for (const y of SCENARIO_YEARS) {
    const now = SCENARIOS.filter((s) => firstListedYear(s, feet) === y);
    if (now.length === 0) continue;
    const names = `${listNames(now)}${groups.length === 0 ? ` scenario${now.length > 1 ? 's' : ''}` : ' too'}`;
    groups.push(`by ${y} under the ${names}`);
  }
  const never = SCENARIOS.filter((s) => firstListedYear(s, feet) === null);
  if (groups.length === 0) return `None of NOAA's scenarios bring the US-average sea ${feet} feet higher by 2150.`;
  if (never.length > 0) groups.push(`not by 2150 under ${listNames(never)}`);
  const text = groups.join('; ');
  return `${text[0]!.toUpperCase()}${text.slice(1)}.`;
}

function listNames(xs: readonly string[]): string {
  if (xs.length <= 1) return xs.join('');
  return `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`;
}

/** Years for the sea to rise this many feet if a tide gauge's past straight-line trend simply carried on; null if it is not rising. */
export function yearsAtPace(feet: number, inchesPerDecade: number): number | null {
  if (!(inchesPerDecade > 0)) return null;
  return ((feet * 12) / inchesPerDecade) * 10;
}

/** Share (0 to 1) of the other gauges whose trend is lower than this one's. */
export function shareSlower(trend: number, all: number[]): number {
  if (all.length <= 1) return 0;
  return all.filter((t) => t < trend).length / (all.length - 1);
}

/** Global average rise from climate.gov (NOAA): most of the 20th century and 2006 to 2015, inches per decade. */
export const GLOBAL_20TH_C_IN_PER_DECADE = 0.6;
export const GLOBAL_2006_2015_IN_PER_DECADE = 1.4;
