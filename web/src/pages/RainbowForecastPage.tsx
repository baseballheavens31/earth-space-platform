import { useEffect, useState } from 'react';
import { PageHeader } from '../components/PageHeader';
import { PlacePicker, usePlace } from '../components/PlacePicker';
import { ErrorState, LoadingBlock } from '../components/States';
import { useNow } from '../hooks/useNow';
import { localMidnight } from '../lib/localDate';
import { usePageTitle } from '../hooks/usePageTitle';
import { OPEN_METEO_FORECAST_BASE } from '../lib/config';
import { bowAt, rainbowHours, rainbowSun, type RainbowHour, type RainbowHourly } from '../lib/rainbow';
import { LOCALES } from '../i18n/locales';
import { LocaleNote } from '../i18n/LocaleNote';
import { useI18n } from '../i18n/useLocale';
import { RAINBOW_MESSAGES } from '../i18n/messages/rainbow';

const POINTS = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'] as const;
interface Spell {
  date: string;
  from: number;
  to: number;
  strong: boolean;
  lookAz: number;
  topAlt: number;
}

/** Consecutive hours on the same day become one spell. */
function spells(hours: RainbowHour[]): Spell[] {
  const out: (Spell & { hs: RainbowHour[] })[] = [];
  for (const h of hours) {
    const date = h.time.slice(0, 10),
      hour = Number(h.time.slice(11, 13));
    const last = out[out.length - 1];
    if (last && last.date === date && last.to === hour) {
      last.to = hour + 1;
      last.hs.push(h);
      last.strong ||= h.strong;
    } else out.push({ date, from: hour, to: hour + 1, strong: h.strong, lookAz: 0, topAlt: 0, hs: [h] });
  }
  return out.map(({ hs, ...s }) => {
    const mid = hs[Math.floor(hs.length / 2)]!;
    const bow = bowAt(mid.sunAlt, mid.sunAz);
    return { ...s, lookAz: bow.az, topAlt: bow.topAlt };
  });
}

export default function RainbowForecastPage() {
  const { locale, f } = useI18n();
  const m = RAINBOW_MESSAGES[locale];
  usePageTitle(m.metaTitle);
  const now = new Date(useNow(60_000));
  const { place, setPlace } = usePlace();
  const [list, setList] = useState<Spell[] | null>(null);
  const [error, setError] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const ctl = new AbortController();
    setList(null);
    setError(false);
    fetch(
      `${OPEN_METEO_FORECAST_BASE}/v1/forecast?latitude=${place.lat.toFixed(3)}&longitude=${place.lon.toFixed(3)}&hourly=showers,precipitation,precipitation_probability,direct_radiation&forecast_days=7&timezone=auto`,
      { signal: ctl.signal },
    )
      .then(async (r) => {
        if (!r.ok) throw new Error(String(r.status));
        const j = (await r.json()) as { hourly?: RainbowHourly; utc_offset_seconds?: number };
        if (!j.hourly?.time) throw new Error('empty');
        setList(spells(rainbowHours(place.lat, place.lon, j.hourly, j.utc_offset_seconds ?? 0)));
      })
      .catch((e) => {
        if ((e as Error).name !== 'AbortError') setError(true);
      });
    return () => ctl.abort();
  }, [place.lat, place.lon, attempt]);

  const intl = locale === 'en' ? 'en-US' : LOCALES[locale].intl;
  const todayKey = new Intl.DateTimeFormat('en-CA', { timeZone: place.tz ?? 'UTC' }).format(now);
  const dayName = (d: string) =>
    d === todayKey
      ? m.today
      : new Intl.DateTimeFormat(intl, { weekday: 'long', day: 'numeric', month: 'short', timeZone: 'UTC' }).format(
          new Date(`${d}T12:00:00Z`),
        );
  const hourLabel = (h: number) =>
    new Intl.DateTimeFormat(intl, {
      hour: locale === 'en' ? 'numeric' : '2-digit',
      minute: locale === 'en' ? undefined : '2-digit',
      timeZone: 'UTC',
      ...(locale === 'en' ? {} : { hourCycle: 'h23' as const }),
    }).format(new Date(Date.UTC(2027, 0, 1, h % 24)));

  return (
    <article>
      <PageHeader
        crumbs={[{ label: m.home, to: locale === 'en' ? '/' : `/${locale}` }, { label: m.crumb }]}
        title={m.title}
        lede={m.lede}
      />
      <PlacePicker place={place} setPlace={setPlace} now={now} />

      {!list && !error && <LoadingBlock label={m.loading} />}
      {error && <ErrorState title={m.unavailable} message={m.retry} onRetry={() => setAttempt((a) => a + 1)} />}
      {list && list.length === 0 && <p className="mt-8 max-w-prose font-display text-xl">{m.none}</p>}
      {list &&
        (() => {
          const [y, mo, d] = todayKey.split('-').map(Number) as [number, number, number];
          const r = rainbowSun(place.lat, place.lon, localMidnight(y, mo, d, place.tz));
          const t = (x: Date) => f.time(x, place.tz);
          return (
            <section aria-labelledby="sun-low" className="mt-8 max-w-prose" id="rainbow-sun">
              <h2 id="sun-low" className="text-xl">
                {m.sunHeading}
              </h2>
              <p className="mt-2">
                {r.kind === 'all' ? m.sunAll : r.kind === 'none' ? m.sunNone : m.sunSplit(t(r.morningEnd), t(r.afternoonStart))}
              </p>
            </section>
          );
        })()}
      {list && list.length > 0 && (
        <section aria-labelledby="when" className="mt-8">
          <h2 id="when" className="text-xl">
            {m.listHeading}
          </h2>
          <ul id="rainbow-spells" className="mt-3 divide-y divide-border border-y border-border">
            {list.map((s) => (
              <li key={`${s.date}-${s.from}`} className="flex flex-wrap items-baseline gap-x-4 gap-y-1 py-3">
                <span className="min-w-40 font-medium">{dayName(s.date)}</span>
                <span className="tabular-nums">{m.hours(hourLabel(s.from), hourLabel(s.to))}</span>
                <span className={`rounded-md px-2 py-0.5 text-sm ${s.strong ? 'bg-[#1d4f91] text-white' : 'bg-surface-2'}`}>
                  {s.strong ? m.good : m.possible}
                </span>
                <span className="w-full text-sm text-muted">
                  {m.look(m.dirs[POINTS[Math.round(s.lookAz / 45) % 8]!])}{' '}
                  {m.top(`${Math.round(s.topAlt)}°`, m.fists(Math.max(1, Math.round(s.topAlt / 10))))}
                </span>
              </li>
            ))}
          </ul>
          <p className="mt-3 max-w-prose text-sm text-muted">{m.second}</p>
        </section>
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
