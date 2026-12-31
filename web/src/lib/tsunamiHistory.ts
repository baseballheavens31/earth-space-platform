/** NOAA NCEI tsunami history (from ops.refresh_ncei_tsunamis) and matching this week's big earthquakes to bulletins. */
export interface TsunamiEvent {
  id: number;
  date: string; // YYYY, YYYY-MM or YYYY-MM-DD
  year: number;
  utcMs: number | null;
  country: string;
  place: string;
  lat: number | null;
  lon: number | null;
  cause: string;
  eqMagnitude: number | null;
  maxWaterM: number | null;
  deaths: number | null;
  definite: boolean;
}

const n = (v: unknown) =>
  typeof v === 'number' && Number.isFinite(v)
    ? v
    : typeof v === 'string' && v.trim() !== '' && Number.isFinite(Number(v))
      ? Number(v)
      : null;

/** NCEI cause codes. */
export const CAUSES: Record<number, string> = {
  0: 'Unknown cause',
  1: 'Earthquake',
  2: 'Possible earthquake',
  3: 'Earthquake and landslide',
  4: 'Volcano and earthquake',
  5: 'Volcano, earthquake and landslide',
  6: 'Volcano',
  7: 'Volcano and landslide',
  8: 'Landslide',
  9: 'Weather (meteotsunami)',
  10: 'Explosion',
  11: 'Astronomical tide',
};

const SMALL = new Set(['of', 'the', 'and', 'de', 'del', 'la', 'el', 'off', 'near', 'in', 'to']);
const KEEP = new Set(['USA', 'UK', 'USSR', 'PNG']);

/** NCEI names are upper case: "RAT ISLANDS, ALEUTIAN ISLANDS, AK" → "Rat Islands, Aleutian Islands, AK". */
export function niceName(s: string): string {
  const parts = s.trim().split(/,\s*/);
  return parts
    .map((part, pi) =>
      part
        .split(/(\s+|-)/)
        .map((w, wi) => {
          if (/^\s+$|^-$/.test(w) || w === '') return w;
          if (KEEP.has(w)) return w;
          if (pi === parts.length - 1 && pi > 0 && /^[A-Z]{2}$/.test(w)) return w; // US state or province code
          const lower = w.toLowerCase();
          if (SMALL.has(lower) && !(pi === 0 && wi === 0)) return lower;
          return lower.replace(/(^|[.'(])([a-zà-ÿ])/g, (_m, a: string, b: string) => a + b.toUpperCase());
        })
        .join(''),
    )
    .join(', ');
}

function event(raw: unknown): TsunamiEvent | null {
  const r = raw as Record<string, unknown>;
  const id = n(r?.id);
  const year = n(r?.year);
  if (id === null || year === null) return null;
  const month = n(r.month);
  const day = n(r.day);
  const pad = (x: number) => String(x).padStart(2, '0');
  const date = month === null ? String(year) : day === null ? `${year}-${pad(month)}` : `${year}-${pad(month)}-${pad(day)}`;
  const utcMs = month !== null && day !== null ? Date.UTC(year, month - 1, day, n(r.hour) ?? 0, n(r.minute) ?? 0) : null;
  return {
    id,
    date,
    year,
    utcMs,
    country: typeof r.country === 'string' ? niceName(r.country) : '',
    place: typeof r.locationName === 'string' ? niceName(r.locationName) : '',
    lat: n(r.latitude),
    lon: n(r.longitude),
    cause: CAUSES[n(r.causeCode) ?? 0] ?? CAUSES[0]!,
    eqMagnitude: n(r.eqMagnitude),
    maxWaterM: n(r.maxWaterHeight),
    deaths: n(r.deaths),
    definite: n(r.eventValidity) === 4,
  };
}

export function parseTsunamiHistory(body: unknown): { recent: TsunamiEvent[]; deadliest: TsunamiEvent[]; fromYear: number | null } | null {
  const b = body as Record<string, unknown>;
  if (!b || !Array.isArray(b.recent) || !Array.isArray(b.deadliest)) return null;
  const list = (v: unknown[]) => v.map(event).filter((e): e is TsunamiEvent => e !== null);
  return { recent: list(b.recent), deadliest: list(b.deadliest), fromYear: n(b.fromYear) };
}

export const nceiUrl = (id: number) => `https://www.ngdc.noaa.gov/hazel/view/hazards/tsunami/event-more-info/${id}`;

export function waveWords(m: number | null): string {
  if (m === null) return 'not measured';
  if (m < 1) return `${Math.round(m * 100)} cm (${Math.max(1, Math.round(m * 39.37))} in)`;
  return `${m < 10 ? m.toFixed(1) : Math.round(m)} m (${Math.round(m * 3.281)} ft)`;
}

export function dateWords(e: TsunamiEvent): string {
  const [y, m, d] = e.date.split('-').map(Number);
  if (!m) return String(y);
  const month = new Intl.DateTimeFormat('en-US', { month: 'long', timeZone: 'UTC' }).format(Date.UTC(y!, m - 1, 1));
  return d ? `${month} ${d}, ${y}` : `${month} ${y}`;
}

function km(aLat: number, aLon: number, bLat: number, bLon: number): number {
  const rad = Math.PI / 180;
  const h =
    Math.sin(((bLat - aLat) * rad) / 2) ** 2 + Math.cos(aLat * rad) * Math.cos(bLat * rad) * Math.sin(((bLon - aLon) * rad) / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.min(1, Math.sqrt(h)));
}

export interface BigQuake {
  id: string;
  title: string;
  occurredAt: string;
  magnitude: number;
  lat: number;
  lon: number;
  depthKm: number | null;
  undersea: boolean;
}
export interface BulletinLike {
  center: string;
  issued: string;
  level: string;
  magnitude: number | null;
  bulletinUrl?: string | null;
}

/** A US bulletin issued within 3 hours after the quake, with a magnitude within 0.5 if it gives one. */
export function bulletinFor<T extends BulletinLike>(q: BigQuake, bulletins: T[]): T | null {
  const t = Date.parse(q.occurredAt);
  const hits = bulletins.filter((b) => {
    const dt = Date.parse(b.issued) - t;
    return dt >= 0 && dt <= 3 * 3_600_000 && (b.magnitude === null || Math.abs(b.magnitude - q.magnitude) <= 0.5);
  });
  const rank = (l: string) => ['warning', 'advisory', 'watch', 'threat', 'information', 'cancellation', 'other'].indexOf(l);
  hits.sort((a, b) => rank(a.level) - rank(b.level));
  return hits[0] ?? null;
}

/** A tsunami NOAA has recorded within a day and 500 km of the quake. */
export function recordedFor(q: BigQuake, recent: TsunamiEvent[]): TsunamiEvent | null {
  const t = Date.parse(q.occurredAt);
  return (
    recent.find(
      (e) =>
        e.utcMs !== null &&
        Math.abs(e.utcMs - t) <= 86_400_000 &&
        e.lat !== null &&
        e.lon !== null &&
        km(q.lat, q.lon, e.lat, e.lon) <= 500,
    ) ?? null
  );
}
