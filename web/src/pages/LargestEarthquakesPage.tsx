import { useCallback, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { parseUsgsFeed, ProviderError, type EarthquakeEvent } from '@esi/core';
import { PageHeader } from '../components/PageHeader';
import { ErrorState, LoadingBlock } from '../components/States';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { usePolled } from '../hooks/usePolled';
import { USGS_BASE } from '../lib/config';
import { byMagnitude, decadeCounts, energyRatio, energyShares, regionOf, topRegions, yearsSinceLast } from '../lib/greatQuakes';

/** Every magnitude 8+ in the USGS catalogue since 1900 (about 100). Same query as /ring-of-fire, so the browser can share it. */
const URL_GREAT = `${USGS_BASE}/fdsnws/event/1/query?format=geojson&starttime=1900-01-01&minmagnitude=8&orderby=magnitude&limit=400`;

async function loadGreat(signal: AbortSignal): Promise<EarthquakeEvent[]> {
  let r: Response;
  try {
    r = await fetch(URL_GREAT, { signal });
  } catch (e) {
    if ((e as Error).name === 'AbortError') throw e;
    throw new ProviderError('network', 'Could not reach the USGS earthquake catalogue.');
  }
  if (!r.ok) throw new ProviderError('http', `The USGS catalogue responded with an error (HTTP ${r.status}).`, r.status);
  return parseUsgsFeed(await r.json(), { fetchedAt: new Date().toISOString(), sourceUrl: URL_GREAT }).events.filter((e) => e.ext.magnitude != null);
}

type Row = { e: EarthquakeEvent; mag: number; time: string; place: string | null; share: number };
const FLOORS = [8, 8.5, 9] as const;
type Sort = 'size' | 'newest' | 'oldest';
const SORT_LABEL: Record<Sort, string> = { size: 'Largest first', newest: 'Newest first', oldest: 'Oldest first' };

const dateOf = (iso: string) => new Intl.DateTimeFormat('en-US', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }).format(new Date(iso));
const pct = (x: number) => (x >= 0.1 ? `${Math.round(x * 100)}%` : x >= 0.01 ? `${(x * 100).toFixed(1)}%` : '<1%');
const times = (x: number) => (x >= 10 ? Math.round(x).toLocaleString('en-US') : x.toFixed(1));

export default function LargestEarthquakesPage() {
  usePageTitle('Largest earthquakes in history');
  const nowMs = useNow(60 * 60_000);
  const now = useMemo(() => new Date(nowMs), [nowMs]);
  const q = usePolled(useCallback((s: AbortSignal) => loadGreat(s), []), 24 * 3_600_000, 'largest earthquakes since 1900');
  const [floor, setFloor] = useState<(typeof FLOORS)[number]>(8);
  const [sort, setSort] = useState<Sort>('size');

  const all = useMemo(() => {
    const list = byMagnitude((q.data ?? []).map((e) => ({ e, mag: e.ext.magnitude!, time: e.occurredAt, place: e.place })));
    const shares = energyShares(list);
    return list.map((r, i): Row => ({ ...r, share: shares[i]! }));
  }, [q.data]);

  const rows = useMemo(() => {
    const f = all.filter((r) => r.mag >= floor);
    if (sort === 'newest') return [...f].sort((a, b) => Date.parse(b.time) - Date.parse(a.time));
    if (sort === 'oldest') return [...f].sort((a, b) => Date.parse(a.time) - Date.parse(b.time));
    return f;
  }, [all, floor, sort]);

  const decades = useMemo(() => decadeCounts(all, 1900, now), [all, now]);
  const maxD = Math.max(1, ...decades.map((d) => d.count));
  const regions = useMemo(() => topRegions(all, 8), [all]);
  const latest = all.length ? all.reduce((a, b) => (Date.parse(b.time) > Date.parse(a.time) ? b : a)) : null;
  const sinceLatest = yearsSinceLast(all, now);
  const nines = all.filter((r) => r.mag >= 9);
  const top = all[0];
  const topFiveShare = all.slice(0, 5).reduce((s, r) => s + r.share, 0);

  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Earthquakes', to: '/earthquakes' }, { label: 'Largest earthquakes' }]}
        title="Largest earthquakes in history"
        lede="Every earthquake of magnitude 8 or more recorded since 1900, live from the U.S. Geological Survey catalogue: the biggest, the newest, where they strike, how they compare in energy, and the great quakes from before seismographs."
      />

      <section aria-labelledby="answer-h" className="max-w-prose border-l-4 border-[#c81d25] bg-surface px-5 py-4">
        <h2 id="answer-h" className="text-lg">
          The largest earthquake ever recorded
        </h2>
        <p className="mt-2">
          The magnitude 9.5 earthquake near Valdivia in southern Chile on 22 May 1960 is the largest ever measured. About 1,000 km of the fault where the Nazca plate
          dives under South America broke at once, and its tsunami crossed the Pacific to Hawaii and Japan. It released about 5.6 times the energy of a magnitude 9.0.
        </p>
        <div aria-live="polite">
          {q.data && latest && (
            <p className="mt-2">
              The USGS catalogue lists <strong>{all.length}</strong> earthquakes of magnitude 8 or more since 1900, about one a year, and <strong>{nines.length}</strong>{' '}
              of magnitude 9 or more. The most recent magnitude 8+ was{' '}
              <Link to={`/earthquakes/${latest.e.providerEventId}`}>
                magnitude {latest.mag.toFixed(1)}, {latest.place ?? 'unnamed area'}
              </Link>
              , on {dateOf(latest.time)}
              {sinceLatest != null && sinceLatest >= 1 ? `, ${Math.floor(sinceLatest)} year${Math.floor(sinceLatest) === 1 ? '' : 's'} ago` : ''}.
            </p>
          )}
        </div>
      </section>

      {q.loading && !q.data && <LoadingBlock label="Loading the USGS catalogue of great earthquakes" className="mt-8" />}
      {q.error && !q.data && <ErrorState title="The earthquake catalogue is unavailable" message={q.error.message} onRetry={q.refresh} />}

      {q.data && (
        <>
          <section aria-labelledby="list-h" className="mt-10">
            <h2 id="list-h" className="text-2xl">
              Every magnitude {floor}+ earthquake since 1900
            </h2>
            <div className="mt-3 flex flex-wrap items-center gap-x-6 gap-y-3">
              <div role="group" aria-label="Smallest magnitude shown" className="flex flex-wrap gap-2">
                {FLOORS.map((f) => (
                  <button
                    key={f}
                    type="button"
                    aria-pressed={floor === f}
                    onClick={() => setFloor(f)}
                    className={`rounded-full border px-4 py-1.5 text-sm ${floor === f ? 'border-accent bg-accent text-on-accent' : 'border-border hover:border-accent'}`}
                  >
                    {f}+
                  </button>
                ))}
              </div>
              <div role="group" aria-label="Order" className="flex flex-wrap gap-2">
                {(Object.keys(SORT_LABEL) as Sort[]).map((s) => (
                  <button
                    key={s}
                    type="button"
                    aria-pressed={sort === s}
                    onClick={() => setSort(s)}
                    className={`rounded-full border px-4 py-1.5 text-sm ${sort === s ? 'border-accent bg-accent text-on-accent' : 'border-border hover:border-accent'}`}
                  >
                    {SORT_LABEL[s]}
                  </button>
                ))}
              </div>
            </div>
            <div className="mt-4 overflow-x-auto" tabIndex={0} role="region" aria-labelledby="list-h">
              <table className="w-full min-w-[36rem] text-left text-sm">
                <caption className="sr-only" aria-live="polite">
                  {rows.length} earthquakes of magnitude {floor} or more since 1900, {SORT_LABEL[sort].toLowerCase()}
                </caption>
                <thead className="border-b border-border text-muted">
                  <tr>
                    <th scope="col" className="py-2 pr-3 font-normal">
                      Rank
                    </th>
                    <th scope="col" className="py-2 pr-3 font-normal">
                      Magnitude
                    </th>
                    <th scope="col" className="py-2 pr-3 font-normal">
                      Date (UTC)
                    </th>
                    <th scope="col" className="py-2 pr-3 font-normal">
                      Where
                    </th>
                    <th scope="col" className="py-2 pr-3 font-normal">
                      Depth
                    </th>
                    <th scope="col" className="py-2 font-normal">
                      Energy vs a magnitude 8
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {rows.map((r) => (
                    <tr key={r.e.id}>
                      <td className="py-2 pr-3 text-muted">{all.indexOf(r) + 1}</td>
                      <td className="py-2 pr-3 font-display text-base">{r.mag.toFixed(1)}</td>
                      <td className="py-2 pr-3 whitespace-nowrap">{dateOf(r.time)}</td>
                      <td className="py-2 pr-3">
                        <Link to={`/earthquakes/${r.e.providerEventId}`}>{r.place ?? r.e.title}</Link>
                      </td>
                      <td className="py-2 pr-3 whitespace-nowrap">{r.e.location.depthKm != null ? `${Math.round(r.e.location.depthKm)} km` : 'n/a'}</td>
                      <td className="py-2 whitespace-nowrap">{times(energyRatio(r.mag, 8))}×</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-3 max-w-prose text-sm text-muted">
              Rank is by magnitude among all {all.length}; ties keep the earlier quake first. Magnitudes of quakes before the 1970s were worked out later from old
              records and can differ by 0.1 or 0.2 between catalogues, so other lists may order close ones differently.
            </p>
          </section>

          {top && (
            <section aria-labelledby="energy-h" className="mt-12 max-w-prose">
              <h2 id="energy-h" className="text-2xl">
                How much bigger the biggest ones are
              </h2>
              <p className="mt-3">
                Each step of one in magnitude is about 32 times more energy. So the 1960 Chile quake alone released about {pct(top.share)} of the energy of all{' '}
                {all.length} magnitude 8+ quakes since 1900 put together, and the five largest released {pct(topFiveShare)}. A magnitude 8.0 is still enormous: about
                1,000 times the energy of a magnitude 6.0, which is roughly the energy of the Hiroshima bomb. Compare any two on the{' '}
                <Link to="/earthquake-size-comparer">earthquake size comparer</Link>, or read why the scale works this way in{' '}
                <Link to="/learn/magnitude">magnitude explained</Link>.
              </p>
            </section>
          )}

          <section aria-labelledby="decade-h" className="mt-12">
            <h2 id="decade-h" className="text-2xl">
              Magnitude 8+ earthquakes by decade
            </h2>
            <p className="mt-2 max-w-prose text-sm text-muted">
              Great quakes come in clusters: the 1950s and 1960s had three of the five magnitude 9s, and 2004 to 2015 was another busy stretch. Over the long run the
              rate has stayed close to one a year; the current decade is still running.
            </p>
            <div
              className="mt-4 flex h-40 items-end gap-1 overflow-x-auto"
              role="img"
              tabIndex={0}
              aria-label={`Magnitude 8 or more earthquakes per decade: ${decades.map((d) => `${d.decade}s ${d.count}`).join(', ')}`}
            >
              {decades.map((d) => (
                <div key={d.decade} className="flex h-full min-w-[2rem] flex-1 flex-col items-center justify-end" title={`${d.decade}s: ${d.count}`}>
                  <span className="text-xs">{d.count}</span>
                  <div className="w-full rounded-t-sm bg-[#e4572e] print:border print:border-black" style={{ height: `${(d.count / maxD) * 80}%` }} />
                  <span className="mt-1 text-[0.7rem] text-muted">{d.decade % 100 === 0 ? d.decade : `’${String(d.decade).slice(2)}`}</span>
                </div>
              ))}
            </div>
          </section>

          <section aria-labelledby="where-h" className="mt-12 max-w-2xl">
            <h2 id="where-h" className="text-2xl">
              Where the great earthquakes strike
            </h2>
            <p className="mt-3 max-w-prose">
              Most of them happen on subduction zones, where one plate slides under another along a fault big enough to break for hundreds of kilometres. Most
              are around the Pacific <Link to="/ring-of-fire">Ring of Fire</Link>; others are along Indonesia’s Sunda arc, in the Himalaya, or rarely inside a plate, like the magnitude 8.6 under the Indian Ocean in 2012. See the boundaries on
              the <Link to="/tectonic-plates">tectonic plates map</Link>.
            </p>
            <table className="mt-4 w-full text-left text-sm">
              <caption className="sr-only">Regions with the most magnitude 8 or more earthquakes since 1900</caption>
              <thead className="border-b border-border text-muted">
                <tr>
                  <th scope="col" className="py-2 pr-3 font-normal">
                    Region (as USGS names it)
                  </th>
                  <th scope="col" className="py-2 pr-3 font-normal">
                    Magnitude 8+ since 1900
                  </th>
                  <th scope="col" className="py-2 font-normal">
                    Largest
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {regions.map((r) => (
                  <tr key={r.region}>
                    <th scope="row" className="py-2 pr-3 font-normal">
                      {r.region}
                    </th>
                    <td className="py-2 pr-3">{r.count}</td>
                    <td className="py-2">{r.largest.toFixed(1)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="mt-2 text-sm text-muted">
              Regions are the last part of each USGS place name, so an ocean area or island chain can appear on its own. Check your own area’s record on{' '}
              <Link to="/earthquake-history">earthquake history</Link>.
            </p>
          </section>
        </>
      )}

      <section aria-labelledby="before-h" className="mt-12 max-w-prose">
        <h2 id="before-h" className="text-2xl">
          Great earthquakes before 1900
        </h2>
        <p className="mt-3">
          Seismographs only began recording around 1900, so older quakes have no measured magnitude. Scientists estimate them from damage reports, tsunami records and
          traces left in the ground. Among the largest:
        </p>
        <ul className="mt-3 list-disc space-y-1 pl-6">
          <li>Cascadia, off the US and Canadian Pacific coast, January 1700: about magnitude 9, dated by a tsunami recorded in Japan and drowned coastal forests.</li>
          <li>Lisbon, Portugal, November 1755: estimated at magnitude 8.5 to 9, followed by a tsunami and fires that destroyed much of the city.</li>
          <li>Arica, then in Peru, August 1868: estimated at magnitude 8.5 to 9, with a tsunami that reached New Zealand and Japan.</li>
          <li>Shaanxi, China, 1556: probably near magnitude 8, and the deadliest earthquake known, because so many people lived in cave homes cut into soft ground.</li>
        </ul>
        <p className="mt-3">
          The biggest earthquakes are not always the deadliest: that depends on how many people live close by, how buildings are made, and whether a tsunami follows.
          See the big waves on <Link to="/tsunamis">tsunamis</Link> and the latest quakes on the <Link to="/earthquakes">live earthquake map</Link>.
        </p>
        <p className="mt-3 text-sm text-muted">
          Data: U.S. Geological Survey ComCat earthquake catalogue (public domain), magnitude 8 and up since 1 January 1900, refreshed daily. Pre-1900 estimates are
          summarised in our own words from published research.
        </p>
      </section>
    </div>
  );
}
