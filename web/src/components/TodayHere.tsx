/**
 * "Today in <place>" on the five home pages: weather now, Sun, Moon, UV and air quality for the visitor's
 * place (their first saved place, else the city of their time zone), each linking to the full tool there.
 */
import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router';
import { moonState, sunDay } from '@esi/core/sky';
import { MoonDisc } from './MoonDisc';
import { useNow } from '../hooks/useNow';
import { PlacePicker, usePlace } from './PlacePicker';
import { useI18n } from '../i18n/useLocale';
import { alternates } from '../i18n/twins';
import { cityName } from '../i18n/places';
import { TODAY_HERE_MESSAGES, uvBand } from '../i18n/messages/todayHere';
import { WORLD_WEATHER_MESSAGES } from '../i18n/messages/worldWeather';
import { WORLD_AIR_MESSAGES } from '../i18n/messages/worldAir';
import { WIDGET_MESSAGES } from '../i18n/messages/widgets';
import { OPEN_METEO_AQ_BASE, OPEN_METEO_FORECAST_BASE } from '../lib/config';
import { placeQuery, startOfLocalDay } from '../lib/places';
import { FORECAST_QUERY, parseForecast, SKY_ICON, type WorldForecast } from '../lib/worldWeather';
import { AIR_QUERY, parseAir, usBand, type AirNow } from '../lib/worldAir';

type Load<T> = T | 'loading' | 'error';

function useJson<T>(url: string, parse: (j: never) => T | null): Load<T> {
  const [v, setV] = useState<Load<T>>('loading');
  useEffect(() => {
    const ctl = new AbortController();
    setV('loading');
    fetch(url, { signal: ctl.signal })
      .then(async (r) => {
        if (!r.ok) throw new Error(String(r.status));
        const p = parse((await r.json()) as never);
        setV(p ?? 'error');
      })
      .catch((e) => {
        if ((e as Error).name !== 'AbortError') setV('error');
      });
    return () => ctl.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [url]);
  return v;
}

export function TodayHere({ now }: { now: Date }) {
  const { locale, f } = useI18n();
  const m = TODAY_HERE_MESSAGES[locale];
  const { place, setPlace } = usePlace();
  const en = locale === 'en';
  const at = `latitude=${place.lat.toFixed(3)}&longitude=${place.lon.toFixed(3)}`;
  const fc = useJson<WorldForecast>(`${OPEN_METEO_FORECAST_BASE}/v1/forecast?${at}&${FORECAST_QUERY}`, parseForecast as never);
  const air = useJson<AirNow>(`${OPEN_METEO_AQ_BASE}/v1/air-quality?${at}&${AIR_QUERY}`, parseAir as never);
  const dayKey = startOfLocalDay(now, place.tz).getTime();
  const sun = useMemo(() => sunDay(place.lat, place.lon, new Date(dayKey)), [place.lat, place.lon, dayKey]);
  const moon = useMemo(() => moonState(now), [Math.floor(now.getTime() / 600_000)]); // eslint-disable-line react-hooks/exhaustive-deps

  const q = `?${placeQuery(place)}`;
  const to = (en: string) => (alternates(en)[locale] ?? en) + q;
  const temp = (c: number) =>
    en ? `${f.int(Math.round(c))} °C (${f.int(Math.round((c * 9) / 5 + 32))} °F)` : `${f.int(Math.round(c))} °C`;
  const short = (c: number) => (en ? `${f.int(Math.round((c * 9) / 5 + 32))}°F` : `${f.int(Math.round(c))}°`);
  const name = cityName(place.name, locale);
  const today = fc !== 'loading' && fc !== 'error' ? fc.days[0] : null;
  const dl = sun.dayLengthMin;

  const tile = 'flex flex-col rounded-xl border border-border bg-surface p-4';
  const label = 'text-sm text-muted';
  const more = 'mt-auto pt-3 text-sm font-medium';
  const pending = (v: unknown) =>
    v === 'loading' ? <p className="mt-2 text-muted">{m.loading}</p> : <p className="mt-2 text-muted">{m.unavailable}</p>;

  return (
    <section aria-labelledby="today-here-heading" className="mt-2" id="today-here">
      <h2 id="today-here-heading" className="text-2xl sm:text-3xl">
        {m.heading(name)}
      </h2>
      <p className="mt-1 text-muted">{m.lede}</p>
      <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <div className={tile} id="today-weather">
          <p className={label}>{m.weather}</p>
          {fc === 'loading' || fc === 'error' ? (
            pending(fc)
          ) : (
            <>
              <p className="mt-1 font-display text-2xl">
                <span aria-hidden="true">{SKY_ICON[fc.current.sky]} </span>
                {temp(fc.current.temp)}
              </p>
              <p>{WORLD_WEATHER_MESSAGES[locale].skies[fc.current.sky]}</p>
              {today && (
                <p className="text-sm text-muted">
                  {m.highLow(short(today.high), short(today.low))}
                  {today.rainChance != null ? `. ${m.rain(f.pct(today.rainChance / 100))}` : ''}
                </p>
              )}
            </>
          )}
          <Link className={more} to={to('/world-weather')}>
            {m.links.weather}
          </Link>
        </div>

        <div className={tile} id="today-sun">
          <p className={label}>{m.sun}</p>
          {sun.regime === 'polar-day' ? (
            <p className="mt-1">{m.polarDay}</p>
          ) : sun.regime === 'polar-night' ? (
            <p className="mt-1">{m.polarNight}</p>
          ) : (
            <>
              <p className="mt-1 font-display text-xl">
                {m.riseSet(sun.sunrise ? f.time(sun.sunrise, place.tz) : '–', sun.sunset ? f.time(sun.sunset, place.tz) : '–')}
              </p>
              {dl != null && <p className="text-sm text-muted">{m.dayLength(Math.floor(dl / 60), Math.round(dl % 60) % 60)}</p>}
            </>
          )}
          <Link className={more} to={to('/sunrise-sunset')}>
            {m.links.sun}
          </Link>
        </div>

        <div className={tile} id="today-moon">
          <p className={label}>{m.moon}</p>
          <div className="mt-1 flex items-center gap-3">
            <MoonDisc fraction={moon.illuminatedFraction} waxing={moon.waxing} southern={place.lat < 0} size={44} />
            <div>
              <p className="font-display text-lg leading-tight">{WIDGET_MESSAGES[locale].phases[moon.phaseName] ?? moon.phaseName}</p>
              <p className="text-sm text-muted">{m.lit(f.pct(moon.illuminatedFraction))}</p>
            </div>
          </div>
          <Link className={more} to={to('/moon-phase-today')}>
            {m.links.moon}
          </Link>
        </div>

        <div className={tile} id="today-uv">
          <p className={label}>{m.uv}</p>
          {!today || today.uv == null ? (
            pending(fc === 'loading' ? 'loading' : 'error')
          ) : (
            <>
              <p className="mt-1 font-display text-2xl">
                {f.num(today.uv, 0)} <span className="text-base">{m.uvBands[uvBand(today.uv)]}</span>
              </p>
              <p className="text-sm text-muted">{m.uvMax}</p>
            </>
          )}
          <Link className={more} to={en ? `/uv-index${q}` : to('/world-weather')}>
            {m.links.uv}
          </Link>
        </div>

        <div className={tile} id="today-air">
          <p className={label}>{m.air}</p>
          {air === 'loading' || air === 'error' ? (
            pending(air)
          ) : (
            <>
              <p className="mt-1 font-display text-2xl">
                {f.int(Math.round(air.usAqi))} <span className="text-base">{WORLD_AIR_MESSAGES[locale].bands[usBand(air.usAqi)]}</span>
              </p>
              <p className="text-sm text-muted">{m.airNow}</p>
            </>
          )}
          <Link className={more} to={to('/world-air-quality')}>
            {m.links.air}
          </Link>
        </div>
      </div>
      <details className="mt-3">
        <summary className="cursor-pointer text-sm font-medium">{m.change}</summary>
        <div className="mt-3">
          <PlacePicker place={place} setPlace={setPlace} now={now} />
        </div>
      </details>
    </section>
  );
}

/** Rendered after mount only: the place, the clock and the data all belong to the visitor's browser. */
export function TodayHereBlock() {
  const nowMs = useNow(60_000);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const m = TODAY_HERE_MESSAGES[useI18n().locale];
  if (!mounted)
    return (
      <section aria-labelledby="today-here-heading" className="mt-2" id="today-here">
        <h2 id="today-here-heading" className="text-2xl sm:text-3xl">
          {m.heading('…')}
        </h2>
        <p className="mt-1 text-muted">{m.lede}</p>
      </section>
    );
  return <TodayHere now={new Date(nowMs)} />;
}
