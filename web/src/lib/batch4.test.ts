import { describe, expect, it } from 'vitest';
import { ageOn, cosmicCalendar, cycleSummary, distanceFromEarthKm, formatLightTime, helio, lightSeconds, parseObservedCycle, parsePredictedCycle, weightOn, WORLDS } from './batch4';

const w = (id: string) => WORLDS.find((x) => x.id === id)!;

describe('weight and age', () => {
  it('scales weight by surface gravity', () => {
    expect(Math.round(weightOn(150, w('moon')))).toBe(24);
    expect(Math.round(weightOn(100, w('jupiter')))).toBe(236);
    expect(weightOn(70, w('earth'))).toBe(70);
  });
  it('counts planet years and the next birthday there', () => {
    const birth = new Date('2000-01-01T12:00:00Z');
    const now = new Date('2026-12-23T12:00:00Z');
    const m = ageOn(birth, now, w('mercury'))!;
    expect(m.years).toBeCloseTo((now.getTime() - birth.getTime()) / 86_400_000 / 88, 5);
    expect(m.next.getTime()).toBeGreaterThan(now.getTime());
    expect(m.next.getTime() - now.getTime()).toBeLessThan(88 * 86_400_000);
    expect(ageOn(birth, now, w('moon'))).toBeNull();
    expect(ageOn(now, birth, w('mars'))).toBeNull();
  });
});

describe('positions and light time', () => {
  const t = new Date('2026-12-23T00:00:00Z');
  it('puts planets at their known distances from the Sun', () => {
    expect(helio('earth', t)!.au).toBeCloseTo(0.984, 2);
    const mars = helio('mars', t)!.au;
    expect(mars).toBeGreaterThan(1.38);
    expect(mars).toBeLessThan(1.67);
    expect(helio('moon', t)).toBeNull();
  });
  it('gives about 8 minutes 20 seconds for sunlight', () => {
    const s = lightSeconds(distanceFromEarthKm('sun', t)!);
    expect(s).toBeGreaterThan(485);
    expect(s).toBeLessThan(510);
    expect(lightSeconds(distanceFromEarthKm('moon', t)!)).toBeCloseTo(1.28, 0);
  });
  it('formats light times', () => {
    expect(formatLightTime(1.28)).toBe('1.3 seconds');
    expect(formatLightTime(492)).toBe('8 minutes 12 seconds');
    expect(formatLightTime(4.3 * 3600)).toBe('4 hours 18 minutes');
    expect(formatLightTime(4.24 * 365.25 * 86400)).toBe('4.2 years');
    expect(formatLightTime(2.5e6 * 365.25 * 86400)).toBe('2,500,000 years');
  });
});

describe('solar cycle and cosmic calendar', () => {
  it('parses and summarizes cycle 25', () => {
    const obs = parseObservedCycle([
      { 'time-tag': '2019-11', ssn: 0.5, smoothed_ssn: 2 },
      { 'time-tag': '2019-12', ssn: 1.5, smoothed_ssn: 1.8 },
      { 'time-tag': '2024-10', ssn: 166, smoothed_ssn: 160.9 },
      { 'time-tag': '2026-11', ssn: 90, smoothed_ssn: -1 },
      { bad: 1 },
    ]);
    const s = cycleSummary(obs);
    expect(s.latest?.month).toBe('2026-11');
    expect(s.peak).toMatchObject({ month: '2024-10', smoothed: 160.9 });
    expect(s.latestSmoothed?.month).toBe('2024-10');
    expect(s.monthsIn).toBe(83);
    expect(parsePredictedCycle([{ 'time-tag': '2027-01', predicted_ssn: 70, low_ssn: 60, high_ssn: 80 }])[0]).toEqual({ month: '2027-01', predicted: 70, low: 60, high: 80 });
  });
  it('maps the Sun forming to early September and dinosaurs ending to December 30', () => {
    expect(cosmicCalendar(4.6e9).toISOString().slice(5, 10)).toBe('09-01');
    expect(cosmicCalendar(66e6).toISOString().slice(5, 10)).toBe('12-30');
  });
});
