// Current air quality near a point from the EPA AirNow API, keeping the API key on the server.
//
// Needs the secret AIRNOW_API_KEY (free from https://docs.airnowapi.org/account/request/). Until it is set,
// every request answers 200 {"configured":false} and the site shows no air-quality reading at all.
//
// GET /functions/v1/airnow?lat=40.71&lon=-74.01
// -> { observations: [...], forecast: [...] } passed through from AirNow, coordinates rounded to 0.1°
//    (about 10 km) so one cached answer serves a neighbourhood and exact locations are never sent on.
const CORS = {
  'access-control-allow-origin': '*',
  'access-control-allow-headers': 'apikey, authorization, content-type, x-client-info',
  'access-control-allow-methods': 'GET, OPTIONS',
};
const TTL_MS = 30 * 60_000; // AirNow updates hourly; its free key allows 500 requests an hour.
const cache = new Map<string, { at: number; body: string }>();

function json(status: number, body: unknown, extra: Record<string, string> = {}) {
  return new Response(typeof body === 'string' ? body : JSON.stringify(body), {
    status,
    headers: { ...CORS, 'content-type': 'application/json', ...extra },
  });
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS });
  if (req.method !== 'GET') return json(405, { error: 'method_not_allowed' });
  const key = Deno.env.get('AIRNOW_API_KEY');
  // 200, not an error status: browsers log failed requests, and an unset key is an expected state.
  if (!key) return json(200, { configured: false }, { 'cache-control': 'public, max-age=300' });

  const u = new URL(req.url);
  const lat = Number(u.searchParams.get('lat'));
  const lon = Number(u.searchParams.get('lon'));
  if (!Number.isFinite(lat) || !Number.isFinite(lon) || Math.abs(lat) > 90 || Math.abs(lon) > 180) return json(400, { error: 'bad_coordinates' });
  const rl = (lat).toFixed(1);
  const rn = (lon).toFixed(1);
  const ck = `${rl},${rn}`;
  const hit = cache.get(ck);
  if (hit && Date.now() - hit.at < TTL_MS) return json(200, hit.body, { 'cache-control': 'public, max-age=900', 'x-cache': 'hit' });

  const q = `format=application/json&latitude=${rl}&longitude=${rn}&distance=50&API_KEY=${encodeURIComponent(key)}`;
  try {
    const [obs, fc] = await Promise.all([
      fetch(`https://www.airnowapi.org/aq/observation/latLong/current/?${q}`, { signal: AbortSignal.timeout(15_000) }),
      fetch(`https://www.airnowapi.org/aq/forecast/latLong/?${q}`, { signal: AbortSignal.timeout(15_000) }),
    ]);
    if (!obs.ok) return json(502, { error: 'upstream', status: obs.status });
    const observations = await obs.json();
    const forecast = fc.ok ? await fc.json() : [];
    if (!Array.isArray(observations)) return json(502, { error: 'upstream_shape' });
    const body = JSON.stringify({ observations, forecast: Array.isArray(forecast) ? forecast : [], fetchedAt: new Date().toISOString() });
    cache.set(ck, { at: Date.now(), body });
    if (cache.size > 2000) cache.delete(cache.keys().next().value!);
    return json(200, body, { 'cache-control': 'public, max-age=900' });
  } catch (_e) {
    return json(502, { error: 'upstream_unreachable' });
  }
});
