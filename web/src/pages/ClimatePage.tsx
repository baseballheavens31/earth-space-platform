import { useCallback, useMemo } from 'react';
import { ExternalLink } from 'lucide-react';
import { co2YearOnYear, decadeMean, fetchCo2, fetchGlobalTemperature, warmestYears, type Co2Month, type YearAnomaly } from '@esi/core';
import { PageHeader } from '../components/PageHeader';
import { SeaIce } from '../components/SeaIce';
import { ErrorState, LoadingBlock } from '../components/States';
import { usePageTitle } from '../hooks/usePageTitle';
import { usePolled } from '../hooks/usePolled';
import { completeYears, decadeRises, PREINDUSTRIAL_CO2_PPM, sameMonthChanges } from '../lib/climateRecords';
import { CLIMATE_CO2_URL, CLIMATE_TEMP_URL } from '../lib/config';
import { richText } from '../components/PageFaq';
import { LocaleNote } from '../i18n/LocaleNote';
import { LOCALES } from '../i18n/locales';
import { CLIMATE_MESSAGES } from '../i18n/messages/climate';
import { useI18n } from '../i18n/useLocale';

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const W = 1000;
const H = 300;

function Co2Chart({ months }: { months: Co2Month[] }) {
  const m = CLIMATE_MESSAGES[useI18n().locale];
  const t = (m: Co2Month) => m.year + (m.month - 0.5) / 12;
  const x0 = t(months[0]!);
  const x1 = t(months.at(-1)!);
  const yMin = 300;
  const yMax = Math.ceil((Math.max(...months.map((m) => m.ppm)) + 5) / 10) * 10;
  const x = (v: number) => ((v - x0) / (x1 - x0)) * W;
  const y = (v: number) => H - ((v - yMin) / (yMax - yMin)) * H;
  const line = (get: (m: Co2Month) => number | null) =>
    months
      .filter((m) => get(m) !== null)
      .map((m, i) => `${i ? 'L' : 'M'}${x(t(m)).toFixed(1)},${y(get(m)!).toFixed(1)}`)
      .join('');
  const decades = [];
  for (let d = Math.ceil(x0 / 10) * 10; d <= x1; d += 10) decades.push(d);
  const ticks = [];
  for (let v = yMin; v <= yMax; v += 20) ticks.push(v);
  return (
    <figure className="m-0">
      <div className="flex gap-2">
        <div className="relative w-10 shrink-0 text-right text-xs text-muted" aria-hidden="true">
          {ticks.map((v) => (
            <span key={v} className="absolute right-0 -translate-y-1/2" style={{ top: `${(y(v) / H) * 100}%` }}>
              {v}
            </span>
          ))}
        </div>
        <div
          className="paper relative h-72 flex-1 overflow-hidden"
          role="img"
          aria-label={m.co2ChartLabel}
        >
          <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="absolute inset-0 h-full w-full" aria-hidden="true">
            {decades.map((d) => (
              <line key={d} x1={x(d)} x2={x(d)} y1="0" y2={H} stroke="#0a1020" strokeOpacity="0.25" vectorEffect="non-scaling-stroke" />
            ))}
            <path d={line((m) => m.ppm)} fill="none" stroke="var(--color-trace)" strokeWidth="1.6" vectorEffect="non-scaling-stroke" />
            <path d={line((m) => m.deseasonalizedPpm)} fill="none" stroke="#0a1020" strokeWidth="2.2" vectorEffect="non-scaling-stroke" />
          </svg>
        </div>
      </div>
      <div className="relative ml-12 mt-2 h-5 text-xs text-muted" aria-hidden="true">
        {decades.map((d) => (
          <span key={d} className="absolute -translate-x-1/2" style={{ left: `${(x(d) / W) * 100}%` }}>
            {d}
          </span>
        ))}
      </div>
      <figcaption className="ml-12 mt-3 flex flex-wrap gap-x-6 gap-y-1 text-sm text-muted">
        <span className="inline-flex items-center gap-2">
          <span className="inline-block h-0.5 w-6 bg-trace" aria-hidden="true" /> {m.monthly}
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="inline-block h-1 w-6 bg-[#0a1020] ring-1 ring-muted" aria-hidden="true" /> {m.trend}
        </span>
        <span>{m.ppmUnit}</span>
      </figcaption>
    </figure>
  );
}

function TempChart({ years }: { years: YearAnomaly[] }) {
  const { locale, f } = useI18n();
  const m = CLIMATE_MESSAGES[locale];
  const lo = Math.min(-0.6, ...years.map((v) => v.anomalyC));
  const hi = Math.max(1.4, ...years.map((v) => v.anomalyC));
  const y = (v: number) => H - ((v - lo) / (hi - lo)) * H;
  const bw = W / years.length;
  const first = years[0]!.year;
  const marks = years.filter((v) => v.year % 25 === 0).map((v) => v.year);
  return (
    <figure className="m-0">
      <div className="flex gap-2">
        <div className="relative w-12 shrink-0 text-right text-xs text-muted" aria-hidden="true">
          {[-0.5, 0, 0.5, 1].map((v) => (
            <span key={v} className="absolute right-0 -translate-y-1/2" style={{ top: `${(y(v) / H) * 100}%` }}>
              {v > 0 ? '+' : v < 0 ? '−' : ''}
              {locale === 'en' ? Math.abs(v).toFixed(1) : f.num(Math.abs(v), 1)}°
            </span>
          ))}
        </div>
        <div
          className="paper relative h-72 flex-1 overflow-hidden"
          role="img"
          aria-label={m.tempChartLabel}
        >
          <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="absolute inset-0 h-full w-full" aria-hidden="true">
            {years.map((v, i) => (
              <rect
                key={v.year}
                x={i * bw + bw * 0.12}
                width={bw * 0.76}
                y={Math.min(y(v.anomalyC), y(0))}
                height={Math.max(0.5, Math.abs(y(v.anomalyC) - y(0)))}
                fill={v.anomalyC >= 0 ? 'var(--color-trace)' : '#2d3f57'}
              />
            ))}
            <line x1="0" x2={W} y1={y(0)} y2={y(0)} stroke="#0a1020" strokeWidth="2" vectorEffect="non-scaling-stroke" />
          </svg>
        </div>
      </div>
      <div className="relative ml-14 mt-2 h-5 text-xs text-muted" aria-hidden="true">
        {marks.map((m) => (
          <span key={m} className="absolute -translate-x-1/2" style={{ left: `${(((m - first + 0.5) * bw) / W) * 100}%` }}>
            {m}
          </span>
        ))}
      </div>
      <figcaption className="ml-14 mt-3 flex flex-wrap gap-x-6 gap-y-1 text-sm text-muted">
        <span className="inline-flex items-center gap-2">
          <span className="inline-block h-3 w-3 bg-trace" aria-hidden="true" /> {m.warmer}
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="inline-block h-3 w-3 bg-[#2d3f57]" aria-hidden="true" /> {m.cooler}
        </span>
      </figcaption>
    </figure>
  );
}

export default function ClimatePage() {
  const { locale, f } = useI18n();
  const m = CLIMATE_MESSAGES[locale];
  const en = locale === 'en';
  usePageTitle(m.metaTitle);
  const fx = (v: number, d: number) => (en ? v.toFixed(d) : f.num(v, d));
  const signedC = (v: number) => m.signedC(fx(Math.abs(v), 2), v >= 0);
  const monthName = (mo: number) =>
    en ? MONTHS[mo - 1]! : new Intl.DateTimeFormat(LOCALES[locale].intl, { month: 'long', timeZone: 'UTC' }).format(Date.UTC(2001, mo - 1, 15));
  const co2 = usePolled(
    useCallback((s: AbortSignal) => fetchCo2(s, CLIMATE_CO2_URL), []),
    6 * 3_600_000,
    'the CO2 record',
  );
  const temp = usePolled(
    useCallback((s: AbortSignal) => fetchGlobalTemperature(s, CLIMATE_TEMP_URL), []),
    6 * 3_600_000,
    'the temperature record',
  );
  const yoy = useMemo(() => (co2.data ? co2YearOnYear(co2.data.months) : null), [co2.data]);
  const top = useMemo(() => (temp.data ? warmestYears(temp.data.years, 10) : []), [temp.data]);
  const lastYear = temp.data?.years.at(-1);
  const recent = temp.data && lastYear ? decadeMean(temp.data.years, lastYear.year - 9, lastYear.year) : null;
  const early = temp.data ? decadeMean(temp.data.years, 1880, 1909) : null;
  const co2Rows = useMemo(() => (co2.data ? co2.data.months.map((m) => ({ year: m.year, month: m.month, value: m.ppm })) : []), [co2.data]);
  const yearly = useMemo(() => completeYears(co2Rows), [co2Rows]);
  const co2Decades = useMemo(() => decadeRises(yearly), [yearly]);
  const co2Change = useMemo(() => sameMonthChanges(co2Rows), [co2Rows]);

  return (
    <div>
      <PageHeader
        crumbs={[{ label: m.home, to: en ? '/' : `/${locale}` }, { label: m.crumb }]}
        title={m.title}
        lede={m.lede}
      />

      <section aria-labelledby="co2-heading">
        <h2 id="co2-heading" className="text-3xl">
          {m.co2Heading}
        </h2>
        {co2.loading && <LoadingBlock className="mt-4" label={m.co2Loading} />}
        {!co2.data && co2.error && !co2.loading && (
          <div className="mt-4">
            <ErrorState title={m.co2Unavailable} message={m.retry ?? co2.error.message} onRetry={co2.refresh} />
          </div>
        )}
        {co2.data && yoy && (
          <>
            <p
              className="mt-4 max-w-4xl border-l-4 border-trace-soft pl-6 font-display text-2xl leading-snug sm:text-3xl"
              style={{ fontWeight: 420 }}
            >
              {m.co2Lead({
                month: monthName(yoy.latest.month),
                year: yoy.latest.year,
                ppm: fx(yoy.latest.ppm, 1),
                change: fx(yoy.changePpm, 1),
                first: fx(co2.data.months[0]!.ppm, 0),
                firstYear: co2.data.months[0]!.year,
              })}
            </p>
            <dl className="mt-6 grid max-w-4xl gap-x-10 gap-y-4 sm:grid-cols-3">
              <div className="border-t border-border pt-3">
                <dt className="text-sm text-muted">{m.vsPre}</dt>
                <dd className="mt-1 font-display text-2xl">
                  {m.higher(
                    en
                      ? String(Math.round(((yoy.latest.ppm - PREINDUSTRIAL_CO2_PPM) / PREINDUSTRIAL_CO2_PPM) * 100))
                      : f.pct((yoy.latest.ppm - PREINDUSTRIAL_CO2_PPM) / PREINDUSTRIAL_CO2_PPM),
                  )}
                </dd>
                <dd className="text-sm text-muted">{m.preNote(f.int(PREINDUSTRIAL_CO2_PPM))}</dd>
              </div>
              {co2Change?.tenYears != null && (
                <div className="border-t border-border pt-3">
                  <dt className="text-sm text-muted">{m.tenYears}</dt>
                  <dd className="mt-1 font-display text-2xl">+{fx(co2Change.tenYears, 1)} ppm</dd>
                  <dd className="text-sm text-muted">{m.since(monthName(yoy.latest.month), yoy.latest.year - 10)}</dd>
                </div>
              )}
              {co2Decades.length > 0 && (
                <div className="border-t border-border pt-3">
                  <dt className="text-sm text-muted">{m.perYear}</dt>
                  <dd className="mt-1 font-display text-2xl">{m.inDecade(fx(co2Decades.at(-1)!.meanRise, 1), co2Decades.at(-1)!.decade)}</dd>
                  <dd className="text-sm text-muted">{m.against(fx(co2Decades[0]!.meanRise, 1), co2Decades[0]!.decade)}</dd>
                </div>
              )}
            </dl>
            <div className="mt-8">
              <Co2Chart months={co2.data.months} />
            </div>
            {co2Decades.length > 1 && (
              <div className="mt-6">
                <h3 className="text-xl">{m.byDecade}</h3>
                <ul className="mt-2 max-w-md space-y-1 tabular-nums">
                  {co2Decades.map((d) => (
                    <li key={d.decade} className="flex justify-between border-b border-border py-1">
                      <span>{m.decadeRow(d.decade, d.partial, d.years)}</span>
                      <span>{m.aYear(fx(d.meanRise, 2))}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            <details className="mt-4">
              <summary className="cursor-pointer text-accent">{m.showYearly}</summary>
              <div
                className="mt-3 max-h-80 overflow-auto rounded-md border border-border"
                role="region"
                aria-label={m.yearlyRegion}
                tabIndex={0}
              >
                <table className="w-full text-left text-sm">
                  <caption className="sr-only">{m.yearlyCaption}</caption>
                  <thead className="sticky top-0 bg-surface-2 text-muted">
                    <tr>
                      <th scope="col" className="px-3 py-2 font-medium">
                        {m.colYear}
                      </th>
                      <th scope="col" className="px-3 py-2 font-medium">
                        {m.colAverage}
                      </th>
                      <th scope="col" className="px-3 py-2 font-medium">
                        {m.colRise}
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {[...yearly].reverse().map((r) => (
                      <tr key={r.year} className="border-t border-border">
                        <td className="px-3 py-1.5 tabular-nums">{r.year}</td>
                        <td className="px-3 py-1.5 tabular-nums">{fx(r.mean, 2)}</td>
                        <td className="px-3 py-1.5 tabular-nums">{r.rise === null ? '–' : `${r.rise >= 0 ? '+' : '−'}${fx(Math.abs(r.rise), 2)}`}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </details>
          </>
        )}
      </section>

      <section aria-labelledby="temp-heading" className="mt-16">
        <h2 id="temp-heading" className="text-3xl">
          {m.tempHeading}
        </h2>
        {temp.loading && <LoadingBlock className="mt-4" label={m.tempLoading} />}
        {!temp.data && temp.error && !temp.loading && (
          <div className="mt-4">
            <ErrorState title={m.tempUnavailable} message={m.retry ?? temp.error.message} onRetry={temp.refresh} />
          </div>
        )}
        {temp.data && top[0] && (
          <>
            <p
              className="mt-4 max-w-4xl border-l-4 border-trace-soft pl-6 font-display text-2xl leading-snug sm:text-3xl"
              style={{ fontWeight: 420 }}
            >
              {m.warmest(top[0].year, fx(top[0].anomalyC, 2))}
              {recent !== null && early !== null && lastYear && m.decades(signedC(recent), signedC(early))}
            </p>
            <div className="mt-8">
              <TempChart years={temp.data.years} />
            </div>
            <p className="mt-4 text-muted">
              {m.topTen(
                top
                  .map((v) => v.year)
                  .sort((a, b) => b - a)
                  .join(', '),
              )}
            </p>
            <details className="mt-4">
              <summary className="cursor-pointer text-accent">{m.showEvery}</summary>
              <div
                className="mt-3 max-h-80 overflow-auto rounded-md border border-border"
                role="region"
                aria-label={m.everyRegion}
                tabIndex={0}
              >
                <table className="w-full text-left text-sm">
                  <caption className="sr-only">{m.everyCaption}</caption>
                  <thead className="sticky top-0 bg-surface-2 text-muted">
                    <tr>
                      <th scope="col" className="px-3 py-2 font-medium">
                        {m.colYear}
                      </th>
                      <th scope="col" className="px-3 py-2 font-medium">
                        {m.colDiff}
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {[...temp.data.years].reverse().map((v) => (
                      <tr key={v.year} className="border-t border-border">
                        <td className="px-3 py-1.5 tabular-nums">{v.year}</td>
                        <td className="px-3 py-1.5 tabular-nums">
                          {v.anomalyC > 0 ? '+' : v.anomalyC < 0 ? '−' : ''}
                          {fx(Math.abs(v.anomalyC), 2)}&nbsp;°C
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </details>
          </>
        )}
      </section>

      <section aria-labelledby="ice-heading" className="mt-16">
        <h2 id="ice-heading" className="text-3xl">
          {m.iceHeading}
        </h2>
        <p className="mt-2 max-w-3xl text-muted">{m.iceIntro}</p>
        <SeaIce />
      </section>

      <section aria-labelledby="more-heading" className="mt-16">
        <h2 id="more-heading" className="text-3xl">
          {m.moreHeading}
        </h2>
        <ul className="mt-4 grid max-w-4xl gap-x-10 gap-y-3 sm:grid-cols-2">
          {m.more.map((t) => (
            <li key={t}>{richText(t)}</li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="read-heading" className="mt-16">
        <h2 id="read-heading" className="text-3xl">
          {m.readHeading}
        </h2>
        <dl className="mt-6 grid gap-x-10 gap-y-8 sm:grid-cols-2">
          {m.read.map(([term, text]) => (
            <div key={term} className="border-t border-border pt-4">
              <dt className="font-display text-xl">{term}</dt>
              <dd className="mt-1 text-muted">{text}</dd>
            </div>
          ))}
        </dl>
      </section>

      <p className="mt-12 max-w-3xl text-sm text-muted">
        {m.dataLabel}{' '}
        <a href="https://gml.noaa.gov/ccgg/trends/" target="_blank" rel="noreferrer" className="inline-flex items-center gap-1">
          {m.sources[0]} <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          <span className="sr-only">{m.newTab}</span>
        </a>
        {m.sources[1]}
        <a
          href="https://www.ncei.noaa.gov/access/monitoring/climate-at-a-glance/"
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1"
        >
          {m.sources[2]} <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          <span className="sr-only">{m.newTab}</span>
        </a>
        {m.and}
        <a href="https://nsidc.org/data/g02135" target="_blank" rel="noreferrer" className="inline-flex items-center gap-1">
          {m.sources[3]} <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          <span className="sr-only">{m.newTab}</span>
        </a>
        {m.sources[4]}
        {m.sources[5]}
      </p>
      <LocaleNote />
    </div>
  );
}
