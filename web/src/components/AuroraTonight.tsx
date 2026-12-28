import { useEffect, useMemo, useState } from 'react';
import { OPEN_METEO_FORECAST_BASE } from '../lib/config';
import { cloudsIn, cloudWord, darkWindow, moonTonight } from '../lib/darkSky';
import { localMidnight } from '../lib/localDate';
import { LOCALES, type Locale } from '../i18n/locales';
import { formats } from '../i18n/format';
import { AURORA_TONIGHT_MESSAGES } from '../i18n/messages/auroraTonight';

/**
 * When it is dark tonight, how cloudy those hours are and how bright the Moon is, with a one-line verdict.
 * `nearChance` is the OVATION chance within reach of the place (percent), when known.
 */
export function AuroraTonight({
  lat,
  lon,
  tz,
  locale,
  nearChance,
  now,
}: {
  lat: number;
  lon: number;
  tz: string | null;
  locale: Locale;
  nearChance: number | null;
  now: Date;
}) {
  const m = AURORA_TONIGHT_MESSAGES[locale];
  const f = formats(locale);
  const intl = locale === 'en' ? 'en-US' : LOCALES[locale].intl;
  const [clouds, setClouds] = useState<{ times: number[]; cover: (number | null)[] } | null | 'error'>(null);

  // Before dawn, "tonight" is the night already under way.
  const window = useMemo(() => {
    const [y, mo, d] = new Intl.DateTimeFormat('en-CA', { timeZone: tz ?? 'UTC' }).format(now).split('-').map(Number) as [
      number,
      number,
      number,
    ];
    const today = darkWindow(lat, lon, localMidnight(y, mo, d, tz), localMidnight(y, mo, d + 1, tz));
    const yesterday = darkWindow(lat, lon, localMidnight(y, mo, d - 1, tz), localMidnight(y, mo, d, tz));
    return yesterday.to && yesterday.to > now ? yesterday : today;
  }, [lat, lon, tz, now]);

  useEffect(() => {
    const ctl = new AbortController();
    setClouds(null);
    fetch(
      `${OPEN_METEO_FORECAST_BASE}/v1/forecast?latitude=${lat.toFixed(3)}&longitude=${lon.toFixed(3)}&hourly=cloud_cover&forecast_days=3&timezone=GMT`,
      { signal: ctl.signal },
    )
      .then(async (r) => {
        if (!r.ok) throw new Error(String(r.status));
        const j = (await r.json()) as { hourly?: { time: string[]; cloud_cover: (number | null)[] } };
        if (!j.hourly?.time) throw new Error('empty');
        setClouds({ times: j.hourly.time.map((t) => Date.parse(`${t}:00Z`)), cover: j.hourly.cloud_cover });
      })
      .catch((e) => {
        if ((e as Error).name !== 'AbortError') setClouds('error');
      });
    return () => ctl.abort();
  }, [lat, lon]);

  const clock = (d: Date | number) =>
    new Intl.DateTimeFormat(intl, {
      timeZone: tz ?? 'UTC',
      hour: 'numeric',
      minute: '2-digit',
      ...(locale === 'en' ? {} : { hourCycle: 'h23' as const }),
    }).format(d);
  const c = clouds && clouds !== 'error' ? cloudsIn(clouds.times, clouds.cover, window) : null;
  const moon = moonTonight(window);
  const verdict =
    window.kind === 'none'
      ? m.verdict.light
      : nearChance != null && nearChance < 5
        ? m.verdict.far
        : c && c.mean >= 85
          ? m.verdict.cloudy
          : nearChance != null && c
            ? m.verdict.good
            : null;

  return (
    <section aria-labelledby="tonight-heading" id="aurora-tonight" className="mt-10 max-w-3xl">
      <h2 id="tonight-heading" className="text-3xl">
        {m.heading}
      </h2>
      <ul className="mt-3 space-y-1.5">
        <li>
          {window.kind === 'none'
            ? m.noDark
            : window.kind === 'astro'
              ? m.dark(clock(window.from!), clock(window.to!))
              : m.nautical(clock(window.from!), clock(window.to!))}
        </li>
        {window.kind !== 'none' && (
          <li>
            {clouds === 'error'
              ? m.cloudsUnavailable
              : c
                ? `${m.clouds[cloudWord(c.mean)](f.pct(c.mean / 100))} ${c.mean >= 25 ? m.clearest(clock(c.clearest.at), f.pct(c.clearest.pct / 100)) : ''}`
                : '…'}
          </li>
        )}
        {window.kind !== 'none' && (
          <li>
            {m.moon(f.pct(moon))} {moon >= 0.6 ? m.moonBright : moon <= 0.25 ? m.moonDim : ''}
          </li>
        )}
      </ul>
      {verdict && (
        <p className="mt-4 border-l-4 border-trace-soft pl-4 font-medium">
          <span className="sr-only">{m.verdictHeading}: </span>
          {verdict}
        </p>
      )}
      <p className="mt-3 text-sm text-muted">{m.credit}</p>
    </section>
  );
}
