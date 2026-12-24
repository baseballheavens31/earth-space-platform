import { describe, expect, it } from 'vitest';
import { beaufort, compass16, dewComfort, hourly, hpaToInHg, parseDeclarations, parseNehrp, parseObservations, pgaToMmi, pressureWord, tendency, visWord } from './batch7';

const obsBody = (press: number[]) => ({
  features: press.map((p, i) => ({ properties: { timestamp: new Date(Date.UTC(2026, 11, 24, 12 - i)).toISOString(), seaLevelPressure: { value: p * 100 }, dewpoint: { value: 20 }, visibility: { value: 400 } } })),
});

describe('observations and pressure', () => {
  it('parses observations oldest first and converts pressure', () => {
    const o = parseObservations(obsBody([1010, 1011, 1012, 1013]));
    expect(o[0]!.pressHpa).toBe(1013);
    expect(o[3]!.pressHpa).toBe(1010);
  });
  it('words the three-hour tendency', () => {
    expect(tendency(parseObservations(obsBody([1010, 1011, 1012, 1013])))?.word).toBe('quickly falling');
    expect(tendency(parseObservations(obsBody([1013.5, 1013, 1013, 1013])))?.word).toBe('steady');
    expect(tendency(parseObservations(obsBody([1015, 1014, 1013, 1013])))?.word).toBe('rising');
  });
  it('converts and labels pressure', () => {
    expect(hpaToInHg(1013.25)).toBeCloseTo(29.92, 2);
    expect(pressureWord(30.3)).toMatch(/^High/);
    expect(pressureWord(29.3)).toMatch(/^Very low/);
  });
});

describe('comfort, wind and fog', () => {
  it('rates dew points', () => {
    expect(dewComfort(50).label).toBe('Comfortable');
    expect(dewComfort(68).label).toBe('Muggy');
    expect(dewComfort(77).label).toBe('Miserable');
  });
  it('gives Beaufort forces and compass points', () => {
    expect(beaufort(0).label).toBe('Calm');
    expect(beaufort(30).force).toBe(6);
    expect(beaufort(80).label).toBe('Hurricane force');
    expect(compass16(225)).toBe('SW');
  });
  it('words visibility', () => {
    expect(visWord(300)).toBe('Dense fog');
    expect(visWord(1200)).toBe('Fog');
    expect(visWord(20000)).toBe('Clear');
  });
  it('reads hourly values from grid periods', () => {
    const t0 = Date.UTC(2026, 11, 24, 0);
    const h = hourly([{ start: t0, end: t0 + 6 * 3_600_000, value: 5 }], t0 + 1000, 8);
    expect(h.slice(0, 6).every((x) => x.v === 5)).toBe(true);
    expect(h[6]!.v).toBeNull();
  });
});

describe('earthquake risk and FEMA', () => {
  it('maps ground acceleration to intensity', () => {
    expect(pgaToMmi(0.62)).toBeCloseTo(8.7, 1);
    expect(Math.round(pgaToMmi(0.05))).toBe(5);
    expect(parseNehrp({ response: { data: { pgam: 0.18, sdc: 'B' } } })).toEqual({ pgaG: 0.18, sdc: 'B' });
    expect(parseNehrp({})).toBeNull();
  });
  it('keeps one row per disaster, newest first', () => {
    const r = parseDeclarations({ DisasterDeclarationsSummaries: [
      { disasterNumber: 1, declarationType: 'DR', incidentType: 'Flood', declarationTitle: 'FLOOD', declarationDate: '1999-01-01T00:00:00Z', paProgramDeclared: true },
      { disasterNumber: 2, declarationType: 'EM', incidentType: 'Hurricane', declarationTitle: 'X', declarationDate: '2021-01-01T00:00:00Z', ihProgramDeclared: true, iaProgramDeclared: true },
      { disasterNumber: 2, declarationType: 'EM', incidentType: 'Hurricane', declarationTitle: 'X', declarationDate: '2021-01-01T00:00:00Z' },
    ] });
    expect(r.map((x) => x.number)).toEqual([2, 1]);
    expect(r[0]!.programs).toEqual(['Help for households']);
  });
});
