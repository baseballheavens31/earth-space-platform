import { describe, expect, it } from 'vitest';
import { retrogradeAt, retrogradeLoops } from './retrogradeLoops';

// Reference: published 2027 station dates in US Eastern time (ecliptic longitude), e.g. Mercury 9 Feb at 5°59′ Pisces to 3 Mar at
// 20°55′ Aquarius; Mars 10 Jan (10°26′ Virgo) to 1 Apr (20°56′ Leo); Saturn 9 Aug (27°53′ Aries) to 23 Dec (21°01′ Aries).
const et = (d: Date) => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/New_York' }).format(d);

describe('retrograde loops', () => {
  const loops = retrogradeLoops(new Date('2027-01-01T00:00:00Z'), 365);
  it('finds the 2027 Mercury loops on the published dates', () => {
    const m = loops.filter((l) => l.planet === 'Mercury').map((l) => [et(l.start), et(l.end)]);
    expect(m).toEqual([
      ['2027-02-09', '2027-03-03'],
      ['2027-06-10', '2027-07-04'],
      ['2027-10-07', '2027-10-28'],
    ]);
  });
  it('measures how far Mars and Saturn slide back', () => {
    const mars = loops.find((l) => l.planet === 'Mars')!;
    expect([et(mars.start), et(mars.end)]).toEqual(['2027-01-10', '2027-04-01']);
    expect(mars.backDeg).toBeCloseTo(19.5, 0); // 10°26′ Virgo − 20°56′ Leo = 19.5°
    expect(mars.middleKind).toBe('opposition');
    expect(et(mars.middle)).toBe('2027-02-19');
    const sat = loops.find((l) => l.planet === 'Saturn')!;
    expect([et(sat.start), et(sat.end)]).toEqual(['2027-08-09', '2027-12-23']);
    expect(sat.backDeg).toBeCloseTo(6.87, 1);
  });
  it('includes Jupiter’s loop already under way on 1 January (12 Dec 2026 to 12 Apr 2027)', () => {
    const j = loops.find((l) => l.planet === 'Jupiter')!;
    expect([et(j.start), et(j.end)]).toEqual(['2026-12-12', '2027-04-12']);
    expect(j.constellation).toBe('Leo');
  });
  it('says which planets are retrograde on a date', () => {
    expect(retrogradeAt(new Date('2027-02-20T12:00:00Z')).map((l) => l.planet).sort()).toEqual(['Jupiter', 'Mars', 'Mercury']);
    const venus = retrogradeAt(new Date('2028-06-01T12:00:00Z')).find((l) => l.planet === 'Venus')!;
    expect(venus.middleKind).toBe('inferior conjunction');
    expect(venus.days).toBeGreaterThan(40);
  });
});
