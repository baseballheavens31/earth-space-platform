import { useCallback, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchUsgsNearby, haversineKm } from '@esi/core';
import { PageHeader } from '../components/PageHeader';
import { PlacePicker, usePlace } from '../components/PlacePicker';
import { EmptyState, ErrorState, LoadingBlock } from '../components/States';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { usePolled } from '../hooks/usePolled';
import { USGS_BASE } from '../lib/config';
import { chanceWords, sortHistory, yearlyChance, type HistorySort } from '../lib/quakeHistory';

const RADII = [
  { km: 100, label: '60 miles (100 km)' },
  { km: 250, label: '155 miles (250 km)' },
  { km: 500, label: '310 miles (500 km)' },
];
const MAGS = [5, 6, 7];
const SORTS: { id: HistorySort; label: string }[] = [
  { id: 'newest', label: 'Newest' },
  { id: 'biggest', label: 'Biggest' },
  { id: 'closest', label: 'Closest' },
];
const LIMIT = 2000;
const magColor = (m: number) => (m >= 7 ? '#c81d25' : m >= 6 ? '#e4572e' : '#f28c28');

export default function EarthquakeHistoryPage() {
  usePageTitle('Earthquake history near you');
  const nowMs = useNow(60 * 60_000);
  const now = useMemo(() => new Date(nowMs), [nowMs]);
  const { place, setPlace } = usePlace();
  const [km, setKm] = useState(250);
  const [minMag, setMinMag] = useState(5);
  const [showAll, setShowAll] = useState(false);
  const [sortBy, setSortBy] = useState<HistorySort>('newest');
  const days = Math.ceil((nowMs - Date.UTC(1900, 0, 1)) / 86_400_000);

  const q = usePolled(
    useCallback(
      (signal: AbortSignal) =>
        fetchUsgsNearby({ lat: place.lat, lon: place.lon, radiusKm: km, days, minMagnitude: minMag, limit: LIMIT }, { baseUrl: USGS_BASE, signal }),
      // eslint-disable-next-line react-hooks/exhaustive-deps
      [place.lat, place.lon, km, minMag],
    ),
    24 * 3_600_000,
    'earthquake history',
    `${place.lat},${place.lon},${km},${minMag}`,
  );

  const s = useMemo(() => {
    const ev = (q.data?.events ?? [])
      .filter((e) => e.ext.magnitude != null)
      .map((e) => ({ e, km: haversineKm(place.lat, place.lon, e.location.lat, e.location.lon), mag: e.ext.magnitude!, t: new Date(e.occurredAt) }))
      .sort((a, b) => b.t.getTime() - a.t.getTime());
    const biggest = [...ev].sort((a, b) => b.mag - a.mag)[0];
    const closest = [...ev].filter((x) => x.mag >= Math.max(minMag, 6)).sort((a, b) => a.km - b.km)[0];
    const decades: { d: number; n: number }[] = [];
    for (let d = 1900; d <= now.getUTCFullYear(); d += 10) decades.push({ d, n: ev.filter((x) => x.t.getUTCFullYear() >= d && x.t.getUTCFullYear() < d + 10).length });
    const since1975 = ev.filter((x) => x.t.getUTCFullYear() >= 1975).length;
    return { ev, biggest, closest, decades, since1975, capped: ev.length >= LIMIT };
  }, [q.data, place.lat, place.lon, minMag, now]);

  const date = (d: Date) => new Intl.DateTimeFormat('en-US', { year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC' }).format(d);
  const mi = (k: number) => Math.round(k * 0.621);
  const maxD = Math.max(1, ...s.decades.map((d) => d.n));
  const radius = RADII.find((r) => r.km === km)!.label;
  const sorted = useMemo(() => sortHistory(s.ev, sortBy), [s.ev, sortBy]);
  const list = showAll ? sorted : sorted.slice(0, 30);
  const years = now.getUTCFullYear() - 1975 + 1;
  const chance = yearlyChance(s.since1975, years);

  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Earthquakes', to: '/earthquakes' }, { label: 'Earthquake history' }]}
        title="Earthquake history near you"
        lede="Every strong earthquake recorded near your place since 1900, from the US Geological Survey’s worldwide catalogue: how often they happen, the biggest, and the closest."
      />
      <PlacePicker place={place} setPlace={setPlace} now={now} />

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <fieldset>
          <legend className="mb-2 text-sm text-muted">Within</legend>
          <div className="flex flex-wrap gap-2">
            {RADII.map((r) => (
              <button
                key={r.km}
                type="button"
                aria-pressed={km === r.km}
                onClick={() => setKm(r.km)}
                className={`rounded-full border px-4 py-1.5 text-sm ${km === r.km ? 'border-accent bg-accent text-on-accent' : 'border-border hover:border-accent'}`}
              >
                {r.label}
              </button>
            ))}
          </div>
        </fieldset>
        <fieldset>
          <legend className="mb-2 text-sm text-muted">Magnitude at least</legend>
          <div className="flex flex-wrap gap-2">
            {MAGS.map((m) => (
              <button
                key={m}
                type="button"
                aria-pressed={minMag === m}
                onClick={() => setMinMag(m)}
                className={`rounded-full border px-4 py-1.5 text-sm ${minMag === m ? 'border-accent bg-accent text-on-accent' : 'border-border hover:border-accent'}`}
              >
                {m}
              </button>
            ))}
          </div>
        </fieldset>
      </div>

      {q.loading && !q.data && <LoadingBlock label="Searching the earthquake catalogue since 1900…" />}
      {q.error && !q.data && (
        <div className="mt-8">
          <ErrorState title="The earthquake catalogue is unavailable" message={q.error.message} onRetry={q.refresh} />
        </div>
      )}

      {q.data && s.ev.length === 0 && (
        <div className="mt-8">
          <EmptyState title={`No magnitude ${minMag}+ earthquakes on record within ${radius} of ${place.name}`}>
            That doesn’t mean the ground never shakes here: smaller quakes, or larger ones farther away, can still be felt. Try a wider distance or a lower magnitude.
          </EmptyState>
        </div>
      )}

      {s.ev.length > 0 && (
        <>
          <dl className="mt-8 grid gap-x-10 gap-y-5 sm:grid-cols-3">
            <div className="border-t border-border pt-3">
              <dt className="text-sm text-muted">
                Magnitude {minMag}+ within {radius}
              </dt>
              <dd className="mt-1 font-display text-3xl">
                {s.ev.length.toLocaleString('en-US')}
                {s.capped ? '+' : ''}
              </dd>
              <dd className="text-sm text-muted">
                {s.since1975} since 1975, about {(s.since1975 / years).toFixed(s.since1975 / years < 1 ? 2 : 1)} a year
              </dd>
              {s.since1975 > 0 && <dd className="text-sm text-muted">Chance of at least one in a given year at that rate: {chanceWords(chance)}</dd>}
            </div>
            {s.biggest && (
              <div className="border-t border-border pt-3">
                <dt className="text-sm text-muted">Biggest</dt>
                <dd className="mt-1 font-display text-3xl">Magnitude {s.biggest.mag.toFixed(1)}</dd>
                <dd className="text-sm text-muted">
                  {date(s.biggest.t)}, {mi(s.biggest.km)} miles away{s.biggest.e.place ? `: ${s.biggest.e.place}` : ''}
                </dd>
              </div>
            )}
            <div className="border-t border-border pt-3">
              <dt className="text-sm text-muted">Most recent</dt>
              <dd className="mt-1 font-display text-3xl">{s.ev[0]!.t.getUTCFullYear()}</dd>
              <dd className="text-sm text-muted">
                Magnitude {s.ev[0]!.mag.toFixed(1)}, {mi(s.ev[0]!.km)} miles away
              </dd>
            </div>
          </dl>
          {s.closest && (
            <p className="mt-6 max-w-prose">
              The closest magnitude {s.closest.mag >= 7 ? '7' : '6'}+ earthquake on record was magnitude {s.closest.mag.toFixed(1)} on {date(s.closest.t)}, centred about{' '}
              {mi(s.closest.km)} miles ({Math.round(s.closest.km)} km) away{s.closest.e.location.depthKm != null ? ` and ${Math.round(s.closest.e.location.depthKm)} km deep` : ''}.
            </p>
          )}
          {s.capped && <p className="mt-3 text-sm text-muted">There are more than {LIMIT.toLocaleString('en-US')}; only the most recent are counted. Raise the magnitude to see them all.</p>}

          <section aria-labelledby="decade-heading" className="mt-12">
            <h2 id="decade-heading" className="text-2xl">
              By decade
            </h2>
            <p className="mt-2 max-w-prose text-sm text-muted">
              Fewer early records partly reflect fewer seismometers: before about 1960, many magnitude 5 quakes in remote places were never measured.
            </p>
            <div
              className="mt-4 flex h-40 items-end gap-1 overflow-x-auto"
              role="img"
              tabIndex={0}
              aria-label={`Earthquakes per decade near ${place.name}: ${s.decades.filter((d) => d.n).map((d) => `${d.d}s ${d.n}`).join(', ')}`}
            >
              {s.decades.map((d) => (
                <div key={d.d} className="flex h-full min-w-[1.6rem] flex-1 flex-col items-center justify-end" title={`${d.d}s: ${d.n}`}>
                  <div className="w-full rounded-t-sm bg-[#e4572e]" style={{ height: `${(d.n / maxD) * 100}%` }} />
                  <span className="mt-1 text-[0.65rem] text-muted">{d.d % 100 === 0 ? d.d : `${String(d.d).slice(2)}s`}</span>
                </div>
              ))}
            </div>
          </section>

          <section aria-labelledby="eq-list-heading" className="mt-12">
            <h2 id="eq-list-heading" className="text-2xl">
              Every earthquake, {SORTS.find((x) => x.id === sortBy)!.label.toLowerCase()} first
            </h2>
            <div role="group" aria-label="Sort the list" className="mt-3 flex flex-wrap gap-2">
              {SORTS.map((o) => (
                <button
                  key={o.id}
                  type="button"
                  aria-pressed={sortBy === o.id}
                  onClick={() => setSortBy(o.id)}
                  className={`rounded-full border px-4 py-1.5 text-sm ${sortBy === o.id ? 'border-accent bg-accent text-on-accent' : 'border-border hover:border-accent'}`}
                >
                  {o.label} first
                </button>
              ))}
            </div>
            <ul className="mt-4 list-none divide-y divide-border p-0">
              {list.map(({ e, km: d, mag, t }) => (
                <li key={e.id} className="flex items-center gap-4 py-2.5">
                  <span className="w-12 shrink-0 rounded-md py-1 text-center font-display text-black" style={{ background: magColor(mag) }}>
                    {mag.toFixed(1)}
                  </span>
                  <span className="min-w-0">
                    <Link to={`/earthquakes/${e.providerEventId}`} className="block truncate underline-offset-4 hover:underline">
                      {e.place ?? e.title}
                    </Link>
                    <span className="block text-sm text-muted">
                      {date(t)} · {mi(d)} miles away{e.location.depthKm != null ? ` · ${Math.round(e.location.depthKm)} km deep` : ''}
                    </span>
                  </span>
                </li>
              ))}
            </ul>
            {s.ev.length > 30 && (
              <button type="button" onClick={() => setShowAll((v) => !v)} className="mt-4 rounded-full border border-border px-4 py-1.5 text-sm hover:border-accent">
                {showAll ? 'Show the first 30' : `Show all ${s.ev.length.toLocaleString('en-US')}`}
              </button>
            )}
          </section>
        </>
      )}

      <section className="mt-14 max-w-prose">
        <h2 className="text-2xl">About these records</h2>
        <p className="mt-3">
          This searches the USGS ComCat catalogue for earthquakes whose epicentre (the point on the surface above where the rock broke) lies within your chosen
          distance. How much a quake shakes your place depends on its size, its depth, the distance and the ground under you, so a strong quake farther away can be
          felt more than a moderate one nearby. Past earthquakes show where they happen, but they can’t say when the next one will.
        </p>
        <p className="mt-3">
          See <Link to="/earthquakes">today’s earthquakes</Link> or learn <Link to="/learn/magnitude">what magnitude means</Link>.
        </p>
        <p className="mt-3 text-sm text-muted">Source: US Geological Survey, ANSS Comprehensive Catalog (public domain).</p>
      </section>
    </div>
  );
}
