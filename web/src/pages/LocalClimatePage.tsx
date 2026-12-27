import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { daysPerYearByDecade, linearTrend, periodMean, yearlyMeans } from '@esi/core/trend';
import { PageHeader } from '../components/PageHeader';
import { PlacePicker, usePlace } from '../components/PlacePicker';
import { ErrorState, LoadingBlock } from '../components/States';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { OPEN_METEO_ARCHIVE_BASE } from '../lib/config';
import { LocaleNote } from '../i18n/LocaleNote';
import { useI18n } from '../i18n/useLocale';
import { LOCAL_CLIMATE_MESSAGES } from '../i18n/messages/localClimate';
import { cityName } from '../i18n/places';

interface Series {
  dates: string[];
  tmax: (number | null)[];
  tmin: (number | null)[];
}
const cache = new Map<string, Promise<Series>>();
function load(lat: number, lon: number): Promise<Series> {
  const key = `${lat.toFixed(2)},${lon.toFixed(2)}`;
  let p = cache.get(key);
  if (!p) {
    p = fetch(
      `${OPEN_METEO_ARCHIVE_BASE}/v1/archive?latitude=${lat.toFixed(3)}&longitude=${lon.toFixed(3)}&start_date=1950-01-01&end_date=2025-12-31&daily=temperature_2m_max,temperature_2m_min&timezone=auto`,
    ).then(async (r) => {
      if (!r.ok) throw new Error(String(r.status));
      const j = (await r.json()) as {
        daily?: { time: string[]; temperature_2m_max: (number | null)[]; temperature_2m_min: (number | null)[] };
      };
      if (!j.daily?.time?.length) throw new Error('empty');
      return { dates: j.daily.time, tmax: j.daily.temperature_2m_max, tmin: j.daily.temperature_2m_min };
    });
    p.catch(() => cache.delete(key));
    cache.set(key, p);
  }
  return p;
}

/** Diverging blue-red scale for an anomaly in °C, ±2.5 °C at the ends. */
function stripe(anomaly: number): string {
  const t = Math.max(-1, Math.min(1, anomaly / 2.5));
  const blue = [33, 102, 172],
    white = [247, 247, 247],
    red = [178, 24, 43];
  const to = t < 0 ? blue : red;
  const k = Math.abs(t);
  const c = white.map((w, i) => Math.round(w + (to[i]! - w) * k));
  return `rgb(${c.join(',')})`;
}

export default function LocalClimatePage() {
  const { locale, f } = useI18n();
  const m = LOCAL_CLIMATE_MESSAGES[locale];
  usePageTitle(m.metaTitle);
  const now = new Date(useNow(60_000));
  const { place, setPlace } = usePlace();
  const [series, setSeries] = useState<Series | null>(null);
  const [error, setError] = useState(false);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let live = true;
    setSeries(null);
    setError(false);
    load(place.lat, place.lon)
      .then((s) => live && setSeries(s))
      .catch(() => live && setError(true));
    return () => {
      live = false;
    };
  }, [place.lat, place.lon, attempt]);

  const r = useMemo(() => {
    if (!series) return null;
    const mean = series.tmax.map((x, i) => (x == null || series.tmin[i] == null ? null : (x + series.tmin[i]!) / 2));
    const years = yearlyMeans(series.dates, mean);
    const base = periodMean(years, 1951, 1980);
    const recent = periodMean(years, 2016, 2025);
    const trend = linearTrend(years);
    if (base == null || recent == null || !trend) return null;
    return {
      years,
      base,
      change: recent - base,
      perDecade: trend.slope * 10,
      hot: daysPerYearByDecade(series.dates, series.tmax, 30, true),
      frost: daysPerYearByDecade(series.dates, series.tmin, 0, false),
    };
  }, [series]);

  const name = place.id === 'custom' ? place.name : cityName(place.name, locale);
  const deg = (c: number, signed = false) => {
    const fNum = (x: number, d: number) => (locale === 'en' ? x.toFixed(d) : f.num(x, d));
    const s = signed && c > 0 ? '+' : c < 0 ? '−' : '';
    return `${s}${fNum(Math.abs(c), 1)} °C (${s}${fNum(Math.abs(c) * 1.8, 1)} °F)`;
  };
  const count = (n: number) => (locale === 'en' ? String(Math.round(n)) : f.int(Math.round(n)));

  return (
    <article>
      <PageHeader
        crumbs={[{ label: m.home, to: locale === 'en' ? '/' : `/${locale}` }, { label: m.crumb }]}
        title={m.title}
        lede={m.lede}
      />
      <PlacePicker place={place} setPlace={setPlace} now={now} />
      {!series && !error && <LoadingBlock label={m.loading} />}
      {error && <ErrorState title={m.unavailable} message={m.retry} onRetry={() => setAttempt((a) => a + 1)} />}

      {r && (
        <>
          <section aria-live="polite" className="mt-8 max-w-3xl">
            <p className="font-display text-4xl">
              {Math.abs(r.change) < 0.1 ? m.noChange : r.change > 0 ? m.warmed(deg(r.change)) : m.cooled(deg(-r.change))}
            </p>
            <p className="mt-2 text-muted">{m.comparison(name)}</p>
            <p className="mt-2">{m.trend(deg(r.perDecade, true))}</p>
          </section>

          <section aria-labelledby="stripes" className="mt-10">
            <h2 id="stripes" className="text-2xl">
              {m.stripesHeading}
            </h2>
            <div
              role="img"
              aria-label={m.stripesLabel(name, r.years[0]!.year, r.years[r.years.length - 1]!.year)}
              className="mt-3 flex h-28 w-full max-w-4xl overflow-hidden rounded-lg"
            >
              {r.years.map((y) => (
                <div key={y.year} className="h-full flex-1" style={{ background: stripe(y.value - r.base) }} title={`${y.year}`} />
              ))}
            </div>
            <div className="mt-1 flex max-w-4xl justify-between text-xs text-muted" aria-hidden="true">
              <span>{r.years[0]!.year}</span>
              <span>{r.years[r.years.length - 1]!.year}</span>
            </div>
            <p className="mt-2 max-w-prose text-sm text-muted">{m.stripesNote}</p>
          </section>

          <div className="mt-10 grid max-w-4xl gap-10 sm:grid-cols-2">
            {(
              [
                [m.hotHeading, m.hotNote, r.hot],
                [m.frostHeading, m.frostNote, r.frost],
              ] as const
            ).map(([h, note, rows]) => (
              <section key={h}>
                <h2 className="text-xl">{h}</h2>
                <p className="mt-1 text-sm text-muted">{note}</p>
                <table className="mt-3 w-full text-left">
                  <tbody>
                    {rows.map((d) => (
                      <tr key={d.decade} className="border-t border-border">
                        <th scope="row" className="py-1.5 pr-3 font-normal text-muted">
                          {m.decade(d.decade)}
                        </th>
                        <td className="py-1.5 tabular-nums">{m.perYear(count(d.days))}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </section>
            ))}
          </div>
        </>
      )}

      <section aria-labelledby="context" className="mt-12 max-w-prose">
        <h2 id="context" className="text-xl">
          {m.contextHeading}
        </h2>
        {m.context.map((c) => (
          <p key={c} className="mt-3">
            {c}
          </p>
        ))}
        <p className="mt-3">
          <Link to="/global-temperature">{m.globalLink}</Link>
        </p>
        <h2 className="mt-8 text-xl">{m.methodHeading}</h2>
        <p className="mt-3 text-sm">{m.method}</p>
        <p className="mt-3 text-sm text-muted">{m.credit}</p>
      </section>
      <LocaleNote />
    </article>
  );
}
