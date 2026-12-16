/**
 * CLI: fetch one or more USGS summary feeds and ingest them.
 *
 *   SUPABASE_URL=... SUPABASE_SERVICE_ROLE_KEY=... npm run run:usgs -w @esi/ingest -- 2.5_day all_hour
 *
 * Required environment (see docs/07-credentials-and-blockers.md):
 *   SUPABASE_URL                 project URL
 *   SUPABASE_SERVICE_ROLE_KEY    server-only secret. NEVER expose to the browser.
 * Optional:
 *   USGS_BASE                    override the USGS host (tests only)
 *
 * Exit code 0 only if every feed ingested; 1 otherwise, so a scheduler can alert.
 */
import {
  ProviderError,
  USGS_DEFAULT_BASE,
  USGS_MAG_FEEDS,
  USGS_PERIODS,
  fetchUsgsEvent,
  parseUsgsFeed,
  usgsFeedUrl,
  type UsgsMagFeed,
  type UsgsPeriod,
} from '@esi/core';
import { reconcileVanished, type DetailCheck } from './reconcile';
import { ingestUsgsFeed } from './ingest';
import { SupabaseStore } from './supabaseStore';

function parseFeedArg(arg: string): { mag: UsgsMagFeed; period: UsgsPeriod } {
  const [mag, period] = arg.split('_');
  if (!USGS_MAG_FEEDS.includes(mag as UsgsMagFeed) || !USGS_PERIODS.includes(period as UsgsPeriod)) {
    throw new Error(`Unknown feed "${arg}". Use <${USGS_MAG_FEEDS.join('|')}>_<${USGS_PERIODS.join('|')}>, e.g. 2.5_day.`);
  }
  return { mag: mag as UsgsMagFeed, period: period as UsgsPeriod };
}

async function main(): Promise<number> {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) {
    console.error('Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY. See docs/07-credentials-and-blockers.md.');
    return 1;
  }
  const feeds = (process.argv.slice(2).length ? process.argv.slice(2) : ['all_hour', '2.5_day']).map(parseFeedArg);
  const base = process.env.USGS_BASE ?? USGS_DEFAULT_BASE;
  const store = new SupabaseStore(url, key);

  let failures = 0;
  for (const f of feeds) {
    const requestUrl = usgsFeedUrl(f.mag, f.period, base);
    try {
      const res = await fetch(requestUrl);
      const rawText = await res.text();
      if (!res.ok) throw new Error(`HTTP ${res.status} from ${requestUrl}`);
      const summary = await ingestUsgsFeed(store, { requestUrl, rawText, httpStatus: res.status });
      console.log(JSON.stringify({ feed: `${f.mag}_${f.period}`, ...summary }));

      // 'significant' is not a magnitude floor, so absence from it says nothing about deletion.
      if (!summary.unchanged && f.mag !== 'significant') {
        const feed = parseUsgsFeed(JSON.parse(rawText), { fetchedAt: new Date().toISOString(), sourceUrl: requestUrl });
        const windowMs = { hour: 3_600_000, day: 86_400_000, week: 7 * 86_400_000, month: 30 * 86_400_000 }[f.period];
        const generated = feed.generatedAt ? Date.parse(feed.generatedAt) : Date.now();
        const checkDetail: DetailCheck = async (id) => {
          try {
            const ev = await fetchUsgsEvent(id, { baseUrl: base });
            return ev.status === 'deleted' ? 'deleted' : 'exists';
          } catch (err) {
            return err instanceof ProviderError && err.kind === 'not-found' ? 'deleted' : 'unknown';
          }
        };
        const rec = await reconcileVanished(store, {
          runId: summary.runId,
          feedEventIds: feed.events.map((e) => e.id),
          sinceIso: new Date(generated - windowMs).toISOString(),
          minMag: f.mag === 'all' ? -10 : Number.parseFloat(f.mag),
          checkDetail,
        });
        console.log(JSON.stringify({ feed: `${f.mag}_${f.period}`, reconcile: rec }));
      }
    } catch (err) {
      failures += 1;
      console.error(`Feed ${f.mag}_${f.period} failed:`, err instanceof Error ? err.message : err);
    }
  }
  return failures === 0 ? 0 : 1;
}

main().then((code) => process.exit(code));
