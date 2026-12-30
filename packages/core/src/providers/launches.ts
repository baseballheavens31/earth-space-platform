/**
 * Upcoming rocket launches from The Space Devs Launch Library 2, as the compact list our database
 * stores hourly (ops.refresh_launches).
 */
import { ProviderError } from '../types';

export interface Launch {
  id: string;
  name: string;
  net: string;
  /** How exact `net` is: Second, Minute, Hour, Day, Month, ... */
  precision: string | null;
  windowStart: string | null;
  windowEnd: string | null;
  status: string;
  statusName: string;
  provider: string | null;
  rocket: string | null;
  mission: string | null;
  missionType: string | null;
  description: string | null;
  orbit: string | null;
  pad: string | null;
  location: string | null;
  country: string | null;
  lat: number | null;
  lon: number | null;
  slug: string | null;
  /** Chance of acceptable launch weather (%), when the launch weather officers have published one. */
  probability?: number | null;
  weatherConcerns?: string | null;
  /** This provider's launch attempts so far this year, counting this one. */
  providerYearCount?: number | null;
  webcastLive?: boolean;
}

const s = (v: unknown) => (typeof v === 'string' && v.trim() ? v.trim() : null);
const iso = (v: unknown) => {
  const t = typeof v === 'string' ? Date.parse(v) : NaN;
  return Number.isFinite(t) ? new Date(t).toISOString() : null;
};
const DONE = new Set(['Success', 'Failure', 'Partial Failure', 'Deployed']);

export function parseLaunches(body: unknown): Launch[] {
  const list = ((body ?? {}) as { launches?: unknown }).launches;
  if (!Array.isArray(list)) throw new ProviderError('schema', 'The launch list came back in an unexpected format.');
  const out: Launch[] = [];
  for (const l of list as Record<string, unknown>[]) {
    const id = s(l?.id);
    const name = s(l?.name);
    const net = iso(l?.net);
    if (!id || !name || !net) continue;
    out.push({
      id,
      name,
      net,
      precision: s(l.netPrecision),
      windowStart: iso(l.windowStart),
      windowEnd: iso(l.windowEnd),
      status: s(l.status) ?? 'TBD',
      statusName: s(l.statusName) ?? 'To be determined',
      provider: s(l.provider),
      rocket: s(l.rocket),
      mission: s(l.mission),
      missionType: s(l.missionType),
      description: s(l.missionDescription),
      orbit: s(l.orbit),
      pad: s(l.pad),
      location: s(l.location),
      country: s(l.country),
      lat: typeof l.lat === 'number' ? l.lat : null,
      lon: typeof l.lon === 'number' ? l.lon : null,
      slug: s(l.slug) && /^[a-z0-9-]+$/.test(l.slug as string) ? (l.slug as string) : null,
      probability: typeof l.probability === 'number' && l.probability >= 0 && l.probability <= 100 ? l.probability : null,
      weatherConcerns: s(l.weatherConcerns),
      providerYearCount: typeof l.providerYearCount === 'number' ? l.providerYearCount : null,
      webcastLive: l.webcastLive === true,
    });
  }
  return out.sort((a, b) => a.net.localeCompare(b.net));
}

/** Launches still to come: not already flown, and not more than two hours past their target time. */
export function upcomingLaunches(list: Launch[], nowMs: number): Launch[] {
  return list.filter((l) => !DONE.has(l.status) && Date.parse(l.net) > nowMs - 2 * 3_600_000);
}

/** Whether a time is exact enough to count down to. */
export const exactTime = (l: Launch) => l.precision === 'Second' || l.precision === 'Minute';
