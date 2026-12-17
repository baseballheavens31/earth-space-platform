import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { co2YearOnYear, decadeMean, parseCo2Csv, parseNceiAnnual, warmestYears } from '../src/providers/climate';

const text = (f: string) => readFileSync(new URL(`./recorded/${f}`, import.meta.url), 'utf8');

describe('NOAA Mauna Loa CO2 (recorded live file, trimmed)', () => {
  it('skips comments, reads every row and keeps the trend column', () => {
    const { months, rejected } = parseCo2Csv(text('noaa-co2-mlo.csv'));
    expect(rejected).toEqual([]);
    expect(months).toHaveLength(32);
    expect(months[0]).toEqual({ year: 1958, month: 3, ppm: 315.71, deseasonalizedPpm: 314.44 });
    expect(months.at(-1)).toEqual({ year: 2026, month: 10, ppm: 426.69, deseasonalizedPpm: 429.98 });
  });
  it('compares with the same month a year earlier', () => {
    const yoy = co2YearOnYear(parseCo2Csv(text('noaa-co2-mlo.csv')).months)!;
    expect(yoy.yearEarlier).toMatchObject({ year: 2025, month: 10, ppm: 424.87 });
    expect(yoy.changePpm).toBeCloseTo(1.82, 2);
  });
  it('rejects bad rows and files without the expected columns', () => {
    expect(parseCo2Csv('year,month,decimal date,average\n2026,13,0,-99.99\n').rejected).toHaveLength(1);
    expect(() => parseCo2Csv('a,b,c\n1,2,3')).toThrow();
  });
});

describe('NOAA NCEI global temperature (recorded live response, trimmed)', () => {
  const r = parseNceiAnnual(JSON.parse(text('ncei-global-annual.json')));
  it('reads departures in Celsius with the base period', () => {
    expect(r.basePeriod).toBe('1901-2000');
    expect(r.years[0]).toEqual({ year: 1850, anomalyC: -0.16 });
    expect(r.years.at(-1)).toEqual({ year: 2025, anomalyC: 1.12 });
  });
  it('ranks the warmest years and averages a decade', () => {
    expect(warmestYears(r.years, 3).map((y) => y.year)).toEqual([2024, 2023, 2025]);
    expect(decadeMean(r.years, 2016, 2025)).toBeCloseTo(1.011, 2);
  });
  it('accepts the older "anomaly" field name and rejects other units', () => {
    expect(
      parseNceiAnnual({ description: { title: 't', units: 'Degrees Celsius', base_period: 'x' }, data: { '2000': { anomaly: 0.4 } } })
        .years,
    ).toEqual([{ year: 2000, anomalyC: 0.4 }]);
    expect(() => parseNceiAnnual({ description: { title: 't', units: 'Degrees Fahrenheit', base_period: 'x' }, data: {} })).toThrow();
  });
});

describe('global temperature end year', () => {
  it('falls back one year when NCEI has not opened the current year yet', async () => {
    const { fetchGlobalTemperature } = await import('../src/providers/climate');
    const { nceiGlobalAnnualUrl } = await import('../src/endpoints');
    const seen: string[] = [];
    const realFetch = globalThis.fetch;
    globalThis.fetch = (async (u: string) => {
      seen.push(u);
      if (u.includes('1850-2031')) return new Response('not found', { status: 404 });
      return new Response(
        JSON.stringify({
          description: { title: 't', units: 'Degrees Celsius', base_period: '1901-2000' },
          data: { '2029': { anomaly: 1.3 } },
        }),
      );
    }) as typeof fetch;
    try {
      const r = await fetchGlobalTemperature(undefined, nceiGlobalAnnualUrl(2031));
      expect(r.years).toEqual([{ year: 2029, anomalyC: 1.3 }]);
      expect(seen.map((s) => s.match(/1850-(\d+)/)![1])).toEqual(['2031', '2030']);
    } finally {
      globalThis.fetch = realFetch;
    }
  });
});
