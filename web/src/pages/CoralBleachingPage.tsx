import { useCallback, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { DataFreshness } from '../components/DataFreshness';
import { PageHeader } from '../components/PageHeader';
import { PlacePicker, usePlace } from '../components/PlacePicker';
import { ErrorState, LoadingBlock } from '../components/States';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { usePolled } from '../hooks/usePolled';
import { CORAL_ALERTS, parseReefs, type ReefStation } from '../lib/batch2';
import { fetchCached } from '../lib/cache';
import { GLOBAL_EVENTS, nearestReefs, searchReefs } from '../lib/coralNear';
import { LOCALES, type Locale } from '../i18n/locales';
import { LocaleNote } from '../i18n/LocaleNote';
import { cityName } from '../i18n/places';
import { useI18n } from '../i18n/useLocale';
import { CORAL_MESSAGES } from '../i18n/messages/coral';
import { fixed, FreshLine, homeCrumb, LocalFaq, RetryButton } from '../i18n/batches/t02Shared';

const distance = (km: number, locale: Locale) =>
  locale === 'en'
    ? `${Math.round(km).toLocaleString('en-US')} km (${Math.round(km * 0.621371).toLocaleString('en-US')} mi)`
    : `${Math.round(km).toLocaleString(LOCALES[locale].intl)} km`;
const levelText = (a: number, locale: Locale) => (locale === 'en' ? (CORAL_ALERTS[a] ?? CORAL_ALERTS[0]) : (CORAL_MESSAGES[locale].levels[a] ?? CORAL_MESSAGES[locale].levels[0]!));
/** "Water 29.1°C (+1.2° from normal), 4.5 degree heating weeks." */
const waterLine = (r: ReefStation, locale: Locale) =>
  CORAL_MESSAGES[locale].water(fixed(locale, r.sst, 1), `${r.ssta >= 0 ? '+' : locale === 'en' ? '' : '−'}${fixed(locale, locale === 'en' ? r.ssta : Math.abs(r.ssta), 1)}`, fixed(locale, r.dhw, 1));

function Level({ a, locale }: { a: number; locale: Locale }) {
  const c = CORAL_ALERTS[a] ?? CORAL_ALERTS[0];
  return (
    <span className="inline-block whitespace-nowrap rounded px-2 py-0.5 text-sm font-medium" style={{ background: c.color, color: c.text }}>
      {levelText(a, locale).label}
    </span>
  );
}

function ReefRow({ r, locale }: { r: ReefStation; locale: Locale }) {
  return (
    <li className="border-t border-border py-3">
      <p className="flex flex-wrap items-center gap-2">
        <span className="font-medium">{r.name}</span> <Level a={r.alert} locale={locale} />
      </p>
      <p className="mt-1 text-sm text-muted">
        {waterLine(r, locale)}{' '}
        {r.page && (
          <a href={`https://coralreefwatch.noaa.gov/product/vs/gauges/${r.page}`} rel="noopener">
            {CORAL_MESSAGES[locale].noaaChart}
          </a>
        )}
      </p>
    </li>
  );
}

const REGIONS: { id: string; label: string; test: (r: ReefStation) => boolean }[] = [
  { id: 'all', label: 'Everywhere', test: () => true },
  { id: 'us', label: 'US reefs', test: (r) => /Florida|Hawaii|Puerto Rico|Virgin Islands|Guam|Samoa|Marianas|Flower Garden|Wake|Johnston|Palmyra|Howland|Jarvis|Kingman/i.test(r.name) },
  { id: 'caribbean', label: 'Caribbean', test: (r) => r.lon > -100 && r.lon < -55 && r.lat > 5 && r.lat < 32 },
  { id: 'gbr', label: 'Great Barrier Reef', test: (r) => /Great Barrier Reef|Coral Sea|Torres/i.test(r.name) || (r.lon > 142 && r.lon < 155 && r.lat < -9 && r.lat > -25) },
  { id: 'indian', label: 'Indian Ocean and Red Sea', test: (r) => r.lon > 30 && r.lon < 100 },
];

export default function CoralBleachingPage() {
  const { locale } = useI18n();
  const t = CORAL_MESSAGES[locale];
  const en = locale === 'en';
  usePageTitle(t.pageTitle);
  const [region, setRegion] = useState('all');
  const [query, setQuery] = useState('');
  const nowMs = useNow(24 * 3_600_000);
  const now = useMemo(() => new Date(nowMs), [nowMs]);
  const { place, setPlace } = usePlace();
  const placeName = place.id === 'custom' ? place.name : cityName(place.name, locale);
  const q = usePolled(
    useCallback(async (s: AbortSignal) => {
      const c = await fetchCached('crw-virtual-stations', s);
      return { fetchedAt: c.fetchedAt, reefs: parseReefs(c.body) };
    }, []),
    3 * 3_600_000,
    'coral heat stress',
  );
  const reefs = useMemo(() => q.data?.reefs ?? [], [q.data]);
  const shown = useMemo(
    () => searchReefs(reefs.filter(REGIONS.find((r) => r.id === region)!.test), query).sort((a, b) => b.alert - a.alert || b.dhw - a.dhw),
    [reefs, region, query],
  );
  const near = useMemo(() => nearestReefs(reefs, place.lat, place.lon, 3), [reefs, place.lat, place.lon]);
  const counts = useMemo(() => CORAL_ALERTS.map((_, i) => reefs.filter((r) => r.alert === i).length), [reefs]);
  const atRisk = reefs.filter((r) => r.alert >= 3).length;
  const date = reefs[0]?.date;

  return (
    <div>
      <PageHeader
        crumbs={en ? [{ label: 'Home', to: '/' }, { label: 'Oceans', to: '/oceans' }, { label: t.crumb }] : [homeCrumb(locale), { label: t.crumb }]}
        title={t.title}
        lede={t.lede}
      />

      {q.loading && !q.data && <LoadingBlock label={t.loading} />}
      {q.error && !q.data &&
        (en ? (
          <ErrorState title={t.errorTitle} message={q.error.message} onRetry={q.refresh} />
        ) : (
          <ErrorState title={t.errorTitle} message={t.errorText}>
            <RetryButton locale={locale} onRetry={q.refresh} />
          </ErrorState>
        ))}

      {q.data && reefs.length > 0 && (
        <>
          <section aria-labelledby="sum-heading" className="mt-8 border-l-4 border-trace bg-surface px-5 py-5">
            <h2 id="sum-heading" className="text-2xl">
              {t.atRisk(atRisk, reefs.length)}
            </h2>
            <p className="mt-2">
              {t.satelliteFor(
                date
                  ? new Intl.DateTimeFormat(en ? 'en-US' : LOCALES[locale].intl, { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' }).format(new Date(date))
                  : null,
              )}
            </p>
            <ul className="mt-4 grid list-none gap-2 p-0 sm:grid-cols-2">
              {CORAL_ALERTS.map((c, i) => (
                <li key={c.label} className="flex items-center gap-2">
                  <span className="w-10 text-right font-display text-xl tabular-nums">{counts[i]}</span> <Level a={i} locale={locale} />
                </li>
              ))}
            </ul>
          </section>

          <section aria-labelledby="near-heading" className="mt-10">
            <h2 id="near-heading" className="text-2xl">
              {t.nearHeading(placeName)}
            </h2>
            <div className="mt-3">
              <PlacePicker place={place} setPlace={setPlace} now={now} />
            </div>
            <ul className="mt-3 list-none p-0" aria-live="polite">
              {near.map((r) => (
                <li key={r.name + r.lat} className="border-t border-border py-3">
                  <p className="flex flex-wrap items-center gap-2">
                    <span className="font-medium">{r.name}</span> <Level a={r.alert} locale={locale} />
                    <span className="text-sm text-muted">{t.away(distance(r.km, locale))}</span>
                  </p>
                  <p className="mt-1 text-sm text-muted">
                    {waterLine(r, locale)} {CORAL_ALERTS[r.alert] ? levelText(r.alert, locale).meaning : ''}
                  </p>
                </li>
              ))}
            </ul>
          </section>

          <section aria-labelledby="list-heading" className="mt-10">
            <h2 id="list-heading" className="text-2xl">
              {t.listHeading}
            </h2>
            <div role="group" aria-label={t.regionGroup} className="mt-3 flex flex-wrap gap-2">
              {REGIONS.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  aria-pressed={region === r.id}
                  onClick={() => setRegion(r.id)}
                  className={`rounded-lg border px-3 py-1.5 ${region === r.id ? 'border-accent bg-surface font-medium' : 'border-border'}`}
                >
                  {en ? r.label : t.regions[r.id as keyof typeof t.regions]}
                </button>
              ))}
            </div>
            <div className="mt-3 max-w-md">
              <label htmlFor="reef-search" className="block text-sm font-medium">
                {t.searchLabel}
              </label>
              <input
                id="reef-search"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t.searchPlaceholder}
                className="mt-1 w-full rounded-lg border border-border bg-surface px-3 py-2"
                autoComplete="off"
              />
            </div>
            <p className="mt-2 text-sm text-muted" aria-live="polite">
              {query.trim() ? (shown.length === 0 ? t.noMatch(query.trim()) : t.matches(shown.length)) : ''}
            </p>
            <ul className="mt-3 list-none p-0">
              {shown.slice(0, 40).map((r) => (
                <ReefRow key={r.name + r.lat} r={r} locale={locale} />
              ))}
            </ul>
            {shown.length > 40 && <p className="mt-2 text-sm text-muted">{t.showing(shown.length)}</p>}
          </section>

          <div className="mt-6">
            {en ? (
              <DataFreshness fetchedAt={q.data.fetchedAt} generatedAt={null} sourceName={t.source} copyStaleAfterMinutes={3 * 24 * 60} refreshing={q.refreshing} onRefresh={q.refresh} />
            ) : (
              <FreshLine locale={locale} fetchedAt={q.data.fetchedAt} nowMs={nowMs} source={t.source} />
            )}
          </div>
        </>
      )}

      <section className="mt-12 max-w-prose">
        <h2 className="text-2xl">{t.levelsHeading}</h2>
        <ul className="mt-3 list-none p-0">
          {CORAL_ALERTS.map((c, i) => (
            <li key={c.label} className="border-t border-border py-2">
              <Level a={i} locale={locale} /> <span className="ml-1">{levelText(i, locale).meaning}</span>{' '}
              <span className="text-sm text-muted">({levelText(i, locale).rule})</span>
            </li>
          ))}
        </ul>
        <p className="mt-4">{t.why}</p>
        <h2 className="mt-10 text-2xl">{t.eventsHeading}</h2>
        <p className="mt-3">{t.eventsIntro}</p>
        <table className="mt-3 w-full max-w-md text-left">
          <caption className="sr-only">{t.eventsCaption}</caption>
          <thead>
            <tr className="border-b border-border text-sm text-muted">
              <th scope="col" className="py-1.5 pr-3 font-medium">{t.eventsCols[0]}</th>
              <th scope="col" className="py-1.5 font-medium">{t.eventsCols[1]}</th>
            </tr>
          </thead>
          <tbody>
            {GLOBAL_EVENTS.map((e) => (
              <tr key={e.years} className="border-b border-border">
                <th scope="row" className="py-1.5 pr-3 font-medium">{en ? e.years : (t.eventYears[e.years] ?? e.years)}</th>
                <td className="py-1.5 tabular-nums">
                  {t.about(String(e.pct))}
                  {'note' in e ? ` ${en ? e.note : (t.eventNote[e.note] ?? e.note)}` : ''}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="mt-3">{t.fourth}</p>
        <p className="mt-3">
          {t.oceans[0]}
          <Link to="/oceans">{t.oceans[1]}</Link>
          {t.oceans[2]}
        </p>
        <p className="mt-3 text-sm text-muted">{t.credit}</p>
      </section>
      <LocalFaq locale={locale} items={t.faq} />
      <LocaleNote />
    </div>
  );
}
