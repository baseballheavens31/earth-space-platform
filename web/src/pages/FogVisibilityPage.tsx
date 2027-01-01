import { useCallback, useMemo } from 'react';
import { PageHeader } from '../components/PageHeader';
import { PlacePicker, usePlace } from '../components/PlacePicker';
import { LoadingBlock } from '../components/States';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { usePolled } from '../hooks/usePolled';
import { cToF, hourly, loadNwsLocal, visWord } from '../lib/batch7';
import { LOCALES } from '../i18n/locales';
import { LocaleNote } from '../i18n/LocaleNote';
import { useI18n } from '../i18n/useLocale';
import { FOG_MESSAGES, type VisWord } from '../i18n/messages/fogVisibility';
import { LocalError, LocalFaq, Rich, pathIn } from '../i18n/batches/t04-shared';

const miles = (m: number) => {
  const mi = m / 1609.344;
  return mi < 1 ? `${mi < 0.13 ? 'under 1/8' : mi < 0.38 ? '1/4' : mi < 0.63 ? '1/2' : '3/4'} mile` : `${Math.round(mi)} mile${Math.round(mi) === 1 ? "" : "s"}`;
};

export default function FogVisibilityPage() {
  const { locale, f } = useI18n();
  const t = FOG_MESSAGES[locale];
  const en = locale === 'en';
  usePageTitle(en ? 'Fog and visibility near me: now and the next two days' : t.metaTitle);
  const word = (m: number) => t.vis[visWord(m) as VisWord] ?? visWord(m);
  /** Metres in words: miles in English, metres or kilometres elsewhere. */
  const dist = (m: number) => {
    if (en) return miles(m);
    if (m < 1000) return `${f.int(Math.max(50, Math.round(m / 50) * 50))} m`;
    return `${m < 10_000 ? f.num(m / 1000, 1) : f.int(Math.round(m / 1000))} km`;
  };
  const nowMs = useNow(15 * 60_000);
  const now = useMemo(() => new Date(nowMs), [nowMs]);
  const { place, setPlace } = usePlace();
  const q = usePolled(useCallback((s: AbortSignal) => loadNwsLocal(place.lat, place.lon, s), [place.lat, place.lon]), 30 * 60_000, 'visibility', `${place.lat},${place.lon}`);
  const last = q.data ? [...q.data.obs].reverse().find((o) => o.visM !== null) : undefined;
  const fc = q.data ? hourly(q.data.grid.visibility ?? [], nowMs, 48) : [];
  const foggy = fc.filter((h) => h.v !== null && h.v < 1609.344);
  const fmt = (ms: number) =>
    new Intl.DateTimeFormat(LOCALES[locale].intl, {
      weekday: 'short',
      hour: en ? 'numeric' : '2-digit',
      ...(en ? {} : { minute: '2-digit', hourCycle: 'h23' as const }),
      timeZone: place.tz ?? undefined,
    }).format(new Date(ms));
  const spread = last && last.tempC !== null && last.dewC !== null ? cToF(last.tempC) - cToF(last.dewC) : null;
  // Group consecutive foggy hours into spells.
  const spells = useMemo(() => {
    const out: { start: number; end: number; minM: number }[] = [];
    for (const h of foggy) {
      const prev = out[out.length - 1];
      if (prev && h.t - prev.end <= 3_600_000) { prev.end = h.t; prev.minM = Math.min(prev.minM, h.v!); }
      else out.push({ start: h.t, end: h.t, minM: h.v! });
    }
    return out;
  }, [foggy]);

  return (
    <div>
      <PageHeader
        crumbs={[
          { label: t.home, to: en ? '/' : LOCALES[locale].prefix },
          { label: t.crumbParent, to: en ? '/weather' : pathIn('/world-weather', locale) },
          { label: t.crumb },
        ]}
        title={t.title}
        lede={t.lede}
      />
      <PlacePicker place={place} setPlace={setPlace} now={now} />

      {q.loading && !q.data && <LoadingBlock label={t.loading} />}
      {q.error && !q.data && <LocalError locale={locale} title={t.unavailable} message={q.error.message} onRetry={q.refresh} />}
      {!q.loading && !q.error && q.data === null && (
        <p className="mt-6 max-w-prose border-l-4 border-border bg-surface px-5 py-4">{t.noNws(place.name)}</p>
      )}

      {q.data && (
        <>
          <section aria-labelledby="sum-heading" className="mt-8 border-l-4 border-trace bg-surface px-5 py-5">
            <h2 id="sum-heading" className="text-2xl">
              {last ? t.sumHeading(word(last.visM!), dist(last.visM!)) : t.noReading}
            </h2>
            {last && (
              <p className="mt-2">
                {spread !== null ? t.spread(en ? `${Math.round(spread)}°F` : `${f.int(Math.round((spread * 5) / 9))} °C`, spread <= 3) : ''}
                {q.data.source === 'model' ? t.modelAt(fmt(last.t)) : t.readingAt(fmt(last.t), q.data.station ? q.data.station.name : null)}
              </p>
            )}
          </section>

          <section aria-labelledby="fc-heading" className="mt-10 max-w-2xl">
            <h2 id="fc-heading" className="text-2xl">{t.fcHeading}</h2>
            {spells.length === 0 ? (
              <p className="mt-2">{fc.some((h) => h.v !== null) ? t.noFog : t.noForecast}</p>
            ) : (
              <ul className="mt-3 list-none p-0">
                {spells.map((s) => (
                  <li key={s.start} className="border-t border-border py-3">
                    <span className="font-medium">{s.end > s.start ? t.spellRange(fmt(s.start), fmt(s.end + 3_600_000)) : fmt(s.start)}</span>
                    {locale === 'fr' ? ' : ' : ': '}
                    {t.spell(word(s.minM), dist(s.minM))}
                  </li>
                ))}
              </ul>
            )}
          </section>
        </>
      )}

      <section className="mt-12 max-w-prose">
        <h2 className="text-2xl">{t.aboutHeading}</h2>
        <p className="mt-3">{t.about}</p>
        <p className="mt-3">
          <Rich text={t.driving} locale={locale} />
        </p>
        <p className="mt-3 text-sm text-muted">{q.data?.source === 'model' ? t.modelNote : t.nwsNote}</p>
      </section>
      <LocalFaq locale={locale} items={t.faq} />
      <LocaleNote />
    </div>
  );
}
