import { useCallback, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ProviderError } from '@esi/core';
import { PageHeader } from '../components/PageHeader';
import { PlacePicker, usePlace } from '../components/PlacePicker';
import { ErrorState, LoadingBlock } from '../components/States';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { usePolled } from '../hooks/usePolled';
import { HEAT_RISK, parseHeatRisk, type HeatDay } from '../lib/batch3';
import { NOAA_MAPS_BASE } from '../lib/config';

async function loadHeat(lat: number, lon: number, signal: AbortSignal): Promise<HeatDay[]> {
  const geometry = JSON.stringify({ x: lon, y: lat, spatialReference: { wkid: 4326 } });
  const url = `${NOAA_MAPS_BASE}/experimental/rest/services/NWS_HeatRisk/ImageServer/identify?geometry=${encodeURIComponent(geometry)}&geometryType=esriGeometryPoint&returnCatalogItems=true&returnGeometry=false&returnPixelValues=true&f=json`;
  let r: Response;
  try {
    r = await fetch(url, { signal });
  } catch (e) {
    if ((e as Error).name === 'AbortError') throw e;
    throw new ProviderError('network', 'Could not reach the NWS HeatRisk service.');
  }
  if (!r.ok) throw new ProviderError('http', `The NWS HeatRisk service responded with an error (HTTP ${r.status}).`, r.status);
  return parseHeatRisk(await r.json());
}

function Chip({ level, big = false }: { level: number; big?: boolean }) {
  const h = HEAT_RISK[level] ?? HEAT_RISK[0];
  return (
    <span className={`inline-block rounded font-medium ${big ? 'px-3 py-1 text-lg' : 'px-2 py-0.5 text-sm'}`} style={{ background: h.color, color: h.text }}>
      {level}: {h.label}
    </span>
  );
}

export default function HeatRiskPage() {
  usePageTitle('Heat risk forecast near me (NWS HeatRisk)');
  const nowMs = useNow(30 * 60_000);
  const now = useMemo(() => new Date(nowMs), [nowMs]);
  const { place, setPlace } = usePlace();
  const q = usePolled(useCallback((s: AbortSignal) => loadHeat(place.lat, place.lon, s), [place.lat, place.lon]), 3 * 3_600_000, 'heat risk', `${place.lat},${place.lon}`);
  const days = q.data ?? [];
  const peak = days.reduce((m, d) => Math.max(m, d.level), 0);
  const fmt = (ms: number) => new Intl.DateTimeFormat('en-US', { weekday: 'long', month: 'short', day: 'numeric', timeZone: 'UTC' }).format(new Date(ms));

  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Weather', to: '/weather' }, { label: 'Heat risk' }]}
        title="Heat risk forecast near me"
        lede="The National Weather Service’s HeatRisk for the next seven days: how dangerous the expected heat is for health, from 0 to 4, taking in how unusual it is for the time of year and whether nights bring relief."
      />
      <PlacePicker place={place} setPlace={setPlace} now={now} />

      {q.loading && !q.data && <LoadingBlock label="Checking HeatRisk…" />}
      {q.error && !q.data && <ErrorState title="HeatRisk is unavailable" message={q.error.message} onRetry={q.refresh} />}
      {q.data && days.length === 0 && (
        <p className="mt-6 max-w-prose border-l-4 border-border bg-surface px-5 py-4">HeatRisk covers the lower 48 states. There is no forecast for {place.name}.</p>
      )}

      {days.length > 0 && (
        <>
          <section aria-labelledby="sum-heading" className="mt-8 border-l-4 border-trace bg-surface px-5 py-5">
            <h2 id="sum-heading" className="text-2xl">
              {peak === 0 ? 'No heat risk this week' : `Highest this week: ${HEAT_RISK[peak]!.label.toLowerCase()} heat risk`}
            </h2>
            <p className="mt-2">
              <Chip level={peak} big />
            </p>
            <p className="mt-3">{HEAT_RISK[peak]!.who}</p>
          </section>

          <section aria-labelledby="days-heading" className="mt-10">
            <h2 id="days-heading" className="text-2xl">
              Day by day
            </h2>
            <ol className="mt-3 list-none p-0">
              {days.map((d) => (
                <li key={d.validMs} className="flex flex-wrap items-center justify-between gap-2 border-t border-border py-3">
                  <span>{fmt(d.validMs)}</span>
                  <Chip level={d.level} />
                </li>
              ))}
            </ol>
          </section>
        </>
      )}

      <section className="mt-12 max-w-prose">
        <h2 className="text-2xl">What the levels mean</h2>
        <ul className="mt-3 list-none p-0">
          {HEAT_RISK.map((h, i) => (
            <li key={h.label} className="border-t border-border py-2">
              <Chip level={i} /> <span className="ml-1">{h.who}</span>
            </li>
          ))}
        </ul>
        <p className="mt-4">
          HeatRisk is not the heat index. The same 95°F can be routine in Phoenix and dangerous in Seattle, where people and buildings are not used to it, so the
          level depends on what is normal for your area and season, and on how warm the nights stay. At level 2 or higher, people sensitive to heat (older adults,
          young children, pregnant people and those with heart or lung disease) should limit time in the heat, drink water and find a cool place.
        </p>
        <p className="mt-3">
          It is experimental guidance and does not replace NWS heat advisories and warnings; see <Link to="/alerts">weather alerts</Link> for those, and{' '}
          <Link to="/weather">the forecast</Link> for feels-like temperatures. How well sweat can still cool you is measured by the{' '}
          <Link to="/wet-bulb-temperature">wet bulb temperature</Link>.
        </p>
        <p className="mt-3 text-sm text-muted">Data: National Weather Service HeatRisk (experimental), via NOAA map services. Updated daily. Lower 48 states only.</p>
      </section>
    </div>
  );
}
