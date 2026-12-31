import { useCallback, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { DataFreshness } from '../components/DataFreshness';
import { PageHeader } from '../components/PageHeader';
import { ErrorState, LoadingBlock } from '../components/States';
import { usePageTitle } from '../hooks/usePageTitle';
import { usePolled } from '../hooks/usePolled';
import { fetchCached } from '../lib/cache';
import { alertsByMonth, detectorCount, GW_CATALOGS, GW_RUNS, significantByGroup } from '../lib/gwStats';
import { falseAlarmWords, parseGw } from '../lib/serverCopies';

const fmt = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit', timeZone: 'UTC', timeZoneName: 'short' });
const GROUP: Record<string, string> = { CBC: 'merging black holes or neutron stars', Burst: 'a short burst of unknown origin' };
const KIND: Record<string, string> = { CBC: 'Merger', Burst: 'Burst' };
const monthFmt = new Intl.DateTimeFormat('en-US', { month: 'short', year: 'numeric', timeZone: 'UTC' });
const dayFmt = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
const detectorNames = (s: string) => s.replace(/H1/, 'LIGO Hanford').replace(/L1/, 'LIGO Livingston').replace(/V1/, 'Virgo').replace(/K1/, 'KAGRA').replace(/,/g, ', ');
const latestCatalog = GW_CATALOGS[GW_CATALOGS.length - 1]!;

export default function GravitationalWavesPage() {
  usePageTitle('Gravitational waves: the latest LIGO, Virgo and KAGRA alerts');
  const q = usePolled(useCallback((s: AbortSignal) => fetchCached('gracedb-superevents', s), []), 3_600_000, 'gravitational-wave alerts');
  const all = useMemo(() => (q.data ? parseGw(q.data.body) : []), [q.data]);
  const significant = all.filter((e) => e.significant && !e.retracted);
  const latest = all[0];
  const shown = useMemo(() => all.filter((e) => !e.retracted), [all]);
  const months = useMemo(() => alertsByMonth(all).slice(-24), [all]);
  const maxM = Math.max(1, ...months.map((m) => m.significant + m.low));
  const kinds = significantByGroup(all);
  const daysSince = latest ? Math.floor((Date.now() - latest.time.getTime()) / 86_400_000) : 0;

  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Solar system', to: '/planetary-positions' }, { label: 'Gravitational waves' }]}
        title="Gravitational waves"
        lede="Ripples in space itself from colliding black holes and neutron stars, picked up by the LIGO, Virgo and KAGRA detectors. These are their public alerts, newest first."
      />
      {q.loading && !q.data && <LoadingBlock label="Loading alerts…" />}
      {q.error && !q.data && <ErrorState title="Alerts are unavailable" message={q.error.message} onRetry={q.refresh} />}
      {latest && (
        <>
          <section aria-labelledby="sum-heading" className="mt-8 border-l-4 border-trace bg-surface px-5 py-5">
            <h2 id="sum-heading" className="text-2xl">
              {daysSince > 30 ? `No new alerts for ${daysSince.toLocaleString('en-US')} days: the detectors are between observing runs` : `Latest alert ${fmt.format(latest.time)}`}
            </h2>
            <p className="mt-2">
              {significant.length} of the {all.length} most recent alerts were significant, meaning a chance false alarm would be rarer than about once a
              month. The rest are weak candidates that are shared so telescopes can look quickly, and most will turn out to be noise.
              {daysSince > 30 ? ` The last alert, ${latest.id}, came on ${fmt.format(latest.time)}. Alerts resume when the detectors start their next run.` : ''}
            </p>
            {q.data && <DataFreshness fetchedAt={q.data.fetchedAt} generatedAt={null} sourceName="GraceDB" copyStaleAfterMinutes={24 * 60} />}
          </section>

          <section aria-labelledby="sig-heading" className="mt-10">
            <h2 id="sig-heading" className="text-2xl">Significant alerts</h2>
            {significant.length === 0 ? <p className="mt-3">None among the latest alerts.</p> : (
              <ul className="mt-3 max-w-3xl list-none space-y-3 p-0">
                {significant.slice(0, 25).map((e) => (
                  <li key={e.id} className="rounded-2xl border border-border bg-surface px-5 py-3">
                    <a href={e.url} rel="noopener" className="font-medium">{e.id}</a>, {fmt.format(e.time)}
                    <p className="text-sm">Likely {GROUP[e.group] ?? 'a signal'}, seen by {detectorNames(e.instruments)}. False alarm {falseAlarmWords(e.farPerYear)}.</p>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {months.length > 1 && (
            <section aria-labelledby="month-heading" className="mt-10">
              <h2 id="month-heading" className="text-2xl">Alerts per month</h2>
              <p className="mt-2 max-w-prose">
                Among the alerts listed here, {kinds.cbc} significant {kinds.cbc === 1 ? 'one was' : 'ones were'} from merging pairs and {kinds.burst} from
                unexplained bursts. Months with no alerts are gaps between runs or pauses for maintenance.
              </p>
              <ol className="mt-4 max-w-xl list-none space-y-1 p-0">
                {months.map((m) => (
                  <li key={m.month} className="grid grid-cols-[5.5rem_1fr_6.5rem] items-center gap-2 text-sm">
                    <span>{monthFmt.format(new Date(`${m.month}-15T00:00:00Z`))}</span>
                    <span className="flex h-3" aria-hidden="true">
                      <span className="h-3 rounded-l bg-trace" style={{ width: `${(m.significant / maxM) * 100}%` }} />
                      <span className="h-3 rounded-r bg-trace/35" style={{ width: `${(m.low / maxM) * 100}%` }} />
                    </span>
                    <span className="tabular-nums">{m.significant} + {m.low} weak</span>
                  </li>
                ))}
              </ol>
              <p className="mt-2 text-sm text-muted">Dark: significant alerts. Light: weak candidates. The last {months.length} months of the alerts listed are shown.</p>
            </section>
          )}

          <section aria-labelledby="all-heading" className="mt-10">
            <h2 id="all-heading" className="text-2xl">Every recent alert</h2>
            <details className="mt-3">
              <summary className="cursor-pointer text-accent">Show all {shown.length} alerts, weak ones included</summary>
              <div className="mt-3 max-h-[32rem] max-w-4xl overflow-auto rounded-md border border-border" role="region" aria-label="Gravitational-wave alerts, scrollable" tabIndex={0}>
                <table className="w-full text-left text-sm">
                  <caption className="sr-only">Recent gravitational-wave alerts, newest first, retracted ones left out</caption>
                  <thead className="sticky top-0 bg-surface-2 text-muted">
                    <tr>
                      <th scope="col" className="px-3 py-2 font-medium">Alert</th>
                      <th scope="col" className="px-3 py-2 font-medium">Date (UTC)</th>
                      <th scope="col" className="px-3 py-2 font-medium">Kind</th>
                      <th scope="col" className="px-3 py-2 font-medium">Detectors</th>
                      <th scope="col" className="px-3 py-2 font-medium">False alarm by chance</th>
                    </tr>
                  </thead>
                  <tbody>
                    {shown.map((e) => (
                      <tr key={e.id} className={`border-t border-border ${e.significant ? 'font-medium' : ''}`}>
                        <td className="px-3 py-1.5"><a href={e.url} rel="noopener">{e.id}</a>{e.significant ? ' (significant)' : ''}</td>
                        <td className="whitespace-nowrap px-3 py-1.5">{dayFmt.format(e.time)}</td>
                        <td className="px-3 py-1.5">{KIND[e.group] ?? e.group}</td>
                        <td className="px-3 py-1.5" title={detectorNames(e.instruments)}>{detectorCount(e.instruments)}</td>
                        <td className="px-3 py-1.5">{falseAlarmWords(e.farPerYear).replace(/ by chance$/, '')}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </details>
          </section>
        </>
      )}

      <section aria-labelledby="count-heading" className="mt-12">
        <h2 id="count-heading" className="text-2xl">How many have been detected</h2>
        <p className="mt-3 max-w-prose">
          {latestCatalog.total} confident detections in all, as of the {latestCatalog.name} catalogue ({latestCatalog.released}), which completes the fourth observing
          run. Alerts are the first word; each one is checked again months later, and only those that hold up go into the catalogue, so the totals below
          differ from the alert counts above.
        </p>
        <div className="mt-4 grid gap-8 lg:grid-cols-[3fr_2fr]">
          <div className="overflow-x-auto" role="region" aria-label="Catalogue releases, scrollable" tabIndex={0}>
            <table className="w-full text-left text-sm">
              <caption className="sr-only">Gravitational-Wave Transient Catalog releases and their detections</caption>
              <thead className="text-muted">
                <tr>
                  <th scope="col" className="py-1 pr-3 font-medium">Catalogue</th>
                  <th scope="col" className="py-1 pr-3 font-medium">Released</th>
                  <th scope="col" className="py-1 pr-3 font-medium">Covers</th>
                  <th scope="col" className="py-1 pr-3 font-medium">New events</th>
                  <th scope="col" className="py-1 font-medium">Total</th>
                </tr>
              </thead>
              <tbody>
                {GW_CATALOGS.map((c) => (
                  <tr key={c.name} className="border-t border-border">
                    <th scope="row" className="py-1.5 pr-3 font-medium">{c.name}</th>
                    <td className="py-1.5 pr-3">{c.released}</td>
                    <td className="py-1.5 pr-3">{c.covers}</td>
                    <td className="py-1.5 pr-3 tabular-nums">{c.added}</td>
                    <td className="py-1.5 tabular-nums">{c.total ?? '–'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="overflow-x-auto" role="region" aria-label="Observing runs, scrollable" tabIndex={0}>
            <table className="w-full text-left text-sm">
              <caption className="sr-only">Observing runs of the detectors</caption>
              <thead className="text-muted">
                <tr>
                  <th scope="col" className="py-1 pr-3 font-medium">Run</th>
                  <th scope="col" className="py-1 pr-3 font-medium">From</th>
                  <th scope="col" className="py-1 font-medium">To</th>
                </tr>
              </thead>
              <tbody>
                {GW_RUNS.map((r) => (
                  <tr key={r.run} className="border-t border-border">
                    <th scope="row" className="py-1.5 pr-3 font-medium">{r.run}</th>
                    <td className="py-1.5 pr-3">{r.from}</td>
                    <td className="py-1.5">{r.to}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        <p className="mt-3 max-w-prose text-sm text-muted">
          Counts are events with at least an even chance of being real, as published in the LIGO, Virgo and KAGRA collaborations’ catalogue papers. The
          GWTC-4.0 release did not give a running total. Almost all are pairs of black holes; only a handful involve neutron stars.
        </p>
      </section>
      <section className="mt-12 max-w-prose">
        <h2 className="text-2xl">How the detectors work</h2>
        <p className="mt-3">
          Each detector splits a laser beam down two arms several kilometres long and recombines it. A passing gravitational wave stretches one arm
          and squeezes the other by far less than the width of a proton, enough to shift the light pattern. Seeing the same signal at sites thousands of
          kilometres apart rules out local shaking and shows roughly where in the sky it came from. The first detection, in September 2015, was two
          black holes merging 1.3 billion light years away.
        </p>
        <p className="mt-3">Black holes like these formed from stars over billions of years; see that story on the <Link to="/cosmic-timeline">cosmic timeline</Link>.</p>
        <p className="mt-4 text-sm text-muted">Data: GraceDB public alerts from the LIGO Scientific Collaboration, the Virgo Collaboration and the KAGRA Collaboration, copied every 6 hours. Significance as labelled by the collaboration; retracted alerts are left out.</p>
      </section>
    </div>
  );
}
