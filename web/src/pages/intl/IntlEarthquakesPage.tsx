import { useMemo, useState } from 'react';
import { QuakeContext } from '../../components/QuakeContext';
import { PageHeader } from '../../components/PageHeader';
import { ErrorState, LoadingBlock } from '../../components/States';
import { useEarthquakeFeed } from '../../hooks/useEarthquakeFeed';
import { usePageTitle } from '../../hooks/usePageTitle';
import { LocaleNote } from '../../i18n/LocaleNote';
import { LOCALES } from '../../i18n/locales';
import { COMMON_MESSAGES } from '../../i18n/messages/common';
import { QUAKE_MESSAGES, isQuakeLocale, quakePlace } from '../../i18n/messages/quakes';
import { useI18n } from '../../i18n/useLocale';
import NotFound from '../NotFound';

const tz = typeof Intl !== 'undefined' ? Intl.DateTimeFormat().resolvedOptions().timeZone : undefined;
const magColor = (m: number) => (m >= 7 ? '#c81d25' : m >= 6 ? '#e4572e' : m >= 5 ? '#f28c28' : '#f2c40f');

/** Earthquakes of magnitude 4.5 and above, in Portuguese, German or French. */
export default function IntlEarthquakesPage() {
  const { locale, f } = useI18n();
  const m = isQuakeLocale(locale) ? QUAKE_MESSAGES[locale] : null;
  usePageTitle(m?.title ?? null);
  const [period, setPeriod] = useState<'day' | 'week'>('day');
  const feed = useEarthquakeFeed('4.5', period);
  const events = useMemo(
    () => [...(feed.data?.events ?? [])].sort((a, b) => Date.parse(b.occurredAt) - Date.parse(a.occurredAt)),
    [feed.data],
  );
  if (!m) return <NotFound />;
  const strongest = events.reduce<(typeof events)[number] | null>(
    (a, b) => ((b.ext.magnitude ?? 0) > (a?.ext.magnitude ?? -1) ? b : a),
    null,
  );
  const fmt = (iso: string) =>
    new Intl.DateTimeFormat(LOCALES[locale].intl, {
      timeZone: tz,
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23',
    }).format(new Date(iso));
  const mag = (x: number | null) => (x == null ? '—' : f.num(x, 1));

  return (
    <div>
      <PageHeader
        crumbs={[{ label: Object.values(COMMON_MESSAGES[locale].chrome.nav)[0]!, to: LOCALES[locale].prefix }, { label: m.crumb }]}
        title={m.title}
        lede={m.lede}
      />
      <div className="flex flex-wrap gap-2" role="group" aria-label={m.period}>
        {(['day', 'week'] as const).map((p) => (
          <button
            key={p}
            type="button"
            aria-pressed={period === p}
            onClick={() => setPeriod(p)}
            className={`rounded-full border px-4 py-1.5 text-sm ${period === p ? 'border-accent bg-accent text-on-accent' : 'border-border hover:border-accent'}`}
          >
            {p === 'day' ? m.day : m.week}
          </button>
        ))}
      </div>

      {feed.loading && <LoadingBlock label={m.loading} />}
      {feed.error && !feed.data && <ErrorState title={m.errorTitle} message={m.errorText} onRetry={feed.refresh} />}

      {feed.data && (
        <>
          <dl className="mt-8 grid gap-x-10 gap-y-5 sm:grid-cols-2">
            <div className="border-t border-border pt-3">
              <dt className="text-sm text-muted">{m.count}</dt>
              <dd className="mt-1 font-display text-3xl">{events.length}</dd>
            </div>
            <div className="border-t border-border pt-3">
              <dt className="text-sm text-muted">{m.strongest}</dt>
              <dd className="mt-1 font-display text-3xl">{strongest ? m.magnitude(mag(strongest.ext.magnitude)) : m.none}</dd>
              {strongest && <dd className="text-sm text-muted">{quakePlace(strongest.place, m)}</dd>}
            </div>
          </dl>
          <h2 className="mt-12 font-display text-2xl">{m.listHeading}</h2>
          <ul className="mt-4 list-none divide-y divide-border p-0">
            {events.map((e) => (
              <li key={e.id} className="flex items-center gap-4 py-3">
                <span
                  className="w-14 shrink-0 rounded-md py-1 text-center font-display text-lg text-black"
                  style={{ background: magColor(e.ext.magnitude ?? 0) }}
                >
                  {mag(e.ext.magnitude)}
                </span>
                <span className="min-w-0">
                  <span className="block">{quakePlace(e.place, m)}</span>
                  <span className="block text-sm text-muted">
                    {fmt(e.occurredAt)}
                    {e.location.depthKm != null && ` · ${m.depth(Math.round(e.location.depthKm))}`}
                    {e.ext.tsunamiFlag && ` · ${m.tsunami}`}
                  </span>
                </span>
              </li>
            ))}
          </ul>
        </>
      )}

      <QuakeContext locale={locale} nowMs={Date.now()} detailHref={(id) => `/earthquakes/${id}`} />

      <section className="mt-12 max-w-prose">
        <h2 className="font-display text-2xl">{m.readHeading}</h2>
        {m.read.map((p) => (
          <p key={p.slice(0, 20)} className="mt-3">
            {p}
          </p>
        ))}
        <p className="mt-3 text-sm text-muted">{m.source}</p>
      </section>
      <LocaleNote />
    </div>
  );
}
