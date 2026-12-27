import { describe, expect, it } from 'vitest';
import { HAZARDS, NRI_FIELDS, parseTract, toRating } from './hazardRisk';

describe('National Risk Index tract', () => {
  it('reads ratings, sorts rated hazards by score and keeps the rest apart', () => {
    const a: Record<string, unknown> = {
      STATE: 'California',
      STATEABBRV: 'CA',
      COUNTY: 'Los Angeles',
      TRACTFIPS: '06037207400',
      NRI_VER: 'December 2025',
      RISK_RATNG: 'Relatively High',
      RISK_SCORE: 96.3,
    };
    for (const h of HAZARDS) a[`${h}_RISKR`] = 'Not Applicable';
    Object.assign(a, {
      ERQK_RISKR: 'Very High',
      ERQK_RISKS: 99.3,
      HAIL_RISKR: 'Very Low',
      HAIL_RISKS: 21.2,
      IFLD_RISKR: 'Relatively Low',
      IFLD_RISKS: 43.1,
      WFIR_RISKR: 'No Rating',
      WFIR_RISKS: 0,
    });
    const t = parseTract(a)!;
    expect(t.overall).toEqual({ rating: 'relHigh', score: 96.3 });
    expect(t.rated.map((r) => r.hazard)).toEqual(['ERQK', 'IFLD', 'HAIL']);
    expect(t.unrated.find((r) => r.hazard === 'WFIR')?.rating).toBe('none');
    expect(t.rated.length + t.unrated.length).toBe(18);
  });
  it('maps every rating word and rejects a missing tract', () => {
    expect(toRating('No Expected Annual Losses')).toBe('none');
    expect(toRating('Insufficient Data')).toBe('insufficient');
    expect(toRating('Relatively Moderate')).toBe('relModerate');
    expect(parseTract(undefined)).toBeNull();
    expect(NRI_FIELDS).not.toMatch(/RFLD/);
  });
});
