/**
 * The weather radar colour key (/radar): the standard NWS base reflectivity colours in 5 dBZ steps, grouped into
 * the bands people read, with what each band usually means and the rain rate it stands for.
 *
 * Rain rates use the Marshall–Palmer relation Z = 200 R^1.6 (Z in mm⁶/m³, R in mm/h), the same relation behind
 * NOAA JetStream's reflectivity table (e.g. 40 dBZ ≈ 12 mm/h, 50 dBZ ≈ 47 mm/h, 65 dBZ ≈ 420 mm/h). Drop sizes
 * vary, so the rates are rough, and snow reflects far less than rain of the same water content.
 */

/** Rain rate in mm per hour for a reflectivity in dBZ (Marshall–Palmer). */
export const rainRateMmH = (dbz: number): number => (10 ** (dbz / 10) / 200) ** (1 / 1.6);

export interface RadarBand {
  /** Colour name in words, so the key never relies on colour alone. */
  colour: string;
  /** The NWS colours for each 5 dBZ step in the band, lightest first. */
  swatches: string[];
  /** Lowest and highest dBZ step in the band (null: open-ended). */
  from: number;
  to: number | null;
  /** What this band usually is. */
  meaning: string;
}

export const RADAR_BANDS: RadarBand[] = [
  { colour: 'Light blue to blue', swatches: ['#04e9e7', '#019ff4', '#0300f4'], from: 5, to: 15, meaning: 'Drizzle, flurries or light snow, or clutter (birds, insects, dust) on dry days; often nothing reaches the ground' },
  { colour: 'Green', swatches: ['#02fd02', '#01c501', '#008e00'], from: 20, to: 30, meaning: 'Light rain, or snow (snow looks lighter on radar than it is: moderate snow is often only green)' },
  { colour: 'Yellow', swatches: ['#fdf802', '#e5bc00'], from: 35, to: 40, meaning: 'Moderate rain; in winter, heavy wet snow or sleet' },
  { colour: 'Orange', swatches: ['#fd9500'], from: 45, to: 45, meaning: 'Heavy rain, often a shower or thunderstorm' },
  { colour: 'Red', swatches: ['#fd0000', '#d40000', '#bc0000'], from: 50, to: 60, meaning: 'Very heavy rain in thunderstorms; small hail possible; flash flooding where it lasts' },
  { colour: 'Pink to purple', swatches: ['#f800fd', '#9854c6'], from: 65, to: null, meaning: 'Hail likely, in a strong or severe thunderstorm' },
];

/** The rain-rate text for a band: rates at its lowest and highest step, in inches and millimetres per hour. */
export function bandRate(b: RadarBand): string {
  const inch = (mm: number) => (mm < 0.25 ? 'under 0.01' : (mm / 25.4).toFixed(mm / 25.4 < 0.1 ? 2 : 1));
  const mm = (v: number) => (v < 0.25 ? 'a trace' : v < 10 ? v.toFixed(1) : String(Math.round(v)));
  const lo = rainRateMmH(b.from);
  if (b.from <= 15) return 'a trace at most';
  if (b.to === null) return `over ${inch(lo)} in (${mm(lo)} mm) an hour, mostly hail and water`;
  const hi = rainRateMmH(b.to);
  return b.to === b.from ? `about ${inch(lo)} in (${mm(lo)} mm) an hour` : `about ${inch(lo)} to ${inch(hi)} in (${mm(lo)} to ${mm(hi)} mm) an hour`;
}
