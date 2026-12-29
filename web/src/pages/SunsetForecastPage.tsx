import { useEffect, useState } from 'react';
import { PageHeader } from '../components/PageHeader';
import { PlacePicker, usePlace } from '../components/PlacePicker';
import { ErrorState, LoadingBlock } from '../components/States';
import { useNow } from '../hooks/useNow';
import { sunEdges, type SunEdge } from '../lib/goldenHour';
import { localMidnight } from '../lib/localDate';
import { usePageTitle } from '../hooks/usePageTitle';
import { OPEN_METEO_FORECAST_BASE } from '../lib/config';
import { sunriseDays, sunsetDays, type SunsetDay, type SunsetLevel } from '../lib/sunsetQuality';
import { LOCALES } from '../i18n/locales';
import { LocaleNote } from '../i18n/LocaleNote';
import { useI18n } from '../i18n/useLocale';
import { SUNSET_MESSAGES } from '../i18n/messages/sunset';

/** Sunset-sky swatches, each with text dark or light enough to read on it. */
const LEVEL_STYLE: Record<SunsetLevel, string> = {
  poor: 'bg-[#8b93a1] text-[#14181f]',
  fair: 'bg-[#f3d9a4] text-[#4d3400]',
  good: 'bg-[#f4a261] text-[#3d1800]',
  great: 'bg-gradient-to-r from-[#e76f51] to-[#b5179e] text-white',
};

export default function SunsetForecastPage() {
  const { locale, f } = useI18n();
  const m = SUNSET_MESSAGES[locale];
  usePageTitle(m.metaTitle);
  const now = new Date(useNow(60_000));
  const { place, setPlace } = usePlace();
  const [days, setDays] = useState<SunsetDay[] | null>(null);
  const [rises, setRises] = useState<SunsetDay[]>([]);
  const [error, setError] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const ctl = new AbortController();
    setDays(null);
    setError(false);
    fetch(
      `${OPEN_METEO_FORECAST_BASE}/v1/forecast?latitude=${place.lat.toFixed(3)}&longitude=${place.lon.toFixed(3)}&hourly=cloud_cover_low,cloud_cover_mid,cloud_cover_high,precipitation&daily=sunrise,sunset&forecast_days=7&timezone=auto`,
      { signal: ctl.signal },
    )
      .then(async (r) => {
        if (!r.ok) throw new Error(String(r.status));
        const j = (await r.json()) as {
          daily?: { time: string[]; sunset: string[]; sunrise?: string[] };
          hourly?: Parameters<typeof sunsetDays>[1];
        };
        if (!j.daily?.time || !j.hourly?.time) throw new Error('empty');
        setDays(sunsetDays(j.daily, j.hourly));
        setRises(j.daily.sunrise ? sunriseDays({ time: j.daily.time, sunrise: j.daily.sunrise }, j.hourly) : []);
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
  const clock = (iso: string) =>
    new Intl.DateTimeFormat(intl, { hour: 'numeric', minute: '2-digit', timeZone: 'UTC' }).format(new Date(`${iso}:00Z`));
  const pct = (n: number) => f.pct(n / 100);
  const t = (d: Date) => f.time(d, place.tz);
  const edgesFor = (date: string) => {
    const [y, mo, dd] = date.split('-').map(Number) as [number, number, number];
    return sunEdges(place.lat, place.lon, localMidnight(y, mo, dd, place.tz));
  };
  const point = (az: number) => m.points[Math.round((((az % 360) + 360) % 360) / 45) % 8]!;
  const light = (e: SunEdge | null, rising: boolean) =>
    e ? (
      <p className="mt-1 text-sm">
        {[e.golden && m.golden(t(e.golden.start), t(e.golden.end)), e.blue && m.blue(t(e.blue.start), t(e.blue.end))]
          .filter(Boolean)
          .join(', ')}
        {e.golden || e.blue ? '. ' : ''}
        {(rising ? m.risesIn : m.setsIn)(point(e.azimuth), `${Math.round(e.azimuth)}°`)}
      </p>
    ) : null;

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
      {days && days.length === 0 && <p className="mt-8 max-w-prose">{m.noSunset}</p>}
      {days && days.length > 0 && (
        <ol className="mt-8 grid gap-3 sm:grid-cols-2">
          {days.map((d, i) => {
            const r = rises.find((x) => x.date === d.date);
            const edges = edgesFor(d.date);
            return (
              <li key={d.date} className={`rounded-xl border border-border p-4 ${i === 0 ? 'sm:col-span-2' : ''}`}>
                <h2 className="text-lg">{dayName(d.date, i)}</h2>
                <div className={`mt-2 grid gap-4 ${i === 0 ? 'md:grid-cols-2' : ''}`}>
                  {r && (
                    <div data-edge="sunrise">
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <h3 className="text-base font-medium">{m.sunrise}</h3>
                        <span className="text-sm text-muted">{clock(r.sunset)}</span>
                      </div>
                      <p className="mt-1">
                        <span className={`inline-block rounded-md px-2.5 py-0.5 font-medium ${LEVEL_STYLE[r.level]}`}>
                          {m.levels[r.level]}
                        </span>
                      </p>
                      <p className="mt-1">{m.reasonsRise[r.reason]}</p>
                      <p className="mt-1 text-sm text-muted">{m.clouds(pct(r.low), pct(r.mid), pct(r.high))}</p>
                      {light(edges.rise, true)}
                    </div>
                  )}
                  <div data-edge="sunset">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h3 className="text-base font-medium">{m.sunset}</h3>
                      <span className="text-sm text-muted">{clock(d.sunset)}</span>
                    </div>
                    <p className="mt-1">
                      <span className={`inline-block rounded-md px-2.5 py-0.5 font-medium ${LEVEL_STYLE[d.level]}`}>
                        {m.levels[d.level]}
                      </span>
                    </p>
                    <p className="mt-1">{m.reasons[d.reason]}</p>
                    <p className="mt-1 text-sm text-muted">{m.clouds(pct(d.low), pct(d.mid), pct(d.high))}</p>
                    {light(edges.set, false)}
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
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
