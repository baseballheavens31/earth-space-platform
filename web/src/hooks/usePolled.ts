import { useCallback, useEffect, useRef, useState } from 'react';
import { ProviderError } from '@esi/core';

export interface Polled<T> {
  data: T | null;
  error: ProviderError | null;
  loading: boolean;
  refreshing: boolean;
  refresh: () => void;
}

function toProviderError(err: unknown, what: string): ProviderError {
  if (err instanceof ProviderError) return err;
  return new ProviderError('network', `Something went wrong while loading ${what}.`);
}

/**
 * Fetch once, then re-fetch on an interval while the tab is visible. Old data stays on screen
 * during a refresh and after a failed refresh (the page says so); nothing is filled in.
 */
export function usePolled<T>(fetcher: (signal: AbortSignal) => Promise<T>, refreshMs: number, what: string, key = ''): Polled<T> {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<ProviderError | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const loadRef = useRef<(() => void) | null>(null);
  const fetcherRef = useRef(fetcher);
  fetcherRef.current = fetcher;

  useEffect(() => {
    const ctrl = new AbortController();
    let cancelled = false;
    setData(null);
    setError(null);
    setLoading(true);
    const load = async (initial: boolean) => {
      if (!initial) setRefreshing(true);
      try {
        const res = await fetcherRef.current(ctrl.signal);
        if (cancelled) return;
        setData(res);
        setError(null);
      } catch (err) {
        if (cancelled) return;
        const pe = toProviderError(err, what);
        if (pe.kind !== 'aborted') setError(pe);
      } finally {
        if (!cancelled) {
          setLoading(false);
          setRefreshing(false);
        }
      }
    };
    loadRef.current = () => void load(false);
    void load(true);
    const id = setInterval(() => {
      if (document.visibilityState === 'visible') void load(false);
    }, refreshMs);
    return () => {
      cancelled = true;
      ctrl.abort();
      clearInterval(id);
    };
  }, [refreshMs, what, key]);

  const refresh = useCallback(() => loadRef.current?.(), []);
  return { data, error, loading, refreshing, refresh };
}
