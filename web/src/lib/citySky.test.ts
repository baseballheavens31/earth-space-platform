import { describe, expect, it } from 'vitest';
import { changeText, changeWallTimes, dayLengthRange, nextClockChange, utcOffsetLabel, zoneGroups, zoneName } from './citySky';
import { citiesIn } from './cities';

describe('city clocks and daylight', () => {
  it('writes UTC offsets with a real minus sign and half hours', () => {
    expect(utcOffsetLabel(0)).toBe('UTC+0');
    expect(utcOffsetLabel(540)).toBe('UTC+9');
    expect(utcOffsetLabel(-300)).toBe('UTC−5');
    expect(utcOffsetLabel(330)).toBe('UTC+5:30');
    expect(utcOffsetLabel(-210)).toBe('UTC−3:30');
  });
  it('finds the next clock change: London forward at 01:00 on 28 March 2027, Sydney back at 03:00 on 4 April', () => {
    const from = new Date('2026-12-31T12:00:00Z');
    const uk = nextClockChange('Europe/London', from)!;
    expect(uk.at.toISOString()).toBe('2027-03-28T01:00:00.000Z');
    expect(uk.direction).toBe('forward');
    expect(changeWallTimes(uk)).toEqual({ before: '01:00', after: '02:00' });
    const syd = nextClockChange('Australia/Sydney', from)!;
    expect(syd.at.toISOString()).toBe('2027-04-03T16:00:00.000Z');
    expect(syd.direction).toBe('back');
    expect(changeWallTimes(syd)).toEqual({ before: '03:00', after: '02:00' });
    expect(nextClockChange('Asia/Tokyo', from)).toBeNull();
  });
  it('London daylight 2027: about 7 h 49 min at the December solstice and 16 h 38 min in June', () => {
    // timeanddate.com: 21 June 2027 16:38, 21 December 2027 7:49.
    const r = dayLengthRange(51.5085, -0.1257, 'Europe/London', 2027);
    expect(Math.round(r.long)).toBeGreaterThanOrEqual(997);
    expect(Math.round(r.long)).toBeLessThanOrEqual(999);
    expect(Math.round(r.short)).toBeGreaterThanOrEqual(469);
    expect(Math.round(r.short)).toBeLessThanOrEqual(471);
  });
  it('writes changes in day length as minutes and seconds', () => {
    expect(changeText(1.04)).toBe('+1m 02s');
    expect(changeText(-0.75)).toBe('−0m 45s');
    expect(changeText(2.999)).toBe('+3m 00s');
  });
  it('groups US cities by clock, east first', () => {
    const g = zoneGroups(citiesIn('US'), new Date('2027-01-15T12:00:00Z'));
    expect(g[0]!.offset).toBe(-300);
    expect(g[0]!.cities.some((c) => c.name === 'New York City')).toBe(true);
    expect(g[g.length - 1]!.offset).toBe(-600);
    expect(zoneName('America/New_York', 2027)).toBe('Eastern Standard Time');
    expect(zoneName('Australia/Sydney', 2027)).toBe('Australian Eastern Standard Time');
  });
});
