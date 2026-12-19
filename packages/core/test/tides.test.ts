import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { parseTidePredictions, parseTideStations, tideNow, tidePredictionsUrl, tidyStationName } from '../src/providers/tides';

const rec = (f: string) => JSON.parse(readFileSync(resolve(__dirname, 'recorded', f), 'utf8'));

describe('NOAA tide predictions (recorded, The Battery)', () => {
  const tides = parseTidePredictions(rec('noaa-tides-8518750-hilo.json'));
  it('reads highs and lows as UTC', () => {
    expect(tides).toHaveLength(7);
    expect(tides[0]).toEqual({ time: '2026-12-16T05:48:00.000Z', heightM: 1.152, type: 'high' });
    expect(tides[3]).toMatchObject({ type: 'low', heightM: 0.151 });
  });
  it('says whether the tide is rising and what comes next', () => {
    const t = tideNow(tides, Date.parse('2026-12-16T21:00:00Z'));
    expect(t.rising).toBe(false);
    expect(t.prev?.time).toBe('2026-12-16T17:44:00.000Z');
    expect(t.nextLow?.time).toBe('2026-12-17T00:17:00.000Z');
    expect(t.nextHigh?.time).toBe('2026-12-17T06:28:00.000Z');
  });
  it('surfaces NOAA error messages and skips bad rows', () => {
    expect(() => parseTidePredictions({ error: { message: 'No Predictions data was found.' } })).toThrow(/No Predictions/);
    expect(
      parseTidePredictions({
        predictions: [
          { t: 'x', v: '1', type: 'H' },
          { t: '2026-12-16 05:48', v: 'NaN', type: 'H' },
          { t: '2026-12-16 05:48', v: '1', type: 'Q' },
        ],
      }),
    ).toEqual([]);
  });
  it('asks for MLLW heights in metres, UTC, identifying this app', () => {
    const u = new URL(tidePredictionsUrl('8518750', new Date('2026-12-16T21:00:00Z')));
    expect(Object.fromEntries(u.searchParams)).toMatchObject({
      station: '8518750',
      datum: 'MLLW',
      time_zone: 'gmt',
      interval: 'hilo',
      units: 'metric',
      begin_date: '20261216',
      application: 'earth-space-intelligence',
    });
  });
});

describe('tide stations', () => {
  it('tidies capitalised names and reads the lookup result', () => {
    expect(tidyStationName('NEW YORK (The Battery)')).toBe('New York (The Battery)');
    expect(tidyStationName('MOKU O LOE')).toBe('Moku O Loe');
    const s = parseTideStations([
      { id: '1612340', name: 'HONOLULU', state: 'HI', lat: 21.3, lon: -157.86, reference: true, distance_km: 0.8 },
      { id: 5 },
    ]);
    expect(s).toEqual([{ id: '1612340', name: 'Honolulu', state: 'HI', lat: 21.3, lon: -157.86, reference: true, distanceKm: 0.8 }]);
  });
});

describe('tide curve', () => {
  it('reads 30-minute predictions as UTC', async () => {
    const { parseTideCurve, tideCurveUrl } = await import('../src/providers/tides');
    const pts = parseTideCurve({ predictions: [{ t: '2026-12-19 06:30', v: '1.234' }, { t: '2026-12-19 07:00', v: 'x' }] });
    expect(pts).toEqual([{ time: '2026-12-19T06:30:00Z', heightM: 1.234 }]);
    expect(() => parseTideCurve({ error: { message: 'No Predictions data was found.' } })).toThrow('No Predictions');
    const u = new URL(tideCurveUrl('8518750', new Date('2026-12-19T12:00:00Z'), 'https://x/api'));
    expect(u.searchParams.get('interval')).toBe('30');
    expect(u.searchParams.get('begin_date')).toBe('20261219 06:00');
  });
});
