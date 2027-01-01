import { useCallback, useMemo } from 'react';
import { ProviderError } from '@esi/core';
import { PageHeader } from '../components/PageHeader';
import { LoadingBlock } from '../components/States';
import { usePageTitle } from '../hooks/usePageTitle';
import { usePolled } from '../hooks/usePolled';
import { cycleSummary, CYCLE25_START, parseObservedCycle, parsePredictedCycle, type CycleMonth, type CyclePrediction } from '../lib/batch4';
import { SWPC_BASE } from '../lib/config';
import { compareCycles, peakStatus, type CycleCurve } from '../lib/cycleCompare';
import { useI18n } from '../i18n/useLocale';
import { LocaleNote } from '../i18n/LocaleNote';
import type { Locale } from '../i18n/locales';
import { SOLAR_CYCLE_MESSAGES, type SolarCycleMessages } from '../i18n/messages/solarCycle';
import { monthYear, UI } from '../i18n/messages/t10Shared';
import { LocalError, TwinLink, twinOr } from '../i18n/batches/t10Ui';

const CYCLE_COLORS: Record<number, string> = { 21: '#9aa5b8', 22: '#6b8fbf', 23: '#2f6db3', 24: '#e0a63a', 25: '#c0271a' };

function CompareChart({ cycles, m }: { cycles: CycleCurve[]; m: SolarCycleMessages }) {
  const shown = cycles.filter((c) => c.points.length > 0);
  const W = 800;
  const H = 240;
  const K = 150;
  const max = Math.max(50, ...shown.flatMap((c) => c.points.map((p) => p.v)));
  const x = (k: number) => (k / K) * W;
  const y = (v: number) => H - (v / max) * (H - 10);
  return (
    <figure className="mt-4">
      <svg
        viewBox={`0 0 ${W} ${H + 24}`}
        className="w-full"
        role="img"
        aria-label={m.compareAria(shown.map((c) => c.n).join(', '))}
      >
        {shown.map((c) => (
          <path
            key={c.n}
            d={c.points
              .filter((p) => p.k <= K)
              .map((p, i) => `${i ? 'L' : 'M'}${x(p.k).toFixed(1)},${y(p.v).toFixed(1)}`)
              .join('')}
            fill="none"
            stroke={CYCLE_COLORS[c.n]}
            strokeWidth={c.n === 25 ? 3.5 : 2}
          />
        ))}
        <line x1="0" x2={W} y1={H} y2={H} className="stroke-border" />
        {[0, 2, 4, 6, 8, 10, 12].map((yr) => (
          <text key={yr} x={x(yr * 12)} y={H + 18} textAnchor={yr === 0 ? 'start' : 'middle'} className="fill-muted text-[13px]">
            {yr === 0 ? m.start : m.years(yr)}
          </text>
        ))}
      </svg>
      <figcaption className="mt-1 flex flex-wrap gap-x-5 gap-y-1 text-sm text-muted">
        {shown.map((c) => (
          <span key={c.n} className="inline-flex items-center gap-1.5">
            <span className="inline-block h-1 w-5" style={{ background: CYCLE_COLORS[c.n] }} aria-hidden="true" /> {m.cycle(c.n)}
          </span>
        ))}
      </figcaption>
    </figure>
  );
}

async function getJson(path: string, signal: AbortSignal): Promise<unknown> {
  let r: Response;
  try {
    r = await fetch(`${SWPC_BASE}${path}`, { signal });
  } catch (e) {
    if ((e as Error).name === 'AbortError') throw e;
    throw new ProviderError('network', 'Could not reach the NOAA Space Weather Prediction Center.');
  }
  if (!r.ok) throw new ProviderError('http', `NOAA SWPC responded with an error (HTTP ${r.status}).`, r.status);
  return r.json();
}

const monthNameIn = (ym: string, locale: Locale) =>
  locale === 'en'
    ? new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${ym}-15T00:00:00Z`))
    : monthYear(ym, locale);

function Chart({ obs, pred, m }: { obs: CycleMonth[]; pred: CyclePrediction[]; m: SolarCycleMessages }) {
  const from = '2008-01';
  const o = obs.filter((m) => m.month >= from);
  const months = [...o.map((m) => m.month), ...pred.map((p) => p.month).filter((m) => !o.some((x) => x.month === m))];
  const W = 800,
    H = 260;
  const max = Math.max(50, ...o.map((m) => m.ssn ?? 0), ...pred.map((p) => p.high));
  const x = (m: string) => (months.indexOf(m) / Math.max(1, months.length - 1)) * W;
  const y = (v: number) => H - (v / max) * (H - 10);
  const line = (pts: [string, number | null][]) =>
    pts
      .filter((p) => p[1] !== null)
      .map((p, i) => `${i ? 'L' : 'M'}${x(p[0]).toFixed(1)},${y(p[1]!).toFixed(1)}`)
      .join('');
  const band = pred.length
    ? `M${pred.map((p) => `${x(p.month).toFixed(1)},${y(p.high).toFixed(1)}`).join('L')}L${[...pred]
        .reverse()
        .map((p) => `${x(p.month).toFixed(1)},${y(p.low).toFixed(1)}`)
        .join('L')}Z`
    : '';
  const years = months.filter((m) => m.endsWith('-01') && Number(m.slice(0, 4)) % 4 === 0);
  return (
    <figure className="mt-4">
      <svg
        viewBox={`0 0 ${W} ${H + 24}`}
        className="w-full"
        role="img"
        aria-label={m.chartAria}
      >
        <path d={line(o.map((m) => [m.month, m.ssn]))} fill="none" stroke="#e0a63a" strokeOpacity="0.55" strokeWidth="1.5" />
        <path d={line(o.map((m) => [m.month, m.smoothed]))} fill="none" stroke="#c0271a" strokeWidth="3" />
        {band && <path d={band} fill="#c0271a" fillOpacity="0.15" />}
        <path d={line(pred.map((p) => [p.month, p.predicted]))} fill="none" stroke="#c0271a" strokeDasharray="6 5" strokeWidth="2" />
        <line x1="0" x2={W} y1={H} y2={H} className="stroke-border" />
        {years.map((m) => (
          <text
            key={m}
            x={x(m)}
            y={H + 18}
            textAnchor={x(m) < 30 ? 'start' : x(m) > W - 30 ? 'end' : 'middle'}
            className="fill-muted text-[13px]"
          >
            {m.slice(0, 4)}
          </text>
        ))}
      </svg>
      <figcaption className="text-sm text-muted">{m.chartCaption}</figcaption>
    </figure>
  );
}

export default function SolarCyclePage() {
  const { locale, f } = useI18n();
  const m = SOLAR_CYCLE_MESSAGES[locale];
  const en = locale === 'en';
  usePageTitle(en ? 'Solar cycle 25 tracker: sunspots now and the forecast' : m.metaTitle);
  const monthName = (ym: string) => monthNameIn(ym, locale);
  const one = (v: number) => (en ? v.toFixed(1) : f.num(v, 1));
  const q = usePolled(
    useCallback(async (s: AbortSignal) => {
      const [o, p] = await Promise.all([
        getJson('/json/solar-cycle/observed-solar-cycle-indices.json', s),
        getJson('/json/solar-cycle/predicted-solar-cycle.json', s).catch(() => []),
      ]);
      return { obs: parseObservedCycle(o), pred: parsePredictedCycle(p) };
    }, []),
    12 * 3_600_000,
    'solar cycle',
  );
  const sum = useMemo(() => (q.data ? cycleSummary(q.data.obs) : null), [q.data]);
  const lastPredHigh = q.data?.pred.length ? q.data.pred[q.data.pred.length - 1] : null;
  const cycles = useMemo(() => (q.data ? compareCycles(q.data.obs) : []), [q.data]);
  const c25 = cycles.find((c) => c.n === 25);
  const status = c25 ? peakStatus(c25) : null;
  const flux = q.data ? ([...q.data.obs].reverse().find((m) => m.flux != null) ?? null) : null;

  return (
    <div>
      <PageHeader
        crumbs={[
          { label: m.home, to: en ? '/' : `/${locale}` },
          { label: m.parent, to: twinOr('/aurora-forecast', locale) },
          { label: m.crumb },
        ]}
        title={m.title}
        lede={m.lede}
      />

      {q.loading && !q.data && <LoadingBlock label={m.loading} />}
      {q.error && !q.data && (
        <LocalError locale={locale} title={m.unavailable} message={en ? q.error.message : UI[locale].tryLater} onRetry={q.refresh} />
      )}

      {q.data && sum && (
        <>
          <section aria-labelledby="sum-heading" className="mt-8 border-l-4 border-trace bg-surface px-5 py-5">
            <h2 id="sum-heading" className="text-2xl">
              {m.sumHeading(sum.latest ? monthName(sum.latest.month) : null, sum.latest ? Math.round(sum.latest.ssn!) : 0)}
            </h2>
            {status && c25?.peak && (
              <p className="mt-2 text-lg" id="cycle-verdict">
                {status.pastPeak
                  ? m.pastPeak(monthName(c25.peak.month), en ? `${Math.round(status.dropShare * 100)}%` : f.pct(status.dropShare))
                  : status.monthsSincePeak < 6
                    ? m.atPeak(monthName(c25.peak.month))
                    : m.maybePeak(monthName(c25.peak.month))}
              </p>
            )}
            <ul className="mt-3 list-disc pl-5">
              {sum.peak && (
                <li>
                  {m.peak[0]}
                  <strong>{one(sum.peak.smoothed!)}</strong>
                  {m.peak[1](monthName(sum.peak.month))}
                </li>
              )}
              {sum.latestSmoothed && (
                <li>{m.latest(one(sum.latestSmoothed.smoothed!), monthName(sum.latestSmoothed.month))}</li>
              )}
              <li>{m.sinceStart(one(sum.monthsIn / 12))}</li>
              {flux && (
                <li>{m.flux(monthName(flux.month), Math.round(flux.flux!))}</li>
              )}
              {lastPredHigh && (
                <li>{m.forecast(Math.round(lastPredHigh.predicted), monthName(lastPredHigh.month))}</li>
              )}
            </ul>
          </section>
          <Chart obs={q.data.obs} pred={q.data.pred} m={m} />

          {cycles.some((c) => c.n < 25 && c.points.length > 0) && (
            <section aria-labelledby="compare-heading" className="mt-12">
              <h2 id="compare-heading" className="text-2xl">
                {m.compareHeading}
              </h2>
              <p className="mt-1 max-w-3xl text-muted">{m.compareNote}</p>
              <CompareChart cycles={cycles} m={m} />
              <div className="mt-4 overflow-x-auto" tabIndex={0} role="region" aria-label={m.tableAria}>
                <table className="w-full min-w-[30rem] text-left text-sm" id="cycle-table">
                  <thead className="text-muted">
                    <tr className="border-b border-border">
                      <th scope="col" className="py-2 pr-3 font-normal">
                        {m.cols.cycle}
                      </th>
                      <th scope="col" className="py-2 pr-3 font-normal">
                        {m.cols.began}
                      </th>
                      <th scope="col" className="py-2 pr-3 font-normal">
                        {m.cols.peak}
                      </th>
                      <th scope="col" className="py-2 pr-3 font-normal">
                        {m.cols.toPeak}
                      </th>
                      <th scope="col" className="py-2 font-normal">
                        {m.cols.length}
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {cycles
                      .filter((c) => c.points.length > 0)
                      .map((c) => (
                        <tr key={c.n} className="border-b border-border/60">
                          <th scope="row" className="py-2 pr-3 text-left font-medium">
                            {c.n}
                          </th>
                          <td className="py-2 pr-3">{monthName(c.start)}</td>
                          <td className="py-2 pr-3 tabular-nums">
                            {c.peak ? m.peakIn(one(c.peak.v), monthName(c.peak.month)) : '—'}
                            {c.n === 25 && status && !status.pastPeak ? m.soFar : ''}
                          </td>
                          <td className="py-2 pr-3 tabular-nums">{c.peak ? one(c.peak.k / 12) : '—'}</td>
                          <td className="py-2 tabular-nums">{c.lengthMonths ? m.lengthYears(one(c.lengthMonths / 12)) : m.running}</td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}
        </>
      )}

      {/* True without the live data, so it is in the prerendered HTML too. */}
      <section aria-labelledby="brief-heading" className="mt-12 max-w-prose" id="cycle-brief">
        <h2 id="brief-heading" className="text-2xl">
          {m.briefHeading}
        </h2>
        <p className="mt-3">{m.brief}</p>
        <p className="mt-2 text-sm text-muted">
          {m.briefSource[0]}
          <a href="https://www.sidc.be/article/sc25-maximum-october-2024" target="_blank" rel="noreferrer">
            {m.briefSource[1]}
          </a>
          .
        </p>
      </section>

      <section className="mt-12 max-w-prose">
        <h2 className="text-2xl">{m.whatHeading}</h2>
        <p className="mt-3">{m.what1}</p>
        <p className="mt-3">{m.what2}</p>
        <p className="mt-3">
          {m.what3[0]}
          <TwinLink to="/sun-today" locale={locale}>
            {m.what3[1]}
          </TwinLink>
          {m.what3[2]}
          <TwinLink to="/aurora-forecast" locale={locale}>
            {m.what3[3]}
          </TwinLink>
          {m.what3[4]}
        </p>
        <p className="mt-3 text-sm text-muted">{m.credit(en ? CYCLE25_START.replace('-', ' ') : monthName(CYCLE25_START))}</p>
      </section>
      <LocaleNote />
    </div>
  );
}
