import { useEffect, useMemo, useState } from 'react';
import { PageHeader } from '../components/PageHeader';
import { PlacePicker, usePlace } from '../components/PlacePicker';
import { ErrorState, LoadingBlock } from '../components/States';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { OPEN_METEO_ARCHIVE_BASE } from '../lib/config';
import { bestMonths, FROM, monthlyWeather, TO, type Taste } from '../lib/bestMonth';
import { LOCALES } from '../i18n/locales';
import { LocaleNote } from '../i18n/LocaleNote';
import { cityName } from '../i18n/places';
import { useI18n } from '../i18n/useLocale';
import { BEST_MONTH_MESSAGES } from '../i18n/messages/bestMonth';

type Daily = Parameters<typeof monthlyWeather>[0];

export default function BestTimeToVisitPage() {
  const { locale, f } = useI18n();
  const m = BEST_MONTH_MESSAGES[locale];
  usePageTitle(m.metaTitle);
  const now = new Date(useNow(60_000));
  const { place, setPlace } = usePlace();
  const [daily, setDaily] = useState<Daily | null>(null);
  const [error, setError] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [taste, setTaste] = useState<Taste>('mild');

  useEffect(() => {
    const ctl = new AbortController();
    setDaily(null);
    setError(false);
    fetch(
      `${OPEN_METEO_ARCHIVE_BASE}/v1/archive?latitude=${place.lat.toFixed(3)}&longitude=${place.lon.toFixed(3)}&start_date=${FROM}&end_date=${TO}&daily=temperature_2m_max,temperature_2m_min,precipitation_sum,sunshine_duration&timezone=auto`,
      { signal: ctl.signal },
    )
      .then(async (r) => {
        if (!r.ok) throw new Error(String(r.status));
        const j = (await r.json()) as { daily?: Daily };
        if (!j.daily?.time?.length) throw new Error('empty');
        setDaily(j.daily);
      })
      .catch((e) => {
        if ((e as Error).name !== 'AbortError') setError(true);
      });
    return () => ctl.abort();
  }, [place.lat, place.lon, attempt]);

  const months = useMemo(() => (daily ? monthlyWeather(daily, taste) : null), [daily, taste]);
  const best = months ? bestMonths(months) : [];
  const intl = locale === 'en' ? 'en-US' : LOCALES[locale].intl;
  const monthName = (mo: number) =>
    new Intl.DateTimeFormat(intl, { month: 'long', timeZone: 'UTC' }).format(new Date(Date.UTC(2024, mo - 1, 15)));
  const list = new Intl.ListFormat(intl, { type: 'conjunction' }).format(best.map(monthName));
  const placeName = place.id === 'custom' ? place.name : cityName(place.name, locale);
  const temp = (c: number) =>
    locale === 'en' ? `${f.int(Math.round(c))} °C (${f.int(Math.round((c * 9) / 5 + 32))} °F)` : `${f.int(Math.round(c))} °C`;

  return (
    <article>
      <PageHeader
        crumbs={[{ label: m.home, to: locale === 'en' ? '/' : `/${locale}` }, { label: m.crumb }]}
        title={m.title}
        lede={m.lede}
      />
      <PlacePicker place={place} setPlace={setPlace} now={now} />

      <fieldset className="mt-6">
        <legend className="text-sm">{m.tasteLabel}</legend>
        <div className="mt-1 flex flex-wrap gap-1.5">
          {(['mild', 'warm'] as const).map((t) => (
            <button
              key={t}
              type="button"
              aria-pressed={taste === t}
              onClick={() => setTaste(t)}
              className={`rounded-full border px-3 py-1.5 text-sm ${taste === t ? 'border-accent bg-accent text-on-accent' : 'border-border hover:border-accent'}`}
            >
              {m.tastes[t]}
            </button>
          ))}
        </div>
      </fieldset>

      {!daily && !error && <LoadingBlock label={m.loading} />}
      {error && <ErrorState title={m.unavailable} message={m.retry} onRetry={() => setAttempt((a) => a + 1)} />}
      {months && (
        <>
          <p id="best-months" className="mt-8 max-w-prose font-display text-2xl" aria-live="polite">
            {m.best(list, placeName || m.yourPlace)}
          </p>
          <section aria-labelledby="months" className="mt-8">
            <h2 id="months" className="text-xl">
              {m.tableHeading}
            </h2>
            <div className="mt-3 overflow-x-auto" tabIndex={0} aria-labelledby="months">
              <table className="min-w-[40rem] text-left tabular-nums">
                <thead>
                  <tr className="text-sm text-muted">
                    {(['month', 'high', 'low', 'wet', 'sun', 'score'] as const).map((c) => (
                      <th key={c} scope="col" className="py-2 pr-4 font-normal">
                        {m.cols[c]}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {months.map((mo) => {
                    const top = best.includes(mo.month);
                    return (
                      <tr key={mo.month} className={`border-t border-border ${top ? 'bg-surface-2 font-medium' : ''}`}>
                        <th scope="row" className="py-2 pr-4 font-medium">
                          {monthName(mo.month)}
                          {top && <span className="ml-2 rounded bg-accent px-1.5 py-0.5 text-xs text-on-accent">{m.bestBadge}</span>}
                        </th>
                        <td className="py-2 pr-4">{temp(mo.high)}</td>
                        <td className="py-2 pr-4">{temp(mo.low)}</td>
                        <td className="py-2 pr-4">{f.int(Math.round(mo.wetDays))}</td>
                        <td className="py-2 pr-4">{`${f.num(mo.sun, 1)} h`}</td>
                        <td className="py-2 pr-4">{f.num(mo.score, 1)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}

      <section aria-labelledby="how" className="mt-12 max-w-prose">
        <h2 id="how" className="text-xl">
          {m.howHeading}
        </h2>
        <p className="mt-3">{m.how}</p>
        <p className="mt-3">{m.limits}</p>
        <p className="mt-3 text-sm text-muted">{m.credit}</p>
      </section>
      <LocaleNote />
    </article>
  );
}
