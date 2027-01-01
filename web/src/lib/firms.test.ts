import { describe, expect, it } from 'vitest';
import { hotspotsNear, parseFirmsCsv } from './firms';

const HEAD = 'latitude,longitude,bright_ti4,scan,track,acq_date,acq_time,satellite,instrument,confidence,version,bright_ti5,frp,daynight';
const row = (lat: number, lon: number, date: string, time: string, conf: string, frp: string, sat = 'N20', dn = 'D') =>
  `${lat},${lon},330.1,0.4,0.37,${date},${time},${sat},VIIRS,${conf},2.0NRT,290.2,${frp},${dn}`;

describe('parseFirmsCsv', () => {
  it('reads VIIRS rows with time, power, confidence, satellite and night', () => {
    const h = parseFirmsCsv(
      [HEAD, row(34.1, -118.2, '2027-01-01', '0942', 'h', '12.5', 'N', 'N'), row(34.2, -118.3, '2027-01-01', '105', 'n', '')].join('\n'),
    );
    expect(h).toHaveLength(2);
    expect(h[0]).toMatchObject({ lat: 34.1, lon: -118.2, frp: 12.5, confidence: 'high', satellite: 'Suomi NPP', night: true });
    expect(new Date(h[0]!.atMs).toISOString()).toBe('2027-01-01T09:42:00.000Z');
    expect(new Date(h[1]!.atMs).toISOString()).toBe('2027-01-01T01:05:00.000Z');
    expect(h[1]).toMatchObject({ frp: null, confidence: 'nominal', satellite: 'NOAA-20', night: false });
  });
  it('returns nothing for an error message or an empty answer, and skips bad rows', () => {
    expect(parseFirmsCsv('Invalid MAP_KEY.')).toEqual([]);
    expect(parseFirmsCsv(HEAD)).toEqual([]);
    expect(
      parseFirmsCsv([HEAD, 'x,y,1,1,1,bad,date,N,VIIRS,n,2,1,1,D', row(1, 2, '2027-01-01', '0000', 'n', '1')].join('\n')),
    ).toHaveLength(1);
  });
});

describe('hotspotsNear', () => {
  const now = Date.parse('2027-01-01T12:00:00Z');
  const csv = [
    HEAD,
    // A fire 20 km north of the place, seen as three pixels, one repeated by the other satellite in the same hour.
    row(34.23, -118.24, '2027-01-01', '0930', 'h', '40'),
    row(34.235, -118.245, '2027-01-01', '0930', 'n', '15'),
    row(34.24, -118.24, '2027-01-01', '1020', 'n', '8'),
    row(34.23, -118.24, '2027-01-01', '0935', 'n', '39', 'N'),
    // A small one 60 km east.
    row(34.05, -117.59, '2027-01-01', '1100', 'n', '3'),
    // Dropped: low confidence, too old, too far.
    row(34.06, -118.25, '2027-01-01', '1100', 'l', '2'),
    row(34.07, -118.25, '2026-12-30', '1100', 'h', '50'),
    row(40.7, -74.0, '2027-01-01', '1100', 'h', '50'),
  ].join('\n');
  const all = parseFirmsCsv(csv);
  it('joins pixels of one fire, nearest first, and drops low, old and far detections', () => {
    const r = hotspotsNear(all, 34.05, -118.24, now);
    expect(r.total).toBe(4);
    expect(r.clusters).toHaveLength(2);
    expect(r.clusters[0]).toMatchObject({ count: 3, maxFrp: 40, highConfidence: true });
    expect(Math.round(r.clusters[0]!.distanceKm)).toBe(20);
    expect(Math.round(r.clusters[0]!.bearing / 45) % 8).toBe(0); // north
    expect(new Date(r.clusters[0]!.latestMs).toISOString()).toBe('2027-01-01T10:20:00.000Z');
    expect(r.clusters[1]).toMatchObject({ count: 1, highConfidence: false });
    expect(Math.round(r.clusters[1]!.bearing / 45) % 8).toBe(2); // east
  });
  it('is empty when nothing is near', () => {
    expect(hotspotsNear(all, -33.9, 18.4, now)).toEqual({ total: 0, clusters: [] });
  });
});
