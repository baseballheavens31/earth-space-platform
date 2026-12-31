import { useCallback, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ensoEpisodes, ensoStrength, parseEnsoCache, type OniSeason, type WeeklyNino } from '@esi/core';
import { DataFreshness } from '../components/DataFreshness';
import { PageHeader } from '../components/PageHeader';
import { ErrorState, LoadingBlock } from '../components/States';
import { usePageTitle } from '../hooks/usePageTitle';
import { usePolled } from '../hooks/usePolled';
import { fetchCached } from '../lib/cache';

const W = 1000;
const H = 300;
const WARM = 'var(--color-trace)';
const COOL = '#2f6db5';
const signed = (v: number) => `${v > 0 ? '+' : v < 0 ? '−' : ''}${Math.abs(v).toFixed(1)}\u00a0°C`;
const SEASON_WORDS: Record<string, string> = {
  DJF: 'Dec–Feb', JFM: 'Jan–Mar', FMA: 'Feb–Apr', MAM: 'Mar–May', AMJ: 'Apr–Jun', MJJ: 'May–Jul',
  JJA: 'Jun–Aug', JAS: 'Jul–Sep', ASO: 'Aug–Oct', SON: 'Sep–Nov', OND: 'Oct–Dec', NDJ: 'Nov–Jan',
};
const seasonWords = (s: string) => {
  const [code, year] = s.split(' ');
  return `${SEASON_WORDS[code ?? ''] ?? code} ${year}`;
};
const weekWords = (iso: string) =>
  new Intl.DateTimeFormat('en-US', { timeZone: 'UTC', month: 'short', day: 'numeric', year: 'numeric' }).format(new Date(`${iso}T00:00:00Z`));

/** Bars of anomaly against zero, with the ±0.5 °C El Niño and La Niña thresholds. */
function AnomalyBars({
  values,
  labels,
  ariaLabel,
  ticks,
}: {
  values: number[];
  labels: { at: number; text: string }[];
  ariaLabel: string;
  ticks: number[];
}) {
  const lo = Math.min(-1.5, ...values) - 0.1;
  const hi = Math.max(1.5, ...values) + 0.1;
  const y = (v: number) => H - ((v - lo) / (hi - lo)) * H;
  const bw = W / values.length;
  return (
    <figure className="m-0">
      <div className="flex gap-2">
        <div className="relative w-14 shrink-0 text-right text-xs text-muted" aria-hidden="true">
          {ticks.filter((v) => v >= lo && v <= hi).map((v) => (
            <span key={v} className="absolute right-0 -translate-y-1/2" style={{ top: `${(y(v) / H) * 100}%` }}>
              {signed(v).replace('\u00a0°C', '°')}
            </span>
          ))}
        </div>
        <div className="paper relative h-72 flex-1 overflow-hidden" role="img" aria-label={ariaLabel}>
          <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="absolute inset-0 h-full w-full" aria-hidden="true">
            {[0.5, -0.5].map((t) => (
              <line key={t} x1="0" x2={W} y1={y(t)} y2={y(t)} stroke={t > 0 ? WARM : COOL} strokeDasharray="6 5" strokeWidth="1" vectorEffect="non-scaling-stroke" opacity="0.8" />
            ))}
            {values.map((v, i) => (
              <rect
                key={i}
                x={i * bw + bw * 0.1}
                width={Math.max(bw * 0.8, 0.6)}
                y={Math.min(y(v), y(0))}
                height={Math.max(0.5, Math.abs(y(v) - y(0)))}
                fill={v >= 0.5 ? WARM : v <= -0.5 ? COOL : '#8a94a6'}
              />
            ))}
            <line x1="0" x2={W} y1={y(0)} y2={y(0)} stroke="#0a1020" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
          </svg>
        </div>
      </div>
      <div className="relative ml-16 mt-2 h-5 text-xs text-muted" aria-hidden="true">
        {labels.map((l) => (
          <span key={l.text} className="absolute -translate-x-1/2 whitespace-nowrap" style={{ left: `${((l.at + 0.5) / values.length) * 100}%` }}>
            {l.text}
          </span>
        ))}
      </div>
      <figcaption className="ml-16 mt-3 flex flex-wrap gap-x-6 gap-y-1 text-sm text-muted">
        <span className="inline-flex items-center gap-2">
          <span className="inline-block h-3 w-3" style={{ background: WARM }} aria-hidden="true" /> El Niño level (+0.5 °C or more)
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="inline-block h-3 w-3" style={{ background: COOL }} aria-hidden="true" /> La Niña level (−0.5 °C or less)
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="inline-block h-3 w-3 bg-[#8a94a6]" aria-hidden="true" /> Neutral
        </span>
      </figcaption>
    </figure>
  );
}

function WeeklyChart({ weeks }: { weeks: WeeklyNino[] }) {
  const labels = weeks
    .map((w, i) => ({ at: i, w }))
    .filter(({ w }) => w.week.slice(5, 10) <= '01-07' && w.week.slice(5, 7) === '01')
    .map(({ at, w }) => ({ at, text: w.week.slice(0, 4) }));
  const last = weeks[weeks.length - 1]!;
  return (
    <AnomalyBars
      values={weeks.map((w) => w.nino34)}
      labels={labels}
      ticks={[-1, 0, 1, 2, 3].filter((t) => t <= Math.max(1.5, ...weeks.map((w) => w.nino34)) + 0.1)}
      ariaLabel={`Bar chart of weekly Niño 3.4 sea temperature anomaly for the last ${weeks.length} weeks, most recently ${signed(last.nino34)} in the week of ${weekWords(last.week)}.`}
    />
  );
}

function OniChart({ oni }: { oni: OniSeason[] }) {
  const labels = oni
    .map((s, i) => ({ at: i, s }))
    .filter(({ s }) => s.season === 'DJF' && s.year % 10 === 0)
    .map(({ at, s }) => ({ at, text: String(s.year) }));
  return (
    <AnomalyBars
      values={oni.map((s) => s.anomaly)}
      labels={labels}
      ticks={[-2, -1, 0, 1, 2]}
      ariaLabel={`Bar chart of the Oceanic Niño Index for every three-month season since ${oni[0]?.year}. The table of the strongest episodes below gives the peaks.`}
    />
  );
}

export default function ElNinoPage() {
  usePageTitle('El Niño and La Niña');
  const q = usePolled(
    useCallback(async (signal: AbortSignal) => {
      const c = await fetchCached('cpc-enso', signal);
      return parseEnsoCache(c.body, c.fetchedAt);
    }, []),
    6 * 3_600_000,
    'the El Niño data',
  );
  const d = q.data;
  const facts = useMemo(() => {
    if (!d || !d.oni.length) return null;
    const lastOni = d.oni[d.oni.length - 1]!;
    const lastWeek = d.weekly[d.weekly.length - 1] ?? null;
    const episodes = ensoEpisodes(d.oni);
    const record = d.oni.slice(0, -1).every((s) => s.anomaly < lastOni.anomaly) && lastOni.anomaly >= 0.5;
    const recordLow = d.oni.slice(0, -1).every((s) => s.anomaly > lastOni.anomaly) && lastOni.anomaly <= -0.5;
    const warm = episodes
      .filter((e) => e.phase === 'El Niño')
      .sort((a, b) => b.peak - a.peak)
      .slice(0, 8);
    const cold = episodes
      .filter((e) => e.phase === 'La Niña')
      .sort((a, b) => a.peak - b.peak)
      .slice(0, 6);
    return { lastOni, lastWeek, record, recordLow, warm, cold };
  }, [d]);

  const now = facts?.lastWeek ? ensoStrength(facts.lastWeek.nino34) : facts ? ensoStrength(facts.lastOni.anomaly) : null;

  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'El Niño and La Niña' }]}
        title="El Niño and La Niña"
        lede="How warm or cool the tropical Pacific is right now, NOAA’s official status and forecast, how this event compares with past ones, and what it usually means for weather."
      />

      {q.loading && !d && <LoadingBlock label="Loading NOAA’s El Niño data…" />}
      {!d && q.error && !q.loading && <ErrorState title="The El Niño data is unavailable" message={q.error.message} onRetry={q.refresh} />}

      {d && facts && now && (
        <>
          <section aria-labelledby="now-heading" className="border-l-4 border-trace bg-surface px-5 py-5">
            <h2 id="now-heading" className="text-sm font-medium text-muted">
              Right now
            </h2>
            <p className="mt-1 font-display text-3xl">
              {now.phase === 'Neutral' ? 'Neither El Niño nor La Niña' : `${now.strength!.charAt(0).toUpperCase()}${now.strength!.slice(1)} ${now.phase}`}
            </p>
            {d.status && (
              <p className="mt-3">
                <strong>NOAA status: {d.status}.</strong> {d.synopsis}
                {d.issued ? ` (Climate Prediction Center, ${d.issued}.)` : ''}
              </p>
            )}
          </section>

          <div className="mt-4">
            <DataFreshness fetchedAt={d.fetchedAt} generatedAt={null} sourceName="NOAA Climate Prediction Center (copied daily)" copyStaleAfterMinutes={3000} refreshing={q.refreshing} onRefresh={q.refresh} />
          </div>

          <dl className="mt-8 grid gap-x-10 gap-y-5 sm:grid-cols-3">
            {facts.lastWeek && (
              <div className="border-t border-border pt-3">
                <dt className="text-sm text-muted">Niño 3.4, latest week ({weekWords(facts.lastWeek.week)})</dt>
                <dd className="mt-1 font-display text-3xl">{signed(facts.lastWeek.nino34)}</dd>
              </div>
            )}
            <div className="border-t border-border pt-3">
              <dt className="text-sm text-muted">Oceanic Niño Index, {seasonWords(`${facts.lastOni.season} ${facts.lastOni.year}`)}</dt>
              <dd className="mt-1 font-display text-3xl">{signed(facts.lastOni.anomaly)}</dd>
            </div>
            <div className="border-t border-border pt-3">
              <dt className="text-sm text-muted">Compared with the record since 1950</dt>
              <dd className="mt-1 font-display text-xl leading-snug">
                {facts.record
                  ? 'The highest three-month value on record'
                  : facts.recordLow
                    ? 'The lowest three-month value on record'
                    : facts.warm[0]
                      ? `The record is ${signed(facts.warm[0].peak)} (${seasonWords(facts.warm[0].peakSeason)})`
                      : '—'}
              </dd>
            </div>
          </dl>
          {facts.record && (
            <p className="mt-3 max-w-3xl text-sm text-muted">
              Recent values can be revised slightly as NOAA finalises its data. The weekly reading runs ahead of the three-month index.
            </p>
          )}

          {d.weekly.length > 10 && (
            <section aria-labelledby="weekly-heading" className="mt-14">
              <h2 id="weekly-heading" className="text-3xl">
                The last two years, week by week
              </h2>
              <p className="mb-5 mt-2 max-w-3xl text-muted">
                How far the sea surface in the Niño 3.4 region of the central Pacific is above or below its 1991–2020 average for the time of year.
              </p>
              <WeeklyChart weeks={d.weekly} />
            </section>
          )}

          <section aria-labelledby="history-heading" className="mt-14">
            <h2 id="history-heading" className="text-3xl">
              Every El Niño and La Niña since 1950
            </h2>
            <p className="mb-5 mt-2 max-w-3xl text-muted">
              The Oceanic Niño Index: the same temperature averaged over three months, which is how NOAA decides whether an episode happened.
            </p>
            <OniChart oni={d.oni} />
          </section>

          <section aria-labelledby="strongest-heading" className="mt-14">
            <h2 id="strongest-heading" className="text-3xl">
              The strongest episodes
            </h2>
            <div className="mt-6 grid gap-10 lg:grid-cols-2">
              {(
                [
                  ['El Niño', facts.warm],
                  ['La Niña', facts.cold],
                ] as const
              ).map(([name, list]) => (
                <div key={name}>
                  <h3 className="font-display text-2xl">{name}</h3>
                  <table className="mt-3 w-full text-left">
                    <caption className="sr-only">Strongest {name} episodes since 1950, with dates and peak Oceanic Niño Index</caption>
                    <thead className="text-sm text-muted">
                      <tr>
                        <th scope="col" className="py-2 pr-4 font-medium">Episode</th>
                        <th scope="col" className="py-2 pr-4 font-medium">Peak</th>
                        <th scope="col" className="py-2 font-medium">When</th>
                      </tr>
                    </thead>
                    <tbody>
                      {list.map((e) => (
                        <tr key={e.start} className="border-t border-border">
                          <th scope="row" className="py-2 pr-4 text-left font-medium">
                            {e.start.split(' ')[1]}
                            {e.end.split(' ')[1] !== e.start.split(' ')[1] ? `–${e.end.split(' ')[1]!.slice(2)}` : ''}
                            {e.ongoing ? ' (now)' : ''}
                          </th>
                          <td className="py-2 pr-4 tabular-nums">{signed(e.peak)}</td>
                          <td className="py-2">{seasonWords(e.peakSeason)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ))}
            </div>
            <p className="mt-3 max-w-3xl text-sm text-muted">
              An episode is at least five overlapping three-month seasons in a row at +0.5 °C or above (El Niño) or −0.5 °C or below (La
              Niña), NOAA’s rule. An episode still under way counts here even before it reaches five.
            </p>
          </section>
        </>
      )}

      <section aria-labelledby="effects-heading" className="mt-16 max-w-3xl">
        <h2 id="effects-heading" className="text-3xl">
          What El Niño usually means for weather
        </h2>
        <p className="mt-3">
          El Niño shifts where the tropical Pacific’s rain and storms form, which nudges the jet streams and weather patterns far away. These
          are tendencies, not guarantees: every event plays out differently, and the effects are strongest from about December to March.
        </p>
        <dl className="mt-6 grid gap-x-10 gap-y-6 sm:grid-cols-2">
          <div className="border-t border-border pt-3">
            <dt className="font-display text-xl">United States in winter</dt>
            <dd className="mt-1 text-muted">
              Wetter and stormier across the southern states, from California to Florida. Milder and often drier across the northern states
              and the Ohio Valley, with less snow in many northern areas.
            </dd>
          </div>
          <div className="border-t border-border pt-3">
            <dt className="font-display text-xl">Hurricanes</dt>
            <dd className="mt-1 text-muted">
              Fewer Atlantic hurricanes, because stronger upper winds tear storms apart; more and stronger storms in the eastern and central
              Pacific. See <Link to="/hurricane-tracker">storms being tracked now</Link>.
            </dd>
          </div>
          <div className="border-t border-border pt-3">
            <dt className="font-display text-xl">Around the world</dt>
            <dd className="mt-1 text-muted">
              Drier than usual in Indonesia, the Philippines, much of Australia and southern Africa, and often a weaker Indian monsoon;
              heavy rain and flooding on the coasts of Peru and Ecuador.
            </dd>
          </div>
          <div className="border-t border-border pt-3">
            <dt className="font-display text-xl">Global temperature</dt>
            <dd className="mt-1 text-muted">
              The Pacific releases heat to the air, so the year after a strong El Niño peak is often among the warmest on record. See{' '}
              <Link to="/climate">global temperature since 1850</Link>.
            </dd>
          </div>
        </dl>
      </section>

      <section aria-labelledby="what-heading" className="mt-16 max-w-3xl">
        <h2 id="what-heading" className="text-3xl">
          What El Niño and La Niña are
        </h2>
        <p className="mt-3">
          Normally the trade winds push warm surface water west across the Pacific toward Indonesia, and cold water wells up off South
          America. In an El Niño the trade winds weaken and warm water spreads back east across the central and eastern Pacific. In a La
          Niña the trade winds strengthen and the eastern Pacific turns cooler than usual. Together they are called ENSO (El Niño–Southern
          Oscillation), and each phase usually lasts 9 to 12 months, returning every two to seven years.
        </p>
        <h3 className="mt-8 font-display text-2xl">How NOAA measures it</h3>
        <p className="mt-3">
          NOAA watches the sea surface temperature in the Niño 3.4 region, a box of the central Pacific from 5° N to 5° S and 170° W to
          120° W. An El Niño is declared when the three-month average is at least 0.5 °C above normal and the atmosphere responds (weaker
          trade winds, rain shifting east). NOAA issues an <em>El Niño Watch</em> when one is favoured to develop, and an <em>El Niño
          Advisory</em> when one is under way.
        </p>
      </section>

      <p className="mt-12 max-w-3xl text-sm text-muted">
        Data:{' '}
        <a href="https://www.cpc.ncep.noaa.gov/products/analysis_monitoring/enso_advisory/ensodisc.shtml" target="_blank" rel="noreferrer">
          NOAA Climate Prediction Center ENSO discussion
        </a>
        ,{' '}
        <a href="https://origin.cpc.ncep.noaa.gov/products/analysis_monitoring/ensostuff/ONI_v5.php" target="_blank" rel="noreferrer">
          Oceanic Niño Index
        </a>{' '}
        and weekly Niño region data. Typical effects follow NOAA’s summaries.
      </p>
    </div>
  );
}
