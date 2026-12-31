import type { GwEvent } from './serverCopies';

export interface GwMonth {
  /** "2025-10" */
  month: string;
  significant: number;
  low: number;
}

/** Alerts per calendar month (UTC) from the first to the last month in the list, empty months included. Retracted alerts are left out. */
export function alertsByMonth(list: GwEvent[]): GwMonth[] {
  const kept = list.filter((e) => !e.retracted);
  if (!kept.length) return [];
  const key = (d: Date) => `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`;
  const m = new Map<string, GwMonth>();
  for (const e of kept) {
    const k = key(e.time);
    const row = m.get(k) ?? { month: k, significant: 0, low: 0 };
    if (e.significant) row.significant += 1;
    else row.low += 1;
    m.set(k, row);
  }
  const times = kept.map((e) => e.time.getTime());
  const first = new Date(Math.min(...times));
  const last = new Date(Math.max(...times));
  const out: GwMonth[] = [];
  const start = first.getUTCFullYear() * 12 + first.getUTCMonth();
  const end = last.getUTCFullYear() * 12 + last.getUTCMonth();
  for (let i = start; i <= end; i++) {
    const k = `${Math.floor(i / 12)}-${String((i % 12) + 1).padStart(2, '0')}`;
    out.push(m.get(k) ?? { month: k, significant: 0, low: 0 });
  }
  return out;
}

/** Significant, non-retracted alerts by kind: compact binary mergers (CBC) or unmodelled bursts. */
export function significantByGroup(list: GwEvent[]): { cbc: number; burst: number } {
  const s = list.filter((e) => e.significant && !e.retracted);
  return { cbc: s.filter((e) => e.group === 'CBC').length, burst: s.filter((e) => e.group === 'Burst').length };
}

/** How many detectors saw it: "H1,L1,V1" → 3. */
export function detectorCount(instruments: string): number {
  return instruments.split(',').map((x) => x.trim()).filter(Boolean).length;
}

/** Observing runs of the LIGO, Virgo and KAGRA detectors (dates from the collaborations' catalogue papers). */
export const GW_RUNS: { run: string; from: string; to: string }[] = [
  { run: 'O1', from: 'Sep 2015', to: 'Jan 2016' },
  { run: 'O2', from: 'Nov 2016', to: 'Aug 2017' },
  { run: 'O3', from: 'Apr 2019', to: 'Mar 2020' },
  { run: 'O4', from: 'May 2023', to: 'Nov 18, 2025' },
];

/**
 * Releases of the Gravitational-Wave Transient Catalog: confident events (probability of being astrophysical at least 0.5).
 * Totals as given in each release: GWTC-1 11, GWTC-3 90, GWTC-5.0 390, GWTC-6.0 490; GWTC-4.0 added 128.
 */
export const GW_CATALOGS: { name: string; released: string; covers: string; added: number; total: number | null }[] = [
  { name: 'GWTC-1', released: 'Dec 2018', covers: 'O1 and O2', added: 11, total: 11 },
  { name: 'GWTC-2 and 3', released: '2020 to 2021', covers: 'O3', added: 79, total: 90 },
  { name: 'GWTC-4.0', released: 'Aug 2025', covers: 'O4, first part', added: 128, total: null },
  { name: 'GWTC-5.0', released: 'May 2026', covers: 'O4, second part', added: 161, total: 390 },
  { name: 'GWTC-6.0', released: 'Dec 2026', covers: 'O4, final part', added: 100, total: 490 },
];
