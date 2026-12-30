import { describe, expect, it } from 'vitest';
import { cToF, meanAnnualExtremeMin, plantsFor, ZONE_TABLE, zoneFromF } from './hardinessZones';

describe('hardiness zones', () => {
  it('maps the coldest night to a zone', () => {
    expect(zoneFromF(-58)).toBe('1a');
    expect(zoneFromF(-7)).toBe('6a');
    expect(zoneFromF(-1)).toBe('6b');
    expect(zoneFromF(0)).toBe('7a');
    expect(zoneFromF(4.9)).toBe('7a');
    expect(zoneFromF(5)).toBe('7b');
    expect(zoneFromF(cToF(-6))).toBe('9a'); // 21.2 °F
    expect(zoneFromF(70)).toBe('13b');
    expect(zoneFromF(-80)).toBe('1a');
    expect(ZONE_TABLE).toHaveLength(26);
    expect(ZONE_TABLE[13]).toEqual({ zone: '7b', loF: 5, hiF: 10 });
  });
  it('averages yearly minima over complete years', () => {
    const dates: string[] = [];
    const tmin: (number | null)[] = [];
    for (let y = 2000; y < 2006; y++)
      for (let d = 0; d < 365; d++) {
        dates.push(`${y}-01-01`);
        tmin.push(d === 10 ? -10 - (y - 2000) * 2 : 5);
      }
    dates.push('2006-01-01');
    tmin.push(-40); // a lone day of an incomplete year is ignored
    expect(meanAnnualExtremeMin(dates, tmin)).toEqual({ c: -15, years: 6 });
    expect(meanAnnualExtremeMin(dates.slice(0, 365), tmin.slice(0, 365))).toBeNull();
  });
  it('lists plants for a zone', () => {
    const p = plantsFor('7a');
    expect(p.good.map((x) => x.name)).toContain('Fig');
    expect(p.tooCold.map((x) => x.name)).toContain('Lemon');
    expect(plantsFor('9a').tooWarm.map((x) => x.name)).toContain('Lilac');
  });
});
