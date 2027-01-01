import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ExternalLink } from 'lucide-react';
import { fetchNwsAlertsByEvent, parseTsunamiBulletins, TSUNAMI_EVENTS, type TsunamiBulletin } from '@esi/core';
import { DataFreshness } from '../components/DataFreshness';
import { PageHeader } from '../components/PageHeader';
import { TsunamiDiagram } from '../components/TsunamiDiagram';
import { QuakeCheck, TsunamiCentres, TsunamiRecords } from '../components/TsunamiHistory';
import { ErrorState, LoadingBlock } from '../components/States';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { usePolled } from '../hooks/usePolled';
import { fetchCached } from '../lib/cache';
import { NWS_BASE } from '../lib/config';
import { formatRelative } from '../lib/format';
import { LocaleNote } from '../i18n/LocaleNote';
import { LOCALES, type Locale } from '../i18n/locales';
import { useI18n } from '../i18n/useLocale';
import { TSUNAMI_MESSAGES, type TsunamiMessages } from '../i18n/messages/tsunamis';
import { ago, LocalError, LocalFaq, LocalFreshness } from '../i18n/batches/t11Ui';

const fmt = (iso: string) =>
  new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    timeZoneName: 'short',
  }).format(new Date(iso));
/** Date and time with the time zone, in the page's language (24-hour outside English). */
const fmtIn = (locale: Locale, iso: string) =>
  locale === 'en'
    ? fmt(iso)
    : new Intl.DateTimeFormat(LOCALES[locale].intl, {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        hourCycle: 'h23',
        timeZoneName: 'short',
      }).format(new Date(iso));

function Bulletin({ b, nowMs, m, locale }: { b: TsunamiBulletin; nowMs: number; m: TsunamiMessages; locale: Locale }) {
  const en = locale === 'en';
  const urgent =
    (b.level === 'warning' || b.level === 'advisory' || b.level === 'watch' || b.level === 'threat') &&
    nowMs - Date.parse(b.issued) < 24 * 3_600_000;
  return (
    <li className={`border-l-4 bg-surface px-5 py-4 ${urgent ? 'border-[#b3261e]' : 'border-border'}`}>
      <p className="text-sm text-muted">{b.center}</p>
      <h3 className="mt-1 font-display text-2xl">
        {m.levelLabel[b.level]}: {b.region}
      </h3>
      <p className="mt-1">
        {b.magnitude !== null ? m.magnitude(en ? b.magnitude.toFixed(1) : b.magnitude.toLocaleString(LOCALES[locale].intl, { minimumFractionDigits: 1, maximumFractionDigits: 1 })) : ''}
        {m.issued(fmtIn(locale, b.issued), en ? formatRelative(b.issued, nowMs) : ago(locale, b.issued, nowMs))}
      </p>
      {b.note && <p className="mt-1 font-medium">{b.note}</p>}
      {b.bulletinUrl && (
        <p className="mt-2 text-sm">
          <a href={b.bulletinUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 py-1" hrefLang={en ? undefined : 'en'}>
            {m.fullBulletin} <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="sr-only">{m.newTab}</span>
          </a>
        </p>
      )}
    </li>
  );
}

export default function TsunamisPage() {
  const { locale } = useI18n();
  const m = TSUNAMI_MESSAGES[locale];
  const en = locale === 'en';
  usePageTitle(en ? 'Tsunami warnings and bulletins now' : m.metaTitle);
  const nowMs = useNow(60_000);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const bulletins = usePolled(
    useCallback(async (signal: AbortSignal) => {
      const c = await fetchCached('tsunami-bulletins', signal);
      return { fetchedAt: c.fetchedAt, list: parseTsunamiBulletins(c.body) };
    }, []),
    2 * 60_000,
    'tsunami bulletins',
  );
  const alerts = usePolled(
    useCallback((s: AbortSignal) => fetchNwsAlertsByEvent(TSUNAMI_EVENTS, s, NWS_BASE), []),
    2 * 60_000,
    'US tsunami alerts',
  );

  return (
    <div>
      <PageHeader
        crumbs={[{ label: m.home, to: en ? '/' : `/${locale}` }, { label: m.crumb }]}
        title={m.title}
        lede={m.lede}
      />
      <div className="max-w-3xl border-l-4 border-[#b3261e] pl-5">
        <p className="font-medium">{m.naturalHeading}</p>
        <p className="mt-1 text-muted">{m.natural}</p>
      </div>

      <section aria-labelledby="us-heading" className="mt-12">
        <h2 id="us-heading" className="text-3xl">
          {m.usHeading}
        </h2>
        {alerts.loading && <LoadingBlock className="mt-4" label={m.loadingUs} />}
        {!alerts.data && alerts.error && !alerts.loading && (
          <div className="mt-4">
            {en ? (
              <ErrorState title={m.usUnavailable} message={alerts.error.message} onRetry={alerts.refresh} />
            ) : (
              <LocalError locale={locale} title={m.usUnavailable} message={m.errorText} onRetry={alerts.refresh} />
            )}
          </div>
        )}
        {alerts.data && mounted && (
          <>
            {alerts.data.length === 0 ? (
              <p className="mt-4 font-display text-2xl leading-snug sm:text-3xl" style={{ fontWeight: 420 }}>
                {m.noneUs}
              </p>
            ) : (
              <ul className="mt-4 list-none space-y-3 p-0">
                {alerts.data.map((a) => (
                  <li key={a.id} className="border-l-4 border-[#b3261e] bg-surface px-4 py-3">
                    <p className="font-display text-xl">{en ? a.event : (m.events[a.event] ?? a.event)}</p>
                    <p>{a.area}</p>
                    <p className="text-sm text-muted">
                      {a.sender}
                      {(a.ends ?? a.expires) ? m.until(fmtIn(locale, (a.ends ?? a.expires)!)) : ''}.
                    </p>
                  </li>
                ))}
              </ul>
            )}
            <p className="mt-2 text-sm text-muted">{m.fromNws}</p>
          </>
        )}
      </section>

      <QuakeCheck bulletins={bulletins.data?.list ?? null} nowMs={nowMs} />

      <section aria-labelledby="latest-heading" className="mt-14">
        <h2 id="latest-heading" className="text-3xl">
          {m.latestHeading}
        </h2>
        {bulletins.loading && <LoadingBlock className="mt-4" label={m.loadingBulletins} />}
        {!bulletins.data && bulletins.error && !bulletins.loading && (
          <div className="mt-4">
            {en ? (
              <ErrorState title={m.bulletinsUnavailable} message={bulletins.error.message} onRetry={bulletins.refresh} />
            ) : (
              <LocalError locale={locale} title={m.bulletinsUnavailable} message={m.errorText} onRetry={bulletins.refresh} />
            )}
          </div>
        )}
        {bulletins.data && mounted && (
          <>
            <div className="mt-3">
              {en ? (
                <DataFreshness
                  fetchedAt={bulletins.data.fetchedAt}
                  generatedAt={null}
                  sourceName="U.S. Tsunami Warning Centers (copied every 5 minutes)" copyStaleAfterMinutes={20}
                  refreshing={bulletins.refreshing}
                  onRefresh={bulletins.refresh}
                />
              ) : (
                <LocalFreshness
                  locale={locale}
                  fetchedAt={bulletins.data.fetchedAt}
                  sourceName={m.bulletinsSource}
                  copyStaleAfterMinutes={20}
                  refreshing={bulletins.refreshing}
                  onRefresh={bulletins.refresh}
                />
              )}
            </div>
            <ul className="mt-4 list-none space-y-4 p-0">
              {bulletins.data.list.map((b) => (
                <Bulletin key={`${b.center}-${b.issued}`} b={b} nowMs={nowMs} m={m} locale={locale} />
              ))}
            </ul>
            <p className="mt-3 text-sm text-muted">
              {!en && `${m.englishNote} `}
              {m.centresNote}
              <Link to={m.quakesLink.to}>{m.quakesLink.text}</Link>.
            </p>
          </>
        )}
      </section>

      <TsunamiCentres />

      <TsunamiRecords />

      <section aria-labelledby="how-heading" className="mt-16">
        <h2 id="how-heading" className="text-3xl">
          {m.howHeading}
        </h2>
        <TsunamiDiagram />
      </section>

      <section aria-labelledby="levels-heading" className="mt-16">
        <h2 id="levels-heading" className="text-3xl">
          {m.meansHeading}
        </h2>
        <dl className="mt-6 grid gap-x-10 gap-y-8 sm:grid-cols-2">
          {m.means.map((x) => (
            <div key={x.term} className="border-t border-border pt-4">
              <dt className="font-display text-xl">{x.term}</dt>
              <dd className="mt-1 text-muted">{x.text}</dd>
            </div>
          ))}
        </dl>
      </section>
      <LocalFaq locale={locale} items={m.faq} />
      <LocaleNote />
    </div>
  );
}
