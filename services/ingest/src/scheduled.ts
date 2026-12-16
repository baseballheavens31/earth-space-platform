/**
 * One scheduled ingestion pass, shared by the Node CLI and the Supabase Edge Function.
 * Fetches each USGS feed, ingests it, then checks events that vanished from it.
 */
import {
  ProviderError,
  USGS_DEFAULT_BASE,
  fetchUsgsEvent,
  parseUsgsFeed,
  usgsFeedUrl,
  type UsgsMagFeed,
  type UsgsPeriod,
} from '@esi/core';
import { ingestUsgsFeed } from './ingest';
import type { Store } from './model';
import { reconcileVanished, type DetailCheck } from './reconcile';

export interface FeedSpec {
  mag: UsgsMagFeed;
  period: UsgsPeriod;
}

const WINDOW_MS: Record<UsgsPeriod, number> = { hour: 3_600_000, day: 86_400_000, week: 7 * 86_400_000, month: 30 * 86_400_000 };

export async function runUsgsPass(store: Store, feeds: FeedSpec[], base: string = USGS_DEFAULT_BASE, fetchImpl: typeof fetch = fetch) {
  const results: Record<string, unknown>[] = [];
  for (const f of feeds) {
    const name = `${f.mag}_${f.period}`;
    const requestUrl = usgsFeedUrl(f.mag, f.period, base);
    try {
      const res = await fetchImpl(requestUrl);
      const rawText = await res.text();
      if (!res.ok) throw new Error(`HTTP ${res.status} from ${requestUrl}`);
      const summary = await ingestUsgsFeed(store, { requestUrl, rawText, httpStatus: res.status });
      let reconcile: unknown = null;
      // 'significant' is not a magnitude floor, so absence from it proves nothing.
      if (!summary.unchanged && f.mag !== 'significant') {
        const feed = parseUsgsFeed(JSON.parse(rawText), { fetchedAt: new Date().toISOString(), sourceUrl: requestUrl });
        const generated = feed.generatedAt ? Date.parse(feed.generatedAt) : Date.now();
        const checkDetail: DetailCheck = async (id) => {
          try {
            const ev = await fetchUsgsEvent(id, { baseUrl: base, fetch: fetchImpl });
            return ev.status === 'deleted' ? 'deleted' : 'exists';
          } catch (err) {
            return err instanceof ProviderError && err.kind === 'not-found' ? 'deleted' : 'unknown';
          }
        };
        reconcile = await reconcileVanished(store, {
          runId: summary.runId,
          feedEventIds: feed.events.map((e) => e.id),
          sinceIso: new Date(generated - WINDOW_MS[f.period]).toISOString(),
          minMag: f.mag === 'all' ? -10 : Number.parseFloat(f.mag),
          checkDetail,
        });
      }
      results.push({ feed: name, ok: true, ...summary, reconcile });
    } catch (err) {
      results.push({ feed: name, ok: false, error: err instanceof Error ? err.message : String(err) });
    }
  }
  return results;
}
