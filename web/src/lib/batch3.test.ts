import { describe, expect, it } from 'vitest';
import { acisNum, lastReading, parseDailyClimate, parseDroughtOutlook, parseHeatRisk, pctOfNormal, pickAcisStations, tidyAcisName, windowTotal } from './batch3';

describe('ACIS values', () => {
  it('reads numbers, traces, flags and missing', () => {
    expect(acisNum('0.43')).toBe(0.43);
    expect(acisNum('T')).toBe(0);
    expect(acisNum('1.20A')).toBe(1.2);
    expect(acisNum('M')).toBeNull();
    expect(acisNum(3)).toBeNull();
  });
  it('picks the nearest station that reported most days', () => {
    const body = {
      data: [
        { meta: { uid: 1, name: 'GAPPY', ll: [-74.0, 40.7] }, data: [['M'], ['M'], ['0.1']] },
        { meta: { uid: 2, name: 'FAR', ll: [-74.5, 40.9] }, data: [['0'], ['0'], ['0']] },
        { meta: { uid: 3, name: 'NEAR', ll: [-74.1, 40.72] }, data: [['0'], ['T'], ['0.2']] },
      ],
    };
    expect(pickAcisStations(body, 40.7, -74).map((s) => s.uid)).toEqual([3, 2]);
    expect(pickAcisStations({ error: 'x' }, 0, 0)).toEqual([]);
  });
  it('tidies station names', () => {
    expect(tidyAcisName('NEWARK LIBERTY INTL AP')).toBe('Newark Liberty International Airport');
    expect(tidyAcisName('PALISADES PARK 0.2 WNW')).toBe('Palisades Park 0.2 WNW');
  });
});

describe('totals', () => {
  const rows = parseDailyClimate({
    data: [
      ['2026-12-01', '0.50', '0.12', '0.0', '0', '0.2'],
      ['2026-12-02', 'T', '0.12', '1.5', '1', '0.2'],
      ['2026-12-03', 'M', '0.12', 'M', '2', '0.2'],
      ['2026-12-04', '0.25', '0.12', '0.0', '1', '0.2'],
      ['2026-12-05', 'M', '0.12', 'M', 'M', '0.2'],
      ['bad'],
    ],
  });
  it('parses rows and skips bad ones', () => expect(rows).toHaveLength(5));
  it('sums windows ending at the last reading', () => {
    expect(windowTotal(rows, 'pcpn', 2)).toEqual({ total: 0.25, normal: 0.24, reported: 1, days: 2 });
    const all = windowTotal(rows, 'pcpn', 'all')!;
    expect(all.total).toBeCloseTo(0.75);
    expect(all.reported).toBe(3);
    expect(windowTotal(rows, 'snow', 'all')!.total).toBe(1.5);
  });
  it('finds the latest reading and percent of normal', () => {
    expect(lastReading(rows, 'snwd')).toEqual({ date: '2026-12-04', value: 1 });
    expect(pctOfNormal({ total: 0.75, normal: 0.48, reported: 4, days: 4 })).toBe(156);
    expect(pctOfNormal({ total: 1, normal: null, reported: 1, days: 1 })).toBeNull();
  });
});

describe('HeatRisk and drought outlook', () => {
  it('pairs out-of-order pixel values with their catalog dates', () => {
    const d = parseHeatRisk({ properties: { Values: ['2', '0', '4'] }, catalogItems: { features: [{ attributes: { idp_validtime: 300 } }, { attributes: { idp_validtime: 100 } }, { attributes: { idp_validtime: 200 } }] } });
    expect(d).toEqual([{ validMs: 100, level: 0 }, { validMs: 200, level: 4 }, { validMs: 300, level: 2 }]);
    expect(parseHeatRisk({ value: 'NoData', properties: {}, catalogItems: { features: [] } })).toEqual([]);
  });
  it('reads monthly then seasonal outlooks', () => {
    const o = parseDroughtOutlook({
      results: [
        { layerName: 'Seasonal Drought Outlook For US and Puerto Rico', attributes: { Outlook: 'Improvement', Target: 'March 31' } },
        { layerName: 'Monthly Drought Outlook For US and Puerto Rico', attributes: { Outlook: 'No_Drought', 'Forecast Date': '11/30/2026' } },
      ],
    });
    expect(o.map((x) => [x.kind, x.outlook])).toEqual([['monthly', 'No_Drought'], ['seasonal', 'Improvement']]);
  });
});
