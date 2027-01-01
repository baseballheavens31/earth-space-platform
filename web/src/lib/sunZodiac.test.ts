import { describe, expect, it } from 'vitest';
import { dateCheck, midnightConstellation, signFor, sunCrossings, sunNow } from './sunZodiac';

describe('the Sun through the zodiac constellations', () => {
  it('enters each constellation on the dates in Guy Ottewell’s timetable (via EarthSky), to within a day', () => {
    // EarthSky, "Dates of Sun's entry into each constellation of the zodiac", 2018.
    const published: [string, string][] = [
      ['Cap', '2018-01-19'], ['Aqr', '2018-02-16'], ['Psc', '2018-03-12'], ['Ari', '2018-04-19'], ['Tau', '2018-05-14'],
      ['Gem', '2018-06-21'], ['Cnc', '2018-07-21'], ['Leo', '2018-08-10'], ['Vir', '2018-09-17'], ['Lib', '2018-10-31'],
      ['Sco', '2018-11-23'], ['Oph', '2018-11-30'], ['Sgr', '2018-12-18'],
    ];
    const list = sunCrossings(new Date('2018-01-01T00:00Z'), new Date('2019-01-01T00:00Z'));
    for (const [abbr, ymd] of published) {
      const hit = list.find((x) => x.abbr === abbr && x.start.getUTCFullYear() === 2018);
      expect(hit, abbr).toBeDefined();
      expect(Math.abs(hit!.start.getTime() - Date.parse(`${ymd}T12:00Z`)), abbr).toBeLessThan(1.6 * 86_400_000);
    }
  });

  it('passes 13 constellations a year, with Ophiuchus about 18 days and Scorpius only about 7', () => {
    const list = sunCrossings(new Date('2027-01-01T00:00Z'), new Date('2028-01-01T00:00Z'));
    expect(new Set(list.map((x) => x.abbr)).size).toBe(13);
    const oph = list.find((x) => x.abbr === 'Oph')!;
    const sco = list.find((x) => x.abbr === 'Sco')!;
    expect(oph.days).toBeGreaterThan(17);
    expect(oph.days).toBeLessThan(19.5);
    expect(sco.days).toBeGreaterThan(6);
    expect(sco.days).toBeLessThan(8);
    const vir = list.find((x) => x.abbr === 'Vir')!;
    expect(vir.days).toBeGreaterThan(43);
  });

  it('puts the Sun in Sagittarius on New Year’s Day and Gemini opposite it at midnight', () => {
    const at = new Date('2027-01-01T12:00Z');
    const { now, next } = sunNow(at);
    expect(now.abbr).toBe('Sgr');
    expect(next.abbr).toBe('Cap');
    expect(next.start.toISOString().slice(0, 10)).toMatch(/2027-01-(19|20)/);
    expect(midnightConstellation(at).abbr).toBe('Gem');
  });

  it('reads traditional sign dates, including the year-end wrap', () => {
    expect(signFor(3, 21).sign).toBe('Aries');
    expect(signFor(12, 31).sign).toBe('Capricorn');
    expect(signFor(1, 19).sign).toBe('Capricorn');
    expect(signFor(1, 20).sign).toBe('Aquarius');
    // Born 5 December: Sagittarius by tradition, Ophiuchus by the sky.
    const d = dateCheck(2000, 12, 5);
    expect(d.sign.sign).toBe('Sagittarius');
    expect(d.con.abbr).toBe('Oph');
    expect(d.same).toBe(false);
  });
});
