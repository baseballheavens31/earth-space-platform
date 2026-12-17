/**
 * NASA GIBS (Global Imagery Browse Services) daily true-colour imagery, as web map tiles. Keyless,
 * CORS *. NASA imagery is free to use with credit. Checked 17 Dec 2026: VIIRS on NOAA-20 and NOAA-21
 * answer for the previous day; MODIS on Terra no longer does.
 */
import { GIBS_DEFAULT_BASE_URL as GIBS_DEFAULT_BASE } from '../endpoints';
export { GIBS_DEFAULT_BASE };

export const GIBS_SATELLITES = {
  'noaa-20': { layer: 'VIIRS_NOAA20_CorrectedReflectance_TrueColor', label: 'NOAA-20', passLocal: 'about 1:30 p.m.' },
  'noaa-21': {
    layer: 'VIIRS_NOAA21_CorrectedReflectance_TrueColor',
    label: 'NOAA-21',
    passLocal: 'about 1:30 p.m., 50 minutes apart from NOAA-20',
  },
} as const;
export type GibsSatellite = keyof typeof GIBS_SATELLITES;

/** Tile template (MapLibre {z}/{x}/{y}) for one day of true-colour imagery. Level 9 is the finest these layers offer. */
export function gibsTileTemplate(sat: GibsSatellite, dateUtc: string, base = GIBS_DEFAULT_BASE): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateUtc)) throw new Error(`Bad date ${dateUtc}`);
  return `${base}/${GIBS_SATELLITES[sat].layer}/default/${dateUtc}/GoogleMapsCompatible_Level9/{z}/{y}/{x}.jpg`;
}

/** The last `n` complete UTC days, newest first. Today is left out: its imagery is still arriving. */
export function recentImageryDays(now: Date, n = 7): string[] {
  const out: string[] = [];
  for (let i = 1; i <= n; i += 1) out.push(new Date(now.getTime() - i * 86_400_000).toISOString().slice(0, 10));
  return out;
}

export const GIBS_MAX_ZOOM = 9;

/**
 * Daily sea surface temperature (GHRSST Level 4 MUR, 1 km, gap-filled from several satellites and buoys).
 * Served as PNG up to level 7. The analysis for a day appears about a day later.
 */
export const SST_LAYER = 'GHRSST_L4_MUR_Sea_Surface_Temperature';
export const SST_MAX_ZOOM = 7;
export function sstTileTemplate(dateUtc: string, base = GIBS_DEFAULT_BASE): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateUtc)) throw new Error(`Bad date ${dateUtc}`);
  return `${base}/${SST_LAYER}/default/${dateUtc}/GoogleMapsCompatible_Level7/{z}/{y}/{x}.png`;
}

/**
 * Legend stops for the SST layer, in °C, sampled from NASA's colormap
 * (gibs.earthdata.nasa.gov/colormaps/v1.3/GHRSST_Sea_Surface_Temperature.xml, 17 Dec 2026). Colours are
 * the bins starting at each value; below 0 °C is shown as the 0 °C colour, 32 °C and above as the last.
 */
export const SST_LEGEND: [number, string][] = [
  [0, 'rgb(45,0,28)'],
  [3, 'rgb(108,4,102)'],
  [6, 'rgb(73,10,94)'],
  [9, 'rgb(30,33,99)'],
  [12, 'rgb(33,78,161)'],
  [15, 'rgb(43,142,221)'],
  [18, 'rgb(27,165,72)'],
  [21, 'rgb(197,236,0)'],
  [24, 'rgb(255,175,0)'],
  [27, 'rgb(236,83,0)'],
  [30, 'rgb(171,25,0)'],
  [32, 'rgb(107,2,0)'],
];
