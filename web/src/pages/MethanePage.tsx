import { useCallback, useMemo } from 'react';
import { PageHeader } from '../components/PageHeader';
import { ErrorState, LoadingBlock } from '../components/States';
import { usePageTitle } from '../hooks/usePageTitle';
import { usePolled } from '../hooks/usePolled';
import { parseGmlMonthly, PREINDUSTRIAL_CH4_PPB, yearlyGrowth, type GasMonth } from '../lib/batch12';
import { decadeRises, sameMonthChanges } from '../lib/climateRecords';
import { CLIMATE_CH4_URL } from '../lib/config';
import { useI18n } from '../i18n/useLocale';
import { LocaleNote } from '../i18n/LocaleNote';
import { METHANE_MESSAGES, type MethaneMessages } from '../i18n/messages/methane';
import { Rich, T06Faq, t06Crumbs } from '../i18n/batches/t06Ui';

async function load(signal: AbortSignal, t: MethaneMessages): Promise<GasMonth[]> {
  const r = await fetch(CLIMATE_CH4_URL, { signal });
  if (!r.ok) throw new Error(t.httpError(r.status));
  const m = parseGmlMonthly(await r.text());
  if (m.length < 24) throw new Error(t.badFile);
  return m;
}

function Chart({ months, t }: { months: GasMonth[]; t: MethaneMessages }) {
  const W = 760, H = 300, L = 48, R = 12, T = 12, B = 28;
  const x0 = months[0]!.year + (months[0]!.month - 1) / 12;
  const x1 = months[months.length - 1]!.year + (months[months.length - 1]!.month - 1) / 12;
  const lo = Math.floor(Math.min(...months.map((m) => m.value)) / 50) * 50;
  const hi = Math.ceil(Math.max(...months.map((m) => m.value)) / 50) * 50;
  const X = (t: number) => L + ((t - x0) / (x1 - x0)) * (W - L - R);
  const Y = (v: number) => T + (1 - (v - lo) / (hi - lo)) * (H - T - B);
  const path = (k: 'value' | 'trend') => months.map((m, i) => `${i ? 'L' : 'M'}${X(m.year + (m.month - 1) / 12).toFixed(1)},${Y(m[k]).toFixed(1)}`).join('');
  const ticks: number[] = [];
  for (let v = lo; v <= hi; v += 50) ticks.push(v);
  const years: number[] = [];
  for (let y = Math.ceil(x0 / 10) * 10; y <= x1; y += 10) years.push(y);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label={t.chartLabel(months[0]!.value, months[0]!.year, months[months.length - 1]!.value, months[months.length - 1]!.year)}>
      {ticks.map((v) => (
        <g key={v}>
          <line x1={L} x2={W - R} y1={Y(v)} y2={Y(v)} className="stroke-border" strokeWidth="1" />
          <text x={L - 6} y={Y(v) + 4} textAnchor="end" fontSize="11" className="fill-muted">{v}</text>
        </g>
      ))}
      {years.map((y) => (
        <text key={y} x={X(y)} y={H - 8} textAnchor="middle" fontSize="11" className="fill-muted">{y}</text>
      ))}
      <path d={path('value')} fill="none" className="stroke-trace-soft" strokeWidth="1" opacity="0.8" />
      <path d={path('trend')} fill="none" className="stroke-text" strokeWidth="2" />
    </svg>
  );
}

/** One bar per year: how much the yearly average rose on the year before, the measure NOAA uses for methane's growth rate. */
function RiseChart({ rows, t }: { rows: { year: number; rise: number }[]; t: MethaneMessages }) {
  const W = 760, H = 220, L = 40, R = 8, T = 10, B = 26;
  const hi = Math.max(5, Math.ceil(Math.max(...rows.map((r) => r.rise)) / 5) * 5);
  const lo = Math.min(0, Math.floor(Math.min(...rows.map((r) => r.rise)) / 5) * 5);
  const bw = (W - L - R) / rows.length;
  const Y = (v: number) => T + ((hi - v) / (hi - lo)) * (H - T - B);
  const ticks: number[] = [];
  for (let v = lo; v <= hi; v += 5) ticks.push(v);
  const max = rows.reduce((a, b) => (b.rise > a.rise ? b : a));
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label={t.riseLabel(rows[0]!.year, rows.at(-1)!.year, max.rise, max.year)}>
      {ticks.map((v) => (
        <g key={v}>
          <line x1={L} x2={W - R} y1={Y(v)} y2={Y(v)} className="stroke-border" strokeWidth={v === 0 ? 1.5 : 1} />
          <text x={L - 6} y={Y(v) + 4} textAnchor="end" fontSize="11" className="fill-muted">{v}</text>
        </g>
      ))}
      {rows.map((r, i) => (
        <rect key={r.year} x={L + i * bw + 1} width={Math.max(1, bw - 2)} y={Math.min(Y(0), Y(r.rise))} height={Math.max(1, Math.abs(Y(r.rise) - Y(0)))} className={r.year === max.year ? 'fill-warn' : 'fill-trace'}>
          <title>{`${r.year}: ${t.signed(r.rise)} ppb`}</title>
        </rect>
      ))}
      {rows.filter((r) => r.year % 10 === 0).map((r) => (
        <text key={r.year} x={L + rows.indexOf(r) * bw + bw / 2} y={H - 8} textAnchor="middle" fontSize="11" className="fill-muted">{r.year}</text>
      ))}
    </svg>
  );
}

export default function MethanePage() {
  const { locale } = useI18n();
  const t = METHANE_MESSAGES[locale];
  usePageTitle(t.metaTitle);
  const q = usePolled(useCallback((s: AbortSignal) => load(s, t), [t]), 24 * 3_600_000, 'methane record');
  const months = q.data;
  const growth = useMemo(() => (months ? yearlyGrowth(months) : []), [months]);
  const last = months?.[months.length - 1];
  const lastYear = growth[growth.length - 1];
  const recent = growth.filter((g) => g.rise !== null).slice(-12).reverse();
  const rises = growth.filter((g): g is { year: number; mean: number; rise: number } => g.rise !== null);
  const decades = useMemo(() => decadeRises(growth), [growth]);
  const change = useMemo(() => (months ? sameMonthChanges(months.map((m) => ({ year: m.year, month: m.month, value: m.value }))) : null), [months]);
  const fastest = growth.filter((g) => g.rise !== null).reduce<(typeof growth)[number] | null>((a, b) => (!a || b.rise! > a.rise! ? b : a), null);

  return (
    <div>
      <PageHeader
        crumbs={t06Crumbs(locale, [{ label: 'Home', to: '/' }, { label: 'Climate', to: '/climate' }, { label: 'Methane' }], t.crumb)}
        title={t.title}
        lede={t.lede}
      />

      {q.loading && !months && <LoadingBlock label={t.loading} />}
      {q.error && !months &&
        (locale === 'en' ? (
          <ErrorState title={t.unavailable} message={q.error.message} onRetry={q.refresh} />
        ) : (
          <ErrorState title={t.unavailable} message={t.failed}>
            <button
              type="button"
              onClick={q.refresh}
              className="mt-3 inline-flex items-center gap-2 rounded-lg border border-border bg-surface-2 px-3 py-2 text-sm font-medium hover:border-accent"
            >
              {t.retry}
            </button>
          </ErrorState>
        ))}

      {months && last && (
        <>
          <section aria-labelledby="sum-heading" className="mt-8 border-l-4 border-trace bg-surface px-5 py-5">
            <h2 id="sum-heading" className="text-2xl">
              {t.headline(last.value, last.year, last.month)}
            </h2>
            <p className="mt-2">
              {t.versus(
                last.value / PREINDUSTRIAL_CH4_PPB,
                PREINDUSTRIAL_CH4_PPB,
                lastYear?.rise != null ? { year: lastYear.year, rise: lastYear.rise } : null,
                fastest && fastest.rise != null ? { year: fastest.year, rise: fastest.rise } : null,
              )}
            </p>
            {change && (change.oneYear !== null || change.tenYears !== null) && (
              <p className="mt-2">
                {t.sameMonth(
                  change.oneYear !== null ? { v: change.oneYear, year: last.year - 1, month: last.month } : null,
                  change.tenYears !== null ? { v: change.tenYears, year: last.year - 10, month: last.month } : null,
                )}
              </p>
            )}
          </section>

          <figure className="mt-8">
            <Chart months={months} t={t} />
            <figcaption className="mt-2 text-sm text-muted">{t.chartCaption(months[0]!.year, last.year)}</figcaption>
          </figure>

          <section aria-labelledby="rise-heading" className="mt-10">
            <h2 id="rise-heading" className="text-2xl">
              {t.riseHeading}
            </h2>
            <p className="mt-2 max-w-prose">{t.riseIntro}</p>
            {rises.length > 2 && (
              <figure className="mt-4">
                <RiseChart rows={rises} t={t} />
                <figcaption className="mt-2 text-sm text-muted">{t.riseCaption}</figcaption>
              </figure>
            )}
            {decades.length > 0 && (
              <>
                <h3 className="mt-6 text-xl">{t.decadeHeading}</h3>
                <ul className="mt-2 max-w-md space-y-1 tabular-nums">
                  {decades.map((d) => (
                    <li key={d.decade} className="flex justify-between border-b border-border py-1">
                      <span>{t.decade(d.decade, d.partial, d.years)}</span>
                      <span>{t.perYear(d.meanRise)}</span>
                    </li>
                  ))}
                </ul>
              </>
            )}
            <h3 className="mt-6 text-xl">{t.lastYears(recent.length)}</h3>
            <YearTable rows={recent} label={t.tableLast} t={t} />
            <details className="mt-4">
              <summary className="cursor-pointer text-accent">{t.showAll(rises[0]?.year ?? growth[0]?.year ?? 1983)}</summary>
              <YearTable rows={[...rises].reverse()} label={t.tableAll} t={t} />
            </details>
          </section>
        </>
      )}

      <section className="mt-12 max-w-prose">
        <h2 className="text-2xl">{t.whyHeading}</h2>
        <p className="mt-3">{t.why1}</p>
        <p className="mt-3">
          <Rich text={t.why2} />
        </p>
        <p className="mt-4 text-sm text-muted">{t.credit}</p>
      </section>
      <T06Faq locale={locale} items={t.faq} />
      <LocaleNote />
    </div>
  );
}

function YearTable({ rows, label, t }: { rows: { year: number; mean: number; rise: number | null }[]; label: string; t: MethaneMessages }) {
  return (
    <div className="mt-3 max-h-96 max-w-md overflow-auto" tabIndex={0} role="region" aria-label={label}>
      <table className="w-full text-left text-sm tabular-nums">
        <thead>
          <tr className="border-b border-border">
            <th scope="col" className="py-2 pr-4">{t.cols.year}</th>
            <th scope="col" className="py-2 pr-4">{t.cols.mean}</th>
            <th scope="col" className="py-2">{t.cols.rise}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((g) => (
            <tr key={g.year} className="border-b border-border">
              <th scope="row" className="py-1.5 pr-4 font-normal">{g.year}</th>
              <td className="py-1.5 pr-4">{t.n1(g.mean)}</td>
              <td className="py-1.5">{g.rise === null ? '–' : t.signed(g.rise)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
