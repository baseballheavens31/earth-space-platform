import { distanceKm } from './seaTemp';

/**
 * Official tide predictions copied to our server once a day (see supabase/migrations/20261231000100_official_tides.sql).
 * Each region is a box; only a place inside a box loads that region's file.
 */
export interface TideRegion {
  dataset: string;
  source: string;
  sourceUrl: string;
  /** [south, north, west, east]; west > east means the box crosses 180°. */
  box: [number, number, number, number];
  maxKm: number;
}

export const TIDE_REGIONS: TideRegion[] = [
  {
    dataset: 'ie-tide-highlow',
    source: 'Marine Institute, Ireland',
    sourceUrl: 'https://www.marine.ie/',
    box: [51.2, 55.6, -11, -5.3],
    maxKm: 35,
  },
  {
    dataset: 'no-tide-highlow',
    source: 'Kartverket, the Norwegian Mapping Authority',
    sourceUrl: 'https://www.kartverket.no/en/at-sea/se-havniva',
    box: [57.6, 81, 4, 32],
    maxKm: 45,
  },
  {
    dataset: 'nz-tide-highlow',
    source: 'Toitū Te Whenua Land Information New Zealand',
    sourceUrl: 'https://www.linz.govt.nz/products-services/tides-and-tidal-streams/tide-predictions',
    box: [-53, -28, 165, -175],
    maxKm: 35,
  },
];

export function inBox(lat: number, lon: number, [s, n, w, e]: TideRegion['box']): boolean {
  if (lat < s || lat > n) return false;
  return w <= e ? lon >= w && lon <= e : lon >= w || lon <= e;
}

export const regionFor = (lat: number, lon: number) => TIDE_REGIONS.find((r) => inBox(lat, lon, r.box)) ?? null;

export interface OfficialTurn {
  at: number;
  kind: 'high' | 'low';
  height: number;
}
export interface OfficialStation {
  name: string;
  lat: number;
  lon: number;
  datum: string;
  turns: OfficialTurn[];
}

/** Station names arrive as "Achill_Island" (Ireland) or with full Unicode (New Zealand); tidy for display. */
export const stationName = (raw: string) => raw.replace(/_/g, ' ').trim();

export function parseStations(body: unknown): OfficialStation[] {
  const list = (body as { stations?: unknown })?.stations;
  if (!Array.isArray(list)) return [];
  const out: OfficialStation[] = [];
  for (const s of list as Record<string, unknown>[]) {
    const lat = Number(s.lat),
      lon = Number(s.lon);
    if (!Number.isFinite(lat) || !Number.isFinite(lon) || typeof s.name !== 'string' || !Array.isArray(s.turns)) continue;
    const turns: OfficialTurn[] = [];
    for (const t of s.turns as unknown[]) {
      if (!Array.isArray(t)) continue;
      const at = Date.parse(String(t[0]));
      const kind = t[1] === 'high' || t[1] === 'low' ? t[1] : null;
      const height = Number(t[2]);
      if (Number.isFinite(at) && kind && Number.isFinite(height)) turns.push({ at, kind, height });
    }
    if (turns.length) out.push({ name: stationName(s.name), lat, lon, datum: typeof s.datum === 'string' ? s.datum : '', turns });
  }
  return out;
}

/** The nearest station within the region's range, or null. */
export function nearestStation(stations: OfficialStation[], lat: number, lon: number, maxKm: number): { station: OfficialStation; km: number } | null {
  let best: { station: OfficialStation; km: number } | null = null;
  for (const st of stations) {
    const km = distanceKm([lat, lon], [st.lat, st.lon]);
    if (km <= maxKm && (!best || km < best.km)) best = { station: st, km };
  }
  return best;
}
