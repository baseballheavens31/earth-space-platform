import { useCallback, useMemo } from 'react';
import { usePolled } from '../hooks/usePolled';
import { fetchCached } from '../lib/cache';
import { parseSentry, type SentryEntry } from '../lib/sentry';
import { richText } from './PageFaq';
import { FreshnessNote } from '../i18n/FreshnessNote';
import { ASTEROIDS_MESSAGES } from '../i18n/messages/asteroids';
import { useI18n } from '../i18n/useLocale';

function RiskTable({ id, caption, rows }: { id: string; caption: string; rows: SentryEntry[] }) {
  const { locale, f } = useI18n();
  const d = ASTEROIDS_MESSAGES[locale].defense;
  return (
    <div className="mt-4 overflow-x-auto" role="region" aria-label={d.scrollable(caption)} tabIndex={0}>
      <table className="w-full min-w-[640px] border-collapse text-left text-sm tabular-nums" id={id}>
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr className="border-b border-border text-muted">
            <th scope="col" className="py-2 pr-3 font-normal">
              {d.cols.object}
            </th>
            <th scope="col" className="py-2 pr-3 font-normal">
              {d.cols.size}
            </th>
            <th scope="col" className="py-2 pr-3 font-normal">
              {d.cols.years}
            </th>
            <th scope="col" className="py-2 pr-3 font-normal">
              {d.cols.chance}
            </th>
            <th scope="col" className="py-2 pr-3 font-normal">
              {d.cols.torino}
            </th>
            <th scope="col" className="py-2 font-normal">
              {d.cols.palermo}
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
                  <span className="sr-only">{d.details}</span>
                </a>
                {e.lastObs && <span className="block text-xs font-normal text-muted">{d.lastSeen(e.lastObs.slice(0, 4))}</span>}
              </th>
              <td className="py-2 pr-3">{d.size(e.diameterKm)}</td>
              <td className="py-2 pr-3">{d.years(e.firstYear, e.lastYear)}</td>
              <td className="py-2 pr-3">{d.odds(e.ip)}</td>
              <td className="py-2 pr-3">{e.torino ?? <span className="text-muted">{d.notRated}</span>}</td>
              <td className="py-2">{locale === 'en' ? e.palermo.toFixed(2) : f.num(e.palermo, 2)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function PlanetaryDefense() {
  const { locale, f } = useI18n();
  const d = ASTEROIDS_MESSAGES[locale].defense;
  const q = usePolled(
    useCallback((s: AbortSignal) => fetchCached('jpl-sentry-summary', s), []),
    6 * 3_600_000,
    'impact risk list',
  );
  const s = useMemo(() => (q.data ? parseSentry(q.data.body) : null), [q.data]);
  return (
    <section aria-labelledby="defense-heading" className="mt-14" id="planetary-defense">
      <h2 id="defense-heading" className="text-3xl">
        {d.heading}
      </h2>
      {q.loading && !s && <p className="mt-3 text-muted">{d.loading}</p>}
      {q.error && !s && (
        <p className="mt-3">
          {d.failed[0]}
          <a href="https://cneos.jpl.nasa.gov/sentry/" target="_blank" rel="noreferrer">
            {d.failed[1]}
            <span className="sr-only"> {ASTEROIDS_MESSAGES[locale].newTab}</span>
          </a>
          {d.failed[2]}
        </p>
      )}
      {s && (
        <>
          <div className="mt-4 border-l-4 border-trace bg-surface px-5 py-5" id="defense-summary">
            <p className="font-display text-2xl">
              {s.torinoAbove0 === 0 ? d.noThreat : d.rated(s.torinoAbove0)}
            </p>
            <p className="mt-2">
              {d.tracks({ count: f.int(s.count), allZero: s.torinoAbove0 === 0, over140: f.int(s.over140m), over1km: s.over1km })}
            </p>
            {q.data && <FreshnessNote fetchedAt={q.data.fetchedAt} sourceName="NASA/JPL Sentry" copyStaleAfterMinutes={30 * 60} />}
          </div>

          <h3 className="mt-10 text-xl font-medium">{d.highest}</h3>
          <p className="mt-1 max-w-3xl text-muted">{d.highestNote}</p>
          <RiskTable id="sentry-highest" caption={d.highestCaption} rows={s.highest} />

          <h3 className="mt-10 text-xl font-medium">{d.largest}</h3>
          <RiskTable id="sentry-largest" caption={d.largestCaption} rows={s.largest} />

          <h3 className="mt-10 text-xl font-medium">{d.soonest}</h3>
          <p className="mt-1 max-w-3xl text-muted">{d.soonestNote}</p>
          <RiskTable id="sentry-soonest" caption={d.soonestCaption} rows={s.soonest} />
        </>
      )}

      <dl className="mt-10 grid gap-x-10 gap-y-8 sm:grid-cols-2">
        {d.terms.map(([term, text]) => (
          <div key={term} className="border-t border-border pt-4">
            <dt className="font-display text-xl">{term}</dt>
            <dd className="mt-1 text-muted">{richText(text)}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
