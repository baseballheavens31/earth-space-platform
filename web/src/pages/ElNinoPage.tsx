import { Fragment, useCallback, useMemo } from 'react';
import { ensoEpisodes, ensoStrength, parseEnsoCache, type OniSeason, type WeeklyNino } from '@esi/core';
import { PageHeader } from '../components/PageHeader';
import { LoadingBlock } from '../components/States';
import { usePageTitle } from '../hooks/usePageTitle';
import { usePolled } from '../hooks/usePolled';
import { fetchCached } from '../lib/cache';
import { LOCALES, type Locale } from '../i18n/locales';
import { LocaleNote } from '../i18n/LocaleNote';
import { useI18n } from '../i18n/useLocale';
import { EL_NINO_MESSAGES, type ElNinoMessages, type EnsoStrength } from '../i18n/messages/elNino';
import { LocalError, LocalFaq, LocalFreshness, Rich } from '../i18n/batches/t03Ui';

const W = 1000;
const H = 300;
const WARM = 'var(--color-trace)';
const COOL = '#2f6db5';
const SEASON_WORDS: Record<string, string> = {
  DJF: 'Dec–Feb', JFM: 'Jan–Mar', FMA: 'Feb–Apr', MAM: 'Mar–May', AMJ: 'Apr–Jun', MJJ: 'May–Jul',
  JJA: 'Jun–Aug', JAS: 'Jul–Sep', ASO: 'Aug–Oct', SON: 'Sep–Nov', OND: 'Oct–Dec', NDJ: 'Nov–Jan',
};
/** First month (1-12) of each three-month season. */
const SEASON_START: Record<string, number> = { DJF: 12, JFM: 1, FMA: 2, MAM: 3, AMJ: 4, MJJ: 5, JJA: 6, JAS: 7, ASO: 8, SON: 9, OND: 10, NDJ: 11 };

/** Numbers, seasons and weeks in the page's language. */
function wordsFor(locale: Locale) {
  const intl = LOCALES[locale].intl;
  const num1 = (v: number) => v.toLocaleString(intl, { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  const signed = (v: number) => `${v > 0 ? '+' : v < 0 ? '−' : ''}${num1(Math.abs(v))}\u00a0°C`;
  const month = (m: number) => new Intl.DateTimeFormat(intl, { month: 'short', timeZone: 'UTC' }).format(new Date(Date.UTC(2001, m - 1, 15)));
  const seasonWords = (s: string) => {
    const [code, year] = s.split(' ');
    if (locale === 'en' || !SEASON_START[code ?? '']) return `${SEASON_WORDS[code ?? ''] ?? code} ${year}`;
    const a = SEASON_START[code!]!;
    return `${month(a)}–${month(((a + 1) % 12) + 1)} ${year}`;
  };
  const weekWords = (iso: string) =>
    new Intl.DateTimeFormat(intl, { timeZone: 'UTC', month: 'short', day: 'numeric', year: 'numeric' }).format(new Date(`${iso}T00:00:00Z`));
  return { signed, seasonWords, weekWords };
}

/** Bars of anomaly against zero, with the ±0.5 °C El Niño and La Niña thresholds. */
function AnomalyBars({
  m,
  signed,
  values,
  labels,
  ariaLabel,
  ticks,
}: {
  m: ElNinoMessages;
  signed: (v: number) => string;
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
          <span className="inline-block h-3 w-3" style={{ background: WARM }} aria-hidden="true" /> {m.legendWarm}
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="inline-block h-3 w-3" style={{ background: COOL }} aria-hidden="true" /> {m.legendCool}
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="inline-block h-3 w-3 bg-[#8a94a6]" aria-hidden="true" /> {m.legendNeutral}
        </span>
      </figcaption>
    </figure>
  );
}

function WeeklyChart({ weeks, m, locale }: { weeks: WeeklyNino[]; m: ElNinoMessages; locale: Locale }) {
  const { signed, weekWords } = wordsFor(locale);
  const labels = weeks
    .map((w, i) => ({ at: i, w }))
    .filter(({ w }) => w.week.slice(5, 10) <= '01-07' && w.week.slice(5, 7) === '01')
    .map(({ at, w }) => ({ at, text: w.week.slice(0, 4) }));
  const last = weeks[weeks.length - 1]!;
  return (
    <AnomalyBars
      m={m}
      signed={signed}
      values={weeks.map((w) => w.nino34)}
      labels={labels}
      ticks={[-1, 0, 1, 2, 3].filter((t) => t <= Math.max(1.5, ...weeks.map((w) => w.nino34)) + 0.1)}
      ariaLabel={m.weeklyLabel(String(weeks.length), signed(last.nino34), weekWords(last.week))}
    />
  );
}

function OniChart({ oni, m, locale }: { oni: OniSeason[]; m: ElNinoMessages; locale: Locale }) {
  const { signed } = wordsFor(locale);
  const labels = oni
    .map((s, i) => ({ at: i, s }))
    .filter(({ s }) => s.season === 'DJF' && s.year % 10 === 0)
    .map(({ at, s }) => ({ at, text: String(s.year) }));
  return (
    <AnomalyBars
      m={m}
      signed={signed}
      values={oni.map((s) => s.anomaly)}
      labels={labels}
      ticks={[-2, -1, 0, 1, 2]}
      ariaLabel={m.oniLabel(String(oni[0]?.year))}
    />
  );
}

export default function ElNinoPage() {
  const { locale } = useI18n();
  const m = EL_NINO_MESSAGES[locale];
  usePageTitle(m.metaTitle);
  const { signed, seasonWords, weekWords } = wordsFor(locale);
  /** NOAA writes its issue date as "9 October 2025". */
  const issuedWords = (s: string) => {
    if (locale === 'en') return s;
    const t = Date.parse(`${s} 12:00 UTC`);
    return Number.isFinite(t)
      ? new Intl.DateTimeFormat(LOCALES[locale].intl, { timeZone: 'UTC', day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(t))
      : s;
  };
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
        crumbs={[{ label: m.home, to: locale === 'en' ? '/' : `/${locale}` }, { label: m.crumb }]}
        title={m.title}
        lede={m.lede}
      />

      {q.loading && !d && <LoadingBlock label={m.loading} />}
      {!d && q.error && !q.loading && <LocalError locale={locale} title={m.errorTitle} message={m.errorMessage ?? q.error.message} onRetry={q.refresh} />}

      {d && facts && now && (
        <>
          <section aria-labelledby="now-heading" className="border-l-4 border-trace bg-surface px-5 py-5">
            <h2 id="now-heading" className="text-sm font-medium text-muted">
              {m.rightNow}
            </h2>
            <p className="mt-1 font-display text-3xl">{now.phase === 'Neutral' ? m.neutral : m.phaseNow(now.phase, now.strength as EnsoStrength)}</p>
            {d.status && (
              <p className="mt-3">
                <strong>{m.statusLine(m.statuses[d.status] ?? d.status)}</strong>{' '}
                {m.synopsisLabel && d.synopsis ? (
                  <>
                    {m.synopsisLabel} <span lang="en">{d.synopsis}</span>
                  </>
                ) : (
                  d.synopsis
                )}
                {d.issued ? m.issued(issuedWords(d.issued)) : ''}
              </p>
            )}
          </section>

          <div className="mt-4">
            <LocalFreshness locale={locale} fetchedAt={d.fetchedAt} sourceName={m.source} copyStaleAfterMinutes={3000} refreshing={q.refreshing} onRefresh={q.refresh} />
          </div>

          <dl className="mt-8 grid gap-x-10 gap-y-5 sm:grid-cols-3">
            {facts.lastWeek && (
              <div className="border-t border-border pt-3">
                <dt className="text-sm text-muted">{m.latestWeek(weekWords(facts.lastWeek.week))}</dt>
                <dd className="mt-1 font-display text-3xl">{signed(facts.lastWeek.nino34)}</dd>
              </div>
            )}
            <div className="border-t border-border pt-3">
              <dt className="text-sm text-muted">{m.oniSeason(seasonWords(`${facts.lastOni.season} ${facts.lastOni.year}`))}</dt>
              <dd className="mt-1 font-display text-3xl">{signed(facts.lastOni.anomaly)}</dd>
            </div>
            <div className="border-t border-border pt-3">
              <dt className="text-sm text-muted">{m.comparedRecord}</dt>
              <dd className="mt-1 font-display text-xl leading-snug">
                {facts.record
                  ? m.recordHigh
                  : facts.recordLow
                    ? m.recordLow
                    : facts.warm[0]
                      ? m.recordIs(signed(facts.warm[0].peak), seasonWords(facts.warm[0].peakSeason))
                      : '—'}
              </dd>
            </div>
          </dl>
          {facts.record && (
            <p className="mt-3 max-w-3xl text-sm text-muted">
              {m.recordNote}
            </p>
          )}

          {d.weekly.length > 10 && (
            <section aria-labelledby="weekly-heading" className="mt-14">
              <h2 id="weekly-heading" className="text-3xl">
                {m.weeklyHeading}
              </h2>
              <p className="mb-5 mt-2 max-w-3xl text-muted">{m.weeklyNote}</p>
              <WeeklyChart weeks={d.weekly} m={m} locale={locale} />
            </section>
          )}

          <section aria-labelledby="history-heading" className="mt-14">
            <h2 id="history-heading" className="text-3xl">
              {m.historyHeading}
            </h2>
            <p className="mb-5 mt-2 max-w-3xl text-muted">{m.historyNote}</p>
            <OniChart oni={d.oni} m={m} locale={locale} />
          </section>

          <section aria-labelledby="strongest-heading" className="mt-14">
            <h2 id="strongest-heading" className="text-3xl">
              {m.strongestHeading}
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
                    <caption className="sr-only">{m.tableCaption(name)}</caption>
                    <thead className="text-sm text-muted">
                      <tr>
                        <th scope="col" className="py-2 pr-4 font-medium">{m.cols[0]}</th>
                        <th scope="col" className="py-2 pr-4 font-medium">{m.cols[1]}</th>
                        <th scope="col" className="py-2 font-medium">{m.cols[2]}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {list.map((e) => (
                        <tr key={e.start} className="border-t border-border">
                          <th scope="row" className="py-2 pr-4 text-left font-medium">
                            {e.start.split(' ')[1]}
                            {e.end.split(' ')[1] !== e.start.split(' ')[1] ? `–${e.end.split(' ')[1]!.slice(2)}` : ''}
                            {e.ongoing ? m.ongoing : ''}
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
              {m.episodeRule}
            </p>
          </section>
        </>
      )}

      <section aria-labelledby="effects-heading" className="mt-16 max-w-3xl">
        <h2 id="effects-heading" className="text-3xl">
          {m.effectsHeading}
        </h2>
        <p className="mt-3">{m.effectsIntro}</p>
        <dl className="mt-6 grid gap-x-10 gap-y-6 sm:grid-cols-2">
          {m.effects.map((e) => (
            <div key={e.term} className="border-t border-border pt-3">
              <dt className="font-display text-xl">{e.term}</dt>
              <dd className="mt-1 text-muted">
                <Rich text={e.text} />
              </dd>
            </div>
          ))}
        </dl>
      </section>

      <section aria-labelledby="what-heading" className="mt-16 max-w-3xl">
        <h2 id="what-heading" className="text-3xl">
          {m.whatHeading}
        </h2>
        <p className="mt-3">{m.what}</p>
        <h3 className="mt-8 font-display text-2xl">{m.measureHeading}</h3>
        <p className="mt-3">
          {m.measure.map((part, k) => (
            <Fragment key={k}>{part.em ? <em>{part.text}</em> : part.text}</Fragment>
          ))}
        </p>
      </section>

      <p className="mt-12 max-w-3xl text-sm text-muted">
        {m.data.before}
        <a href="https://www.cpc.ncep.noaa.gov/products/analysis_monitoring/enso_advisory/ensodisc.shtml" target="_blank" rel="noreferrer">
          {m.data.discussion}
        </a>
        ,{' '}
        <a href="https://origin.cpc.ncep.noaa.gov/products/analysis_monitoring/ensostuff/ONI_v5.php" target="_blank" rel="noreferrer">
          {m.data.oni}
        </a>
        {m.data.after}
      </p>
      <LocalFaq locale={locale} heading={m.faqHeading} items={m.faq} />
      <LocaleNote />
    </div>
  );
}
