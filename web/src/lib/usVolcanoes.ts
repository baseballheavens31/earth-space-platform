import { distanceBearing } from './launchViewing';

/** USGS's list of US volcanoes (HANS getUSVolcanoes): position, region, height and national threat ranking. */
export interface UsVolcano {
  vnum: string;
  name: string;
  region: string | null;
  lat: number;
  lon: number;
  elevationM: number | null;
  /** National Volcano Early Warning System threat ranking, e.g. "Very High Threat". */
  threat: string | null;
  url: string | null;
}

export function parseUsVolcanoes(json: unknown): UsVolcano[] {
  if (!Array.isArray(json)) return [];
  return json.flatMap((r: Record<string, unknown>) => {
    const lat = r?.latitude,
      lon = r?.longitude;
    if (typeof r?.vnum !== 'string' || typeof r.volcano_name !== 'string' || typeof lat !== 'number' || typeof lon !== 'number') return [];
    const url = typeof r.volcano_url === 'string' && /^https:\/\//.test(r.volcano_url) ? r.volcano_url : null;
    return [
      {
        vnum: r.vnum,
        name: r.volcano_name,
        region: typeof r.region === 'string' ? r.region : null,
        lat,
        lon,
        elevationM: typeof r.elevation_meters === 'number' ? r.elevation_meters : null,
        threat: typeof r.nvews_threat === 'string' && r.nvews_threat.trim() ? r.nvews_threat.trim() : null,
        url,
      },
    ];
  });
}

/** The nearest volcanoes to a place, with distance (km) and compass bearing. */
export function nearestVolcanoes(list: UsVolcano[], lat: number, lon: number, n = 5) {
  return list
    .map((v) => ({ v, ...distanceBearing(lat, lon, v.lat, v.lon) }))
    .sort((a, b) => a.km - b.km)
    .slice(0, n);
}

/** Earthquakes within `km` of a volcano: how many, and the largest magnitude. */
export function quakesNear(quakes: { lat: number; lon: number; mag: number | null }[], v: { lat: number; lon: number }, km = 20) {
  const near = quakes.filter((q) => distanceBearing(v.lat, v.lon, q.lat, q.lon).km <= km);
  return {
    count: near.length,
    maxMag: near.reduce<number | null>((m, q) => (q.mag !== null && (m === null || q.mag > m) ? q.mag : m), null),
  };
}
