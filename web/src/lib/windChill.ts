/**
 * Wind chill and time to frostbite, as on the US National Weather Service wind chill chart (in use since 1 November 2001,
 * shared with Environment Canada).
 *
 * Wind chill (NWS chart footer): WC(°F) = 35.74 + 0.6215 T − 35.75 V^0.16 + 0.4275 T V^0.16, T in °F, V in mph at 10 m.
 * Metric (Environment Canada, the same formula rewritten): WC(°C) = 13.12 + 0.6215 T − 11.37 V^0.16 + 0.3965 T V^0.16,
 * T in °C, V in km/h. Defined only at or below 50 °F (10 °C) with wind above 3 mph (4.8 km/h).
 *
 * Frostbite time (how we compute the chart's 30, 10 and 5 minute bands): the NWS chart shades the cells where exposed skin
 * of the most susceptible people can freeze within 30, 10 or 5 minutes. Those curves come from the facial frostbite model
 * developed for the 2001 index by the US and Canadian weather services (Tikuisis and Osczevski; OFCM 2003 report), whose
 * published fit is
 *   FFT(min) = (−24.5 × (0.667 × V + 4.8) + 2111) × (−4.8 − T)^−1.668,   T in °C, V in km/h at 10 m
 * (as given in Shitzer and Tikuisis 2012, Extreme Physiology & Medicine 1:2, table 2). −4.8 °C is the skin temperature at
 * which freezing starts, so the time is only finite below it. The first factor turns negative above about 122 km/h, so V is
 * capped at the chart's top wind, 60 mph (96.6 km/h). We evaluate FFT at the exact temperature and wind and put it in the
 * NWS band: ≤ 5 min → 5, ≤ 10 min → 10, ≤ 30 min → 30, longer → no band. Check: 0 °F with 15 mph gives about 22 minutes,
 * inside the 30 minute band, as the NWS chart says ("exposed skin can freeze in 30 minutes").
 */
export const MPH_TO_KMH = 1.609344;
const cToF = (c: number) => (c * 9) / 5 + 32;
const fToC = (f: number) => ((f - 32) * 5) / 9;

/** Top of the wind chill chart: 50 °F / 10 °C. */
export const WIND_CHILL_MAX_F = 50;
/** Wind chill needs wind above 3 mph (4.8 km/h). */
export const WIND_CHILL_MIN_MPH = 3;
/** Fastest wind on the NWS chart, used as the cap for the frostbite fit. */
export const FROSTBITE_MAX_KMH = 60 * MPH_TO_KMH;

/** NWS wind chill (°F) from air temperature (°F) and wind (mph); null outside its limits. */
export function windChillF(tF: number, mph: number): number | null {
  if (!Number.isFinite(tF) || !Number.isFinite(mph) || tF > WIND_CHILL_MAX_F || mph <= WIND_CHILL_MIN_MPH) return null;
  const v = mph ** 0.16;
  return 35.74 + 0.6215 * tF - 35.75 * v + 0.4275 * tF * v;
}

/** Wind chill (°C) from air temperature (°C) and wind at 10 m (km/h); null outside its limits. */
export function windChillC(tC: number, kmh: number): number | null {
  if (!Number.isFinite(tC) || !Number.isFinite(kmh) || tC > 10 || kmh <= WIND_CHILL_MIN_MPH * MPH_TO_KMH) return null;
  const v = kmh ** 0.16;
  return 13.12 + 0.6215 * tC - 11.37 * v + 0.3965 * tC * v;
}

/** Minutes until exposed facial skin can freeze (most susceptible people); null when frostbite is not expected. */
export function frostbiteMinutes(tC: number, kmh: number): number | null {
  if (windChillC(tC, kmh) == null || tC >= -4.8) return null;
  const v = Math.min(kmh, FROSTBITE_MAX_KMH);
  return (-24.5 * (0.667 * v + 4.8) + 2111) * (-4.8 - tC) ** -1.668;
}

export type FrostbiteBand = 30 | 10 | 5;
/** The NWS chart band: skin can freeze within 30, 10 or 5 minutes; null if longer or no wind chill. */
export function frostbiteBand(tC: number, kmh: number): FrostbiteBand | null {
  const t = frostbiteMinutes(tC, kmh);
  if (t == null) return null;
  return t <= 5 ? 5 : t <= 10 ? 10 : t <= 30 ? 30 : null;
}

/** The NWS chart's axes: 40 °F to −45 °F in 5° steps, 5 to 60 mph in 5 mph steps. */
export const CHART_F = Array.from({ length: 18 }, (_, i) => 40 - 5 * i);
export const CHART_MPH = Array.from({ length: 12 }, (_, i) => 5 + 5 * i);
/** A metric version: 5 °C to −45 °C, 10 to 100 km/h. */
export const CHART_C = Array.from({ length: 11 }, (_, i) => 5 - 5 * i);
export const CHART_KMH = Array.from({ length: 10 }, (_, i) => 10 + 10 * i);

export const windChillFromF = (tF: number, mph: number) => windChillC(fToC(tF), mph * MPH_TO_KMH);
export { cToF, fToC };
