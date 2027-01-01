import { useCallback, useMemo } from 'react';
import { PageHeader } from '../components/PageHeader';
import { PlacePicker, usePlace } from '../components/PlacePicker';
import { ErrorState, LoadingBlock } from '../components/States';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { usePolled } from '../hooks/usePolled';
import { hpaToInHg, loadNwsLocal, pressureWord, tendency } from '../lib/batch7';
import { OPEN_METEO_FORECAST_BASE } from '../lib/config';
import { parsePressureSeries, pressureOutlook, type PressurePoint } from '../lib/pressureOutlook';
import { richText } from '../components/PageFaq';
import { LocaleNote } from '../i18n/LocaleNote';
import { LOCALES, type Locale } from '../i18n/locales';
import { BAROMETER_MESSAGES, OUTLOOK_EN, PRESSURE_WORDS_EN, TENDENCY_EN } from '../i18n/messages/barometer';
import { cityName } from '../i18n/places';
import { useI18n } from '../i18n/useLocale';

/** Pressure values are written without thousands separators in every language ("1013 hPa"). */
const hpaFmt = (locale: Locale, x: number, digits: number) =>
  new Intl.NumberFormat(LOCALES[locale].intl, { minimumFractionDigits: digits, maximumFractionDigits: digits, useGrouping: false }).format(x);
const dayFmt = (locale: Locale, tz: string | null, long = false) =>
  new Intl.DateTimeFormat(locale === 'en' ? 'en-US' : LOCALES[locale].intl, { weekday: long ? 'long' : 'short', timeZone: tz ?? undefined });

/** Past two days and the next three, one line, with now marked. */
function OutlookChart({ s, nowMs, tz }: { s: PressurePoint[]; nowMs: number; tz: string | null }) {
  const { locale } = useI18n();
  const m = BAROMETER_MESSAGES[locale];
  const W = 640,
    H = 170;
  const t0 = nowMs - 48 * 3_600_000,
    t1 = nowMs + 72 * 3_600_000;
  const pts = s.filter((p) => p.t >= t0 && p.t <= t1);
  if (pts.length < 10) return null;
  const lo = Math.min(...pts.map((p) => p.hpa), 1000),
    hi = Math.max(...pts.map((p) => p.hpa), 1025);
  const x = (t: number) => ((t - t0) / (t1 - t0)) * W;
  const y = (v: number) => H - 10 - ((v - lo) / (hi - lo)) * (H - 20);
  const day = (t: number) => dayFmt(locale, tz).format(new Date(t));
  const ticks = [0, 24, 48, 72, 96, 120].map((h) => t0 + h * 3_600_000);
  const lowest = pts.filter((p) => p.t >= nowMs).reduce((a, b) => (b.hpa < a.hpa ? b : a), pts[pts.length - 1]!);
  return (
    <svg
      viewBox={`0 0 ${W} ${H + 24}`}
      className="w-full max-w-3xl"
      role="img"
      aria-label={m.outlookLabel(hpaFmt(locale, lowest.hpa, 0), locale === 'en' ? day(lowest.t) : dayFmt(locale, tz, true).format(new Date(lowest.t)))}
    >
      {[1000, 1010, 1020, 1030]
        .filter((v) => v >= lo && v <= hi)
        .map((v) => (
          <g key={v}>
            <line x1="0" x2={W} y1={y(v)} y2={y(v)} className="stroke-border" strokeDasharray="3 4" />
            <text x="4" y={y(v) - 3} className="fill-muted text-[11px]">
              {v} hPa
            </text>
          </g>
        ))}
      <polyline
        points={pts
          .filter((p) => p.t <= nowMs)
          .map((p) => `${x(p.t).toFixed(1)},${y(p.hpa).toFixed(1)}`)
          .join(' ')}
        fill="none"
        stroke="currentColor"
        strokeOpacity="0.55"
        strokeWidth="2"
      />
      <polyline
        points={pts
          .filter((p) => p.t >= nowMs)
          .map((p) => `${x(p.t).toFixed(1)},${y(p.hpa).toFixed(1)}`)
          .join(' ')}
        fill="none"
        stroke="var(--color-accent)"
        strokeWidth="2.5"
        strokeDasharray="6 4"
      />
      <line x1={x(nowMs)} x2={x(nowMs)} y1="0" y2={H} stroke="currentColor" strokeOpacity="0.4" />
      <text x={x(nowMs) + 4} y="12" className="fill-current text-[11px]">
        {m.now}
      </text>
      {ticks.map((t, i) => (
        <text key={t} x={x(t)} y={H + 18} textAnchor={i === 0 ? 'start' : i === ticks.length - 1 ? 'end' : 'middle'} className="fill-muted text-[11px]">
          {day(t)}
        </text>
      ))}
    </svg>
  );
}

export default function BarometerPage() {
  const { locale, f } = useI18n();
  const m = BAROMETER_MESSAGES[locale];
  const en = locale === 'en';
  usePageTitle(m.metaTitle);
  const nowMs = useNow(10 * 60_000);
  const now = useMemo(() => new Date(nowMs), [nowMs]);
  const { place, setPlace } = usePlace();
  const q = usePolled(
    useCallback((s: AbortSignal) => loadNwsLocal(place.lat, place.lon, s), [place.lat, place.lon]),
    20 * 60_000,
    'pressure readings',
    `${place.lat},${place.lon}`,
  );
  const obs = useMemo(() => (q.data?.obs ?? []).filter((o) => o.pressHpa !== null && nowMs - o.t < 48 * 3_600_000), [q.data, nowMs]);
  const last = obs[obs.length - 1];
  const tend = q.data ? tendency(q.data.obs) : null;
  const fc = usePolled(
    useCallback(
      async (sig: AbortSignal) => {
        const r = await fetch(
          `${OPEN_METEO_FORECAST_BASE}/v1/forecast?latitude=${place.lat.toFixed(3)}&longitude=${place.lon.toFixed(3)}&hourly=pressure_msl&past_days=2&forecast_days=4&timezone=GMT`,
          { signal: sig },
        );
        if (!r.ok) throw new Error(`Pressure forecast unavailable (HTTP ${r.status})`);
        return parsePressureSeries(await r.json());
      },
      [place.lat, place.lon],
    ),
    60 * 60_000,
    'pressure forecast',
    `fc:${place.lat},${place.lon}`,
  );
  const outlook = fc.data ? pressureOutlook(fc.data, nowMs) : null;
  const when = (t: number) =>
    new Intl.DateTimeFormat('en-US', { weekday: 'long', hour: 'numeric', timeZone: place.tz ?? undefined }).format(new Date(t));
  const fmt = (t: number) =>
    new Intl.DateTimeFormat('en-US', { weekday: 'short', hour: 'numeric', timeZone: place.tz ?? undefined }).format(new Date(t));
  const longDay = (t: number) => dayFmt(locale, place.tz ?? null, true).format(new Date(t));
  const clock = (t: number) => f.time(new Date(t), place.tz);
  const placeName = place.id === 'custom' ? place.name : cityName(place.name, locale);
  // English charts the last two days in inches of mercury, the other languages in hectopascals.
  const unit = (h: number) => (en ? hpaToInHg(h) : h);
  const W = 640,
    H = 180;
  const ps = obs.map((o) => unit(o.pressHpa!));
  const lo = Math.min(...ps, en ? 29.7 : 1006),
    hi = Math.max(...ps, en ? 30.3 : 1026);
  const gridLines = en ? [29.7, 29.9, 30.1, 30.3] : [1005, 1010, 1015, 1020, 1025];
  const tendWord = tend ? m.tendency[tend.word as (typeof TENDENCY_EN)[number]] ?? tend.word : null;
  const x = (t: number) => ((t - (nowMs - 48 * 3_600_000)) / (48 * 3_600_000)) * W;
  const y = (v: number) => H - 10 - ((v - lo) / (hi - lo)) * (H - 20);

  return (
    <div>
      <PageHeader
        crumbs={[
          { label: m.home, to: en ? '/' : `/${locale}` },
          ...(m.crumbParent ? [{ label: m.crumbParent, to: '/weather' }] : []),
          { label: m.crumb },
        ]}
        title={m.title}
        lede={m.lede}
      />
      <PlacePicker place={place} setPlace={setPlace} now={now} />

      {q.loading && !q.data && <LoadingBlock label={m.loading} />}
      {q.error && !q.data && <ErrorState title={m.unavailable} message={m.retry ?? q.error.message} onRetry={q.refresh} />}
      {!q.loading && !q.error && (q.data === null || (q.data && !last)) && (
        <p className="mt-6 max-w-prose border-l-4 border-border bg-surface px-5 py-4">{m.noStation(placeName)}</p>
      )}

      {q.data && last && (
        <>
          <section aria-labelledby="sum-heading" className="mt-8 border-l-4 border-trace bg-surface px-5 py-5">
            <h2 id="sum-heading" className="text-2xl">
              {m.headline(hpaFmt(locale, last.pressHpa!, 1), f.num(hpaToInHg(last.pressHpa!), 2), tendWord)}
            </h2>
            <p className="mt-1 text-muted">{m.subline(hpaFmt(locale, last.pressHpa!, 1), f.num(hpaToInHg(last.pressHpa!), 2))}</p>
            <p className="mt-3">
              {m.words[PRESSURE_WORDS_EN.indexOf(pressureWord(hpaToInHg(last.pressHpa!)))] ?? pressureWord(hpaToInHg(last.pressHpa!))}.{' '}
              {tend && tend.word.includes('falling') ? m.falling : tend && tend.word.includes('rising') ? m.rising : m.steady}
            </p>
            {q.data.station && (
              <p className="mt-2 text-sm text-muted">
                {m.station(q.data.station.name, q.data.station.id, q.data.station.km, en ? fmt(last.t) : longDay(last.t), clock(last.t))}
              </p>
            )}
          </section>

          <figure className="mt-8">
            <svg viewBox={`0 0 ${W} ${H + 24}`} className="w-full max-w-3xl" role="img" aria-label={m.chartLabel}>
              {gridLines
                .filter((v) => v >= lo && v <= hi)
                .map((v) => (
                  <g key={v}>
                    <line x1="0" x2={W} y1={y(v)} y2={y(v)} className="stroke-border" strokeDasharray="3 4" />
                    <text x="4" y={y(v) - 3} className="fill-muted text-[11px]">
                      {en ? v.toFixed(1) : hpaFmt(locale, v, 0)}
                    </text>
                  </g>
                ))}
              <polyline
                points={obs.map((o) => `${x(o.t).toFixed(1)},${y(unit(o.pressHpa!)).toFixed(1)}`).join(' ')}
                fill="none"
                stroke="#1f6fb2"
                strokeWidth="2.5"
              />
              <text x="0" y={H + 18} className="fill-muted text-[12px]">
                {m.hoursAgo}
              </text>
              <text x={W} y={H + 18} textAnchor="end" className="fill-muted text-[12px]">
                {m.now}
              </text>
            </svg>
            <figcaption className="text-sm text-muted">{m.chartCaption}</figcaption>
          </figure>
        </>
      )}

      {outlook && fc.data && (
        <section aria-labelledby="ahead-heading" className="mt-12" id="pressure-ahead">
          <h2 id="ahead-heading" className="text-3xl">
            {m.aheadHeading}
          </h2>
          <p className="mt-3 max-w-prose text-lg" id="pressure-outlook">
            {m.outlook(
              Math.max(0, OUTLOOK_EN.indexOf(outlook.word)),
              `${outlook.change24 >= 0 ? '+' : '−'}${f.int(Math.abs(outlook.change24))}`,
              f.num(Math.abs(hpaToInHg(1013 + outlook.change24) - hpaToInHg(1013)), 2),
            )}
            {outlook.sharpDrop
              ? m.sharpDrop(f.int(outlook.sharpDrop.drop), en ? when(outlook.sharpDrop.at) : longDay(outlook.sharpDrop.at), clock(outlook.sharpDrop.at))
              : ''}
          </p>
          <figure className="mt-4">
            <OutlookChart s={fc.data} nowMs={nowMs} tz={place.tz ?? null} />
            <figcaption className="text-sm text-muted">{m.outlookCaption(placeName)}</figcaption>
          </figure>
        </section>
      )}
      <section className="mt-12 max-w-prose">
        <h2 className="text-2xl">{m.howHeading}</h2>
        {m.how.map((t) => (
          <p key={t.slice(0, 24)} className="mt-3">
            {richText(t)}
          </p>
        ))}
        <p className="mt-3 text-sm text-muted">{q.data?.source === 'model' ? m.sourceModel : m.sourceNws}</p>
      </section>
      <LocaleNote />
    </div>
  );
}
