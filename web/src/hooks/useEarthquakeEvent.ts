import { useEffect, useState } from 'react';
import {
  ProviderError,
  fetchUsgsEvent,
  fetchUsgsNearby,
  type EarthquakeEvent,
  type FeedResult,
} from '@esi/core';
import { USGS_BASE } from '../lib/config';
import { publishEvents } from '../lib/eventStore';
import { toProviderError } from './useEarthquakeFeed';

export type EventState =
  | { status: 'loading' }
  | { status: 'error'; error: ProviderError }
  | { status: 'ready'; event: EarthquakeEvent };

export function useEarthquakeEvent(id: string): EventState {
  const [state, setState] = useState<EventState>({ status: 'loading' });

  useEffect(() => {
    const ctrl = new AbortController();
    let cancelled = false;
    setState({ status: 'loading' });
    fetchUsgsEvent(id, { baseUrl: USGS_BASE, signal: ctrl.signal })
      .then((event) => {
        if (cancelled) return;
        publishEvents([event]);
        setState({ status: 'ready', event });
      })
      .catch((err) => {
        if (cancelled) return;
        const pe = toProviderError(err);
        if (pe.kind !== 'aborted') setState({ status: 'error', error: pe });
      });
    return () => {
      cancelled = true;
      ctrl.abort();
    };
  }, [id]);

  return state;
}

export const NEARBY_RADIUS_KM = 250;
export const NEARBY_DAYS = 30;
export const NEARBY_MIN_MAG = 2.5;

export type NearbyState =
  | { status: 'loading' }
  | { status: 'error'; error: ProviderError }
  | { status: 'ready'; result: FeedResult<EarthquakeEvent>; others: EarthquakeEvent[] };

export function useNearbyEarthquakes(event: EarthquakeEvent | null): NearbyState {
  const [state, setState] = useState<NearbyState>({ status: 'loading' });
  const key = event?.providerEventId ?? null;

  useEffect(() => {
    if (!event) return;
    const ctrl = new AbortController();
    let cancelled = false;
    setState({ status: 'loading' });
    fetchUsgsNearby(
      {
        lat: event.location.lat,
        lon: event.location.lon,
        radiusKm: NEARBY_RADIUS_KM,
        days: NEARBY_DAYS,
        minMagnitude: NEARBY_MIN_MAG,
        limit: 300,
      },
      { baseUrl: USGS_BASE, signal: ctrl.signal },
    )
      .then((result) => {
        if (cancelled) return;
        publishEvents(result.events);
        setState({
          status: 'ready',
          result,
          others: result.events.filter((e) => e.providerEventId !== event.providerEventId),
        });
      })
      .catch((err) => {
        if (cancelled) return;
        const pe = toProviderError(err);
        if (pe.kind !== 'aborted') setState({ status: 'error', error: pe });
      });
    return () => {
      cancelled = true;
      ctrl.abort();
    };
    // `event` identity is keyed by providerEventId on purpose.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  return state;
}
