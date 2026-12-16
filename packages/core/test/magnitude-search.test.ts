import { describe, expect, it } from 'vitest';
import {
  DIVISIONS,
  GLOSSARY,
  compareMagnitudes,
  depthClass,
  energyJoules,
  energyTonsTnt,
  formatEnergyJoules,
  formatRatio,
  formatTntTons,
  haversineKm,
  magnitudeClass,
  parseMagnitudeIntent,
  searchDocs,
  type SearchDoc,
} from '../src';

describe('magnitude classes', () => {
  it('uses the USGS class boundaries', () => {
    expect(magnitudeClass(-0.5).id).toBe('micro');
    expect(magnitudeClass(2.99).id).toBe('micro');
    expect(magnitudeClass(3).id).toBe('minor');
    expect(magnitudeClass(4.9).id).toBe('light');
    expect(magnitudeClass(5).id).toBe('moderate');
    expect(magnitudeClass(6.5).id).toBe('strong');
    expect(magnitudeClass(7.99).id).toBe('major');
    expect(magnitudeClass(8).id).toBe('great');
    expect(magnitudeClass(9.5).id).toBe('great');
  });
});

describe('magnitude maths', () => {
  it('one magnitude unit is 10x amplitude and about 31.6x energy', () => {
    const c = compareMagnitudes(6, 5);
    expect(c.amplitudeRatio).toBeCloseTo(10, 10);
    expect(c.energyRatio).toBeCloseTo(31.6228, 3);
  });
  it('two units are 100x amplitude and 1000x energy', () => {
    const c = compareMagnitudes(7, 5);
    expect(c.amplitudeRatio).toBeCloseTo(100, 8);
    expect(c.energyRatio).toBeCloseTo(1000, 6);
  });
  it('is antisymmetric', () => {
    const a = compareMagnitudes(4, 6);
    const b = compareMagnitudes(6, 4);
    expect(a.energyRatio * b.energyRatio).toBeCloseTo(1, 10);
  });
  it('matches the log E = 1.5M + 4.8 relation', () => {
    expect(Math.log10(energyJoules(6))).toBeCloseTo(13.8, 10);
    expect(energyTonsTnt(6)).toBeCloseTo(6.31e13 / 4.184e9, -1);
  });
  it('classifies depth', () => {
    expect(depthClass(10).id).toBe('shallow');
    expect(depthClass(69.9).id).toBe('shallow');
    expect(depthClass(70).id).toBe('intermediate');
    expect(depthClass(299).id).toBe('intermediate');
    expect(depthClass(300).id).toBe('deep');
  });
  it('formats without hiding magnitude of difference', () => {
    expect(formatRatio(10)).toBe('10.0');
    expect(formatRatio(31.6228)).toBe('31.6');
    expect(formatRatio(1000)).toBe('1,000');
    expect(formatRatio(1e7)).toBe('1.0 × 10^7');
    expect(formatRatio(Number.POSITIVE_INFINITY)).toBe('not defined');
    expect(formatEnergyJoules(6.31e13)).toBe('6.3 × 10^13 J');
    expect(formatTntTons(0.5)).toBe('500 kg of TNT');
    expect(formatTntTons(1.5e7)).toBe('15 million tons of TNT');
  });
});

describe('geo', () => {
  it('computes great-circle distance', () => {
    expect(haversineKm(0, 0, 0, 1)).toBeCloseTo(111.19, 1);
    expect(haversineKm(10, 10, 10, 10)).toBe(0);
  });
});

describe('registries are internally consistent', () => {
  it('has 20 uniquely numbered divisions', () => {
    expect(DIVISIONS).toHaveLength(20);
    expect(new Set(DIVISIONS.map((d) => d.slug)).size).toBe(20);
    expect(DIVISIONS.map((d) => d.number)).toEqual(Array.from({ length: 20 }, (_, i) => i + 1));
  });
  it('never advertises live features for a planned division, and always links live ones', () => {
    for (const d of DIVISIONS) {
      if (d.status === 'planned') {
        expect(d.liveFeatures).toEqual([]);
        expect(d.href).toBeUndefined();
      } else {
        expect(d.liveFeatures.length).toBeGreaterThan(0);
        expect(d.href).toBeTruthy();
      }
    }
  });
  it('has glossary cross-references that resolve', () => {
    const slugs = new Set(GLOSSARY.map((g) => g.slug));
    for (const g of GLOSSARY) for (const r of g.related) expect(slugs.has(r)).toBe(true);
  });
});

const docs: SearchDoc[] = [
  { id: 'p1', kind: 'page', title: 'Earthquakes', subtitle: 'Live global earthquake monitor', keywords: ['seismic'], href: '/earthquakes' },
  { id: 't1', kind: 'tool', title: 'Magnitude comparison calculator', subtitle: 'Compare two earthquakes', keywords: ['energy'], href: '/learn/magnitude' },
  { id: 'c1', kind: 'concept', title: 'Aftershock', subtitle: 'Follows a larger mainshock', href: '/learn/magnitude#aftershock' },
  { id: 'e1', kind: 'event', title: 'M 4.6 - 10 km N of Fixtureville', href: '/earthquakes/test0001' },
  { id: 'e2', kind: 'event', title: 'M 5.1 - Reykjanes Peninsula, Iceland', href: '/earthquakes/test0002' },
];

describe('search', () => {
  it('returns nothing for empty queries', () => {
    expect(searchDocs('', docs)).toEqual([]);
    expect(searchDocs('   ', docs)).toEqual([]);
  });
  it('requires every word to match (no keyword-only noise)', () => {
    const hits = searchDocs('earthquake volcano', docs);
    expect(hits).toEqual([]);
  });
  it('understands synonyms for people who do not know the term', () => {
    const ids = searchDocs('quake', docs).map((h) => h.doc.id);
    expect(ids).toContain('p1');
    const tremor = searchDocs('tremor', docs).map((h) => h.doc.id);
    expect(tremor).toContain('p1');
  });
  it('ranks stable pages above individual events', () => {
    const hits = searchDocs('earthquake', docs);
    expect(hits[0]!.doc.id).toBe('p1');
  });
  it('matches place names in events', () => {
    const hits = searchDocs('iceland', docs);
    expect(hits.map((h) => h.doc.id)).toEqual(['e2']);
  });
  it('is accent- and case-insensitive and handles plurals', () => {
    expect(searchDocs('AFTERSHOCKS', docs)[0]!.doc.id).toBe('c1');
  });
  it('supports prefix matching while typing', () => {
    expect(searchDocs('calc', docs)[0]!.doc.id).toBe('t1');
    expect(searchDocs('afters', docs)[0]!.doc.id).toBe('c1');
  });
});

describe('magnitude intent', () => {
  it('parses common phrasings', () => {
    expect(parseMagnitudeIntent('m5')).toEqual({ minMagnitude: 5 });
    expect(parseMagnitudeIntent('M 6.5+')).toEqual({ minMagnitude: 6.5 });
    expect(parseMagnitudeIntent('earthquakes magnitude 6 or more')).toEqual({ minMagnitude: 6 });
    expect(parseMagnitudeIntent('mag4.5')).toEqual({ minMagnitude: 4.5 });
  });
  it('ignores unrelated text', () => {
    expect(parseMagnitudeIntent('mars rover')).toBeNull();
    expect(parseMagnitudeIntent('mount etna')).toBeNull();
    expect(parseMagnitudeIntent('m99')).toBeNull();
  });
});
