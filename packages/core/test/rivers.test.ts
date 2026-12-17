import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { floodRank, gaugesUrl, parseGauges, tidyGaugeName } from '../src/providers/rivers';

const rec = (f: string) => JSON.parse(readFileSync(resolve(__dirname, 'recorded', f), 'utf8'));

describe('NWPS river gauges (recorded)', () => {
  it('keeps gauges with a current reading, nearest first, and drops missing-value sentinels', () => {
    const g = parseGauges(rec('nwps-gauges-sample.json'), 38.8, -77.1);
    expect(g.map((x) => x.id)).toEqual(['LHVV2', 'LACV2', 'WBAV2', 'BATN6']);
    expect(g[0]!.name).toBe('N Branch Little Hunting Creek near Gum Springs, VA');
    expect(g[0]!.forecast).toBeNull();
    expect(g[0]!.observed).toEqual({ value: 4.66, unit: 'ft', time: '2026-12-17T02:15:00.000Z', category: 'not_defined' });
    const battery = g.find((x) => x.id === 'BATN6')!;
    expect(battery.forecast).toMatchObject({ value: 5.6, category: 'no_flooding', time: '2026-12-19T08:00:00.000Z' });
  });
  it('skips gauges whose observation is stale or out of service', () => {
    const g = parseGauges(
      {
        gauges: [
          {
            lid: 'AAAA1',
            name: 'A',
            latitude: 1,
            longitude: 1,
            status: { observed: { primary: 3, validTime: '2026-12-17T00:00:00Z', floodCategory: 'obs_not_current' } },
          },
          {
            lid: 'BBBB1',
            name: 'B',
            latitude: 1,
            longitude: 1,
            status: { observed: { primary: 3, validTime: '2026-12-17T00:00:00Z', floodCategory: 'out_of_service' } },
          },
          {
            lid: 'CCCC1',
            name: 'C',
            latitude: 1,
            longitude: 1,
            status: { observed: { primary: 12, primaryUnit: 'ft', validTime: '2026-12-17T00:00:00Z', floodCategory: 'moderate' } },
          },
        ],
      },
      1,
      1,
    );
    expect(g.map((x) => x.id)).toEqual(['CCCC1']);
  });
  it('tidies capitalised gauge names and leaves mixed-case names alone', () => {
    expect(tidyGaugeName('SYNTHETIC CREEK AT TESTVILLE')).toBe('Synthetic Creek at Testville');
    expect(tidyGaugeName('POTOMAC RIVER AT LITTLE FALLS PUMP STA, MD')).toBe('Potomac River at Little Falls Pump Sta, MD');
    expect(tidyGaugeName('Accotink Creek at Lake Accotink near Springfield')).toBe('Accotink Creek at Lake Accotink near Springfield');
    expect(tidyGaugeName('New York Harbor at The Battery (IN MLLW)')).toBe('New York Harbor at The Battery (IN MLLW)');
  });
  it('ranks flood categories', () => {
    expect(floodRank('major')).toBe(4);
    expect(floodRank('action')).toBe(1);
    expect(floodRank('no_flooding')).toBe(0);
  });
  it('widens the box in longitude away from the equator', () => {
    const u = new URL(gaugesUrl(60, 10));
    expect(Number(u.searchParams.get('bbox.xmax')) - Number(u.searchParams.get('bbox.xmin'))).toBeCloseTo(1.0, 2);
    expect(Number(u.searchParams.get('bbox.ymax')) - Number(u.searchParams.get('bbox.ymin'))).toBeCloseTo(0.5, 2);
  });
});
