import { useCallback } from 'react';
import { Link } from 'react-router-dom';
import { describeAurora, parseAuroraAt } from '@esi/core';
import { usePolled } from '../hooks/usePolled';
import { fetchAuroraAt } from '../lib/cache';
import { useI18n } from '../i18n/useLocale';
import { CITY_MESSAGES } from '../i18n/messages/city';
import { WIDGET_MESSAGES } from '../i18n/messages/widgets';
import { twinFor } from '../i18n/twins';

/**
 * Aurora for one city right now, from NOAA's OVATION nowcast (it covers roughly the next hour). Says so if the
 * Sun is up, since aurora can't be seen in daylight.
 */
export function CityAurora({
  name,
  lat,
  lon,
  query,
  daylight,
}: {
  name: string;
  lat: number;
  lon: number;
  query: string;
  daylight: boolean;
}) {
  const q = usePolled(
    useCallback((s: AbortSignal) => fetchAuroraAt(lat, lon, s).then(parseAuroraAt), [lat, lon]),
    10 * 60_000,
    'the aurora forecast',
    `${lat},${lon}`,
  );
  const { locale } = useI18n();
  const m = CITY_MESSAGES[locale];
  const w = WIDGET_MESSAGES[locale];
  const a = q.data;
  // English keeps the core wording; other languages use the widgets' translated sentences.
  const d = !a
    ? null
    : locale === 'en'
      ? describeAurora(a)
      : a.chance >= 30
        ? { headline: w.auroraGood, detail: w.auroraOverhead(a.chance) }
        : a.chance >= 10
          ? { headline: w.auroraSome, detail: w.auroraOverhead(a.chance) }
          : a.polewardMax >= 10
            ? { headline: w.auroraLow, detail: w.auroraPoleward(a.polewardMax) }
            : { headline: w.auroraUnlikely, detail: a.chance > 0 ? w.auroraTooLow(a.chance) : w.auroraNone };
  const outlook = locale === 'en' ? '/aurora-forecast' : (twinFor('/aurora-forecast', locale) ?? '/aurora-forecast');
  return (
    <section aria-labelledby="aurora-heading" className="mt-14">
      <h2 id="aurora-heading" className="text-3xl">
        {m.auroraHeading(name, lat < 0)}
      </h2>
      {q.error && !q.data && <p className="mt-3 text-muted">{m.auroraUnavailable}</p>}
      {!d && !q.error && <p className="mt-3 text-muted">{m.auroraChecking}</p>}
      {d && (
        <div className="mt-4">
          <p className="font-display text-2xl">{d.headline}</p>
          <p className="mt-1 max-w-prose">{d.detail}</p>
          {daylight && <p className="mt-1 max-w-prose text-muted">{m.daylight(name)}</p>}
          <p className="mt-2 text-sm text-muted">
            {m.auroraNote} <Link to={`${outlook}?${query}`}>{m.auroraOutlook}</Link>
            {outlook === '/aurora-forecast' ? m.inEnglish : ''} {m.auroraOr} <Link to={`/alerts?${query}`}>{m.auroraAlert}</Link>
            {m.inEnglish}.
          </p>
        </div>
      )}
    </section>
  );
}
