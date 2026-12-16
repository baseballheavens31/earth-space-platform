/**
 * TEST FIXTURES ONLY. Built by hand from the documented USGS GeoJSON schema.
 * These are not recordings of real earthquakes and must never be shown to users.
 */
export const GENERATED_MS = Date.UTC(2026, 11, 16, 7, 0, 0);

export function feature(over: Record<string, unknown> = {}, coords: (number | null)[] = [-117.5, 35.7, 8.2]) {
  return {
    type: 'Feature',
    id: 'test0001',
    properties: {
      mag: 4.6,
      place: 'TEST 10 km N of Fixtureville, Testland',
      time: Date.UTC(2026, 11, 16, 6, 30, 0),
      updated: Date.UTC(2026, 11, 16, 6, 45, 0),
      url: 'https://earthquake.usgs.gov/earthquakes/eventpage/test0001',
      detail: 'https://earthquake.usgs.gov/earthquakes/feed/v1.0/detail/test0001.geojson',
      felt: 12,
      cdi: 4.1,
      mmi: 4.3,
      alert: 'green',
      status: 'reviewed',
      tsunami: 0,
      sig: 326,
      net: 'ci',
      magType: 'mw',
      type: 'earthquake',
      title: 'M 4.6 - TEST 10 km N of Fixtureville, Testland',
      nst: 40,
      dmin: 0.05,
      rms: 0.2,
      gap: 60,
      ...over,
    },
    geometry: { type: 'Point', coordinates: coords },
  };
}

export function collection(features: unknown[], metadata: Record<string, unknown> = {}) {
  return {
    type: 'FeatureCollection',
    metadata: {
      generated: GENERATED_MS,
      title: 'TEST FIXTURE FEED',
      status: 200,
      api: '1.14.1',
      count: features.length,
      ...metadata,
    },
    features,
  };
}
