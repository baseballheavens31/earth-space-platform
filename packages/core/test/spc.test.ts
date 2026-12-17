import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { countByKind, parseStormReports, reportDay } from '../src/providers/spc';

const csv = readFileSync(resolve(__dirname, 'recorded/spc-reports-251228.csv'), 'utf8');

describe('SPC storm reports (recorded, 28 December 2025)', () => {
  const r = parseStormReports(csv, '251228');
  it('reads all three sections', () => {
    expect(countByKind(r)).toEqual({ tornado: 4, wind: 5, hail: 2 });
  });
  it('puts times before 12:00 UTC on the next calendar day, newest first', () => {
    expect(r[0]).toMatchObject({ kind: 'wind', time: '2025-12-29T11:42:00.000Z', place: '3 ESE Jackson', state: 'MO' });
    const linton = r.find((x) => x.place === '1 WSW Linton')!;
    expect(linton.time).toBe('2025-12-29T00:18:00.000Z');
    expect(linton.comment.startsWith('*** 1 INJ ***')).toBe(true);
    expect(linton.office).toBe('IND');
  });
  it('reads magnitudes: wind in mph, hail in inches, tornado none', () => {
    expect(r.find((x) => x.place === '1 NNW Forrest')!.magnitude).toBe(80);
    expect(r.find((x) => x.place === 'Fairview')!.magnitude).toBeNull();
    expect(r.find((x) => x.place === 'Pekin')!.magnitude).toBe(1);
    expect(r.find((x) => x.kind === 'tornado')!.magnitude).toBeNull();
  });
  it('keeps commas inside comments', () => {
    const odd = parseStormReports(
      'Time,Size,Location,County,State,Lat,Lon,Comments\n1300,175,Town,County,TX,30.1,-97.2,Hail, golf ball size, broke windows. (EWX)\n',
      '251228',
    );
    expect(odd[0]).toMatchObject({ magnitude: 1.75, comment: 'Hail, golf ball size, broke windows.', office: 'EWX' });
  });
  it('works out the current report day', () => {
    expect(reportDay(new Date('2026-12-17T06:00:00Z'))).toBe('261216');
    expect(reportDay(new Date('2026-12-17T13:00:00Z'))).toBe('261217');
  });
});
