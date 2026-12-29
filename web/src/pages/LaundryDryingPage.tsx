import { useEffect, useState } from 'react';
import { PageHeader } from '../components/PageHeader';
import { PlacePicker, usePlace } from '../components/PlacePicker';
import { ErrorState, LoadingBlock } from '../components/States';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { OPEN_METEO_FORECAST_BASE } from '../lib/config';
import { bestDryDay, dryingDays, type DryDay, type DryHourly, type DryLevel } from '../lib/laundry';
import { LOCALES } from '../i18n/locales';
import { LocaleNote } from '../i18n/LocaleNote';
import { useI18n } from '../i18n/useLocale';
import { LAUNDRY_MESSAGES } from '../i18n/messages/laundry';

const LEVEL_STYLE: Record<DryLevel, string> = {
  none: 'bg-[#8b93a1] text-[#14181f]',
  poor: 'bg-[#d5dbe3] text-[#2c3e4c]',
  fair: 'bg-[#fbe3a6] text-[#5c4100]',
  good: 'bg-[#bfe3c4] text-[#1d4d22]',
  great: 'bg-[#1f6b38] text-white',
};
const VARS = 'temperature_2m,relative_humidity_2m,vapour_pressure_deficit,wind_speed_10m,precipitation,precipitation_probability,is_day';

export default function LaundryDryingPage() {
  const { locale, f } = useI18n();
  const m = LAUNDRY_MESSAGES[locale];
  usePageTitle(m.metaTitle);
  const now = new Date(useNow(60_000));
  const { place, setPlace } = usePlace();
  const [days, setDays] = useState<DryDay[] | null>(null);
  const [error, setError] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const ctl = new AbortController();
    setDays(null);
    setError(false);
    fetch(
      `${OPEN_METEO_FORECAST_BASE}/v1/forecast?latitude=${place.lat.toFixed(3)}&longitude=${place.lon.toFixed(3)}&hourly=${VARS}&forecast_days=7&timezone=auto`,
      { signal: ctl.signal },
    )
      .then(async (r) => {
        if (!r.ok) throw new Error(String(r.status));
        const j = (await r.json()) as { hourly?: DryHourly };
        if (!j.hourly?.time) throw new Error('empty');
        setDays(dryingDays(j.hourly));
      })
      .catch((e) => {
        if ((e as Error).name !== 'AbortError') setError(true);
      });
    return () => ctl.abort();
  }, [place.lat, place.lon, attempt]);

  const intl = locale === 'en' ? 'en-US' : LOCALES[locale].intl;
  const dayName = (d: string, i: number) =>
    i === 0
      ? m.today
      : new Intl.DateTimeFormat(intl, { weekday: 'long', day: 'numeric', month: 'short', timeZone: 'UTC' }).format(
          new Date(`${d}T12:00:00Z`),
        );
  const hourLabel = (h: number) =>
    new Intl.DateTimeFormat(intl, {
      hour: locale === 'en' ? 'numeric' : '2-digit',
      minute: locale === 'en' ? undefined : '2-digit',
      timeZone: 'UTC',
      ...(locale === 'en' ? {} : { hourCycle: 'h23' as const }),
    }).format(new Date(Date.UTC(2027, 0, 1, h)));
  const temp = (c: number) =>
    locale === 'en' ? `${f.int(Math.round(c))} °C (${f.int(Math.round((c * 9) / 5 + 32))} °F)` : `${f.int(Math.round(c))} °C`;
  const wind = (k: number) =>
    locale === 'en' ? `${f.int(Math.round(k))} km/h (${f.int(Math.round(k / 1.609))} mph)` : `${f.int(Math.round(k))} km/h`;

  return (
    <article>
      <PageHeader
        crumbs={[{ label: m.home, to: locale === 'en' ? '/' : `/${locale}` }, { label: m.crumb }]}
        title={m.title}
        lede={m.lede}
      />
      <PlacePicker place={place} setPlace={setPlace} now={now} />

      {!days && !error && <LoadingBlock label={m.loading} />}
      {error && <ErrorState title={m.unavailable} message={m.retry} onRetry={() => setAttempt((a) => a + 1)} />}
      {days && (
        <>
          <p className="mt-8 max-w-prose font-display text-xl" id="best-dry-day">
            {(() => {
              const b = bestDryDay(days);
              return b ? m.bestDay(dayName(b.date, days.indexOf(b))) : m.noBestDay;
            })()}
          </p>
          <ol id="drying-days" className="mt-4 grid gap-3 sm:grid-cols-2">
            {days.map((d, i) => (
              <li key={d.date} className={`rounded-xl border border-border p-4 ${i === 0 ? 'sm:col-span-2' : ''}`}>
                <h2 className="text-lg">{dayName(d.date, i)}</h2>
                <p className="mt-2">
                  <span className={`inline-block rounded-md px-2.5 py-0.5 font-medium ${LEVEL_STYLE[d.level]}`}>{m.levels[d.level]}</span>
                </p>
                <p className="mt-2">{m.advice[d.level]}</p>
                {d.window && <p className="mt-1">{m.window(hourLabel(d.window[0]), hourLabel(d.window[1]))}</p>}
                {d.rainFrom != null && <p className="mt-1 font-medium">{m.bringIn(hourLabel(d.rainFrom))}</p>}
                {d.dryHours && (
                  <p className="mt-1">
                    {m.dryTimes(
                      m.hours(f.num(d.dryHours.light, d.dryHours.light % 1 ? 1 : 0)),
                      m.hours(f.num(d.dryHours.heavy, d.dryHours.heavy % 1 ? 1 : 0)),
                    )}
                  </p>
                )}
                {d.windy && d.level !== 'none' && <p className="mt-1">{m.windy}</p>}
                {d.window && d.temp != null && d.humidity != null && d.wind != null && (
                  <p className="mt-1 text-sm text-muted">{m.conditions(temp(d.temp), f.pct(d.humidity / 100), wind(d.wind))}</p>
                )}
              </li>
            ))}
          </ol>
        </>
      )}

      <section aria-labelledby="how" className="mt-12 max-w-prose">
        <h2 id="how" className="text-xl">
          {m.howHeading}
        </h2>
        <p className="mt-3">{m.how}</p>
        <p className="mt-3">{m.tips}</p>
        <p className="mt-3 text-sm text-muted">{m.credit}</p>
      </section>
      <LocaleNote />
    </article>
  );
}
