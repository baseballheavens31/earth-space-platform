import { describe, expect, it } from 'vitest';
import { T01_PAGES } from './t01Pages';
import { T01_FAQS } from './t01Faqs';
import { T01_TWINS } from './t01';
import { alternates } from '../twins';

describe('translation batch t01', () => {
  it('no English left in translated strings', () => {
    const left: string[] = [];
    const walk = (en: unknown, o: unknown, k: string) => {
      if (typeof en === 'string' && typeof o === 'string') {
        if (en.length > 20 && en === o && !/NASA\/JPL|NOAA|NSIDC|Mauna Loa CO2|Climate at a Glance/.test(en)) left.push(k);
      } else if (en && o && typeof en === 'object' && typeof o === 'object')
        for (const x of Object.keys(en)) walk((en as Record<string, unknown>)[x], (o as Record<string, unknown>)[x], `${k}.${x}`);
    };
    for (const [m] of T01_PAGES) for (const l of ['es', 'pt', 'de', 'fr'] as const) walk(m.en, m[l], `${m.en.path}.${l}`);
    expect(left).toEqual([]);
  });
  it('every translation has a FAQ and twins point both ways', () => {
    for (const t of T01_TWINS)
      for (const l of ['es', 'pt', 'de', 'fr'] as const) {
        expect(T01_FAQS[t[l]]?.length, t[l]).toBeGreaterThan(0);
        expect(alternates(t[l]).en).toBe(t.en);
      }
  });
});
