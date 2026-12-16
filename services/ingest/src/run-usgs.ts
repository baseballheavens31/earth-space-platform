/**
 * CLI: fetch one or more USGS summary feeds and ingest them (same code as the scheduled Edge Function).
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
import { USGS_DEFAULT_BASE, USGS_MAG_FEEDS, USGS_PERIODS, type UsgsMagFeed, type UsgsPeriod } from '@esi/core';
import { runUsgsPass, type FeedSpec } from './scheduled';
import { SupabaseStore } from './supabaseStore';

function parseFeedArg(arg: string): FeedSpec {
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
  const results = await runUsgsPass(new SupabaseStore(url, key), feeds, process.env.USGS_BASE ?? USGS_DEFAULT_BASE);
  for (const r of results) console.log(JSON.stringify(r));
  return results.every((r) => r.ok) ? 0 : 1;
}

main().then((code) => process.exit(code));
