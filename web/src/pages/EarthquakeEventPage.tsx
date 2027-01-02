import { lazy, Suspense, useEffect, useMemo } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { quakeIdFromSlug, quakeSlug } from '../lib/quakeSlug';
import { ExternalLink } from 'lucide-react';
import { depthClass, formatLatLon, haversineKm, isValidEventId, magnitudeClass } from '@esi/core';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { DataFreshness } from '../components/DataFreshness';
import { EventTable } from '../components/EventTable';
import { MagnitudeBadge } from '../components/MagnitudeBadge';
import { EmptyState, ErrorState, LoadingBlock } from '../components/States';
import { UsgsAttribution } from '../components/Attribution';
import { NEARBY_DAYS, NEARBY_MIN_MAG, NEARBY_RADIUS_KM, useEarthquakeEvent, useNearbyEarthquakes } from '../hooks/useEarthquakeEvent';
import { usePageTitle } from '../hooks/usePageTitle';
import { explainEarthquake } from '../lib/explain';
import { formatDepth, formatLocal, formatMag, formatRelative, formatUtc } from '../lib/format';

const EarthquakeMap = lazy(() => import('../components/EarthquakeMap'));
const SOURCE_NAME = 'USGS Earthquake Hazards Program';
const TAG_STYLE: Record<string, string> = {
  Measurement: 'border-accent text-accent',
  'Model estimate': 'border-warn text-warn',
  Context: 'border-border text-muted',
  Caution: 'border-danger text-danger',
};

export default function EarthquakeEventPage() {
  const { id: slug = '' } = useParams();
  const id = quakeIdFromSlug(slug);
  const valid = isValidEventId(id);
  const state = useEarthquakeEvent(valid ? id : '');
  const event = state.status === 'ready' ? state.event : null;
  const navigate = useNavigate();
  const { search, hash } = useLocation();
  // Show the current words in the address (old ID-only links, or USGS revised the place or magnitude).
  useEffect(() => {
    if (!event) return;
    const want = quakeSlug(event.providerEventId || id, event.ext.magnitude, event.place);
    if (want !== slug) navigate(`/earthquakes/${want}${search}${hash}`, { replace: true });
  }, [event, id, slug, search, hash, navigate]);
  const nearby = useNearbyEarthquakes(event);

  usePageTitle(event ? event.title : 'Earthquake');

  const mapEvents = useMemo(() => {
    if (!event) return [];
    return nearby.status === 'ready' ? [event, ...nearby.others] : [event];
  }, [event, nearby]);

  const crumbs = [
    { label: 'Home', to: '/' },
    { label: 'Earthquakes', to: '/earthquakes' },
    { label: event ? `M${formatMag(event.ext.magnitude)} ${event.place ?? ''}`.trim() : 'Earthquake' },
  ];

  if (!valid || (state.status === 'error' && state.error.kind === 'not-found')) {
    return (
      <div>
        <Breadcrumbs items={crumbs} />
        <EmptyState title="We could not find that earthquake">
          <p>
            The address may be mistyped, or USGS may have removed the event (this happens when an automatic detection turns out not to be an
            earthquake).
          </p>
          <p className="mt-3">
            <Link to="/earthquakes">See the latest earthquakes</Link>
          </p>
        </EmptyState>
      </div>
    );
  }

  if (state.status === 'loading') {
    return (
      <div>
        <Breadcrumbs items={crumbs} />
        <LoadingBlock label="Loading earthquake details…" className="mt-4" />
      </div>
    );
  }

  if (state.status === 'error') {
    return (
      <div>
        <Breadcrumbs items={crumbs} />
        <ErrorState title="Earthquake details are unavailable" message={state.error.message} />
        <p className="mt-3">
          <Link to="/earthquakes">Back to the earthquake monitor</Link>
        </p>
      </div>
    );
  }

  const e = state.event;
  const mag = e.ext.magnitude;
  const cls = mag !== null ? magnitudeClass(mag) : null;
  const depth = e.location.depthKm;
  const dClass = depth !== null ? depthClass(depth) : null;
  const points = explainEarthquake(e);

  return (
    <div>
      <Breadcrumbs items={crumbs} />

      {e.status === 'deleted' && (
        <p role="alert" className="mb-4 rounded-lg border border-danger bg-surface px-4 py-3 text-danger">
          USGS has marked this event as deleted. It is shown for reference only and should not be treated as a real earthquake.
        </p>
      )}

      <header className="mt-4 grid items-end gap-x-10 gap-y-4 pb-2 md:grid-cols-[auto_minmax(0,1fr)]">
        <p className="m-0 flex items-baseline gap-3">
          <span className="mag-numeral text-[6.5rem] text-trace-soft sm:text-[9rem]">{mag !== null ? formatMag(mag) : '?'}</span>
          <span className="pb-3 text-muted">
            <span className="block font-display text-2xl text-text">{cls ? cls.label : 'Magnitude'}</span>
            {mag !== null ? `magnitude${e.ext.magnitudeType ? ` (${e.ext.magnitudeType})` : ''}` : 'not reported'}
          </span>
        </p>
        <div className="min-w-0 pb-3">
          <h1 className="text-3xl leading-tight sm:text-5xl">{e.place ?? e.title}</h1>
          <p className="mt-2 text-muted">
            {formatRelative(e.occurredAt)}. {formatLocal(e.occurredAt)}, which is {formatUtc(e.occurredAt)}.
          </p>
        </div>
      </header>

      <dl className="mt-6 grid grid-cols-2 border-y border-border md:grid-cols-4">
        <Fact
          label="Magnitude"
          value={mag !== null ? `${formatMag(mag)}${e.ext.magnitudeType ? ` (${e.ext.magnitudeType})` : ''}` : 'Not reported'}
          sub={cls ? `${cls.label} class` : undefined}
        />
        <Fact label="Depth" value={formatDepth(depth)} sub={dClass ? `${dClass.label} (${dClass.rangeLabel})` : undefined} />
        <Fact label="Location" value={formatLatLon(e.location.lat, e.location.lon)} sub="Epicenter" />
        <Fact
          label="Review status"
          value={
            e.status === 'reviewed' ? 'Reviewed' : e.status === 'automatic' ? 'Automatic' : e.status === 'deleted' ? 'Deleted' : 'Unknown'
          }
          sub={e.status === 'automatic' ? 'May change' : undefined}
        />
      </dl>

      <div className="mt-4 space-y-2">
        <DataFreshness fetchedAt={e.provenance.fetchedAt} generatedAt={null} sourceName={SOURCE_NAME} />
        {e.updatedAt && <p className="text-sm text-muted">USGS last updated this record {formatRelative(e.updatedAt)}.</p>}
        {e.ext.eventPageUrl && (
          <p className="text-sm">
            <a href={e.ext.eventPageUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5">
              Full USGS event page <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="sr-only">(opens in a new tab)</span>
            </a>
          </p>
        )}
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-2">
        <section aria-labelledby="meaning-heading">
          <h2 id="meaning-heading" className="text-2xl sm:text-3xl">
            What this means
          </h2>
          <ul className="mt-3 space-y-3">
            {points.map((p, i) => (
              <li key={i} className="border-l-2 border-border pl-4">
                <span className={`mb-1 inline-block rounded-md border px-2 py-0.5 text-xs font-medium ${TAG_STYLE[p.tag] ?? ''}`}>
                  {p.tag}
                </span>
                <p className="text-[1.05rem] leading-relaxed">{p.text}</p>
              </li>
            ))}
          </ul>
          {mag !== null && (
            <p className="mt-4 text-sm">
              <Link to={`/learn/magnitude?a=${formatMag(mag)}&b=${formatMag(Math.max(0, mag - 1))}#calculator`}>
                Compare this earthquake with a smaller one
              </Link>{' '}
              to see how magnitude relates to energy.
            </p>
          )}
        </section>

        <section aria-labelledby="map-heading" className="min-w-0">
          <h2 id="map-heading" className="text-2xl sm:text-3xl">
            Where it happened
          </h2>
          <p className="mb-3 mt-1 text-sm text-muted">
            The ringed circle is this earthquake. Other circles are earthquakes of magnitude {NEARBY_MIN_MAG} or more within{' '}
            {NEARBY_RADIUS_KM} km in the past {NEARBY_DAYS} days.
          </p>
          <Suspense fallback={<LoadingBlock label="Loading map…" className="h-[380px]" />}>
            <EarthquakeMap
              events={mapEvents}
              selectedId={e.providerEventId}
              initialView={{ center: [e.location.lon, e.location.lat], zoom: 5 }}
              heightClass="h-[380px]"
              ariaLabel={`Map around ${e.place ?? 'this earthquake'}`}
            />
          </Suspense>
        </section>
      </div>

      <section aria-labelledby="nearby-heading" className="mt-10">
        <h2 id="nearby-heading" className="text-2xl sm:text-3xl">
          Recent earthquakes nearby
        </h2>
        {nearby.status === 'loading' && <LoadingBlock className="mt-3" label="Looking for nearby earthquakes…" />}
        {nearby.status === 'error' && (
          <p role="alert" className="mt-3 rounded-lg border border-warn bg-surface px-3 py-2 text-sm text-warn">
            Nearby earthquakes could not be loaded ({nearby.error.message}) Nothing is estimated in their place.
          </p>
        )}
        {nearby.status === 'ready' && (
          <NearbySummary
            others={nearby.others}
            origin={{ lat: e.location.lat, lon: e.location.lon }}
            truncated={nearby.result.events.length >= 300}
          />
        )}
      </section>

      <section aria-labelledby="tech-heading" className="mt-10">
        <h2 id="tech-heading" className="text-2xl sm:text-3xl">
          Technical details
        </h2>
        <details className="mt-3 rounded-xl border border-border bg-surface p-4">
          <summary className="cursor-pointer text-accent">Measurement quality and identifiers</summary>
          <dl className="mt-3 grid gap-x-6 gap-y-2 text-sm sm:grid-cols-2">
            <Row k="USGS event ID" v={e.providerEventId} />
            <Row k="Contributing network" v={e.ext.network ?? 'Not reported'} />
            <Row k="Stations used" v={e.ext.stationsUsed?.toString() ?? 'Not reported'} />
            <Row k="Azimuthal gap" v={e.ext.azimuthalGapDeg !== null ? `${e.ext.azimuthalGapDeg}°` : 'Not reported'} />
            <Row k="Distance to nearest station" v={e.ext.nearestStationDeg !== null ? `${e.ext.nearestStationDeg}°` : 'Not reported'} />
            <Row k="RMS travel-time residual" v={e.ext.rmsSeconds !== null ? `${e.ext.rmsSeconds} s` : 'Not reported'} />
            <Row k="USGS significance" v={e.ext.significance?.toString() ?? 'Not reported'} />
            <Row k="Event type" v={e.kind} />
            <Row k="Data retrieved" v={formatUtc(e.provenance.fetchedAt)} />
            <Row k="Licence" v={e.provenance.license} />
          </dl>
          <p className="mt-3 text-sm text-muted">
            A larger azimuthal gap or fewer stations generally means a less certain location. See{' '}
            <Link to="/methodology">sources and methodology</Link>.
          </p>
        </details>
      </section>

      <UsgsAttribution className="mt-8" />
    </div>
  );
}

function Fact({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="border-border px-1 py-4 odd:pr-4 md:border-l md:px-5 md:first:border-l-0 md:first:pl-0">
      <dt className="text-sm text-muted">{label}</dt>
      <dd className="mt-1 font-display text-xl leading-snug">{value}</dd>
      {sub && <dd className="text-sm text-muted">{sub}</dd>}
    </div>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex justify-between gap-4 border-b border-border py-1">
      <dt className="text-muted">{k}</dt>
      <dd className="text-right">{v}</dd>
    </div>
  );
}

function NearbySummary({
  others,
  origin,
  truncated,
}: {
  others: import('@esi/core').EarthquakeEvent[];
  origin: { lat: number; lon: number };
  truncated: boolean;
}) {
  const sorted = useMemo(() => [...others].sort((a, b) => b.occurredAt.localeCompare(a.occurredAt)), [others]);
  if (others.length === 0) {
    return (
      <p className="mt-3 text-muted">
        No other earthquakes of magnitude {NEARBY_MIN_MAG} or more were reported within {NEARBY_RADIUS_KM} km in the past {NEARBY_DAYS}{' '}
        days. In regions where the catalogue is less complete, smaller earthquakes may not be listed.
      </p>
    );
  }
  const biggest = others.reduce((a, b) => ((b.ext.magnitude ?? -1) > (a.ext.magnitude ?? -1) ? b : a));
  const dist = Math.round(haversineKm(origin.lat, origin.lon, biggest.location.lat, biggest.location.lon));
  return (
    <div className="mt-3">
      <p className="max-w-3xl">
        {truncated ? 'At least ' : ''}
        <strong>{others.length}</strong> other earthquake{others.length === 1 ? '' : 's'} of magnitude {NEARBY_MIN_MAG} or more{' '}
        {others.length === 1 ? 'was' : 'were'} reported within {NEARBY_RADIUS_KM} km in the past {NEARBY_DAYS} days. The largest was M
        {formatMag(biggest.ext.magnitude)}, about {dist} km from this one.
      </p>
      <p className="mt-1 max-w-3xl text-sm text-muted">
        This is context, not a forecast. Clusters can be aftershocks, swarms or ordinary background activity, and this page does not decide
        which.
      </p>
      <div className="mt-3">
        <EventTable events={sorted} pageSize={10} caption="Other earthquakes within 250 km in the past 30 days" />
      </div>
    </div>
  );
}
