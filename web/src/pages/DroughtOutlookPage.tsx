import { useCallback, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ProviderError } from '@esi/core';
import { PageHeader } from '../components/PageHeader';
import { PlacePicker, usePlace } from '../components/PlacePicker';
import { ErrorState, LoadingBlock } from '../components/States';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { usePolled } from '../hooks/usePolled';
import { OUTLOOK_WORDS, parseDroughtOutlook, type OutlookAt } from '../lib/batch3';
import { NOAA_MAPS_BASE } from '../lib/config';

async function loadOutlook(lat: number, lon: number, signal: AbortSignal): Promise<OutlookAt[]> {
  const p = new URLSearchParams({
    geometry: `${lon},${lat}`,
    geometryType: 'esriGeometryPoint',
    sr: '4326',
    layers: 'all',
    tolerance: '0',
    mapExtent: `${lon - 1},${lat - 1},${lon + 1},${lat + 1}`,
    imageDisplay: '400,400,96',
    returnGeometry: 'false',
    f: 'json',
  });
  let r: Response;
  try {
    r = await fetch(`${NOAA_MAPS_BASE}/vector/rest/services/outlooks/cpc_drought_outlk/MapServer/identify?${p.toString()}`, { signal });
  } catch (e) {
    if ((e as Error).name === 'AbortError') throw e;
    throw new ProviderError('network', 'Could not reach the NOAA drought outlook service.');
  }
  if (!r.ok) throw new ProviderError('http', `The drought outlook service responded with an error (HTTP ${r.status}).`, r.status);
  return parseDroughtOutlook(await r.json());
}

const TONE = { good: '#2e9d4f', neutral: '#b38600', bad: '#b8461b' } as const;

export default function DroughtOutlookPage() {
  usePageTitle('Drought outlook near me');
  const nowMs = useNow(60 * 60_000);
  const now = useMemo(() => new Date(nowMs), [nowMs]);
  const { place, setPlace } = usePlace();
  const q = usePolled(useCallback((s: AbortSignal) => loadOutlook(place.lat, place.lon, s), [place.lat, place.lon]), 12 * 3_600_000, 'drought outlook', `${place.lat},${place.lon}`);
  const list = q.data ?? [];

  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Drought', to: '/drought' }, { label: 'Drought outlook' }]}
        title="Drought outlook near me"
        lede="Whether drought is expected to start, continue, ease or end where you are, over the next month and the next three months, from NOAA’s Climate Prediction Center."
      />
      <PlacePicker place={place} setPlace={setPlace} now={now} />

      {q.loading && !q.data && <LoadingBlock label="Checking the drought outlook…" />}
      {q.error && !q.data && <ErrorState title="The drought outlook is unavailable" message={q.error.message} onRetry={q.refresh} />}
      {q.data && list.length === 0 && (
        <p className="mt-6 max-w-prose border-l-4 border-border bg-surface px-5 py-4">The outlook covers the United States, Puerto Rico and the US Virgin Islands. There is none for {place.name}.</p>
      )}

      {list.length > 0 && (
        <div className="mt-8 grid gap-6 md:grid-cols-2">
          {list.map((o) => {
            const w = OUTLOOK_WORDS[o.outlook] ?? { label: o.outlook.replace(/_/g, ' '), meaning: '', tone: 'neutral' as const };
            return (
              <section key={o.kind} aria-labelledby={`${o.kind}-h`} className="border-t-4 bg-surface px-5 py-5" style={{ borderColor: TONE[w.tone] }}>
                <h2 id={`${o.kind}-h`} className="text-lg text-muted">
                  {o.kind === 'monthly' ? 'This month' : 'Next three months'}
                  {o.target ? ` (to ${o.target})` : ''}
                </h2>
                <p className="mt-2 font-display text-3xl">{w.label}</p>
                {w.meaning && <p className="mt-2">{w.meaning}</p>}
                {o.issued && <p className="mt-3 text-sm text-muted">Issued {o.issued}.</p>}
              </section>
            );
          })}
        </div>
      )}

      <section className="mt-12 max-w-prose">
        <h2 className="text-2xl">How to read the outlook</h2>
        <p className="mt-3">
          The outlook starts from today’s US Drought Monitor map and says what forecasters expect to change. “Persist” means drought is likely to continue;
          “ease” means it stays but gets less severe; “end” means it is likely to be removed; “develop” means new drought is likely where there is none now.
        </p>
        <p className="mt-3">
          The monthly outlook is issued on the last day of each month and the seasonal one on the third Thursday. They are odds-based forecasts, not guarantees: one
          big storm or a dry spell can change the picture quickly.
        </p>
        <p className="mt-3">
          See how dry it is now on the <Link to="/drought">drought monitor</Link>, and how much rain has fallen on <Link to="/rainfall-totals">rainfall totals</Link>.
        </p>
        <p className="mt-3 text-sm text-muted">Data: NOAA Climate Prediction Center monthly and seasonal drought outlooks, via NOAA map services.</p>
      </section>
    </div>
  );
}
