import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { moonState, sunDay } from '@esi/core/sky';
import { PageHeader } from '../components/PageHeader';
import { PlacePicker, usePlace } from '../components/PlacePicker';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { solunar } from '../lib/batch9';
import { OPEN_METEO_FORECAST_BASE } from '../lib/config';
import { markNearSun, rateDay, type MarkedPeriod } from '../lib/fishingDay';
import { skyFor, type Sky } from '../lib/worldWeather';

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
  usePageTitle('Solunar fishing and hunting times today');
  const nowMs = useNow(15 * 60_000);
  const now = useMemo(() => new Date(nowMs), [nowMs]);
  const { place, setPlace } = usePlace();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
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
  const fmt = (d: Date) => new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit', timeZone: place.tz ?? undefined }).format(d);
  const dayName = (d: Date) => new Intl.DateTimeFormat('en-US', { weekday: 'long', month: 'short', day: 'numeric', timeZone: place.tz ?? undefined }).format(d);
  const today = days[0];
  const { week, failed } = useWeek(place.lat, place.lon);
  const ymd = (d: Date) => new Intl.DateTimeFormat('en-CA', { timeZone: place.tz ?? undefined }).format(d);
  const weatherFor = (d: Date) => week?.find((w) => w.date === ymd(d)) ?? null;
  const weatherLine = (w: DayWeather) =>
    `${SKY_WORDS[w.sky][0]!.toUpperCase()}${SKY_WORDS[w.sky].slice(1)}, ${Math.round(w.high)}°F / ${Math.round(w.low)}°F, wind up to ${Math.round(w.wind)} mph${w.rain != null ? `, ${Math.round(w.rain)}% chance of rain or snow` : ''}`;
  const sunLine = (s: { sunrise: Date | null; sunset: Date | null }) =>
    s.sunrise && s.sunset ? `Sunrise ${fmt(s.sunrise)}, sunset ${fmt(s.sunset)}` : 'No sunrise or sunset today';
  const peakNote = (p: MarkedPeriod) => (p.nearSun ? ` · at ${p.nearSun}, the best of all` : '');

  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Moon calendar', to: '/moon-calendar' }, { label: 'Solunar times' }]}
        title="Solunar fishing and hunting times"
        lede="The traditional best times to fish and hunt each day, worked out from when the Moon is overhead, underfoot, rising and setting where you are, for the next seven days."
      />
      <PlacePicker place={place} setPlace={setPlace} now={now} />

      {today && (
        <section aria-labelledby="sum-heading" className="mt-8 border-l-4 border-trace bg-surface px-5 py-5">
          <h2 id="sum-heading" className="text-2xl">Today: {today.rating.toLowerCase()} day</h2>
          <p className="mt-1 text-muted">
            {sunLine(today.sun)}. {today.moon.phaseName}, {Math.round(today.moon.illuminatedFraction * 100)}% lit.
          </p>
          <ul className="mt-3 list-none p-0">
            {today.periods.map((p) => (
              <li key={p.start.getTime()} className="py-1">
                <strong>{p.kind === 'major' ? 'Major' : 'Minor'}</strong> {fmt(p.start)} to {fmt(p.end)}{' '}
                <span className="text-muted">
                  ({p.why.toLowerCase()}){peakNote(p)}
                </span>
              </li>
            ))}
          </ul>
          <p id="fish-weather" className="mt-3">
            {weatherFor(today.start) ? `Weather: ${weatherLine(weatherFor(today.start)!)}.` : failed ? 'The weather forecast could not be loaded; the times above do not depend on it.' : 'Loading the weather…'}
          </p>
        </section>
      )}

      {days.length > 1 && (
        <section aria-labelledby="week-heading" className="mt-10">
          <h2 id="week-heading" className="text-2xl">The week ahead</h2>
          <ul className="mt-3 max-w-3xl list-none p-0">
            {days.slice(1).map((d) => (
              <li key={d.start.getTime()} className="border-t border-border py-3">
                <span className="font-medium">{dayName(d.start)}</span> <span className="text-sm text-muted">· {d.rating} · {d.moon.phaseName}</span>
                <span className="block text-sm">
                  {d.periods.map((p) => `${p.kind === 'major' ? 'Major' : 'Minor'} ${fmt(p.start)}–${fmt(p.end)}${p.nearSun ? ` (at ${p.nearSun})` : ''}`).join('; ')}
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
        <h2 className="text-2xl">About solunar tables</h2>
        <p className="mt-3">
          The solunar theory was put forward by John Alden Knight in 1926: fish and game are said to be most active when the Moon is overhead or underfoot (major
          periods, about two hours) and when it rises or sets (minor periods, about an hour), especially near new and full Moon. Many anglers swear by it, but
          scientific support is mixed; water temperature, light, weather and tides usually matter more.
        </p>
        <p className="mt-3">
          How the days are rated: best within about three days of new or full Moon, good a little further out, poor around the quarter Moons and average in
          between. A period that falls within half an hour of sunrise or sunset, when fish feed most anyway, lifts the day one step. The weather comes from
          the Open-Meteo forecast; a stable barometer and light wind usually beat any table.
        </p>
        <p className="mt-3">
          On the coast, check <Link to="/tide-times">tide times</Link>; for conditions, the <Link to="/wind-forecast">wind forecast</Link> and <Link to="/barometric-pressure">barometer</Link>.
        </p>
        <p className="mt-3 text-sm text-muted">Moon positions computed in your browser with astronomy-engine. Days run midnight to midnight in the place’s time zone; some days have only one major or minor period.</p>
      </section>
    </div>
  );
}
