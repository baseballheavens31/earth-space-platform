import { describe, expect, it } from 'vitest';
import { aodTileTemplate, aqiCategory, parseAirNow } from '../src/providers/air';

describe('AQI categories', () => {
  it('uses the EPA breakpoints', () => {
    expect([0, 50, 51, 100, 101, 150, 151, 200, 201, 300, 301, 500].map((v) => aqiCategory(v).name)).toEqual([
      'Good',
      'Good',
      'Moderate',
      'Moderate',
      'Unhealthy for sensitive groups',
      'Unhealthy for sensitive groups',
      'Unhealthy',
      'Unhealthy',
      'Very unhealthy',
      'Very unhealthy',
      'Hazardous',
      'Hazardous',
    ]);
  });
});

// SYNTHETIC: shaped like AirNow's documented latLong responses (docs.airnowapi.org); not yet checked against a
// live answer because no key is configured.
const sample = {
  observations: [
    {
      DateObserved: '2026-12-17 ',
      HourObserved: 9,
      LocalTimeZone: 'EST',
      ReportingArea: 'New York City',
      StateCode: 'NY',
      Latitude: 40.7,
      Longitude: -73.9,
      ParameterName: 'O3',
      AQI: 22,
      Category: { Number: 1, Name: 'Good' },
    },
    {
      DateObserved: '2026-12-17 ',
      HourObserved: 9,
      LocalTimeZone: 'EST',
      ReportingArea: 'New York City',
      StateCode: 'NY',
      Latitude: 40.7,
      Longitude: -73.9,
      ParameterName: 'PM2.5',
      AQI: 61,
      Category: { Number: 2, Name: 'Moderate' },
    },
    { ParameterName: 'PM10', AQI: -1 },
  ],
  forecast: [
    {
      DateIssue: '2026-12-17 ',
      DateForecast: '2026-12-18 ',
      ReportingArea: 'New York City',
      ParameterName: 'PM2.5',
      AQI: -1,
      Category: { Number: 2, Name: 'Moderate' },
      ActionDay: false,
    },
  ],
};

describe('AirNow answer', () => {
  it('reads readings worst first, with names and the local hour', () => {
    const r = parseAirNow(sample)!;
    expect(r.readings).toEqual([
      {
        pollutant: 'Fine particles (PM2.5)',
        aqi: 61,
        category: 'Moderate',
        area: 'New York City',
        state: 'NY',
        observedLocal: '2026-12-17 09:00 EST',
      },
      { pollutant: 'Ozone', aqi: 22, category: 'Good', area: 'New York City', state: 'NY', observedLocal: '2026-12-17 09:00 EST' },
    ]);
    expect(r.forecast).toEqual([
      { date: '2026-12-18', pollutant: 'Fine particles (PM2.5)', aqi: null, category: 'Moderate', actionDay: false, area: 'New York City' },
    ]);
  });
  it('returns null for the not-configured answer', () => {
    expect(parseAirNow({ configured: false })).toBeNull();
  });
});

describe('aerosol layer', () => {
  it('builds the tile template', () => {
    expect(aodTileTemplate('2026-12-16', 'https://x')).toBe(
      'https://x/VIIRS_NOAA20_AOD_Deep_Blue_Land_Ocean/default/2026-12-16/GoogleMapsCompatible_Level6/{z}/{y}/{x}.png',
    );
  });
});
