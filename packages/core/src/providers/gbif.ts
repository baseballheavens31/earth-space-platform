/**
 * Wildlife and plants recorded near a place, from GBIF (Global Biodiversity Information Facility).
 * Only records licensed CC0 1.0 or CC BY 4.0 are counted, so everything shown may be used
 * commercially with credit; records under non-commercial licences are left out on purpose.
 * Keyless, CORS *.
 */
import { ProviderError } from '../types';
import { md5 } from '../md5';

import { GBIF_DEFAULT_BASE_URL as GBIF_DEFAULT_BASE } from '../endpoints';
export { GBIF_DEFAULT_BASE };

/** Friendly names for the classes that usually dominate, checked against GBIF on 17 Dec 2026. */
export const CLASS_NAMES: Record<string, string> = {
  '212': 'Birds',
  '359': 'Mammals',
  '216': 'Insects',
  '220': 'Flowering plants (broadleaf)',
  '196': 'Flowering plants (grasses, lilies, orchids)',
  '358': 'Reptiles',
  '131': 'Amphibians',
  '204': 'Ray-finned fish',
  '367': 'Spiders and relatives',
  '194': 'Conifers',
  '180': 'Lichens',
  '7228684': 'Ferns',
  '225': 'Snails and slugs',
  '229': 'Crabs, shrimps and woodlice',
};

export interface FacetCount {
  key: string;
  count: number;
}
export interface Species {
  key: string;
  scientificName: string;
  commonName: string | null;
}
export interface WildlifeGroup {
  classKey: string;
  name: string;
  records: number;
  species: (Species & { records: number })[];
}
export interface WildlifeNear {
  totalRecords: number;
  groups: WildlifeGroup[];
  /** The same search on GBIF.org, listing every record and the dataset it came from. */
  gbifUrl: string;
  years: [number, number];
}

const LICENCES = ['CC0_1_0', 'CC_BY_4_0'];

export function wildlifeQuery(lat: number, lon: number, now: Date, halfDeg = 0.2): URLSearchParams {
  const y = now.getUTCFullYear();
  const lonHalf = halfDeg / Math.max(0.2, Math.cos((lat * Math.PI) / 180));
  const q = new URLSearchParams({
    decimalLatitude: `${(lat - halfDeg).toFixed(3)},${(lat + halfDeg).toFixed(3)}`,
    decimalLongitude: `${(lon - lonHalf).toFixed(3)},${(lon + lonHalf).toFixed(3)}`,
    year: `${y - 1},${y}`,
    occurrenceStatus: 'PRESENT',
  });
  for (const l of LICENCES) q.append('license', l);
  return q;
}

export function parseFacet(json: unknown): { total: number; counts: FacetCount[] } {
  const o = (json ?? {}) as { count?: unknown; facets?: { counts?: unknown }[] };
  if (typeof o.count !== 'number') throw new ProviderError('schema', 'GBIF returned an unexpected response.');
  const counts = Array.isArray(o.facets?.[0]?.counts) ? (o.facets![0]!.counts as { name?: unknown; count?: unknown }[]) : [];
  return {
    total: o.count,
    counts: counts
      .filter((c) => typeof c.name === 'string' && /^\d+$/.test(c.name) && typeof c.count === 'number')
      .map((c) => ({ key: c.name as string, count: c.count as number })),
  };
}

export function parseSpecies(json: unknown): Species | null {
  const o = (json ?? {}) as Record<string, unknown>;
  const key = typeof o.key === 'number' ? String(o.key) : null;
  const sci = typeof o.canonicalName === 'string' ? o.canonicalName : typeof o.scientificName === 'string' ? o.scientificName : null;
  if (!key || !sci) return null;
  const vn = typeof o.vernacularName === 'string' && o.vernacularName.trim() ? o.vernacularName.trim() : null;
  return { key, scientificName: sci, commonName: vn ? vn.charAt(0).toUpperCase() + vn.slice(1) : null };
}

async function getJson(url: string, signal?: AbortSignal): Promise<unknown> {
  let res: Response;
  try {
    res = await fetch(url, { signal });
  } catch (err) {
    if ((err as { name?: string })?.name === 'AbortError') throw new ProviderError('aborted', 'Request cancelled.');
    throw new ProviderError('network', 'Could not reach GBIF. Check your connection and try again.');
  }
  if (!res.ok) throw new ProviderError('http', `GBIF responded with an error (HTTP ${res.status}).`, res.status);
  return res.json();
}

/** Top groups near a place, and the most-recorded species in each: 1 + groups + species requests. */
export async function fetchWildlifeNear(
  lat: number,
  lon: number,
  now: Date,
  opts: { signal?: AbortSignal; base?: string; groups?: number; perGroup?: number } = {},
): Promise<WildlifeNear> {
  const base = opts.base ?? GBIF_DEFAULT_BASE;
  const q = wildlifeQuery(lat, lon, now);
  const classes = parseFacet(
    await getJson(`${base}/occurrence/search?${q}&facet=classKey&facetLimit=${opts.groups ?? 5}&limit=0`, opts.signal),
  );
  const groups = await Promise.all(
    classes.counts.map(async (c) => {
      const sf = parseFacet(
        await getJson(
          `${base}/occurrence/search?${q}&classKey=${c.key}&facet=speciesKey&facetLimit=${opts.perGroup ?? 4}&limit=0`,
          opts.signal,
        ),
      );
      const species = (
        await Promise.all(
          sf.counts.map(async (s) => {
            const sp = parseSpecies(await getJson(`${base}/species/${s.key}`, opts.signal).catch(() => null));
            return sp ? { ...sp, records: s.count } : null;
          }),
        )
      ).filter((s): s is Species & { records: number } => s !== null);
      let name = CLASS_NAMES[c.key];
      if (!name) name = parseSpecies(await getJson(`${base}/species/${c.key}`, opts.signal).catch(() => null))?.scientificName ?? 'Other';
      return { classKey: c.key, name, records: c.count, species };
    }),
  );
  const y = now.getUTCFullYear();
  return { totalRecords: classes.total, groups, gbifUrl: `https://www.gbif.org/occurrence/search?${q}`, years: [y - 1, y] };
}

export interface SpeciesPhoto {
  /** A resized copy (480 px wide) from GBIF's occurrence image service, addressed by record and MD5 of the source URL. */
  src: string;
  /** Photographer as credited on the record. */
  credit: string;
  licence: 'CC0' | 'CC BY 4.0';
  /** The GBIF record the photo belongs to, which has the full credit and original. */
  recordUrl: string;
}

/** CC0 or CC BY 4.0 by the photo's own licence; anything else is not shown. */
function photoLicence(url: unknown): SpeciesPhoto['licence'] | null {
  if (typeof url !== 'string') return null;
  if (/creativecommons\.org\/publicdomain\/zero\/1\.0/i.test(url) || /^CC0/i.test(url)) return 'CC0';
  if (/creativecommons\.org\/licenses\/by\/4\.0/i.test(url) || /^CC[ _-]?BY[ _-]?4\.0$/i.test(url)) return 'CC BY 4.0';
  return null;
}

/** The first photo in an occurrence search whose own licence allows reuse, with its credit. */
export function parseSpeciesPhoto(json: unknown, base = GBIF_DEFAULT_BASE): SpeciesPhoto | null {
  const results = (json as { results?: unknown })?.results;
  if (!Array.isArray(results)) return null;
  for (const r of results as Record<string, unknown>[]) {
    const media = Array.isArray(r.media) ? (r.media as Record<string, unknown>[]) : [];
    for (const m of media) {
      const licence = photoLicence(m.license);
      const id = typeof m.identifier === 'string' && /^https:\/\//.test(m.identifier) ? m.identifier : null;
      if (m.type !== 'StillImage' || !licence || !id || typeof r.key !== 'number') continue;
      const who = [m.creator, m.rightsHolder].find((v) => typeof v === 'string' && v.trim()) as string | undefined;
      return {
        src: `${base}/image/cache/480x/occurrence/${r.key}/media/${md5(id)}`,
        credit: who?.trim() ?? 'Unknown photographer',
        licence,
        recordUrl: `https://www.gbif.org/occurrence/${r.key}`,
      };
    }
  }
  return null;
}

/** A reusable photo of a species recorded near a place (same area, years and licences as the counts). */
export async function fetchSpeciesPhoto(
  speciesKey: string,
  lat: number,
  lon: number,
  now: Date,
  opts: { signal?: AbortSignal; base?: string } = {},
): Promise<SpeciesPhoto | null> {
  const base = opts.base ?? GBIF_DEFAULT_BASE;
  const q = wildlifeQuery(lat, lon, now);
  q.set('speciesKey', speciesKey);
  q.set('mediaType', 'StillImage');
  q.set('limit', '5');
  return parseSpeciesPhoto(await getJson(`${base}/occurrence/search?${q}`, opts.signal), base);
}
