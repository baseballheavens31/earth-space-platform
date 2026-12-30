/**
 * Tropical cyclones outside the US National Hurricane Center's area, from NASA EONET's "severe storms"
 * (its storm tracks come from the Joint Typhoon Warning Center and other agencies). EONET can lag by days,
 * so each storm carries the time of its last reported position.
 */
export type Basin = 'westPacific' | 'northIndian' | 'southWestIndian' | 'australian' | 'southPacific';

export interface GlobalStorm {
  id: string;
  title: string;
  lat: number;
  lon: number;
  /** Last reported time of the position and wind. */
  at: Date;
  windKts: number | null;
  basin: Basin;
  /** Reported positions, oldest first. */
  track: [number, number][];
  source: string | null;
  sourceUrl: string | null;
}

/** True where the National Hurricane Center (Atlantic, eastern and central North Pacific) is responsible. */
export const inNhcArea = (lat: number, lon: number) => lat >= 0 && lon < 0 && lon >= -180;

export function basinOf(lat: number, lon: number): Basin | null {
  if (inNhcArea(lat, lon)) return null;
  if (lat >= 0) return lon >= 100 ? 'westPacific' : lon >= 30 ? 'northIndian' : null;
  if (lon >= 30 && lon < 90) return 'southWestIndian';
  if (lon >= 90 && lon < 160) return 'australian';
  return 'southPacific';
}

/** The official warning centre people should follow for each basin. */
export const BASIN_AGENCY: Record<Basin, { name: string; url: string }> = {
  westPacific: { name: 'Japan Meteorological Agency', url: 'https://www.jma.go.jp/bosai/map.html#contents=typhoon&lang=en' },
  northIndian: { name: 'India Meteorological Department', url: 'https://mausam.imd.gov.in/' },
  southWestIndian: { name: 'Météo-France La Réunion', url: 'https://meteofrance.re/fr/cyclone' },
  australian: { name: 'Bureau of Meteorology (Australia)', url: 'https://www.bom.gov.au/cyclone/' },
  southPacific: { name: 'Fiji Meteorological Service', url: 'https://www.met.gov.fj/' },
};

/** Saffir-Simpson style class from one-minute winds in knots. */
export function stormClass(kts: number | null): 'depression' | 'storm' | 1 | 2 | 3 | 4 | 5 | null {
  if (kts == null) return null;
  if (kts < 34) return 'depression';
  if (kts < 64) return 'storm';
  if (kts < 83) return 1;
  if (kts < 96) return 2;
  if (kts < 113) return 3;
  if (kts < 137) return 4;
  return 5;
}

interface EonetEvent {
  id: string;
  title: string;
  categories: { id: string }[];
  sources?: { id: string; url: string }[];
  geometry: { date: string; type: string; coordinates: [number, number]; magnitudeValue?: number | null; magnitudeUnit?: string | null }[];
}

/** `body` is the cached EONET response, as JSON text or already parsed. */
export function parseGlobalStorms(body: unknown): GlobalStorm[] {
  if (!body) return [];
  let events: EonetEvent[] = [];
  try {
    const j = (typeof body === 'string' ? JSON.parse(body) : body) as { events?: EonetEvent[] };
    events = Array.isArray(j?.events) ? j.events : [];
  } catch {
    return [];
  }
  const out: GlobalStorm[] = [];
  for (const e of events) {
    if (!e.categories?.some((c) => c.id === 'severeStorms')) continue;
    const pts = (e.geometry ?? []).filter((g) => g.type === 'Point' && Array.isArray(g.coordinates));
    const last = pts[pts.length - 1];
    if (!last) continue;
    const [lon, lat] = last.coordinates;
    const basin = basinOf(lat, lon);
    if (!basin) continue;
    out.push({
      id: e.id,
      title: e.title,
      lat,
      lon,
      at: new Date(last.date),
      windKts: last.magnitudeUnit === 'kts' && typeof last.magnitudeValue === 'number' ? last.magnitudeValue : null,
      basin,
      track: pts.map((g) => [g.coordinates[1], g.coordinates[0]]),
      source: e.sources?.[0]?.id ?? null,
      sourceUrl: e.sources?.[0]?.url ?? null,
    });
  }
  return out.sort((a, b) => b.at.getTime() - a.at.getTime());
}
