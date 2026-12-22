import { describe, expect, it } from 'vitest';
import { CORAL_ALERTS, intensity, parseMonthlyMeans, parseReefs, parseStationText, pArrivalMinutes, rupture, summarizeLake } from './batch2';

describe('seismograph helpers', () => {
  it('keeps one LHZ line per station, primary sensor first, nearest first', () => {
    const txt = ['#Network | Station | Location | Channel | Latitude | Longitude', 'IU|HRV|10|LHZ|42.5|-71.56|', 'IU|HRV|00|LHZ|42.5|-71.56|', 'GS|NJ04|00|LHZ|40.65|-74.92|', 'XX|BAD|00|BHZ|40|-74|'].join('\n');
    const s = parseStationText(txt, 40.71, -74.01);
    expect(s.map((x) => `${x.net}.${x.sta}.${x.loc}`)).toEqual(['GS.NJ04.00', 'IU.HRV.00']);
  });
  it('gives rough P arrival times and none in the core shadow', () => {
    expect(pArrivalMinutes(0)).toBe(0);
    expect(pArrivalMinutes(90)).toBeCloseTo(13, 1);
    expect(pArrivalMinutes(45)).toBeCloseTo(8.25, 1);
    expect(pArrivalMinutes(120)).toBeNull();
  });
});

describe('intensity and rupture', () => {
  it('maps CDI to Roman numerals', () => {
    expect(intensity(4.4)).toMatchObject({ roman: 'IV', level: 4 });
    expect(intensity(0.2).roman).toBe('I');
    expect(intensity(12).roman).toBe('X');
  });
  it('scales rupture with magnitude', () => {
    expect(rupture(7).lengthKm).toBeCloseTo(50, -1);
    expect(rupture(9).areaKm2 / rupture(7).areaKm2).toBeCloseTo(10 ** 1.82, 0);
  });
});

describe('Great Lakes', () => {
  it('parses monthly means, skipping blanks, and compares with 1991-2020', () => {
    const data = [];
    for (let y = 1991; y <= 2026; y++) for (let m = 1; m <= 12; m++) data.push({ year: String(y), month: String(m), MSL: y === 2026 && m === 12 ? '' : String(600 + (m === 11 ? 1 : 0) + (y === 2026 ? 0.25 : 0)) });
    const rows = parseMonthlyMeans({ data });
    expect(rows.at(-1)).toEqual({ year: 2026, month: 11, ft: 601.25 });
    const s = summarizeLake(rows)!;
    expect(s.normal).toBe(601);
    expect(s.yearAgo?.ft).toBe(601);
    expect(s.highest).toEqual({ year: 2026, month: 11, ft: 601.25 });
    expect(s.lowest.ft).toBe(600);
  });
  it('returns nothing for an error body', () => {
    expect(parseMonthlyMeans({ error: { message: 'No data' } })).toEqual([]);
    expect(summarizeLake([])).toBeNull();
  });
});

describe('coral', () => {
  it('keeps valid stations and safe page names only', () => {
    const r = parseReefs({
      stations: [
        { name: 'A', alert: 4, lat: 1, lon: 2, sst: 30, ssta: 1, hs: 1, dhw: 9, page: 'a_b.php', date: '2026-12-19' },
        { name: 'B', alert: 9, lat: 1, lon: 2 },
        { name: 'C', alert: 0, lat: 1, lon: 2, page: 'javascript:alert(1)' },
      ],
    });
    expect(r.map((x) => x.name)).toEqual(['A', 'C']);
    expect(r[1]!.page).toBeNull();
  });
  it('has eight levels with NOAA wording', () => {
    expect(CORAL_ALERTS).toHaveLength(8);
    expect(CORAL_ALERTS[3].meaning).toBe('Risk of reef-wide bleaching.');
  });
});
