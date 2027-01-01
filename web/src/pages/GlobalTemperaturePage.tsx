import { useCallback, useMemo } from 'react';
import { PageHeader } from '../components/PageHeader';
import { LoadingBlock } from '../components/States';
import { usePageTitle } from '../hooks/usePageTitle';
import { usePolled } from '../hooks/usePolled';
import { monthRanks, trendPerDecade } from '../lib/climateRecords';
import { loadGlobalTemp, preindustrialOffset, yearToDate, yearlyMeans, type TempYear } from '../lib/batch13';
import { LOCALES } from '../i18n/locales';
import { LocaleNote } from '../i18n/LocaleNote';
import { useI18n } from '../i18n/useLocale';
import { GLOBAL_TEMP_MESSAGES, type GlobalTempMessages } from '../i18n/messages/globalTemperature';
import { LocalError, LocalFaq, Rich } from '../i18n/batches/t04-shared';

type Fmt = (c: number) => string;

/** Warming stripes as bars: one per year, blue below the 1901–2000 average and red above. */
function Chart({ years, offset, fmt, m, tick }: { years: TempYear[]; offset: number; fmt: Fmt; m: GlobalTempMessages; tick: (t: number) => string }) {
  const W = 760, H = 320, L = 44, R = 8, T = 16, B = 30;
  const lo = Math.min(...years.map((y) => y.anomaly), -0.6), hi = Math.max(...years.map((y) => y.anomaly), 1.4);
  const bw = (W - L - R) / years.length;
  const X = (i: number) => L + i * bw;
  const Y = (v: number) => T + ((hi - v) / (hi - lo)) * (H - T - B);
  const ticks = [-0.5, 0, 0.5, 1, 1.5].filter((t) => t >= lo - 0.01 && t <= hi + 0.01);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label={m.chartAria(years[0]!.year, years.at(-1)!.year)}>
      {ticks.map((t) => (
        <g key={t}>
          <line x1={L} x2={W - R} y1={Y(t)} y2={Y(t)} className="stroke-border" strokeWidth={t === 0 ? 1.5 : 1} />
          <text x={L - 6} y={Y(t) + 4} textAnchor="end" fontSize="11" className="fill-muted">{tick(t)}</text>
        </g>
      ))}
      <line x1={L} x2={W - R} y1={Y(offset)} y2={Y(offset)} className="stroke-muted" strokeDasharray="4 3" />
      <text x={W - R - 6} y={Y(offset) + 14} textAnchor="end" fontSize="11" className="fill-muted">{m.preindustrial}</text>
      {years.map((y, i) => (
        <rect key={y.year} x={X(i)} width={Math.max(1, bw - 0.6)} y={Math.min(Y(0), Y(y.anomaly))} height={Math.max(1, Math.abs(Y(y.anomaly) - Y(0)))} fill={y.anomaly >= 0 ? '#c0271a' : '#2f6fb5'} opacity={0.35 + Math.min(0.65, Math.abs(y.anomaly) / 1.3)}>
          <title>{m.barTitle(y.year, fmt(y.anomaly), fmt(y.anomaly - offset))}</title>
        </rect>
      ))}
      {[1850, 1900, 1950, 2000].map((yr) => {
        const i = years.findIndex((y) => y.year === yr);
        return i < 0 ? null : <text key={yr} x={X(i)} y={H - 8} fontSize="11" className="fill-muted">{yr}</text>;
      })}
      <text x={W - R} y={H - 8} textAnchor="end" fontSize="11" className="fill-muted">{years.at(-1)!.year}</text>
    </svg>
  );
}

export default function GlobalTemperaturePage() {
  const { locale, f } = useI18n();
  const m = GLOBAL_TEMP_MESSAGES[locale];
  usePageTitle(m.metaTitle);
  const fmt: Fmt = (c) => `${c >= 0 ? '+' : '−'}${f.num(Math.abs(c), 2)} °C`;
  const fmtF: Fmt = (c) => `${c >= 0 ? '+' : '−'}${f.num(Math.abs(c * 1.8), 1)} °F`;
  const unsigned = (s: string) => s.replace('+', '');
  const tick = (t: number) => (locale === 'en' ? (t > 0 ? `+${t}` : String(t)) : `${t > 0 ? '+' : t < 0 ? '−' : ''}${f.num(Math.abs(t), t % 1 ? 1 : 0)}`);
  const monthName = (mo: number) => new Intl.DateTimeFormat(LOCALES[locale].intl, { month: 'long', timeZone: 'UTC' }).format(new Date(Date.UTC(2001, mo - 1, 15)));
  const MonthCap = (mo: number) => {
    const n = monthName(mo);
    return n.charAt(0).toUpperCase() + n.slice(1);
  };
  const q = usePolled(useCallback((s: AbortSignal) => loadGlobalTemp(s), []), 24 * 3_600_000, 'temperature record');
  const months = q.data;
  const stats = useMemo(() => {
    if (!months) return null;
    const offset = preindustrialOffset(months);
    const years = yearlyMeans(months);
    const complete = years.filter((y) => y.months === 12);
    const ytd = yearToDate(months);
    const warmest = [...complete].sort((a, b) => b.anomaly - a.anomaly).slice(0, 10);
    const last = months.at(-1)!;
    const byMonth = monthRanks(months.map((m) => ({ year: m.year, month: m.month, value: m.anomaly })), last.year);
    const pts = complete.map((y) => ({ year: y.year, value: y.anomaly }));
    const lastFull = complete.at(-1)?.year ?? last.year - 1;
    const since1975 = trendPerDecade(pts, 1975, lastFull);
    const since1850 = trendPerDecade(pts, complete[0]?.year ?? 1850, lastFull);
    const decades: { decade: number; anomaly: number }[] = [];
    for (let d = Math.floor((complete[0]?.year ?? 1850) / 10) * 10; d + 9 <= lastFull; d += 10) {
      const v = complete.filter((y) => y.year >= d && y.year <= d + 9);
      if (v.length === 10) decades.push({ decade: d, anomaly: v.reduce((a, y) => a + y.anomaly, 0) / 10 });
    }
    return { offset, complete, ytd, warmest, last, byMonth, since1975, since1850, lastFull, decades: decades.slice(-6) };
  }, [months]);

  return (
    <div>
      <PageHeader
        crumbs={
          locale === 'en'
            ? [{ label: m.home, to: '/' }, { label: m.crumbParent, to: '/climate' }, { label: m.crumb }]
            : [{ label: m.home, to: LOCALES[locale].prefix }, { label: m.crumb }]
        }
        title={m.title}
        lede={m.lede}
      />
      {q.loading && !months && <LoadingBlock label={m.loading} />}
      {q.error && !months && <LocalError locale={locale} title={m.unavailable} message={q.error.message} onRetry={q.refresh} />}

      {stats && stats.ytd && (
        <>
          <section aria-labelledby="sum-heading" className="mt-8 border-l-4 border-trace bg-surface px-5 py-5">
            <h2 id="sum-heading" className="text-2xl">
              {m.sumHeading(
                m.stretch(stats.ytd.year, stats.ytd.through === 12 ? null : monthName(stats.ytd.through)),
                fmt(stats.ytd.anomaly - stats.offset),
              )}
            </h2>
            <p className="mt-2">
              {m.sumText(
                fmt(stats.ytd.anomaly),
                fmtF(stats.ytd.anomaly),
                stats.ytd.rank,
                stats.ytd.of,
                locale === 'en' ? MonthCap(stats.last.month) : monthName(stats.last.month),
                stats.last.year,
                fmt(stats.last.anomaly - stats.offset),
              )}
            </p>
          </section>

          <figure className="mt-8">
            <Chart years={stats.complete} offset={stats.offset} fmt={fmt} m={m} tick={tick} />
            <figcaption className="mt-2 text-sm text-muted">{m.caption}</figcaption>
          </figure>

          {stats.byMonth.length > 0 && (
            <section aria-labelledby="month-heading" className="mt-10">
              <h2 id="month-heading" className="text-2xl">{m.monthHeading(stats.last.year)}</h2>
              <p className="mt-2 max-w-prose">{m.monthText(stats.complete[0]?.year ?? 1850)}</p>
              <div className="mt-3 max-w-2xl overflow-x-auto" tabIndex={0} role="region" aria-label={m.monthAria(stats.last.year)}>
                <table className="w-full text-left text-sm tabular-nums">
                  <thead>
                    <tr className="border-b border-border">
                      <th scope="col" className="py-2 pr-4">{m.cols.month}</th>
                      <th scope="col" className="py-2 pr-4">{m.cols.pre}</th>
                      <th scope="col" className="py-2 pr-4">{m.cols.vs}</th>
                      <th scope="col" className="py-2">{m.cols.rank}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {stats.byMonth.map((r) => (
                      <tr key={r.month} className="border-b border-border">
                        <th scope="row" className="py-1.5 pr-4 font-normal">{MonthCap(r.month)}</th>
                        <td className="py-1.5 pr-4">{fmt(r.value - stats.offset)}</td>
                        <td className="py-1.5 pr-4">{fmt(r.value)}</td>
                        <td className="py-1.5">{m.monthRank(r.rank, r.of, locale === 'en' || locale === 'de' ? MonthCap(r.month) : monthName(r.month))}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {stats.since1975 !== null && (
            <section aria-labelledby="rate-heading" className="mt-10">
              <h2 id="rate-heading" className="text-2xl">{m.rateHeading}</h2>
              <p className="mt-2 max-w-prose">
                {m.rateText(
                  unsigned(fmt(stats.since1975)),
                  unsigned(fmtF(stats.since1975)),
                  unsigned(fmt(stats.since1850 ?? 0)),
                  stats.complete[0]?.year ?? 1850,
                  stats.since1850 && stats.since1850 > 0 && stats.since1975 > stats.since1850 * 1.5 ? f.num(stats.since1975 / stats.since1850, 1) : null,
                  stats.lastFull,
                )}
              </p>
              {stats.decades.length > 0 && (
                <ul className="mt-3 max-w-md space-y-1 tabular-nums">
                  {stats.decades.map((d) => (
                    <li key={d.decade} className="flex justify-between border-b border-border py-1">
                      <span>{m.decade(d.decade)}</span>
                      <span>{m.abovePre(fmt(d.anomaly - stats.offset))}</span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          )}

          <section aria-labelledby="warm-heading" className="mt-10">
            <h2 id="warm-heading" className="text-2xl">{m.warmHeading}</h2>
            <ol className="mt-3 max-w-md list-decimal space-y-1 pl-6 tabular-nums">
              {stats.warmest.map((y) => <li key={y.year}>{y.year}{locale === 'fr' ? ' : ' : ': '}{m.abovePre(fmt(y.anomaly - stats.offset))}</li>)}
            </ol>
          </section>
        </>
      )}

      <section className="mt-12 max-w-prose">
        <h2 className="text-2xl">{m.meaningHeading}</h2>
        {m.meaning.map((p) => (
          <p key={p} className="mt-3">
            <Rich text={p} locale={locale} />
          </p>
        ))}
        <p className="mt-4 text-sm text-muted">{m.credit}</p>
      </section>
      <LocalFaq locale={locale} items={m.faq} />
      <LocaleNote />
    </div>
  );
}

