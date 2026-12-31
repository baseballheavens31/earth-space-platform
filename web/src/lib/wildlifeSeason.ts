import { CLASS_NAMES, parseFacet, parseSpecies, ProviderError, wildlifeQuery, type Species, type WildlifeNear } from '@esi/core';

/**
 * The GBIF search for one calendar month in each of the last five years (what is usually about at this time of year),
 * built from the all-year search so the box and licences stay the same: CC0 and CC BY 4.0 records only.
 */
export function seasonQuery(lat: number, lon: number, now: Date, month: number): URLSearchParams {
  const q = wildlifeQuery(lat, lon, now);
  const y = now.getUTCFullYear();
  q.set('year', `${y - 4},${y}`);
  q.set('month', String(month));
  return q;
}

async function getJson(url: string, signal?: AbortSignal): Promise<unknown> {
  let res: Response;
  try {
    res = await fetch(url, { signal });
  } catch (err) {
    if ((err as { name?: string })?.name === 'AbortError') throw err;
    throw new ProviderError('network', 'Could not reach GBIF. Check your connection and try again.');
  }
  if (!res.ok) throw new ProviderError('http', `GBIF responded with an error (HTTP ${res.status}).`, res.status);
  return res.json();
}

/** Like fetchWildlifeNear, for one calendar month over five years: 1 + groups + species requests. */
export async function fetchWildlifeInMonth(
  lat: number,
  lon: number,
  now: Date,
  month: number,
  opts: { signal?: AbortSignal; base: string; groups?: number; perGroup?: number },
): Promise<WildlifeNear> {
  const q = seasonQuery(lat, lon, now, month);
  const classes = parseFacet(await getJson(`${opts.base}/occurrence/search?${q}&facet=classKey&facetLimit=${opts.groups ?? 5}&limit=0`, opts.signal));
  const groups = await Promise.all(
    classes.counts.map(async (c) => {
      const sf = parseFacet(await getJson(`${opts.base}/occurrence/search?${q}&classKey=${c.key}&facet=speciesKey&facetLimit=${opts.perGroup ?? 4}&limit=0`, opts.signal));
      const species = (
        await Promise.all(
          sf.counts.map(async (s) => {
            const sp = parseSpecies(await getJson(`${opts.base}/species/${s.key}`, opts.signal).catch(() => null));
            return sp ? { ...sp, records: s.count } : null;
          }),
        )
      ).filter((s): s is Species & { records: number } => s !== null);
      const name = CLASS_NAMES[c.key] ?? parseSpecies(await getJson(`${opts.base}/species/${c.key}`, opts.signal).catch(() => null))?.scientificName ?? 'Other';
      return { classKey: c.key, name, records: c.count, species };
    }),
  );
  const y = now.getUTCFullYear();
  return { totalRecords: classes.total, groups, gbifUrl: `https://www.gbif.org/occurrence/search?${q}`, years: [y - 4, y] };
}
