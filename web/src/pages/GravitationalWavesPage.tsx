import { useCallback, useMemo } from 'react';
import { DataFreshness } from '../components/DataFreshness';
import { PageHeader } from '../components/PageHeader';
import { LoadingBlock } from '../components/States';
import { usePageTitle } from '../hooks/usePageTitle';
import { usePolled } from '../hooks/usePolled';
import { fetchCached } from '../lib/cache';
import { alertsByMonth, detectorCount, GW_CATALOGS, GW_RUNS, significantByGroup } from '../lib/gwStats';
import { falseAlarmWords, parseGw } from '../lib/serverCopies';

import { LOCALES, type Locale } from '../i18n/locales';
import { LocaleNote } from '../i18n/LocaleNote';
import { useI18n } from '../i18n/useLocale';
import { GW_MESSAGES, type FarKind, type GwMessages } from '../i18n/messages/gravitationalWaves';
import { LocalError, LocalFaq, Rich, SourceLine } from '../i18n/batches/t04-shared';

const formatsFor = (locale: Locale) => {
  const intl = LOCALES[locale].intl;
  const h23 = locale === 'en' ? {} : { hourCycle: 'h23' as const };
  return {
    fmt: new Intl.DateTimeFormat(intl, { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit', timeZone: 'UTC', timeZoneName: 'short', ...h23 }),
    monthFmt: new Intl.DateTimeFormat(intl, { month: 'short', year: 'numeric', timeZone: 'UTC' }),
    dayFmt: new Intl.DateTimeFormat(intl, { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' }),
  };
};
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
/** The catalogue tables' English dates ("Sep 2015", "Nov 18, 2025", "2020 to 2021") in the page's language. */
function tableDate(s: string, m: GwMessages, f: ReturnType<typeof formatsFor>, locale: Locale): string {
  if (locale === 'en') return s;
  const range = /^(\d{4}) to (\d{4})$/.exec(s);
  if (range) return m.yearRange(range[1]!, range[2]!);
  const day = /^([A-Z][a-z]{2}) (\d{1,2}), (\d{4})$/.exec(s);
  if (day && MONTHS.includes(day[1]!)) return f.dayFmt.format(new Date(Date.UTC(Number(day[3]), MONTHS.indexOf(day[1]!), Number(day[2]))));
  const month = /^([A-Z][a-z]{2}) (\d{4})$/.exec(s);
  if (month && MONTHS.includes(month[1]!)) return f.monthFmt.format(new Date(Date.UTC(Number(month[2]), MONTHS.indexOf(month[1]!), 15)));
  return s;
}
/** falseAlarmWords() in the page's language (English keeps the shared words). */
function farWords(perYear: number, m: GwMessages, locale: Locale, withChance: boolean, num: (n: number, d: number) => string, int: (n: number) => string): string {
  if (locale === 'en') {
    const w = falseAlarmWords(perYear);
    return withChance ? w : w.replace(/ by chance$/, '');
  }
  let kind: FarKind;
  let n = '';
  if (!(perYear > 0)) kind = 'unknown';
  else {
    const every = 1 / perYear;
    if (every >= 1e6) kind = 'million';
    else if (every >= 1) {
      kind = 'years';
      n = every >= 100 ? int(Math.round(every)) : num(every, every < 10 ? 1 : 0);
    } else if (perYear / 12 >= 1) {
      kind = 'month';
      n = int(Math.round(perYear / 12));
    } else {
      kind = 'year';
      n = int(Math.round(perYear));
    }
  }
  return m.far(kind, n, withChance);
}
const detectorNames = (s: string) => s.replace(/H1/, 'LIGO Hanford').replace(/L1/, 'LIGO Livingston').replace(/V1/, 'Virgo').replace(/K1/, 'KAGRA').replace(/,/g, ', ');
const latestCatalog = GW_CATALOGS[GW_CATALOGS.length - 1]!;

export default function GravitationalWavesPage() {
  const { locale, f: nf } = useI18n();
  const m = GW_MESSAGES[locale];
  const { fmt, monthFmt, dayFmt } = useMemo(() => formatsFor(locale), [locale]);
  const dates = { fmt, monthFmt, dayFmt };
  const far = (perYear: number, withChance: boolean) => farWords(perYear, m, locale, withChance, nf.num, nf.int);
  usePageTitle(m.metaTitle);
  const q = usePolled(useCallback((s: AbortSignal) => fetchCached('gracedb-superevents', s), []), 3_600_000, 'gravitational-wave alerts');
  const all = useMemo(() => (q.data ? parseGw(q.data.body) : []), [q.data]);
  const significant = all.filter((e) => e.significant && !e.retracted);
  const latest = all[0];
  const shown = useMemo(() => all.filter((e) => !e.retracted), [all]);
  const months = useMemo(() => alertsByMonth(all).slice(-24), [all]);
  const maxM = Math.max(1, ...months.map((m) => m.significant + m.low));
  const kinds = significantByGroup(all);
  const daysSince = latest ? Math.floor((Date.now() - latest.time.getTime()) / 86_400_000) : 0;

  return (
    <div>
      <PageHeader
        crumbs={
          locale === 'en'
            ? [{ label: m.home, to: '/' }, { label: m.crumbParent, to: '/planetary-positions' }, { label: m.crumb }]
            : [{ label: m.home, to: LOCALES[locale].prefix }, { label: m.crumb }]
        }
        title={m.title}
        lede={m.lede}
      />
      {q.loading && !q.data && <LoadingBlock label={m.loading} />}
      {q.error && !q.data && <LocalError locale={locale} title={m.unavailable} message={q.error.message} onRetry={q.refresh} />}
      {latest && (
        <>
          <section aria-labelledby="sum-heading" className="mt-8 border-l-4 border-trace bg-surface px-5 py-5">
            <h2 id="sum-heading" className="text-2xl">
              {daysSince > 30 ? m.quiet(nf.int(daysSince)) : m.latest(fmt.format(latest.time))}
            </h2>
            <p className="mt-2">
              {m.summary(significant.length, all.length)}
              {daysSince > 30 ? m.lastAlert(latest.id, fmt.format(latest.time)) : ''}
            </p>
            {q.data &&
              (locale === 'en' ? (
                <DataFreshness fetchedAt={q.data.fetchedAt} generatedAt={null} sourceName="GraceDB" copyStaleAfterMinutes={24 * 60} />
              ) : (
                <SourceLine locale={locale} fetchedAt={q.data.fetchedAt} sourceName="GraceDB" day={(d) => nf.day(d)} />
              ))}
          </section>

          <section aria-labelledby="sig-heading" className="mt-10">
            <h2 id="sig-heading" className="text-2xl">{m.sigHeading}</h2>
            {significant.length === 0 ? <p className="mt-3">{m.noneSig}</p> : (
              <ul className="mt-3 max-w-3xl list-none space-y-3 p-0">
                {significant.slice(0, 25).map((e) => (
                  <li key={e.id} className="rounded-2xl border border-border bg-surface px-5 py-3">
                    <a href={e.url} rel="noopener" className="font-medium">{e.id}</a>, {fmt.format(e.time)}
                    <p className="text-sm">{m.likely(m.group[e.group] ?? m.aSignal, detectorNames(e.instruments), far(e.farPerYear, true))}</p>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {months.length > 1 && (
            <section aria-labelledby="month-heading" className="mt-10">
              <h2 id="month-heading" className="text-2xl">{m.monthHeading}</h2>
              <p className="mt-2 max-w-prose">{m.monthText(kinds.cbc, kinds.burst)}</p>
              <ol className="mt-4 max-w-xl list-none space-y-1 p-0">
                {months.map((mo) => (
                  <li key={mo.month} className="grid grid-cols-[5.5rem_1fr_6.5rem] items-center gap-2 text-sm">
                    <span>{monthFmt.format(new Date(`${mo.month}-15T00:00:00Z`))}</span>
                    <span className="flex h-3" aria-hidden="true">
                      <span className="h-3 rounded-l bg-trace" style={{ width: `${(mo.significant / maxM) * 100}%` }} />
                      <span className="h-3 rounded-r bg-trace/35" style={{ width: `${(mo.low / maxM) * 100}%` }} />
                    </span>
                    <span className="tabular-nums">{m.monthRow(mo.significant, mo.low)}</span>
                  </li>
                ))}
              </ol>
              <p className="mt-2 text-sm text-muted">{m.monthLegend(months.length)}</p>
            </section>
          )}

          <section aria-labelledby="all-heading" className="mt-10">
            <h2 id="all-heading" className="text-2xl">{m.allHeading}</h2>
            <details className="mt-3">
              <summary className="cursor-pointer text-accent">{m.showAll(nf.int(shown.length))}</summary>
              <div className="mt-3 max-h-[32rem] max-w-4xl overflow-auto rounded-md border border-border" role="region" aria-label={m.tableAria} tabIndex={0}>
                <table className="w-full text-left text-sm">
                  <caption className="sr-only">{m.tableCaption}</caption>
                  <thead className="sticky top-0 bg-surface-2 text-muted">
                    <tr>
                      <th scope="col" className="px-3 py-2 font-medium">{m.cols.alert}</th>
                      <th scope="col" className="px-3 py-2 font-medium">{m.cols.date}</th>
                      <th scope="col" className="px-3 py-2 font-medium">{m.cols.kind}</th>
                      <th scope="col" className="px-3 py-2 font-medium">{m.cols.detectors}</th>
                      <th scope="col" className="px-3 py-2 font-medium">{m.cols.far}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {shown.map((e) => (
                      <tr key={e.id} className={`border-t border-border ${e.significant ? 'font-medium' : ''}`}>
                        <td className="px-3 py-1.5"><a href={e.url} rel="noopener">{e.id}</a>{e.significant ? m.significantMark : ''}</td>
                        <td className="whitespace-nowrap px-3 py-1.5">{dayFmt.format(e.time)}</td>
                        <td className="px-3 py-1.5">{m.kind[e.group] ?? e.group}</td>
                        <td className="px-3 py-1.5" title={detectorNames(e.instruments)}>{detectorCount(e.instruments)}</td>
                        <td className="px-3 py-1.5">{far(e.farPerYear, false)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </details>
          </section>
        </>
      )}

      <section aria-labelledby="count-heading" className="mt-12">
        <h2 id="count-heading" className="text-2xl">{m.countHeading}</h2>
        <p className="mt-3 max-w-prose">{m.countText(nf.int(latestCatalog.total ?? 0), latestCatalog.name, tableDate(latestCatalog.released, m, dates, locale))}</p>
        <div className="mt-4 grid gap-8 lg:grid-cols-[3fr_2fr]">
          <div className="overflow-x-auto" role="region" aria-label={m.catalogAria} tabIndex={0}>
            <table className="w-full text-left text-sm">
              <caption className="sr-only">{m.catalogCaption}</caption>
              <thead className="text-muted">
                <tr>
                  <th scope="col" className="py-1 pr-3 font-medium">{m.catalogCols.name}</th>
                  <th scope="col" className="py-1 pr-3 font-medium">{m.catalogCols.released}</th>
                  <th scope="col" className="py-1 pr-3 font-medium">{m.catalogCols.covers}</th>
                  <th scope="col" className="py-1 pr-3 font-medium">{m.catalogCols.added}</th>
                  <th scope="col" className="py-1 font-medium">{m.catalogCols.total}</th>
                </tr>
              </thead>
              <tbody>
                {GW_CATALOGS.map((c) => (
                  <tr key={c.name} className="border-t border-border">
                    <th scope="row" className="py-1.5 pr-3 font-medium">{c.name}</th>
                    <td className="py-1.5 pr-3">{tableDate(c.released, m, dates, locale)}</td>
                    <td className="py-1.5 pr-3">{locale === 'en' ? c.covers : (m.covers[c.covers] ?? c.covers)}</td>
                    <td className="py-1.5 pr-3 tabular-nums">{nf.int(c.added)}</td>
                    <td className="py-1.5 tabular-nums">{c.total === null ? '–' : nf.int(c.total)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="overflow-x-auto" role="region" aria-label={m.runsAria} tabIndex={0}>
            <table className="w-full text-left text-sm">
              <caption className="sr-only">{m.runsCaption}</caption>
              <thead className="text-muted">
                <tr>
                  <th scope="col" className="py-1 pr-3 font-medium">{m.runsCols.run}</th>
                  <th scope="col" className="py-1 pr-3 font-medium">{m.runsCols.from}</th>
                  <th scope="col" className="py-1 font-medium">{m.runsCols.to}</th>
                </tr>
              </thead>
              <tbody>
                {GW_RUNS.map((r) => (
                  <tr key={r.run} className="border-t border-border">
                    <th scope="row" className="py-1.5 pr-3 font-medium">{r.run}</th>
                    <td className="py-1.5 pr-3">{tableDate(r.from, m, dates, locale)}</td>
                    <td className="py-1.5">{tableDate(r.to, m, dates, locale)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        <p className="mt-3 max-w-prose text-sm text-muted">{m.countNote}</p>
      </section>
      <section className="mt-12 max-w-prose">
        <h2 className="text-2xl">{m.howHeading}</h2>
        <p className="mt-3">{m.how}</p>
        <p className="mt-3">
          <Rich text={m.timeline} locale={locale} />
        </p>
        <p className="mt-4 text-sm text-muted">{m.credit}</p>
      </section>
      <LocalFaq locale={locale} items={m.faq} />
      <LocaleNote />
    </div>
  );
}
