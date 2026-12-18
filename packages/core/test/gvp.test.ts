import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { parseWeeklyVolcanoes } from '../src/providers/gvp';

const body = JSON.parse(readFileSync(resolve(__dirname, 'recorded/gvp-weekly-compact.json'), 'utf8'));

describe('weekly volcano report (recorded database copy)', () => {
  const v = parseWeeklyVolcanoes(body);
  it('puts new activity first, then by country and name', () => {
    expect(v.map((x) => x.name)).toEqual(['Pelorus Reef', 'Nevados de Chillan', 'Kanlaon', 'Great Sitkin', 'Kilauea', 'Ambae']);
    expect(v[0]).toMatchObject({
      isNew: true,
      country: 'Tonga',
      period: '26 November–2 December 2026',
      published: '2026-12-02T08:08:07.000Z',
    });
  });
  it('rejects malformed data', () => {
    expect(() => parseWeeklyVolcanoes({})).toThrow();
    expect(parseWeeklyVolcanoes({ volcanoes: [{ name: 'X', lat: 'a', lon: 1 }] })).toEqual([]);
  });
});
