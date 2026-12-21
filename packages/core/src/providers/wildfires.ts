/**
 * Current US wildfires from NIFC WFIGS (copied hourly into provider_cache as GeoJSON points).
 * A point marks where the fire started, not how far it has spread.
 */
import { ProviderError } from '../types';
import { tidyGaugeName } from './rivers';

export interface Wildfire {
  id: string;
  name: string;
  state: string | null;
  lat: number;
  lon: number;
  acres: number | null;
  containment: number | null;
  discovered: string | null;
  updated: string | null;
  county?: string | null;
  cause?: string | null;
  /** Short place description from the incident, e.g. "20 Miles SW from Pueblo, CO". */
  near?: string | null;
}

const ms = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) && v > 0 ? new Date(v).toISOString() : null);

export function parseWildfires(json: unknown): Wildfire[] {
  const feats = ((json ?? {}) as { features?: unknown }).features;
  if (!Array.isArray(feats)) throw new ProviderError('schema', 'Wildfire data came back in an unexpected format.');
  const out: Wildfire[] = [];
  for (const f of feats as { geometry?: { coordinates?: unknown }; properties?: Record<string, unknown> }[]) {
    const p = f?.properties ?? {};
    const c = f?.geometry?.coordinates;
    const id = typeof p.UniqueFireIdentifier === 'string' ? p.UniqueFireIdentifier : null;
    const rawName = typeof p.IncidentName === 'string' ? p.IncidentName.trim() : '';
    if (!id || !rawName || !Array.isArray(c) || typeof c[0] !== 'number' || typeof c[1] !== 'number') continue;
    const name = tidyGaugeName(rawName.replace(/^\d{3,4}\s+/, '')); // some names start with a local number ("0449 PORCUPINE RIDGE")
    const acres = typeof p.IncidentSize === 'number' && p.IncidentSize >= 0 ? p.IncidentSize : null;
    const pc = typeof p.PercentContained === 'number' && p.PercentContained >= 0 && p.PercentContained <= 100 ? p.PercentContained : null;
    out.push({
      id,
      name: /fire$/i.test(name) ? name : `${name} Fire`,
      state: typeof p.POOState === 'string' ? p.POOState.replace(/^US-/, '') : null,
      lat: c[1],
      lon: c[0],
      acres,
      containment: pc,
      discovered: ms(p.FireDiscoveryDateTime),
      updated: ms(p.ModifiedOnDateTime_dt),
      // Extra details, included only when the incident reports them.
      ...(typeof p.POOCounty === 'string' && p.POOCounty.trim() ? { county: p.POOCounty.trim() } : {}),
      ...(typeof p.FireCause === 'string' && p.FireCause.trim() ? { cause: p.FireCause.trim() } : {}),
      ...(typeof p.IncidentShortDescription === 'string' && p.IncidentShortDescription.trim() ? { near: p.IncidentShortDescription.trim() } : {}),
    });
  }
  return out;
}

const km = (lat1: number, lon1: number, lat2: number, lon2: number) => {
  const r = (d: number) => (d * Math.PI) / 180;
  const a = Math.sin(r(lat2 - lat1) / 2) ** 2 + Math.cos(r(lat1)) * Math.cos(r(lat2)) * Math.sin(r(lon2 - lon1) / 2) ** 2;
  return 6371 * 2 * Math.asin(Math.sqrt(a));
};

/** Fires within `maxKm`, nearest first, with their distance. */
export function wildfiresNear(fires: Wildfire[], lat: number, lon: number, maxKm: number) {
  return fires
    .map((f) => ({ ...f, distanceKm: km(lat, lon, f.lat, f.lon) }))
    .filter((f) => f.distanceKm <= maxKm)
    .sort((a, b) => a.distanceKm - b.distanceKm);
}

export const ACRES_PER_KM2 = 247.105;
