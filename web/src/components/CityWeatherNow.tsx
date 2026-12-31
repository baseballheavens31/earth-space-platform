/** One tile of a <dl>: the weather in a city now and today's high and low, from Open-Meteo, linking to the full forecast there. */
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { OPEN_METEO_FORECAST_BASE } from '../lib/config';
import { FORECAST_QUERY, parseForecast, SKY_ICON, type WorldForecast } from '../lib/worldWeather';
import { useI18n } from '../i18n/useLocale';
import { TODAY_HERE_MESSAGES } from '../i18n/messages/todayHere';
import { WORLD_WEATHER_MESSAGES } from '../i18n/messages/worldWeather';

export function CityWeatherNow({
  lat,
  lon,
  forecastLink,
  fahrenheitFirst,
}: {
  lat: number;
  lon: number;
  forecastLink: string;
  fahrenheitFirst: boolean;
}) {
  const { locale, f } = useI18n();
  const m = TODAY_HERE_MESSAGES[locale];
  const [fc, setFc] = useState<WorldForecast | 'loading' | 'error'>('loading');
  useEffect(() => {
    const ctl = new AbortController();
    setFc('loading');
    fetch(`${OPEN_METEO_FORECAST_BASE}/v1/forecast?latitude=${lat.toFixed(3)}&longitude=${lon.toFixed(3)}&${FORECAST_QUERY}`, {
      signal: ctl.signal,
    })
      .then(async (r) => {
        if (!r.ok) throw new Error(String(r.status));
        setFc(parseForecast(await r.json()) ?? 'error');
      })
      .catch((e) => {
        if ((e as Error).name !== 'AbortError') setFc('error');
      });
    return () => ctl.abort();
  }, [lat, lon]);

  const F = (c: number) => Math.round((c * 9) / 5 + 32);
  // English pages give both scales, Fahrenheit first in the US; other languages use Celsius.
  const temp = (c: number) =>
    locale !== 'en'
      ? `${f.int(Math.round(c))} °C`
      : fahrenheitFirst
        ? `${F(c)} °F (${Math.round(c)} °C)`
        : `${Math.round(c)} °C (${F(c)} °F)`;
  const short = (c: number) => (locale !== 'en' ? `${f.int(Math.round(c))}°` : fahrenheitFirst ? `${F(c)}°F` : `${Math.round(c)}°C`);
  const today = fc !== 'loading' && fc !== 'error' ? fc.days[0] : null;

  return (
    <div className="border-t border-border pt-3" id="city-weather">
      <dt className="text-sm text-muted">{m.weather}</dt>
      <dd className="mt-1" aria-live="polite">
        {fc === 'loading' ? (
          <span className="text-muted">{m.loading}</span>
        ) : fc === 'error' ? (
          <span className="text-muted">{m.unavailable}</span>
        ) : (
          <>
            <span className="block font-display text-xl">
              <span aria-hidden="true">{SKY_ICON[fc.current.sky]} </span>
              {temp(fc.current.temp)}
            </span>
            <span className="block">{WORLD_WEATHER_MESSAGES[locale].skies[fc.current.sky]}</span>
            {today && (
              <span className="block text-sm text-muted">
                {m.highLow(short(today.high), short(today.low))}
                {today.rainChance != null ? `. ${m.rain(f.pct(today.rainChance / 100))}` : ''}
              </span>
            )}
          </>
        )}
      </dd>
      <dd>
        <Link className="text-sm" to={forecastLink}>
          {m.links.weather}
        </Link>
      </dd>
    </div>
  );
}
