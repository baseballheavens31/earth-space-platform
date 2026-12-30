import { useEffect, useMemo, useState } from 'react';
import { frostDates, frostOffsetToDate, type FrostDates } from '@esi/core/frost';
import { PageHeader } from '../components/PageHeader';
import { PlacePicker, usePlace } from '../components/PlacePicker';
import { ErrorState, LoadingBlock } from '../components/States';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { OPEN_METEO_ARCHIVE_BASE } from '../lib/config';
import { LOCALES } from '../i18n/locales';
import { LocaleNote } from '../i18n/LocaleNote';
import { useI18n } from '../i18n/useLocale';
import { FROST_MESSAGES } from '../i18n/messages/frost';
import { cityName } from '../i18n/places';

interface Series {
  dates: string[];
  tmin: (number | null)[];
}
/** One 30-year request per place and session; the record does not change. */
const cache = new Map<string, Promise<Series>>();
export function loadSeries(lat: number, lon: number): Promise<Series> {
  const key = `${lat.toFixed(2)},${lon.toFixed(2)}`;
  let p = cache.get(key);
  if (!p) {
    const url = `${OPEN_METEO_ARCHIVE_BASE}/v1/archive?latitude=${lat.toFixed(3)}&longitude=${lon.toFixed(3)}&start_date=1996-01-01&end_date=2025-12-31&daily=temperature_2m_min&timezone=auto`;
    p = fetch(url).then(async (r) => {
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      const j = (await r.json()) as { daily?: { time: string[]; temperature_2m_min: (number | null)[] } };
      if (!j.daily?.time?.length) throw new Error('empty');
      return { dates: j.daily.time, tmin: j.daily.temperature_2m_min };
    });
    p.catch(() => cache.delete(key));
    cache.set(key, p);
  }
  return p;
}

/** Worldwide frost dates from ERA5. `embedded`: inside the US page, for places outside NOAA's station coverage. */
export function FrostDatesGlobal({ embedded = false }: { embedded?: boolean }) {
  const { locale } = useI18n();
  const m = FROST_MESSAGES[locale];
  usePageTitle(embedded ? null : m.metaTitle);
  const now = new Date(useNow(60_000));
  const { place, setPlace } = usePlace();
  const [threshold, setThreshold] = useState<0 | -2.2>(0);
  const [series, setSeries] = useState<Series | null>(null);
  const [error, setError] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let live = true;
    setSeries(null);
    setError(false);
    loadSeries(place.lat, place.lon)
      .then((s) => live && setSeries(s))
      .catch(() => live && setError(true));
    return () => {
      live = false;
    };
  }, [place.lat, place.lon, attempt]);

  const result: FrostDates | null = useMemo(
    () => (series ? frostDates(series.dates, series.tmin, place.lat, threshold) : null),
    [series, place.lat, threshold],
  );
  const intl = locale === 'en' ? 'en-US' : LOCALES[locale].intl;
  const day = (offset: number) => {
    const s = new Intl.DateTimeFormat(intl, { day: 'numeric', month: 'long', timeZone: 'UTC' }).format(
      frostOffsetToDate(offset, place.lat),
    );
    return locale === 'fr' ? s.replace(/^1 /, '1er ') : s;
  };
  const name = place.id === 'custom' ? place.name : cityName(place.name, locale);

  return (
    <article>
      {!embedded && (
        <>
          <PageHeader
            crumbs={[{ label: m.home, to: locale === 'en' ? '/' : `/${locale}` }, { label: m.crumb }]}
            title={m.title}
            lede={m.lede}
          />
          <PlacePicker place={place} setPlace={setPlace} now={now} />
        </>
      )}

      <div role="group" aria-label={m.thresholdLabel} className="mt-6 flex flex-wrap gap-2">
        {([0, -2.2] as const).map((t) => (
          <button
            key={t}
            type="button"
            aria-pressed={threshold === t}
            onClick={() => setThreshold(t)}
            className={`rounded-lg border px-3 py-1.5 ${threshold === t ? 'border-accent bg-surface font-medium' : 'border-border'}`}
          >
            {t === 0 ? m.frost : m.hardFreeze}
          </button>
        ))}
      </div>

      {!series && !error && <LoadingBlock label={m.loading} />}
      {error && <ErrorState title={m.unavailable} message={m.retry} onRetry={() => setAttempt((a) => a + 1)} />}

      {result && (
        <section aria-live="polite" className="mt-8">
          {result.seasonsWithFrost === 0 ? (
            <p className="font-display text-2xl">{m.never(result.seasons)}</p>
          ) : result.frostEveryMonth ? (
            <p className="font-display text-2xl">{m.everyMonth}</p>
          ) : !result.lastSpring && !result.firstAutumn ? (
            <p className="font-display text-2xl">{m.rare(result.seasonsWithFrost, result.seasons)}</p>
          ) : (
            <>
              <div className="grid max-w-3xl gap-8 sm:grid-cols-2">
                {result.lastSpring && (
                  <div className="border-t-4 border-accent pt-3">
                    <h2 className="text-xl">{m.lastHeading}</h2>
                    <p className="mt-2 font-display text-3xl">{m.typically(day(result.lastSpring.median))}</p>
                    <p className="mt-1 text-muted">{m.lateYear(day(result.lastSpring.late))}</p>
                  </div>
                )}
                {result.firstAutumn && (
                  <div className="border-t-4 border-accent pt-3">
                    <h2 className="text-xl">{m.firstHeading}</h2>
                    <p className="mt-2 font-display text-3xl">{m.typically(day(result.firstAutumn.median))}</p>
                    <p className="mt-1 text-muted">{m.earlyYear(day(result.firstAutumn.early))}</p>
                  </div>
                )}
              </div>
              {result.frostFreeDays !== null && <p className="mt-6 max-w-prose">{m.season(String(result.frostFreeDays))}</p>}
              {result.lastSpring && <p className="mt-3 max-w-prose">{m.planting(day(result.lastSpring.late))}</p>}
            </>
          )}
          <p className="mt-4 text-sm text-muted">{m.basedOn(name, result.seasons)}</p>
        </section>
      )}

      <section aria-labelledby="caveats" className="mt-12 max-w-prose">
        <h2 id="caveats" className="text-2xl">
          {m.caveatsHeading}
        </h2>
        <ul className="mt-3 list-disc space-y-2 pl-6">
          {m.caveats.map((c) => (
            <li key={c}>{c}</li>
          ))}
        </ul>
      </section>
      <section aria-labelledby="method" className="mt-10 max-w-prose">
        <h2 id="method" className="text-xl">
          {m.methodHeading}
        </h2>
        <p className="mt-3 text-sm">{m.method}</p>
        <p className="mt-3 text-sm text-muted">{m.credit}</p>
      </section>
      {!embedded && <LocaleNote />}
    </article>
  );
}

export default function FrostDatesGlobalPage() {
  return <FrostDatesGlobal />;
}
