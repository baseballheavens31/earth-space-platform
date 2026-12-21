import { describe, expect, it } from 'vitest';
import { parseLatest, parseSites, parseWeek, tidyUsgsName } from '../src/providers/usgsWater';

const now = Date.parse('2026-12-20T23:30:00Z');
const latest = {
  type: 'FeatureCollection',
  features: [
    { properties: { monitoring_location_id: 'USGS-01646500', parameter_code: '00060', time: '2026-12-20T23:15:00+00:00', value: '4560', unit_of_measure: 'ft^3/s' }, geometry: { coordinates: [-77.127, 38.949] } },
    { properties: { monitoring_location_id: 'USGS-01646500', parameter_code: '00060', time: '2026-12-20T22:00:00+00:00', value: '4400', unit_of_measure: 'ft^3/s' }, geometry: { coordinates: [-77.127, 38.949] } },
    { properties: { monitoring_location_id: 'USGS-01648000', parameter_code: '00060', time: '2026-03-19T14:15:00+00:00', value: '81.7', unit_of_measure: 'ft^3/s' }, geometry: { coordinates: [-77.04, 38.97] } },
    { properties: { monitoring_location_id: 'USGS-X', parameter_code: '00060', time: '2026-12-20T23:15:00+00:00', value: '-999999' }, geometry: { coordinates: [-77, 38] } },
  ],
};

describe('USGS water data', () => {
  it('keeps the newest recent reading per gauge and drops stale or missing values', () => {
    const r = parseLatest(latest, now);
    expect(r.length).toBe(1);
    expect(r[0]!.value).toBe(4560);
  });
  it('tidies all-caps gauge names', () => {
    expect(tidyUsgsName('POTOMAC RIVER NEAR WASH, DC LITTLE FALLS PUMP STA')).toBe('Potomac River near Wash, DC Little Falls Pump Sta');
    expect(tidyUsgsName('Rock Creek at Sherrill Drive')).toBe('Rock Creek at Sherrill Drive');
  });
  it('reads site names and a week of values', () => {
    const s = parseSites({ features: [{ id: 'USGS-01646500', properties: { monitoring_location_name: 'POTOMAC RIVER NEAR WASH, DC', state_name: 'Maryland' } }] });
    expect(s.get('USGS-01646500')!.name).toBe('Potomac River near Wash, DC');
    expect(parseWeek({ features: [{ properties: { time: '2026-12-20T01:00:00Z', value: '2' } }, { properties: { time: '2026-12-19T01:00:00Z', value: '1' } }] })).toEqual([
      { t: Date.parse('2026-12-19T01:00:00Z'), v: 1 },
      { t: Date.parse('2026-12-20T01:00:00Z'), v: 2 },
    ]);
  });
});
