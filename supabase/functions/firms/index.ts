// Satellite fire hotspots near a point from NASA FIRMS, keeping the MAP_KEY on the server.
//
// Needs the secret FIRMS_MAP_KEY (free from https://firms.modaps.eosdis.nasa.gov/api/map_key/). Until it is set,
// every request answers 200 {"configured":false} and the wildfire page shows no hotspot section.
//
// GET /functions/v1/firms?lat=34.05&lon=-118.24
// -> { csv: { VIIRS_NOAA20_NRT: "...", VIIRS_SNPP_NRT: "..." }, box: [w,s,e,n], fetchedAt }
//    VIIRS detections from today and yesterday (UTC) in a box about 150 km from the point. The point is rounded to 0.5°
//    so one cached answer serves a whole area and exact locations are never sent on. The browser parses the CSV
//    (web/src/lib/firms.ts, tested).
const CORS = {
  'access-control-allow-origin': '*',
  'access-control-allow-headers': 'apikey, authorization, content-type, x-client-info',
  'access-control-allow-methods': 'GET, OPTIONS',
};
// FIRMS near-real-time data arrives within about 3 hours of each pass; the key allows 5,000 transactions per 10 minutes.
const TTL_MS = 30 * 60_000;
const SOURCES = ['VIIRS_NOAA20_NRT', 'VIIRS_SNPP_NRT'] as const;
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
  const key = Deno.env.get('FIRMS_MAP_KEY');
  // 200, not an error status: browsers log failed requests, and an unset key is an expected state.
  if (!key) return json(200, { configured: false }, { 'cache-control': 'public, max-age=300' });

  const u = new URL(req.url);
  const lat = Number(u.searchParams.get('lat'));
  const lon = Number(u.searchParams.get('lon'));
  if (!Number.isFinite(lat) || !Number.isFinite(lon) || Math.abs(lat) > 90 || Math.abs(lon) > 180)
    return json(400, { error: 'bad_coordinates' });
  const rl = Math.round(lat * 2) / 2;
  const rn = Math.round(lon * 2) / 2;
  const ck = `${rl},${rn}`;
  const hit = cache.get(ck);
  if (hit && Date.now() - hit.at < TTL_MS) return json(200, hit.body, { 'cache-control': 'public, max-age=900', 'x-cache': 'hit' });

  // FIRMS counts day ranges in UTC calendar days from today, so 1 would miss last night early in the UTC day; ask for 2
  // and let the page keep the last 24 hours (hotspotsNear).
  // About 150 km each way from the rounded point (1.5° of latitude; longitude widened by latitude, capped near the poles).
  const dLat = 1.5;
  const dLon = Math.min(10, 1.5 / Math.max(0.15, Math.cos((rl * Math.PI) / 180)));
  const clamp = (x: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, x));
  const box = [clamp(rn - dLon, -180, 180), clamp(rl - dLat, -90, 90), clamp(rn + dLon, -180, 180), clamp(rl + dLat, -90, 90)].map(
    (x) => Math.round(x * 100) / 100,
  );
  try {
    const answers = await Promise.all(
      SOURCES.map((s) =>
        fetch(`https://firms.modaps.eosdis.nasa.gov/api/area/csv/${encodeURIComponent(key)}/${s}/${box.join(',')}/2`, {
          signal: AbortSignal.timeout(20_000),
        }),
      ),
    );
    const csv: Record<string, string> = {};
    for (let i = 0; i < SOURCES.length; i++) {
      const r = answers[i]!;
      const text = r.ok ? await r.text() : '';
      // FIRMS answers an invalid key or an overused one with a short plain-text message instead of CSV.
      if (r.ok && text.startsWith('latitude,')) csv[SOURCES[i]!] = text;
    }
    if (Object.keys(csv).length === 0) return json(502, { error: 'upstream', status: answers.map((a) => a.status) });
    const body = JSON.stringify({ csv, box, fetchedAt: new Date().toISOString() });
    cache.set(ck, { at: Date.now(), body });
    if (cache.size > 2000) cache.delete(cache.keys().next().value!);
    return json(200, body, { 'cache-control': 'public, max-age=900' });
  } catch (_e) {
    return json(502, { error: 'upstream_unreachable' });
  }
});
