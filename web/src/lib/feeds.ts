import type { EarthquakeEvent, UsgsMagFeed, UsgsPeriod } from '@esi/core';

/** What the visitor chooses. `mag` is the feed floor; `min` is an optional extra client-side floor. */
export type MagFloor = 'all' | '1.0' | '2.5' | '4.5' | 'significant';
export type SortKey = 'time' | 'magnitude';

export interface QuakeParams {
  period: UsgsPeriod;
  mag: MagFloor;
  /** Extra client-side minimum magnitude (e.g. 6 from the "6.0+" preset). */
  min: number | null;
  sort: SortKey;
}

export const PERIODS: { id: UsgsPeriod; label: string; long: string }[] = [
  { id: 'hour', label: 'Past hour', long: 'the past hour' },
  { id: 'day', label: 'Past day', long: 'the past 24 hours' },
  { id: 'week', label: 'Past 7 days', long: 'the past 7 days' },
  { id: 'month', label: 'Past 30 days', long: 'the past 30 days' },
];

export interface MagPreset {
  id: string;
  label: string;
  mag: MagFloor;
  min: number | null;
}

export const MAG_PRESETS: MagPreset[] = [
  { id: 'all', label: 'All magnitudes', mag: 'all', min: null },
  { id: '1.0', label: 'M1.0 and above', mag: '1.0', min: null },
  { id: '2.5', label: 'M2.5 and above', mag: '2.5', min: null },
  { id: '4.5', label: 'M4.5 and above', mag: '4.5', min: null },
  { id: '6', label: 'M6.0 and above', mag: '4.5', min: 6 },
  { id: 'significant', label: 'Significant events only', mag: 'significant', min: null },
];

/**
 * The 30-day feeds for "all" and "1.0" are expected to be very large (thousands
 * of records, several megabytes), which is too heavy to fetch in a browser on
 * every visit. They are hidden for that window and the reason is explained in
 * the UI. Exact sizes are unverified from this build environment.
 */
export function presetsFor(period: UsgsPeriod): MagPreset[] {
  return period === 'month' ? MAG_PRESETS.filter((p) => p.id !== 'all' && p.id !== '1.0') : MAG_PRESETS;
}

export function presetIdFor(p: Pick<QuakeParams, 'mag' | 'min'>): string {
  const hit = MAG_PRESETS.find((x) => x.mag === p.mag && x.min === p.min);
  return hit ? hit.id : 'custom';
}

const PERIOD_IDS = PERIODS.map((p) => p.id);
const MAG_IDS: MagFloor[] = ['all', '1.0', '2.5', '4.5', 'significant'];

export function readParams(sp: URLSearchParams): QuakeParams {
  const rawPeriod = sp.get('period');
  const period = (PERIOD_IDS as string[]).includes(rawPeriod ?? '') ? (rawPeriod as UsgsPeriod) : 'day';
  const rawMag = sp.get('mag');
  let mag: MagFloor = (MAG_IDS as string[]).includes(rawMag ?? '') ? (rawMag as MagFloor) : '2.5';
  const rawMin = Number(sp.get('min'));
  const min = sp.get('min') !== null && Number.isFinite(rawMin) && rawMin > 0 && rawMin <= 10 ? rawMin : null;
  // Month + very large feeds are not offered; fall back to the closest allowed floor.
  if (period === 'month' && (mag === 'all' || mag === '1.0')) mag = '2.5';
  const sort: SortKey = sp.get('sort') === 'magnitude' ? 'magnitude' : 'time';
  return { period, mag, min, sort };
}

export function writeParams(p: QuakeParams, selected?: string | null): URLSearchParams {
  const sp = new URLSearchParams();
  if (p.period !== 'day') sp.set('period', p.period);
  if (p.mag !== '2.5') sp.set('mag', p.mag);
  if (p.min !== null) sp.set('min', String(p.min));
  if (p.sort !== 'time') sp.set('sort', p.sort);
  if (selected) sp.set('sel', selected);
  return sp;
}

export function feedFor(p: QuakeParams): { mag: UsgsMagFeed; period: UsgsPeriod } {
  return { mag: p.mag, period: p.period };
}

export function applyClientFilters(events: EarthquakeEvent[], p: QuakeParams): EarthquakeEvent[] {
  let out = events;
  if (p.min !== null) out = out.filter((e) => (e.ext.magnitude ?? -Infinity) >= (p.min as number));
  return out;
}

export function sortEvents(events: EarthquakeEvent[], sort: SortKey): EarthquakeEvent[] {
  const copy = [...events];
  if (sort === 'magnitude') {
    copy.sort((a, b) => (b.ext.magnitude ?? -99) - (a.ext.magnitude ?? -99) || b.occurredAt.localeCompare(a.occurredAt));
  } else {
    copy.sort((a, b) => b.occurredAt.localeCompare(a.occurredAt));
  }
  return copy;
}

/** Builds the /earthquakes URL for "magnitude N or more" using the closest feed floor at or below N. */
export function quakeLinkForMinMagnitude(minMagnitude: number, period: UsgsPeriod = 'week'): string {
  let mag: MagFloor;
  let floor: number;
  if (minMagnitude >= 4.5) {
    mag = '4.5';
    floor = 4.5;
  } else if (minMagnitude >= 2.5) {
    mag = '2.5';
    floor = 2.5;
  } else if (minMagnitude >= 1) {
    mag = '1.0';
    floor = 1;
  } else {
    mag = 'all';
    floor = 0;
  }
  const params: QuakeParams = {
    period,
    mag,
    min: minMagnitude > floor ? minMagnitude : null,
    sort: 'magnitude',
  };
  const qs = writeParams(params).toString();
  return qs ? `/earthquakes?${qs}` : '/earthquakes';
}

/** Sentence-friendly description of the magnitude filter, e.g. "magnitude 2.5 and above". */
export function describeFloor(p: Pick<QuakeParams, 'mag' | 'min'>): string {
  if (p.min !== null) return `magnitude ${p.min} and above`;
  switch (p.mag) {
    case 'all':
      return 'all magnitudes';
    case 'significant':
      return 'significant events only';
    default:
      return `magnitude ${p.mag} and above`;
  }
}
