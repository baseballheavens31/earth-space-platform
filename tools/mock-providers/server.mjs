#!/usr/bin/env node
/**
 * MOCK PROVIDER SERVER. TEST USE ONLY.
 *
 * Imitates the documented shape of the USGS GeoJSON endpoints and three NOAA SWPC products so the web app and
 * the ingestion code can be exercised where the real service is unreachable.
 *
 *  - Every record is synthetic. Place names say "TEST", ids start with "test",
 *    and the feed title says SYNTHETIC. It must never be deployed or pointed at
 *    by a production build; the web app shows a red test-mode banner whenever
 *    VITE_USGS_BASE is not the real USGS host.
 *  - It reproduces documented behaviour only. It does not prove that the real
 *    service behaves the same way (see docs/STATUS.md, "Unverified").
 *
 * Usage: node tools/mock-providers/server.mjs [port]
 */
import { readFileSync } from 'node:fs';
import http from 'node:http';
import zlib from 'node:zlib';
const MSEED = readFileSync(new URL('../../packages/core/test/fixtures/mseed/steim2_be.mseed', import.meta.url));

const PORT = Number(process.argv[2] ?? process.env.PORT ?? 4010);
const NOW = Date.now();

// Deterministic PRNG so screenshots and tests are repeatable.
function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rnd = mulberry32(20261216);

const HOTSPOTS = [
  { name: 'Testville-North', lat: 36.2, lon: -118.0, spread: 1.6 },
  { name: 'Fixtureburg', lat: 38.3, lon: 142.4, spread: 2.5 },
  { name: 'Mockton', lat: -33.0, lon: -71.8, spread: 2.0 },
  { name: 'Samplehaven', lat: 64.0, lon: -21.5, spread: 1.0 },
  { name: 'Dummyton', lat: -6.0, lon: 130.0, spread: 3.0 },
  { name: 'Placeholder Bay', lat: 40.0, lon: 28.5, spread: 1.2 },
  { name: 'Faketown', lat: 28.0, lon: 85.0, spread: 1.5 },
];
const DIRS = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];

function makeFeature(i) {
  const h = HOTSPOTS[Math.floor(rnd() * HOTSPOTS.length)];
  const lat = Math.max(-89, Math.min(89, h.lat + (rnd() - 0.5) * 2 * h.spread));
  const lon = h.lon + (rnd() - 0.5) * 2 * h.spread;
  // Gutenberg-Richter-like sizes, b = 1, floor M1.0
  let mag = 1 + -Math.log10(1 - rnd() * 0.9995);
  mag = Math.round(mag * 10) / 10;
  const ageMs = Math.pow(rnd(), 1.6) * 30 * 86400000;
  const time = Math.round(NOW - ageMs);
  const depthPick = rnd();
  const depth = depthPick < 0.7 ? 2 + rnd() * 25 : depthPick < 0.93 ? 70 + rnd() * 200 : 300 + rnd() * 300;
  const id = `test${String(i + 1).padStart(4, '0')}`;
  const km = Math.round(2 + rnd() * 40);
  const place = `TEST ${km} km ${DIRS[Math.floor(rnd() * 8)]} of ${h.name}, Testland`;
  const reviewed = ageMs > 3 * 3600000 ? rnd() < 0.9 : rnd() < 0.2;
  return {
    type: 'Feature',
    id,
    properties: {
      mag: mag,
      place,
      time,
      updated: time + Math.round(rnd() * 3600000),
      url: `https://example.invalid/mock/${id}`,
      detail: `http://localhost:${PORT}/earthquakes/feed/v1.0/detail/${id}.geojson`,
      felt: mag >= 3.5 ? Math.round(rnd() * mag * 40) : null,
      cdi: mag >= 3.5 ? Math.round((2 + rnd() * 4) * 10) / 10 : null,
      mmi: mag >= 4.5 ? Math.round((3 + rnd() * 3) * 10) / 10 : null,
      alert: mag >= 6 ? (mag >= 7 ? 'orange' : 'yellow') : mag >= 5 ? 'green' : null,
      status: reviewed ? 'reviewed' : 'automatic',
      tsunami: mag >= 6.5 && depth < 70 && lon > 100 ? 1 : 0,
      sig: Math.round(mag * mag * 20),
      net: 'mock',
      magType: mag >= 4.5 ? 'mww' : 'ml',
      type: 'earthquake',
      title: `M ${mag.toFixed(1)} - ${place}`,
      nst: 8 + Math.round(rnd() * 80),
      dmin: Math.round(rnd() * 100) / 100,
      rms: Math.round(rnd() * 100) / 100,
      gap: 30 + Math.round(rnd() * 200),
    },
    geometry: { type: 'Point', coordinates: [Math.round(lon * 1e4) / 1e4, Math.round(lat * 1e4) / 1e4, Math.round(depth * 100) / 100] },
  };
}

const ALL = Array.from({ length: 900 }, (_, i) => makeFeature(i));
// Guarantee a few notable, recent events so every UI state is reachable.
ALL[0].properties = {
  ...ALL[0].properties,
  mag: 6.4,
  time: NOW - 42 * 60000,
  updated: NOW - 30 * 60000,
  magType: 'mww',
  title: `M 6.4 - ${ALL[0].properties.place}`,
  status: 'automatic',
  alert: 'yellow',
  tsunami: 1,
};
ALL[1].properties = {
  ...ALL[1].properties,
  mag: 5.2,
  time: NOW - 3 * 3600000,
  updated: NOW - 2 * 3600000,
  magType: 'mww',
  title: `M 5.2 - ${ALL[1].properties.place}`,
  status: 'reviewed',
};
ALL[2].properties = { ...ALL[2].properties, mag: null, title: ALL[2].properties.place };
// One deliberately broken record to exercise data-quality handling.
const BROKEN = {
  type: 'Feature',
  id: 'test-broken',
  properties: { mag: 3.3, place: 'TEST broken coordinates', time: NOW - 60000 },
  geometry: { type: 'Point', coordinates: [200, 95, 1] },
};

const PERIOD_MS = { hour: 3600e3, day: 86400e3, week: 7 * 86400e3, month: 30 * 86400e3 };

function collection(features, title) {
  return {
    type: 'FeatureCollection',
    metadata: { generated: Date.now() - 20000, url: 'mock', title, status: 200, api: 'mock-1.0', count: features.length },
    features,
  };
}

function floorFor(name) {
  if (name === 'all') return -Infinity;
  if (name === 'significant') return -Infinity;
  return Number(name);
}

// A 1x1 transparent PNG for map tile stand-ins.
const PNG_1PX = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==', 'base64');
function sendPng(res) {
  res.writeHead(200, { 'Content-Type': 'image/png', 'Access-Control-Allow-Origin': '*' });
  res.end(PNG_1PX);
}
function send(res, status, body, type = 'application/json') {
  res.writeHead(status, {
    'content-type': type,
    'access-control-allow-origin': '*',
    'access-control-allow-headers': 'apikey, accept, content-type, authorization',
    'cache-control': 'no-store',
  });
  res.end(typeof body === 'string' ? body : JSON.stringify(body));
}

function haversine(lat1, lon1, lat2, lon2) {
  const r = (d) => (d * Math.PI) / 180;
  const a = Math.sin(r(lat2 - lat1) / 2) ** 2 + Math.cos(r(lat1)) * Math.cos(r(lat2)) * Math.sin(r(lon2 - lon1) / 2) ** 2;
  return 2 * 6371.0088 * Math.asin(Math.sqrt(a));
}

// ---- Synthetic SWPC products (shapes per SCN 26-21; values invented, deterministic).
const swpcRand = mulberry32(2026);
const iso = (ms) => new Date(ms).toISOString().slice(0, 19).replace('T', ' ') + '.000';
const HOUR = 3_600_000;
const kpBase = Math.floor(NOW / (3 * HOUR)) * 3 * HOUR;
const third = (v) => Math.round(v * 3) / 3;
const KP_OBS = Array.from({ length: 56 }, (_, i) => {
  const t = kpBase - (55 - i) * 3 * HOUR;
  // a synthetic storm about two days ago, otherwise quiet
  const storm = Math.max(0, 5.4 - Math.abs(i - 38) * 0.9);
  return {
    time_tag: iso(t).slice(0, 19),
    Kp: Number(third(Math.min(9, 1 + swpcRand() * 1.6 + storm)).toFixed(2)),
    a_running: 7,
    station_count: 8,
  };
});
// Forecast uses the older header-row format on purpose, so both parsers stay exercised.
const KP_FC = [['time_tag', 'kp', 'observed', 'noaa_scale']].concat(
  Array.from({ length: 32 }, (_, i) => {
    const t = kpBase - 7 * 3 * HOUR + i * 3 * HOUR;
    const kind = i < 6 ? 'observed' : i < 8 ? 'estimated' : 'predicted';
    const v = third(1.3 + swpcRand() * 2.2 + (i > 14 && i < 20 ? 2.3 : 0));
    return [iso(t), v.toFixed(2), kind, v >= 4.67 ? 'G1' : null];
  }),
);
const WIND = [];
for (let i = 0; i < 24 * 60; i += 1) {
  const t = NOW - (24 * 60 - i) * 60_000;
  const speed = 380 + 160 / (1 + Math.exp(-(i - 900) / 60)) + (swpcRand() - 0.5) * 25;
  const density = 4 + 9 * Math.exp(-(((i - 880) / 70) ** 2)) + swpcRand() * 1.5;
  WIND.push({
    time_tag: new Date(t).toISOString().slice(0, 19),
    active: true,
    source: 'TEST-SAT',
    proton_speed: Number(speed.toFixed(1)),
    proton_density: Number(density.toFixed(2)),
    proton_temperature: 90000,
  });
  WIND.push({
    time_tag: new Date(t).toISOString().slice(0, 19),
    active: false,
    source: 'TEST-BACKUP',
    proton_speed: 999,
    proton_density: 99,
    proton_temperature: 1,
  });
}
WIND.reverse();

// ---- Synthetic provider_cache rows (Supabase REST shape) for the asteroid and station pages.
const CAD_FIELDS = [
  'des',
  'orbit_id',
  'jd',
  'cd',
  'dist',
  'dist_min',
  'dist_max',
  'v_rel',
  'v_inf',
  't_sigma_f',
  'h',
  'diameter',
  'diameter_sigma',
  'fullname',
];
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const cadDate = (ms) => {
  const d = new Date(ms);
  return `${d.getUTCFullYear()}-${MON[d.getUTCMonth()]}-${String(d.getUTCDate()).padStart(2, '0')} ${String(d.getUTCHours()).padStart(2, '0')}:${String(d.getUTCMinutes()).padStart(2, '0')}`;
};
const cadRand = mulberry32(77);
const CAD = {
  signature: { source: 'SYNTHETIC TEST DATA (mock server)', version: '1.5' },
  fields: CAD_FIELDS,
  data: Array.from({ length: 22 }, (_, i) => {
    const t = NOW - 86_400_000 + cadRand() * 60 * 86_400_000;
    const au = 0.0008 + cadRand() * 0.049;
    const h = 18 + cadRand() * 12;
    return [
      `TEST ${i + 1}A`,
      '1',
      '0',
      cadDate(t),
      String(au),
      String(au * 0.99),
      String(au * 1.01),
      String(4 + cadRand() * 20),
      '0',
      '< 00:01',
      h.toFixed(2),
      i === 3 ? '0.42' : null,
      null,
      `(TEST ${i + 1}A)`,
    ];
  }),
};
CAD.count = CAD.data.length;
const epoch = new Date(NOW - 3 * 3_600_000).toISOString().replace('Z', '');
const GP = [
  {
    OBJECT_NAME: 'TEST STATION A',
    OBJECT_ID: '1998-067A',
    EPOCH: epoch,
    MEAN_MOTION: 15.49891222,
    ECCENTRICITY: 0.0007036,
    INCLINATION: 51.6313,
    RA_OF_ASC_NODE: 119.1403,
    ARG_OF_PERICENTER: 134.057,
    MEAN_ANOMALY: 226.0999,
    EPHEMERIS_TYPE: 0,
    CLASSIFICATION_TYPE: 'U',
    NORAD_CAT_ID: 25544,
    ELEMENT_SET_NO: 999,
    REV_AT_EPOCH: 59997,
    BSTAR: 0.000096173365,
    MEAN_MOTION_DOT: 0.00005017,
    MEAN_MOTION_DDOT: 0,
  },
  {
    OBJECT_NAME: 'TEST STATION B',
    OBJECT_ID: '2021-035A',
    EPOCH: epoch,
    MEAN_MOTION: 15.59261725,
    ECCENTRICITY: 0.00057488,
    INCLINATION: 41.4701,
    RA_OF_ASC_NODE: 295.5139,
    ARG_OF_PERICENTER: 46.0115,
    MEAN_ANOMALY: 314.1197,
    EPHEMERIS_TYPE: 0,
    CLASSIFICATION_TYPE: 'U',
    NORAD_CAT_ID: 48274,
    ELEMENT_SET_NO: 999,
    REV_AT_EPOCH: 32160,
    BSTAR: 0.00018063198,
    MEAN_MOTION_DOT: 0.00014306,
    MEAN_MOTION_DDOT: 0,
  },
];
const EONET = {
  title: 'SYNTHETIC TEST DATA (mock server)',
  events: [
    {
      id: 'TEST_1',
      title: 'TEST Wildfire near Mockton',
      description: '12 miles from Mockton',
      link: 'https://example.invalid',
      closed: null,
      categories: [{ id: 'wildfires', title: 'Wildfires' }],
      sources: [{ id: 'IRWIN', url: 'https://example.invalid' }],
      geometry: [
        {
          date: new Date(NOW - 2 * 86_400_000).toISOString(),
          type: 'Point',
          coordinates: [-73.2, 41.1],
          magnitudeUnit: 'acres',
          magnitudeValue: 640,
        },
      ],
    },
    {
      id: 'TEST_2',
      title: 'TEST Volcano, Testland',
      description: null,
      closed: null,
      categories: [{ id: 'volcanoes', title: 'Volcanoes' }],
      sources: [{ id: 'SIVolcano', url: 'https://example.invalid' }],
      geometry: [
        {
          date: new Date(NOW - 5 * 86_400_000).toISOString(),
          type: 'Point',
          coordinates: [125.4, 2.8],
          magnitudeUnit: null,
          magnitudeValue: null,
        },
      ],
    },
    {
      id: 'TEST_3',
      title: 'TEST Tropical Cyclone',
      description: null,
      closed: null,
      categories: [{ id: 'severeStorms', title: 'Severe Storms' }],
      sources: [{ id: 'JTWC', url: 'https://example.invalid' }],
      geometry: [0, 1, 2, 3].map((i) => ({
        date: new Date(NOW - (3 - i) * 21_600_000).toISOString(),
        type: 'Point',
        coordinates: [-160 - i * 1.5, -10 - i * 0.8],
        magnitudeUnit: 'kts',
        magnitudeValue: 50 + i * 5,
      })),
    },
    {
      id: 'TEST_4',
      title: 'TEST Iceberg A1',
      description: null,
      closed: null,
      categories: [{ id: 'seaLakeIce', title: 'Sea and Lake Ice' }],
      sources: [{ id: 'NATICE', url: 'https://example.invalid' }],
      geometry: [
        {
          date: new Date(NOW - 40 * 86_400_000).toISOString(),
          type: 'Point',
          coordinates: [-40, -65],
          magnitudeUnit: 'NM^2',
          magnitudeValue: 70,
        },
        {
          date: new Date(NOW - 3 * 86_400_000).toISOString(),
          type: 'Point',
          coordinates: [-38, -64],
          magnitudeUnit: 'NM^2',
          magnitudeValue: 68,
        },
      ],
    },
  ],
};
// SYNTHETIC sea ice summary in the shape ops.refresh_sea_ice() stores: a seasonal cycle below an average.
function seaIce(peakDoy, max, min, shift) {
  const days = [];
  const md = (d) => d.toISOString().slice(5, 10);
  const lastDay = new Date(Date.UTC(new Date(NOW).getUTCFullYear(), new Date(NOW).getUTCMonth(), new Date(NOW).getUTCDate() - 1));
  const val = (d) => {
    const doy = (d - Date.UTC(d.getUTCFullYear(), 0, 1)) / 86_400_000;
    return Number(((max + min) / 2 + ((max - min) / 2) * Math.cos(((doy - peakDoy) / 365) * 2 * Math.PI)).toFixed(3));
  };
  for (let t = Date.UTC(lastDay.getUTCFullYear() - 1, 0, 1); t <= lastDay.getTime(); t += 86_400_000) {
    const d = new Date(t);
    days.push([d.toISOString().slice(0, 10), Number((val(d) - shift).toFixed(3))]);
  }
  const clim = [];
  for (let t = Date.UTC(2000, 0, 1); t < Date.UTC(2001, 0, 1); t += 86_400_000) clim.push([md(new Date(t)), val(new Date(t))]);
  const mins = [];
  for (let y = 1979; y < lastDay.getUTCFullYear(); y += 1)
    mins.push([y, `${y}-0${peakDoy > 180 ? 3 : 9}-15`, Number((min - (y - 1979) * 0.03).toFixed(3))]);
  return { lastDate: lastDay.toISOString().slice(0, 10), recent: days, climatology: clim, yearlyMinimum: mins };
}
const agoIso = (msAgo) => new Date(NOW - msAgo).toISOString();
const CACHE = {
  'nifc-wildfires-current': {
    dataset_id: 'nifc-wildfires-current',
    source_url: 'mock',
    fetched_at: agoIso(20 * 60_000),
    body: {
      type: 'FeatureCollection',
      features: [
        {
          type: 'Feature',
          geometry: { type: 'Point', coordinates: [-74.3, 40.9] },
          properties: {
            IncidentName: 'SYNTHETIC RIDGE',
            UniqueFireIdentifier: '2026-NJTST-000001',
            POOState: 'US-NJ',
            IncidentSize: 1250,
            PercentContained: 40,
            FireDiscoveryDateTime: NOW - 2 * 86_400_000,
            ModifiedOnDateTime_dt: NOW - 3_600_000,
          },
        },
        {
          type: 'Feature',
          geometry: { type: 'Point', coordinates: [-120, 45] },
          properties: {
            IncidentName: 'Faraway',
            UniqueFireIdentifier: '2026-ORTST-000002',
            POOState: 'US-OR',
            IncidentSize: 50000,
            PercentContained: 90,
            FireDiscoveryDateTime: NOW - 30 * 86_400_000,
          },
        },
      ],
    },
  },
  'gvp-weekly': {
    dataset_id: 'gvp-weekly',
    source_url: 'mock',
    fetched_at: agoIso(2 * 3_600_000),
    // Recorded rows: packages/core/test/recorded/gvp-weekly-compact.json
    body: JSON.parse(readFileSync(new URL('../../packages/core/test/recorded/gvp-weekly-compact.json', import.meta.url), 'utf8')),
  },
  'nwps-floods-now': {
    dataset_id: 'nwps-floods-now',
    source_url: 'mock',
    fetched_at: agoIso(20 * 60_000),
    // Recorded gauges (packages/core/test/recorded/nwps-floods-compact.json) plus one SYNTHETIC minor flood, times moved to now.
    body: (() => {
      const b = JSON.parse(readFileSync(new URL('../../packages/core/test/recorded/nwps-floods-compact.json', import.meta.url), 'utf8'));
      b.gauges.push({
        id: 'MOCK1',
        status: 'minor',
        waterbody: 'Synthetic River',
        location: 'Testville',
        state: 'NY',
        units: 'ft',
        observed: 12.4,
        action: 10,
        flood: 12,
        moderate: 14,
        major: 16,
        lat: 42.1,
        lon: -75.9,
      });
      const t = new Date(NOW - 45 * 60_000).toISOString().slice(0, 19).replace('T', ' ');
      for (const g of b.gauges) g.time = t;
      return b;
    })(),
  },
  'tsunami-bulletins': {
    dataset_id: 'tsunami-bulletins',
    source_url: 'mock',
    fetched_at: agoIso(2 * 60_000),
    body: {
      bulletins: [
        {
          center: 'National Tsunami Warning Center',
          region: 'SYNTHETIC 80 miles S of Testport, Alaska',
          issued: agoIso(20 * 60_000),
          lat: 55,
          lon: -160,
          category: 'Advisory',
          magnitude: 7.4,
          bulletinUrl: 'https://www.tsunami.gov/events/PAAQ/test.txt',
        },
        {
          center: 'Pacific Tsunami Warning Center',
          region: 'SYNTHETIC MOCK ISLANDS REGION',
          issued: agoIso(3 * 86_400_000),
          lat: -20,
          lon: -175,
          category: 'Information',
          magnitude: 6.1,
          note: 'There is NO tsunami threat.',
        },
      ],
    },
  },
  'usdm-drought': {
    dataset_id: 'usdm-drought',
    source_url: 'mock',
    fetched_at: agoIso(3 * 3_600_000),
    // Recorded rows (packages/core/test/recorded/usdm-drought-compact.json) plus one SYNTHETIC week a year before the latest.
    body: (() => {
      const b = JSON.parse(readFileSync(new URL('../../packages/core/test/recorded/usdm-drought-compact.json', import.meta.url), 'utf8'));
      b.us.splice(2, 0, ['2025-12-09', 'Total', 50, 30.0, 10, 2, 0.1]);
      return b;
    })(),
  },
  'nhc-active-storms': {
    dataset_id: 'nhc-active-storms',
    source_url: 'mock',
    fetched_at: agoIso(5 * 60_000),
    body: {
      storms: [
        {
          id: 'al992027',
          bin: 'AT1',
          name: 'Synthetica',
          classification: 'HU',
          windKt: 105,
          pressureMb: 958,
          lat: 24.1,
          lon: -71.3,
          movementDir: 300,
          movementMph: 12,
          lastUpdate: agoIso(60 * 60_000),
          advisoryNumber: '014',
          advisoryUrl: 'https://www.nhc.noaa.gov/text/MIATCPAT1.shtml',
          graphicsUrl: 'https://www.nhc.noaa.gov/graphics_at1.shtml',
          hasWatchesWarnings: true,
          hasSurgeWarnings: true,
        },
        {
          id: 'ep982027',
          bin: 'EP2',
          name: 'Mockito',
          classification: 'TS',
          windKt: 40,
          pressureMb: 1001,
          lat: 15.2,
          lon: -108.4,
          movementDir: 270,
          movementMph: 8,
          lastUpdate: agoIso(2 * 3_600_000),
          advisoryNumber: '003',
          advisoryUrl: 'https://www.nhc.noaa.gov/text/MIATCPEP2.shtml',
          graphicsUrl: 'https://www.nhc.noaa.gov/graphics_ep2.shtml',
          hasWatchesWarnings: false,
          hasSurgeWarnings: false,
        },
      ],
    },
  },
  'usgs-m7-history': {
    dataset_id: 'usgs-m7-history',
    source_url: 'mock',
    fetched_at: agoIso(2 * 86_400_000),
    // SYNTHETIC: two big earthquakes on today's date in past years.
    body: {
      quakes: [
        { id: 'synthetic1950', t: `1950-${new Date(NOW).toISOString().slice(5, 10)}T03:00:00Z`, m: 7.6, p: 'Synthetic Trench (test data)' },
        { id: 'synthetic1988', t: `1988-${new Date(NOW).toISOString().slice(5, 10)}T12:00:00Z`, m: 7.1, p: 'Synthetic Islands region (test data)' },
      ],
    },
  },
  'usgs-quake-baseline': {
    dataset_id: 'usgs-quake-baseline',
    source_url: 'mock',
    fetched_at: agoIso(2 * 86_400_000),
    body: { from: '2025-12-20', to: '2026-12-20', days: 365, counts: { '4.5': 7858, '5': 2019, '6': 143, '7': 15 } },
  },
  'avalanche-danger': { dataset_id: 'avalanche-danger', source_url: 'mock', fetched_at: agoIso(40 * 60_000), body: JSON.parse(readFileSync(new URL('../../packages/core/test/fixtures/avalanche-map-layer.json', import.meta.url), 'utf8')) },
  'noaa-sea-level-trends': { dataset_id: 'noaa-sea-level-trends', source_url: 'mock', fetched_at: agoIso(5 * 86_400_000), body: JSON.parse(readFileSync(new URL('../../packages/core/test/fixtures/noaa-sea-level-trends.json', import.meta.url), 'utf8')) },
  'nasa-ozone-hole': { dataset_id: 'nasa-ozone-hole', source_url: 'mock', fetched_at: agoIso(2 * 86_400_000), body: JSON.parse(readFileSync(new URL('../../packages/core/test/fixtures/nasa-ozone-hole.json', import.meta.url), 'utf8')) },
  'll2-expeditions-active': { dataset_id: 'll2-expeditions-active', source_url: 'mock', fetched_at: agoIso(60 * 60_000), body: { expeditions: [
    { name: 'Expedition 75', start: '2026-07-26T07:02:00Z', station: 'International Space Station', crew: [[650, 'Pyotr Dubrov', 'Commander'], [713, 'Anil Menon', 'Flight Engineer'], [642, 'Joshua Kutryk', 'Flight Engineer'], [710, 'Luke Delaney', 'Flight Engineer'], [915, 'Sergey Teteryatnikov', 'Flight Engineer'], [649, 'Anna Kikina', 'Flight Engineer'], [582, 'Jessica Watkins', 'Flight Engineer']].map(([id, name, role]) => ({ id, name, role })) },
    { name: 'Shenzhou 24', start: '2026-11-25T03:56:00Z', station: 'Tiangong space station', crew: [[684, 'Tang Hongbo', 'Commander'], [926, 'Muhammad Zeeshan Ali', 'Operator'], [925, 'Wu Yi', 'Operator']].map(([id, name, role]) => ({ id, name, role })) },
  ] } },
  'll2-in-space': { dataset_id: 'll2-in-space', source_url: 'mock', fetched_at: agoIso(30 * 60_000), body: JSON.parse(readFileSync(new URL('../../packages/core/test/fixtures/ll2-in-space.json', import.meta.url), 'utf8')) },
  'jpl-spacecraft': {
    dataset_id: 'jpl-spacecraft',
    source_url: 'mock',
    fetched_at: agoIso(4 * 3_600_000),
    // A real copy of JPL Horizons distances (December 2026), with the dates moved to yesterday..two days ahead.
    body: (() => {
      const b = JSON.parse(readFileSync(new URL('../../packages/core/test/fixtures/jpl-spacecraft.json', import.meta.url), 'utf8'));
      const day0 = Math.floor(NOW / 86_400_000) * 86_400_000 - 86_400_000;
      for (const c of b.craft) c.rows.forEach((r, i) => (r[0] = new Date(day0 + i * 86_400_000).toISOString().replace('.000Z', 'Z')));
      return b;
    })(),
  },
  'jpl-comets': {
    dataset_id: 'jpl-comets',
    source_url: 'mock',
    fetched_at: agoIso(5 * 3_600_000),
    // A real copy of JPL's comet list (December 2026), kept with the core tests.
    body: JSON.parse(readFileSync(new URL('../../packages/core/test/fixtures/jpl-comets.json', import.meta.url), 'utf8')),
  },
  'celestrak-starlink': {
    dataset_id: 'celestrak-starlink',
    source_url: 'mock',
    fetched_at: agoIso(2 * 3_600_000),
    body: {
      total: 11141,
      batches: [
        { launch: '2026-300', count: 3, altKm: 352, altMinKm: 349, epoch: new Date(NOW).toISOString() },
        { launch: '2026-256', count: 25, altKm: 552, altMinKm: 548, epoch: new Date(NOW).toISOString() },
      ],
      // Three satellites a few seconds apart in a real low orbit (the ISS's elements), epoch now.
      newest: [0, 0.5, 1].map((d, i) => ({
        OBJECT_NAME: `STARLINK-SYN${i}`, OBJECT_ID: `2026-300${'ABC'[i]}`, EPOCH: new Date(NOW).toISOString().slice(0, 23),
        MEAN_MOTION: 15.4991342, ECCENTRICITY: 0.00069578, INCLINATION: 51.6314, RA_OF_ASC_NODE: 109.237,
        ARG_OF_PERICENTER: 140.9633, MEAN_ANOMALY: 219.1859 - d, EPHEMERIS_TYPE: 0, CLASSIFICATION_TYPE: 'U',
        NORAD_CAT_ID: 99001 + i, ELEMENT_SET_NO: 999, REV_AT_EPOCH: 60028, BSTAR: 0.000072265182,
        MEAN_MOTION_DOT: 0.00003658, MEAN_MOTION_DDOT: 0,
      })),
    },
  },
  'cpc-enso': {
    dataset_id: 'cpc-enso',
    source_url: 'mock',
    fetched_at: agoIso(3 * 3_600_000),
    body: {
      // A short synthetic ONI record ending in a moderate El Niño; weekly rows for 30 weeks.
      oni:
        ' SEAS  YR   TOTAL   ANOM\n' +
        Array.from({ length: 60 }, (_, i) => {
          const seasons = ['DJF', 'JFM', 'FMA', 'MAM', 'AMJ', 'MJJ', 'JJA', 'JAS', 'ASO', 'SON', 'OND', 'NDJ'];
          const a = (Math.sin(i / 6) * 1.4).toFixed(2);
          return `  ${seasons[i % 12]} ${2022 + Math.floor(i / 12)}  27.00  ${a}`;
        }).join('\n'),
      weekly:
        ' Weekly SST data\n\n                Nino1+2      Nino3        Nino34        Nino4\n Week          SST SSTA     SST SSTA     SST SSTA     SST SSTA\n' +
        Array.from({ length: 30 }, (_, i) => {
          const d = new Date(Date.UTC(2026, 5, 3) + i * 7 * 86_400_000);
          const mon = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'][d.getUTCMonth()];
          const a = (0.2 + i * 0.045).toFixed(1);
          return ` ${String(d.getUTCDate()).padStart(2, '0')}${mon}${d.getUTCFullYear()}     25.0 ${a}     27.0 ${a}     28.0 ${a}     29.0 ${a}`;
        }).join('\n'),
      discussion:
        'ENSO Alert System Status: </font><a href="x"><span>El Ni&ntilde;o Advisory</span></a> 10 December 2026 <u>Synopsis:</u>&nbsp;<strong>A synthetic El Ni&ntilde;o is expected to continue (test data).</strong>',
    },
  },
  'nhc-forecast-cones': {
    dataset_id: 'nhc-forecast-cones',
    source_url: 'mock',
    fetched_at: agoIso(5 * 60_000),
    body: {
      bins: {
        AT1: {
          // A synthetic storm curving north toward the Carolinas, widening cone.
          cone: [
            {
              type: 'Feature',
              properties: { stormname: 'Synthetica' },
              geometry: {
                type: 'Polygon',
                coordinates: [[[-71.3, 24.0], [-73.6, 25.2], [-76.8, 28.0], [-78.9, 32.2], [-78.6, 36.4], [-75.4, 37.0], [-73.9, 32.6], [-73.2, 28.4], [-71.6, 25.3], [-71.3, 24.0]]],
              },
            },
          ],
          track: [{ type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: [[-71.3, 24.1], [-73.4, 25.6], [-75.0, 28.2], [-76.3, 32.4], [-77.0, 36.6]] } }],
          past: [{ type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: [[-62.5, 19.8], [-65.6, 21.0], [-68.7, 22.6], [-71.3, 24.1]] } }],
          points: [
            { type: 'Feature', properties: { tau: 0, maxwind: 105, ssnum: 2, datelbl: '2 PM Wed' }, geometry: { type: 'Point', coordinates: [-71.3, 24.1] } },
            { type: 'Feature', properties: { tau: 24, maxwind: 115, ssnum: 4, datelbl: '2 PM Thu' }, geometry: { type: 'Point', coordinates: [-73.4, 25.6] } },
            { type: 'Feature', properties: { tau: 48, maxwind: 120, ssnum: 4, datelbl: '2 PM Fri' }, geometry: { type: 'Point', coordinates: [-75.0, 28.2] } },
            { type: 'Feature', properties: { tau: 72, maxwind: 100, ssnum: 3, datelbl: '2 PM Sat' }, geometry: { type: 'Point', coordinates: [-76.3, 32.4] } },
            { type: 'Feature', properties: { tau: 96, maxwind: 65, ssnum: 0, datelbl: '2 PM Sun' }, geometry: { type: 'Point', coordinates: [-77.0, 36.6] } },
          ],
        },
      },
    },
  },
  'crw-virtual-stations': {
    dataset_id: 'crw-virtual-stations',
    source_url: 'mock',
    fetched_at: agoIso(3 * 3_600_000),
    body: {
      // SYNTHETIC reef regions, one at each alert level.
      stations: [
        ['Testland Outer Reef', 7, 31.2, 2.4, 1.8, 22.5, 'test_outer.php', -18.2, 147.5],
        ['Mock Keys, Florida', 4, 29.9, 1.6, 1.2, 9.1, 'mock_keys.php', 24.6, -81.5],
        ['Fixture Atoll', 3, 30.1, 1.4, 1.1, 5.0, null, 8.0, 167.7],
        ['Sample Bay', 2, 28.8, 1.1, 1.0, 1.2, null, 12.3, -69.1],
        ['Placeholder Bank', 1, 28.1, 0.6, 0.5, 0, null, 20.0, 40.0],
        ['Quiet Lagoon', 0, 26.4, -0.2, 0, 0, null, -8.5, 115.2],
      ].map(([name, alert, sst, ssta, hs, dhw, page, lat, lon]) => ({ name, date: new Date(NOW - 86_400_000).toISOString().slice(0, 10), alert, sst, ssta, hs, dhw, page, lat, lon })),
    },
  },
  'ndbc-latest-obs': {
    dataset_id: 'ndbc-latest-obs',
    source_url: 'mock',
    fetched_at: agoIso(8 * 60_000),
    body: {
      columns: ['id', 'lat', 'lon', 'time', 'windDir', 'windMs', 'gustMs', 'waveM', 'wavePeriodS', 'airC', 'waterC', 'pressureHpa'],
      rows: [
        ['44065', 40.369, -73.703, agoIso(40 * 60_000), 310, 9, 12, 1.8, 7, 3.1, 9.4, 1012.4],
        ['44025', 40.258, -73.175, agoIso(70 * 60_000), null, null, null, 2.4, 6, null, 12, null],
        ['46059', 38.094, -129.951, agoIso(50 * 60_000), 320, 13, 16, 5.6, 14, 13.2, 14.8, 1018.2],
        ['51101', 24.34, -162.073, agoIso(30 * 60_000), 100, 8, 10, null, null, 23.9, 24.4, 1021.3],
      ],
    },
  },
  'll2-launches-upcoming': {
    dataset_id: 'll2-launches-upcoming',
    source_url: 'mock',
    fetched_at: agoIso(10 * 60_000),
    body: {
      launches: [
        {
          id: 'l0',
          name: 'SYNTHETIC Flown | Already',
          net: agoIso(5 * 3_600_000),
          netPrecision: 'Minute',
          status: 'Success',
          statusName: 'Launch Successful',
          provider: 'Test Rockets',
          rocket: 'Testbird',
          location: 'Test Range',
        },
        {
          id: 'l-starlink',
          name: 'SYNTHETIC Falcon 9 | Starlink Group 99-1',
          net: new Date(NOW + 30 * 3_600_000).toISOString(),
          netPrecision: 'Minute',
          status: 'Go',
          statusName: 'Go for Launch',
          provider: 'Test Rockets',
          rocket: 'Testbird',
          location: 'Test Range',
        },
        {
          id: 'l1',
          name: 'SYNTHETIC Testbird | Demo-1',
          net: new Date(NOW + 3 * 3_600_000).toISOString(),
          netPrecision: 'Second',
          status: 'Go',
          statusName: 'Go for Launch',
          provider: 'Test Rockets',
          rocket: 'Testbird',
          orbit: 'Low Earth Orbit',
          location: 'Wallops Flight Facility, Virginia, USA',
          lat: 37.83,
          lon: -75.49,
          missionDescription: 'SYNTHETIC test mission.',
          windowStart: new Date(NOW + 3 * 3_600_000).toISOString(),
          windowEnd: new Date(NOW + 5 * 3_600_000).toISOString(),
          webcastLive: true,
          providerYearCount: 3,
        },
        {
          id: 'l-fl',
          name: 'SYNTHETIC Falcon 9 | Twilight-1',
          net: '2027-06-15T00:55:00Z',
          netPrecision: 'Minute',
          status: 'Go',
          statusName: 'Go for Launch',
          provider: 'Test Rockets',
          rocket: 'Testbird',
          location: 'Cape Canaveral SFS, FL, USA',
          country: 'US',
          lat: 28.56,
          lon: -80.58,
          windowStart: '2027-06-15T00:55:00Z',
          windowEnd: '2027-06-15T00:55:00Z',
          probability: 80,
          weatherConcerns: 'Cumulus clouds.',
        },
        {
          id: 'l2',
          name: 'SYNTHETIC Heavy | Far-1',
          net: new Date(NOW + 9 * 86_400_000).toISOString(),
          netPrecision: 'Month',
          status: 'TBD',
          statusName: 'To Be Determined',
          provider: 'Other Rockets',
          rocket: 'Heavy',
          location: 'Far Launch Site, Kazakhstan',
          lat: 45.9,
          lon: 63.3,
        },
      ],
    },
  },
  'nsidc-sea-ice': {
    dataset_id: 'nsidc-sea-ice',
    source_url: 'mock',
    fetched_at: new Date(NOW - 3 * 3_600_000).toISOString(),
    body: { note: 'SYNTHETIC TEST DATA (mock server)', north: seaIce(65, 15, 6, 1.2), south: seaIce(258, 18, 3, 0.8) },
  },
  // Official tide predictions (Ireland, Norway, New Zealand): one synthetic station each, a turn every ~6 h 12 min.
  ...Object.fromEntries(
    [
      ['ie-tide-highlow', 'Galway_Port', 53.269, -9.048, 'OD Malin', -1.9, 2.1],
      ['no-tide-highlow', 'Bergen', 60.398, 5.320, 'chart datum', 0.6, 1.4],
      ['nz-tide-highlow', 'Auckland', -36.85, 174.7667, 'chart datum', 0.8, 3.0],
    ].map(([id, name, lat, lon, datum, lo, hi]) => [
      id,
      {
        dataset_id: id,
        source_url: 'mock',
        fetched_at: new Date(NOW - 5 * 3_600_000).toISOString(),
        body: {
          note: 'SYNTHETIC TEST DATA (mock server)',
          stations: [
            {
              name, lat, lon, datum,
              turns: Array.from({ length: 30 }, (_, i) => [new Date(NOW - 20 * 3_600_000 + i * 22_350_000).toISOString(), i % 2 ? 'high' : 'low', i % 2 ? hi : lo]),
            },
          ],
        },
      },
    ]),
  ),
  'eonet-open-30d': {
    dataset_id: 'eonet-open-30d',
    source_url: 'mock',
    fetched_at: new Date(NOW - 20 * 60_000).toISOString(),
    body: EONET,
  },
  'jpl-cad-60d': { dataset_id: 'jpl-cad-60d', source_url: 'mock', fetched_at: new Date(NOW - 40 * 60_000).toISOString(), body: CAD },
  'celestrak-stations': {
    dataset_id: 'celestrak-stations',
    source_url: 'mock',
    fetched_at: new Date(NOW - 50 * 60_000).toISOString(),
    body: GP,
  },
};

// SYNTHETIC server copies for the fireball, Greenland, exoplanet, gravitational-wave, launch and space junk pages.
const cacheRow = (id, body, agoMin = 90) => ({ dataset_id: id, source_url: 'mock', fetched_at: agoIso(agoMin * 60_000), body });
Object.assign(CACHE, {
  'cneos-fireballs': cacheRow('cneos-fireballs', {
    signature: { source: 'SYNTHETIC', version: '1.2' }, count: '4', fields: ['date', 'energy', 'impact-e', 'lat', 'lat-dir', 'lon', 'lon-dir', 'alt', 'vel'],
    data: [
      ['2026-11-02 08:15:00', '12.0', '0.35', '20.5', 'N', '150.2', 'W', '31.0', '18.2'],
      ['2026-06-10 22:01:00', '3.1', '0.11', '', '', '', '', '', null],
      ['2013-02-15 03:20:33', '3750', '440', '54.8', 'N', '61.1', 'E', '23.3', '18.6'],
      ['2009-10-08 02:57:00', '40', '0.5', '4.2', 'S', '120.6', 'E', '19.1', '20.1'],
    ],
  }),
  'nsidc-greenland-melt': cacheRow('nsidc-greenland-melt', (() => {
    const curve = (peakKm2) => Array.from({ length: 214 }, (_, i) => [91 + i, Math.round(peakKm2 * Math.exp(-(((91 + i - 200) / 35) ** 2)))]);
    return { median: curve(300000), years: { 2012: curve(1500000), 2025: curve(420000), 2026: curve(360000) }, iceSheetKm2: 1710000 };
  })()),
  exoplanets: cacheRow('exoplanets', [
    { pl_name: 'Test Prime b', hostname: 'Test Prime', disc_year: 2026, discoverymethod: 'Transit', pl_rade: 1.1, pl_bmasse: 1.3, pl_orbper: 12.4, sy_dist: 12.2, pl_eqt: 255 },
    { pl_name: 'Test Prime c', hostname: 'Test Prime', disc_year: 2026, discoverymethod: 'Transit', pl_rade: 3.0, pl_bmasse: 9, pl_orbper: 40, sy_dist: 12.2, pl_eqt: 180 },
    { pl_name: 'Nearby Giant b', hostname: 'Nearby Giant', disc_year: 2001, discoverymethod: 'Radial Velocity', pl_rade: 12, pl_bmasse: 600, pl_orbper: 1200, sy_dist: 3.2, pl_eqt: null },
    { pl_name: 'Test Many b', hostname: 'Test Many', disc_year: 2018, discoverymethod: 'Transit', pl_rade: 1.2, pl_bmasse: null, pl_orbper: 1.5, sy_dist: 40, pl_eqt: null },
    { pl_name: 'Test Many c', hostname: 'Test Many', disc_year: 2018, discoverymethod: 'Transit', pl_rade: 1.0, pl_bmasse: null, pl_orbper: 2.4, sy_dist: 40, pl_eqt: null },
    { pl_name: 'Test Many d', hostname: 'Test Many', disc_year: 2018, discoverymethod: 'Transit', pl_rade: 0.8, pl_bmasse: null, pl_orbper: 4, sy_dist: 40, pl_eqt: null },
    { pl_name: 'Test Many e', hostname: 'Test Many', disc_year: 2018, discoverymethod: 'Transit', pl_rade: 1.4, pl_bmasse: null, pl_orbper: 6.1, sy_dist: 40, pl_eqt: null },
    { pl_name: 'Test Many f', hostname: 'Test Many', disc_year: 2018, discoverymethod: 'Transit', pl_rade: 2.5, pl_bmasse: null, pl_orbper: 12, sy_dist: 40, pl_eqt: null },
    { pl_name: 'Hot Thing b', hostname: 'Hot Thing', disc_year: 2015, discoverymethod: 'Transit', pl_rade: 14, pl_bmasse: 300, pl_orbper: 0.9, sy_dist: 210, pl_eqt: 2100 },
  ]),
  'ncei-tsunamis': cacheRow('ncei-tsunamis', {
    fromYear: 2024,
    recent: [
      { id: 6202, year: 2026, month: 11, day: 30, hour: 3, minute: 7, country: 'USA', locationName: 'RAT ISLANDS, ALEUTIAN ISLANDS, AK', latitude: 51.769, longitude: 177.149, causeCode: 1, eqMagnitude: 7.4, maxWaterHeight: 0.18, eventValidity: 3, numRunups: 1 },
      { id: 6100, year: 2025, month: 7, day: 29, hour: 23, minute: 24, country: 'RUSSIA', locationName: 'KAMCHATKA', latitude: 52.5, longitude: 160.3, causeCode: 1, eqMagnitude: 8.8, maxWaterHeight: 4.5, eventValidity: 4, numRunups: 40 },
      { id: 5971, year: 2025, month: 2, country: 'ANTARCTICA', locationName: 'DALK GLACIER', latitude: -69.417, longitude: 76.45, causeCode: 8, maxWaterHeight: 1, eventValidity: 3 },
    ],
    deadliest: [
      { id: 5413, year: 2004, month: 12, day: 26, country: 'INDONESIA', locationName: 'OFF W. COAST OF NORTHERN SUMATRA', causeCode: 1, eqMagnitude: 9.1, deaths: 227899, maxWaterHeight: 50.9, eventValidity: 4 },
      { id: 5650, year: 2011, month: 3, day: 11, country: 'JAPAN', locationName: 'HONSHU', causeCode: 1, eqMagnitude: 9.1, deaths: 18423, maxWaterHeight: 39.26, eventValidity: 4 },
    ],
  }),
  'jpl-sentry-summary': cacheRow('jpl-sentry-summary', {
    count: 1500, torinoAbove0: 0, over140m: 12, over1km: 1,
    highest: [
      { des: '9001', fullname: '9001 Test Rock (1999 TT)', ip: 2.5e-4, ps: -1.2, ts: null, d: 1.1, rng: '2850-2850', n: 1, last_obs: '2026-11-01' },
      { des: '2001 TQ', fullname: '(2001 TQ)', ip: 4e-5, ps: -2.9, ts: 0, d: 0.05, rng: '2040-2110', n: 30, last_obs: '2001-10-02' },
    ],
    largest: [{ des: '9001', fullname: '9001 Test Rock (1999 TT)', ip: 2.5e-4, ps: -1.2, ts: null, d: 1.1, rng: '2850-2850', n: 1, last_obs: '2026-11-01' }],
    soonest: [{ des: '2015 TS', fullname: '(2015 TS)', ip: 3e-6, ps: -7.1, ts: 0, d: 0.004, rng: '2027-2060', n: 9, last_obs: '2015-03-03' }],
  }),
  'gracedb-superevents': cacheRow('gracedb-superevents', {
    numRows: 3, superevents: [
      { superevent_id: 'S251118cm', category: 'Production', t_0: 1447504872.73, far: 5.9e-6, labels: ['LOW_SIGNIF_LOCKED'], preferred_event_data: { group: 'CBC', instruments: 'H1,L1', far: 5.9e-6 } },
      { superevent_id: 'S251020ab', category: 'Production', t_0: 1445040018.0, far: 1.0e-12, labels: ['SIGNIF_LOCKED', 'ADVOK'], preferred_event_data: { group: 'CBC', instruments: 'H1,L1,V1', far: 1.0e-12 } },
      { superevent_id: 'S250901x', category: 'Production', t_0: 1440720018.0, far: 2.0e-9, labels: ['SIGNIF_LOCKED', 'ADVNO'], preferred_event_data: { group: 'CBC', instruments: 'H1,L1', far: 2.0e-9 } },
    ],
  }),
  'll2-launches-previous': cacheRow('ll2-launches-previous', {
    count: 7700,
    launches: [
      { net: agoIso(20 * 3_600_000), name: 'Test Rocket 9 | Test Sats Group 1', rocket: 'Test Rocket 9', mission: 'Test Sats Group 1', type: 'Communications', orbit: 'LEO', provider: 'Test Launch Company', providerAbbrev: 'TLC', site: 'Test Coast Launch Site, USA', country: 'United States of America', status: 'Success', failreason: null, designator: '2026-300', yearCount: 310 },
      { net: agoIso(50 * 3_600_000), name: 'Example March 2 | Example Sat', rocket: 'Example March 2', mission: 'Example Sat', type: 'Earth Science', orbit: 'SSO', provider: 'Example Aerospace', providerAbbrev: 'EXA', site: 'Example Inland Site, China', country: 'China', status: 'Success', failreason: null, designator: '2026-299', yearCount: 309 },
      { net: agoIso(90 * 3_600_000), name: 'Small Lifter | Demo', rocket: 'Small Lifter', mission: 'Demo', type: 'Test Flight', orbit: 'LEO', provider: 'Startup Rockets', providerAbbrev: null, site: 'Island Pad, New Zealand', country: 'New Zealand', status: 'Failure', failreason: 'Second stage shut down early (synthetic).', designator: null, yearCount: 308 },
    ],
  }),
  'satcat-counts': cacheRow('satcat-counts', {
    tracked: 70000, inOrbit: 35000, byType: { PAY: 20000, 'R/B': 2500, DEB: 12490, UNK: 10 }, activePayloads: 17000,
    byOrbit: { leo: 29000, meo: 1000, geo: 1400, heo: 2600 }, decayed: 35000, beyondEarth: 300, topOwners: [['US', 18000], ['PRC', 6500], ['CIS', 6400]],
  }),
});

/** SYNTHETIC night-lights tile (PNG, grey): one bright "city" at New York fading out over about 60 km, dark elsewhere. */
function nightTile(z, y, x) {
  const size = 256 * 2 ** z;
  const r = (40.71 * Math.PI) / 180;
  const cx = ((-74.0 + 180) / 360) * size;
  const cy = ((1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2) * size;
  const sigma = 60 * 2 ** (z - 8);
  const raw = Buffer.alloc(256 * (256 * 3 + 1));
  for (let j = 0; j < 256; j++) {
    raw[j * (256 * 3 + 1)] = 0;
    for (let i = 0; i < 256; i++) {
      const d2 = (x * 256 + i - cx) ** 2 + (y * 256 + j - cy) ** 2;
      const v = Math.round(255 * Math.exp(-d2 / (2 * sigma * sigma)));
      const o = j * (256 * 3 + 1) + 1 + i * 3;
      raw[o] = v; raw[o + 1] = v; raw[o + 2] = Math.round(v * 0.6);
    }
  }
  const chunk = (type, data) => {
    const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
    const td = Buffer.concat([Buffer.from(type), data]);
    const crc = Buffer.alloc(4); crc.writeUInt32BE(zlib.crc32(td) >>> 0);
    return Buffer.concat([len, td, crc]);
  };
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(256, 0); ihdr.writeUInt32BE(256, 4); ihdr[8] = 8; ihdr[9] = 2;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', zlib.deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]);
}

const server = http.createServer((req, res) => {
  const url = new URL(req.url ?? '/', `http://localhost:${PORT}`);
  if (req.method === 'OPTIONS') return send(res, 204, '');

  if (url.pathname === '/openmeteo-marine/v1/marine') {
    if ((url.searchParams.get('hourly') ?? '').includes('sea_level_height_msl')) {
      // Tides: 1.8 m semidiurnal tide from today 00:00 UTC (offset 0), nothing inland (Madrid).
      const lat = Number(url.searchParams.get('latitude')), lon = Number(url.searchParams.get('longitude'));
      const inland = Math.abs(lat - 40.42) < 0.2 && Math.abs(lon + 3.7) < 0.2;
      const d0 = new Date(); d0.setUTCHours(0, 0, 0, 0);
      const time = Array.from({ length: 96 }, (_, i) => new Date(d0.getTime() + i * 3600000).toISOString().slice(0, 16));
      const lv = time.map((_, i) => (inland ? null : Math.round(1.8 * Math.cos((2 * Math.PI * (i - 3)) / 12.42) * 1000) / 1000));
      return send(res, 200, JSON.stringify({ latitude: lat - 0.04, longitude: lon - 0.04, utc_offset_seconds: 0, hourly: { time, sea_level_height_msl: lv } }));
    }
    if ((url.searchParams.get('daily') ?? '').includes('sea_surface_temperature_mean')) {
      // Past daily sea temperature: 13 °C in February to 21 °C in late August, 2024 a little warmer; none inland.
      const lat = Number(url.searchParams.get('latitude')), lon = Number(url.searchParams.get('longitude'));
      const inland = Math.abs(lat - 40.42) < 0.2 && Math.abs(lon + 3.7) < 0.2;
      const t0 = Date.parse(`${url.searchParams.get('start_date')}T00:00:00Z`), t1 = Date.parse(`${url.searchParams.get('end_date')}T00:00:00Z`);
      const time = [], sst = [];
      for (let t = t0; t <= t1; t += 86_400_000) {
        const d = new Date(t), doy = (t - Date.UTC(d.getUTCFullYear(), 0, 1)) / 86_400_000;
        time.push(d.toISOString().slice(0, 10));
        sst.push(inland ? null : Math.round((17 + 4 * Math.cos((2 * Math.PI * (doy - 235)) / 365) + (d.getUTCFullYear() === 2024 ? 0.4 : 0)) * 100) / 100);
      }
      return send(res, 200, JSON.stringify({ daily: { time, sea_surface_temperature_mean: sst } }));
    }
    // Sea near coastal points (longitude east of -10 and lat under 45, or the US coasts); null inland (Madrid).
    const lat = Number(url.searchParams.get('latitude')), lon = Number(url.searchParams.get('longitude'));
    const inland = Math.abs(lat - 40.42) < 0.2 && Math.abs(lon + 3.7) < 0.2;
    const v = (x) => (inland ? null : x);
    const time = [], sst = [], daily = { time: [], wave_height_max: [], wave_direction_dominant: [], wave_period_max: [] };
    for (let d = 0; d < 7; d++) {
      const date = new Date(Date.UTC(2027, 6, 10 + d)).toISOString().slice(0, 10);
      daily.time.push(date);
      daily.wave_height_max.push(v([0.6, 0.8, 1.4, 2.1, 1.1, 0.7, 0.5][d]));
      daily.wave_direction_dominant.push(v(225));
      daily.wave_period_max.push(v(7));
      for (let h = 0; h < 24; h += 6) { time.push(`${date}T${String(h).padStart(2, '0')}:00`); sst.push(v(21 + d * 0.2)); }
    }
    return send(res, 200, JSON.stringify({ latitude: lat - 0.05, longitude: lon - 0.05, current: { sea_surface_temperature: v(21.4), wave_height: v(0.6), wave_direction: v(225), wave_period: v(6.5) }, hourly: { time, sea_surface_temperature: sst }, daily }));
  }

  if (url.pathname === '/openmeteo-fc/v1/elevation') {
    // SYNTHETIC terrain height: 35 m at the first point; a list of points gets a gentle slope (35 m plus 3 m per point).
    const n = (url.searchParams.get('latitude') ?? '').split(',').length;
    return send(res, 200, JSON.stringify({ elevation: Array.from({ length: n }, (_, i) => 35 + 3 * i) }));
  }
  if (url.pathname === '/openmeteo-fc/v1/forecast') {
    if ((url.searchParams.get('hourly') ?? '').startsWith('temperature_2m,dew_point_2m,relative_humidity_2m,wind_speed_10m')) {
      // SYNTHETIC model weather outside the US (dew point, wind, fog, barometer pages): 3 days back, 3 ahead.
      const t0 = new Date(); t0.setUTCMinutes(0, 0, 0); const start = t0.getTime() - 72 * 3600000;
      const time = Array.from({ length: 144 }, (_, i) => new Date(start + i * 3600000).toISOString().slice(0, 16));
      const hr = (t) => Number(t.slice(11, 13));
      return send(res, 200, JSON.stringify({ hourly: {
        time, temperature_2m: time.map(() => 8), dew_point_2m: time.map(() => 5), relative_humidity_2m: time.map(() => 81),
        wind_speed_10m: time.map((t) => (hr(t) === 15 ? 45 : 15)), wind_gusts_10m: time.map((t) => (hr(t) === 15 ? 70 : 30)), wind_direction_10m: time.map(() => 240),
        visibility: time.map((t) => (hr(t) === 6 ? 400 : 20000)), cloud_cover: time.map(() => 60), pressure_msl: time.map(() => 1014),
      } }));
    }
    if (url.searchParams.get('hourly') === 'pressure_msl') {
      // SYNTHETIC barometer: steady 1016 hPa until 12 hours from now, then a front drops it to 996 over 8 hours, then it recovers.
      const t0 = new Date(); t0.setUTCMinutes(0, 0, 0); const start = t0.getTime() - 48 * 3600000;
      const time = Array.from({ length: 144 }, (_, i) => new Date(start + i * 3600000).toISOString().slice(0, 16));
      const p = time.map((_, i) => { const h = i - 48; return h < 12 ? 1016 : h < 20 ? 1016 - (h - 12) * 2.5 : Math.min(1016, 996 + (h - 20) * 0.5); });
      return send(res, 200, JSON.stringify({ hourly: { time, pressure_msl: p } }));
    }
    if ((url.searchParams.get('hourly') ?? '').startsWith('cloud_cover,cloud_cover_low')) {
      // Stargazing: eight days, clear except thick low cloud at 03:00-04:00 UTC; dew at 06:00 UTC.
      const d0 = new Date(); d0.setUTCHours(0, 0, 0, 0); d0.setUTCDate(d0.getUTCDate() - 1);
      const time = Array.from({ length: 216 }, (_, i) => new Date(d0.getTime() + i * 3600000).toISOString().slice(0, 16));
      const hr = (t) => Number(t.slice(11, 13));
      const cloud = time.map((t) => (hr(t) === 3 || hr(t) === 4 ? 80 : 10));
      return send(res, 200, JSON.stringify({ hourly: {
        time, cloud_cover: cloud, cloud_cover_low: cloud.map((c) => (c > 50 ? c : 0)), cloud_cover_mid: time.map(() => 0), cloud_cover_high: cloud.map((c) => (c > 50 ? 0 : 10)),
        relative_humidity_2m: time.map(() => 70), temperature_2m: time.map(() => 2), dew_point_2m: time.map((t) => (hr(t) === 6 ? 1 : -6)), wind_speed_10m: time.map(() => 8),
      } }));
    }
    if ((url.searchParams.get('hourly') ?? '').startsWith('uv_index')) {
      // UV page: a summer day peaking at 9 at 13:00 local time, seven daily maxima.
      const day = new Date().toISOString().slice(0, 10);
      const time = Array.from({ length: 24 }, (_, h) => `${day}T${String(h).padStart(2, '0')}:00`);
      const uv = time.map((_, h) => Math.max(0, Math.round(9 * Math.cos(((h - 13) / 7) * (Math.PI / 2)) * 10) / 10));
      const days = Array.from({ length: 7 }, (_, d) => new Date(Date.now() + d * 86400000).toISOString().slice(0, 10));
      return send(res, 200, JSON.stringify({
        hourly: { time, uv_index: uv.map((u, h) => (Math.abs(h - 13) < 7 ? u : 0)), uv_index_clear_sky: uv.map((u, h) => (Math.abs(h - 13) < 7 ? u + 0.5 : 0)) },
        daily: { time: days, uv_index_max: [9, 7.4, 10.2, 8, 6, 9.1, 8.8] },
      }));
    }
    if (url.searchParams.get('hourly') === 'cloud_cover') {
      // Aurora and meteor shower pages: eight days, partly cloudy (40%), clearest at 02:00 UTC (10%).
      const d0 = new Date(); d0.setUTCHours(0, 0, 0, 0); d0.setUTCDate(d0.getUTCDate() - 1);
      const time = Array.from({ length: 192 }, (_, i) => new Date(d0.getTime() + i * 3600000).toISOString().slice(0, 16));
      return send(res, 200, JSON.stringify({ hourly: { time, cloud_cover: time.map((t) => (t.endsWith('T02:00') ? 10 : 40)) } }));
    }
    if (url.searchParams.get('daily') === 'weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,wind_speed_10m_max' && !url.searchParams.has('hourly')) {
      // Fishing times: eight days from today, in °F and mph; day 1 windy and wet.
      const days = Array.from({ length: 8 }, (_, d) => new Date(Date.now() - 86400000 + d * 86400000).toISOString().slice(0, 10));
      return send(res, 200, JSON.stringify({
        daily: {
          time: days,
          weather_code: [1, 2, 63, 3, 0, 1, 2, 0],
          temperature_2m_max: [44, 46, 41, 38, 40, 43, 45, 47],
          temperature_2m_min: [30, 33, 34, 27, 26, 29, 31, 33],
          precipitation_probability_max: [5, 10, 85, 20, 0, 5, 10, 0],
          wind_speed_10m_max: [8, 9, 24, 14, 6, 7, 9, 5],
        },
      }));
    }
    if (url.searchParams.has('current')) {
      // World weather: 13:15 now, light rain easing off at 14:00, then clearing; 14 days, the last one snowy.
      const hours = Array.from({ length: 14 * 24 }, (_, i) => {
        const d = new Date(Date.UTC(2027, 0, 10 + Math.floor(i / 24), i % 24));
        return d.toISOString().slice(0, 16);
      });
      const days = Array.from({ length: 14 }, (_, d) => new Date(Date.UTC(2027, 0, 10 + d)).toISOString().slice(0, 10));
      const pick = (a) => days.map((_, d) => a[Math.min(d, a.length - 1)]);
      const q = Array.from({ length: 12 }, (_, k) => `2027-01-10T${String(13 + Math.floor(k / 4)).padStart(2, '0')}:${String((k % 4) * 15).padStart(2, '0')}`);
      return send(res, 200, JSON.stringify({
        current: { time: '2027-01-10T13:15', temperature_2m: 6.4, apparent_temperature: 2.9, relative_humidity_2m: 81, weather_code: 61, wind_speed_10m: 18, wind_gusts_10m: 41, wind_direction_10m: 240, is_day: 1 },
        hourly: {
          time: hours,
          temperature_2m: hours.map((_, i) => 4 + (i % 24) / 6),
          apparent_temperature: hours.map((_, i) => 1 + (i % 24) / 6),
          precipitation_probability: hours.map((_, i) => (i < 30 ? 70 : 5)),
          precipitation: hours.map((_, i) => (i < 14 ? 0.6 : 0)),
          weather_code: hours.map((_, i) => (i < 30 ? 61 : i >= 13 * 24 ? 71 : 1)),
          wind_speed_10m: hours.map(() => 16),
          wind_gusts_10m: hours.map(() => 40),
        },
        daily: {
          time: days,
          weather_code: [...pick([61, 3, 2, 1, 0, 0, 1]).slice(0, 13), 71],
          temperature_2m_max: pick([8, 7, 9, 10, 11, 9, 8]).map((v, d) => (d === 13 ? 2 : v)),
          temperature_2m_min: pick([2, 1, 3, 4, 3, 1, 1]).map((v, d) => (d === 13 ? -2 : v)),
          precipitation_sum: pick([4.2, 0.4, 0, 0, 0, 0, 0]).map((v, d) => (d === 13 ? 3 : v)),
          precipitation_probability_max: pick([80, 30, 10, 5, 5, 10, 10]).map((v, d) => (d === 13 ? 70 : v)),
          wind_speed_10m_max: pick([35, 22, 15, 12, 10, 14, 14]),
          uv_index_max: pick([1, 1.4, 2, 2, 2.2, 2, 2]),
        },
        minutely_15: { time: q, precipitation: q.map((_, k) => (k < 4 ? 0.3 : 0)) },
      }));
    }
    if ((url.searchParams.get('hourly') ?? '').includes('direct_radiation')) {
      // Rainbow: London in April (UTC+1); day 0 sunny showers all day, day 1 dull, then dry and sunny.
      const hourly = { time: [], showers: [], precipitation: [], precipitation_probability: [], direct_radiation: [] };
      for (let d = 0; d < 7; d++) {
        const date = new Date(Date.UTC(2027, 3, 20 + d)).toISOString().slice(0, 10);
        for (let h = 0; h < 24; h++) {
          hourly.time.push(`${date}T${String(h).padStart(2, '0')}:00`);
          hourly.showers.push(d === 0 ? 0.4 : d === 1 ? 0.5 : 0);
          hourly.precipitation.push(d === 0 ? 0.2 : d === 1 ? 0.5 : 0);
          hourly.precipitation_probability.push(d === 0 ? 55 : d === 1 ? 80 : 5);
          hourly.direct_radiation.push(d === 1 ? 10 : 400);
        }
      }
      return send(res, 200, JSON.stringify({ utc_offset_seconds: 3600, hourly }));
    }
    if ((url.searchParams.get('hourly') ?? '').includes('vapour_pressure_deficit')) {
      // Laundry: day 1 dry and breezy, day 2 rain all day, day 3 shower at noon, then damp and still.
      const hourly = { time: [], temperature_2m: [], relative_humidity_2m: [], vapour_pressure_deficit: [], wind_speed_10m: [], precipitation: [], precipitation_probability: [], is_day: [] };
      for (let d = 0; d < 7; d++) {
        const date = new Date(Date.UTC(2027, 5, 1 + d)).toISOString().slice(0, 10);
        for (let h = 0; h < 24; h++) {
          const rain = d === 1 || (d === 2 && h === 12) ? 1.5 : 0;
          hourly.time.push(`${date}T${String(h).padStart(2, '0')}:00`);
          hourly.temperature_2m.push(d < 3 ? 22 : 9);
          hourly.relative_humidity_2m.push(d < 3 ? 45 : 92);
          hourly.vapour_pressure_deficit.push(d === 0 ? 1.4 : d === 2 ? 0.7 : 0.08);
          hourly.wind_speed_10m.push(d === 0 ? 18 : d === 2 ? 10 : 3);
          hourly.precipitation.push(rain);
          hourly.precipitation_probability.push(rain ? 90 : 5);
          hourly.is_day.push(h >= 5 && h < 21 ? 1 : 0);
        }
      }
      return send(res, 200, JSON.stringify({ hourly }));
    }
    // Seven evenings, sunset 18:41: great, rain, low overcast, clear, then broken high cloud (great). Every sunrise (06:12) is clear.
    const plan = [[5, 40, 50, 0], [30, 60, 60, 3], [95, 20, 10, 0], [0, 0, 0, 0], [20, 10, 30, 0], [20, 10, 30, 0], [20, 10, 30, 0]];
    const daily = { time: [], sunset: [], sunrise: [] }, hourly = { time: [], cloud_cover_low: [], cloud_cover_mid: [], cloud_cover_high: [], precipitation: [] };
    plan.forEach(([lo, mi, hi, rain], i) => {
      const date = new Date(Date.UTC(2027, 3, 20 + i)).toISOString().slice(0, 10);
      daily.time.push(date);
      daily.sunset.push(`${date}T18:41`);
      daily.sunrise.push(`${date}T06:12`);
      for (let h = 0; h < 24; h++) {
        const at = h === 19;
        hourly.time.push(`${date}T${String(h).padStart(2, '0')}:00`);
        hourly.cloud_cover_low.push(at ? lo : h === 6 ? 0 : 100);
        hourly.cloud_cover_mid.push(at ? mi : 0);
        hourly.cloud_cover_high.push(at ? hi : 0);
        hourly.precipitation.push(at ? rain : 0);
      }
    });
    return send(res, 200, JSON.stringify({ daily, hourly }));
  }

  if (url.pathname === '/nri/National_Risk_Index_Census_Tracts/FeatureServer/0/query') {
    // One Cook County tract for points in the lower 48, nothing elsewhere.
    const [lon, lat] = (url.searchParams.get('geometry') ?? '0,0').split(',').map(Number);
    if (!(lat > 24 && lat < 50 && lon > -125 && lon < -66)) return send(res, 200, JSON.stringify({ features: [] }));
    const a = { STATE: 'Illinois', STATEABBRV: 'IL', COUNTY: 'Cook', TRACTFIPS: '17031839100', NRI_VER: 'December 2025', RISK_RATNG: 'Relatively Moderate', RISK_SCORE: 78.4 };
    const codes = ['AVLN', 'CFLD', 'CWAV', 'DRGT', 'ERQK', 'HAIL', 'HWAV', 'HRCN', 'ISTM', 'IFLD', 'LNDS', 'LTNG', 'SWND', 'TRND', 'TSUN', 'VLCN', 'WFIR', 'WNTW'];
    const rated = { CWAV: ['Very High', 97.2], TRND: ['Very High', 95.1], HWAV: ['Relatively High', 88.0], IFLD: ['Relatively Moderate', 71.3], ERQK: ['Relatively Moderate', 66.0], HAIL: ['Relatively Moderate', 60.2], WNTW: ['Relatively Moderate', 58.9], ISTM: ['Relatively Low', 40.5], SWND: ['Relatively Low', 33.0], CFLD: ['Very Low', 12.0], LNDS: ['Very Low', 9.1], LTNG: ['Very Low', 7.7], HRCN: ['Very Low', 4.0] };
    for (const c of codes) {
      const [r, sc] = rated[c] ?? [c === 'TSUN' ? 'Insufficient Data' : c === 'DRGT' || c === 'WFIR' ? 'No Rating' : 'Not Applicable', null];
      a[`${c}_RISKR`] = r;
      a[`${c}_RISKS`] = sc;
    }
    return send(res, 200, JSON.stringify({ features: [{ attributes: a }] }));
  }

  if (url.pathname === '/openmeteo-aq/v1/air-quality') {
    if ((url.searchParams.get('current') ?? '').includes('us_aqi')) {
      // Air quality: moderate now, worse tomorrow afternoon.
      const time = Array.from({ length: 96 }, (_, i) => `2027-01-${String(10 + Math.floor(i / 24)).padStart(2, '0')}T${String(i % 24).padStart(2, '0')}:00`);
      return send(res, 200, JSON.stringify({
        // 10:00 now; ozone sets the index; cleanest today from 14:00 to 17:00.
        current: { time: '2027-01-10T10:00', us_aqi: 62, european_aqi: 38, pm2_5: 14.2, pm10: 21.5, ozone: 58, nitrogen_dioxide: 31.3, sulphur_dioxide: 3.2, carbon_monoxide: 210, us_aqi_pm2_5: 55, us_aqi_pm10: 20, us_aqi_ozone: 62, us_aqi_nitrogen_dioxide: 30, us_aqi_sulphur_dioxide: 3, us_aqi_carbon_monoxide: 2 },
        hourly: { time, us_aqi: time.map((_, i) => (i >= 36 && i <= 40 ? 128 : i < 24 ? (i >= 14 && i <= 16 ? 40 : 62) : 45)) },
      }));
    }
    // Four days of hourly pollen with a spring-like grass and birch pattern.
    const time = [], hourly = { birch_pollen: [], grass_pollen: [], alder_pollen: [], olive_pollen: [], mugwort_pollen: [], ragweed_pollen: [] };
    for (let h = 0; h < 96; h++) {
      const d = new Date(Date.UTC(2027, 3, 20, h));
      time.push(d.toISOString().slice(0, 16));
      const day = Math.floor(h / 24), noon = Math.max(0, Math.sin(((h % 24) / 24) * Math.PI));
      hourly.birch_pollen.push(Math.round([150, 60, 12, 4][day] * noon * 10) / 10);
      hourly.grass_pollen.push(Math.round([2, 8, 30, 70][day] * noon * 10) / 10);
      hourly.alder_pollen.push(0);
      hourly.olive_pollen.push(null);
      hourly.mugwort_pollen.push(0);
      hourly.ragweed_pollen.push(0);
    }
    return send(res, 200, JSON.stringify({ hourly: { time, ...hourly } }));
  }
  if (url.pathname === '/openmeteo/v1/archive') {
    if (url.searchParams.get('daily') === 'precipitation_sum') {
      // SYNTHETIC rain record for places without a US station: 0.05 in a day in 1991-2020, 0.08 a day since; the last 5 days not yet analysed.
      const end = Date.parse(`${url.searchParams.get('end_date')}T00:00:00Z`);
      const time = [], precipitation_sum = [];
      for (let t = Date.UTC(1991, 0, 1); t <= end; t += 86400000) {
        const iso = new Date(t).toISOString().slice(0, 10);
        time.push(iso);
        precipitation_sum.push(end - t < 5 * 86400000 ? null : Number(iso.slice(0, 4)) <= 2020 ? 0.05 : 0.08);
      }
      return send(res, 200, JSON.stringify({ daily: { time, precipitation_sum } }));
    }
    if (url.searchParams.get('daily') === 'snowfall_sum' && !url.searchParams.has('hourly')) {
      // SYNTHETIC snow record for places without a US station: 1 cm on each of 1-5 December, January and February in 1991-2020, 2 cm since; the last 5 days not yet analysed.
      const end = Date.parse(`${url.searchParams.get('end_date')}T00:00:00Z`);
      const time = [], snowfall_sum = [];
      for (let t = Date.UTC(1991, 0, 1); t <= end; t += 86400000) {
        const iso = new Date(t).toISOString().slice(0, 10);
        const snowy = ['12', '01', '02'].includes(iso.slice(5, 7)) && Number(iso.slice(8)) <= 5;
        time.push(iso);
        snowfall_sum.push(end - t < 5 * 86400000 ? null : !snowy ? 0 : Number(iso.slice(0, 4)) <= 2020 ? 1 : 2);
      }
      return send(res, 200, JSON.stringify({ daily: { time, snowfall_sum } }));
    }
    if ((url.searchParams.get('daily') ?? '').includes('sunshine_duration')) {
      // Ten years with a Mediterranean pattern: June and September best for "mild", July and August for "warm".
      const HI = [12, 13, 16, 19, 23, 25, 31, 31, 25, 20, 15, 12], WET = [8, 7, 6, 5, 4, 2, 1, 1, 3, 6, 8, 9], SUN = [4, 5, 6, 8, 9, 11, 12, 11, 9, 6, 4, 3];
      // Muggy on half the days of July and August; daylight from about 9 h in December to 15 h in June.
      const daily = { time: [], temperature_2m_max: [], temperature_2m_min: [], precipitation_sum: [], sunshine_duration: [], daylight_duration: [], dew_point_2m_mean: [] };
      for (let y = 2016; y <= 2025; y++)
        for (let mo = 0; mo < 12; mo++)
          for (let d = 1; d <= 28; d++) {
            daily.time.push(`${y}-${String(mo + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`);
            daily.temperature_2m_max.push(HI[mo]);
            daily.temperature_2m_min.push(HI[mo] - 9);
            daily.precipitation_sum.push(d <= WET[mo] ? 4 : 0);
            daily.sunshine_duration.push(SUN[mo] * 3600);
            daily.daylight_duration.push((12 - 3 * Math.cos(((mo + 0.5) / 12) * 2 * Math.PI)) * 3600);
            daily.dew_point_2m_mean.push((mo === 6 || mo === 7) && d <= 14 ? 18 : 10);
          }
      return send(res, 200, JSON.stringify({ daily }));
    }
    if (url.searchParams.get('hourly') === 'cloud_cover') {
      // Seven days a year: clear on the first three, partly cloudy on the fourth, overcast on the rest (3/1/3 of 7).
      const start = Date.parse(`${url.searchParams.get('start_date')}T00:00:00Z`);
      const time = [], cloud_cover = [];
      for (let d = 0; d < 7; d++)
        for (let h = 0; h < 24; h++) {
          time.push(new Date(start + d * 86_400_000 + h * 3_600_000).toISOString().slice(0, 16));
          cloud_cover.push(d < 3 ? 5 : d === 3 ? 50 : 95);
        }
      return send(res, 200, JSON.stringify({ hourly: { time, cloud_cover } }));
    }
    if ((url.searchParams.get('hourly') ?? '').includes('snow_depth')) {
      // Snow: on the ground in years ending in 0, 1, 3 or 9 (12 of 30), snowfall in years ending in 0 or 5.
      const d = url.searchParams.get('start_date');
      const y = Number(d.slice(0, 4));
      const white = [0, 1, 3, 9].includes(y % 10);
      const time = Array.from({ length: 24 }, (_, h) => `${d}T${String(h).padStart(2, '0')}:00`);
      return send(res, 200, JSON.stringify({ hourly: { time, snow_depth: time.map(() => (white ? 0.06 : 0.005)) }, daily: { time: [d], snowfall_sum: [y % 5 === 0 ? 1.8 : 0] } }));
    }
    // 30 years of daily minimum temperatures with a plain seasonal cycle (frosts from about November to mid-April).
    const lat = Number(url.searchParams.get('latitude') ?? 40);
    const start = Date.parse(`${url.searchParams.get('start_date')}T00:00:00Z`);
    const end = Date.parse(`${url.searchParams.get('end_date')}T00:00:00Z`);
    const time = [], tmin = [], tmax = [];
    let seed = 7;
    for (let t = start; t <= end; t += 86_400_000) {
      const d = new Date(t);
      const doy = (t - Date.UTC(d.getUTCFullYear(), 0, 1)) / 86_400_000;
      seed = (seed * 16807) % 2147483647;
      const noise = ((seed % 1000) / 1000 - 0.5) * 6;
      const season = Math.cos((2 * Math.PI * (doy - 15)) / 365.25) * (lat < 0 ? -1 : 1);
      time.push(d.toISOString().slice(0, 10));
      // A warming of about 0.3 °C per decade since 1950, so the climate-change page has something to find.
      const warming = ((d.getUTCFullYear() - 1950) * 0.03);
      tmin.push(Math.round((7 - 11 * season + noise + warming) * 10) / 10);
      tmax.push(Math.round((17 - 12 * season + noise + warming) * 10) / 10);
    }
    const wanted = url.searchParams.get('daily') ?? '';
    const daily = { time, temperature_2m_min: tmin, ...(wanted.includes('temperature_2m_max') ? { temperature_2m_max: tmax } : {}) };
    return send(res, 200, JSON.stringify({ latitude: lat, daily }));
  }
  if (url.pathname === '/style.json') {
    return send(res, 200, {
      version: 8,
      name: 'mock-plain',
      sources: {},
      layers: [{ id: 'bg', type: 'background', paint: { 'background-color': '#0f1b36' } }],
    });
  }

  let m = url.pathname.match(/^\/earthquakes\/feed\/v1\.0\/summary\/([^_]+)_(hour|day|week|month)\.geojson$/);
  if (m) {
    const [, mag, period] = m;
    const since = NOW - PERIOD_MS[period];
    let list = ALL.filter((f) => f.properties.time >= since && (f.properties.mag ?? -9) >= floorFor(mag));
    if (mag === 'significant') list = list.filter((f) => (f.properties.mag ?? 0) >= 6);
    if (url.searchParams.has('broken') || process.env.INCLUDE_BROKEN === '1') list = [...list, BROKEN];
    return send(res, 200, collection(list, 'SYNTHETIC TEST DATA (mock server), not real earthquakes'));
  }

  m = url.pathname.match(/^\/earthquakes\/feed\/v1\.0\/detail\/([A-Za-z0-9_-]+)\.geojson$/);
  if (m) {
    const f = ALL.find((x) => x.id === m[1]);
    return f ? send(res, 200, f) : send(res, 404, { error: 'not found' });
  }

  if (url.pathname === '/fdsnws/event/1/query' || url.pathname === '/fdsnws/event/1/count') {
    // Like the real service: only these sort orders are accepted.
    const ob = url.searchParams.get('orderby');
    if (ob && !['time', 'time-asc', 'magnitude', 'magnitude-asc'].includes(ob)) return send(res, 400, { error: `Bad orderby value "${ob}"` });
    const q = url.searchParams;
    const lat = Number(q.get('latitude'));
    const lon = Number(q.get('longitude'));
    const radius = Number(q.get('maxradiuskm') ?? 20001);
    const minMag = Number(q.get('minmagnitude') ?? -9);
    const start = q.get('starttime') ? Date.parse(q.get('starttime') + (q.get('starttime').endsWith('Z') ? '' : 'Z')) : 0;
    const limit = Number(q.get('limit') ?? 20000);
    let list = ALL.filter((f) => f.properties.time >= start && (f.properties.mag ?? -9) >= minMag);
    if (q.has('minfelt')) list = list.filter((f) => (f.properties.felt ?? 0) >= Number(q.get('minfelt')));
    if (Number.isFinite(lat) && Number.isFinite(lon) && q.has('latitude')) {
      list = list.filter((f) => haversine(lat, lon, f.geometry.coordinates[1], f.geometry.coordinates[0]) <= radius);
    }
    list.sort((a, b) => b.properties.time - a.properties.time);
    if (url.pathname.endsWith('/count')) {
      // SYNTHETIC history for the risk page: the mock catalogue only spans weeks, so long-period counts are fixed.
      const since = q.get('starttime') ?? '';
      if (since.startsWith('1973')) return send(res, 200, { count: 6, maxAllowed: 20000 });
      if (since.startsWith('1900')) return send(res, 200, { count: 1, maxAllowed: 20000 });
      return send(res, 200, { count: list.length, maxAllowed: 20000 });
    }
    return send(res, 200, collection(list.slice(0, limit), 'SYNTHETIC TEST DATA (mock FDSN search)'));
  }

  if (url.pathname === '/webb/feed') {
    // SYNTHETIC ESA/Webb feed: three made-up releases in the real RSS shape.
    const item = (n, title, days) => `<item><title>${title}</title><link>https://esawebb.org/images/test${n}/</link><description>&lt;p&gt;Test release ${n}: a synthetic description of a galaxy field.&lt;/p&gt;&lt;p&gt;[&lt;em&gt;Image description&lt;/em&gt;: Test picture ${n}, galaxies on black.]&lt;/p&gt;</description><pubDate>${new Date(NOW - days * 86_400_000).toUTCString()}</pubDate><enclosure length="1" type="image/jpeg" url="http://localhost:4010/webb/img/test${n}.jpg"></enclosure></item>`;
    res.writeHead(200, { 'Content-Type': 'application/rss+xml', 'Access-Control-Allow-Origin': '*' });
    return res.end(`<?xml version="1.0"?><rss version="2.0"><channel><title>Test</title>${item(1, 'Test Galaxy Field (NIRCam Image)', 2)}${item(2, 'Test Nebula (MIRI Image)', 9)}${item(3, 'Test Cluster', 16)}</channel></rss>`);
  }
  if (url.pathname === '/climate/ch4_mm_gl.csv') {
    // SYNTHETIC methane: a steady 8 ppb a year rise with a seasonal wiggle, Jan 2000 to Aug 2026, and one missing month.
    const lines = ['# SYNTHETIC test data', 'year,month,decimal,average,average_unc,trend,trend_unc'];
    for (let y = 2000; y <= 2026; y++) for (let m = 1; m <= 12; m++) {
      if (y === 2026 && m > 8) break;
      const trend = 1750 + (y - 2000 + (m - 1) / 12) * 8;
      lines.push(`${y},${m},0,${(trend + 8 * Math.cos(((m - 9) / 12) * 2 * Math.PI)).toFixed(2)},1,${trend.toFixed(2)},1`);
    }
    lines.push('2026,9,0,-9.99,-9.99,-9.99,-9.99');
    res.writeHead(200, { 'Content-Type': 'text/csv', 'Access-Control-Allow-Origin': '*' });
    return res.end(lines.join('\n') + '\n');
  }
  if (url.pathname === '/climate/co2_mm_mlo.csv') {
    // SYNTHETIC: a smooth rise with a seasonal cycle, shaped like the real record but not real values.
    const rows = ['# SYNTHETIC TEST DATA (mock server)', 'year,month,decimal date,average,deseasonalized,ndays,sdev,unc'];
    for (let y = 1958; y <= 2026; y += 1)
      for (let m = 1; m <= 12; m += 1) {
        if ((y === 1958 && m < 3) || (y === 2026 && m > 10)) continue;
        const t = y + (m - 0.5) / 12;
        const trend = 315 + 0.8 * (t - 1958) + 0.0125 * (t - 1958) ** 2;
        rows.push(
          `${y},${m},${t.toFixed(4)},${(trend + 3 * Math.sin(((m - 2) / 12) * 2 * Math.PI)).toFixed(2)},${trend.toFixed(2)},20,0.5,0.2`,
        );
      }
    res.writeHead(200, { 'content-type': 'text/csv', 'access-control-allow-origin': '*' });
    return res.end(rows.join('\n'));
  }
  if (url.pathname === '/climate/global-annual.json') {
    const data = {};
    for (let y = 1850; y <= 2025; y += 1)
      data[y] = { departure: Number((-0.25 + Math.max(0, y - 1910) * 0.011 + 0.08 * Math.sin(y)).toFixed(2)) };
    return send(res, 200, {
      description: { title: 'SYNTHETIC TEST DATA (mock server)', units: 'Degrees Celsius', base_period: '1901-2000' },
      data,
    });
  }
  if (url.pathname === '/gbif/occurrence/search') {
    // SYNTHETIC GBIF facets: two groups, two species each.
    const ck = url.searchParams.get('classKey');
    if (url.searchParams.get('mediaType') === 'StillImage') {
      // SYNTHETIC photo record: a CC BY 4.0 photo for the birds' top species; none for the insects.
      if (url.searchParams.get('speciesKey') !== '900001') return send(res, 200, { results: [] });
      return send(res, 200, {
        results: [
          {
            key: 700001,
            media: [
              {
                type: 'StillImage',
                license: 'http://creativecommons.org/licenses/by/4.0/',
                creator: 'Test Photographer',
                identifier: 'https://example.org/synthetic-bird.jpg',
              },
            ],
          },
        ],
      });
    }
    if (url.searchParams.get('facet') === 'classKey')
      return send(res, 200, {
        count: 1200,
        facets: [
          {
            field: 'CLASS_KEY',
            counts: [
              { name: '212', count: 1000 },
              { name: '216', count: 200 },
            ],
          },
        ],
      });
    const counts =
      ck === '212'
        ? [
            { name: '900001', count: 400 },
            { name: '900002', count: 250 },
          ]
        : [
            { name: '900003', count: 90 },
            { name: '900004', count: 40 },
          ];
    return send(res, 200, { count: ck === '212' ? 1000 : 200, facets: [{ field: 'SPECIES_KEY', counts }] });
  }
  if (url.pathname.startsWith('/gbif/species/')) {
    const k = url.pathname.split('/').pop();
    const names = {
      900001: ['Testus avis', 'synthetic sparrow'],
      900002: ['Mockus volans', 'Synthetic Robin'],
      900003: ['Fictus insectus', 'Synthetic Bee'],
      900004: ['Nullus nomen', null],
    };
    const [sci, vn] = names[k] ?? ['Unknown', null];
    return send(res, 200, { key: Number(k), canonicalName: sci, vernacularName: vn });
  }
  if (url.pathname === '/epic/api/natural') {
    // Recorded EPIC list (packages/core/test/recorded/epic-natural-251215.json) moved to two days ago.
    const list = JSON.parse(readFileSync(new URL('../../packages/core/test/recorded/epic-natural-251215.json', import.meta.url), 'utf8'));
    const d = new Date(NOW - 2 * 86_400_000).toISOString().slice(0, 10);
    return send(
      res,
      200,
      list.map((e) => ({ ...e, date: `${d} ${e.date.slice(11)}`, image: e.image.replace('20261215', d.replace(/-/g, '')) })),
    );
  }
  if (url.pathname.startsWith('/epic/archive/') || url.pathname.startsWith('/swpc-images/') || url.pathname.startsWith('/gbif/image/') || url.pathname.startsWith('/mars/img/') || url.pathname.startsWith('/webb/img/')) {
    // SYNTHETIC image: the labelled test tile stands in for NASA's Earth photos and NOAA's Sun images.
    res.writeHead(200, { 'content-type': 'image/jpeg', 'access-control-allow-origin': '*' });
    return res.end(readFileSync(new URL('./synthetic-tile.jpg', import.meta.url)));
  }
  if (url.pathname.startsWith('/gibs/')) {
    const night = url.pathname.match(/VIIRS_Black_Marble\/.*\/(\d+)\/(\d+)\/(\d+)\.png$/);
    if (night) {
      res.writeHead(200, { 'content-type': 'image/png', 'access-control-allow-origin': '*' });
      return res.end(nightTile(Number(night[1]), Number(night[2]), Number(night[3])));
    }
    // The base already stands for .../wmts/epsg3857/best; a second copy of that path is a bug, as on the real service (HTTP 400).
    if (url.pathname.includes('/wmts/')) { res.writeHead(400, { 'Access-Control-Allow-Origin': '*' }); return res.end('bad path'); }
    // SYNTHETIC imagery tile: the same labelled grid for every tile, so maps load without NASA.
    res.writeHead(200, { 'content-type': 'image/jpeg', 'access-control-allow-origin': '*' });
    return res.end(readFileSync(new URL('./synthetic-tile.jpg', import.meta.url)));
  }
  const fcMatch = url.pathname.match(/^\/nwps\/gauges\/([A-Za-z0-9]+)\/stageflow$/);
  if (fcMatch) {
    // SYNTHETIC forecast for the synthetic flood gauge only: 12.4 ft now, a 14.6 ft crest (moderate) in 18 hours,
    // back under flood stage (12 ft) by 42 hours. Every other gauge answers 404, as observed-only NWPS gauges do.
    if (fcMatch[1].toUpperCase() !== 'MOCK1') return send(res, 404, { code: 5, message: 'forecast not found' });
    const start = Math.floor(Date.now() / 3_600_000) * 3_600_000;
    const vals = [12.4, 13.1, 13.9, 14.6, 14.2, 13.3, 12.5, 11.8, 11.2];
    const series = (pts) => ({ issuedTime: new Date(start - 2 * 3_600_000).toISOString(), primaryName: 'Stage', primaryUnits: 'ft', secondaryName: 'Flow', secondaryUnits: 'kcfs', data: pts });
    return send(res, 200, {
      observed: series([{ validTime: new Date(start - 3_600_000).toISOString(), generatedTime: new Date(start).toISOString(), primary: 12.3, secondary: -999 }]),
      forecast: series(vals.map((v, k) => ({ validTime: new Date(start + k * 6 * 3_600_000).toISOString(), generatedTime: new Date(start - 2 * 3_600_000).toISOString(), primary: v, secondary: -999 }))),
    });
  }
  if (url.pathname === '/nwps/gauges') {
    const ymin = Number(url.searchParams.get('bbox.ymin'));
    const ny = ymin > 40 && ymin < 41;
    const g = (lid, name, lat, lon, value, cat) => ({
      lid,
      name,
      latitude: lat,
      longitude: lon,
      state: { abbreviation: 'NY' },
      status: {
        observed: { primary: value, primaryUnit: 'ft', floodCategory: cat, validTime: new Date(NOW - 20 * 60_000).toISOString() },
        forecast: { primary: -999, floodCategory: 'fcst_not_current', validTime: '0001-01-01T00:00:00Z' },
      },
    });
    return send(res, 200, {
      gauges: ny
        ? [
            g('TSTA1', 'SYNTHETIC CREEK AT TESTVILLE', 40.75, -73.95, 9.4, 'minor'),
            g('TSTB1', 'Synthetic River near Mockton', 40.65, -74.1, 3.1, 'no_flooding'),
            g('TSTC1', 'Synthetic Brook', 40.8, -74.0, 1.2, 'not_defined'),
          ]
        : [],
    });
  }
  if (url.pathname.startsWith('/nws/points/')) {
    // Only near New York is "inside the US" here, as tides are; elsewhere NWS answers 404.
    const [lat, lon] = url.pathname.slice('/nws/points/'.length).split(',').map(Number);
    if (!(Math.abs(lat - 40.7) < 0.5 && Math.abs(lon + 74.0) < 0.5))
      return send(res, 404, { title: 'Data Unavailable For Requested Point' });
    return send(res, 200, {
      properties: {
        forecast: `http://${req.headers.host}/nws/gridpoints/TST/1,1/forecast`,
        forecastHourly: `http://${req.headers.host}/nws/gridpoints/TST/1,1/forecast/hourly`,
        forecastGridData: `http://${req.headers.host}/nws/gridpoints/TST/1,1`,
        observationStations: `http://${req.headers.host}/nws/gridpoints/TST/1,1/stations`,
        gridId: 'TST',
        timeZone: 'America/New_York',
        relativeLocation: { properties: { city: 'Testville', state: 'NY' } },
      },
    });
  }
  if (url.pathname === '/nws/gridpoints/TST/1,1/forecast/hourly') {
    // SYNTHETIC: 72 hours, a daily temperature swing and a rainy afternoon tomorrow.
    const start = Math.floor(NOW / 3_600_000) * 3_600_000;
    const periods = Array.from({ length: 72 }, (_, i) => {
      const t = start + i * 3_600_000;
      const h = new Date(t).getUTCHours();
      return {
        number: i + 1, name: '', startTime: new Date(t).toISOString(), endTime: new Date(t + 3_600_000).toISOString(),
        isDaytime: h >= 12 && h < 22, temperature: Math.round(38 + 8 * Math.sin(((h - 13) / 24) * 2 * Math.PI)), temperatureUnit: 'F',
        windSpeed: '8 mph', windDirection: 'NW', shortForecast: i > 20 && i < 28 ? 'Rain' : 'Partly Cloudy (test data)',
        probabilityOfPrecipitation: { value: i > 20 && i < 28 ? 70 : 5 }, detailedForecast: '',
      };
    });
    return send(res, 200, { properties: { updateTime: new Date(NOW - 3_600_000).toISOString(), periods } });
  }
  if (url.pathname === '/nws/gridpoints/TST/1,1') {
    const start = Math.floor(NOW / 3_600_000) * 3_600_000;
    const values = Array.from({ length: 28 }, (_, i) => ({
      validTime: `${new Date(start + i * 6 * 3_600_000).toISOString().replace('.000Z', '+00:00')}/PT6H`,
      value: [10, 60, 95, 20, 5, 40, 80][i % 7],
    }));
    // Synthetic snow: a 6-hour burst of 40 mm on day two, then lighter amounts.
    const snow = Array.from({ length: 28 }, (_, i) => ({
      validTime: `${new Date(start + i * 6 * 3_600_000).toISOString().replace('.000Z', '+00:00')}/PT6H`,
      value: [0, 0, 0, 0, 0, 40, 12, 3, 0, 0][i % 10] ?? 0,
    }));
    // SYNTHETIC hourly layers for the batch 7 tools: humid afternoons, a windy evening, fog before dawn on day two.
    const hourlyLayer = (f) => ({ values: Array.from({ length: 72 }, (_, i) => ({ validTime: `${new Date(start + i * 3_600_000).toISOString().replace('.000Z', '+00:00')}/PT1H`, value: f(i) })) });
    return send(res, 200, { properties: {
      skyCover: { uom: 'wmoUnit:percent', values }, snowfallAmount: { uom: 'wmoUnit:mm', values: snow },
      apparentTemperature: { uom: 'wmoUnit:degC', ...hourlyLayer(() => -9) },
      // Real NWS grids always include hourly temperature; warm humid afternoons here (used by the wet bulb forecast).
      temperature: { uom: 'wmoUnit:degC', ...hourlyLayer((i) => 24 + 8 * Math.sin(((i - 9) / 24) * 2 * Math.PI)) },
      dewpoint: { uom: 'wmoUnit:degC', ...hourlyLayer((i) => 12 + 10 * Math.sin((i / 24) * 2 * Math.PI)) },
      relativeHumidity: { uom: 'wmoUnit:percent', ...hourlyLayer((i) => 55 + 30 * Math.cos((i / 24) * 2 * Math.PI)) },
      windSpeed: { uom: 'wmoUnit:km_h-1', ...hourlyLayer((i) => (i === 10 ? 48 : 12 + (i % 5) * 3)) },
      windGust: { uom: 'wmoUnit:km_h-1', ...hourlyLayer((i) => (i === 10 ? 80 : 25)) },
      quantitativePrecipitation: { uom: 'wmoUnit:mm', ...hourlyLayer((i) => (i > 20 && i < 28 ? 2 : 0.2)) },
      windDirection: { uom: 'wmoUnit:degree_(angle)', ...hourlyLayer((i) => (i * 15) % 360) },
      visibility: { uom: 'wmoUnit:m', ...hourlyLayer((i) => (i >= 28 && i <= 31 ? 300 : 16000)) },
    } });
  }
  if (url.pathname === '/nws/gridpoints/TST/1,1/forecast') {
    const names = ['Tonight', 'Tomorrow', 'Tomorrow Night'];
    const periods = names.map((name, i) => ({
      name,
      startTime: new Date(NOW + i * 12 * 3_600_000).toISOString(),
      endTime: new Date(NOW + (i + 1) * 12 * 3_600_000).toISOString(),
      isDaytime: i === 1,
      temperature: [31, 44, 29][i],
      temperatureUnit: 'F',
      windSpeed: '5 to 10 mph',
      windDirection: 'NW',
      shortForecast: ['SYNTHETIC Clear', 'SYNTHETIC Sunny', 'SYNTHETIC Partly Cloudy'][i],
      detailedForecast: 'SYNTHETIC test forecast.',
      probabilityOfPrecipitation: { value: [0, 10, 20][i] },
    }));
    return send(res, 200, { properties: { periods, updateTime: new Date(NOW - 3_600_000).toISOString() } });
  }
  if (url.pathname === '/functions/v1/firms') {
    // SYNTHETIC FIRMS answer in the real VIIRS CSV layout. lat 0 answers {configured:false}; south of 0° there are none.
    const lat = Number(url.searchParams.get('lat'));
    const lon = Number(url.searchParams.get('lon'));
    if (lat === 0) return send(res, 200, { configured: false });
    const head = 'latitude,longitude,bright_ti4,scan,track,acq_date,acq_time,satellite,instrument,confidence,version,bright_ti5,frp,daynight';
    const at = (hAgo) => {
      const d = new Date(NOW - hAgo * 3_600_000);
      return `${d.toISOString().slice(0, 10)},${d.toISOString().slice(11, 13)}${d.toISOString().slice(14, 16)}`;
    };
    const rows =
      lat < 0
        ? []
        : [
            // One fire about 20 km north (three pixels), one small detection about 60 km east, one low-confidence pixel (dropped).
            `${(lat + 0.18).toFixed(3)},${lon.toFixed(3)},340.2,0.4,0.37,${at(3)},N20,VIIRS,h,2.0NRT,291.1,42.5,D`,
            `${(lat + 0.185).toFixed(3)},${(lon - 0.005).toFixed(3)},331.0,0.4,0.37,${at(3)},N20,VIIRS,n,2.0NRT,290.4,14.2,D`,
            `${(lat + 0.19).toFixed(3)},${lon.toFixed(3)},329.5,0.4,0.37,${at(2)},N,VIIRS,n,2.0NRT,289.9,8.1,N`,
            `${lat.toFixed(3)},${(lon + 0.65).toFixed(3)},320.3,0.4,0.37,${at(1)},N,VIIRS,n,2.0NRT,288.0,3.3,N`,
            `${(lat + 0.01).toFixed(3)},${(lon + 0.01).toFixed(3)},310.0,0.4,0.37,${at(1)},N,VIIRS,l,2.0NRT,287.0,1.1,N`,
          ];
    return send(res, 200, { csv: { VIIRS_NOAA20_NRT: [head, ...rows].join('\n') }, box: [], fetchedAt: new Date(NOW).toISOString() });
  }
  if (url.pathname === '/functions/v1/airnow') {
    // SYNTHETIC AirNow answer, shaped like the documented latLong responses. lat 0 answers {configured:false}.
    if (Number(url.searchParams.get('lat')) === 0) return send(res, 200, { configured: false });
    return send(res, 200, {
      observations: [
        {
          DateObserved: '2026-12-17 ',
          HourObserved: 9,
          LocalTimeZone: 'EST',
          ReportingArea: 'Synthetic City',
          StateCode: 'NY',
          ParameterName: 'O3',
          AQI: 22,
          Category: { Number: 1, Name: 'Good' },
        },
        {
          DateObserved: '2026-12-17 ',
          HourObserved: 9,
          LocalTimeZone: 'EST',
          ReportingArea: 'Synthetic City',
          StateCode: 'NY',
          ParameterName: 'PM2.5',
          AQI: 112,
          Category: { Number: 3, Name: 'Unhealthy for Sensitive Groups' },
        },
      ],
      forecast: [
        {
          DateForecast: '2026-12-18 ',
          ReportingArea: 'Synthetic City',
          ParameterName: 'PM2.5',
          AQI: 85,
          Category: { Number: 2, Name: 'Moderate' },
          ActionDay: false,
        },
      ],
    });
  }
  if (url.pathname === '/nws/alerts/active' && /Air Quality/.test(url.searchParams.get('event') ?? '')) {
    return send(res, 200, {
      type: 'FeatureCollection',
      features: [
        {
          properties: {
            id: 'TEST-AQA-1',
            event: 'Air Quality Alert',
            status: 'Actual',
            severity: 'Unknown',
            senderName: 'NWS Synthetic Office',
            sent: new Date(NOW - 3_600_000).toISOString(),
            ends: new Date(NOW + 20 * 3_600_000).toISOString(),
            areaDesc: 'Synthetic County, NY',
          },
        },
      ],
    });
  }
  if (url.pathname === '/nws/alerts/active' && /Red Flag/.test(url.searchParams.get('event') ?? '')) {
    // SYNTHETIC fire weather: one Red Flag Warning in California, one Fire Weather Watch in Colorado.
    const f = (id, event, sev, area) => ({ properties: { id, event, status: 'Actual', severity: sev, senderName: 'NWS Test Office', sent: new Date(NOW - 3_600_000).toISOString(), ends: new Date(NOW + 12 * 3_600_000).toISOString(), areaDesc: area, description: 'SYNTHETIC: gusty winds and low humidity.' } });
    return send(res, 200, { type: 'FeatureCollection', features: [f('RFW-1', 'Red Flag Warning', 'Severe', 'Synthetic Mountains, CA'), f('FWW-1', 'Fire Weather Watch', 'Moderate', 'Test Plains, CO')] });
  }
  if (url.pathname === '/nws/alerts/active' && /Tsunami/.test(url.searchParams.get('event') ?? '')) {
    return send(res, 200, {
      type: 'FeatureCollection',
      features: [
        {
          properties: {
            id: 'TEST-TSU-1',
            event: 'Tsunami Advisory',
            status: 'Actual',
            severity: 'Moderate',
            senderName: 'NWS National Tsunami Warning Center',
            sent: new Date(NOW - 900_000).toISOString(),
            expires: new Date(NOW + 7_200_000).toISOString(),
            areaDesc: 'Synthetic Coast, AK',
          },
        },
      ],
    });
  }
  if (url.pathname === '/nws/alerts/active' && url.searchParams.get('event')) {
    return send(res, 200, {
      type: 'FeatureCollection',
      features: [
        {
          properties: {
            id: 'TEST-TOR-1',
            event: 'Tornado Warning',
            status: 'Actual',
            severity: 'Extreme',
            senderName: 'NWS Test Office',
            sent: new Date(NOW - 600_000).toISOString(),
            ends: new Date(NOW + 1_800_000).toISOString(),
            areaDesc: 'Synthetic County, OK',
          },
        },
        {
          properties: {
            id: 'TEST-TOA-1',
            event: 'Tornado Watch',
            status: 'Actual',
            severity: 'Severe',
            senderName: 'NWS Storm Prediction Center',
            sent: new Date(NOW - 3_600_000).toISOString(),
            areaDesc: 'Parts of OK and KS',
          },
        },
      ],
    });
  }
  if (url.pathname === '/spc/today.csv' || url.pathname === '/spc/yesterday.csv') {
    const today = url.pathname.endsWith('today.csv');
    const rows = ['Time,F_Scale,Location,County,State,Lat,Lon,Comments'];
    if (today) rows.push('1830,UNK,2 N Synthetic,Test,OK,35.5,-97.5,SYNTHETIC tornado report. (OUN)');
    rows.push(
      'Time,Speed,Location,County,State,Lat,Lon,Comments',
      '1900,70,Mockton,Test,KS,37.7,-97.3,SYNTHETIC wind report. (ICT)',
      'Time,Size,Location,County,State,Lat,Lon,Comments',
      '1915,175,Fakeville,Test,TX,33.2,-97.1,SYNTHETIC hail report. (FWD)',
    );
    res.writeHead(200, { 'content-type': 'text/csv', 'access-control-allow-origin': '*' });
    return res.end(rows.join('\n') + '\n');
  }
  if (url.pathname === '/nws/alerts/active') {
    const [lat, lon] = (url.searchParams.get('point') ?? '0,0').split(',').map(Number);
    const ny = Math.abs(lat - 40.7) < 0.5 && Math.abs(lon + 74.0) < 0.5;
    return send(res, 200, {
      type: 'FeatureCollection',
      features: ny
        ? [
            {
              properties: {
                id: 'TEST-ALERT-1',
                event: 'Wind Advisory',
                status: 'Actual',
                severity: 'Moderate',
                senderName: 'NWS Test Office',
                sent: new Date(NOW - 3_600_000).toISOString(),
                ends: new Date(NOW + 6 * 3_600_000).toISOString(),
                areaDesc: 'Test County',
                description: 'SYNTHETIC: west winds 25 to 35 mph with gusts up to 50 mph.',
                instruction: 'SYNTHETIC: secure outdoor objects.',
              },
            },
          ]
        : [],
    });
  }
  // Batch 1 stand-ins: NOAA radar (WMS), sea level rise tiles, USGS elevation, NOAA normals, and our lookups.
  if (url.pathname.startsWith('/radar/')) {
    if (url.searchParams.get('REQUEST') === 'GetCapabilities') {
      const times = Array.from({ length: 31 }, (_, i) => new Date(Math.floor(NOW / 120_000) * 120_000 - (30 - i) * 120_000).toISOString());
      res.writeHead(200, { 'Content-Type': 'text/xml', 'Access-Control-Allow-Origin': '*' });
      return res.end(`<WMS_Capabilities><Layer><Dimension name="time" units="ISO8601">${times.join(',')}</Dimension></Layer></WMS_Capabilities>`);
    }
    return sendPng(res);
  }
  if (url.pathname.startsWith('/slr/')) return sendPng(res);
  if (url.pathname === '/epqs/json') return send(res, 200, { location: { x: Number(url.searchParams.get('x')), y: Number(url.searchParams.get('y')) }, value: 412.6, resolution: 1 });
  if (url.pathname === '/ncei') {
    const ids = (url.searchParams.get('stations') ?? '').split(',').filter(Boolean);
    return send(res, 200, ids.slice(0, 3).map((id, i) => ({ STATION: id, NAME: ['TESTVILLE AP, TS US', 'MOCK RIVER 2 SW, TS US', 'FIXTURE HILL, TS US'][i], 'ANN-TMIN-PRBLST-T32FP10': ` 04/0${5 + i}`, 'ANN-TMIN-PRBLST-T32FP50': ` 03/2${2 + i}`, 'ANN-TMIN-PRBLST-T32FP90': ' 03/08', 'ANN-TMIN-PRBFST-T32FP10': ' 10/30', 'ANN-TMIN-PRBFST-T32FP50': ` 11/1${5 - i}`, 'ANN-TMIN-PRBFST-T32FP90': ' 11/01', 'ANN-TMIN-PRBGSL-T32FP50': ` ${238 - i * 6}.0`, 'ANN-TMIN-PRBLST-T28FP50': ' 03/05', 'ANN-TMIN-PRBFST-T28FP50': ' 11/30' })));
  }
  if (url.pathname === '/rest/v1/rpc/normals_stations_near') return send(res, 200, [['USW90000001', 'Testville Ap', 4], ['USC90000002', 'Mock River 2 Sw', 9], ['USC90000003', 'Fixture Hill', 15]].map(([id, name, km]) => ({ id, name, state: 'TS', lat: 0, lon: 0, km })));
  if (url.pathname === '/rest/v1/rpc/hardiness_at') return send(res, 200, [{ zip: '90001', zone: '7a', trange: '0 to 5', km: 2 }]);
  if (url.pathname === '/rest/v1/rpc/hardiness_for_zip') return send(res, 200, [{ zip: '90002', zone: '9b', trange: '25 to 30' }]);
  if (url.pathname === '/usgsstat/') {
    // SYNTHETIC daily flow percentiles for the three test gauges, the same every day of the year:
    // 90000001 runs above normal (4560 > p75), 90000002 much below (81.7 < p10), 90000003 normal.
    const pct = { '90000001': [1500, 2000, 3000, 4000, 5000], '90000002': [100, 150, 200, 300, 400], '90000003': [400, 600, 900, 1200, 1500] };
    const head = 'agency_cd\tsite_no\tparameter_cd\tts_id\tloc_web_ds\tmonth_nu\tday_nu\tbegin_yr\tend_yr\tcount_nu\tp10_va\tp25_va\tp50_va\tp75_va\tp90_va\n5s\t15s\t5s\t10n\t15s\t3n\t3n\t6n\t6n\t8n\t12s\t12s\t12s\t12s\t12s\n';
    const rows = [];
    for (const site of (url.searchParams.get('sites') ?? '').split(',')) {
      const p = pct[site]; if (!p) continue;
      for (let m = 1; m <= 12; m++) for (let d = 1; d <= 31; d++) rows.push(['USGS', site, '00060', '1', '', m, d, 1950, 2026, 77, ...p].join('\t'));
    }
    res.writeHead(200, { 'content-type': 'text/plain', 'access-control-allow-origin': '*' });
    return res.end('# SYNTHETIC test statistics\n' + head + rows.join('\n') + '\n');
  }
  if (url.pathname.startsWith('/usgswater/collections/')) {
    const bbox = (url.searchParams.get('bbox') ?? '-77.3,38.7,-76.8,39.1').split(',').map(Number);
    const cx = (bbox[0] + bbox[2]) / 2;
    const cy = (bbox[1] + bbox[3]) / 2;
    const sites = [
      ['USGS-90000001', 'TEST RIVER NEAR SAMPLETOWN, TS', 0.05, 0.03, 4560, 6.12],
      ['USGS-90000002', 'MOCK CREEK AT FIXTURE BRIDGE, TS', -0.08, 0.06, 81.7, 2.4],
      ['USGS-90000003', 'PLACEHOLDER RUN ABOVE DAM, TS', 0.12, -0.1, 950, 11.85],
    ];
    const t = new Date(NOW - 20 * 60_000).toISOString().replace('.000Z', '+00:00');
    if (url.pathname.endsWith('/monitoring-locations/items'))
      return send(res, 200, { type: 'FeatureCollection', features: sites.map(([id, name, dx, dy]) => ({ type: 'Feature', id, properties: { monitoring_location_name: name, state_name: 'Testland' }, geometry: { type: 'Point', coordinates: [cx + dx, cy + dy] } })) });
    if (url.pathname.endsWith('/latest-continuous/items')) {
      const pc = url.searchParams.get('parameter_code');
      return send(res, 200, { type: 'FeatureCollection', features: sites.map(([id, , dx, dy, q, h]) => ({ type: 'Feature', properties: { monitoring_location_id: id, parameter_code: pc, time: t, value: String(pc === '00060' ? q : h), unit_of_measure: pc === '00060' ? 'ft^3/s' : 'ft' }, geometry: { type: 'Point', coordinates: [cx + dx, cy + dy] } })) });
    }
    if (url.pathname.endsWith('/continuous/items'))
      return send(res, 200, { type: 'FeatureCollection', features: Array.from({ length: 7 * 24 }, (_, i) => ({ type: 'Feature', properties: { time: new Date(NOW - (7 * 24 - i) * 3_600_000).toISOString(), value: String(4000 + 800 * Math.sin(i / 20)) } })) });
  }
  if (url.pathname === '/rest/v1/rpc/hurricanes_near') {
    // Synthetic storms (names marked) for any place; one per category plus a post-tropical remnant.
    const rows = [
      ['TESTSTORM A', 2024, 'HU', 120, 45, 140],
      ['TESTSTORM B', 2017, 'HU', 90, 80, 150],
      ['TESTSTORM C', 2005, 'TS', 50, 30, 110],
      ['TESTSTORM D', 1992, 'HU', 145, 60, 150],
      ['TESTSTORM E', 1965, 'HU', 70, 100, 85],
      ['TESTSTORM F', 1938, 'EX', 60, 20, 100],
      ['UNNAMED', 1900, 'TS', 40, 120, 70],
    ].map(([name, year, status, w, km, peak], i) => ({
      id: `AL${String(i + 1).padStart(2, '0')}${year}`, name: name === 'UNNAMED' ? 'Unnamed' : name, year, basin: 'AL',
      max_wind_kt: peak, closest_km: km, wind_at_closest_kt: w, closest_at: `${year}-09-1${i}T12:00:00Z`, status,
    }));
    return send(res, 200, rows);
  }
  if (url.pathname === '/rest/v1/rpc/tide_stations_near') {
    // A station only near New York, so inland and foreign places get none (as in production).
    let raw = '';
    req.on('data', (c) => (raw += c));
    req.on('end', () => {
      let b = {};
      try {
        b = JSON.parse(raw);
      } catch {}
      const nearNy = Math.abs((b.p_lat ?? 0) - 40.7) < 0.5 && Math.abs((b.p_lon ?? 0) + 74.0) < 0.5;
      send(
        res,
        200,
        nearNy
          ? [{ id: '9900001', name: 'TEST HARBOR (synthetic)', state: 'NY', lat: 40.7, lon: -74.01, reference: true, distance_km: 1.5 }]
          : [],
      );
    });
    return;
  }
  // Batch 11 stand-ins (SYNTHETIC): GOES X-rays (an M2 flare 3 hours ago, C-class now), SATCAT, Mars raw images.
  if (url.pathname === '/json/goes/primary/xrays-6-hour.json') {
    const rows = [];
    for (let i = 360; i >= 0; i--) {
      const t = new Date(NOW - i * 60_000).toISOString().replace('.000Z', 'Z');
      const flux = i === 180 ? 2.1e-5 : 3.2e-6;
      rows.push({ time_tag: t, satellite: 18, flux, energy: '0.1-0.8nm' }, { time_tag: t, satellite: 18, flux: flux / 10, energy: '0.05-0.4nm' });
    }
    return send(res, 200, rows);
  }
  if (url.pathname === '/celestrak/satcat/records.php') {
    const name = (url.searchParams.get('NAME') ?? '').toUpperCase();
    const cat = url.searchParams.get('CATNR');
    const all = [
      { OBJECT_NAME: 'HST', OBJECT_ID: '1990-037B', NORAD_CAT_ID: 20580, OBJECT_TYPE: 'PAY', OPS_STATUS_CODE: '+', OWNER: 'US', LAUNCH_DATE: '1990-04-24', DECAY_DATE: '', PERIOD: 95.2, INCLINATION: 28.5, APOGEE: 520, PERIGEE: 510 },
      { OBJECT_NAME: 'ISS (ZARYA)', OBJECT_ID: '1998-067A', NORAD_CAT_ID: 25544, OBJECT_TYPE: 'PAY', OPS_STATUS_CODE: '+', OWNER: 'ISS', LAUNCH_DATE: '1998-11-20', DECAY_DATE: '', PERIOD: 92.9, INCLINATION: 51.6, APOGEE: 422, PERIGEE: 415 },
      { OBJECT_NAME: 'SL-1 R/B', OBJECT_ID: '1957-001A', NORAD_CAT_ID: 1, OBJECT_TYPE: 'R/B', OPS_STATUS_CODE: 'D', OWNER: 'CIS', LAUNCH_DATE: '1957-10-04', DECAY_DATE: '1957-12-01', PERIOD: 96.2, INCLINATION: 65.1, APOGEE: 938, PERIGEE: 214 },
    ];
    const hits = all.filter((r) => (cat && String(r.NORAD_CAT_ID) === cat) || (name && r.OBJECT_NAME.includes(name)));
    if (!hits.length) { res.writeHead(200, { 'Content-Type': 'text/plain', 'Access-Control-Allow-Origin': '*' }); return res.end('No SATCAT records found'); }
    return send(res, 200, hits);
  }
  if (url.pathname === '/mars/rss/api/') {
    const images = Array.from({ length: 6 }, (_, i) => ({ sol: 2077 - i, date_taken_utc: new Date(NOW - (i + 1) * 86_400_000).toISOString().slice(0, 19), camera: { instrument: 'NAVCAM_LEFT' }, link: 'https://mars.nasa.gov/mars2020/multimedia/raw-images/', image_files: { small: `http://localhost:4010/mars/img/p-${i}.jpg`, large: `http://localhost:4010/mars/img/p-${i}.jpg` } }));
    return send(res, 200, { images });
  }
  if (url.pathname === '/mars/api/v1/raw_image_items/') {
    return send(res, 200, { items: Array.from({ length: 4 }, (_, i) => ({ sol: 5112 - i, instrument: 'MAST_RIGHT', date_taken: new Date(NOW - (i + 1) * 86_400_000).toISOString(), https_url: `http://localhost:4010/mars/img/c-${i}.jpg`, link: null })) });
  }
  // Batch 7 stand-ins (SYNTHETIC): NWS stations and observations, USGS design values, TIGERweb county, OpenFEMA.
  if (url.pathname === '/nws/gridpoints/TST/1,1/stations') {
    return send(res, 200, { features: [{ properties: { stationIdentifier: 'KTST', name: 'Testville Airport' }, geometry: { type: 'Point', coordinates: [-74.05, 40.75] } }] });
  }
  if (url.pathname === '/nws/stations/KTST/observations') {
    const features = Array.from({ length: 72 }, (_, i) => {
      const t = NOW - i * 3_600_000;
      return { properties: { timestamp: new Date(t).toISOString(), textDescription: i === 0 ? 'Mostly Cloudy' : 'Clear', temperature: { value: 8 }, dewpoint: { value: 7 }, relativeHumidity: { value: 93 },
        seaLevelPressure: { value: 101800 - (72 - i) * 0 + i * 40 }, barometricPressure: { value: 101500 }, windSpeed: { value: 14 }, windGust: { value: null }, windDirection: { value: 220 }, visibility: { value: 2400 } } };
    });
    return send(res, 200, { features });
  }
  if (url.pathname === '/ws/designmaps/nehrp-2020.json') return send(res, 200, { response: { data: { pgam: 0.62, sdc: 'D', ss: 1.5, s1: 0.6 } } });
  if (url.pathname === '/tigerweb/TIGERweb/State_County/MapServer/1/query') return send(res, 200, { features: [{ attributes: { GEOID: '36061', NAME: 'Test County' } }] });
  if (url.pathname === '/fema/api/open/v2/DisasterDeclarationsSummaries') {
    const d = (n, type, incident, title, date, ia) => ({ disasterNumber: n, declarationType: type, incidentType: incident, declarationTitle: title, declarationDate: `${date}T00:00:00.000Z`, ihProgramDeclared: ia, iaProgramDeclared: false, paProgramDeclared: true, hmProgramDeclared: true });
    return send(res, 200, { DisasterDeclarationsSummaries: [d(4615, 'DR', 'Hurricane', 'REMNANTS OF HURRICANE IDA', '2021-09-05', true), d(4615, 'DR', 'Hurricane', 'REMNANTS OF HURRICANE IDA', '2021-09-05', true), d(4480, 'DR', 'Biological', 'COVID-19 PANDEMIC', '2020-03-20', true), d(3434, 'EM', 'Snowstorm', 'SNOWSTORM', '2016-01-23', false), d(1391, 'DR', 'Fire', 'WORLD TRADE CENTER', '2001-09-11', true)] });
  }
  // Batch 6 stand-ins: Macrostrat, PBDB and NLDI (SYNTHETIC).
  if (url.pathname === '/macrostrat/geologic_units/map') {
    return send(res, 200, { success: { v: 2, license: 'CC-BY 4.0', data: [
      { name: 'Testland Schist', lith: 'schist, gneiss', descrip: 'Gray mica schist with garnet.', b_age: 470, t_age: 443, b_int_name: 'Ordovician', t_int_name: 'Ordovician', best_int_name: 'Ordovician', color: '#8a6fb0' },
      { name: 'Testland Schist', lith: 'schist', descrip: '', b_age: 470, t_age: 443, color: '#8a6fb0' },
      { name: 'Metamorphic rocks, undivided', lith: 'metamorphic', descrip: '', b_age: 541, t_age: 252, b_int_name: 'Paleozoic', t_int_name: 'Paleozoic', color: '#999999' },
    ] } });
  }
  if (url.pathname === '/pbdb/occs/list.json') {
    const lat = (Number(url.searchParams.get('latmin')) + Number(url.searchParams.get('latmax'))) / 2;
    const lon = (Number(url.searchParams.get('lngmin')) + Number(url.searchParams.get('lngmax'))) / 2;
    const taxa = [['Nucula', 'Mollusca', 'Bivalvia', 'Maastrichtian', 72.2, 66], ['Exogyra', 'Mollusca', 'Bivalvia', 'Campanian', 83.6, 72.1], ['Isotelus', 'Arthropoda', 'Trilobita', 'Katian', 453, 445], ['Otodus', 'Chordata', 'Chondrichthyes', 'Lutetian', 47.8, 41.2]];
    return send(res, 200, { records: Array.from({ length: 40 }, (_, i) => { const t = taxa[i % 4]; return { tna: t[0], phl: t[1], cll: t[2], oei: t[3], eag: t[4], lag: t[5], lat: String(lat + (i % 7) * 0.05), lng: String(lon - (i % 5) * 0.05) }; }) });
  }
  if (url.pathname === '/nldi/linked-data/comid/position') {
    return send(res, 200, { type: 'FeatureCollection', features: [{ type: 'Feature', properties: { identifier: '123456', comid: 123456 }, geometry: { type: 'LineString', coordinates: [[-74, 40.7], [-74.01, 40.69]] } }] });
  }
  if (url.pathname === '/nldi/linked-data/comid/123456/navigation/DM/flowlines') {
    const line = Array.from({ length: 60 }, (_, i) => [-89.4 + i * 0.006, 43.07 - i * 0.23]);
    return send(res, 200, { type: 'FeatureCollection', features: [{ type: 'Feature', geometry: { type: 'LineString', coordinates: line } }] });
  }
  if (url.pathname === '/nldi/linked-data/comid/123456/navigation/DM/nwissite') {
    const site = (name, i) => ({ type: 'Feature', properties: { name }, geometry: { type: 'Point', coordinates: [-89.4 + i * 0.006, 43.07 - i * 0.23] } });
    return send(res, 200, { type: 'FeatureCollection', features: [site('MISSISSIPPI RIVER AT MEMPHIS, TN', 40), site('YAHARA RIVER NEAR FULTON, WI', 2), site('ROCK RIVER AT DIXON, IL', 8), site('MISS. R. @ MI 96', 55), site('LAKE KEGONSA OUTLET', 1)] });
  }
  // Batch 5 stand-in: CelesTrak "visual" group, reusing the station elements (SYNTHETIC copy).
  if (url.pathname === '/celestrak/NORAD/elements/gp.php') return send(res, 200, GP);
  // Batch 4 stand-ins: SWPC solar cycle files (SYNTHETIC: a smooth cycle peaking in late 2024).
  if (url.pathname === '/json/solar-cycle/observed-solar-cycle-indices.json') {
    const out = []; const end = new Date(NOW);
    for (let y = 2000; y <= end.getUTCFullYear(); y++)
      for (let m = 1; m <= 12; m++) {
        if (y === end.getUTCFullYear() && m >= end.getUTCMonth() + 1) break;
        const t = y + (m - 0.5) / 12;
        const ssn = Math.max(2, 150 * Math.sin(((t - 2019.9) / 11) * Math.PI) ** 2 * (t > 2019.9 && t < 2030.9 ? 1 : 0.6));
        const smooth = (y * 12 + m) <= (end.getUTCFullYear() * 12 + end.getUTCMonth() + 1 - 7);
        out.push({ 'time-tag': `${y}-${String(m).padStart(2, '0')}`, ssn: Math.round(ssn * 10) / 10, smoothed_ssn: smooth ? Math.round(ssn * 9) / 10 : -1, 'f10.7': Math.round(70 + ssn * 0.9) });
      }
    return send(res, 200, out);
  }
  if (url.pathname === '/json/solar-cycle/predicted-solar-cycle.json') {
    const out = []; const d = new Date(NOW);
    for (let i = 0; i < 48; i++) {
      const dt = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + i, 15));
      const v = Math.max(5, 90 - i * 1.8);
      out.push({ 'time-tag': dt.toISOString().slice(0, 7), predicted_ssn: v, high_ssn: v + 10, low_ssn: Math.max(0, v - 10) });
    }
    return send(res, 200, out);
  }
  // Batch 3 stand-ins: NOAA ACIS station data, NWS HeatRisk and CPC drought outlook (all SYNTHETIC).
  if (url.pathname === '/acis/MultiStnData') {
    const p = JSON.parse(url.searchParams.get('params') ?? '{}');
    const [w, s0, e, n] = String(p.bbox).split(',').map(Number);
    const lat = (s0 + n) / 2, lon = (w + e) / 2;
    const days = Math.round((Date.parse(p.edate) - Date.parse(p.sdate)) / 86_400_000) + 1;
    // Only near New York, like the real network's US-only coverage for the tests' foreign cities.
    if (Math.abs(lat - 40.7) > 2 || Math.abs(lon + 74) > 2) return send(res, 200, { data: [] });
    // One value per requested element: rain (or snow) first, then snow depth when asked for.
    const nElems = Array.isArray(p.elems) ? p.elems.length : 1;
    const row = (v, depth) => (nElems > 1 ? [v, depth] : [v]);
    return send(res, 200, { data: [
      { meta: { uid: 1, name: 'MOCK GAPPY STATION', ll: [lon + 0.01, lat + 0.01] }, data: Array.from({ length: days }, (_, i) => row(i % 3 ? 'M' : '0.10', 'M')) },
      { meta: { uid: 2, name: 'TESTVILLE INTL AP', ll: [lon + 0.1, lat + 0.05], valid_daterange: [['1871-01-01', p.edate]] }, data: Array.from({ length: days }, () => row('0.05', '3')) },
      // A second full reporter north-east of the airport, for the nearby-gauge lists (not a long-record station).
      { meta: { uid: 3, name: 'SAMPLETOWN 2.1 NE', ll: [lon + 0.25, lat + 0.2] }, data: Array.from({ length: days }, (_, i) => row(i === days - 1 ? 'M' : '0.20', '4')) },
    ] });
  }
  if (url.pathname === '/acis/StnData') {
    const p = JSON.parse(url.searchParams.get('params') ?? '{}');
    if (Array.isArray(p.elems?.[0]?.interval)) {
      // Same calendar date every year since 1871 (SYNTHETIC): a warm 2015, a cold 1880, a snowy 1947.
      const [, mm, dd] = p.sdate.split('-');
      const rows = [];
      for (let y = 1871; y <= new Date(NOW).getUTCFullYear(); y++)
        rows.push([`${y}-${mm}-${dd}`, String(y === 2015 ? 71 : 40 + (y % 7)), String(y === 1880 ? -2 : 28 + (y % 5)), y === 1990 ? '2.41' : 'T', y === 1947 ? '14.2' : '0.0', '44', '31']);
      return send(res, 200, { meta: { uid: p.uid, name: 'TESTVILLE INTL AP' }, data: rows });
    }
    if (p.elems?.[0]?.interval === 'mly' && p.elems.length === 2) {
      // Whole record, monthly mean temperature and rain (SYNTHETIC): every year since 1871 cooler than this one, 1900 the wettest.
      const nowD = new Date(NOW); const end = Number(p.edate.slice(0, 4)); const rows = [];
      for (let y = Math.max(1871, Number(p.sdate.slice(0, 4))); y <= end; y++)
        for (let m = 1; m <= 12; m++) {
          const future = y === nowD.getUTCFullYear() && m > nowD.getUTCMonth();
          const n = 33 + 22 * Math.sin(((m - 4) / 12) * 2 * Math.PI) + 22;
          rows.push([`${y}-${String(m).padStart(2, '0')}`, future ? 'M' : (n - 3 + (y - 1871) * 0.01).toFixed(2), future ? 'M' : y === 1900 ? '9.00' : '3.50']);
        }
      return send(res, 200, { meta: { uid: p.uid, name: 'TESTVILLE INTL AP' }, data: rows });
    }
    if (p.elems?.[0]?.interval === 'mly') {
      const y = Number(p.sdate.slice(0, 4)); const nowD = new Date(NOW);
      const rows = [];
      for (let m = 1; m <= 12; m++) {
        const future = y === nowD.getUTCFullYear() && m > nowD.getUTCMonth() + 1;
        const n = 33 + 22 * Math.sin(((m - 4) / 12) * 2 * Math.PI) + 22;
        rows.push([`${y}-${String(m).padStart(2, '0')}`, future ? 'M' : (n + (m % 3) - 0.5).toFixed(2), n.toFixed(2), (n + 9).toFixed(1), (n - 8).toFixed(1), future ? 'M' : (3 + (m % 4) * 0.5).toFixed(2), '3.80', m < 4 || m > 11 ? '7.5' : '0.0']);
      }
      return send(res, 200, { meta: { uid: p.uid, name: 'TESTVILLE INTL AP' }, data: rows });
    }
    if (p.elems?.[0]?.name === 'maxt' && p.elems?.[0]?.interval === 'dly' && p.elems.length === 4) {
      // Daily high, low and their normals for growing degree days (SYNTHETIC): a sine-wave year peaking in late July, 2 °F warmer than normal.
      const rows = [];
      for (let t = Date.parse(p.sdate); t <= Date.parse(p.edate); t += 86_400_000) {
        const d = new Date(t);
        const doy = (t - Date.UTC(d.getUTCFullYear(), 0, 1)) / 86_400_000;
        const nh = 62 + 24 * Math.sin(((doy - 110) / 365) * 2 * Math.PI), nl = nh - 18;
        const today = t > NOW - 86_400_000;
        rows.push([d.toISOString().slice(0, 10), today ? 'M' : (nh + 2).toFixed(0), today ? 'M' : (nl + 2).toFixed(0), nh.toFixed(1), nl.toFixed(1)]);
      }
      return send(res, 200, { meta: { uid: p.uid, name: 'TESTVILLE INTL AP' }, data: rows });
    }
    const rows = [];
    for (let t = Date.parse(p.sdate); t <= Date.parse(p.edate); t += 86_400_000) {
      const d = new Date(t); const k = d.getUTCDate();
      const today = t > NOW - 86_400_000;
      rows.push([d.toISOString().slice(0, 10), today ? 'M' : k % 5 === 0 ? '0.50' : k % 7 === 0 ? 'T' : '0.00', '0.12', today ? 'M' : k === 10 ? '6.0' : '0.0', today ? 'M' : '3', '0.3']);
    }
    return send(res, 200, { meta: { uid: p.uid, name: 'TESTVILLE INTL AP' }, data: rows });
  }
  if (url.pathname === '/noaamaps/experimental/rest/services/NWS_HeatRisk/ImageServer/identify') {
    const g = JSON.parse(url.searchParams.get('geometry') ?? '{}');
    if (g.y < 24 || g.y > 50 || g.x < -125 || g.x > -66) return send(res, 200, { value: 'NoData', properties: {}, catalogItems: { features: [] } });
    const day0 = Date.UTC(new Date(NOW).getUTCFullYear(), new Date(NOW).getUTCMonth(), new Date(NOW).getUTCDate(), 12);
    const levels = [0, 1, 2, 0, 0, 3, 0];
    // Real responses list catalog items out of order; so does this one.
    const order = [3, 0, 4, 1, 5, 2, 6];
    return send(res, 200, { value: '0', properties: { Values: order.map((i) => String(levels[i])) }, catalogItems: { features: order.map((i) => ({ attributes: { idp_validtime: day0 + i * 86_400_000 } })) } });
  }
  if (url.pathname === '/noaamaps/vector/rest/services/outlooks/cpc_drought_outlk/MapServer/identify') {
    return send(res, 200, { results: [
      { layerId: 1, layerName: 'Monthly Drought Outlook For US and Puerto Rico', attributes: { Outlook: 'Persistence', 'Forecast Date': '11/30/2026', Target: 'Dec 2026' } },
      { layerId: 4, layerName: 'Seasonal Drought Outlook For US and Puerto Rico', attributes: { Outlook: 'Improvement', 'Forecast Date': '12/17/2026', Target: 'March 31' } },
    ] });
  }
  // Batch 2 stand-ins: EarthScope station list and miniSEED, and Great Lakes monthly means.
  if (url.pathname === '/iris/fdsnws/station/1/query') {
    res.writeHead(200, { 'Content-Type': 'text/plain', 'Access-Control-Allow-Origin': '*' });
    return res.end(['#Network | Station | Location | Channel | Latitude | Longitude', 'XX|TST1|00|LHZ|41.0|-74.5|100|0|0|-90|Test sensor|1|1|m/s|1|2020-01-01T00:00:00|', 'XX|TST2||LHZ|42.0|-72.0|100|0|0|-90|Test sensor|1|1|m/s|1|2020-01-01T00:00:00|'].join('\n'));
  }
  if (url.pathname === '/iris/fdsnws/dataselect/1/query') {
    // SYNTHETIC: the ObsPy-written Steim-2 test file, re-stamped to start at the requested time.
    const buf = Buffer.from(MSEED);
    let t = Date.parse(url.searchParams.get('starttime') + 'Z');
    for (let pos = 0; pos + 512 <= buf.length; pos += 512) {
      const d = new Date(t);
      const doy = Math.floor((t - Date.UTC(d.getUTCFullYear(), 0, 1)) / 86_400_000) + 1;
      buf.writeUInt16BE(d.getUTCFullYear(), pos + 20); buf.writeUInt16BE(doy, pos + 22);
      buf[pos + 24] = d.getUTCHours(); buf[pos + 25] = d.getUTCMinutes(); buf[pos + 26] = d.getUTCSeconds(); buf.writeUInt16BE(0, pos + 28);
      t += buf.readUInt16BE(pos + 30) * 1000;
    }
    res.writeHead(200, { 'Content-Type': 'application/vnd.fdsn.mseed', 'Access-Control-Allow-Origin': '*' });
    return res.end(buf);
  }
  if (url.pathname === '/coops/datagetter' && url.searchParams.get('product') === 'monthly_mean' && url.searchParams.get('datum') === 'MSL') {
    // SYNTHETIC monthly mean sea level at a coastal gauge: 0.012 ft a year of rise since 1900 plus a seasonal swing, ending last month.
    const end = new Date(NOW); const data = [];
    for (let y = 1900; y <= end.getUTCFullYear(); y++)
      for (let m = 1; m <= 12; m++) {
        if (y === end.getUTCFullYear() && m >= end.getUTCMonth() + 1) break;
        data.push({ year: String(y), month: String(m), MSL: (-1.5 + 0.012 * (y - 1900) + 0.25 * Math.sin(((m - 3) / 12) * 2 * Math.PI)).toFixed(3) });
      }
    return send(res, 200, { metadata: { id: url.searchParams.get('station'), name: 'Test gauge' }, data });
  }
  if (url.pathname === '/coops/datagetter' && url.searchParams.get('product') === 'monthly_mean') {
    // SYNTHETIC monthly lake levels: a seasonal swing on a slow wave, ending last month.
    const base = { '9099064': 601.5, '9075014': 578.5, '9063063': 571.0, '9052030': 245.0 }[url.searchParams.get('station')] ?? 580;
    const end = new Date(NOW); const data = [];
    for (let y = 1991; y <= end.getUTCFullYear(); y++)
      for (let m = 1; m <= 12; m++) {
        if (y === end.getUTCFullYear() && m >= end.getUTCMonth() + 1) break;
        data.push({ year: String(y), month: String(m), MSL: (base + 0.6 * Math.sin(((m - 4) / 12) * 2 * Math.PI) + 1.2 * Math.sin((y - 1991) / 4)).toFixed(3) });
      }
    return send(res, 200, { metadata: { id: url.searchParams.get('station'), name: 'Test gauge' }, data });
  }
  if (url.pathname === '/coops/datagetter') {
    // SYNTHETIC semidiurnal tide: highs and lows every ~6h12m around the current time.
    if (url.searchParams.get('interval') === '30') {
      const curve = [];
      const start = NOW - 6 * 3_600_000;
      for (let i = 0; i < 156; i += 1) {
        const t = new Date(start + i * 30 * 60_000);
        const phase = ((t.getTime() - (NOW - 12 * 3_600_000 + 37 * 60_000)) / (744 * 60_000)) * 2 * Math.PI;
        curve.push({ t: t.toISOString().slice(0, 16).replace('T', ' '), v: (0.825 + 0.575 * Math.cos(phase)).toFixed(3) });
      }
      return send(res, 200, { predictions: curve });
    }
    const preds = [];
    const start = NOW - 12 * 3_600_000;
    for (let i = 0; i < 14; i += 1) {
      const t = new Date(start + i * 372 * 60_000 + 37 * 60_000);
      preds.push({ t: t.toISOString().slice(0, 16).replace('T', ' '), v: (i % 2 ? 0.25 : 1.4).toFixed(3), type: i % 2 ? 'L' : 'H' });
    }
    return send(res, 200, { predictions: preds });
  }
  if (url.pathname === '/rest/v1/rpc/aurora_at') {
    let raw = '';
    req.on('data', (c) => (raw += c));
    req.on('end', () => {
      let lat = 0;
      try {
        lat = Number(JSON.parse(raw).p_lat) || 0;
      } catch {}
      const chance = Math.max(0, Math.min(60, Math.round((Math.abs(lat) - 55) * 3)));
      send(res, 200, {
        chance,
        polewardMax: Math.min(70, chance + 12),
        observationTime: new Date(NOW - 8 * 60_000).toISOString(),
        forecastTime: new Date(NOW + 60 * 60_000).toISOString(),
        fetchedAt: new Date(NOW - 5 * 60_000).toISOString(),
      });
    });
    return;
  }
  if (url.pathname === '/rest/v1/provider_cache') {
    const q = url.searchParams.get('dataset_id') ?? '';
    // Supports eq.<id> and in.("a","b") like PostgREST.
    const ids = q.startsWith('in.(')
      ? q
          .slice(4, -1)
          .split(',')
          .map((x) => x.replace(/"/g, ''))
      : [q.replace(/^eq\./, '')];
    return send(
      res,
      200,
      ids.filter((id) => CACHE[id]).map((id) => CACHE[id]),
    );
  }
  if (url.pathname === '/products/noaa-planetary-k-index.json') return send(res, 200, KP_OBS);
  if (url.pathname === '/products/noaa-planetary-k-index-forecast.json') return send(res, 200, KP_FC);
  if (url.pathname === '/json/rtsw/rtsw_wind_1m.json') return send(res, 200, WIND);
  if (url.pathname === '/json/ovation_aurora_latest.json') {
    // Synthetic oval: a band near 66 degrees in each hemisphere, strongest over northern Canada.
    const coordinates = [];
    for (let lon = 0; lon < 360; lon += 1)
      for (let lat = -90; lat <= 90; lat += 1) {
        const band = Math.max(0, 40 - Math.abs(Math.abs(lat) - 66) * 7);
        const boost = lat > 0 && lon > 230 && lon < 290 ? 1.8 : 1;
        coordinates.push([lon, lat, Math.round(Math.min(95, band * boost))]);
      }
    const t = new Date();
    return send(res, 200, {
      'Observation Time': new Date(t.getTime() - 40 * 60_000).toISOString().slice(0, 19) + 'Z',
      'Forecast Time': new Date(t.getTime() + 30 * 60_000).toISOString().slice(0, 19) + 'Z',
      'Data Format': '[Longitude, Latitude, Aurora]',
      coordinates,
    });
  }
  // SYNTHETIC global temperature anomalies (°C vs 1901–2000) in NCEI Climate at a Glance's shape: a gentle warming
  // curve, so the warmest years are the latest ones.
  if (url.pathname.startsWith('/ncei-cag/')) {
    if (!/\/1850-\d{4}\/data\.json$/.test(url.pathname)) return send(res, 400, { error: 'expected 1850-YYYY/data.json' });
    // Like NCEI: a final year that has not started is a 404 page.
    if (Number(url.pathname.match(/1850-(\d{4})/)[1]) > new Date(NOW).getUTCFullYear()) return send(res, 404, '<!DOCTYPE html>');
    const data = {};
    const last = new Date(NOW);
    for (let y = 1850; y <= last.getUTCFullYear(); y++) {
      for (let m = 1; m <= 12; m++) {
        if (y === last.getUTCFullYear() && m >= last.getUTCMonth() + 1) break;
        const t = (y - 1850) / 176;
        data[`${y}${String(m).padStart(2, '0')}`] = { anomaly: Math.round((-0.3 + 1.6 * t ** 3 + 0.05 * Math.sin(m + y)) * 100) / 100 };
      }
    }
    return send(res, 200, { description: { title: 'TEST Global Land and Ocean', units: 'Degrees Celsius' }, data });
  }
  // SYNTHETIC NOHRSC snow analysis: deep snow north of 42°N in the West, none elsewhere.
  if (url.pathname === '/noaamaps/raster/rest/services/snow/NOHRSC_Snow_Analysis/MapServer/identify') {
    const [x, y] = (url.searchParams.get('geometry') ?? '').split(',').map(Number);
    if (!Number.isFinite(x) || !Number.isFinite(y)) return send(res, 400, { error: { message: 'geometry' } });
    if (!/^all:/.test(url.searchParams.get('layers') ?? '')) return send(res, 400, { error: { message: 'layers' } });
    const snowy = y > 42 && x < -100;
    const r = (layerId, value, extra = {}) => ({ layerId, attributes: { 'Service Pixel Value': value, ...extra } });
    return send(res, 200, {
      results: [
        r(2, '0', { idp_validtime: new Date(NOW - 6 * 3_600_000).toISOString().slice(0, 19).replace('T', ' ') }),
        r(3, snowy ? '0.61' : '0'),
        r(7, snowy ? '150' : '0'), // millimetres, like NOHRSC
      ],
    });
  }
  // SYNTHETIC smoke forecast: 48 hourly values in kg/m³, a smoky afternoon west of 110°W.
  if (url.pathname === '/noaamaps/raster/rest/services/air_quality/ndgd_smoke_sfc_1hr_avg_time/ImageServer/identify') {
    const g = JSON.parse(url.searchParams.get('geometry') ?? 'null');
    if (!g || !Number.isFinite(g.x) || !Number.isFinite(g.y)) return send(res, 400, { error: { message: 'geometry' } });
    if (url.searchParams.get('returnCatalogItems') !== 'true') return send(res, 400, { error: { message: 'catalog' } });
    const smoky = g.x < -110;
    const start = Math.floor(NOW / 3_600_000) * 3_600_000;
    const features = [];
    const values = [];
    for (let h = 0; h < 48; h++) {
      features.push({ attributes: { idp_validtime: start + h * 3_600_000 } });
      values.push(String((smoky ? 20 + 25 * Math.sin((h / 24) * Math.PI) ** 2 : 1.5) * 1e-9));
    }
    return send(res, 200, { value: values[0], properties: { Values: values }, catalogItems: { features } });
  }
  if (/^\/noaamaps\/raster\/rest\/services\/(snow|air_quality)\/.+\/(export|exportImage)$/.test(url.pathname)) return sendPng(res);
  if (url.pathname === '/hans/volcano/getUSVolcanoes') {
    // SYNTHETIC positions: Test Peak sits on a recent synthetic earthquake; Quiet Cone is near New York.
    const q = ALL.find((f) => f.properties.time >= NOW - 6 * 86_400_000 && (f.properties.mag ?? 0) >= 1.5);
    const [qlon, qlat] = q.geometry.coordinates;
    const v = (vnum, name, region, lat, lon, threat) => ({ vnum, volcano_name: name, region, latitude: lat, longitude: lon, elevation_meters: 2000, nvews_threat: threat, volcano_url: `https://example.org/volcanoes/${vnum}` });
    return send(res, 200, [
      v('900001', 'Test Peak', 'Test Range', qlat, qlon, 'Very High Threat'),
      v('900002', 'Mock Mountain', 'Test Range', -10, 120, 'High Threat'),
      v('900003', 'Quiet Cone', 'Test Hills', 41.5, -74.5, 'Low Threat'),
      v('900004', 'Sleepy Dome', 'Test Hills', 44, -110, 'Moderate Threat'),
      { vnum: '900005', volcano_name: 'No Position' },
    ]);
  }
  if (url.pathname === '/hans/volcano/getMonitoredVolcanoes') {
    // SYNTHETIC volcano names; the shape matches USGS HANS.
    const v = (vnum, name, obs, alert, color, daysAgo) => ({
      vnum,
      volcano_name: name,
      obs_fullname: obs,
      alert_level: alert,
      color_code: color,
      sent_unixtime: Math.round((NOW - daysAgo * 86_400_000) / 1000),
      notice_url: `https://volcanoes.usgs.gov/hans-public/notice/TEST-${vnum}`,
    });
    return send(res, 200, [
      v('900001', 'Test Peak', 'Test Volcano Observatory', 'WATCH', 'ORANGE', 2),
      v('900002', 'Mock Mountain', 'Test Volcano Observatory', 'ADVISORY', 'YELLOW', 5),
      v('900003', 'Quiet Cone', 'Test Volcano Observatory', 'NORMAL', 'GREEN', 400),
      v('900004', 'Sleepy Dome', 'Other Test Observatory', 'NORMAL', 'GREEN', 900),
      v('325010', 'Test Caldera', 'Test Volcano Observatory', 'NORMAL', 'GREEN', 20),
      {
        vnum: null,
        volcano_name: 'Test Volcanoes (group)',
        obs_fullname: 'Test Volcano Observatory',
        alert_level: 'NORMAL',
        color_code: 'GREEN',
      },
    ]);
  }
  if (url.pathname === '/hans/notice/getNewestOrRecent') {
    return send(res, 200, [
      {
        noticeIdentifier: 'TEST-N1',
        sent_unixtime: Math.round((NOW - 2 * 86_400_000) / 1000),
        noticeType: 'Weekly Update',
        obsFullname: 'Test Volcano Observatory',
        notice_url: 'https://volcanoes.usgs.gov/hans-public/notice/TEST-N1',
        sections: [
          {
            vnum: '900001',
            volcanoName: 'Test Peak',
            synopsis: 'SYNTHETIC: slow lava extrusion continues in the summit crater.',
            alertLevel: 'WATCH',
            colorCode: 'ORANGE',
          },
        ],
      },
    ]);
  }
  if (url.pathname === '/json/goes/primary/xrays-1-day.json') {
    // SYNTHETIC: a quiet B-class background with one M1.8 flare four hours ago.
    const rows = [];
    for (let i = 1440; i >= 1; i -= 1) {
      const t = new Date(NOW - i * 60_000).toISOString().slice(0, 17) + '00Z';
      const dt = (i - 240) / 12;
      const flux = 4e-7 * (1 + 0.1 * Math.sin(i / 37)) + 1.8e-5 * Math.exp(-dt * dt);
      rows.push(
        { time_tag: t, satellite: 99, flux: flux / 20, energy: '0.05-0.4nm' },
        { time_tag: t, satellite: 99, flux, energy: '0.1-0.8nm' },
      );
    }
    return send(res, 200, rows);
  }
  if (url.pathname === '/json/goes/primary/xray-flares-7-day.json') {
    const at = (min) => new Date(NOW - min * 60_000).toISOString().slice(0, 17) + '00Z';
    return send(res, 200, [
      {
        begin_time: at(3 * 1440),
        max_time: at(3 * 1440 - 9),
        end_time: at(3 * 1440 - 20),
        max_class: 'C3.1',
        max_xrlong: 3.1e-6,
        satellite: 99,
      },
      { begin_time: at(252), max_time: at(240), end_time: at(225), max_class: 'M1.8', max_xrlong: 1.8e-5, satellite: 99 },
    ]);
  }

  send(res, 404, { error: 'not found', path: url.pathname });
});

server.listen(PORT, () => {
  console.log(`MOCK provider server (synthetic data) listening on http://localhost:${PORT}`);
});
