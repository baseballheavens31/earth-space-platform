import { WhenVisible } from '../components/WhenVisible';
import { TodayHereBlock } from '../components/TodayHere';
import { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { DataFreshness } from '../components/DataFreshness';
import { EventTable } from '../components/EventTable';
import { ErrorState, LoadingBlock } from '../components/States';
import { LocationCta } from '../components/LocationCta';
import { SearchBox } from '../components/SearchBox';
import { Seismogram } from '../components/Seismogram';
import { TopicGrid } from '../components/TopicGrid';
import { useNow } from '../hooks/useNow';
import { UsgsAttribution } from '../components/Attribution';
import { useEarthquakeFeed } from '../hooks/useEarthquakeFeed';
import { usePageTitle } from '../hooks/usePageTitle';
import { sortEvents } from '../lib/feeds';
import { formatRelative } from '../lib/format';
import { placeForTimeZone } from '../lib/places';
import { viewerTz } from '../components/PlacePicker';
import type { EarthEvent, EarthquakeExt } from '@esi/core';
import { quakeHref } from '../lib/quakeSlug';

const OnThisDay = lazy(() => import('../components/OnThisDay'));

const EarthquakeMap = lazy(() => import('../components/EarthquakeMap'));
const EarthPhoto = lazy(() => import('../components/EarthPhoto'));
const LiveGlobe = lazy(() => import('../components/LiveGlobe'));
const RightNow = lazy(() => import('../components/RightNow'));
const ComingUp = lazy(() => import('../components/ComingUp'));

/** The few things most visitors come for, one tap from the top of the page. */
const TOP_TASKS = [
  { to: '/earthquakes', label: 'Earthquakes today' },
  { to: '/aurora-forecast', label: 'Aurora forecast' },
  { to: '/weather', label: 'Weather forecast' },
  { to: '/hurricane-tracker', label: 'Hurricanes' },
  { to: '/night-sky', label: 'Night sky tonight' },
];

/** A live line under the headline: how many sizeable earthquakes in the past day and the largest, so the page proves it is live. */
function LivePulse({
  events,
  loading,
  nowMs,
  mounted,
}: {
  events: EarthEvent<EarthquakeExt>[];
  loading: boolean;
  nowMs: number;
  mounted: boolean;
}) {
  if (!mounted) return null;
  if (loading && !events.length) return <p className="mt-5 text-sm text-muted">Checking the planet…</p>;
  const biggest = events.reduce<EarthEvent<EarthquakeExt> | null>(
    (a, e) => ((e.ext.magnitude ?? 0) > (a?.ext.magnitude ?? -1) ? e : a),
    null,
  );
  return (
    <p className="mt-5 flex max-w-xl items-start gap-2.5 text-base" id="live-pulse">
      <span className="relative mt-1.5 flex h-2.5 w-2.5 shrink-0" aria-hidden="true">
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand-pulse opacity-60 motion-reduce:hidden" />
        <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-brand-pulse" />
      </span>
      <span>
        <span className="font-medium">Live:</span>{' '}
        {events.length === 0
          ? 'no earthquakes of magnitude 4.5 or above in the past 24 hours.'
          : `${events.length} earthquake${events.length === 1 ? '' : 's'} of magnitude 4.5 or above in the past 24 hours`}
        {biggest && biggest.ext.magnitude !== null && (
          <>
            , the largest{' '}
            <Link to={quakeHref(biggest)}>
              M{biggest.ext.magnitude.toFixed(1)}
              {biggest.place ? ` ${biggest.place}` : ''}
            </Link>{' '}
            {formatRelative(biggest.occurredAt, nowMs)}.
          </>
        )}
      </span>
    </p>
  );
}

export default function Home() {
  usePageTitle(null);
  const feed = useEarthquakeFeed('4.5', 'day');
  const events = useMemo(() => (feed.data ? sortEvents(feed.data.events, 'time') : []), [feed.data]);
  const nowMs = useNow(60_000);
  // Live tiles, the Earth photo and imagery dates depend on today, so they are left out of the prerendered page.
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const [view, setView] = useState<'globe' | 'photo'>('globe');
  const imageryDay = mounted ? new Date(nowMs - 2 * 86_400_000).toISOString().slice(0, 10) : null;

  return (
    <div>
      <section className="grid items-center gap-8 pb-10 pt-6 sm:pt-10 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:gap-12">
        <div>
          <h1 className="max-w-3xl text-5xl leading-[1.02] sm:text-7xl">The planet, right now.</h1>
          <p className="mt-5 max-w-xl text-lg text-muted">
            Earthquakes, storms, floods, the sky over you and the space weather around Earth, live from NASA, NOAA and USGS, and explained
            in plain language.
          </p>
          <LivePulse events={events} loading={feed.loading} nowMs={nowMs} mounted={mounted} />
          <div className="mt-6 max-w-xl">
            <LocationCta />
          </div>
          <div className="mt-4 max-w-xl">
            <SearchBox large placeholder="Search: tornado, aurora, tides…" />
          </div>
          <nav aria-label="Popular right now" className="mt-4 max-w-xl">
            <ul className="flex list-none flex-wrap gap-2 p-0">
              {TOP_TASKS.map((t) => (
                <li key={t.to}>
                  <Link
                    to={t.to}
                    className="inline-flex min-h-11 items-center rounded-full border border-border bg-surface px-4 text-sm font-medium text-text no-underline hover:border-accent hover:text-accent"
                  >
                    {t.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
        <div className="mx-auto w-full max-w-[20rem] sm:max-w-sm lg:max-w-md">
          <div
            role="group"
            aria-label="Earth view"
            className="mb-3 flex justify-center gap-1 rounded-full border border-border bg-surface p-1"
          >
            {(
              [
                ['globe', 'Live globe'],
                ['photo', 'Photo from space'],
              ] as const
            ).map(([k, l]) => (
              <button
                key={k}
                type="button"
                id={`view-${k}`}
                aria-pressed={view === k}
                onClick={() => setView(k)}
                className={`min-h-10 flex-1 rounded-full px-3 text-sm font-medium ${view === k ? 'bg-accent text-on-accent' : 'text-muted hover:text-text'}`}
              >
                {l}
              </button>
            ))}
          </div>
          <div id="earth-view">
            {!mounted ? (
              <div className="aspect-square rounded-full bg-brand-sea/40" aria-hidden="true" />
            ) : view === 'globe' ? (
              <Suspense fallback={<div className="aspect-square rounded-full bg-brand-sea/40" aria-hidden="true" />}>
                <LiveGlobe events={feed.data ? feed.data.events : []} nowMs={nowMs} viewerLon={placeForTimeZone(viewerTz)?.lon ?? null} />
              </Suspense>
            ) : (
              <Suspense fallback={<div className="aspect-square rounded-full bg-[#03060d]" />}>
                <EarthPhoto />
              </Suspense>
            )}
          </div>
        </div>
      </section>

      <TodayHereBlock />

      <section aria-labelledby="now-heading" className="mt-14">
        <h2 id="now-heading" className="text-2xl sm:text-3xl">
          Right now
        </h2>
        {mounted ? (
          <Suspense fallback={<LoadingBlock className="mt-4" label="Checking what is happening…" />}>
            <RightNow quakes={feed.data ? feed.data.events : null} nowMs={nowMs} />
          </Suspense>
        ) : (
          <p className="mt-4 text-muted">
            Earthquakes, <Link to="/tornado-warnings">tornado warnings</Link>, <Link to="/hurricane-tracker">hurricanes</Link>,{' '}
            <Link to="/floods">river floods</Link>, <Link to="/drought">drought</Link>, <Link to="/aurora-forecast">space weather</Link> and{' '}
            <Link to="/sky-tonight">the Moon</Link>, updated live.
          </p>
        )}
      </section>

      <section aria-labelledby="coming-heading" className="mt-14">
        <h2 id="coming-heading" className="text-2xl sm:text-3xl">
          Coming up in the sky
        </h2>
        {mounted ? (
          <Suspense fallback={<LoadingBlock className="mt-4" label="Working out the dates…" />}>
            <ComingUp nowMs={nowMs} />
          </Suspense>
        ) : (
          <p className="mt-4 text-muted">
            The next <Link to="/eclipses">eclipses</Link>, <Link to="/meteor-showers">meteor showers</Link>,{' '}
            <Link to="/full-moons">full Moons</Link> and <Link to="/seasons">solstices</Link>, and{' '}
            <Link to="/night-sky">what to see this month</Link>.
          </p>
        )}
      </section>

      <section aria-labelledby="latest-heading" className="mt-16">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 id="latest-heading" className="text-2xl sm:text-3xl">
              Earthquakes in the past 24 hours
            </h2>
            <p className="text-sm text-muted">
              Magnitude 4.5 and above, worldwide. Each burst on the trace is one earthquake; taller is larger.
            </p>
          </div>
          <Link to="/earthquakes" className="inline-flex items-center gap-1.5 font-medium">
            Open the full earthquake monitor <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        {feed.data && (
          <div className="mt-4 -mx-1">
            <Seismogram events={events} nowMs={nowMs} />
          </div>
        )}
        {feed.data && (
          <div className="mt-3">
            <DataFreshness
              fetchedAt={feed.data.fetchedAt}
              generatedAt={feed.data.generatedAt}
              sourceName="USGS Earthquake Hazards Program"
              feedTitle={feed.data.feedTitle}
              refreshing={feed.refreshing}
              onRefresh={feed.refresh}
            />
          </div>
        )}

        {feed.loading && <LoadingBlock className="mt-4" label="Loading earthquakes from USGS…" />}
        {!feed.data && feed.error && !feed.loading && (
          <div className="mt-4">
            <ErrorState title="Earthquake data is unavailable" message={feed.error.message} onRetry={feed.refresh} />
          </div>
        )}

        {feed.data && (
          <div className="mt-4 grid gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
            <WhenVisible placeholder={<LoadingBlock label="Loading map…" className="h-[360px] lg:h-[440px]" />}>
            <Suspense fallback={<LoadingBlock label="Loading map…" className="h-[420px]" />}>
              <EarthquakeMap
                events={events}
                heightClass="h-[360px] lg:h-[440px]"
                ariaLabel={`World map of ${events.length} earthquakes of magnitude 4.5 and above in the past 24 hours`}
              />
            </Suspense>
            </WhenVisible>
            <div>
              {events.length === 0 ? (
                <p className="rounded-xl border border-dashed border-border bg-surface p-5 text-muted">
                  No earthquakes of magnitude 4.5 or above were reported in the past 24 hours. That is unusual but possible. Try a longer
                  window in the <Link to="/earthquakes?period=week&mag=4.5">earthquake monitor</Link>.
                </p>
              ) : (
                <EventTable events={events.slice(0, 8)} pageSize={8} caption="Latest earthquakes of magnitude 4.5 and above" />
              )}
              {events.length > 8 && (
                <p className="mt-2 text-sm text-muted">
                  {events.length - 8} more in the <Link to="/earthquakes?mag=4.5">full list</Link>.
                </p>
              )}
            </div>
          </div>
        )}
      </section>

      <Suspense fallback={null}>
        <OnThisDay />
      </Suspense>

      <section aria-labelledby="explore-heading" className="mt-16">
        <h2 id="explore-heading" className="text-2xl sm:text-3xl">
          Explore
        </h2>
        <p className="mt-1 text-muted">Every topic, live. Satellite pictures are from the last few days.</p>
        <div className="mt-6">
          <TopicGrid day={imageryDay} />
        </div>
        <p className="mt-8 text-sm text-muted">
          Where every number comes from, and what is covered so far: <Link to="/coverage">coverage</Link> and{' '}
          <Link to="/methodology">sources and methodology</Link>.
        </p>
      </section>

      <UsgsAttribution className="mt-8" />
    </div>
  );
}
