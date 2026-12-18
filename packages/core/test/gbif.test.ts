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

import { parseSpeciesPhoto } from '../src/providers/gbif';
describe('species photos (recorded)', () => {
  const body = JSON.parse(readFileSync(resolve(__dirname, 'recorded/gbif-photo-cardinal.json'), 'utf8'));
  it('takes the first photo with a reusable licence, resized through GBIF, with its credit', () => {
    expect(parseSpeciesPhoto(body, 'https://api.gbif.org/v1')).toEqual({
      src: 'https://api.gbif.org/v1/image/cache/480x/occurrence/5938201555/media/7b850239c5581539c1b83aafe5f25a2b', // MD5 checked with Postgres md5()
      credit: 'foxsu',
      licence: 'CC BY 4.0',
      recordUrl: 'https://www.gbif.org/occurrence/5938201555',
    });
  });
  it('skips photos under other licences, even on reusable records', () => {
    const nc = JSON.parse(JSON.stringify(body));
    nc.results[0].media[0].license = 'http://creativecommons.org/licenses/by-nc/4.0/';
    expect(parseSpeciesPhoto(nc)!.credit).toBe('Caroline Quinn');
    nc.results[1].media[0].license = 'All rights reserved';
    expect(parseSpeciesPhoto(nc)).toBeNull();
    expect(parseSpeciesPhoto({})).toBeNull();
  });
});

import { md5 } from '../src/md5';
describe('md5', () => {
  it('matches the RFC 1321 test vectors and Postgres md5()', () => {
    expect(md5('')).toBe('d41d8cd98f00b204e9800998ecf8427e');
    expect(md5('abc')).toBe('900150983cd24fb0d6963f7d28e17f72');
    expect(md5('message digest')).toBe('f96b697d7cb7938d525a2f31aaf161d0');
    expect(md5('12345678901234567890123456789012345678901234567890123456789012345678901234567890')).toBe(
      '57edf4a22be3c955ac49da2e2107b67a',
    );
    expect(md5('https://inaturalist-open-data.s3.amazonaws.com/photos/605489383/original.jpg')).toBe('7b850239c5581539c1b83aafe5f25a2b');
    expect(md5('Reykjavík Ü 漢字')).toBe('06c3d5ceba93d661939e06b77f370544'); // Postgres md5(), UTF-8
  });
});
