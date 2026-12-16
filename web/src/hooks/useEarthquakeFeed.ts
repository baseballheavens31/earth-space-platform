import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ProviderError,
  fetchUsgsFeed,
  type EarthquakeEvent,
  type FeedResult,
  type UsgsMagFeed,
  type UsgsPeriod,
} from '@esi/core';
import { REFRESH_MS, USGS_BASE } from '../lib/config';
import { publishEvents } from '../lib/eventStore';

export interface FeedState {
  data: FeedResult<EarthquakeEvent> | null;
  error: ProviderError | null;
  /** True only while there is nothing to show yet. */
  loading: boolean;
  /** True while re-fetching with older data still on screen. */
  refreshing: boolean;
  refresh: () => void;
}

export function toProviderError(err: unknown): ProviderError {
  if (err instanceof ProviderError) return err;
  return new ProviderError('network', 'Something went wrong while loading earthquake data.');
}

export function useEarthquakeFeed(mag: UsgsMagFeed, period: UsgsPeriod, refreshMs: number = REFRESH_MS): FeedState {
  const [data, setData] = useState<FeedResult<EarthquakeEvent> | null>(null);
  const [error, setError] = useState<ProviderError | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const loadRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    const ctrl = new AbortController();
    let cancelled = false;
    setData(null);
    setError(null);
    setLoading(true);

    const load = async (initial: boolean) => {
      if (!initial) setRefreshing(true);
      try {
        const res = await fetchUsgsFeed(mag, period, { baseUrl: USGS_BASE, signal: ctrl.signal });
        if (cancelled) return;
        setData(res);
        setError(null);
        publishEvents(res.events);
      } catch (err) {
        if (cancelled) return;
        const pe = toProviderError(err);
        if (pe.kind === 'aborted') return;
        setError(pe);
      } finally {
        if (!cancelled) {
          setLoading(false);
          setRefreshing(false);
        }
      }
    };

    loadRef.current = () => void load(false);
    void load(true);
    const interval = setInterval(() => {
      if (document.visibilityState === 'visible') void load(false);
    }, refreshMs);

    return () => {
      cancelled = true;
      ctrl.abort();
      clearInterval(interval);
    };
  }, [mag, period, refreshMs]);

  const refresh = useCallback(() => loadRef.current?.(), []);
  return { data, error, loading, refreshing, refresh };
}
