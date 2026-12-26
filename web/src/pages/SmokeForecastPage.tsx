import { lazy, Suspense, useCallback, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { PageHeader } from '../components/PageHeader';
import { PlacePicker, usePlace } from '../components/PlacePicker';
import { ErrorState, LoadingBlock } from '../components/States';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { usePolled } from '../hooks/usePolled';
import { parseSmokeIdentify, pm25Level, PM25_LEVELS } from '../lib/batch13';
import { NOAA_MAPS_BASE } from '../lib/config';

const RasterMap = lazy(() => import('../components/RasterMap'));
const SVC = `${NOAA_MAPS_BASE}/raster/rest/services/air_quality/ndgd_smoke_sfc_1hr_avg_time/ImageServer`;
const RULE = encodeURIComponent(JSON.stringify({ rasterFunction: 'smoke_don_0921' }));
const tiles = (ms: number) => `${SVC}/exportImage?bbox={bbox-epsg-3857}&bboxSR=3857&imageSR=3857&size=256,256&format=png32&time=${ms}&renderingRule=${RULE}&f=image`;

async function load(lat: number, lon: number, signal: AbortSignal) {
  const p = new URLSearchParams({
    geometry: JSON.stringify({ x: lon, y: lat, spatialReference: { wkid: 4326 } }), geometryType: 'esriGeometryPoint',
    returnCatalogItems: 'true', returnGeometry: 'false', returnPixelValues: 'true', f: 'json',
  });
  const r = await fetch(`${SVC}/identify?${p.toString()}`, { signal });
  if (!r.ok) throw new Error(`NOAA’s smoke forecast did not answer (HTTP ${r.status}).`);
  // The forecast run starts hours before now; show from the current hour on.
  const from = Date.now() - 3_600_000;
  const hours = parseSmokeIdentify(await r.json()).filter((h) => h.time.getTime() > from);
  if (!hours.length) throw new Error('NOAA’s smoke forecast had no values for this place.');
  return hours;
}

export default function SmokeForecastPage() {
  usePageTitle('Wildfire smoke forecast near me: the next 48 hours');
  const nowMs = useNow(30 * 60_000);
  const now = useMemo(() => new Date(nowMs), [nowMs]);
  const { place, setPlace } = usePlace();
  const inUs = place.lat > 14 && place.lat < 72 && place.lon > -170 && place.lon < -50;
  const q = usePolled(useCallback((s: AbortSignal) => load(place.lat, place.lon, s), [place.lat, place.lon]), 60 * 60_000, 'smoke forecast', `${place.lat},${place.lon}`);
  const hours = useMemo(() => (q.data ?? []).filter((h) => h.time.getTime() > nowMs - 3_600_000), [q.data, nowMs]);
  const peak = hours.reduce<(typeof hours)[number] | null>((a, h) => (!a || h.ugm3 > a.ugm3 ? h : a), null);
  const [pick, setPick] = useState<number | null>(null);
  const shown = hours[pick ?? 0];
  const fmt = new Intl.DateTimeFormat('en-US', { weekday: 'short', hour: 'numeric', timeZone: place.tz ?? undefined });
  const maxV = Math.max(10, ...hours.map((h) => h.ugm3));

  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Air quality', to: '/air-quality' }, { label: 'Smoke forecast' }]}
        title="Wildfire smoke forecast"
        lede="How much wildfire smoke NOAA expects at ground level near you, hour by hour for the next two days, and where the smoke is heading across North America."
      />
      <PlacePicker place={place} setPlace={setPlace} now={now} />

      {!inUs && <p className="mt-6 max-w-prose rounded-xl border border-border bg-surface px-5 py-4">NOAA’s smoke forecast covers the United States and nearby parts of Canada and Mexico. Pick a place there.</p>}
      {inUs && q.loading && !q.data && <LoadingBlock label="Loading the smoke forecast…" />}
      {inUs && q.error && !q.data && <ErrorState title="The smoke forecast is unavailable" message={q.error.message} onRetry={q.refresh} />}

      {inUs && peak && (
        <>
          <section aria-labelledby="sum-heading" className="mt-8 border-l-4 bg-surface px-5 py-5" style={{ borderColor: pm25Level(peak.ugm3).color }}>
            <h2 id="sum-heading" className="text-2xl">
              {peak.ugm3 <= 9 ? `Little wildfire smoke expected near ${place.name}: good` : `Smoke peaks ${fmt.format(peak.time)} near ${place.name}: ${pm25Level(peak.ugm3).label.toLowerCase()}`}
            </h2>
            <p className="mt-2">
              Highest forecast: {peak.ugm3 < 0.1 ? 'under 0.1' : peak.ugm3.toFixed(peak.ugm3 < 10 ? 1 : 0)} micrograms of smoke per cubic metre of air in the next {hours.length} hours.
              {peak.ugm3 >= 35.5 ? ' Sensitive people should limit time outdoors and keep windows closed when it peaks.' : ''} This counts smoke only, so the air can be worse when other pollution adds to it.
            </p>
          </section>

          <section aria-labelledby="hours-heading" className="mt-8">
            <h2 id="hours-heading" className="text-2xl">Hour by hour</h2>
            <div className="mt-3 flex h-40 items-end gap-px" aria-hidden="true">
              {hours.map((h, i) => (
                <div
                  key={h.time.getTime()}
                  onClick={() => setPick(i)}
                  className={`flex-1 cursor-pointer rounded-t ${(pick ?? 0) === i ? 'outline outline-2 outline-accent' : ''}`}
                  style={{ height: `${Math.max(2, (h.ugm3 / maxV) * 100)}%`, background: pm25Level(h.ugm3).color }}
                />
              ))}
            </div>
            <label className="mt-4 block">
              <span className="font-medium">Hour shown on the map: {shown ? `${fmt.format(shown.time)}, ${shown.ugm3.toFixed(1)} µg/m³ (${pm25Level(shown.ugm3).label.toLowerCase()})` : ''}</span>
              <input
                type="range"
                min={0}
                max={hours.length - 1}
                step={1}
                value={pick ?? 0}
                onChange={(e) => setPick(Number(e.target.value))}
                aria-valuetext={shown ? `${fmt.format(shown.time)}: ${shown.ugm3.toFixed(1)} micrograms per cubic metre, ${pm25Level(shown.ugm3).label}` : undefined}
                className="mt-2 block h-8 w-full accent-[var(--color-accent)]"
              />
            </label>
            <p className="mt-1 text-sm text-muted">
              {fmt.format(hours[0]!.time)} to {fmt.format(hours.at(-1)!.time)}. Slide, or tap a bar, to change the hour.
            </p>
          </section>

          <div className="mt-6">
            <Suspense fallback={<LoadingBlock label="Loading the map…" />}>
              <RasterMap layers={hours.map((h) => ({ id: String(h.time.getTime()), tiles: [tiles(h.time.getTime())], attribution: 'NOAA NWS' }))} visible={shown ? String(shown.time.getTime()) : null} opacity={0.7} center={[place.lon, place.lat]} zoom={5} marker={[place.lon, place.lat]} ariaLabel="Map of forecast surface wildfire smoke" />
            </Suspense>
          </div>
        </>
      )}

      <section className="mt-12 max-w-prose">
        <h2 className="text-2xl">Reading the numbers</h2>
        <ul className="mt-3 list-none space-y-1 p-0 text-sm">
          {PM25_LEVELS.map((l, i) => (
            <li key={l.label} className="flex items-center gap-2"><span aria-hidden="true" className="inline-block h-3 w-3 rounded-sm" style={{ background: l.color }} />{l.label}: {i === 0 ? `up to ${l.max}` : Number.isFinite(l.max) ? `${(PM25_LEVELS[i - 1]!.max + 0.1).toFixed(1)} to ${l.max}` : `over ${PM25_LEVELS[i - 1]!.max}`} µg/m³</li>
          ))}
        </ul>
        <p className="mt-3">
          Wildfire smoke is mostly fine particles, small enough to reach deep into the lungs. The categories are the EPA’s for fine particles averaged over a day,
          so a single smoky hour is a rough guide, not an air quality index. For the measured air quality right now, see <Link to="/air-quality">air quality</Link>;
          for fires burning now, <Link to="/wildfires">wildfires</Link>.
        </p>
        <p className="mt-4 text-sm text-muted">Data: NOAA National Weather Service, National Digital Guidance Database air quality forecast guidance (surface smoke), via NOAA’s map services. Updated twice a day; forecasts can miss new fires.</p>
      </section>
    </div>
  );
}
