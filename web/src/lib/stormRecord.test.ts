import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { hailCellsNear, hailNear, seasonsFrom, tornadoesNear, type TornadoRow } from './batch12';
import { byMonthIso, hailDays, oddsWords, openForHouseholds, perDecade, sortSeasons, tornadoTable, yearsWithEvent } from './stormRecord';
import seasons from '../data/hurricane-seasons.json';

const tornadoCell = (k: string) => JSON.parse(readFileSync(resolve(__dirname, `../../public/data/tornadoes/${k}.json`), 'utf8')) as TornadoRow[];

describe('years with an event', () => {
  it('counts distinct years in range', () => {
    expect(yearsWithEvent([2001, 2001, 2003, 1999, 2030], 2000, 2009)).toEqual({ years: 2, of: 10, share: 0.2 });
    expect(yearsWithEvent([], 1950, 2025)).toEqual({ years: 0, of: 76, share: 0 });
  });
  it('puts odds in words', () => {
    expect(oddsWords(1)).toBe('every year');
    expect(oddsWords(0.8)).toBe('in most years (about 8 in 10)');
    expect(oddsWords(0.25)).toBe('about 1 year in 4');
    expect(oddsWords(1 / 38)).toBe('about 1 year in 38');
    expect(oddsWords(0)).toBe('in none of the years on record');
  });
});

describe('tornado table (Moore, Oklahoma, 10 miles; checked against the raw NOAA rows in Python)', () => {
  const list = tornadoesNear(tornadoCell('34_-98'), 35.339, -97.487, 10);
  it('finds 89 tornadoes in 38 different years', () => {
    expect(list).toHaveLength(89);
    expect(yearsWithEvent(list.map((t) => t.year), 1950, 2025).years).toBe(38);
  });
  it('filters by rating and sorts', () => {
    const violent = tornadoTable(list, 4, 'newest');
    expect(violent.map((t) => t.date)).toEqual(['2013-05-20', '2011-05-24', '2010-05-10', '2003-05-08', '1999-05-03', '1954-05-01']);
    expect(tornadoTable(list, null, 'longest').slice(0, 2).map((t) => [t.date, t.lengthMi])).toEqual([['1974-04-20', 63.6], ['1954-05-01', 59.2]]);
    expect(tornadoTable(list, null, 'closest')[0]!.date).toBe('1960-04-28');
    expect(tornadoTable(list, null, 'deadliest')[0]!.date).toBe('1999-05-03');
    expect(tornadoTable(list, null, 'newest')).toHaveLength(89);
  });
});

describe('hail days (El Reno, Oklahoma, 5 miles; checked in Python)', () => {
  const keys = hailCellsNear(35.52, -97.98, 5);
  const cells = keys.map((key) => {
    try {
      return { key, rows: JSON.parse(readFileSync(resolve(__dirname, `../../public/data/hail/${key}.json`), 'utf8')) };
    } catch {
      return { key, rows: [] };
    }
  });
  const days = hailDays(hailNear(cells, 35.52, -97.98, 5));
  it('groups 102 reports into 84 days, newest first', () => {
    expect(days.reduce((a, d) => a + d.reports, 0)).toBe(102);
    expect(days).toHaveLength(84);
    expect(days[0]!.date > days[days.length - 1]!.date).toBe(true);
  });
  it('keeps the largest stone and the nearest report of a day', () => {
    const d = days.find((x) => x.date === '2013-05-31')!;
    expect(d.maxIn).toBeCloseTo(5.9, 2);
    expect(d.nearestMi).toBeLessThan(0.1);
    expect(days.find((x) => x.date === '1961-04-30')!.maxIn).toBe(7);
  });
  it('merges several reports on one day', () => {
    const r = hailDays([
      { date: '2020-06-01', year: 2020, month: 6, sizeIn: 1, lat: 0, lon: 0, distanceMi: 3 },
      { date: '2020-06-01', year: 2020, month: 6, sizeIn: 1.75, lat: 0, lon: 0, distanceMi: 8 },
      { date: '2020-06-01', year: 2020, month: 6, sizeIn: 0.75, lat: 0, lon: 0, distanceMi: 1 },
      { date: '2019-05-01', year: 2019, month: 5, sizeIn: 1, lat: 0, lon: 0, distanceMi: 2 },
    ]);
    expect(r).toEqual([
      { date: '2020-06-01', year: 2020, maxIn: 1.75, reports: 3, nearestMi: 1, maxAtMi: 8 },
      { date: '2019-05-01', year: 2019, maxIn: 1, reports: 1, nearestMi: 2, maxAtMi: 2 },
    ]);
  });
});

describe('hurricanes by month and seasons table', () => {
  it('counts months from ISO dates', () => {
    const m = byMonthIso(['2005-08-29T12:00:00Z', '2017-09-10T12:00:00Z', '1992-08-24T09:00:00Z', 'bad']);
    expect(m[7]).toBe(2);
    expect(m[8]).toBe(1);
    expect(m.reduce((a, b) => a + b, 0)).toBe(3);
  });
  it('sorts Atlantic seasons: 1933 and 2005 lead on energy, 2020 on named storms', () => {
    const al = seasonsFrom(seasons.basins.AL as (number | string | null)[][]);
    expect(sortSeasons(al, 'ace').slice(0, 2).map((s) => s.year).sort()).toEqual([1933, 2005]);
    expect(sortSeasons(al, 'named')[0]!.year).toBe(2020);
    expect(sortSeasons(al, 'named')[0]!.named).toBe(30);
    expect(sortSeasons(al, 'year')[0]!.year).toBe(al[al.length - 1]!.year);
  });
  it('counts per decade', () => {
    expect(perDecade([1953, 1958, 1961, 1999], 2005)).toEqual([
      { decade: 1950, count: 2 }, { decade: 1960, count: 1 }, { decade: 1970, count: 0 }, { decade: 1980, count: 0 }, { decade: 1990, count: 1 }, { decade: 2000, count: 0 },
    ]);
    expect(perDecade([], 2025)).toEqual([]);
  });
});

describe('FEMA filing windows', () => {
  const base = { title: 'X', households: true };
  it('keeps declarations whose last filing day has not passed', () => {
    const r = openForHouseholds(
      [
        { ...base, number: 1, date: '2026-11-01', lastIaDate: '2027-01-02' },
        { ...base, number: 2, date: '2026-10-01', lastIaDate: '2026-12-30' },
        { ...base, number: 3, date: '2026-12-20', lastIaDate: null },
        { ...base, number: 4, date: '2026-09-01', lastIaDate: null },
        { ...base, number: 5, date: '2026-12-01', lastIaDate: '2027-02-01', households: false },
        { ...base, number: 6, date: '2026-11-15', lastIaDate: '2026-12-31' },
      ],
      '2026-12-31',
    );
    expect(r).toEqual([
      { number: 1, title: 'X', deadline: '2027-01-02', daysLeft: 3 },
      { number: 3, title: 'X', deadline: null, daysLeft: null },
      { number: 6, title: 'X', deadline: '2026-12-31', daysLeft: 1 },
    ]);
  });
});
