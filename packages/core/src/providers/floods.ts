/**
 * River, lake and coastal gauges at or above action stage across the US (NOAA National Water Prediction
 * Service), read from the hourly copy our database keeps.
 */
export type FloodStatus = 'major' | 'moderate' | 'minor' | 'action';
export interface FloodGauge {
  id: string;
  name: string;
  state: string | null;
  status: FloodStatus;
  time: string | null;
  units: string;
  observed: number | null;
  /** Flood thresholds, or null where they cannot be compared with the reading (different datum). */
  thresholds: { action: number | null; flood: number | null; moderate: number | null; major: number | null } | null;
  lat: number;
  lon: number;
  url: string;
}

const RANK: Record<FloodStatus, number> = { major: 4, moderate: 3, minor: 2, action: 1 };
const num = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) ? v : null);
const str = (v: unknown) => (typeof v === 'string' && v.trim() ? v.trim() : null);

/** "St. Johns River at Sanford"; just the water body or place when the other is missing or repeats it. */
export function gaugeTitle(waterbody: string | null, location: string | null): string {
  const place = location?.replace(/\s*\(in [^)]*\)\s*$/i, '') ?? null;
  if (!waterbody || !place) return place ?? waterbody ?? 'Unnamed gauge';
  const first = (s: string) => s.toLowerCase().split(/\s+/)[0];
  // "Devils Lake" at "Devils Lake", "Kwigillingok Tide Gauge" at "Kwigillingok Tidal Gage": one name is enough.
  if (first(waterbody) === first(place)) return place;
  return `${waterbody} at ${place}`;
}

export function parseFloodGauges(body: unknown): FloodGauge[] {
  const list = (body as { gauges?: unknown })?.gauges;
  if (!Array.isArray(list)) throw new Error('Unexpected flood gauge data');
  const out: FloodGauge[] = [];
  for (const g of list as Record<string, unknown>[]) {
    const status = g.status as FloodStatus;
    const lat = num(g.lat);
    const lon = num(g.lon);
    const id = str(g.id);
    if (!id || !(status in RANK) || lat === null || lon === null) continue;
    const observed = num(g.observed);
    const t = { action: num(g.action), flood: num(g.flood), moderate: num(g.moderate), major: num(g.major) };
    // A few lake gauges publish thresholds as small offsets while the reading is an elevation.
    const mismatched = observed !== null && t.major !== null && t.flood !== null && t.flood < 0.5 && observed > 10 * Math.max(t.major, 0.1);
    const time = str(g.time);
    out.push({
      id: id.toUpperCase(),
      name: gaugeTitle(str(g.waterbody), str(g.location)),
      state: str(g.state),
      status,
      time: time && /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}/.test(time) ? new Date(`${time.replace(' ', 'T')}Z`).toISOString() : null,
      units: str(g.units) ?? 'ft',
      observed,
      thresholds: mismatched ? null : t,
      lat,
      lon,
      url: `https://water.noaa.gov/gauges/${encodeURIComponent(id.toLowerCase())}`,
    });
  }
  return out.sort(
    (a, b) => RANK[b.status] - RANK[a.status] || (a.state ?? '').localeCompare(b.state ?? '') || a.name.localeCompare(b.name),
  );
}

export function countFloods(gauges: FloodGauge[]): Record<FloodStatus, number> {
  const c = { major: 0, moderate: 0, minor: 0, action: 0 };
  for (const g of gauges) c[g.status] += 1;
  return c;
}

/** How far above (positive) or below the flood stage the reading is, when both are known and comparable. */
export function aboveFloodStage(g: FloodGauge): number | null {
  if (g.observed === null || !g.thresholds || g.thresholds.flood === null) return null;
  return g.observed - g.thresholds.flood;
}
