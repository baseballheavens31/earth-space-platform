import { useCallback, useMemo } from 'react';
import { DataFreshness } from '../components/DataFreshness';
import { PageHeader } from '../components/PageHeader';
import { LoadingBlock } from '../components/States';
import { usePageTitle } from '../hooks/usePageTitle';
import { usePolled } from '../hooks/usePolled';
import { fetchCached } from '../lib/cache';
import { meltSeasonSummary } from '../lib/climateRecords';
import { doyToDate, meltTotal, parseMelt, peak } from '../lib/serverCopies';

import { LOCALES } from '../i18n/locales';
import { LocaleNote } from '../i18n/LocaleNote';
import { useI18n } from '../i18n/useLocale';
import { GREENLAND_MESSAGES } from '../i18n/messages/greenlandMelt';
import { LocalError, LocalFaq, Rich, SourceLine } from '../i18n/batches/t04-shared';

const MEDIAN = '1981–2010 median';
const RECORD = '2012 (record)';

export default function GreenlandMeltPage() {
  const { locale, f } = useI18n();
  const t = GREENLAND_MESSAGES[locale];
  const dayFmt = useMemo(() => new Intl.DateTimeFormat(LOCALES[locale].intl, { month: 'long', day: 'numeric', timeZone: 'UTC' }), [locale]);
  const monthFmt = useMemo(() => new Intl.DateTimeFormat(LOCALES[locale].intl, { month: 'short', timeZone: 'UTC' }), [locale]);
  const label = (l: string) => (l === MEDIAN ? t.median : l === RECORD ? t.record2012 : l);
  usePageTitle(t.metaTitle);
  const q = usePolled(useCallback((s: AbortSignal) => fetchCached('nsidc-greenland-melt', s), []), 6 * 3_600_000, 'Greenland melt data');
  const m = useMemo(() => (q.data ? parseMelt(q.data.body) : null), [q.data]);
  const years = m ? Object.keys(m.years).map(Number).sort((a, b) => a - b) : [];
  const cur = years[years.length - 1];
  const prev = years.filter((y) => y !== 2012 && y !== cur).pop();
  const curSeries = cur !== undefined && m ? m.years[String(cur)] ?? [] : [];
  const curPeak = peak(curSeries);
  const lastDoy = curSeries.length ? curSeries[curSeries.length - 1]![0] : 0;
  const thisYear = new Date().getUTCFullYear();
  // A season is over once it reaches late October, or when NSIDC has not published a newer year.
  const complete = lastDoy >= 300 || (cur !== undefined && cur < thisYear);
  const ratio = m && curSeries.length ? meltTotal(curSeries) / meltTotal(m.median.filter(([d]) => d <= lastDoy)) : null;

  const compare = m && cur !== undefined
    ? ([
        [String(cur), curSeries],
        ...(prev !== undefined ? [[String(prev), m.years[String(prev)] ?? []]] : []),
        [RECORD, m.years['2012'] ?? []],
        [MEDIAN, m.median],
      ] as [string, [number, number][]][])
        .map(([label, series]) => ({ label, s: meltSeasonSummary(series, m.median, m.iceSheetKm2), year: label === MEDIAN ? 2001 : Number(label.slice(0, 4)) }))
        .filter((r) => r.s)
    : [];

  const W = 760, H = 300, L = 56, R = 12, T = 12, B = 30;
  const maxKm2 = m ? Math.max(...Object.values(m.years).flat().map(([, v]) => v), ...m.median.map(([, v]) => v)) : 1;
  const X = (doy: number) => L + ((doy - 91) / (304 - 91)) * (W - L - R);
  const Y = (v: number) => T + (1 - v / maxKm2) * (H - T - B);
  const path = (s: [number, number][]) => s.map(([d, v], i) => `${i ? 'L' : 'M'}${X(d).toFixed(1)},${Y(v).toFixed(1)}`).join('');
  const lines = m && cur !== undefined
    ? ([
        ['median', MEDIAN, m.median, 'stroke-muted', 2, '5 4'],
        ['2012', RECORD, m.years['2012'] ?? [], 'stroke-warn', 1.5, undefined],
        ...(prev !== undefined ? [[String(prev), String(prev), m.years[String(prev)] ?? [], 'stroke-accent', 1.5, undefined]] : []),
        [String(cur), String(cur), curSeries, 'stroke-trace', 2.5, undefined],
      ] as [string, string, [number, number][], string, number, string | undefined][])
    : [];

  return (
    <div>
      <PageHeader
        crumbs={
          locale === 'en'
            ? [{ label: t.home, to: '/' }, { label: t.crumbParent, to: '/climate' }, { label: t.crumb }]
            : [{ label: t.home, to: LOCALES[locale].prefix }, { label: t.crumb }]
        }
        title={t.title}
        lede={t.lede}
      />
      {q.loading && !q.data && <LoadingBlock label={t.loading} />}
      {q.error && !q.data && <LocalError locale={locale} title={t.unavailable} message={q.error.message} onRetry={q.refresh} />}
      {m && cur !== undefined && (
        <>
          <section aria-labelledby="sum-heading" className="mt-8 border-l-4 border-trace bg-surface px-5 py-5">
            <h2 id="sum-heading" className="text-2xl">
              {ratio !== null ? t.share(cur, f.int(Math.round(ratio * 100)), complete) : t.season(cur)}
            </h2>
            <p className="mt-2">
              {curPeak ? t.peak(dayFmt.format(doyToDate(cur, curPeak.doy)), f.int(Math.round(curPeak.km2)), f.int(Math.round((curPeak.km2 / m.iceSheetKm2) * 100))) : ''}
              {t.july2012}
            </p>
            {cur < thisYear && <p className="mt-2">{t.notYet(thisYear, cur, lastDoy < 300 ? dayFmt.format(doyToDate(cur, lastDoy)) : null)}</p>}
            {q.data &&
              (locale === 'en' ? (
                <DataFreshness fetchedAt={q.data.fetchedAt} generatedAt={null} sourceName="NSIDC" copyStaleAfterMinutes={4 * 24 * 60} />
              ) : (
                <SourceLine locale={locale} fetchedAt={q.data.fetchedAt} sourceName="NSIDC" day={(d) => f.day(d)} />
              ))}
          </section>
          <figure className="mt-8">
            <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label={t.chartAria(locale === 'en' ? `${cur}, ${prev ?? ''}` : prev !== undefined ? `${cur}, ${prev}` : String(cur))}>
              {[0, 0.25, 0.5, 0.75, 1].map((frac) => (
                <g key={frac}>
                  <line x1={L} x2={W - R} y1={Y(maxKm2 * frac)} y2={Y(maxKm2 * frac)} className="stroke-border" strokeWidth="1" />
                  <text x={L - 6} y={Y(maxKm2 * frac) + 4} textAnchor="end" fontSize="11" className="fill-muted">{t.thousands(f.int(Math.round((maxKm2 * frac) / 1000)))}</text>
                </g>
              ))}
              {[['Apr', 91], ['May', 121], ['Jun', 152], ['Jul', 182], ['Aug', 213], ['Sep', 244], ['Oct', 274]].map(([mo, d], i) => (
                <text key={mo} x={X(Number(d))} y={H - 8} fontSize="11" className="fill-muted">{locale === 'en' ? mo : monthFmt.format(new Date(Date.UTC(2001, 3 + i, 15)))}</text>
              ))}
              {lines.map(([k, , s, cls, w, dash]) => <path key={k} d={path(s)} fill="none" className={cls} strokeWidth={w} strokeDasharray={dash} />)}
            </svg>
            <figcaption className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm">
              {lines.map(([k, lbl, , cls, , dash]) => (
                <span key={k} className="flex items-center gap-1.5">
                  <svg width="22" height="6" aria-hidden="true"><line x1="0" x2="22" y1="3" y2="3" className={cls} strokeWidth="3" strokeDasharray={dash} /></svg>
                  {label(lbl)}
                </span>
              ))}
              <span className="text-muted">{t.unit}</span>
            </figcaption>
          </figure>
          {compare.length > 1 && (
            <section aria-labelledby="cmp-heading" className="mt-10">
              <h2 id="cmp-heading" className="text-2xl">{t.cmpHeading}</h2>
              <p className="mt-2 max-w-prose text-muted">{t.cmpText(complete ? null : dayFmt.format(doyToDate(cur, lastDoy)))}</p>
              <div className="mt-3 max-w-3xl overflow-x-auto" tabIndex={0} role="region" aria-label={t.cmpAria}>
                <table className="w-full text-left text-sm tabular-nums">
                  <thead>
                    <tr className="border-b border-border">
                      <th scope="col" className="py-2 pr-4">{t.cols.season}</th>
                      <th scope="col" className="py-2 pr-4">{t.cols.total}</th>
                      <th scope="col" className="py-2 pr-4">{t.cols.peak}</th>
                      <th scope="col" className="py-2 pr-4">{t.cols.share}</th>
                      <th scope="col" className="py-2">{t.cols.days}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {compare.map(({ label: lbl, s, year }) => (
                      <tr key={lbl} className="border-b border-border">
                        <th scope="row" className="py-1.5 pr-4 font-normal">{label(lbl)}</th>
                        <td className="py-1.5 pr-4">{s!.totalVsMedian === null ? '–' : f.pct(Math.round(s!.totalVsMedian * 100) / 100)}</td>
                        <td className="py-1.5 pr-4">{dayFmt.format(doyToDate(year, s!.peakDoy))}, {f.int(Math.round(s!.peakKm2))} km²</td>
                        <td className="py-1.5 pr-4">{f.pct(Math.round(s!.peakShare * 100) / 100)}</td>
                        <td className="py-1.5">{f.int(s!.daysOverTenth)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}
        </>
      )}
      <section className="mt-12 max-w-prose">
        <h2 className="text-2xl">{t.whyHeading}</h2>
        <p className="mt-3">
          <Rich text={t.why} locale={locale} />
        </p>
        <p className="mt-4 text-sm text-muted">{t.credit}</p>
      </section>
      <LocalFaq locale={locale} items={t.faq} />
      <LocaleNote />
    </div>
  );
}
