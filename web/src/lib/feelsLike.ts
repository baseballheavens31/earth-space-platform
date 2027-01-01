/** Wind chill and heat index, the formulas the US National Weather Service and Environment Canada use. */
import { frostbiteBand, windChillC } from './windChill';
export const cToF = (c: number) => (c * 9) / 5 + 32;
export const fToC = (f: number) => ((f - 32) * 5) / 9;

/** Wind chill (°C) from air temperature (°C) and wind at 10 m (km/h). Defined at 10 °C or colder, wind above 4.8 km/h. */
export const windChill = windChillC;

/** Heat index (°F) from temperature (°F) and relative humidity (%), NWS Rothfusz regression with its adjustments. */
export function heatIndexF(t: number, rh: number): number | null {
  if (t < 80) return null;
  const simple = 0.5 * (t + 61 + (t - 68) * 1.2 + rh * 0.094);
  if ((simple + t) / 2 < 80) return simple;
  let hi =
    -42.379 +
    2.04901523 * t +
    10.14333127 * rh -
    0.22475541 * t * rh -
    0.00683783 * t * t -
    0.05481717 * rh * rh +
    0.00122874 * t * t * rh +
    0.00085282 * t * rh * rh -
    0.00000199 * t * t * rh * rh;
  if (rh < 13 && t >= 80 && t <= 112) hi -= ((13 - rh) / 4) * Math.sqrt((17 - Math.abs(t - 95)) / 17);
  else if (rh > 85 && t >= 80 && t <= 87) hi += ((rh - 85) / 10) * ((87 - t) / 5);
  return hi;
}
export const heatIndexC = (tC: number, rh: number) => {
  const f = heatIndexF(cToF(tC), rh);
  return f == null ? null : fToC(f);
};

export type HeatLevel = 'caution' | 'extremeCaution' | 'danger' | 'extremeDanger';
/** NWS heat index categories, °F. */
export const heatLevel = (hiF: number): HeatLevel | null =>
  hiF >= 125 ? 'extremeDanger' : hiF >= 103 ? 'danger' : hiF >= 90 ? 'extremeCaution' : hiF >= 80 ? 'caution' : null;

export type ColdLevel = 'cold' | 'frost30' | 'frost10' | 'frost5';
/**
 * Frostbite on exposed skin: the NWS chart's 30, 10 and 5 minute bands, from the frostbite time at this temperature and
 * wind (see windChill.ts); without a band, a wind chill of -10 °C or colder is "uncomfortably cold".
 */
export function coldLevel(tC: number, kmh: number): ColdLevel | null {
  const wc = windChillC(tC, kmh);
  if (wc == null) return null;
  const b = frostbiteBand(tC, kmh);
  return b === 5 ? 'frost5' : b === 10 ? 'frost10' : b === 30 ? 'frost30' : wc <= -10 ? 'cold' : null;
}
