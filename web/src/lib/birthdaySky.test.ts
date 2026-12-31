import { describe, expect, it } from 'vitest';
import * as A from 'astronomy-engine';
import { moonConstellation, nightAround, planetsLaterThatNight, sunConstellation } from './birthdaySky';

describe('the sky on a birthday', () => {
  it('finds the constellation behind the Sun by the IAU boundaries, not the astrology sign', () => {
    // The Sun crosses Ophiuchus from about 30 November to 17 December, Pisces from about 12 March to 18 April,
    // Gemini from about 21 June to 20 July, and Sagittarius from about 18 December to 19 January.
    expect(sunConstellation(new Date('2000-12-05T12:00:00Z')).abbr).toBe('Oph');
    expect(sunConstellation(new Date('2026-03-21T12:00:00Z')).abbr).toBe('Psc');
    expect(sunConstellation(new Date('1990-07-04T12:00:00Z')).abbr).toBe('Gem');
    expect(sunConstellation(new Date('1850-01-01T12:00:00Z')).name).toBe('Sagittarius');
  });

  it('puts the full Moon opposite the Sun', () => {
    const full = A.SearchMoonPhase(180, new Date('2026-06-01T00:00:00Z'), 40)!.date; // 29 June 2026
    expect(['Sgr', 'Oph', 'Sco']).toContain(moonConstellation(full, 40.71, -74.01).abbr);
  });

  it('sees Venus and Jupiter come up before dawn on the night of their August 2025 meeting in New York', () => {
    const at = new Date('2025-08-12T02:00:00Z'); // 10 pm EDT on 11 August
    const later = planetsLaterThatNight(at, 40.71, -74.01);
    const names = later.map((p) => p.name);
    expect(names).toContain('Venus');
    expect(names).toContain('Jupiter');
    const { sunrise } = nightAround(at, 40.71, -74.01);
    for (const p of later) {
      expect(p.rises.getTime()).toBeGreaterThan(at.getTime());
      expect(p.rises.getTime()).toBeLessThan(sunrise!.getTime());
    }
  });

  it('finds the sunset before and the sunrise after a January night in New York', () => {
    const { sunset, sunrise } = nightAround(new Date('2027-01-16T03:00:00Z'), 40.71, -74.01);
    // About 4:55 pm and 7:17 am EST.
    expect(sunset!.toISOString().slice(0, 13)).toBe('2027-01-15T21');
    expect(sunrise!.toISOString().slice(0, 13)).toBe('2027-01-16T12');
  });
});
