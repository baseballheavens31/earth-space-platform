import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { ensoEpisodes, ensoStrength, parseEnsoDiscussion, parseOni, parseWeeklyNino } from '../src/providers/enso';

const oni = parseOni(readFileSync(new URL('./fixtures/cpc-oni.txt', import.meta.url), 'utf8'));

describe('Oceanic Niño Index', () => {
  it('reads every season from 1950', () => {
    expect(oni[0]).toMatchObject({ season: 'DJF', year: 1950, anomaly: -1.32 });
    expect(oni.length).toBeGreaterThan(900);
  });
  it('finds the big El Niño episodes with the peaks NOAA lists', () => {
    const el = ensoEpisodes(oni).filter((e) => e.phase === 'El Niño' && !e.ongoing);
    const peak = (season: string) => el.find((e) => e.peakSeason === season)?.peak;
    expect(peak('NDJ 2015')).toBeCloseTo(2.6, 1);
    expect(peak('NDJ 1997')).toBeCloseTo(2.4, 1);
    expect(peak('DJF 1983')).toBeCloseTo(2.1, 1);
  });
  it('finds La Niña episodes too (1988-89, 2010-11)', () => {
    const la = ensoEpisodes(oni).filter((e) => e.phase === 'La Niña');
    expect(la.some((e) => e.start.endsWith('1988') && e.peak < -1.5)).toBe(true);
    expect(la.some((e) => e.peakSeason.endsWith('2010') && e.peak < -1.5)).toBe(true);
  });
  it('labels strength the usual way', () => {
    expect(ensoStrength(2.73)).toEqual({ phase: 'El Niño', strength: 'very strong' });
    expect(ensoStrength(1.2)).toEqual({ phase: 'El Niño', strength: 'moderate' });
    expect(ensoStrength(-0.6)).toEqual({ phase: 'La Niña', strength: 'weak' });
    expect(ensoStrength(0.3)).toEqual({ phase: 'Neutral', strength: null });
  });
});

describe('weekly Niño regions and the discussion', () => {
  it('reads weekly rows', () => {
    const w = parseWeeklyNino(' Week          SST SSTA     SST SSTA\n 09DEC2026     29.0 6.4     29.9 4.8     30.2 3.6     29.9 1.4\n 16DEC2026     29.0-0.4     29.9 4.8     30.2 3.6     29.9 1.4\n');
    expect(w[0]).toEqual({ week: '2026-12-09', nino12: 6.4, nino3: 4.8, nino34: 3.6, nino4: 1.4 });
    expect(w[1]!.nino12).toBe(-0.4);
  });
  it('reads status and synopsis as plain text', () => {
    const html =
      'ENSO Alert System Status: </font>\n<a href="./x"><font><span style="color:red">El Ni&ntilde;o Advisory</span></font></a> issued 10 December 2026 <u>Synopsis:</u>&nbsp;<strong>\nA strong El Ni&ntilde;o is likely (81&#37; chance).\n</strong>';
    expect(parseEnsoDiscussion(html)).toEqual({ status: 'El Niño Advisory', synopsis: 'A strong El Niño is likely (81% chance).', issued: '10 December 2026' });
  });
});
