import { energyTonsTnt } from '@esi/core';

/** Helpers for /earthquake-size-comparer: typed-in magnitudes, everyday energy and how often each size happens. */

/** A magnitude key from the URL: "m7" or "m6.4" (one decimal), 1.0 to 10.0. Returns null for anything else. */
export function parseMagKey(key: string | null): number | null {
  const m = /^m(\d{1,2}(?:\.\d)?)$/.exec(key ?? '');
  if (!m) return null;
  const v = Number(m[1]);
  return v >= 1 && v <= 10 ? v : null;
}

export const magKey = (m: number) => `m${Number(m.toFixed(1))}`;

/** The Hiroshima bomb is usually put at about 15,000 tons of TNT. */
export const HIROSHIMA_TONS = 15_000;

export const hiroshimas = (m: number) => energyTonsTnt(m) / HIROSHIMA_TONS;

/**
 * How many earthquakes of at least this magnitude happen worldwide in a typical year. Anchors are the USGS
 * yearly averages by magnitude band (8+: 1; 7-7.9: 15; 6-6.9: 134; 5-5.9: 1,319; 4-4.9: about 13,000;
 * 3-3.9: about 130,000), summed to "at least", plus 5 of magnitude 9 or more since 1900 (1952, 1960, 1964,
 * 2004, 2011). Between anchors the count is interpolated on a log scale; above 9 it falls 10-fold per step.
 */
const ANCHORS: [number, number][] = [
  [3, 144_469],
  [4, 14_469],
  [5, 1_469],
  [6, 150],
  [7, 16],
  [8, 1],
  [9, 0.04],
];

export function perYearAtLeast(m: number): number {
  const first = ANCHORS[0]!;
  const last = ANCHORS[ANCHORS.length - 1]!;
  if (m <= first[0]) return first[1] * 10 ** (first[0] - m);
  if (m >= last[0]) return last[1] * 10 ** (last[0] - m);
  for (let i = 0; i < ANCHORS.length - 1; i += 1) {
    const [m1, n1] = ANCHORS[i]!;
    const [m2, n2] = ANCHORS[i + 1]!;
    if (m >= m1 && m <= m2) {
      const f = (m - m1) / (m2 - m1);
      return 10 ** (Math.log10(n1) + f * (Math.log10(n2) - Math.log10(n1)));
    }
  }
  return 0;
}

/** "about 150 a year", "about once a year", "about once every 25 years". */
export function frequencyWords(perYear: number): string {
  if (perYear >= 1.5) {
    const r = perYear >= 1000 ? Math.round(perYear / 1000) * 1000 : perYear >= 100 ? Math.round(perYear / 10) * 10 : Math.round(perYear);
    return `about ${r.toLocaleString('en-US')} a year`;
  }
  if (perYear >= 0.75) return 'about once a year';
  const every = 1 / perYear;
  const r = every >= 100 ? Math.round(every / 50) * 50 : every >= 10 ? Math.round(every / 5) * 5 : Math.round(every);
  return `about once every ${r.toLocaleString('en-US')} years`;
}

/** "about 4 Hiroshima bombs", "about 1,000 Hiroshima bombs", "a fraction of one Hiroshima bomb (1/30)". */
export function hiroshimaWords(m: number): string {
  const h = hiroshimas(m);
  if (h >= 1.5) {
    const r = h >= 1e6 ? `${(h / 1e6).toFixed(h < 1e7 ? 1 : 0)} million` : h >= 1000 ? Math.round(h / 100) * 100 : h >= 100 ? Math.round(h / 10) * 10 : Math.round(h);
    return `about ${r.toLocaleString('en-US')} Hiroshima bombs`;
  }
  if (h >= 0.75) return 'about one Hiroshima bomb';
  return `about 1/${Math.round(1 / h).toLocaleString('en-US')} of the Hiroshima bomb`;
}
