import { sunPosition } from '@esi/core/light';
import type { Launch } from '@esi/core';

/** Great-circle distance (km) and initial compass bearing (degrees) from a viewer to a launch pad. */
export function distanceBearing(lat1: number, lon1: number, lat2: number, lon2: number) {
  const r = (d: number) => (d * Math.PI) / 180;
  const a = Math.sin(r(lat2 - lat1) / 2) ** 2 + Math.cos(r(lat1)) * Math.cos(r(lat2)) * Math.sin(r(lon2 - lon1) / 2) ** 2;
  const km = 6371 * 2 * Math.asin(Math.sqrt(a));
  const y = Math.sin(r(lon2 - lon1)) * Math.cos(r(lat2));
  const x = Math.cos(r(lat1)) * Math.sin(r(lat2)) - Math.sin(r(lat1)) * Math.cos(r(lat2)) * Math.cos(r(lon2 - lon1));
  return { km, bearing: ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360 };
}

const POINTS = ['north', 'northeast', 'east', 'southeast', 'south', 'southwest', 'west', 'northwest'];
export const compass = (deg: number) => POINTS[Math.round(deg / 45) % 8]!;

/**
 * Light at the pad at launch time. "twilight": the Sun is 4° to 15° below the horizon, so the ground is dark
 * while the rocket's exhaust high up is still sunlit (the "jellyfish" plume). Null without a pad position.
 */
export function launchLight(l: Pick<Launch, 'lat' | 'lon' | 'net'>): 'day' | 'twilight' | 'night' | null {
  if (l.lat === null || l.lon === null) return null;
  const alt = sunPosition(l.lat, l.lon, new Date(l.net)).altitude;
  if (alt > -4) return 'day';
  return alt >= -15 ? 'twilight' : 'night';
}

/** A short region name for filtering: US launch areas by state, other launches by country. */
export function launchRegion(l: Pick<Launch, 'location' | 'country'>): string {
  const loc = l.location ?? '';
  if (/, FL,|Florida|Cape Canaveral|Kennedy/i.test(loc)) return 'Florida';
  if (/, CA,|Vandenberg|California/i.test(loc)) return 'California';
  if (/, TX,|Texas|Starbase|Boca Chica/i.test(loc)) return 'Texas';
  if (/, VA,|Wallops/i.test(loc)) return 'Virginia';
  if (/New Zealand|Mahia/i.test(loc) || l.country === 'NZ') return 'New Zealand';
  const names: Record<string, string> = {
    CN: 'China',
    RU: 'Russia',
    KZ: 'Kazakhstan',
    IN: 'India',
    JP: 'Japan',
    GF: 'French Guiana',
    FR: 'French Guiana',
    KR: 'South Korea',
    IR: 'Iran',
    KP: 'North Korea',
    AU: 'Australia',
    GB: 'United Kingdom',
    NO: 'Norway',
    SE: 'Sweden',
    US: 'United States, other',
  };
  return (l.country && names[l.country]) ?? (l.country ? l.country : 'Other');
}

/** Launch window length in minutes; 0 for an instantaneous window; null when unknown. */
export function windowMinutes(l: Pick<Launch, 'windowStart' | 'windowEnd'>): number | null {
  if (!l.windowStart || !l.windowEnd) return null;
  return Math.max(0, Math.round((Date.parse(l.windowEnd) - Date.parse(l.windowStart)) / 60_000));
}
