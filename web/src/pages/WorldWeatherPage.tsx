import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { PageHeader } from '../components/PageHeader';
import { PlacePicker, usePlace } from '../components/PlacePicker';
import { ErrorState, LoadingBlock } from '../components/States';
import zones from '../data/country-zones.json';
import { useNow } from '../hooks/useNow';
import { sunDay } from '@esi/core/sky';
import { localMidnight } from '../lib/localDate';
import { usePageTitle } from '../hooks/usePageTitle';
import { OPEN_METEO_FORECAST_BASE } from '../lib/config';
import { FORECAST_QUERY, parseForecast, SKY_ICON, type WorldForecast } from '../lib/worldWeather';
import { LOCALES } from '../i18n/locales';
import { LocaleNote } from '../i18n/LocaleNote';
import { useI18n } from '../i18n/useLocale';
import { WORLD_WEATHER_MESSAGES } from '../i18n/messages/worldWeather';

const POINTS = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'] as const;
const US_ZONES = new Set((zones as Record<string, string[]>).US ?? []);

export default function WorldWeatherPage() {
  const { locale, f } = useI18n();
  const m = WORLD_WEATHER_MESSAGES[locale];
  usePageTitle(m.metaTitle);
  const now = new Date(useNow(60_000));
  const { place, setPlace } = usePlace();
  const [fc, setFc] = useState<WorldForecast | null>(null);
  const [error, setError] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const ctl = new AbortController();
    setFc(null);
    setError(false);
    fetch(`${OPEN_METEO_FORECAST_BASE}/v1/forecast?latitude=${place.lat.toFixed(3)}&longitude=${place.lon.toFixed(3)}&${FORECAST_QUERY}`, {
      signal: ctl.signal,
    })
      .then(async (r) => {
        if (!r.ok) throw new Error(String(r.status));
        const p = parseForecast(await r.json());
        if (!p) throw new Error('empty');
        setFc(p);
      })
      .catch((e) => {
        if ((e as Error).name !== 'AbortError') setError(true);
      });
    return () => ctl.abort();
  }, [place.lat, place.lon, attempt]);

  const en = locale === 'en';
  const intl = en ? 'en-US' : LOCALES[locale].intl;
  const temp = (c: number) =>
    en ? `${f.int(Math.round(c))} °C (${f.int(Math.round((c * 9) / 5 + 32))} °F)` : `${f.int(Math.round(c))} °C`;
  const t1 = (c: number) => (en ? `${f.int(Math.round((c * 9) / 5 + 32))}°F` : `${f.int(Math.round(c))}°`);
  const speed = (k: number) =>
    en ? `${f.int(Math.round(k))} km/h (${f.int(Math.round(k / 1.609344))} mph)` : `${f.int(Math.round(k))} km/h`;
  const sp1 = (k: number) => (en ? `${f.int(Math.round(k / 1.609344))} mph` : `${f.int(Math.round(k))} km/h`);
  const mm = (x: number) => (en ? `${f.num(x, 1)} mm (${f.num(x / 25.4, 2)} in)` : `${f.num(x, 1)} mm`);
  const hour = (t: string) =>
    new Intl.DateTimeFormat(intl, { hour: 'numeric', timeZone: 'UTC', ...(en ? {} : { hourCycle: 'h23' as const }) }).format(
      new Date(`${t}:00Z`),
    );
  const clock = (t: string) =>
    new Intl.DateTimeFormat(intl, {
      hour: 'numeric',
      minute: '2-digit',
      timeZone: 'UTC',
      ...(en ? {} : { hourCycle: 'h23' as const }),
    }).format(new Date(`${t}:00Z`));
  const sunFor = (date: string) => {
    const [y, mo, d] = date.split('-').map(Number) as [number, number, number];
    const s = sunDay(place.lat, place.lon, localMidnight(y, mo, d, place.tz));
    if (s.regime === 'polar-day') return m.polarDay;
    if (s.regime === 'polar-night') return m.polarNight;
    const at = (x: Date | null) => (x ? f.time(x, place.tz) : '–');
    return m.sunLine(at(s.sunrise), at(s.sunset));
  };
  const nc = fc?.nowcast;
  const day = (d: string, i: number) =>
    i === 0
      ? m.today
      : new Intl.DateTimeFormat(intl, { weekday: 'long', day: 'numeric', month: 'short', timeZone: 'UTC' }).format(
          new Date(`${d}T12:00:00Z`),
        );
  const inUS = place.tz ? US_ZONES.has(place.tz) : false;

  return (
    <article>
      <PageHeader
        crumbs={[{ label: m.home, to: locale === 'en' ? '/' : `/${locale}` }, { label: m.crumb }]}
        title={m.title}
        lede={m.lede}
      />
      <PlacePicker place={place} setPlace={setPlace} now={now} />

      {!fc && !error && <LoadingBlock label={m.loading} />}
      {error && <ErrorState title={m.unavailable} message={m.retry} onRetry={() => setAttempt((a) => a + 1)} />}
      {fc && (
        <>
          <section aria-labelledby="now" className="mt-8">
            <h2 id="now" className="text-xl">
              {m.nowHeading}
            </h2>
            <p className="mt-2 font-display text-4xl">
              <span aria-hidden="true">{SKY_ICON[fc.current.sky]} </span>
              {temp(fc.current.temp)}
            </p>
            <p className="mt-1 text-lg">{m.skies[fc.current.sky]}</p>
            <p className="mt-1">
              {m.feels(temp(fc.current.feels))}. {m.humidity(f.pct(fc.current.humidity / 100))}.
            </p>
            <p className="mt-1">
              {m.wind(speed(fc.current.wind), m.from[POINTS[Math.round(fc.current.windDir / 45) % 8]!], speed(fc.current.gusts))}.
            </p>
            {nc && (
              <p className="mt-3 font-medium" id="nowcast">
                {nc.kind === 'dry'
                  ? m.nowcastDry
                  : nc.kind === 'starts'
                    ? m.nowcastStarts(clock(nc.at))
                    : nc.until
                      ? m.nowcastWet(clock(nc.until))
                      : m.nowcastWetOn}
              </p>
            )}
          </section>

          <section aria-labelledby="hours" className="mt-10">
            <h2 id="hours" className="text-xl">
              {m.hoursHeading}
            </h2>
            <ol className="mt-3 flex gap-2 overflow-x-auto pb-2" tabIndex={0} aria-labelledby="hours">
              {fc.next24.map((h) => (
                <li key={h.time} className="min-w-16 rounded-lg border border-border px-2 py-2 text-center text-sm">
                  <div className="text-muted">{hour(h.time)}</div>
                  <div className="text-xl" aria-hidden="true">
                    {SKY_ICON[h.sky]}
                  </div>
                  <span className="sr-only">{m.skies[h.sky]}, </span>
                  <div className="font-medium">{t1(h.temp)}</div>
                  {h.rainChance != null && h.rainChance >= 20 && (
                    <div className="text-xs">
                      <span className="sr-only">{m.rainChance(f.pct(h.rainChance / 100))}</span>
                      <span aria-hidden="true">💧{f.pct(h.rainChance / 100)}</span>
                    </div>
                  )}
                </li>
              ))}
            </ol>
          </section>

          <section aria-labelledby="days" className="mt-10">
            <h2 id="days" className="text-xl">
              {m.daysHeading}
            </h2>
            <ul id="forecast-days" className="mt-3 divide-y divide-border border-y border-border">
              {fc.days.map((d, i) => (
                <li key={d.date}>
                  <details className="group">
                    <summary className="flex cursor-pointer list-none flex-wrap items-baseline gap-x-4 gap-y-1 py-3 [&::-webkit-details-marker]:hidden">
                      <span className="min-w-44 font-medium">
                        <span aria-hidden="true" className="mr-1 inline-block transition-transform group-open:rotate-90">
                          ›
                        </span>
                        {day(d.date, i)}
                      </span>
                      <span>
                        <span aria-hidden="true">{SKY_ICON[d.sky]} </span>
                        {m.skies[d.sky]}
                      </span>
                      <span className="tabular-nums">
                        {temp(d.high)} / {temp(d.low)}
                      </span>
                      <span className="w-full text-sm text-muted">
                        {m.dayLine(mm(d.rain), d.rainChance == null ? '—' : f.pct(d.rainChance / 100), speed(d.wind))}
                        {d.uv != null && `. ${m.uv(f.num(d.uv, 0))}`}. {sunFor(d.date)}
                      </span>
                    </summary>
                    {d.hours.length > 0 && (
                      <div className="mb-4 overflow-x-auto" tabIndex={0} role="region" aria-label={`${m.hourByHour}: ${day(d.date, i)}`}>
                        <table className="w-full min-w-[34rem] text-sm tabular-nums">
                          <caption className="sr-only">{`${m.hourByHour}: ${day(d.date, i)}`}</caption>
                          <thead>
                            <tr className="text-left text-muted">
                              <th scope="col" className="py-1 pr-3 font-normal">
                                {m.cols.time}
                              </th>
                              <th scope="col" className="py-1 pr-3 font-normal">
                                {m.cols.sky}
                              </th>
                              <th scope="col" className="py-1 pr-3 font-normal">
                                {m.cols.temp}
                              </th>
                              <th scope="col" className="py-1 pr-3 font-normal">
                                {m.cols.feels}
                              </th>
                              <th scope="col" className="py-1 pr-3 font-normal">
                                {m.cols.rain}
                              </th>
                              <th scope="col" className="py-1 font-normal">
                                {m.cols.wind}
                              </th>
                            </tr>
                          </thead>
                          <tbody>
                            {d.hours.map((h) => (
                              <tr key={h.time} className="border-t border-border">
                                <th scope="row" className="py-1 pr-3 text-left font-normal">
                                  {hour(h.time)}
                                </th>
                                <td className="py-1 pr-3">
                                  <span aria-hidden="true">{SKY_ICON[h.sky]} </span>
                                  {m.skies[h.sky]}
                                </td>
                                <td className="py-1 pr-3">{t1(h.temp)}</td>
                                <td className="py-1 pr-3">{h.feels == null ? '—' : t1(h.feels)}</td>
                                <td className="py-1 pr-3">
                                  {h.rainChance == null ? '—' : f.pct(h.rainChance / 100)}
                                  {h.rain != null && h.rain > 0 ? `, ${f.num(h.rain, 1)} mm` : ''}
                                </td>
                                <td className="py-1">
                                  {h.wind == null ? '—' : sp1(h.wind)}
                                  {h.gusts != null ? `, ${m.gustsUpTo(sp1(h.gusts))}` : ''}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </details>
                </li>
              ))}
            </ul>
          </section>
        </>
      )}

      {inUS && (
        <p className="mt-8 max-w-prose">
          {m.usNote}{' '}
          <Link
            to={`/weather${place.id === 'custom' ? `?lat=${place.lat}&lon=${place.lon}&name=${encodeURIComponent(place.name)}` : `?place=${encodeURIComponent(place.id)}`}`}
          >
            {m.usLink}
          </Link>
        </p>
      )}
      <section aria-labelledby="about" className="mt-12 max-w-prose">
        <h2 id="about" className="text-xl">
          {m.noteHeading}
        </h2>
        <p className="mt-3">{m.note}</p>
        <p className="mt-3 text-sm text-muted">{m.credit}</p>
      </section>
      <LocaleNote />
    </article>
  );
}
