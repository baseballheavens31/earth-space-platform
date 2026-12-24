import { describe, expect, it } from 'vitest';
import { ageText, extremes, flowPath, outletName, parseFossils, parseMonthly, parseRocks, pickLongRecord, riversAlong, tally } from './batch6';

describe('rocks and fossils', () => {
  it('parses Macrostrat units, dropping water and repeats', () => {
    const u = parseRocks({ success: { data: [{ name: 'Water' }, { name: 'A Schist', lith: 'schist', b_age: 470, t_age: 443, best_int_name: 'Ordovician', color: '#8a6fb0' }, { name: 'A Schist', b_age: 1 }, { name: 'B', b_int_name: 'Cambrian', t_int_name: 'Ordovician', color: 'red' }] } });
    expect(u.map((x) => x.name)).toEqual(['A Schist', 'B']);
    expect(u[0]).toMatchObject({ ageBottomMa: 470, period: 'Ordovician', color: '#8a6fb0' });
    expect(u[1]).toMatchObject({ period: 'Cambrian to Ordovician', color: null });
  });
  it('words ages', () => {
    expect(ageText(1200)).toBe('about 1.2 billion years old');
    expect(ageText(66)).toBe('about 66 million years old');
    expect(ageText(0.012)).toBe('about 12,000 years old');
  });
  it('parses fossils and tallies groups', () => {
    const f = parseFossils({ records: [{ tna: 'Nucula', phl: 'Mollusca', lat: '40.4', lng: '-74.1' }, { tna: 'Isotelus', phl: 'Arthropoda', lat: '40.5', lng: '-74' }, { tna: 'Bad' }, { tna: 'Exogyra', phl: 'Mollusca', lat: '40.6', lng: '-74' }] }, 40.7, -74);
    expect(f).toHaveLength(3);
    expect(tally(f, (x) => x.phylum)).toEqual([['Mollusca', 2], ['Arthropoda', 1]]);
  });
});

describe('where rain goes', () => {
  const line = { features: [{ geometry: { type: 'LineString', coordinates: [[-89.4, 43.07], [-89.4, 42.07], [-89.4, 41.07]] } }] };
  it('measures the path', () => {
    const p = flowPath(line);
    expect(p.points).toHaveLength(3);
    expect(p.km).toBeCloseTo(222.4, 0);
  });
  it('orders river names from gauges downstream and skips abbreviations', () => {
    const sites = { features: [
      { properties: { name: 'MISSISSIPPI RIVER AT X' }, geometry: { coordinates: [-89.4, 41.1] } },
      { properties: { name: 'YAHARA RIVER NEAR FULTON, WI' }, geometry: { coordinates: [-89.4, 43.0] } },
      { properties: { name: '(COE) Rock River at Y' }, geometry: { coordinates: [-89.4, 42.1] } },
      { properties: { name: 'MISS. R. @ MI 96' }, geometry: { coordinates: [-89.4, 41.1] } },
    ] };
    expect(riversAlong(sites, flowPath(line).points)).toEqual(['Yahara River', 'Rock River', 'Mississippi River']);
  });
  it('names outlets', () => {
    expect(outletName([-89.03, 29.13])).toBe('the Gulf of Mexico');
    expect(outletName([-123.9, 46.2])).toBe('the Pacific Ocean');
    expect(outletName([-74.02, 40.7])).toBe('the Atlantic Ocean');
    expect(outletName([-112.5, 41.1])).toBe('a lake or basin with no outlet to the sea');
  });
});

describe('climate', () => {
  it('prefers the longest record within 40 km', () => {
    const body = { data: [
      { meta: { uid: 1, name: 'NEW', ll: [-74, 40.71], valid_daterange: [['2008-01-01', '2026-12-22']] }, data: [['40'], ['41']] },
      { meta: { uid: 2, name: 'OLD', ll: [-74.2, 40.75], valid_daterange: [['1869-01-01', '2026-12-22']] }, data: [['40'], ['39']] },
      { meta: { uid: 3, name: 'GONE', ll: [-74, 40.7], valid_daterange: [['1850-01-01', '1990-01-01']] }, data: [['M'], ['M']] },
    ] };
    expect(pickLongRecord(body, 40.71, -74)?.uid).toBe(2);
  });
  it('finds extremes with tied years', () => {
    expect(extremes([['1900-12-24', 60], ['1950-12-24', 65], ['2015-12-24', 65], ['2020-12-24', null]], 'high')).toEqual({ value: 65, years: [1950, 2015] });
    expect(extremes([], 'low')).toBeNull();
  });
  it('parses monthly rows', () => {
    const m = parseMonthly({ data: [['2026-01', '30.40', '33.70', '39.5', '27.9', '2.70', '3.64', '8.8'], ['2026-12', 'M', '39.1', '44.3', '33.8', 'M', '4.38', '4.9']] });
    expect(m[0]).toMatchObject({ month: 1, avg: 30.4, avgNormal: 33.7, pcpn: 2.7, snowNormal: 8.8 });
    expect(m[1]!.avg).toBeNull();
  });
});
