/**
 * Under "From <place>" on a solar eclipse page: a countdown, the Sun at greatest eclipse drawn to scale
 * with the Moon in front of it, and how often the sky was clear around this date and hour in past years.
 */
import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router';
import { useI18n } from '../i18n/useLocale';
import { ECLIPSE_LOCAL_MESSAGES } from '../i18n/messages/eclipseLocal';
import { WORLD_WEATHER_MESSAGES } from '../i18n/messages/worldWeather';
import { OPEN_METEO_ARCHIVE_BASE } from '../lib/config';
import { atHour, cloudOdds, daysUntil, skyView, windowDates, type CloudOdds } from '../lib/eclipseLocal';
import { isPrerender } from '../lib/prerender';

const YEARS = 10;
const HALF_WINDOW = 3;

interface Props {
  peak: Date;
  lat: number;
  lon: number;
  tz: string | null;
  obscuration: number;
  now: Date;
}

function localMonthDay(d: Date, tz: string | null): { month: number; day: number } {
  const parts = new Intl.DateTimeFormat('en-US', { timeZone: tz ?? undefined, month: 'numeric', day: 'numeric' }).formatToParts(d);
  return { month: Number(parts.find((p) => p.type === 'month')!.value), day: Number(parts.find((p) => p.type === 'day')!.value) };
}

export function EclipseLocalExtras({ peak, lat, lon, tz, obscuration, now }: Props) {
  const { locale, f } = useI18n();
  const m = ECLIPSE_LOCAL_MESSAGES[locale];
  const v = useMemo(() => skyView(lat, lon, peak), [lat, lon, peak]);
  const upcoming = peak.getTime() > now.getTime();
  const days = daysUntil(peak, now);
  const dir = m.points[Math.round((((v.az % 360) + 360) % 360) / 45) % 8]!;
  const time = f.time(peak, tz);

  const [odds, setOdds] = useState<CloudOdds | null | 'loading' | 'error'>('loading');
  useEffect(() => {
    if (!upcoming) return;
    let live = true;
    setOdds('loading');
    const { month, day } = localMonthDay(peak, tz);
    const hour = new Date(peak.getTime() + 30 * 60_000).getUTCHours();
    const last = now.getUTCFullYear() - 1;
    const years = Array.from({ length: YEARS }, (_, i) => last - i);
    Promise.all(
      years.map(async (y) => {
        const w = windowDates(y, month, day, HALF_WINDOW);
        const r = await fetch(
          `${OPEN_METEO_ARCHIVE_BASE}/v1/archive?latitude=${lat.toFixed(3)}&longitude=${lon.toFixed(3)}&start_date=${w.start}&end_date=${w.end}&hourly=cloud_cover&timezone=GMT`,
        );
        if (!r.ok) throw new Error(String(r.status));
        const j = (await r.json()) as { hourly?: { time: string[]; cloud_cover: (number | null)[] } };
        return j.hourly ? atHour(j.hourly.time, j.hourly.cloud_cover, hour) : [];
      }),
    )
      .then((all) => live && setOdds(cloudOdds(all.flat())))
      .catch(() => live && setOdds('error'));
    return () => {
      live = false;
    };
    // Keyed on the place and eclipse; `now` only picks the last full year.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lat, lon, peak.getTime(), tz, upcoming]);

  // Drawing: the Sun's radius is 1 unit; the Moon is placed from the real offsets, y up.
  const s = 1 / v.sunR;
  const mx = v.dx * s;
  const my = -v.dy * s;
  const mr = v.moonR * s;
  const total = Math.hypot(mx, my) + 1 <= mr;
  const pct = f.pct(obscuration);

  return (
    <div className="mt-6" id="eclipse-local-extras">
      {upcoming && (
        <p className="font-medium" id="eclipse-countdown">
          {days === 0 ? m.today : m.countdown(days)}
        </p>
      )}
      {v.alt > 0 && (
        <figure className="mt-4 flex flex-wrap items-center gap-6">
          <svg viewBox="-1.8 -1.8 3.6 3.6" width="160" height="160" role="img" aria-label={m.skyLabel(pct)} className="shrink-0 rounded">
            <rect x="-1.8" y="-1.8" width="3.6" height="3.6" fill={total ? '#141b2e' : '#4d7fb8'} />
            {total && <circle r="1.5" fill="#e8ecf5" opacity="0.18" />}
            {total && <circle r="1.2" fill="#e8ecf5" opacity="0.25" />}
            <circle r="1" fill="#f6c343" />
            <circle cx={mx} cy={my} r={mr} fill="#1a1f2b" />
          </svg>
          <figcaption className="max-w-xl">
            <p>
              {m.sunAt(`${Math.round(v.alt)}°`, dir, time)}
              {v.alt < 20 ? m.lowSun : ''}
            </p>
            <p className="mt-2 text-sm text-muted">{m.skyNote}</p>
          </figcaption>
        </figure>
      )}
      {/* Thirty years of cloud load only in the browser: the prerendered HTML leaves the section out rather than say "loading". */}
      {upcoming && !isPrerender() && (
        <div className="mt-8" id="eclipse-clouds">
          <h3 className="text-xl font-medium">{m.cloudHeading}</h3>
          {odds === 'loading' ? (
            <p className="mt-2 text-muted">{m.cloudLoading}</p>
          ) : odds === 'error' || odds === null ? (
            <p className="mt-2">{m.cloudUnavailable}</p>
          ) : (
            <>
              <p className="mt-2 font-display text-xl">{m.cloudOdds(f.pct(odds.clear), time, YEARS)}</p>
              <ul className="mt-3 max-w-md space-y-2" aria-label={m.cloudSplit(f.pct(odds.clear), f.pct(odds.partly), f.pct(odds.cloudy))}>
                {(['clear', 'partly', 'cloudy'] as const).map((k) => (
                  <li key={k} className="grid grid-cols-[9rem_1fr_3rem] items-center gap-2 text-sm">
                    <span>{m.cloudBars[k]}</span>
                    <span className="h-3 rounded bg-surface" aria-hidden="true">
                      <span
                        className="block h-3 rounded"
                        style={{
                          width: `${Math.round(odds[k] * 100)}%`,
                          background: k === 'clear' ? '#3a7d44' : k === 'partly' ? '#9aa5b1' : '#56606b',
                        }}
                      />
                    </span>
                    <span className="text-right tabular-nums">{f.pct(odds[k])}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-3 max-w-3xl text-sm text-muted">
                {m.cloudNote(HALF_WINDOW * 2 + 1)} {m.forecastPre}
                <Link to={WORLD_WEATHER_MESSAGES[locale].path}>{m.forecastLink}</Link>.
              </p>
              <p className="mt-1 text-sm text-muted">{m.cloudCredit}</p>
            </>
          )}
        </div>
      )}
    </div>
  );
}
