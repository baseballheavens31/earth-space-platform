import { useEffect, useMemo, useState } from 'react';
import { moonState, sunDay } from '@esi/core/sky';
import { PageHeader } from '../components/PageHeader';
import { PlacePicker, usePlace } from '../components/PlacePicker';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { solunar } from '../lib/batch9';
import { OPEN_METEO_FORECAST_BASE } from '../lib/config';
import { markNearSun, rateDay, type MarkedPeriod } from '../lib/fishingDay';
import { skyFor, type Sky } from '../lib/worldWeather';
import { LOCALES } from '../i18n/locales';
import { LocaleNote } from '../i18n/LocaleNote';
import { useI18n } from '../i18n/useLocale';
import { FISHING_MESSAGES, type SolunarWhy } from '../i18n/messages/fishingTimes';
import { WIDGET_MESSAGES } from '../i18n/messages/widgets';
import { WORLD_WEATHER_MESSAGES } from '../i18n/messages/worldWeather';
import { LocalFaq, Rich, pathIn } from '../i18n/batches/t04-shared';
import { isPrerender, useReady } from '../lib/prerender';

interface DayWeather { date: string; sky: Sky; high: number; low: number; rain: number | null; wind: number }
const SKY_WORDS: Record<Sky, string> = {
  clear: 'clear', mainlyClear: 'mostly clear', partlyCloudy: 'partly cloudy', overcast: 'cloudy', fog: 'fog', drizzle: 'drizzle', freezingDrizzle: 'freezing drizzle',
  rainLight: 'light rain', rain: 'rain', rainHeavy: 'heavy rain', freezingRain: 'freezing rain', snowLight: 'light snow', snow: 'snow', snowHeavy: 'heavy snow',
  showers: 'showers', heavyShowers: 'heavy showers', snowShowers: 'snow showers', thunder: 'thunderstorms', thunderHail: 'thunderstorms with hail',
};

function useWeek(lat: number, lon: number) {
  const [week, setWeek] = useState<DayWeather[] | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    const ctl = new AbortController();
    setWeek(null);
    setFailed(false);
    const q = 'daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,wind_speed_10m_max&temperature_unit=fahrenheit&wind_speed_unit=mph&forecast_days=8&past_days=1&timezone=auto';
    fetch(`${OPEN_METEO_FORECAST_BASE}/v1/forecast?latitude=${lat.toFixed(3)}&longitude=${lon.toFixed(3)}&${q}`, { signal: ctl.signal })
      .then(async (r) => {
        if (!r.ok) throw new Error(String(r.status));
        const d = (await r.json()).daily as Record<string, (number | null)[]> & { time: string[] };
        setWeek(d.time.map((date, i) => ({ date, sky: skyFor(d.weather_code?.[i] ?? 3), high: d.temperature_2m_max?.[i] ?? 0, low: d.temperature_2m_min?.[i] ?? 0, rain: d.precipitation_probability_max?.[i] ?? null, wind: d.wind_speed_10m_max?.[i] ?? 0 })));
      })
      .catch((e) => {
        if ((e as Error).name !== 'AbortError') setFailed(true);
      });
    return () => ctl.abort();
  }, [lat, lon]);
  return { week, failed };
}

export default function FishingTimesPage() {
  const { locale, f } = useI18n();
  const t = FISHING_MESSAGES[locale];
  usePageTitle(locale === 'en' ? 'Solunar fishing and hunting times today' : t.metaTitle);
  const en = locale === 'en';
  const phase = (name: string) => (en ? name : (WIDGET_MESSAGES[locale].phases[name] ?? name));
  const nowMs = useNow(15 * 60_000);
  const now = useMemo(() => new Date(nowMs), [nowMs]);
  const { place, setPlace } = usePlace();
  // In the prerendered HTML too: for New York (or the address's place) on the build day (lib/prerender.ts).
  const mounted = useReady();
  const days = useMemo(() => {
    if (!mounted) return [];
    // Local midnight for the place, from its time zone.
    const parts = new Intl.DateTimeFormat('en-US', { timeZone: place.tz ?? undefined, hour: 'numeric', minute: 'numeric', hourCycle: 'h23' }).formatToParts(now);
    const h = Number(parts.find((p) => p.type === 'hour')?.value ?? 0), m = Number(parts.find((p) => p.type === 'minute')?.value ?? 0);
    const midnight = Math.floor((nowMs - (h * 60 + m) * 60_000) / 60_000) * 60_000;
    return Array.from({ length: 7 }, (_, i) => {
      const start = new Date(midnight + i * 86_400_000);
      const sun = sunDay(place.lat, place.lon, start);
      const periods = markNearSun(solunar(place.lat, place.lon, start), sun.sunrise, sun.sunset);
      const moon = moonState(new Date(start.getTime() + 12 * 3_600_000));
      return { start, periods, moon, sun, rating: rateDay(moon.illuminatedFraction, periods) };
    });
  }, [mounted, place.lat, place.lon, place.tz, nowMs, now]);
  const fmt = (d: Date) => f.time(d, place.tz);
  const dayName = (d: Date) => {
    const s = new Intl.DateTimeFormat(LOCALES[locale].intl, { weekday: 'long', month: 'short', day: 'numeric', timeZone: place.tz ?? undefined }).format(d);
    return s.charAt(0).toUpperCase() + s.slice(1);
  };
  const today = days[0];
  const { week, failed } = useWeek(place.lat, place.lon);
  const ymd = (d: Date) => new Intl.DateTimeFormat('en-CA', { timeZone: place.tz ?? undefined }).format(d);
  const weatherFor = (d: Date) => week?.find((w) => w.date === ymd(d)) ?? null;
  const toC = (fh: number) => ((fh - 32) * 5) / 9;
  const weatherLine = (w: DayWeather) =>
    en
      ? t.weatherLine(
          `${SKY_WORDS[w.sky][0]!.toUpperCase()}${SKY_WORDS[w.sky].slice(1)}`,
          `${Math.round(w.high)}°F`,
          `${Math.round(w.low)}°F`,
          `${Math.round(w.wind)} mph`,
          w.rain != null ? `${Math.round(w.rain)}%` : null,
        )
      : t.weatherLine(
          WORLD_WEATHER_MESSAGES[locale].skies[w.sky],
          `${f.int(Math.round(toC(w.high)))} °C`,
          `${f.int(Math.round(toC(w.low)))} °C`,
          `${f.int(Math.round(w.wind * 1.609344))} km/h`,
          w.rain != null ? f.pct(Math.round(w.rain) / 100) : null,
        );
  const sunLine = (s: { sunrise: Date | null; sunset: Date | null }) => (s.sunrise && s.sunset ? t.sunLine(fmt(s.sunrise), fmt(s.sunset)) : t.noSun);
  const peakNote = (p: MarkedPeriod) => (p.nearSun ? t.peak(p.nearSun) : '');

  return (
    <div>
      <PageHeader
        crumbs={[
          { label: t.home, to: en ? '/' : LOCALES[locale].prefix },
          { label: t.crumbParent, to: pathIn('/moon-calendar', locale) },
          { label: t.crumb },
        ]}
        title={t.title}
        lede={t.lede}
      />
      <PlacePicker place={place} setPlace={setPlace} now={now} />

      {today && (
        <section aria-labelledby="sum-heading" className="mt-8 border-l-4 border-trace bg-surface px-5 py-5">
          <h2 id="sum-heading" className="text-2xl">{t.today(today.rating)}</h2>
          <p className="mt-1 text-muted">
            {sunLine(today.sun)}. {phase(today.moon.phaseName)}, {t.lit(f.pct(Math.round(today.moon.illuminatedFraction * 100) / 100))}.
          </p>
          <ul className="mt-3 list-none p-0">
            {today.periods.map((p) => (
              <li key={p.start.getTime()} className="py-1">
                <strong>{p.kind === 'major' ? t.major : t.minor}</strong> {t.span(fmt(p.start), fmt(p.end))}{' '}
                <span className="text-muted">
                  ({t.why[p.why as SolunarWhy] ?? p.why.toLowerCase()}){peakNote(p)}
                </span>
              </li>
            ))}
          </ul>
          {/* The weather loads only in the browser: the prerendered HTML leaves the line out rather than say "loading". */}
          {!isPrerender() && (
            <p id="fish-weather" className="mt-3">
              {weatherFor(today.start) ? t.weather(weatherLine(weatherFor(today.start)!)) : failed ? t.weatherFailed : t.weatherLoading}
            </p>
          )}
        </section>
      )}

      {days.length > 1 && (
        <section aria-labelledby="week-heading" className="mt-10">
          <h2 id="week-heading" className="text-2xl">{t.weekHeading}</h2>
          <ul className="mt-3 max-w-3xl list-none p-0">
            {days.slice(1).map((d) => (
              <li key={d.start.getTime()} className="border-t border-border py-3">
                <span className="font-medium">{dayName(d.start)}</span> <span className="text-sm text-muted">· {t.rating[d.rating]} · {phase(d.moon.phaseName)}</span>
                <span className="block text-sm">
                  {d.periods.map((p) => `${p.kind === 'major' ? t.major : t.minor} ${fmt(p.start)}–${fmt(p.end)}${p.nearSun ? t.weekPeak(p.nearSun) : ''}`).join('; ')}
                </span>
                <span className="block text-sm text-muted">
                  {sunLine(d.sun)}
                  {weatherFor(d.start) ? `. ${weatherLine(weatherFor(d.start)!)}` : ''}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="mt-12 max-w-prose">
        <h2 className="text-2xl">{t.aboutHeading}</h2>
        {t.about.map((p) => (
          <p key={p} className="mt-3">
            <Rich text={p} locale={locale} />
          </p>
        ))}
        <p className="mt-3 text-sm text-muted">{t.credit}</p>
      </section>
      <LocalFaq locale={locale} items={t.faq} />
      <LocaleNote />
    </div>
  );
}
