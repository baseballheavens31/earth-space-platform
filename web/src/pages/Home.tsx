import { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Globe2, MapPin, Mountain, MoonStar, Satellite, Thermometer } from 'lucide-react';
import { DIVISIONS } from '@esi/core';
import { DataFreshness } from '../components/DataFreshness';
import { EventTable } from '../components/EventTable';
import { ErrorState, LoadingBlock } from '../components/States';
import { SearchBox } from '../components/SearchBox';
import { Seismogram } from '../components/Seismogram';
import { SpaceWeatherTeaser } from '../components/SpaceWeatherTeaser';
import { useNow } from '../hooks/useNow';
import { formatMag } from '../lib/format';
import { UsgsAttribution } from '../components/Attribution';
import { useEarthquakeFeed } from '../hooks/useEarthquakeFeed';
import { usePageTitle } from '../hooks/usePageTitle';
import { sortEvents } from '../lib/feeds';

const EarthquakeMap = lazy(() => import('../components/EarthquakeMap'));
const ComingUp = lazy(() => import('../components/ComingUp'));
const EarthNow = lazy(() => import('../components/EarthNow'));

export default function Home() {
  usePageTitle(null);
  const feed = useEarthquakeFeed('4.5', 'day');
  const events = useMemo(() => (feed.data ? sortEvents(feed.data.events, 'time') : []), [feed.data]);
  const nowMs = useNow(60_000);
  const strongest = events.reduce<(typeof events)[number] | null>(
    (a, e) => ((e.ext.magnitude ?? -1) > (a?.ext.magnitude ?? -1) ? e : a),
    null,
  );
  const liveCount = DIVISIONS.filter((d) => d.status !== 'planned').length;
  // The sky strip depends on today's date, so it is left out of the prerendered page.
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  return (
    <div>
      <section className="pb-10 pt-6 sm:pt-10">
        <h1 className="max-w-5xl text-5xl leading-[1.02] sm:text-7xl lg:text-8xl">Earth is never still.</h1>
        <p className="mt-5 max-w-xl text-lg text-muted">
          {feed.data ? (
            events.length > 0 && strongest ? (
              <>
                In the past 24 hours, USGS reported {events.length} earthquake{events.length === 1 ? '' : 's'} of magnitude 4.5 or more. The
                largest was <strong className="text-text">M{formatMag(strongest.ext.magnitude)}</strong>,{' '}
                {strongest.place ?? 'in an unnamed location'}.
              </>
            ) : (
              <>No earthquakes of magnitude 4.5 or more were reported in the past 24 hours.</>
            )
          ) : (
            <>Real earthquakes from the last 24 hours, explained in plain language, with the source of every number.</>
          )}
        </p>
        <div className="mt-6 max-w-xl">
          <SearchBox large placeholder="Try “magnitude 6” or “what is depth?”" />
        </div>
        <p className="mt-2 text-sm text-muted">
          Press <kbd className="rounded border border-border px-1.5">/</kbd> anywhere to search.
        </p>
      </section>

      {feed.data && (
        <section aria-label="Earthquake timeline" className="mb-12 -mx-1">
          <Seismogram events={events} nowMs={nowMs} />
        </section>
      )}

      <section aria-labelledby="latest-heading">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 id="latest-heading" className="text-2xl sm:text-3xl">
              Significant earthquakes in the past 24 hours
            </h2>
            <p className="text-sm text-muted">Magnitude 4.5 and above, worldwide.</p>
          </div>
          <Link to="/earthquakes" className="inline-flex items-center gap-1.5 font-medium">
            Open the full earthquake monitor <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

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
            <Suspense fallback={<LoadingBlock label="Loading map…" className="h-[420px]" />}>
              <EarthquakeMap
                events={events}
                heightClass="h-[360px] lg:h-[440px]"
                ariaLabel={`World map of ${events.length} earthquakes of magnitude 4.5 and above in the past 24 hours`}
              />
            </Suspense>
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

      <SpaceWeatherTeaser />

      <section aria-labelledby="hazards-heading" className="mt-14">
        <h2 id="hazards-heading" className="text-2xl sm:text-3xl">
          Hazards right now
        </h2>
        {mounted ? (
          <Suspense fallback={<LoadingBlock className="mt-4" label="Checking hazards…" />}>
            <EarthNow nowMs={nowMs} />
          </Suspense>
        ) : (
          <p className="mt-4 text-muted">
            Tornado warnings, hurricanes, river floods and drought across the US, from <Link to="/severe-storms">severe storms</Link>,{' '}
            <Link to="/hurricanes">hurricanes</Link>, <Link to="/floods">river floods</Link> and <Link to="/drought">drought</Link>.
          </p>
        )}
      </section>

      <section aria-labelledby="coming-heading" className="mt-14">
        <h2 id="coming-heading" className="text-2xl sm:text-3xl">
          Coming up in the sky
        </h2>
        {mounted ? (
          <Suspense fallback={<LoadingBlock className="mt-4" label="Working out what is next…" />}>
            <ComingUp nowMs={nowMs} />
          </Suspense>
        ) : (
          <p className="mt-4 text-muted">
            The next meteor shower, eclipses and full Moon, from <Link to="/meteor-showers">meteor showers</Link> and{' '}
            <Link to="/eclipses">eclipses</Link>.
          </p>
        )}
      </section>

      <section aria-labelledby="start-heading" className="mt-14">
        <h2 id="start-heading" className="text-2xl sm:text-3xl">
          Start here
        </h2>
        <div className="mt-4 grid border-t border-border md:grid-cols-3 md:border-t-0">
          <StartCard
            to="/place"
            icon={<MapPin className="h-5 w-5" aria-hidden="true" />}
            title="Everything for your place"
            body="Weather alerts, tides, rivers, aurora chance, tonight's sky and the next space station pass, all in one page."
          />
          <StartCard
            to="/earthquakes"
            icon={<Globe2 className="h-5 w-5" aria-hidden="true" />}
            title="Watch earthquakes live"
            body="Filter by time and size, see them on a map and open any earthquake for a plain-language reading."
          />
          <StartCard
            to="/sky"
            icon={<MoonStar className="h-5 w-5" aria-hidden="true" />}
            title="Tonight's sky"
            body="Moon phase, sunrise and sunset, the planets you can see, meteor showers and eclipses."
          />
          <StartCard
            to="/satellites"
            icon={<Satellite className="h-5 w-5" aria-hidden="true" />}
            title="Spot the space station"
            body="When the ISS and Tiangong cross your sky in the next three days, and which passes you can see."
          />
          <StartCard
            to="/volcanoes"
            icon={<Mountain className="h-5 w-5" aria-hidden="true" />}
            title="Volcano alert levels"
            body="Which US volcanoes are above normal right now, and what the observatories last said."
          />
          <StartCard
            to="/climate"
            icon={<Thermometer className="h-5 w-5" aria-hidden="true" />}
            title="Climate, measured"
            body="Carbon dioxide since 1958, global temperature since 1850, and Arctic and Antarctic sea ice."
          />
        </div>
      </section>

      <section aria-labelledby="coverage-heading" className="mt-14 border-t border-border pt-8">
        <h2 id="coverage-heading" className="text-2xl sm:text-3xl">
          What is available today
        </h2>
        <p className="mt-1 max-w-3xl text-muted">
          {liveCount} of {DIVISIONS.length} planned scientific divisions have working features so far. Weather, space weather, wildfires,
          oceans and the rest are on the roadmap and appear here only when they use real data.
        </p>
        <p className="mt-3">
          <Link to="/coverage" className="font-medium">
            See the status of every division
          </Link>
        </p>
      </section>

      <UsgsAttribution className="mt-8" />
    </div>
  );
}

function StartCard({ to, icon, title, body }: { to: string; icon: React.ReactNode; title: string; body: string }) {
  return (
    <Link
      to={to}
      className="group block border-b border-border py-5 text-text no-underline hover:text-text md:border-b-0 md:border-l md:px-6 md:[&:nth-child(3n+1)]:border-l-0 md:[&:nth-child(3n+1)]:pl-0 md:[&:nth-child(n+4)]:mt-6"
    >
      <span className="mb-2 inline-flex text-trace-soft">{icon}</span>
      <span className="block font-display text-2xl group-hover:underline">{title}</span>
      <span className="mt-1 block text-muted">{body}</span>
    </Link>
  );
}
