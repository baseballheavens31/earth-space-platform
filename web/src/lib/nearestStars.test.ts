import { describe, expect, it } from 'vitest';
import { constellationOf, seenByEye, SYSTEMS, trillionMiles } from './nearestStars';

// Constellation of each system as given in Wikipedia's list of nearest stars (checked 31 December 2026).
const WIKIPEDIA: Record<string, string> = {
  'Alpha Centauri (incl. Proxima)': 'Cen', 'Barnard’s Star': 'Oph', 'Luhman 16': 'Vel', 'WISE 0855−0714': 'Hya', 'Wolf 359': 'Leo',
  'Lalande 21185': 'UMa', Sirius: 'CMa', 'Luyten 726-8': 'Cet', 'Ross 154': 'Sgr', 'Ross 248': 'And', 'Epsilon Eridani': 'Eri',
  'Lacaille 9352': 'PsA', 'Ross 128': 'Vir', 'EZ Aquarii': 'Aqr', '61 Cygni': 'Cyg', Procyon: 'CMi', 'Struve 2398': 'Dra',
  'Groombridge 34': 'And', 'DX Cancri': 'Cnc', 'Epsilon Indi': 'Ind', 'Tau Ceti': 'Cet', 'GJ 1061': 'Hor', 'YZ Ceti': 'Cet',
  'Luyten’s Star': 'CMi', 'Teegarden’s Star': 'Ari', 'Kapteyn’s Star': 'Pic', 'Lacaille 8760': 'Mic',
};

describe('nearest star systems', () => {
  it('lists every system within 13 light years, nearest first', () => {
    expect(SYSTEMS).toHaveLength(27);
    expect(SYSTEMS.every((s, i) => s.ly < 13 && (i === 0 || s.ly >= SYSTEMS[i - 1]!.ly))).toBe(true);
    expect(new Set(SYSTEMS.map((s) => s.name)).size).toBe(SYSTEMS.length);
  });
  it('places each one in the constellation Wikipedia gives, so the coordinates are right', () => {
    for (const s of SYSTEMS) expect([s.name, constellationOf(s)]).toEqual([s.name, WIKIPEDIA[s.name]]);
  });
  it('counts seven systems bright enough to see without a telescope', () => {
    expect(SYSTEMS.filter(seenByEye).map((s) => s.name)).toEqual([
      'Alpha Centauri (incl. Proxima)', 'Sirius', 'Epsilon Eridani', '61 Cygni', 'Procyon', 'Epsilon Indi', 'Tau Ceti',
    ]);
  });
  it('converts light years to miles', () => {
    expect(trillionMiles(4.25)).toBe(25); // 4.25 × 5.879 trillion
  });
});
