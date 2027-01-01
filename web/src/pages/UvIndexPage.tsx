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
import { LocaleNote } from '../i18n/LocaleNote';
import { LOCALES } from '../i18n/locales';
import { cityName } from '../i18n/places';
import { useI18n } from '../i18n/useLocale';
import { UV_MESSAGES, uvBand } from '../i18n/messages/uvIndex';
import { LocalFaq } from '../i18n/batches/t11Ui';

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

const SKINS: SkinType[] = [1, 2, 3, 4, 5, 6];

export default function UvIndexPage() {
  const { locale, f } = useI18n();
  const m = UV_MESSAGES[locale];
  const en = locale === 'en';
  usePageTitle(en ? 'UV index today' : m.metaTitle);
  const uvCat = (u: number) => (en ? uvCategory(u) : m.bands[uvBand(u)]);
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
  const cat = uvCat(peak.uvi);
  const above3 = hours.filter((x) => x.uvi >= 3);
  // Each hour's time is its middle; other languages show the hour it starts, on the 24-hour clock.
  const clock = (d: Date) =>
    en
      ? new Intl.DateTimeFormat('en-US', { timeZone: place.tz ?? undefined, hour: 'numeric' }).format(d)
      : f.time(new Date(d.getTime() - 1_800_000), place.tz);
  const name = en || place.id === 'custom' ? place.name : cityName(place.name, locale);
  const max = Math.max(11, ...hours.map((x) => x.clear));

  return (
    <div>
      <PageHeader
        crumbs={
          en
            ? [{ label: 'Home', to: '/' }, { label: 'Weather', to: '/weather' }, { label: 'UV index' }]
            : [{ label: m.home, to: `/${locale}` }, { label: m.crumb }]
        }
        title={m.title}
        lede={m.lede}
      />
      <PlacePicker place={place} setPlace={setPlace} now={now} />

      <section aria-labelledby="peak-heading" className="mt-8 border-l-4 bg-surface px-5 py-5" style={{ borderColor: color(peak.uvi) }}>
        <h2 id="peak-heading" className="text-sm font-medium text-muted">
          {m.peakIn(name)}
        </h2>
        <p className="mt-1 font-display text-4xl">
          {Math.round(peak.uvi)} · {cat.label}
        </p>
        <p className="mt-2">
          {peak.uvi < 1 ? m.tooLow : `${m.around(clock(peak.t))} ${cat.advice}`}
          {above3.length > 0 && m.protect(clock(above3[0]!.t), clock(new Date(above3[above3.length - 1]!.t.getTime() + 3_600_000)))}
        </p>
      </section>

      <section aria-labelledby="hours-heading" className="mt-12">
        <h2 id="hours-heading" className="text-3xl">
          {m.hoursHeading}
        </h2>
        <div
          className="mt-5 flex h-48 max-w-4xl items-end gap-1"
          role="img"
          aria-label={m.chartAria(name, Math.round(peak.uvi), clock(peak.t))}
        >
          {hours.map((x) => (
            <div key={x.h} className="flex h-full min-w-0 flex-1 flex-col items-center gap-1" aria-hidden="true">
              <div className="flex w-full flex-1 items-end">
                <div
                  className="w-full rounded-t"
                  style={{ height: `${(x.uvi / max) * 100}%`, minHeight: x.uvi > 0.2 ? 2 : 0, background: color(x.uvi) }}
                />
              </div>
              <span className="h-3 whitespace-nowrap text-[0.6rem] leading-3 text-muted">{x.h % 3 === 0 ? (en ? clock(x.t).replace(' ', '') : clock(x.t)) : ''}</span>
            </div>
          ))}
        </div>
        <p className="mt-3 max-w-3xl text-sm text-muted">
          {fc ? m.srcForecast : sky ? m.srcNws : m.srcClear} {m.reflect}
        </p>
      </section>

      {fc && fc.days.length > 1 && (
        <section aria-labelledby="week-heading" className="mt-12">
          <h2 id="week-heading" className="text-3xl">
            {m.weekHeading}
          </h2>
          <ol className="mt-4 grid max-w-4xl grid-cols-2 gap-2 sm:grid-cols-7" id="uv-week">
            {fc.days.map((d, i) => (
              <li key={d.date} className="rounded-lg border border-border px-3 py-2">
                <span className="block text-sm text-muted">
                  {i === 0
                    ? m.today
                    : new Intl.DateTimeFormat(LOCALES[locale].intl, { weekday: 'short', month: 'short', day: 'numeric', timeZone: 'UTC' }).format(
                        new Date(`${d.date}T12:00:00Z`),
                      )}
                </span>
                <span className="mt-1 flex items-center gap-2 font-display text-2xl">
                  <span aria-hidden="true" className="inline-block h-3 w-3 rounded-full" style={{ background: color(d.max) }} />
                  {Math.round(d.max)}
                </span>
                <span className="text-sm">{uvCat(d.max).label}</span>
              </li>
            ))}
          </ol>
        </section>
      )}

      <section aria-labelledby="burn-heading" className="mt-12 max-w-3xl">
        <h2 id="burn-heading" className="text-3xl">
          {m.burnHeading}
        </h2>
        <fieldset className="mt-4">
          <legend className="text-sm text-muted">{m.yourSkin}</legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {SKINS.map((k) => (
              <button
                key={k}
                type="button"
                aria-pressed={skin === k}
                onClick={() => setSkin(k)}
                className={`rounded-full border px-3 py-1.5 text-sm ${skin === k ? 'border-accent bg-surface font-medium' : 'border-border'}`}
              >
                {m.skins[k - 1]}
              </button>
            ))}
          </div>
        </fieldset>
        <p className="mt-4 font-display text-xl" id="burn-time">
          {(() => {
            const min = burnMinutes(peak.uvi, skin);
            return min == null ? m.noBurn : m.burn(Math.round(peak.uvi), min);
          })()}
        </p>
        <p className="mt-2 text-sm text-muted">{m.burnNote}</p>
      </section>

      <section aria-labelledby="scale-heading" className="mt-14 max-w-3xl">
        <h2 id="scale-heading" className="text-3xl">
          {m.scaleHeading}
        </h2>
        <ul className="mt-4 list-none space-y-2 p-0">
          {[1, 4, 6, 9, 11].map((u) => (
            <li key={u} className="flex gap-3">
              <span className="inline-block h-5 w-5 shrink-0 rounded" style={{ background: color(u) }} aria-hidden="true" />
              <span>
                <strong className="font-medium">{uvCat(u).label}</strong> (
                {u === 1 ? '0–2' : u === 4 ? '3–5' : u === 6 ? '6–7' : u === 9 ? '8–10' : '11+'}): {uvCat(u).advice}
              </span>
            </li>
          ))}
        </ul>
        {en ? (
          <p className="mt-4">
            The UV index follows the World Health Organization scale. Fair skin can burn in under 15 minutes at a UV index of 10 or more. UV
            passes through light cloud, so a hazy day can still burn. See also <Link to="/golden-hour">golden hour and the Sun’s height now</Link>.
          </p>
        ) : (
          <p className="mt-4">
            {m.scale} {m.links.map((x, i) => (x.to ? <Link key={i} to={x.to}>{x.text}</Link> : x.text))}
          </p>
        )}
      </section>
      <LocalFaq locale={locale} items={m.faq} />
      <LocaleNote />
    </div>
  );
}
