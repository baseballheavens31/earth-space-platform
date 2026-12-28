import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { PageHeader } from '../components/PageHeader';
import { PlacePicker, usePlace } from '../components/PlacePicker';
import { ErrorState, LoadingBlock } from '../components/States';
import zones from '../data/country-zones.json';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { OPEN_METEO_AQ_BASE } from '../lib/config';
import { AIR_QUERY, euBand, parseAir, usBand, type AirNow, type AqiBand } from '../lib/worldAir';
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
          </section>

          {air.pollutants.length > 0 && (
            <section aria-labelledby="pollutants" className="mt-8 max-w-prose">
              <h2 id="pollutants" className="text-xl">
                {m.pollutantsHeading}
              </h2>
              <dl className="mt-3 grid grid-cols-[auto_auto] gap-x-6 gap-y-1">
                {air.pollutants.map((p) => (
                  <div key={p.key} className="contents">
                    <dt>{m.pollutants[p.key]}</dt>
                    <dd className="tabular-nums">{f.num(p.value, p.value < 10 ? 1 : 0)} µg/m³</dd>
                  </div>
                ))}
              </dl>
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
