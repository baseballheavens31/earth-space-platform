import { describe, expect, it } from 'vitest';
import { marsSolDate, missionSol, roverLocalTime, solSpan } from './marsSol';

describe('Mars sols', () => {
  it('matches the Mars Sol Date of the J2000 epoch (Allison & McEwen)', () => {
    // 2000 Jan 6 00:00 UTC ≈ MSD 44795.999 (their worked example's reference point).
    expect(marsSolDate(new Date('2000-01-06T00:00:00Z'))).toBeCloseTo(44_795.9998, 2);
  });

  it('counts Curiosity sols as NASA does', () => {
    // NASA/JPL: Curiosity drilled "Sequoia" on 17 Oct 2023, sol 3980.
    expect(missionSol('Curiosity', new Date('2023-10-17T12:00:00Z'))).toBe(3980);
    expect(missionSol('Curiosity', new Date('2012-08-06T06:00:00Z'))).toBe(0);
  });

  it('counts Perseverance sols as NASA does', () => {
    // NASA marked Perseverance's 1,000th sol on 12–13 December 2023.
    const s = missionSol('Perseverance', new Date('2023-12-13T00:00:00Z'));
    expect(s === 999 || s === 1000).toBe(true);
    expect(missionSol('Perseverance', new Date('2021-02-18T21:00:00Z'))).toBe(0);
  });

  it('gives Curiosity’s afternoon landing time', () => {
    // Curiosity touched down at about 3 p.m. local time.
    const [h] = roverLocalTime('Curiosity', new Date('2012-08-06T05:17:57Z')).split(':').map(Number);
    expect(h).toBe(15);
  });

  it('turns a sol back into Earth dates', () => {
    const { start, end } = solSpan('Curiosity', 3980);
    expect((end.getTime() - start.getTime()) / 1000).toBeCloseTo(88_775.244, 0);
    expect(missionSol('Curiosity', new Date(start.getTime() + 60_000))).toBe(3980);
    expect(missionSol('Curiosity', new Date(start.getTime() - 60_000))).toBe(3979);
    expect(roverLocalTime('Curiosity', new Date(start.getTime() + 60_000))).toBe('00:00');
  });
});
