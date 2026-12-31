import { useCallback, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { inHurricaneSeason, ProviderError, parseStorms } from '@esi/core';
import { PageHeader } from '../../components/PageHeader';
import { ErrorState, LoadingBlock } from '../../components/States';
import { useNow } from '../../hooks/useNow';
import { usePageTitle } from '../../hooks/usePageTitle';
import { usePolled } from '../../hooks/usePolled';
import { fetchCached } from '../../lib/cache';
import { LocaleNote } from '../../i18n/LocaleNote';
import { LOCALES } from '../../i18n/locales';
import { HURRICANE_MESSAGES, isHurricaneLocale } from '../../i18n/messages/hurricanes';
import { useI18n } from '../../i18n/useLocale';
import NotFound from '../NotFound';

/** Active tropical storms from the NHC, in French (for the French Antilles and French Guiana). */
export default function IntlHurricanesPage() {
  const { locale, f } = useI18n();
  const m = isHurricaneLocale(locale) ? HURRICANE_MESSAGES[locale] : null;
  usePageTitle(m?.title ?? null);
  const nowMs = useNow(60_000);
  const now = useMemo(() => new Date(nowMs), [nowMs]);
  const q = usePolled(
    useCallback(
      async (signal: AbortSignal) => {
        const c = await fetchCached('nhc-active-storms', signal).catch((e) => {
          throw e instanceof ProviderError ? e : new ProviderError('network', m?.networkError ?? 'Network error');
        });
        return { fetchedAt: c.fetchedAt, storms: parseStorms(c.body) };
      },
      [m],
    ),
    15 * 60_000,
    m?.crumb ?? 'storms',
  );
  if (!m) return <NotFound />;
  const season = inHurricaneSeason(now, 'Atlantic') || inHurricaneSeason(now, 'Eastern Pacific');
  const storms = q.data?.storms ?? [];
  const updated = new Intl.DateTimeFormat(LOCALES[locale].intl, {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  });
  const kmh = (kt: number | null) => (kt == null ? '—' : `${f.int(Math.round(kt * 1.852))} km/h`);

  return (
    <article>
      <PageHeader crumbs={[{ label: m.home, to: `/${locale}` }, { label: m.crumb }]} title={m.title} lede={m.lede} />
      <p className="max-w-3xl border-l-4 border-trace-soft pl-5 text-muted">
        {m.safety}{' '}
        <a href={m.officialUrl} className="underline underline-offset-4" rel="noopener">
          {m.officialLink}
        </a>
        .
      </p>

      {q.loading && <LoadingBlock label={m.loading} />}
      {q.error && !q.data && <ErrorState title={m.unavailable} message={m.retry} onRetry={q.refresh} />}

      {q.data && storms.length === 0 && (
        <div className="mt-8 bg-surface px-5 py-6">
          <h2 className="font-display text-2xl">{m.noneHeading}</h2>
          <p className="mt-2 max-w-prose">{season ? m.noneInSeason : m.noneOutOfSeason}</p>
        </div>
      )}

      {storms.length > 0 && (
        <ul className="mt-8 grid list-none gap-6 p-0 md:grid-cols-2">
          {storms.map((s) => (
            <li key={s.id} className="border-t-4 border-accent pt-3">
              <h2 className="font-display text-2xl">{s.name}</h2>
              <p className="text-muted">
                {m.strength(s.windKt)}, {m.basins[s.basin] ?? s.basin}
              </p>
              <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
                <dt className="text-muted">{m.wind}</dt>
                <dd>{kmh(s.windKt)}</dd>
                <dt className="text-muted">{m.pressure}</dt>
                <dd>{s.pressureMb != null ? `${f.int(s.pressureMb)} hPa` : '—'}</dd>
                <dt className="text-muted">{m.movement}</dt>
                <dd>
                  {s.movementDir != null && s.movementMph != null
                    ? m.moving(m.dirs[Math.round(s.movementDir / 22.5) % 16]!, Math.round(s.movementMph * 1.609))
                    : m.stationary}
                </dd>
                <dt className="text-muted">{m.position}</dt>
                <dd>
                  {f.num(Math.abs(s.lat), 1)}° {s.lat >= 0 ? 'N' : 'S'}, {f.num(Math.abs(s.lon), 1)}° {s.lon >= 0 ? 'E' : m.west}
                </dd>
                {s.lastUpdate && (
                  <>
                    <dt className="text-muted">{m.updated}</dt>
                    <dd>{updated.format(new Date(s.lastUpdate))}</dd>
                  </>
                )}
              </dl>
              {s.hasWatchesWarnings && <p className="mt-2 font-medium">{m.warnings}</p>}
              {s.advisoryUrl && (
                <p className="mt-2 text-sm">
                  <a href={s.advisoryUrl} hrefLang="en" className="underline underline-offset-4" rel="noopener">
                    {m.advisory}
                  </a>
                </p>
              )}
            </li>
          ))}
        </ul>
      )}

      <section className="mt-12 max-w-prose">
        <h2 className="font-display text-2xl">{m.categoriesHeading}</h2>
        <p className="mt-3">{m.categories}</p>
        <p className="mt-3">
          {m.seeAlso}{' '}
          <Link to="/hurricane-tracker" hrefLang="en" className="underline underline-offset-4">
            {m.mapLink}
          </Link>{' '}
          {m.inEnglish} {m.and}{' '}
          <Link to="/hurricane-history" hrefLang="en" className="underline underline-offset-4">
            {m.historyLink}
          </Link>{' '}
          {m.inEnglish}.
        </p>
        <p className="mt-3 text-sm text-muted">{m.source}</p>
      </section>
      <LocaleNote />
    </article>
  );
}
