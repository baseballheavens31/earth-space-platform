import { lazy, Suspense, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { X } from 'lucide-react';
import { GLOSSARY } from '@esi/core';
import { PageHeader } from '../components/PageHeader';
import { QuakeDayCompare } from '../components/QuakeDayCompare';
import { Seismogram } from '../components/Seismogram';
import { useNow } from '../hooks/useNow';
import { DataFreshness } from '../components/DataFreshness';
import { EventTable } from '../components/EventTable';
import { MagnitudeBadge } from '../components/MagnitudeBadge';
import { EmptyState, ErrorState, LoadingBlock } from '../components/States';
import { UsgsAttribution } from '../components/Attribution';
import { useEarthquakeFeed } from '../hooks/useEarthquakeFeed';
import { useMediaQuery } from '../hooks/useMediaQuery';
import { usePageTitle } from '../hooks/usePageTitle';
import {
  MAG_PRESETS,
  PERIODS,
  applyClientFilters,
  describeFloor,
  presetIdFor,
  presetsFor,
  readParams,
  sortEvents,
  writeParams,
  type QuakeParams,
} from '../lib/feeds';
import { formatRelative } from '../lib/format';
import { strongest } from '../lib/stats';
import { QuakeContext } from '../components/QuakeContext';
import { quakeHref } from '../lib/quakeSlug';

const EarthquakeMap = lazy(() => import('../components/EarthquakeMap'));
const MagnitudeChart = lazy(() => import('../components/MagnitudeChart'));

const SOURCE_NAME = 'USGS Earthquake Hazards Program';
const DEFAULTS = { period: 'day', mag: '2.5', min: null } as const;

export default function EarthquakesPage() {
  usePageTitle('Live earthquake monitor');
  const [sp, setSp] = useSearchParams();
  const params = readParams(sp);
  const selectedId = sp.get('sel');
  const isLarge = useMediaQuery('(min-width: 1024px)');
  const [mobileView, setMobileView] = useState<'list' | 'map'>('list');

  const feed = useEarthquakeFeed(params.mag, params.period);
  const periodMeta = PERIODS.find((p) => p.id === params.period) ?? PERIODS[1]!;

  const filtered = useMemo(
    () => (feed.data ? sortEvents(applyClientFilters(feed.data.events, params), params.sort) : []),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [feed.data, params.min, params.sort],
  );
  const top = useMemo(() => strongest(filtered), [filtered]);

  function update(partial: Partial<QuakeParams>, sel?: string | null) {
    const next = { ...params, ...partial };
    setSp(writeParams(next, sel === undefined ? selectedId : sel), { replace: true });
  }

  const nowMs = useNow(60_000);
  const windowHours = { hour: 1, day: 24, week: 168, month: 720 }[params.period] ?? 24;
  const feedFloor = params.mag === 'all' ? 0 : params.mag === 'significant' ? 4.5 : Number.parseFloat(params.mag) || 0;
  const floorMag = Math.min(7, Math.max(feedFloor, params.min ?? 0));
  const presetId = presetIdFor(params);
  const filtersChanged = params.period !== DEFAULTS.period || params.mag !== DEFAULTS.mag || params.min !== DEFAULTS.min;
  const showMap = isLarge || mobileView === 'map';
  const showList = isLarge || mobileView === 'list';

  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Earthquakes' }]}
        title="Earthquakes today: live map"
        lede="Earthquakes reported worldwide by the U.S. Geological Survey. Pick a time window and a minimum size, then select an earthquake to read what it means."
      />
      <p className="-mt-2 mb-6">
        <Link to="/earthquake-history" className="font-medium underline underline-offset-4">
          See every big earthquake near your town since 1900
        </Link>
      </p>
      <QuakeDayCompare />

      <form
        className="mt-5 grid grid-cols-1 min-[440px]:grid-cols-2 items-end gap-3 rounded-xl border border-border bg-surface p-4 sm:flex sm:flex-wrap sm:gap-4"
        aria-label="Earthquake filters"
        onSubmit={(e) => e.preventDefault()}
      >
        <div>
          <label htmlFor="period" className="block text-sm font-medium">
            Time window
          </label>
          <select
            id="period"
            value={params.period}
            onChange={(e) => update({ period: e.target.value as QuakeParams['period'] }, null)}
            className="mt-1 w-full rounded-lg border border-border bg-bg px-3 sm:w-auto"
          >
            {PERIODS.map((p) => (
              <option key={p.id} value={p.id}>
                {p.label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="mag" className="block text-sm font-medium">
            Minimum magnitude
          </label>
          <select
            id="mag"
            value={presetId}
            onChange={(e) => {
              const preset = MAG_PRESETS.find((p) => p.id === e.target.value);
              if (preset) update({ mag: preset.mag, min: preset.min }, null);
            }}
            className="mt-1 w-full rounded-lg border border-border bg-bg px-3 sm:w-auto"
          >
            {presetId === 'custom' && <option value="custom">{describeFloor(params)} (custom)</option>}
            {presetsFor(params.period).map((p) => (
              <option key={p.id} value={p.id}>
                {p.label}
              </option>
            ))}
          </select>
        </div>
        <div className="min-[440px]:col-span-2 sm:col-span-1">
          <label htmlFor="sort" className="block text-sm font-medium">
            Sort list by
          </label>
          <select
            id="sort"
            value={params.sort}
            onChange={(e) => update({ sort: e.target.value as QuakeParams['sort'] })}
            className="mt-1 w-full rounded-lg border border-border bg-bg px-3 sm:w-auto"
          >
            <option value="time">Most recent</option>
            <option value="magnitude">Largest magnitude</option>
          </select>
        </div>
        {filtersChanged && (
          <button
            type="button"
            onClick={() => setSp(new URLSearchParams(), { replace: true })}
            className="min-[440px]:col-span-2 inline-flex items-center justify-center gap-1.5 rounded-lg border border-border px-3 py-2 text-sm text-muted hover:border-accent hover:text-text sm:col-span-1"
          >
            <X className="h-4 w-4" aria-hidden="true" />
            Reset filters
          </button>
        )}
        {params.period === 'month' && (
          <p className="min-[440px]:col-span-2 basis-full text-xs text-muted">
            “All magnitudes” and “M1.0 and above” are not offered for 30 days because those data sets are very large. Choose a shorter
            window to see smaller earthquakes.
          </p>
        )}
      </form>

      <div className="mt-4 space-y-3">
        {feed.data && (
          <DataFreshness
            fetchedAt={feed.data.fetchedAt}
            generatedAt={feed.data.generatedAt}
            sourceName={SOURCE_NAME}
            feedTitle={feed.data.feedTitle}
            refreshing={feed.refreshing}
            onRefresh={feed.refresh}
          />
        )}

        {feed.error && feed.data && (
          <p role="alert" className="rounded-lg border border-warn bg-surface px-3 py-2 text-sm text-warn">
            Could not refresh just now ({feed.error.message}) Showing the data loaded {formatRelative(feed.data.fetchedAt)}.
          </p>
        )}
      </div>

      {feed.loading && <LoadingBlock className="mt-6" label="Loading earthquakes from USGS…" />}

      {!feed.data && feed.error && !feed.loading && (
        <div className="mt-6">
          <ErrorState title="Earthquake data is unavailable" message={feed.error.message} onRetry={feed.refresh}>
            <p className="mt-2 text-sm text-muted">
              Nothing on this page is estimated or filled in while the data is missing. You can still read the{' '}
              <Link to="/learn/magnitude">magnitude explainer</Link> in the meantime.
            </p>
          </ErrorState>
        </div>
      )}

      {feed.data && (
        <>
          <section aria-labelledby="summary-heading" className="mt-5">
            <h2 id="summary-heading" className="text-2xl sm:text-3xl">
              {filtered.length.toLocaleString('en-US')} {filtered.length === 1 ? 'earthquake' : 'earthquakes'} in {periodMeta.long},{' '}
              {describeFloor(params)}
            </h2>
            {top && top.ext.magnitude !== null && (
              <p className="mt-1 flex flex-wrap items-center gap-2 text-muted">
                Strongest: <MagnitudeBadge magnitude={top.ext.magnitude} />
                <Link to={quakeHref(top)}>{top.place ?? top.title}</Link>
              </p>
            )}
            {feed.data.rejected.length > 0 && (
              <p className="mt-1 text-sm text-muted">
                {feed.data.rejected.length} record{feed.data.rejected.length === 1 ? '' : 's'} from the source could not be read and{' '}
                {feed.data.rejected.length === 1 ? 'was' : 'were'} left out.
              </p>
            )}
          </section>

          {filtered.length === 0 ? (
            <div className="mt-5">
              <EmptyState title="No earthquakes match these filters">
                <p>
                  Try a longer time window or a lower minimum magnitude. A quiet period is normal for large earthquakes, which are rare.
                </p>
              </EmptyState>
            </div>
          ) : (
            <>
              <Seismogram className="mt-6" events={filtered} nowMs={nowMs} windowHours={windowHours} floorMag={floorMag} maxLinks={0} />

              <div className="mt-5 flex gap-2 lg:hidden" role="group" aria-label="Choose view">
                {(['list', 'map'] as const).map((v) => (
                  <button
                    key={v}
                    type="button"
                    aria-pressed={mobileView === v}
                    onClick={() => setMobileView(v)}
                    className={`flex-1 rounded-lg border px-3 py-2 text-sm font-medium ${
                      mobileView === v ? 'border-accent bg-surface-2' : 'border-border bg-surface text-muted'
                    }`}
                  >
                    {v === 'list' ? 'List' : 'Map'}
                  </button>
                ))}
              </div>

              <div className="mt-4 grid gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
                {showMap && (
                  <section aria-label="Earthquake map" className="min-w-0">
                    <a
                      href="#quake-list"
                      className="sr-only rounded bg-accent px-3 py-1 text-on-accent focus:not-sr-only focus:mb-2 focus:inline-block"
                    >
                      Skip the map and go to the list of earthquakes
                    </a>
                    <Suspense fallback={<LoadingBlock label="Loading map…" className="h-[420px]" />}>
                      <EarthquakeMap
                        events={filtered}
                        selectedId={selectedId}
                        onSelect={(id) => update({}, id)}
                        heightClass="h-[420px] lg:h-[560px]"
                        ariaLabel={`Map of ${filtered.length} earthquakes in ${periodMeta.long}`}
                      />
                    </Suspense>
                  </section>
                )}
                {showList && (
                  <section id="quake-list" aria-label="Earthquake list" className="min-w-0 scroll-mt-20 lg:max-h-[640px] lg:overflow-auto">
                    <EventTable
                      key={`${params.period}-${params.mag}-${params.min}-${params.sort}`}
                      events={filtered}
                      selectedId={selectedId}
                      onSelect={(id) => {
                        update({}, id);
                        if (!isLarge) setMobileView('map');
                      }}
                      caption={`Earthquakes in ${periodMeta.long}, ${describeFloor(params)}`}
                    />
                  </section>
                )}
              </div>

              <section aria-labelledby="chart-heading" className="mt-10">
                <h2 id="chart-heading" className="text-2xl">
                  How big were they?
                </h2>
                <p className="mt-1 max-w-3xl text-muted">
                  Small earthquakes are far more common than large ones. Each step up in magnitude is much rarer.
                </p>
                <div className="mt-3 rounded-xl border border-border bg-surface p-4">
                  <Suspense fallback={<LoadingBlock label="Loading chart…" />}>
                    <MagnitudeChart events={filtered} periodLabel={periodMeta.long} />
                  </Suspense>
                </div>
              </section>
            </>
          )}
        </>
      )}

      <QuakeContext locale="en" nowMs={nowMs} detailHref={(id) => `/earthquakes/${id}`} />

      <section aria-labelledby="read-heading" className="mt-10">
        <h2 id="read-heading" className="text-2xl">
          How to read these numbers
        </h2>
        <dl className="mt-4 grid gap-x-10 gap-y-6 md:grid-cols-3">
          {(['magnitude', 'depth', 'review-status'] as const).map((slug) => {
            const g = GLOSSARY.find((x) => x.slug === slug);
            if (!g) return null;
            return (
              <div key={slug} className="border-l-2 border-trace pl-4">
                <dt className="font-display text-xl">{g.term}</dt>
                <dd className="mt-1 text-muted">{g.quick}</dd>
                <dd className="mt-2 text-sm">
                  <Link to={`/learn/magnitude#${slug}`}>More about {g.term.toLowerCase()}</Link>
                </dd>
              </div>
            );
          })}
        </dl>
        <p className="mt-6 max-w-3xl text-sm text-muted">
          Counts show what USGS reports in this feed, not every earthquake that happened. Outside the United States, smaller earthquakes are
          often missing from the catalogue, so low-magnitude counts there are undercounts and are not global rates.
        </p>
      </section>

      <UsgsAttribution className="mt-8" />
    </div>
  );
}
