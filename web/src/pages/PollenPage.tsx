import { useEffect, useState } from 'react';
import { PageHeader } from '../components/PageHeader';
import { PlacePicker, usePlace } from '../components/PlacePicker';
import { ErrorState, LoadingBlock } from '../components/States';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { OPEN_METEO_AQ_BASE } from '../lib/config';
import { dailyPollen, inPollenCoverage, POLLEN_TYPES, pollenLevel, type PollenDay } from '../lib/pollen';
import { LOCALES } from '../i18n/locales';
import { LocaleNote } from '../i18n/LocaleNote';
import { useI18n } from '../i18n/useLocale';
import { POLLEN_MESSAGES, type PollenLevel } from '../i18n/messages/pollen';

const LEVEL_STYLE: Record<PollenLevel, string> = {
  none: 'bg-surface-2 text-muted',
  low: 'bg-[#d8efd9] text-[#1d4d22]',
  moderate: 'bg-[#fbe3a6] text-[#5c4100]',
  high: 'bg-[#f6c1b5] text-[#6d1a0b]',
};

export default function PollenPage() {
  const { locale, f } = useI18n();
  const m = POLLEN_MESSAGES[locale];
  usePageTitle(m.metaTitle);
  const now = new Date(useNow(60_000));
  const { place, setPlace } = usePlace();
  const covered = inPollenCoverage(place.lat, place.lon);
  const [days, setDays] = useState<PollenDay[] | null>(null);
  const [error, setError] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!covered) return;
    const ctl = new AbortController();
    setDays(null);
    setError(false);
    const vars = POLLEN_TYPES.map((p) => `${p}_pollen`).join(',');
    fetch(
      `${OPEN_METEO_AQ_BASE}/v1/air-quality?latitude=${place.lat.toFixed(3)}&longitude=${place.lon.toFixed(3)}&hourly=${vars}&forecast_days=4&timezone=auto`,
      { signal: ctl.signal },
    )
      .then(async (r) => {
        if (!r.ok) throw new Error(String(r.status));
        const j = (await r.json()) as { hourly?: { time: string[] } & Record<string, (number | null)[]> };
        if (!j.hourly?.time) throw new Error('empty');
        setDays(dailyPollen(j.hourly.time, j.hourly));
      })
      .catch((e) => {
        if ((e as Error).name !== 'AbortError') setError(true);
      });
    return () => ctl.abort();
  }, [place.lat, place.lon, covered, attempt]);

  const intl = locale === 'en' ? 'en-GB' : LOCALES[locale].intl;
  const dayName = (d: string) =>
    new Intl.DateTimeFormat(intl, { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' }).format(new Date(`${d}T12:00:00Z`));
  const anyPollen = days?.some((d) => POLLEN_TYPES.some((p) => (d.max[p] ?? 0) >= 1));
  const shownTypes = POLLEN_TYPES.filter((p) => days?.some((d) => d.max[p] != null));

  return (
    <article>
      <PageHeader
        crumbs={[{ label: m.home, to: locale === 'en' ? '/' : `/${locale}` }, { label: m.crumb }]}
        title={m.title}
        lede={m.lede}
      />
      <PlacePicker place={place} setPlace={setPlace} now={now} />

      {!covered && <p className="mt-8 max-w-prose">{m.outside}</p>}
      {covered && !days && !error && <LoadingBlock label={m.loading} />}
      {covered && error && <ErrorState title={m.unavailable} message={m.retry} onRetry={() => setAttempt((a) => a + 1)} />}
      {covered && days && !anyPollen && <p className="mt-8 max-w-prose font-display text-xl">{m.offSeason}</p>}
      {covered && days && anyPollen && (
        <div className="mt-8 overflow-x-auto" tabIndex={0} aria-label={m.title}>
          <table className="min-w-[32rem] text-left">
            <thead>
              <tr className="text-sm text-muted">
                <th scope="col" className="py-2 pr-4 font-normal">
                  <span className="sr-only">{m.day}</span>
                </th>
                {days.map((d) => (
                  <th key={d.date} scope="col" className="px-2 py-2 font-normal">
                    {dayName(d.date)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {shownTypes.map((p) => (
                <tr key={p} className="border-t border-border">
                  <th scope="row" className="py-2 pr-4 font-medium">
                    {m.types[p]}
                  </th>
                  {days.map((d) => {
                    const level = pollenLevel(p, d.max[p]);
                    return (
                      <td key={d.date} className="px-2 py-2">
                        <span className={`inline-block min-w-[6.5rem] rounded-md px-2 py-1 text-sm ${LEVEL_STYLE[level]}`}>
                          {m.levels[level]}
                          {level !== 'none' && <span className="block text-xs opacity-80">{m.peak(f.int(Math.round(d.max[p]!)))}</span>}
                        </span>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <section aria-labelledby="scale" className="mt-12 max-w-prose">
        <h2 id="scale" className="text-xl">
          {m.scaleHeading}
        </h2>
        <p className="mt-3">{m.scale}</p>
        <p className="mt-3">{m.healthNote}</p>
        <p className="mt-3 text-sm text-muted">{m.credit}</p>
      </section>
      <LocaleNote />
    </article>
  );
}
