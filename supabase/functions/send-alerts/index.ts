/**
 * Sends web push alerts. Two ways in:
 *  - pg_cron every 5 minutes, with the x-cron-secret header: earthquakes and aurora from ops_alerts_due(), plus
 *    National Weather Service warnings for each US subscriber's point.
 *  - The alerts page, with {"test": "<push endpoint>"}: one test notification to that endpoint only, at most
 *    once a minute (alerts_claim_test), so it cannot be used to message anyone else.
 * Deployed with JWT verification off; authentication is the cron secret or knowing the endpoint.
 */
import { createClient } from 'npm:@supabase/supabase-js@2.45.4';
import webpush from 'npm:web-push@3.6.7';

const SITE = 'https://earth-space-platform.vercel.app';
const WARNING_EVENTS = new Set([
  'Tornado Warning', 'Severe Thunderstorm Warning', 'Flash Flood Warning', 'Hurricane Warning', 'Tropical Storm Warning',
  'Storm Surge Warning', 'Tsunami Warning', 'Extreme Wind Warning', 'Blizzard Warning', 'Excessive Heat Warning', 'Extreme Heat Warning',
]);
const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'content-type, apikey, authorization' };

/** Sun altitude (degrees), low precision, to send aurora alerts only after dark. */
function sunAltitude(lat: number, lon: number, t: Date): number {
  const r = Math.PI / 180;
  const d = (t.getTime() - Date.UTC(2000, 0, 1, 12)) / 86_400_000;
  const g = (357.529 + 0.98560028 * d) * r;
  const L = (280.459 + 0.98564736 * d + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g)) * r;
  const e = (23.439 - 0.00000036 * d) * r;
  const ra = Math.atan2(Math.cos(e) * Math.sin(L), Math.cos(L)) / r;
  const dec = Math.asin(Math.sin(e) * Math.sin(L));
  const gmst = (280.46061837 + 360.98564736629 * d) % 360;
  const ha = (gmst + lon - ra) * r;
  return Math.asin(Math.sin(lat * r) * Math.sin(dec) + Math.cos(lat * r) * Math.cos(dec) * Math.cos(ha)) / r;
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { headers: cors });
  const url = Deno.env.get('SUPABASE_URL')!;
  const key = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
  const db = createClient(url, key, { auth: { persistSession: false } });

  const { data: priv } = await db.rpc('ops_vapid_private');
  const publicKey = Deno.env.get('VAPID_PUBLIC') ?? 'BOazWMBbqL_Bd5g1-a6g_THnOj1fEI-jhzcQr8I0F_X5MlIC3_RpRkSBAcVELSjFBVR2lTwqmpcf9NI8MbpVS6o';
  if (!priv) return new Response('Push key missing', { status: 500, headers: cors });
  webpush.setVapidDetails('mailto:alerts@earth-space-platform.vercel.app', publicKey, priv as string);

  const send = async (s: { endpoint: string; p256dh: string; auth: string }, payload: Record<string, string>) => {
    try {
      await webpush.sendNotification({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } }, JSON.stringify(payload), { TTL: 3600 });
      return 'sent';
    } catch (err) {
      const code = (err as { statusCode?: number }).statusCode;
      if (code === 404 || code === 410) {
        await db.rpc('ops_alert_gone', { p_endpoint: s.endpoint });
        return 'gone';
      }
      return `error ${code ?? (err as Error).message}`;
    }
  };

  const body = req.headers.get('content-type')?.includes('json') ? await req.json().catch(() => ({})) : {};

  // Test notification from the alerts page.
  if (typeof body.test === 'string') {
    const { data } = await db.rpc('alerts_claim_test', { p_endpoint: body.test });
    const s = Array.isArray(data) ? data[0] : null;
    if (!s) return new Response(JSON.stringify({ ok: false, reason: 'not subscribed, or tested less than a minute ago' }), { status: 200, headers: { ...cors, 'content-type': 'application/json' } });
    const r = await send(s, { title: 'Alerts are on', body: `You will get alerts for ${s.place_name}. This is a test.`, url: `${SITE}/alerts` });
    return new Response(JSON.stringify({ ok: r === 'sent', result: r }), { headers: { ...cors, 'content-type': 'application/json' } });
  }

  // Scheduled run.
  const { data: ok } = await db.rpc('ops_check_cron_secret', { candidate: req.headers.get('x-cron-secret') ?? '' });
  if (ok !== true) return new Response('Unauthorized', { status: 401, headers: cors });

  const results: Record<string, number> = {};
  const count = (k: string) => (results[k] = (results[k] ?? 0) + 1);
  const now = new Date();

  const { data: due } = await db.rpc('ops_alerts_due');
  for (const a of (due ?? []) as Record<string, string & number>[]) {
    if (a.kind === 'aurora' && sunAltitude(a.lat, a.lon, now) > -10) continue; // wait for darkness
    const r = await send(a, { title: a.title, body: a.body, url: `${SITE}${a.url}` });
    count(`${a.kind} ${r}`);
    if (r === 'sent') await db.rpc('ops_alert_sent', { p_subscription: a.subscription_id, p_kind: a.kind, p_key: a.key });
  }

  const { data: subs } = await db.rpc('ops_warning_subscribers');
  for (const s of (subs ?? []) as Record<string, string & number>[]) {
    try {
      const res = await fetch(`https://api.weather.gov/alerts/active?point=${s.lat},${s.lon}&status=actual`, {
        headers: { Accept: 'application/geo+json', 'User-Agent': '(earth-space-platform.vercel.app, alerts)' },
      });
      if (!res.ok) continue;
      const json = await res.json();
      for (const f of json.features ?? []) {
        const p = f.properties ?? {};
        if (!WARNING_EVENTS.has(p.event)) continue;
        const { data: fresh } = await db.rpc('ops_warning_sent', { p_subscription: s.subscription_id, p_alert_id: String(p.id ?? f.id) });
        if (fresh !== true) continue;
        const r = await send(s, {
          title: `${p.event} for ${s.place_name}`,
          body: String(p.headline ?? p.instruction ?? 'Check the National Weather Service for details.').slice(0, 220),
          url: `${SITE}/place?lat=${s.lat}&lon=${s.lon}&name=${encodeURIComponent(s.place_name)}`,
        });
        count(`warning ${r}`);
      }
    } catch {
      count('warning fetch failed');
    }
  }
  return new Response(JSON.stringify({ ok: true, results }), { headers: { ...cors, 'content-type': 'application/json' } });
});
