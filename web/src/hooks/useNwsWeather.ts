import { useCallback } from 'react';
import { fetchNwsWeather } from '@esi/core';
import { NWS_BASE } from '../lib/config';
import { usePolled } from './usePolled';

/** The NWS forecast, hourly forecast and sky cover for a place; null data outside the US. Refreshes hourly. */
export function useNwsWeather(lat: number, lon: number) {
  return usePolled(
    useCallback((signal: AbortSignal) => fetchNwsWeather(lat, lon, signal, NWS_BASE), [lat, lon]),
    60 * 60_000,
    'the forecast',
    `${lat},${lon}`,
  );
}
