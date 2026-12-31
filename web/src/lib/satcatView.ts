import type { SatRecord } from './batch11';

export type KindFilter = 'all' | 'payloads' | 'no-debris';
export type StatusFilter = 'any' | 'up' | 'down';
export type SatSort = 'number' | 'newest' | 'oldest' | 'name';

/** Narrow a catalog search the way people usually want: satellites only, or only objects still in orbit. */
export function filterSats(list: SatRecord[], kind: KindFilter, status: StatusFilter): SatRecord[] {
  return list.filter(
    (s) =>
      (kind === 'all' || (kind === 'payloads' ? s.type === 'Payload' : s.type !== 'Debris')) &&
      (status === 'any' || (status === 'up' ? !s.decay : Boolean(s.decay))),
  );
}

export function sortSats(list: SatRecord[], by: SatSort): SatRecord[] {
  const out = [...list];
  const day = (s: SatRecord) => s.launch ?? '';
  if (by === 'number') out.sort((a, b) => a.norad - b.norad);
  else if (by === 'name') out.sort((a, b) => a.name.localeCompare(b.name) || a.norad - b.norad);
  else if (by === 'newest') out.sort((a, b) => day(b).localeCompare(day(a)) || b.norad - a.norad);
  else out.sort((a, b) => day(a).localeCompare(day(b)) || a.norad - b.norad);
  return out;
}

export interface SatSummary {
  total: number;
  inOrbit: number;
  down: number;
  payloads: number;
  working: number;
  rocketBodies: number;
  debris: number;
}

export function summarize(list: SatRecord[]): SatSummary {
  const up = list.filter((s) => !s.decay);
  return {
    total: list.length,
    inOrbit: up.length,
    down: list.length - up.length,
    payloads: list.filter((s) => s.type === 'Payload').length,
    working: up.filter((s) => s.type === 'Payload' && s.active === true).length,
    rocketBodies: list.filter((s) => s.type === 'Rocket body').length,
    debris: list.filter((s) => s.type === 'Debris').length,
  };
}

/** Whole years between launch and re-entry, or launch and `today` for objects still up. */
export function yearsUp(s: SatRecord, today: Date): number | null {
  if (!s.launch) return null;
  const a = Date.parse(`${s.launch}T00:00:00Z`);
  const b = s.decay ? Date.parse(`${s.decay}T00:00:00Z`) : today.getTime();
  if (!Number.isFinite(a) || !Number.isFinite(b) || b < a) return null;
  return Math.floor((b - a) / (365.2425 * 86_400_000));
}

/** Mean height above Earth in km, from apogee and perigee. */
export function meanAltitudeKm(s: SatRecord): number | null {
  return s.apogeeKm !== null && s.perigeeKm !== null ? (s.apogeeKm + s.perigeeKm) / 2 : null;
}
