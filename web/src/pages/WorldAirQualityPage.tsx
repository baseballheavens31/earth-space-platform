import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { PageHeader } from '../components/PageHeader';
import { PlacePicker, usePlace } from '../components/PlacePicker';
import { ErrorState, LoadingBlock } from '../components/States';
import zones from '../data/country-zones.json';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { OPEN_METEO_AQ_BASE } from '../lib/config';
import { AIR_QUERY, cleanestWindow, euBand, parseAir, usBand, WHO_GUIDELINE, type AirNow, type AqiBand } from '../lib/worldAir';
import { LOCALES } from '../i18n/locales';
import { LocaleNote } from '../i18n/LocaleNote';
import { useI18n } from '../i18n/useLocale';
import { WORLD_AIR_MESSAGES } from '../i18n/messages/worldAir';

/** EPA colours, with text dark or light enough to read on each. */
const BAND_STYLE: Record<AqiBand, string> = {
  good: 'bg-[#00e400] text-[#0b2a00]',
  moderate: 'bg-[#ffff00] text-[#3d3d00]',
  sensitive: 'bg-[#ff7e00] text-[#2b1400]',
  unhealthy: 'bg-[#ff0000] text-white',
  veryUnhealthy: 'bg-[#8f3f97] text-white',
  hazardous: 'bg-[#7e0023] text-white',
};
const BAND_FILL: Record<AqiBand, string> = {
  good: '#00e400',
  moderate: '#ffff00',
  sensitive: '#ff7e00',
  unhealthy: '#ff0000',
  veryUnhealthy: '#8f3f97',
  hazardous: '#7e0023',
};
const US_ZONES = new Set((zones as Record<string, string[]>).US ?? []);

export default function WorldAirQualityPage() {
  const { locale, f } = useI18n();
  const m = WORLD_AIR_MESSAGES[locale];
  usePageTitle(m.metaTitle);
  const now = new Date(useNow(60_000));
  const { place, setPlace } = usePlace();
  const [air, setAir] = useState<AirNow | null>(null);
  const [error, setError] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const ctl = new AbortController();
    setAir(null);
    setError(false);
    fetch(`${OPEN_METEO_AQ_BASE}/v1/air-quality?latitude=${place.lat.toFixed(3)}&longitude=${place.lon.toFixed(3)}&${AIR_QUERY}`, {
      signal: ctl.signal,
    })
      .then(async (r) => {
        if (!r.ok) throw new Error(String(r.status));
        const a = parseAir(await r.json());
        if (!a) throw new Error('empty');
        setAir(a);
      })
      .catch((e) => {
        if ((e as Error).name !== 'AbortError') setError(true);
      });
    return () => ctl.abort();
  }, [place.lat, place.lon, attempt]);

  const intl = locale === 'en' ? 'en-US' : LOCALES[locale].intl;
  const todayKey = new Intl.DateTimeFormat('en-CA', { timeZone: place.tz ?? undefined }).format(now);
  const day = (d: string) =>
    d === todayKey
      ? m.today
      : new Intl.DateTimeFormat(intl, { weekday: 'long', day: 'numeric', month: 'short', timeZone: 'UTC' }).format(
          new Date(`${d}T12:00:00Z`),
        );
  const inUS = place.tz ? US_ZONES.has(place.tz) : false;
  const clock = (t: string) =>
    new Intl.DateTimeFormat(intl, {
      hour: 'numeric',
      minute: '2-digit',
      timeZone: 'UTC',
      ...(locale === 'en' ? {} : { hourCycle: 'h23' as const }),
    }).format(new Date(`${t}:00Z`));
  const dataToday = air?.time.slice(0, 10) ?? todayKey;
  const window = air ? cleanestWindow(air.hours, dataToday) : null;
  const restOfToday = air?.hours.filter((h) => h.time.startsWith(dataToday) && h.time.slice(11, 13) < '21') ?? [];
  const chart = air?.hours.slice(0, 96) ?? [];
  const chartMax = Math.max(100, ...chart.map((h) => h.aqi));
  const firstMidnight = chart.findIndex((h, k) => k > 0 && h.time.endsWith('T00:00'));
  const placeQuery =
    place.id === 'custom'
      ? `?lat=${place.lat}&lon=${place.lon}&name=${encodeURIComponent(place.name)}`
      : `?place=${encodeURIComponent(place.id)}`;

  return (
    <article>
      <PageHeader
        crumbs={[{ label: m.home, to: locale === 'en' ? '/' : `/${locale}` }, { label: m.crumb }]}
        title={m.title}
        lede={m.lede}
      />
      <PlacePicker place={place} setPlace={setPlace} now={now} />

      {!air && !error && <LoadingBlock label={m.loading} />}
      {error && <ErrorState title={m.unavailable} message={m.retry} onRetry={() => setAttempt((a) => a + 1)} />}
      {air && (
        <>
          <section aria-labelledby="now" className="mt-8 max-w-prose">
            <h2 id="now" className="text-xl">
              {m.nowHeading}
            </h2>
            <p className="mt-2 flex flex-wrap items-center gap-3">
              <span className="font-display text-4xl">{m.usAqi(f.int(Math.round(air.usAqi)))}</span>
              <span className={`rounded-md px-2.5 py-0.5 font-medium ${BAND_STYLE[usBand(air.usAqi)]}`}>{m.bands[usBand(air.usAqi)]}</span>
            </p>
            <p className="mt-2">{m.advice[usBand(air.usAqi)]}</p>
            {air.euAqi != null && <p className="mt-2 text-muted">{m.euAqi(f.int(Math.round(air.euAqi)), m.eu[euBand(air.euAqi)])}</p>}
            {air.main && (
              <p className="mt-2" id="air-main">
                {m.main(m.pollutants[air.main])}
              </p>
            )}
          </section>

          {air.pollutants.length > 0 && (
            <section aria-labelledby="pollutants" className="mt-8 max-w-prose">
              <h2 id="pollutants" className="text-xl">
                {m.pollutantsHeading}
              </h2>
              <table className="mt-3 text-sm sm:text-base" id="air-pollutants">
                <thead>
                  <tr className="text-left text-muted">
                    <th scope="col" className="py-1 pr-6 font-normal">
                      <span className="sr-only">{m.pollutantsHeading}</span>
                    </th>
                    <th scope="col" className="py-1 pr-6 text-right font-normal">
                      µg/m³
                    </th>
                    <th scope="col" className="py-1 font-normal">
                      {m.whoCol}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {air.pollutants.map((p) => {
                    const x = p.value / WHO_GUIDELINE[p.key];
                    return (
                      <tr key={p.key} className="border-t border-border">
                        <th scope="row" className="py-1 pr-6 text-left font-normal">
                          {m.pollutants[p.key]}
                        </th>
                        <td className="py-1 pr-6 text-right tabular-nums">{f.num(p.value, p.value < 10 ? 1 : 0)}</td>
                        <td className={`py-1 ${x >= 1 ? 'font-medium' : 'text-muted'}`}>{x >= 1 ? m.whoTimes(f.num(x, 1)) : m.whoUnder}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              <p className="mt-2 text-sm text-muted">{m.whoNote}</p>
            </section>
          )}

          {chart.length > 0 && (
            <section aria-labelledby="air-hours" className="mt-8">
              <h2 id="air-hours" className="text-xl">
                {m.hoursHeading}
              </h2>
              {restOfToday.length > 0 && (
                <p className="mt-2 font-medium" id="air-cleanest">
                  {restOfToday.every((h) => h.aqi <= 50)
                    ? m.allGood
                    : window
                      ? m.cleanest(
                          clock(window.start),
                          clock(window.end),
                          f.int(Math.round(window.aqi)),
                          m.bands[usBand(window.aqi)].toLocaleLowerCase(intl),
                        )
                      : null}
                </p>
              )}
              <figure className="mt-3">
                <svg
                  viewBox={`0 0 ${chart.length * 6} 130`}
                  className="h-40 w-full"
                  preserveAspectRatio="none"
                  role="img"
                  aria-label={m.chartLabel(
                    `${day(chart[0]!.time.slice(0, 10))} ${clock(chart[0]!.time)}`,
                    `${day(chart[chart.length - 1]!.time.slice(0, 10))} ${clock(chart[chart.length - 1]!.time)}`,
                    f.int(Math.round(Math.min(...chart.map((h) => h.aqi)))),
                    f.int(Math.round(Math.max(...chart.map((h) => h.aqi)))),
                  )}
                >
                  {[50, 100, 150, 200, 300]
                    .filter((v) => v <= chartMax)
                    .map((v) => (
                      <line
                        key={v}
                        x1="0"
                        x2={chart.length * 6}
                        y1={120 - (v / chartMax) * 115}
                        y2={120 - (v / chartMax) * 115}
                        stroke="currentColor"
                        strokeOpacity="0.15"
                        strokeWidth="0.5"
                      />
                    ))}
                  {chart.map((h, k) => (
                    <rect
                      key={h.time}
                      x={k * 6 + 0.5}
                      width="5"
                      y={120 - (h.aqi / chartMax) * 115}
                      height={(h.aqi / chartMax) * 115}
                      fill={BAND_FILL[usBand(h.aqi)]}
                    />
                  ))}
                  {chart.map((h, k) =>
                    k > 0 && h.time.endsWith('T00:00') ? (
                      <line
                        key={`d${k}`}
                        x1={k * 6}
                        x2={k * 6}
                        y1="0"
                        y2="130"
                        stroke="currentColor"
                        strokeOpacity="0.5"
                        strokeWidth="0.6"
                      />
                    ) : null,
                  )}
                </svg>
                <figcaption className="relative mt-1 h-5 text-xs text-muted" aria-hidden="true">
                  {chart.map((h, k) =>
                    (k === 0 && (firstMidnight < 0 || firstMidnight > 14)) || (k > 0 && h.time.endsWith('T00:00')) ? (
                      <span key={h.time} className="absolute whitespace-nowrap" style={{ left: `${(k / chart.length) * 100}%` }}>
                        {day(h.time.slice(0, 10))}
                      </span>
                    ) : null,
                  )}
                </figcaption>
              </figure>
            </section>
          )}

          {air.days.length > 0 && (
            <section aria-labelledby="days" className="mt-8">
              <h2 id="days" className="text-xl">
                {m.daysHeading}
              </h2>
              <ul id="air-days" className="mt-3 divide-y divide-border border-y border-border">
                {air.days.map((d) => (
                  <li key={d.date} className="flex flex-wrap items-center gap-x-4 gap-y-1 py-3">
                    <span className="min-w-44 font-medium">{day(d.date)}</span>
                    <span className={`rounded-md px-2 py-0.5 text-sm ${BAND_STYLE[usBand(d.maxAqi)]}`}>{m.bands[usBand(d.maxAqi)]}</span>
                    <span className="text-sm text-muted">
                      {m.worstHour(f.int(Math.round(d.maxAqi)), m.bands[usBand(d.maxAqi)].toLocaleLowerCase(intl))}
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </>
      )}

      {inUS && (
        <p className="mt-8 max-w-prose">
          {m.usNote} <Link to={`/air-quality${placeQuery}`}>{m.usLink}</Link>
        </p>
      )}
      <section aria-labelledby="about" className="mt-12 max-w-prose">
        <h2 id="about" className="text-xl">
          {m.aboutHeading}
        </h2>
        <p className="mt-3">{m.about}</p>
        <p className="mt-3 text-sm text-muted">{m.credit}</p>
      </section>
      <LocaleNote />
    </article>
  );
}
