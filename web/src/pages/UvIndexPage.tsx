import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { seriesAt, uvCategory, uvIndex } from '@esi/core';
import { sunPosition } from '@esi/core/light';
import { PageHeader } from '../components/PageHeader';
import { PlacePicker, usePlace } from '../components/PlacePicker';
import { useNow } from '../hooks/useNow';
import { useNwsWeather } from '../hooks/useNwsWeather';
import { usePageTitle } from '../hooks/usePageTitle';
import { startOfLocalDay } from '../lib/places';
import { OPEN_METEO_FORECAST_BASE } from '../lib/config';
import { burnMinutes, parseUvForecast, UV_QUERY, type SkinType, type UvForecast } from '../lib/uvForecast';

const COLORS = [
  '#4caf50',
  '#4caf50',
  '#4caf50',
  '#f2c40f',
  '#f2c40f',
  '#f2c40f',
  '#f28c28',
  '#f28c28',
  '#d7263d',
  '#d7263d',
  '#d7263d',
  '#7b2d8b',
];
const color = (u: number) => COLORS[Math.min(11, Math.max(0, Math.round(u)))]!;

const SKINS: { type: SkinType; label: string }[] = [
  { type: 1, label: 'Very fair, always burns' },
  { type: 2, label: 'Fair, burns easily' },
  { type: 3, label: 'Medium, sometimes burns' },
  { type: 4, label: 'Olive, rarely burns' },
  { type: 5, label: 'Brown, very rarely burns' },
  { type: 6, label: 'Dark brown or black' },
];

export default function UvIndexPage() {
  usePageTitle('UV index today');
  const nowMs = useNow(10 * 60_000);
  const now = useMemo(() => new Date(nowMs), [nowMs]);
  const { place, setPlace } = usePlace();
  const wx = useNwsWeather(place.lat, place.lon);
  const sky = wx.data?.skyCover ?? null;

  const [fc, setFc] = useState<UvForecast | null>(null);
  useEffect(() => {
    const ctl = new AbortController();
    setFc(null);
    fetch(`${OPEN_METEO_FORECAST_BASE}/v1/forecast?latitude=${place.lat.toFixed(3)}&longitude=${place.lon.toFixed(3)}&${UV_QUERY}`, {
      signal: ctl.signal,
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => setFc(j ? parseUvForecast(j) : null))
      .catch(() => undefined);
    return () => ctl.abort();
  }, [place.lat, place.lon]);
  const [skin, setSkin] = useState<SkinType>(2);

  const hours = useMemo(() => {
    const start = startOfLocalDay(now, place.tz);
    if (fc && fc.today.length === 24) {
      return fc.today.map((x, h) => ({
        h,
        t: new Date(start.getTime() + (h + 0.5) * 3_600_000),
        clear: x.clear,
        uvi: x.uvi,
        cloud: null as number | null,
      }));
    }
    return Array.from({ length: 24 }, (_, h) => {
      const t = new Date(start.getTime() + (h + 0.5) * 3_600_000);
      const alt = sunPosition(place.lat, place.lon, t).altitude;
      const cloud = sky ? seriesAt(sky, t.getTime()) : null;
      return { h, t, clear: uvIndex(alt), uvi: uvIndex(alt, cloud), cloud };
    });
  }, [now, place.lat, place.lon, place.tz, sky, fc]);
  const peak = hours.reduce((a, b) => (b.uvi > a.uvi ? b : a));
  const cat = uvCategory(peak.uvi);
  const above3 = hours.filter((x) => x.uvi >= 3);
  const clock = (d: Date) => new Intl.DateTimeFormat('en-US', { timeZone: place.tz ?? undefined, hour: 'numeric' }).format(d);
  const max = Math.max(11, ...hours.map((x) => x.clear));

  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Weather', to: '/weather' }, { label: 'UV index' }]}
        title="UV index today"
        lede="How strong the Sun’s ultraviolet light will be at your place today, hour by hour and through the week, when you need protection, and how long before your skin burns."
      />
      <PlacePicker place={place} setPlace={setPlace} now={now} />

      <section aria-labelledby="peak-heading" className="mt-8 border-l-4 bg-surface px-5 py-5" style={{ borderColor: color(peak.uvi) }}>
        <h2 id="peak-heading" className="text-sm font-medium text-muted">
          Today’s peak in {place.name}
        </h2>
        <p className="mt-1 font-display text-4xl">
          {Math.round(peak.uvi)} · {cat.label}
        </p>
        <p className="mt-2">
          {peak.uvi < 1 ? 'The Sun stays too low today for meaningful UV.' : `Around ${clock(peak.t)}. ${cat.advice}`}
          {above3.length > 0 &&
            ` Protection is recommended from about ${clock(above3[0]!.t)} to ${clock(new Date(above3[above3.length - 1]!.t.getTime() + 3_600_000))}.`}
        </p>
      </section>

      <section aria-labelledby="hours-heading" className="mt-12">
        <h2 id="hours-heading" className="text-3xl">
          Hour by hour
        </h2>
        <div
          className="mt-5 flex h-48 max-w-4xl items-end gap-1"
          role="img"
          aria-label={`Bar chart of the UV index each hour today in ${place.name}, peaking at ${Math.round(peak.uvi)} around ${clock(peak.t)}.`}
        >
          {hours.map((x) => (
            <div key={x.h} className="flex h-full min-w-0 flex-1 flex-col items-center gap-1" aria-hidden="true">
              <div className="flex w-full flex-1 items-end">
                <div
                  className="w-full rounded-t"
                  style={{ height: `${(x.uvi / max) * 100}%`, minHeight: x.uvi > 0.2 ? 2 : 0, background: color(x.uvi) }}
                />
              </div>
              <span className="h-3 whitespace-nowrap text-[0.6rem] leading-3 text-muted">{x.h % 3 === 0 ? clock(x.t).replace(' ', '') : ''}</span>
            </div>
          ))}
        </div>
        <p className="mt-3 max-w-3xl text-sm text-muted">
          {fc
            ? 'Forecast from Open-Meteo (ECMWF and Copernicus CAMS models), which allows for cloud and the ozone layer.'
            : sky
              ? 'Estimated from the Sun’s height and the National Weather Service cloud forecast.'
              : 'Clear-sky estimate from the Sun’s height (no cloud forecast for this place, so cloudy hours will be lower).'}{' '}
          Snow, water and sand reflect UV and raise it; high altitude adds about 10% per 1,000 m.
        </p>
      </section>

      {fc && fc.days.length > 1 && (
        <section aria-labelledby="week-heading" className="mt-12">
          <h2 id="week-heading" className="text-3xl">
            Highest UV each day this week
          </h2>
          <ol className="mt-4 grid max-w-4xl grid-cols-2 gap-2 sm:grid-cols-7" id="uv-week">
            {fc.days.map((d, i) => (
              <li key={d.date} className="rounded-lg border border-border px-3 py-2">
                <span className="block text-sm text-muted">
                  {i === 0
                    ? 'Today'
                    : new Intl.DateTimeFormat('en-US', { weekday: 'short', month: 'short', day: 'numeric', timeZone: 'UTC' }).format(
                        new Date(`${d.date}T12:00:00Z`),
                      )}
                </span>
                <span className="mt-1 flex items-center gap-2 font-display text-2xl">
                  <span aria-hidden="true" className="inline-block h-3 w-3 rounded-full" style={{ background: color(d.max) }} />
                  {Math.round(d.max)}
                </span>
                <span className="text-sm">{uvCategory(d.max).label}</span>
              </li>
            ))}
          </ol>
        </section>
      )}

      <section aria-labelledby="burn-heading" className="mt-12 max-w-3xl">
        <h2 id="burn-heading" className="text-3xl">
          How long before you burn
        </h2>
        <fieldset className="mt-4">
          <legend className="text-sm text-muted">Your skin</legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {SKINS.map((k) => (
              <button
                key={k.type}
                type="button"
                aria-pressed={skin === k.type}
                onClick={() => setSkin(k.type)}
                className={`rounded-full border px-3 py-1.5 text-sm ${skin === k.type ? 'border-accent bg-surface font-medium' : 'border-border'}`}
              >
                {k.label}
              </button>
            ))}
          </div>
        </fieldset>
        <p className="mt-4 font-display text-xl" id="burn-time">
          {(() => {
            const min = burnMinutes(peak.uvi, skin);
            return min == null
              ? 'Burning is unlikely today: the UV stays very low.'
              : `At today’s peak of ${Math.round(peak.uvi)}, unprotected skin like yours may start to redden after about ${min} minutes.`;
          })()}
        </p>
        <p className="mt-2 text-sm text-muted">
          A rough guide from the UV dose that reddens each skin type. Sunscreen used properly stretches it (SPF 30 by up to about 30 times
          in tests, far less in real use), and sand, water and snow shorten it. Children and anyone on light-sensitising medicines burn
          sooner.
        </p>
      </section>

      <section aria-labelledby="scale-heading" className="mt-14 max-w-3xl">
        <h2 id="scale-heading" className="text-3xl">
          What the numbers mean
        </h2>
        <ul className="mt-4 list-none space-y-2 p-0">
          {[1, 4, 6, 9, 11].map((u) => (
            <li key={u} className="flex gap-3">
              <span className="inline-block h-5 w-5 shrink-0 rounded" style={{ background: color(u) }} aria-hidden="true" />
              <span>
                <strong className="font-medium">{uvCategory(u).label}</strong> (
                {u === 1 ? '0–2' : u === 4 ? '3–5' : u === 6 ? '6–7' : u === 9 ? '8–10' : '11+'}): {uvCategory(u).advice}
              </span>
            </li>
          ))}
        </ul>
        <p className="mt-4">
          The UV index follows the World Health Organization scale. Fair skin can burn in under 15 minutes at a UV index of 10 or more. UV
          passes through light cloud, so a hazy day can still burn. See also <Link to="/golden-hour">golden hour and the Sun’s height now</Link>.
        </p>
      </section>
    </div>
  );
}
