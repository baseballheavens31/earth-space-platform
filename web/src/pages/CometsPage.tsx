import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { bestCometTime, cometBrightnessWords, cometView, parseSbdbComets, type CometView } from '@esi/core/comets';
import { compassPoint } from '@esi/core/sky';
import { DataFreshness } from '../components/DataFreshness';
import { PageHeader } from '../components/PageHeader';
import { PlacePicker, usePlace } from '../components/PlacePicker';
import { ErrorState, LoadingBlock } from '../components/States';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { usePolled } from '../hooks/usePolled';
import { fetchCached } from '../lib/cache';

const mag = (m: number | null) => (m === null ? '—' : m.toFixed(1));
const fmtWhen = (d: Date, tz: string | null) =>
  new Intl.DateTimeFormat('en-US', { timeZone: tz ?? undefined, weekday: 'short', hour: 'numeric', minute: '2-digit' }).format(d);
const fmtMonth = (d: Date) => new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(d);
const shortName = (n: string) => n.replace(/^\s+/, '');
const needs = (m: number | null) =>
  m === null ? '—' : m <= 4 ? 'Naked eye' : m <= 6 ? 'Naked eye (dark sky) or binoculars' : m <= 9 ? 'Binoculars' : m <= 12 ? 'Small telescope' : 'Large telescope';

export default function CometsPage() {
  usePageTitle('Comets');
  const nowMs = useNow(10 * 60_000);
  const now = useMemo(() => new Date(nowMs), [nowMs]);
  const { place, setPlace } = usePlace();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const q = usePolled(
    useCallback(async (signal: AbortSignal) => {
      const c = await fetchCached('jpl-comets', signal);
      return { fetchedAt: c.fetchedAt, comets: parseSbdbComets(c.body) };
    }, []),
    6 * 3_600_000,
    'the comet list',
  );

  const views = useMemo(
    () =>
      q.data
        ? q.data.comets
            .map((c) => cometView(c, now))
            .filter((v) => v.magnitude !== null)
            .sort((a, b) => a.magnitude! - b.magnitude!)
        : [],
    [q.data, now],
  );

  // For each comet, its brightest predicted moment in the next 12 months (checked every 5 days).
  const coming = useMemo(() => {
    if (!q.data) return [];
    return q.data.comets
      .map((c) => {
        let best: CometView | null = null;
        let when = now;
        for (let d = 0; d <= 365; d += 5) {
          const t = new Date(now.getTime() + d * 86_400_000);
          const v = cometView(c, t);
          if (v.magnitude !== null && (!best || v.magnitude < best.magnitude!)) {
            best = v;
            when = t;
          }
        }
        return best ? { v: best, when } : null;
      })
      .filter((x): x is { v: CometView; when: Date } => !!x && x.v.magnitude! <= 11)
      .sort((a, b) => a.v.magnitude! - b.v.magnitude!)
      .slice(0, 8);
  }, [q.data, now]);

  const top = views.slice(0, 10);
  const brightest = views[0];

  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Sky', to: '/sky-tonight' }, { label: 'Comets' }]}
        title="Comets"
        lede="Which comets are brightest right now, whether you can see them from where you are, and which are expected to brighten over the next year."
      />
      <PlacePicker place={place} setPlace={setPlace} now={now} />

      {q.loading && !q.data && <LoadingBlock className="mt-8" label="Loading comets…" />}
      {!q.data && q.error && !q.loading && (
        <div className="mt-8">
          <ErrorState title="The comet list is unavailable" message={q.error.message} onRetry={q.refresh} />
        </div>
      )}

      {q.data && brightest && (
        <>
          <section aria-labelledby="now-heading" className="mt-8 border-l-4 border-trace bg-surface px-5 py-5">
            <h2 id="now-heading" className="text-sm font-medium text-muted">
              Brightest comet now
            </h2>
            <p className="mt-1 font-display text-3xl">{shortName(brightest.comet.name)}</p>
            <p className="mt-2">
              Predicted magnitude {mag(brightest.magnitude)}: {cometBrightnessWords(brightest.magnitude).toLowerCase()}. In{' '}
              {brightest.constellation}, {brightest.earthAu.toFixed(2)} AU from Earth.
            </p>
            {brightest.magnitude! > 6 && (
              <p className="mt-2 text-muted">
                No comet is bright enough to see without a telescope or binoculars right now. Bright comets are rare and often found only
                weeks ahead; this page updates daily.
              </p>
            )}
          </section>
          <div className="mt-4">
            <DataFreshness
              fetchedAt={q.data.fetchedAt}
              generatedAt={null}
              sourceName="NASA/JPL Small-Body Database (copied daily)"
              copyStaleAfterMinutes={2 * 1440 + 120}
              refreshing={q.refreshing}
              onRefresh={q.refresh}
            />
          </div>

          <section aria-labelledby="list-heading" className="mt-12">
            <h2 id="list-heading" className="text-3xl">
              The 10 brightest, and when to look from {mounted ? place.name : 'your place'}
            </h2>
            <div className="mt-6 overflow-x-auto" role="region" aria-label="Brightest comets, scrolls sideways on small screens" tabIndex={0}>
              <table className="w-full min-w-[44rem] text-left">
                <caption className="sr-only">Comets ranked by predicted brightness, with where they are and the best time to look tonight</caption>
                <thead className="text-sm text-muted">
                  <tr>
                    <th scope="col" className="py-2 pr-4 font-medium">Comet</th>
                    <th scope="col" className="py-2 pr-4 font-medium">Magnitude</th>
                    <th scope="col" className="py-2 pr-4 font-medium">Needs</th>
                    <th scope="col" className="py-2 pr-4 font-medium">Constellation</th>
                    <th scope="col" className="py-2 font-medium">Best time in the next 24 h</th>
                  </tr>
                </thead>
                <tbody>
                  {top.map((v) => {
                    const best = mounted ? bestCometTime(v, now, place.lat, place.lon) : null;
                    return (
                      <tr key={v.comet.designation} className="border-t border-border align-top">
                        <th scope="row" className="py-2 pr-4 text-left font-medium">
                          {shortName(v.comet.name)}
                        </th>
                        <td className="py-2 pr-4 tabular-nums">{mag(v.magnitude)}</td>
                        <td className="py-2 pr-4 text-sm">{needs(v.magnitude)}</td>
                        <td className="py-2 pr-4">{v.constellation}</td>
                        <td className="py-2">
                          {!mounted
                            ? '…'
                            : v.elongationDeg < 20
                              ? 'Too close to the Sun'
                              : best
                                ? `${fmtWhen(best.time, place.tz)}, ${Math.round(best.altitude)}° up in the ${compassPoint(best.azimuth)}`
                                : 'Not up in darkness'}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <p className="mt-3 max-w-3xl text-sm text-muted">
              Magnitude is brightness on the astronomers’ scale: smaller is brighter, and the faintest stars you can see from a dark place are
              about 6. Comets are spread out, so they look fainter than a star of the same number. Predictions use JPL’s brightness formula and
              can be off by a magnitude or more.
            </p>
          </section>

          <section aria-labelledby="coming-heading" className="mt-12">
            <h2 id="coming-heading" className="text-3xl">
              Expected to brighten in the next year
            </h2>
            {coming.length === 0 ? (
              <p className="mt-3 max-w-3xl">
                None of the known comets is predicted to get brighter than magnitude 11 in the next 12 months. A newly found comet can
                change that at any time.
              </p>
            ) : (
              <ul className="mt-4 max-w-3xl list-none p-0">
                {coming.map(({ v, when }) => (
                  <li key={v.comet.designation} className="flex flex-wrap justify-between gap-x-6 border-t border-border py-2">
                    <span className="font-medium">{shortName(v.comet.name)}</span>
                    <span className="text-muted">
                      about magnitude {mag(v.magnitude)} around {fmtMonth(when)}, in {v.constellation}
                      {v.elongationDeg < 25 ? ' (low in twilight)' : ''}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </>
      )}

      <section aria-labelledby="what-heading" className="mt-16 max-w-3xl">
        <h2 id="what-heading" className="text-3xl">
          What a comet is
        </h2>
        <p className="mt-3">
          A comet is a lump of ice and dust a few kilometres across, left over from the birth of the planets. Most of the time it is frozen
          and dark, far from the Sun. As it comes closer, sunlight turns the ice to gas, which carries dust off with it: the glowing cloud
          around it is the coma, and the Sun’s light and the solar wind push out the tails, which always point away from the Sun.
        </p>
        <h3 className="mt-8 font-display text-2xl">How to see one</h3>
        <p className="mt-3">
          Use the best time and direction from the table, from somewhere dark and away from lights, with the Moon out of the way if you can
          (see <Link to="/sky-tonight">tonight’s Moon</Link>). A comet looks like a small fuzzy smudge, not a moving streak: it moves against the stars
          only from night to night. Binoculars help with anything fainter than about magnitude 5.
        </p>
      </section>

      <p className="mt-12 max-w-3xl text-sm text-muted">
        Orbits and brightness parameters from the{' '}
        <a href="https://ssd.jpl.nasa.gov/tools/sbdb_query.html" target="_blank" rel="noreferrer">
          NASA/JPL Small-Body Database
        </a>
        . Positions calculated in your browser.
      </p>
    </div>
  );
}
