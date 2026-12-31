import { useCallback, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { DataFreshness } from './DataFreshness';
import { usePolled } from '../hooks/usePolled';
import { fetchCached } from '../lib/cache';
import { oddsWords, parseSentry, sizeWords, yearsWords, type SentryEntry } from '../lib/sentry';

function RiskTable({ id, caption, rows }: { id: string; caption: string; rows: SentryEntry[] }) {
  return (
    <div className="mt-4 overflow-x-auto" role="region" aria-label={`${caption}, scrollable`} tabIndex={0}>
      <table className="w-full min-w-[640px] border-collapse text-left text-sm tabular-nums" id={id}>
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr className="border-b border-border text-muted">
            <th scope="col" className="py-2 pr-3 font-normal">
              Object
            </th>
            <th scope="col" className="py-2 pr-3 font-normal">
              Size
            </th>
            <th scope="col" className="py-2 pr-3 font-normal">
              Possible years
            </th>
            <th scope="col" className="py-2 pr-3 font-normal">
              Total chance of a hit
            </th>
            <th scope="col" className="py-2 pr-3 font-normal">
              Torino
            </th>
            <th scope="col" className="py-2 font-normal">
              Palermo
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((e) => (
            <tr key={e.des} className="border-b border-border/60">
              <th scope="row" className="py-2 pr-3 text-left font-medium">
                <a
                  href={`https://cneos.jpl.nasa.gov/sentry/details.html#?des=${encodeURIComponent(e.des)}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  {e.name}
                  <span className="sr-only"> (JPL details, opens in a new tab)</span>
                </a>
                {e.lastObs && <span className="block text-xs font-normal text-muted">last seen {e.lastObs.slice(0, 4)}</span>}
              </th>
              <td className="py-2 pr-3">{sizeWords(e.diameterKm)}</td>
              <td className="py-2 pr-3">{yearsWords(e)}</td>
              <td className="py-2 pr-3">{oddsWords(e.ip)}</td>
              <td className="py-2 pr-3">{e.torino ?? <span className="text-muted">not rated</span>}</td>
              <td className="py-2">{e.palermo.toFixed(2)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function PlanetaryDefense() {
  const q = usePolled(
    useCallback((s: AbortSignal) => fetchCached('jpl-sentry-summary', s), []),
    6 * 3_600_000,
    'impact risk list',
  );
  const s = useMemo(() => (q.data ? parseSentry(q.data.body) : null), [q.data]);
  return (
    <section aria-labelledby="defense-heading" className="mt-14" id="planetary-defense">
      <h2 id="defense-heading" className="text-3xl">
        Planetary defense: is anything going to hit us?
      </h2>
      {q.loading && !s && <p className="mt-3 text-muted">Loading NASA’s impact risk list…</p>}
      {q.error && !s && (
        <p className="mt-3">
          NASA’s impact risk list didn’t load. It is also on{' '}
          <a href="https://cneos.jpl.nasa.gov/sentry/" target="_blank" rel="noreferrer">
            JPL’s Sentry page<span className="sr-only"> (opens in a new tab)</span>
          </a>
          .
        </p>
      )}
      {s && (
        <>
          <div className="mt-4 border-l-4 border-trace bg-surface px-5 py-5" id="defense-summary">
            <p className="font-display text-2xl">
              {s.torinoAbove0 === 0
                ? 'No known asteroid is a real threat in the next 100 years.'
                : `${s.torinoAbove0} known ${s.torinoAbove0 === 1 ? 'object is' : 'objects are'} rated above 0 on the Torino impact hazard scale.`}
            </p>
            <p className="mt-2">
              NASA’s Sentry system tracks {s.count.toLocaleString('en-US')} objects whose orbits can’t yet rule out a hit.{' '}
              {s.torinoAbove0 === 0 ? 'Every one is rated 0 on the Torino scale, meaning no unusual danger. ' : ''}
              {s.over140m.toLocaleString('en-US')} are 140 metres or wider, the size NASA is charged with finding, and {s.over1km}{' '}
              {s.over1km === 1 ? 'is' : 'are'} 1 km or wider. Most entries are a few metres across and drop off the list once more sightings
              pin down their orbit.
            </p>
            {q.data && (
              <DataFreshness fetchedAt={q.data.fetchedAt} generatedAt={null} sourceName="NASA/JPL Sentry" copyStaleAfterMinutes={30 * 60} />
            )}
          </div>

          <h3 className="mt-10 text-xl font-medium">Highest risk on the list</h3>
          <p className="mt-1 max-w-3xl text-muted">
            Ranked by the Palermo scale, which weighs the chance of a hit, the object’s size and how far away the date is.
          </p>
          <RiskTable id="sentry-highest" caption="Highest-risk objects on NASA’s Sentry list" rows={s.highest} />

          <h3 className="mt-10 text-xl font-medium">Largest on the list</h3>
          <RiskTable id="sentry-largest" caption="Largest objects on NASA’s Sentry list" rows={s.largest} />

          <h3 className="mt-10 text-xl font-medium">Soonest possible dates</h3>
          <p className="mt-1 max-w-3xl text-muted">
            Objects with at least a 1 in a million chance, sorted by the first year a hit can’t be ruled out. Most were seen for only a few
            days, years ago.
          </p>
          <RiskTable id="sentry-soonest" caption="Objects on NASA’s Sentry list with the soonest possible dates" rows={s.soonest} />
        </>
      )}

      <dl className="mt-10 grid gap-x-10 gap-y-8 sm:grid-cols-2">
        <div className="border-t border-border pt-4">
          <dt className="font-display text-xl">The Torino scale</dt>
          <dd className="mt-1 text-muted">
            A 0 to 10 rating for the public. 0 means no unusual danger, 1 means normal and likely to drop to 0 with more sightings, and 8 to
            10 mean a certain collision. Objects whose possible hits are more than 100 years away are not rated.
          </dd>
        </div>
        <div className="border-t border-border pt-4">
          <dt className="font-display text-xl">The Palermo scale</dt>
          <dd className="mt-1 text-muted">
            For specialists. It compares an object’s risk with the background chance of an impact of that size before the date. Below −2 is
            no concern; 0 means as risky as the background; above 0 merits careful attention.
          </dd>
        </div>
        <div className="border-t border-border pt-4">
          <dt className="font-display text-xl">Why risks fall to zero</dt>
          <dd className="mt-1 text-muted">
            A newly found asteroid’s orbit is a fuzzy band. If Earth sits inside the band, there is a small chance. More sightings shrink
            the band, Earth falls outside it, and the object leaves the list. Apophis went this way: once feared for 2029, it was cleared in
            2021 and will pass about 32,000 km away on April 13, 2029.
          </dd>
        </div>
        <div className="border-t border-border pt-4">
          <dt className="font-display text-xl">Can we push one aside?</dt>
          <dd className="mt-1 text-muted">
            Yes, with years of warning. In 2022 NASA’s DART spacecraft hit the small moon Dimorphos and shortened its orbit around the
            asteroid Didymos by about 32 minutes, the first test of moving an asteroid. See what an impact of any size would do with the{' '}
            <Link to="/asteroid-impact-calculator">asteroid impact calculator</Link>.
          </dd>
        </div>
      </dl>
    </section>
  );
}
