import { useCallback, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { parseUsgsFeed, ProviderError, type EarthquakeEvent } from '@esi/core';
import { PageHeader } from '../components/PageHeader';
import { ErrorState, LoadingBlock } from '../components/States';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { usePolled } from '../hooks/usePolled';
import { USGS_BASE } from '../lib/config';
import { bandsFromAtLeast, countByYear, paceForYear, YEARLY_AVERAGE, yearStats } from '../lib/greatQuakes';

async function getJson(url: string, signal: AbortSignal): Promise<unknown> {
  let r: Response;
  try {
    r = await fetch(url, { signal });
  } catch (e) {
    if ((e as Error).name === 'AbortError') throw e;
    throw new ProviderError('network', 'Could not reach the USGS earthquake catalogue.');
  }
  if (!r.ok) throw new ProviderError('http', `The USGS catalogue responded with an error (HTTP ${r.status}).`, r.status);
  return r.json();
}

const MINS = [4, 5, 6, 7, 8] as const;

/** "At least" counts for one period, from the USGS count service (one small request per magnitude). */
async function loadCounts(start: string, end: string | null, signal: AbortSignal): Promise<Record<number, number | null>> {
  const out: Record<number, number | null> = {};
  await Promise.all(
    MINS.map(async (m) => {
      const url = `${USGS_BASE}/fdsnws/event/1/count?format=geojson&starttime=${start}${end ? `&endtime=${end}` : ''}&minmagnitude=${m}`;
      const j = (await getJson(url, signal)) as { count?: unknown };
      out[m] = typeof j.count === 'number' ? j.count : null;
    }),
  );
  return out;
}

const URL_SEVENS = `${USGS_BASE}/fdsnws/event/1/query?format=geojson&starttime=1900-01-01&minmagnitude=7&orderby=time&limit=5000`;
async function loadSevens(signal: AbortSignal): Promise<EarthquakeEvent[]> {
  return parseUsgsFeed(await getJson(URL_SEVENS, signal), { fetchedAt: new Date().toISOString(), sourceUrl: URL_SEVENS }).events.filter((e) => e.ext.magnitude != null);
}

const int = (n: number) => Math.round(n).toLocaleString('en-US');

export default function EarthquakesPerYearPage() {
  usePageTitle('How many earthquakes happen per year?');
  const nowMs = useNow(60 * 60_000);
  const now = useMemo(() => new Date(nowMs), [nowMs]);
  const year = now.getUTCFullYear();
  const thisYear = usePolled(
    useCallback((s: AbortSignal) => loadCounts(`${year}-01-01`, null, s), [year]),
    60 * 60_000,
    'earthquakes this year',
    String(year),
  );
  const lastYear = usePolled(
    useCallback((s: AbortSignal) => loadCounts(`${year - 1}-01-01`, `${year}-01-01`, s), [year]),
    24 * 3_600_000,
    'earthquakes last year',
    String(year - 1),
  );
  const sevens = usePolled(useCallback((s: AbortSignal) => loadSevens(s), []), 24 * 3_600_000, 'magnitude 7 earthquakes since 1900');

  const bandsNow = thisYear.data ? bandsFromAtLeast(thisYear.data) : null;
  const bandsLast = lastYear.data ? bandsFromAtLeast(lastYear.data) : null;

  const yearly = useMemo(
    () => countByYear((sevens.data ?? []).map((e) => ({ mag: e.ext.magnitude!, time: e.occurredAt, place: e.place })), 1900, year - 1),
    [sevens.data, year],
  );
  const stats = useMemo(() => yearStats(yearly), [yearly]);
  const maxY = Math.max(1, ...yearly.map((r) => r.count));
  const recent = yearly.slice(-10).reverse();

  const cell = (v: number | null | undefined) => (v == null ? '…' : int(v));

  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Earthquakes', to: '/earthquakes' }, { label: 'Earthquakes per year' }]}
        title="How many earthquakes happen per year?"
        lede="How many earthquakes of each size strike the world in a typical year, how many the USGS catalogue has counted so far this year and last year, and how the number of magnitude 7 quakes has varied every year since 1900."
      />

      <section aria-labelledby="answer-h" className="max-w-prose border-l-4 border-[#e4572e] bg-surface px-5 py-4">
        <h2 id="answer-h" className="text-lg">
          The short answer
        </h2>
        <p className="mt-2">
          In a typical year the world has about <strong>15 earthquakes of magnitude 7</strong> to 7.9, <strong>one of magnitude 8 or more</strong>, about 134 of
          magnitude 6 and about 1,300 of magnitude 5. Counting the small ones people can barely feel, there are more than a million a year, and the USGS estimates several million
          in all, most too small to notice. Those are U.S. Geological Survey long-term averages; any single year can be well above or below them.
        </p>
      </section>

      <section aria-labelledby="count-h" className="mt-10 max-w-3xl">
        <h2 id="count-h" className="text-2xl">
          This year so far, last year and a typical year
        </h2>
        {(thisYear.error || lastYear.error) && !thisYear.data && !lastYear.data && (
          <ErrorState title="The earthquake counts are unavailable" message={(thisYear.error ?? lastYear.error)!.message} onRetry={thisYear.refresh} />
        )}
        <div className="mt-4 overflow-x-auto" tabIndex={0} role="region" aria-labelledby="count-h">
          <table className="w-full min-w-[30rem] text-left text-sm">
            <caption className="sr-only">Earthquakes worldwide by magnitude: {year} so far, all of {year - 1}, and the USGS yearly average</caption>
            <thead className="border-b border-border text-muted">
              <tr>
                <th scope="col" className="py-2 pr-3 font-normal">
                  Magnitude
                </th>
                <th scope="col" className="py-2 pr-3 font-normal">
                  {year} so far
                </th>
                <th scope="col" className="py-2 pr-3 font-normal">
                  {year} on course for
                </th>
                <th scope="col" className="py-2 pr-3 font-normal">
                  All of {year - 1}
                </th>
                <th scope="col" className="py-2 font-normal">
                  Typical year
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border" aria-live="polite">
              {YEARLY_AVERAGE.map((b) => {
                const so = bandsNow?.[b.min];
                const pace = so == null ? null : paceForYear(so, now);
                return (
                  <tr key={b.band}>
                    <th scope="row" className="py-2 pr-3 font-normal">
                      {b.band}
                    </th>
                    <td className="py-2 pr-3">{cell(so)}</td>
                    <td className="py-2 pr-3">{pace == null ? (so == null ? '…' : 'too early') : `about ${int(pace)}`}</td>
                    <td className="py-2 pr-3">{cell(bandsLast?.[b.min])}</td>
                    <td className="py-2">about {int(b.perYear)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {(thisYear.loading || lastYear.loading) && !bandsNow && <LoadingBlock label="Counting this year’s earthquakes" className="mt-4" />}
        <p className="mt-3 text-sm text-muted">
          Counts are from the USGS worldwide catalogue by calendar year in UTC and change as seismologists review new events. “On course for” assumes quakes keep coming
          at the rate so far; big quakes are bursty, so early in the year it means little. The catalogue misses many magnitude 4s far from dense seismic networks, so its
          4 to 4.9 count is lower than the true number; from magnitude 5 up it is close to complete.
        </p>
      </section>

      <section aria-labelledby="sevens-h" className="mt-12">
        <h2 id="sevens-h" className="text-2xl">
          Magnitude 7+ earthquakes every year since 1900
        </h2>
        {sevens.loading && !sevens.data && <LoadingBlock label="Loading every magnitude 7 earthquake since 1900" className="mt-4" />}
        {sevens.error && !sevens.data && <ErrorState title="The earthquake catalogue is unavailable" message={sevens.error.message} onRetry={sevens.refresh} />}
        {sevens.data && stats && (
          <>
            <p className="mt-2 max-w-prose" aria-live="polite">
              From 1900 to {year - 1} the catalogue averages <strong>{stats.mean}</strong> earthquakes of magnitude 7 or more a year. The busiest year was{' '}
              {stats.max.year} with {stats.max.count}; the quietest was {stats.min.year} with {stats.min.count}. Swings like this are normal: big quakes are not on a
              schedule, and a year with more or fewer than usual does not mean the Earth is becoming more or less active.
            </p>
            <div
              className="mt-4 flex h-44 items-end gap-px overflow-x-auto"
              role="img"
              tabIndex={0}
              aria-label={`Magnitude 7 or more earthquakes per year, 1900 to ${year - 1}: average ${stats.mean}, most ${stats.max.count} in ${stats.max.year}, fewest ${stats.min.count} in ${stats.min.year}. The last ten years: ${recent.map((r) => `${r.year} ${r.count}`).join(', ')}.`}
            >
              {yearly.map((r) => (
                <div key={r.year} className="flex h-full min-w-[3px] flex-1 flex-col justify-end" title={`${r.year}: ${r.count}`}>
                  <div className="w-full bg-[#e4572e] print:bg-black" style={{ height: `${(r.count / maxY) * 100}%` }} />
                </div>
              ))}
            </div>
            <div className="mt-1 flex justify-between text-xs text-muted" aria-hidden="true">
              <span>1900</span>
              <span>1950</span>
              <span>{year - 1}</span>
            </div>
            <table className="mt-6 max-w-sm text-left text-sm">
              <caption className="mb-2 text-left text-muted">The last ten years</caption>
              <thead className="border-b border-border text-muted">
                <tr>
                  <th scope="col" className="py-1.5 pr-6 font-normal">
                    Year
                  </th>
                  <th scope="col" className="py-1.5 font-normal">
                    Magnitude 7+
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {recent.map((r) => (
                  <tr key={r.year}>
                    <th scope="row" className="py-1.5 pr-6 font-normal">
                      {r.year}
                    </th>
                    <td className="py-1.5">{r.count}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </>
        )}
      </section>

      <section aria-labelledby="why-h" className="mt-12 max-w-prose">
        <h2 id="why-h" className="text-2xl">
          Why small earthquakes are so much more common
        </h2>
        <p className="mt-3">
          For each step down in magnitude there are roughly ten times as many earthquakes, a pattern seismologists call the Gutenberg-Richter law. That is why there
          are about 15 magnitude 7s for every magnitude 8, and about 130,000 magnitude 3s a year. Each step up also means about 32 times more energy, so the rare big
          ones release most of the total: see the list of <Link to="/largest-earthquakes">largest earthquakes in history</Link>.
        </p>
        <p className="mt-3">
          More quakes are reported today than a century ago mostly because there are many more seismometers, not because there are more quakes. Before about 1970,
          quakes below magnitude 6 far from cities were often missed; the count of magnitude 7s has stayed roughly steady.
        </p>
        <p className="mt-3">
          See today’s quakes on the <Link to="/earthquakes">live earthquake map</Link>, how often each size strikes near you on{' '}
          <Link to="/earthquake-history">earthquake history</Link>, and how two sizes compare on the <Link to="/earthquake-size-comparer">size comparer</Link>.
        </p>
        <p className="mt-3 text-sm text-muted">
          Data: U.S. Geological Survey ComCat earthquake catalogue (public domain), via its count and search services. Typical-year figures are the USGS long-term
          averages by magnitude.
        </p>
      </section>
    </div>
  );
}
