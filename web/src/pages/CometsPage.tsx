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
import { LOCALES } from '../i18n/locales';
import { LocaleNote } from '../i18n/LocaleNote';
import { cityName } from '../i18n/places';
import { twinFor } from '../i18n/twins';
import { useI18n } from '../i18n/useLocale';
import { COMETS_MESSAGES, type CometGear } from '../i18n/messages/comets';
import { conIn, fixed, FreshLine, homeCrumb, LocalFaq, pointIndex, POINTS, RetryButton } from '../i18n/batches/t02Shared';

const fmtWhen = (d: Date, tz: string | null) =>
  new Intl.DateTimeFormat('en-US', { timeZone: tz ?? undefined, weekday: 'short', hour: 'numeric', minute: '2-digit' }).format(d);
const fmtMonth = (d: Date) => new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(d);
const shortName = (n: string) => n.replace(/^\s+/, '');
const gearFor = (m: number): CometGear => (m <= 4 ? 'eye' : m <= 6 ? 'eyeDark' : m <= 9 ? 'binoculars' : m <= 12 ? 'small' : 'large');

export default function CometsPage() {
  const { locale } = useI18n();
  const t = COMETS_MESSAGES[locale];
  const en = locale === 'en';
  usePageTitle(t.pageTitle);
  const intl = en ? 'en-US' : LOCALES[locale].intl;
  const magT = (x: number | null) => (x === null ? '—' : fixed(locale, x, 1));
  const needs = (x: number | null) => (x === null ? '—' : t.gear[gearFor(x)]);
  const when = (d: Date, tz: string | null) =>
    en ? fmtWhen(d, tz) : new Intl.DateTimeFormat(intl, { timeZone: tz ?? undefined, weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(d);
  const month = (d: Date) => (en ? fmtMonth(d) : new Intl.DateTimeFormat(intl, { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(d));
  const dir = (az: number) => (en ? compassPoint(az) : POINTS[locale][pointIndex(az)]!);
  const con = (c: string) => conIn(c, locale);
  const words = (x: number | null) => (en ? cometBrightnessWords(x) : (t.brightness[cometBrightnessWords(x)] ?? cometBrightnessWords(x)));
  const nowMs = useNow(10 * 60_000);
  const now = useMemo(() => new Date(nowMs), [nowMs]);
  const { place, setPlace } = usePlace();
  const placeName = place.id === 'custom' ? place.name : cityName(place.name, locale);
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
        crumbs={en ? [{ label: 'Home', to: '/' }, { label: 'Sky', to: '/sky-tonight' }, { label: t.crumb }] : [homeCrumb(locale), { label: t.crumb }]}
        title={t.title}
        lede={t.lede}
      />
      <PlacePicker place={place} setPlace={setPlace} now={now} />

      {q.loading && !q.data && <LoadingBlock className="mt-8" label={t.loading} />}
      {!q.data && q.error && !q.loading && (
        <div className="mt-8">
          {en ? (
            <ErrorState title={t.errorTitle} message={q.error.message} onRetry={q.refresh} />
          ) : (
            <ErrorState title={t.errorTitle} message={t.errorText}>
              <RetryButton locale={locale} onRetry={q.refresh} />
            </ErrorState>
          )}
        </div>
      )}

      {q.data && brightest && (
        <>
          <section aria-labelledby="now-heading" className="mt-8 border-l-4 border-trace bg-surface px-5 py-5">
            <h2 id="now-heading" className="text-sm font-medium text-muted">
              {t.brightestNow}
            </h2>
            <p className="mt-1 font-display text-3xl">{shortName(brightest.comet.name)}</p>
            <p className="mt-2">{t.predicted(magT(brightest.magnitude), words(brightest.magnitude), con(brightest.constellation), fixed(locale, brightest.earthAu, 2))}</p>
            {brightest.magnitude! > 6 && <p className="mt-2 text-muted">{t.noneVisible}</p>}
          </section>
          <div className="mt-4">
            {en ? (
              <DataFreshness
                fetchedAt={q.data.fetchedAt}
                generatedAt={null}
                sourceName={t.source}
                copyStaleAfterMinutes={2 * 1440 + 120}
                refreshing={q.refreshing}
                onRefresh={q.refresh}
              />
            ) : (
              <FreshLine locale={locale} fetchedAt={q.data.fetchedAt} nowMs={nowMs} source={t.source} />
            )}
          </div>

          <section aria-labelledby="list-heading" className="mt-12">
            <h2 id="list-heading" className="text-3xl">
              {t.listHeading(mounted ? placeName : null)}
            </h2>
            <div className="mt-6 overflow-x-auto" role="region" aria-label={t.tableRegion} tabIndex={0}>
              <table className="w-full min-w-[44rem] text-left">
                <caption className="sr-only">{t.tableCaption}</caption>
                <thead className="text-sm text-muted">
                  <tr>
                    {t.cols.map((h, i) => (
                      <th key={h} scope="col" className={`py-2 font-medium ${i < 4 ? 'pr-4' : ''}`}>
                        {h}
                      </th>
                    ))}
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
                        <td className="py-2 pr-4 tabular-nums">{magT(v.magnitude)}</td>
                        <td className="py-2 pr-4 text-sm">{needs(v.magnitude)}</td>
                        <td className="py-2 pr-4">{con(v.constellation)}</td>
                        <td className="py-2">
                          {!mounted
                            ? '…'
                            : v.elongationDeg < 20
                              ? t.tooClose
                              : best
                                ? t.bestAt(when(best.time, place.tz), Math.round(best.altitude), dir(best.azimuth))
                                : t.notUp}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>

          <section aria-labelledby="coming-heading" className="mt-12">
            <h2 id="coming-heading" className="text-3xl">
              {t.comingHeading}
            </h2>
            {coming.length === 0 ? (
              <p className="mt-3 max-w-3xl">{t.comingNone}</p>
            ) : (
              <ul className="mt-4 max-w-3xl list-none p-0">
                {coming.map(({ v, when }) => (
                  <li key={v.comet.designation} className="flex flex-wrap justify-between gap-x-6 border-t border-border py-2">
                    <span className="font-medium">{shortName(v.comet.name)}</span>
                    <span className="text-muted">{t.comingRow(magT(v.magnitude), month(when), con(v.constellation), v.elongationDeg < 25)}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </>
      )}

      {/* True without the live list, so it is in the prerendered HTML too. */}
      <section aria-labelledby="read-heading" className="mt-16 max-w-3xl" id="comets-read">
        <h2 id="read-heading" className="text-3xl">
          {t.readHeading}
        </h2>
        <p className="mt-3">{t.read}</p>
        <p className="mt-3 text-muted">{t.magNote}</p>
      </section>

      <section aria-labelledby="what-heading" className="mt-12 max-w-3xl">
        <h2 id="what-heading" className="text-3xl">
          {t.whatHeading}
        </h2>
        <p className="mt-3">{t.what}</p>
        <h3 className="mt-8 font-display text-2xl">{t.seeHeading}</h3>
        <p className="mt-3">
          {t.see[0]}
          <Link to={en ? '/sky-tonight' : twinFor('/moon-phase-today', locale)!}>{t.see[1]}</Link>
          {t.see[2]}
        </p>
      </section>

      <p className="mt-12 max-w-3xl text-sm text-muted">
        {t.credit[0]}
        <a href="https://ssd.jpl.nasa.gov/tools/sbdb_query.html" target="_blank" rel="noreferrer">
          {t.credit[1]}
        </a>
        {t.credit[2]}
      </p>
      <LocalFaq locale={locale} items={t.faq} />
      <LocaleNote />
    </div>
  );
}
