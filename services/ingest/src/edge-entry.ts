/**
 * Supabase Edge Function body (bundled by tools/build-edge.mjs into supabase/functions/ingest-usgs).
 *
 * Auth: the function is deployed with JWT verification off and checks its own shared secret instead.
 * The secret lives only in the database (ops.settings), readable by the service role and by the
 * pg_cron job that calls this function. Anyone else gets 401, so the public cannot trigger fetches.
 */
import { createClient } from '@supabase/supabase-js';
import { runUsgsPass } from './scheduled';
import { SupabaseStore } from './supabaseStore';

declare const Deno: { env: { get(name: string): string | undefined } };

export async function handle(req: Request): Promise<Response> {
  const url = Deno.env.get('SUPABASE_URL');
  const key = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  if (!url || !key) return new Response('Server is missing Supabase settings.', { status: 500 });

  const admin = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
  const { data: ok, error } = await admin.rpc('ops_check_cron_secret', { candidate: req.headers.get('x-cron-secret') ?? '' });
  if (error) return new Response(`Secret check failed: ${error.message}`, { status: 500 });
  if (ok !== true) return new Response('Unauthorized', { status: 401 });

  const started = Date.now();
  const results = await runUsgsPass(new SupabaseStore(url, key), [
    { mag: 'all', period: 'hour' },
    { mag: '2.5', period: 'day' },
  ]);
  const allOk = results.every((r) => r.ok);
  return new Response(JSON.stringify({ ok: allOk, ms: Date.now() - started, results }), {
    status: allOk ? 200 : 502,
    headers: { 'Content-Type': 'application/json' },
  });
}
