import { lazy, Suspense, useCallback, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchNwsAlerts, fetchNwsAlertsByEvent, inNwsCoverage, parseWildfires, wildfiresNear } from '@esi/core';
import { DataFreshness } from '../components/DataFreshness';
import { PageHeader } from '../components/PageHeader';
import { PlacePicker, usePlace } from '../components/PlacePicker';
import { ErrorState, LoadingBlock } from '../components/States';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { usePolled } from '../hooks/usePolled';
import { fetchCached } from '../lib/cache';
import { NWS_BASE } from '../lib/config';
import { compass, distanceBearing } from '../lib/launchViewing';
import { NwsAlertList } from '../components/NwsAlertList';
import { SatelliteHotspots } from '../components/SatelliteHotspots';

const FIRE_EVENTS = ['Red Flag Warning', 'Fire Weather Watch'] as const;

const StormMap = lazy(() => import('../components/StormMap'));
const SIZE_COLORS = { large: '#b91c1c', medium: '#ea580c', small: '#f2c40f' };
const sizeKind = (a: number | null) => ((a ?? 0) >= 10_000 ? 'large' : (a ?? 0) >= 1_000 ? 'medium' : 'small');
const acres = (a: number | null) => (a == null ? 'Size not reported' : `${Math.round(a).toLocaleString('en-US')} acres`);
const NEAR_KM = 250;

export default function WildfiresPage() {
  usePageTitle('Wildfires near me');
  const nowMs = useNow(60_000);
  const now = useMemo(() => new Date(nowMs), [nowMs]);
  const { place, setPlace } = usePlace();
  const [showAll, setShowAll] = useState(false);
  const q = usePolled(
    useCallback(async (s: AbortSignal) => {
      const c = await fetchCached('nifc-wildfires-current', s);
      return { fetchedAt: c.fetchedAt, fires: parseWildfires(c.body).sort((a, b) => (b.acres ?? 0) - (a.acres ?? 0)) };
    }, []),
    15 * 60_000,
    'wildfires',
  );
  const fireWx = usePolled(
    useCallback((sig: AbortSignal) => fetchNwsAlertsByEvent(FIRE_EVENTS, sig, NWS_BASE), []),
    15 * 60_000,
    'fire weather warnings',
  );
  const covered = inNwsCoverage(place.lat, place.lon);
  const here = usePolled(
    useCallback(
      async (sig: AbortSignal) =>
        covered
          ? (await fetchNwsAlerts(place.lat, place.lon, sig, NWS_BASE)).filter((a) => (FIRE_EVENTS as readonly string[]).includes(a.event))
          : [],
      [place.lat, place.lon, covered],
    ),
    15 * 60_000,
    'fire weather here',
    `${place.lat},${place.lon}`,
  );
  const [state, setState] = useState('All');
  const fires = q.data?.fires ?? [];
  const near = covered ? wildfiresNear(fires, place.lat, place.lon, NEAR_KM) : [];
  const total = fires.reduce((a, f) => a + (f.acres ?? 0), 0);
  const big = fires.filter((f) => (f.acres ?? 0) >= 1_000);
  const points = useMemo(() => fires.map((f) => ({ lat: f.lat, lon: f.lon, kind: sizeKind(f.acres) })), [fires]);
  const states = useMemo(() => [...new Set(fires.map((f) => f.state).filter((x): x is string => !!x))].sort(), [fires]);
  const filtered = state === 'All' ? fires : fires.filter((f) => f.state === state);
  const list = showAll ? filtered : filtered.slice(0, 25);
  const ago = (iso: string | null | undefined) => {
    if (!iso) return null;
    const h = (nowMs - Date.parse(iso)) / 3_600_000;
    return h < 1 ? 'updated within the hour' : h < 48 ? `updated ${Math.round(h)} h ago` : `updated ${Math.round(h / 24)} days ago`;
  };
  const day = (iso: string | null) =>
    iso ? new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric' }).format(new Date(iso)) : '—';
  const mi = (km: number) => Math.round(km * 0.621);

  const FireRow = ({ f, distance }: { f: (typeof fires)[number]; distance?: number }) => (
    <li className="grid gap-x-4 gap-y-1 border-t border-border py-3 sm:grid-cols-[1fr_auto]">
      <div>
        <span
          className="mr-2 inline-block h-2.5 w-2.5 rounded-full align-middle"
          style={{ background: SIZE_COLORS[sizeKind(f.acres)] }}
          aria-hidden="true"
        />
        <span className="font-medium">{f.name}</span>
        <span className="text-muted">
          {' '}
          · {f.county ? `${f.county} County, ` : ''}
          {f.state ?? 'US'}
          {distance != null ? ` · ${mi(distance)} miles ${compass(distanceBearing(place.lat, place.lon, f.lat, f.lon).bearing)}` : ''}
        </span>
        {f.near && <span className="block text-sm text-muted">{f.near}</span>}
        <span className="block text-sm text-muted">
          Started {day(f.discovered)}
          {f.cause ? ` · Cause: ${f.cause.toLowerCase()}` : ''}
          {ago(f.updated) ? ` · Report ${ago(f.updated)}` : ''}
        </span>
      </div>
      <div className="sm:text-right">
        <span className="block font-medium tabular-nums">{acres(f.acres)}</span>
        {f.containment != null ? (
          <span className="mt-1 flex items-center gap-2 text-sm sm:justify-end">
            <span className="h-2 w-24 rounded-full bg-border" aria-hidden="true">
              <span className="block h-2 rounded-full bg-[#2a9d8f]" style={{ width: `${f.containment}%` }} />
            </span>
            {f.containment}% contained
          </span>
        ) : (
          <span className="block text-sm text-muted">Containment not reported</span>
        )}
      </div>
    </li>
  );

  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Wildfires' }]}
        title="Wildfires near me"
        lede="Every active wildfire in the US, its size, how much is contained and when it started, from the National Interagency Fire Center, with the fires nearest your place, which way they are, and Red Flag fire weather warnings."
      />
      <p className="max-w-3xl border-l-4 border-trace-soft pl-5 text-muted">
        If you are told to evacuate, go. This page summarises incident reports, which can lag by hours or a day: follow your local fire
        agency and emergency alerts.
      </p>
      <div className="mt-6">
        <PlacePicker place={place} setPlace={setPlace} now={now} />
      </div>

      {q.loading && !q.data && <LoadingBlock label="Loading wildfires…" />}
      {q.error && !q.data && <ErrorState title="Wildfire data is unavailable" message={q.error.message} onRetry={q.refresh} />}

      {q.data && (
        <>
          <section aria-labelledby="near-heading" className="mt-8">
            <h2 id="near-heading" className="text-2xl">
              Near {place.name}
            </h2>
            {!covered ? (
              <p className="mt-2 text-muted">These reports cover the US only. Choose a US place to see the nearest fires.</p>
            ) : near.length === 0 ? (
              <p className="mt-2 text-lg">No active wildfires are reported within {mi(NEAR_KM)} miles.</p>
            ) : (
              <ul className="mt-2 list-none p-0">
                {near.slice(0, 5).map((f) => (
                  <FireRow key={f.id} f={f} distance={f.distanceKm} />
                ))}
              </ul>
            )}
          </section>

          <SatelliteHotspots place={place} nowMs={nowMs} />

          <section aria-labelledby="firewx-heading" className="mt-10">
            <h2 id="firewx-heading" className="text-2xl">
              Fire weather warnings
            </h2>
            {covered && here.data && here.data.length > 0 && (
              <div className="mt-2">
                <p className="font-medium">In force for {place.name}:</p>
                <NwsAlertList alerts={here.data} error={false} tz={place.tz} />
              </div>
            )}
            {covered && here.data && here.data.length === 0 && (
              <p className="mt-2">No Red Flag Warning or Fire Weather Watch for {place.name} right now.</p>
            )}
            {fireWx.data && (
              <p className="mt-2 text-muted" id="firewx-count">
                Across the US: {fireWx.data.filter((a) => a.event === 'Red Flag Warning').length} Red Flag{' '}
                {fireWx.data.filter((a) => a.event === 'Red Flag Warning').length === 1 ? 'Warning' : 'Warnings'} and{' '}
                {fireWx.data.filter((a) => a.event === 'Fire Weather Watch').length} Fire Weather{' '}
                {fireWx.data.filter((a) => a.event === 'Fire Weather Watch').length === 1 ? 'Watch' : 'Watches'}
                {fireWx.data.length > 0
                  ? `, for ${[
                      ...new Set(
                        fireWx.data
                          .map((a) =>
                            (a.area ?? '')
                              .split(/;\s*/)
                              .map((x) => x.split(', ').pop())
                              .filter(Boolean),
                          )
                          .flat(),
                      ),
                    ]
                      .slice(0, 12)
                      .join(', ')}`
                  : ''}
                .
              </p>
            )}
            <p className="mt-2 max-w-3xl text-sm text-muted">
              A Red Flag Warning means strong wind, low humidity and dry fuels together, now or within a day: any spark can start a
              fast-moving fire. Avoid outdoor burning, mowing dry grass and parking on it.
            </p>
          </section>

          <dl className="mt-10 grid gap-x-10 gap-y-5 sm:grid-cols-3">
            <div className="border-t border-border pt-3">
              <dt className="text-sm text-muted">Active wildfires in the US</dt>
              <dd className="mt-1 font-display text-3xl">{fires.length}</dd>
            </div>
            <div className="border-t border-border pt-3">
              <dt className="text-sm text-muted">1,000 acres or larger</dt>
              <dd className="mt-1 font-display text-3xl">{big.length}</dd>
            </div>
            <div className="border-t border-border pt-3">
              <dt className="text-sm text-muted">Total area burning or burned</dt>
              <dd className="mt-1 font-display text-3xl">{Math.round(total).toLocaleString('en-US')} acres</dd>
            </div>
          </dl>

          <section aria-labelledby="map-heading" className="mt-10">
            <h2 id="map-heading" className="text-2xl">
              Map
            </h2>
            <p className="mt-1 text-sm text-muted">
              <span className="mr-1 inline-block h-2.5 w-2.5 rounded-full" style={{ background: SIZE_COLORS.large }} aria-hidden="true" />{' '}
              10,000 acres or more{' '}
              <span
                className="ml-3 mr-1 inline-block h-2.5 w-2.5 rounded-full"
                style={{ background: SIZE_COLORS.medium }}
                aria-hidden="true"
              />{' '}
              1,000 to 10,000{' '}
              <span
                className="ml-3 mr-1 inline-block h-2.5 w-2.5 rounded-full"
                style={{ background: SIZE_COLORS.small }}
                aria-hidden="true"
              />{' '}
              smaller. A dot marks where a fire started, not how far it has spread.
            </p>
            <div className="mt-3">
              <Suspense fallback={<div className="h-[24rem] rounded-md bg-surface" />}>
                <StormMap
                  reports={points}
                  ariaLabel={`Map of ${fires.length} active US wildfires`}
                  colors={SIZE_COLORS}
                  large={['large']}
                />
              </Suspense>
            </div>
          </section>

          <section aria-labelledby="all-heading" className="mt-10">
            <h2 id="all-heading" className="text-2xl">
              All active wildfires, largest first
            </h2>
            <label className="mt-3 flex items-center gap-2 text-sm">
              <span>State</span>
              <select
                className="rounded border border-border bg-surface px-2 py-1"
                value={state}
                onChange={(e) => setState(e.target.value)}
                id="fire-state"
              >
                <option value="All">All states ({fires.length})</option>
                {states.map((st) => (
                  <option key={st} value={st}>
                    {st} ({fires.filter((f) => f.state === st).length})
                  </option>
                ))}
              </select>
            </label>
            <ul className="mt-2 list-none p-0" id="fire-list">
              {list.map((f) => (
                <FireRow key={f.id} f={f} />
              ))}
            </ul>
            {filtered.length > 25 && (
              <button
                type="button"
                onClick={() => setShowAll((v) => !v)}
                className="mt-4 rounded-full border border-border px-4 py-1.5 text-sm hover:border-accent"
              >
                {showAll ? 'Show the 25 largest' : `Show all ${filtered.length}`}
              </button>
            )}
          </section>
          <div className="mt-6">
            <DataFreshness
              fetchedAt={q.data.fetchedAt}
              generatedAt={null}
              sourceName="National Interagency Fire Center (WFIGS)"
              copyStaleAfterMinutes={150}
              refreshing={q.refreshing}
              onRefresh={q.refresh}
            />
          </div>
        </>
      )}

      <section className="mt-12 max-w-prose">
        <h2 className="text-2xl">Reading the numbers</h2>
        <p className="mt-3">
          Containment is the share of the fire’s edge that crews have secured with a line the fire is not expected to cross. A fire can be
          100% contained and still burn inside that line for weeks. 1,000 acres is about 1.6 square miles. Smoke can travel hundreds of
          miles: check <Link to="/air-quality">air quality</Link> even when the nearest fire is far away.
        </p>
        <p className="mt-3 text-sm text-muted">
          Source: National Interagency Fire Center, WFIGS current incident locations (wildfires only; prescribed burns left out).
        </p>
      </section>
    </div>
  );
}
