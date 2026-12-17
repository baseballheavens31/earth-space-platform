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
