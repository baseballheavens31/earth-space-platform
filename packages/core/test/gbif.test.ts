import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { CLASS_NAMES, fetchWildlifeNear, parseFacet, parseSpecies, wildlifeQuery } from '../src/providers/gbif';

const rec = (f: string) => JSON.parse(readFileSync(resolve(__dirname, 'recorded', f), 'utf8'));

describe('GBIF (recorded)', () => {
  it('asks only for CC0 and CC BY records from the last two years in a box around the place', () => {
    const q = wildlifeQuery(40.71, -74.01, new Date('2026-12-17T06:00:00Z'));
    expect(q.getAll('license')).toEqual(['CC0_1_0', 'CC_BY_4_0']);
    expect(q.get('year')).toBe('2025,2026');
    expect(q.get('decimalLatitude')).toBe('40.510,40.910');
  });
  it('reads facets and species', () => {
    const c = parseFacet(rec('gbif-classes-nyc.json'));
    expect(c.total).toBe(1694722);
    expect(c.counts.map((x) => CLASS_NAMES[x.key])).toEqual(['Birds', 'Flowering plants (broadleaf)', 'Insects', 'Mammals']);
    expect(parseSpecies(rec('gbif-species-9510564.json'))).toEqual({
      key: '9510564',
      scientificName: 'Turdus migratorius',
      commonName: 'American Robin',
    });
  });
  it('builds groups with their top species from a stubbed GBIF', async () => {
    const realFetch = globalThis.fetch;
    globalThis.fetch = (async (u: string) => {
      const url = String(u);
      const body = url.includes('facet=classKey')
        ? rec('gbif-classes-nyc.json')
        : url.includes('facet=speciesKey')
          ? { count: 10, facets: [{ counts: [{ name: '9510564', count: 7 }] }] }
          : rec('gbif-species-9510564.json');
      return new Response(JSON.stringify(body));
    }) as typeof fetch;
    try {
      const w = await fetchWildlifeNear(40.71, -74.01, new Date('2026-12-17T06:00:00Z'), { base: 'https://test' });
      expect(w.groups).toHaveLength(4);
      expect(w.groups[0]).toMatchObject({ name: 'Birds', records: 1681746 });
      expect(w.groups[0]!.species[0]).toMatchObject({ commonName: 'American Robin', records: 7 });
      expect(w.gbifUrl).toContain('https://www.gbif.org/occurrence/search?');
    } finally {
      globalThis.fetch = realFetch;
    }
  });
});
