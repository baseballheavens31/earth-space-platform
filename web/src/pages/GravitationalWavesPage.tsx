import { useCallback, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { DataFreshness } from '../components/DataFreshness';
import { PageHeader } from '../components/PageHeader';
import { ErrorState, LoadingBlock } from '../components/States';
import { usePageTitle } from '../hooks/usePageTitle';
import { usePolled } from '../hooks/usePolled';
import { fetchCached } from '../lib/cache';
import { falseAlarmWords, parseGw } from '../lib/serverCopies';

const fmt = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit', timeZone: 'UTC', timeZoneName: 'short' });
const GROUP: Record<string, string> = { CBC: 'merging black holes or neutron stars', Burst: 'a short burst of unknown origin' };

export default function GravitationalWavesPage() {
  usePageTitle('Gravitational waves: the latest LIGO, Virgo and KAGRA alerts');
  const q = usePolled(useCallback((s: AbortSignal) => fetchCached('gracedb-superevents', s), []), 3_600_000, 'gravitational-wave alerts');
  const all = useMemo(() => (q.data ? parseGw(q.data.body) : []), [q.data]);
  const significant = all.filter((e) => e.significant && !e.retracted);
  const latest = all[0];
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
                    <p className="text-sm">Likely {GROUP[e.group] ?? 'a signal'}, seen by {e.instruments.replace(/H1/, 'LIGO Hanford').replace(/L1/, 'LIGO Livingston').replace(/V1/, 'Virgo').replace(/K1/, 'KAGRA').replace(/,/g, ', ')}. False alarm {falseAlarmWords(e.farPerYear)}.</p>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </>
      )}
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
