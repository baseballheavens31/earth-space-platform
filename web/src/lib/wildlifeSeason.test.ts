import { afterEach, describe, expect, it } from 'vitest';
import { wildlifeQuery } from '@esi/core';
import { fetchWildlifeInMonth, seasonQuery } from './wildlifeSeason';

const now = new Date('2026-12-17T06:00:00Z');

describe('seasonQuery', () => {
  it('keeps the all-year box and licences, and asks for one month over five years', () => {
    const all = wildlifeQuery(40.71, -74.01, now);
    const q = seasonQuery(40.71, -74.01, now, 12);
    expect(q.get('year')).toBe('2022,2026');
    expect(q.get('month')).toBe('12');
    expect(q.getAll('license')).toEqual(['CC0_1_0', 'CC_BY_4_0']);
    expect(q.get('decimalLatitude')).toBe(all.get('decimalLatitude'));
    expect(q.get('decimalLongitude')).toBe(all.get('decimalLongitude'));
    // The all-year search is left alone.
    expect(all.get('year')).toBe('2025,2026');
    expect(all.has('month')).toBe(false);
  });
});

describe('fetchWildlifeInMonth', () => {
  const realFetch = globalThis.fetch;
  afterEach(() => {
    globalThis.fetch = realFetch;
  });
  it('builds groups with species from a stubbed GBIF, every request limited to the month', async () => {
    const urls: string[] = [];
    globalThis.fetch = (async (u: string) => {
      const url = String(u);
      urls.push(url);
      const body = url.includes('facet=classKey')
        ? { count: 500, facets: [{ counts: [{ name: '212', count: 450 }, { name: '7777', count: 50 }] }] }
        : url.includes('facet=speciesKey')
          ? { count: 450, facets: [{ counts: [{ name: '9510564', count: 120 }] }] }
          : url.endsWith('/species/7777')
            ? { key: 7777, canonicalName: 'Testclass' }
            : { key: 9510564, canonicalName: 'Turdus migratorius', vernacularName: 'American robin' };
      return new Response(JSON.stringify(body));
    }) as typeof fetch;
    const w = await fetchWildlifeInMonth(40.71, -74.01, now, 12, { base: 'https://test' });
    expect(w.totalRecords).toBe(500);
    expect(w.years).toEqual([2022, 2026]);
    expect(w.groups.map((g) => g.name)).toEqual(['Birds', 'Testclass']);
    expect(w.groups[0]!.species[0]).toMatchObject({ commonName: 'American robin', records: 120 });
    expect(w.gbifUrl).toContain('month=12');
    expect(urls.filter((u) => u.includes('/occurrence/search')).every((u) => u.includes('month=12') && u.includes('year=2022%2C2026'))).toBe(true);
  });
});
