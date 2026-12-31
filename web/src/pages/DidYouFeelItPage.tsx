import { useCallback, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { haversineKm, parseUsgsFeed, ProviderError, type EarthquakeEvent } from '@esi/core';
import { PageHeader } from '../components/PageHeader';
import { PlacePicker, usePlace } from '../components/PlacePicker';
import { ErrorState, LoadingBlock } from '../components/States';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { usePolled } from '../hooks/usePolled';
import { intensity } from '../lib/batch2';
import { USGS_BASE } from '../lib/config';
import { feltWords, newerThanFelt } from '../lib/feltCheck';
import { formatMag, formatRelative } from '../lib/format';

async function query(params: Record<string, string>, signal: AbortSignal, felt = true): Promise<EarthquakeEvent[]> {
  const url = `${USGS_BASE}/fdsnws/event/1/query?${new URLSearchParams({ format: 'geojson', ...(felt ? { minfelt: '1' } : {}), ...params }).toString()}`;
  let r: Response;
  try {
    r = await fetch(url, { signal });
  } catch (e) {
    if ((e as Error).name === 'AbortError') throw e;
    throw new ProviderError('network', 'Could not reach the USGS earthquake catalogue.');
  }
  if (!r.ok) throw new ProviderError('http', `The USGS catalogue responded with an error (HTTP ${r.status}).`, r.status);
  const events = parseUsgsFeed(await r.json(), { fetchedAt: new Date().toISOString(), sourceUrl: url }).events;
  return felt ? events.filter((e) => (e.ext.feltReports ?? 0) > 0) : events;
}

function Badge({ cdi }: { cdi: number | null }) {
  if (cdi === null) return null;
  const i = intensity(cdi);
  const bg = ['#e8eef7', '#d6e6ff', '#b8dcf5', '#9ee6d5', '#fff27a', '#f7c043', '#ef7d2a', '#d7301f', '#a50f15', '#6e0a3c'][i.level - 1];
  return (
    <span className="inline-flex min-w-12 items-center justify-center rounded px-2 py-1 font-display text-lg" style={{ background: bg, color: i.level >= 8 ? '#fff' : '#1b2433' }} title={i.words}>
      {i.roman}
    </span>
  );
}

function Row({ e, nowMs, km }: { e: EarthquakeEvent; nowMs: number; km?: number }) {
  const i = e.ext.cdi !== null ? intensity(e.ext.cdi) : null;
  return (
    <li className="flex gap-4 border-t border-border py-3">
      <Badge cdi={e.ext.cdi} />
      <div>
        <Link to={`/earthquakes/${e.providerEventId}`}>
          M {formatMag(e.ext.magnitude)} {e.place ?? 'earthquake'}
        </Link>
        <p className="text-sm text-muted">
          {formatRelative(e.occurredAt, nowMs)}
          {km !== undefined && `, ${Math.round(km * 0.621371).toLocaleString()} miles away`}. {(e.ext.feltReports ?? 0).toLocaleString()}{' '}
          {e.ext.feltReports === 1 ? 'person' : 'people'} reported feeling it{i ? `; strongest typical shaking: ${i.words.toLowerCase()}` : ''}.
        </p>
        <p className="text-sm">
          <a href={`https://earthquake.usgs.gov/earthquakes/eventpage/${e.providerEventId}/dyfi/intensity`} rel="noopener">
            Map of reports
          </a>
          {' · '}
          <a href={`https://earthquake.usgs.gov/earthquakes/eventpage/${e.providerEventId}/tellus`} rel="noopener">
            Tell the USGS you felt it
          </a>
        </p>
      </div>
    </li>
  );
}

export default function DidYouFeelItPage() {
  usePageTitle('Did you feel that earthquake?');
  const nowMs = useNow(5 * 60_000);
  const now = useMemo(() => new Date(nowMs), [nowMs]);
  const { place, setPlace } = usePlace();
  const q = usePolled(
    useCallback(
      async (s: AbortSignal) => {
        const start = new Date(Date.now() - 30 * 86_400_000).toISOString().slice(0, 19);
        const weekStart = new Date(Date.now() - 7 * 86_400_000).toISOString().slice(0, 19);
        // USGS can only sort by time or magnitude, so fetch the week's widely felt quakes and sort by reports here.
        // The worldwide list is extra: if it fails, still show what was felt near the place.
        const dayStart = new Date(Date.now() - 86_400_000).toISOString().slice(0, 19);
        const soft = (e: unknown): EarthquakeEvent[] => {
          if (s.aborted) throw e;
          return [];
        };
        const [near, world, recorded] = await Promise.all([
          query({ latitude: place.lat.toFixed(3), longitude: place.lon.toFixed(3), maxradiuskm: '500', starttime: start, orderby: 'time', limit: '30' }, s),
          query({ starttime: weekStart, orderby: 'time', limit: '200', minfelt: '25' }, s).catch(soft),
          // Everything recorded nearby in the last day, felt reports or not: a quake from minutes ago has none yet.
          query({ latitude: place.lat.toFixed(3), longitude: place.lon.toFixed(3), maxradiuskm: '500', starttime: dayStart, orderby: 'time', limit: '20', minmagnitude: '1' }, s, false).catch(soft),
        ]);
        return { near, recorded, world: world.sort((a, b) => (b.ext.feltReports ?? 0) - (a.ext.feltReports ?? 0)).slice(0, 8) };
      },
      [place.lat, place.lon],
    ),
    5 * 60_000,
    'felt reports',
    `${place.lat},${place.lon}`,
  );
  const latest = q.data?.near[0];
  const fresh = q.data
    ? newerThanFelt(
        q.data.recorded.map((e) => ({ ...e, feltReports: e.ext.feltReports })),
        latest && { id: latest.id, occurredAt: latest.occurredAt, feltReports: latest.ext.feltReports },
      )
    : null;

  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Earthquakes', to: '/earthquakes' }, { label: 'Did you feel it?' }]}
        title="Did you feel that earthquake?"
        lede="Earthquakes people reported feeling near you in the last 30 days, from the US Geological Survey’s “Did You Feel It?” reports, with how strong the shaking was and a link to add your own report."
      />
      <PlacePicker place={place} setPlace={setPlace} now={now} />

      {q.loading && !q.data && <LoadingBlock label="Checking felt reports…" />}
      {q.error && !q.data && <ErrorState title="Felt reports are unavailable" message={q.error.message} onRetry={q.refresh} />}

      {q.data && (
        <>
          <section aria-labelledby="answer-heading" className="mt-8 border-l-4 border-trace bg-surface px-5 py-5">
            <h2 id="answer-heading" className="text-2xl">
              {latest ? `Yes, probably: the latest felt near ${place.name} was ${formatRelative(latest.occurredAt, nowMs)}` : `No felt earthquakes within 300 miles of ${place.name} in 30 days`}
            </h2>
            {latest ? (
              <p className="mt-2">
                A magnitude {formatMag(latest.ext.magnitude)} {latest.place ? `(${latest.place})` : ''}, felt by {(latest.ext.feltReports ?? 0).toLocaleString()}{' '}
                {latest.ext.feltReports === 1 ? 'person' : 'people'}. If you felt something just now, the USGS may not have posted it yet; new quakes usually appear
                within 20 minutes.
              </p>
            ) : (
              <p className="mt-2">
                If you felt something just now, it may be too new, or it may have been something else: thunder, a sonic boom, quarry blasting or heavy trucks can all feel
                like a small quake. Check back in 20 minutes.
              </p>
            )}
          </section>

          {fresh && (
            <section aria-labelledby="fresh-heading" aria-live="polite" className="mt-6 max-w-prose border-l-4 border-border px-5 py-4">
              <h2 id="fresh-heading" className="text-xl">
                Newest quake recorded nearby: M {formatMag(fresh.ext.magnitude)}, {formatRelative(fresh.occurredAt, nowMs)}
              </h2>
              <p className="mt-2">
                <Link to={`/earthquakes/${fresh.providerEventId}`}>{fresh.place ?? 'Earthquake'}</Link>,{' '}
                {Math.round(haversineKm(place.lat, place.lon, fresh.location.lat, fresh.location.lon) * 0.621371).toLocaleString()} miles from {place.name}
                {fresh.location.depthKm != null ? `, ${Math.round(fresh.location.depthKm)} km deep` : ''}.{' '}
                {(fresh.ext.feltReports ?? 0) > 0
                  ? `${(fresh.ext.feltReports ?? 0).toLocaleString()} felt ${fresh.ext.feltReports === 1 ? 'report' : 'reports'} so far.`
                  : 'No felt reports yet.'}{' '}
                {feltWords(fresh.ext.magnitude)}
              </p>
              <p className="mt-2 text-sm">
                <a href={`https://earthquake.usgs.gov/earthquakes/eventpage/${fresh.providerEventId}/tellus`} rel="noopener">
                  Felt it? Tell the USGS
                </a>
              </p>
            </section>
          )}

          {q.data.near.length > 0 && (
            <section aria-labelledby="near-heading" className="mt-10">
              <h2 id="near-heading" className="text-2xl">
                Felt within 300 miles, newest first
              </h2>
              <ul className="mt-2 list-none p-0">
                {q.data.near.map((e) => (
                  <Row key={e.id} e={e} nowMs={nowMs} km={haversineKm(place.lat, place.lon, e.location.lat, e.location.lon)} />
                ))}
              </ul>
            </section>
          )}

          {q.data.world.length > 0 && (
            <section aria-labelledby="world-heading" className="mt-10">
              <h2 id="world-heading" className="text-2xl">
                Felt by the most people this week, worldwide
              </h2>
              <ul className="mt-2 list-none p-0">
                {q.data.world.map((e) => (
                  <Row key={e.id} e={e} nowMs={nowMs} />
                ))}
              </ul>
            </section>
          )}
        </>
      )}

      <section className="mt-12 max-w-prose">
        <h2 className="text-2xl">What the Roman numerals mean</h2>
        <p className="mt-3">
          They are shaking intensity, not magnitude. One earthquake has one magnitude, but its intensity changes from place to place: strongest near the fault, weaker
          farther away. The USGS works it out from what people say they felt and saw.
        </p>
        <ul className="mt-3 list-none p-0">
          {[2, 3, 4, 5, 6, 7, 8].map((n) => {
            const i = intensity(n);
            return (
              <li key={n} className="flex items-center gap-3 py-1">
                <Badge cdi={n} /> {i.words}
              </li>
            );
          })}
        </ul>
        <p className="mt-3">
          Your report helps even if you felt nothing: it tells scientists where shaking stopped. See every quake on the <Link to="/earthquakes">earthquake map</Link> or the
          last hour on the <Link to="/seismograph">live seismograph</Link>.
        </p>
        <p className="mt-3 text-sm text-muted">Felt reports and intensities from the USGS “Did You Feel It?” system. Not an alert service.</p>
      </section>
    </div>
  );
}
