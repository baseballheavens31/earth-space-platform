import { describe, expect, it } from 'vitest';
import { classifyFlow, parseDayStats, statsUrl } from './flowStats';

const rdb = [
  '# comment',
  'agency_cd\tsite_no\tparameter_cd\tts_id\tloc_web_ds\tmonth_nu\tday_nu\tbegin_yr\tend_yr\tcount_nu\tp10_va\tp25_va\tp50_va\tp75_va\tp90_va',
  '5s\t15s\t5s\t10n\t15s\t3n\t3n\t6n\t6n\t8n\t12s\t12s\t12s\t12s\t12s',
  'USGS\t01638500\t00060\t68426\t\t12\t31\t1896\t2026\t131\t2320\t3470\t7330\t12000\t',
  'USGS\t01638500\t00060\t99999\t\t12\t31\t2000\t2026\t26\t1\t2\t3\t4\t5',
  'USGS\t01646500\t00060\t1\t\t12\t30\t1930\t2026\t96\t2000\t3000\t5000\t9000\t15000',
].join('\n');

describe('flow statistics', () => {
  it('builds the request for several gauges', () => {
    expect(statsUrl('https://x/stat', ['USGS-01638500', '01646500'])).toBe('https://x/stat/?format=rdb&sites=01638500,01646500&statReportType=daily&statTypeCd=p10,p25,p50,p75,p90&parameterCd=00060');
  });
  it('keeps the day asked for and the longest series', () => {
    const m = parseDayStats(rdb, 12, 31);
    expect([...m.keys()]).toEqual(['USGS-01638500']);
    expect(m.get('USGS-01638500')).toEqual({ p10: 2320, p25: 3470, p50: 7330, p75: 12000, p90: null, years: 131, since: 1896 });
  });
  it('classifies like WaterWatch', () => {
    const s = parseDayStats(rdb, 12, 31).get('USGS-01638500')!;
    expect(classifyFlow(2000, s)).toBe('much below normal');
    expect(classifyFlow(3000, s)).toBe('below normal');
    expect(classifyFlow(7000, s)).toBe('normal');
    expect(classifyFlow(20000, s)).toBe('above normal');
    expect(classifyFlow(20000, { ...s, p90: 15000 })).toBe('much above normal');
    expect(classifyFlow(7000, { ...s, years: 5 })).toBeNull();
  });
});
