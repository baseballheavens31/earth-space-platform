import { describe, expect, it } from 'vitest';
import { parseSatcat } from './batch11';
import { filterSats, meanAltitudeKm, sortSats, summarize, yearsUp } from './satcatView';

// Real catalog rows (CelesTrak SATCAT, trimmed to the fields we read).
const list = parseSatcat([
  { OBJECT_NAME: 'HST', OBJECT_ID: '1990-037B', NORAD_CAT_ID: 20580, OBJECT_TYPE: 'PAY', OPS_STATUS_CODE: '+', OWNER: 'US', LAUNCH_DATE: '1990-04-24', DECAY_DATE: '', PERIOD: 95.2, APOGEE: 520, PERIGEE: 510 },
  { OBJECT_NAME: 'ISS (ZARYA)', OBJECT_ID: '1998-067A', NORAD_CAT_ID: 25544, OBJECT_TYPE: 'PAY', OPS_STATUS_CODE: '+', OWNER: 'ISS', LAUNCH_DATE: '1998-11-20', DECAY_DATE: '', PERIOD: 92.9, APOGEE: 422, PERIGEE: 415 },
  { OBJECT_NAME: 'SL-1 R/B', OBJECT_ID: '1957-001A', NORAD_CAT_ID: 1, OBJECT_TYPE: 'R/B', OPS_STATUS_CODE: 'D', OWNER: 'CIS', LAUNCH_DATE: '1957-10-04', DECAY_DATE: '1957-12-01', PERIOD: 96.2, APOGEE: 938, PERIGEE: 214 },
  { OBJECT_NAME: 'SPUTNIK 1', OBJECT_ID: '1957-001B', NORAD_CAT_ID: 2, OBJECT_TYPE: 'PAY', OPS_STATUS_CODE: 'D', OWNER: 'CIS', LAUNCH_DATE: '1957-10-04', DECAY_DATE: '1958-01-03', PERIOD: 96.1, APOGEE: 1080, PERIGEE: 64 },
  { OBJECT_NAME: 'FENGYUN 1C DEB', OBJECT_ID: '1999-025AAA', NORAD_CAT_ID: 29716, OBJECT_TYPE: 'DEB', OPS_STATUS_CODE: '', OWNER: 'PRC', LAUNCH_DATE: '1999-05-10', DECAY_DATE: '', PERIOD: 100.8, APOGEE: 900, PERIGEE: 800 },
]);

describe('satellite catalog view', () => {
  it('filters by kind and whether still in orbit', () => {
    expect(filterSats(list, 'payloads', 'any').map((s) => s.norad)).toEqual([20580, 25544, 2]);
    expect(filterSats(list, 'no-debris', 'up').map((s) => s.norad)).toEqual([20580, 25544]);
    expect(filterSats(list, 'all', 'down').map((s) => s.norad)).toEqual([1, 2]);
  });

  it('sorts by launch date and number', () => {
    expect(sortSats(list, 'newest').map((s) => s.norad)).toEqual([29716, 25544, 20580, 2, 1]);
    expect(sortSats(list, 'oldest')[0]!.norad).toBe(1);
    expect(sortSats(list, 'name')[0]!.name).toBe('FENGYUN 1C DEB');
  });

  it('counts what was found', () => {
    expect(summarize(list)).toEqual({ total: 5, inOrbit: 3, down: 2, payloads: 3, working: 2, rocketBodies: 1, debris: 1 });
  });

  it('works out years in orbit', () => {
    // Sputnik 1: 4 Oct 1957 to 3 Jan 1958, under a year. Hubble: launched 24 Apr 1990, 36 full years by 31 Dec 2026.
    expect(yearsUp(list[3]!, new Date('2026-12-31'))).toBe(0);
    expect(yearsUp(list[0]!, new Date('2026-12-31'))).toBe(36);
    expect(meanAltitudeKm(list[1]!)).toBe(418.5);
  });
});
