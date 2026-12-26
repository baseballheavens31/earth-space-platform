import { describe, expect, it } from 'vitest';
import { parseCag, parseSmokeIdentify, parseSnowIdentify, pm25Level, preindustrialOffset, snowWords, volcanoStatus, yearToDate, yearlyMeans } from './batch13';

describe('global temperature', () => {
  const data: Record<string, { departure: number }> = {};
  for (let y = 1850; y <= 1900; y++) for (let m = 1; m <= 12; m++) data[`${y}${String(m).padStart(2, '0')}`] = { departure: -0.2 };
  for (let m = 1; m <= 12; m++) data[`2024${String(m).padStart(2, '0')}`] = { departure: 1.3 };
  for (let m = 1; m <= 11; m++) data[`2026${String(m).padStart(2, '0')}`] = { departure: 1.2 };
  const months = parseCag({ description: {}, data });
  it('parses NOAA Climate at a Glance and works out the pre-industrial offset', () => {
    expect(months).toHaveLength(51 * 12 + 12 + 11);
    expect(preindustrialOffset(months)).toBeCloseTo(-0.2, 6);
  });
  it('keeps incomplete years apart and ranks the year to date', () => {
    const y = yearlyMeans(months);
    expect(y.find((x) => x.year === 2026)!.months).toBe(11);
    const ytd = yearToDate(months)!;
    expect(ytd).toMatchObject({ year: 2026, through: 11, rank: 2 });
    expect(ytd.anomaly - preindustrialOffset(months)).toBeCloseTo(1.4, 6);
  });
});

describe('Yellowstone', () => {
  it('reads the volcano alert from the USGS list', () => {
    const s = volcanoStatus([{ volcano_name: 'Akutan', vnum: '311320' }, { volcano_name: 'Yellowstone', vnum: '325010', alert_level: 'NORMAL', color_code: 'GREEN', sent_unixtime: 1567794579 }], '325010');
    expect(s).toMatchObject({ name: 'Yellowstone', alertLevel: 'NORMAL', color: 'GREEN' });
    expect(volcanoStatus(null, '325010')).toBeNull();
  });
});

describe('snow and smoke', () => {
  it('reads snow depth and water from the NOHRSC identify answer (Breckenridge, 25 Dec 2026: 0.35 m)', () => {
    const d = parseSnowIdentify({ results: [{ layerId: 2, attributes: { idp_validtime: '12/25/2026 6:00:00 PM' } }, { layerId: 3, attributes: { 'Service Pixel Value': '0.35' } }, { layerId: 7, attributes: { 'Service Pixel Value': 'NoData' } }] });
    expect(d.depthM).toBe(0.35);
    expect(d.sweM).toBeNull();
    const w = parseSnowIdentify({ results: [{ layerId: 3, attributes: { 'Service Pixel Value': '0.33' } }, { layerId: 7, attributes: { 'Service Pixel Value': '71' } }] });
    expect(w.depthM).toBe(0.33);
    expect(w.sweM).toBeCloseTo(0.071);
    expect(d.valid?.toISOString()).toBe('2026-12-25T18:00:00.000Z');
    expect(snowWords(0.35)).toBe('Deep snow');
    expect(snowWords(0)).toBe('No snow on the ground');
  });
  it('turns smoke mass density into µg/m³ by forecast hour and EPA category', () => {
    const h = parseSmokeIdentify({ properties: { Values: ['7.6e-12', '4e-8'] }, catalogItems: { features: [{ attributes: { idp_validtime: 1798257600000 } }, { attributes: { idp_validtime: 1798254000000 } }] } });
    expect(h.map((x) => +x.ugm3.toFixed(4))).toEqual([40, 0.0076]);
    expect(pm25Level(40).label).toBe('Unhealthy for sensitive groups');
    expect(pm25Level(9).label).toBe('Good');
    expect(pm25Level(9.1).label).toBe('Moderate');
  });
});
