import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { findTransits, parseGp, type OmmRecord, type Transit } from '@esi/core/passes';
import { moonState } from '@esi/core/sky';
import { PageHeader } from '../components/PageHeader';
import { PlacePicker, usePlace } from '../components/PlacePicker';
import { LoadingBlock } from '../components/States';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { usePolled } from '../hooks/usePolled';
import { fetchCached } from '../lib/cache';
import { runChunked } from '../lib/chunked';
import { OPEN_METEO_FORECAST_BASE } from '../lib/config';
import { angularSizeArcsec, cloudAtHour, ISS_SPAN_M, mergeTransits, searchPieces } from '../lib/transitExtras';
import { LOCALES } from '../i18n/locales';
import { LocaleNote } from '../i18n/LocaleNote';
import { useI18n } from '../i18n/useLocale';
import { ISS_TRANSITS_MESSAGES } from '../i18n/messages/issTransits';
import { HOME, LocalError, LocalFaq, point8, SiteLink, useSiteLink } from '../i18n/batches/t05Ui';

const DAYS = 7;
/** The two crewed stations: the ISS and China's Tiangong (its core module Tianhe carries the catalogue number). */
const STATIONS = [
  { id: 25544, name: 'ISS' },
  { id: 48274, name: 'Tiangong' },
] as const;
type Found = Transit & { sat: (typeof STATIONS)[number]['name'] };

export default function IssTransitsPage() {
  const { locale, f } = useI18n();
  const m = ISS_TRANSITS_MESSAGES[locale];
  const link = useSiteLink();
  usePageTitle(m.metaTitle);
  const nowMs = useNow(60_000);
  const now = useMemo(() => new Date(nowMs), [nowMs]);
  const { place, setPlace } = usePlace();
  const [sp, setSp] = useSearchParams();
  const rParam = Number(sp.get('r'));
  // In miles on the English page, kilometres elsewhere.
  const radius = m.radii.includes(rParam) ? rParam : m.defaultRadius;
  const radiusKm = radius * m.kmPerUnit;

  const gp = usePolled(useCallback((signal: AbortSignal) => fetchCached('celestrak-stations', signal), []), 60 * 60_000, 'orbital elements');
  const orbits = useMemo(() => {
    if (!gp.data) return [];
    const all = parseGp(gp.data.body);
    return STATIONS.flatMap((st) => {
      const o = all.find((r) => r.NORAD_CAT_ID === st.id);
      return o ? [{ ...st, o }] : [];
    });
  }, [gp.data]);
  const iss: OmmRecord | undefined = orbits.find((x) => x.id === 25544)?.o;

  // The week's search takes a few seconds, so it runs in day-long pieces between frames, after the page has painted,
  // and only again when the place, elements, distance or hour change.
  const hourKey = Math.floor(nowMs / 3_600_000);
  const [found, setFound] = useState<{ key: string; list: Found[] } | null>(null);
  const [progress, setProgress] = useState(0);
  const key = `${orbits.map((x) => x.o.EPOCH).join(',')}|${place.lat}|${place.lon}|${radiusKm}|${hourKey}`;
  useEffect(() => {
    if (!orbits.length) return;
    setProgress(0);
    const pieces = searchPieces(new Date(hourKey * 3_600_000), DAYS);
    const jobs = orbits.flatMap((st) =>
      pieces.map((pc) => () => findTransits(st.o, place.lat, place.lon, pc.from, pc.days, radiusKm).map((t): Found => ({ ...t, sat: st.name }))),
    );
    return runChunked(jobs, (all) => setFound({ key, list: mergeTransits(all) }), (done, total) => setProgress(Math.round((done / total) * 100)));
  }, [orbits, key, place.lat, place.lon, radiusKm, hourKey]);
  const list = found?.key === key ? found.list.filter((t) => t.time.getTime() > nowMs - 60_000) : null;

  // Cloud forecast for the hour of each transit, at your place (Open-Meteo, about a week ahead).
  const [cloud, setCloud] = useState<{ at: string; hourly: { time: string[]; cloud_cover: (number | null)[] } } | null>(null);
  const cloudAt = `${place.lat.toFixed(2)},${place.lon.toFixed(2)}`;
  const wantCloud = !!list && list.length > 0;
  useEffect(() => {
    if (!wantCloud || cloud?.at === cloudAt) return;
    const ctl = new AbortController();
    fetch(`${OPEN_METEO_FORECAST_BASE}/v1/forecast?latitude=${place.lat.toFixed(3)}&longitude=${place.lon.toFixed(3)}&hourly=cloud_cover&forecast_days=8&timezone=GMT`, { signal: ctl.signal })
      .then(async (r) => {
        if (!r.ok) throw new Error(String(r.status));
        const j = (await r.json()) as { hourly?: { time: string[]; cloud_cover: (number | null)[] } };
        if (j.hourly?.time) setCloud({ at: cloudAt, hourly: j.hourly });
      })
      .catch(() => undefined); // The forecast is extra: without it the list simply has no cloud line.
    return () => ctl.abort();
  }, [wantCloud, cloudAt]); // eslint-disable-line react-hooks/exhaustive-deps
  const hourly = cloud?.at === cloudAt ? cloud.hourly : undefined;

  const tz = place.tz ?? undefined;
  const fmt = new Intl.DateTimeFormat(LOCALES[locale].intl, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    second: '2-digit',
    timeZone: tz,
    timeZoneName: 'short',
    ...(locale === 'en' ? {} : { hourCycle: 'h23' as const }),
  });
  const body = (b: string) => (b === 'Sun' ? 'Sun' : 'Moon');

  return (
    <div>
      <PageHeader
        crumbs={[HOME[locale], ...(link('/iss-tracker').note ? [] : [{ label: m.crumbStations, to: link('/iss-tracker').to }]), { label: m.crumb }]}
        title={m.title}
        lede={m.lede}
      />
      <p className="mb-6 mt-6 max-w-prose border-l-4 border-warn bg-surface px-5 py-4 font-medium">{m.safety}</p>
      <PlacePicker place={place} setPlace={setPlace} now={now} />

      <div role="group" aria-label={m.distanceGroup} className="mt-6 flex flex-wrap items-center gap-2">
        <span className="text-sm text-muted">{m.within}</span>
        {m.radii.map((r) => (
          <button
            key={r}
            type="button"
            aria-pressed={radius === r}
            onClick={() => setSp((p) => { const n = new URLSearchParams(p); if (r === m.defaultRadius) n.delete('r'); else n.set('r', String(r)); return n; }, { replace: true })}
            className={`rounded-lg border px-3 py-1.5 ${radius === r ? 'border-accent bg-surface font-medium' : 'border-border'}`}
          >
            {m.radius(r)}
          </button>
        ))}
      </div>

      {gp.loading && !gp.data && <LoadingBlock label={m.loading} />}
      {gp.error && !gp.data && <LocalError locale={locale} title={m.unavailable} message={gp.error.message} onRetry={gp.refresh} />}
      {gp.data && !iss && <LocalError locale={locale} translated title={m.unavailable} message={m.noIss} onRetry={gp.refresh} />}
      {orbits.length > 0 && !list && <LoadingBlock label={m.working(progress)} />}

      {list && (
        <section aria-labelledby="sum-heading" className="mt-8">
          <h2 id="sum-heading" className="text-2xl">
            {m.summary(list.length, radius, place.name, DAYS)}
          </h2>
          {list.length === 0 && <p className="mt-2 max-w-prose">{m.noneNote}</p>}
          <ol className="mt-4 max-w-4xl list-none space-y-4 p-0">
            {list.map((t) => {
              const d = t.distanceKm / m.kmPerUnit;
              const here = t.distanceKm < 2 * 1.609344;
              const lit = moonState(t.time).illuminatedFraction;
              const cloudPct = cloudAtHour(hourly, t.time);
              const num = (x: number, digits: number) => (locale === 'en' ? x.toFixed(digits) : f.num(x, digits));
              return (
                <li key={`${t.sat}${t.body}${t.time.getTime()}`} className="rounded-2xl border border-border bg-surface px-5 py-4">
                  <h3 className="text-lg font-medium">{m.heading(t.sat, body(t.body), fmt.format(t.time))}</h3>
                  <p className="mt-1">
                    {here ? m.pathHere(d, place.name) : m.pathAway(num(d, 0), point8(t.bearingDeg), place.name)}
                    {!here && (
                      <>
                        {' '}(<a href={`https://www.openstreetmap.org/?mlat=${t.lat.toFixed(4)}&mlon=${t.lon.toFixed(4)}#map=11/${t.lat.toFixed(4)}/${t.lon.toFixed(4)}`} rel="noopener" target="_blank">
                          {m.onMap(num(t.lat, 3), num(t.lon, 3))}
                        </a>).
                      </>
                    )}
                  </p>
                  <p className="mt-1 text-sm text-muted">
                    {m.detail(body(t.body), Math.round(t.bodyAltitudeDeg), locale === 'en' ? String(Math.round(t.rangeKm * 0.621371)) : f.int(t.rangeKm), num(t.crossingSeconds, 1))}
                    {t.sat === 'ISS' ? m.size(Math.round(angularSizeArcsec(ISS_SPAN_M, t.rangeKm))) : ''}
                    {t.body === 'Moon' ? m.moonLit(Math.round(lit * 100), lit < 0.15) : ''}
                    {!here ? m.fromPlace(place.name, num(t.separationDeg, 1), body(t.body)) : ''}
                  </p>
                  {cloudPct !== null && <p className="mt-1 text-sm">{m.cloud(place.name, cloudPct)}</p>}
                </li>
              );
            })}
          </ol>
        </section>
      )}

      <section className="mt-12 max-w-prose">
        <h2 className="text-2xl">{m.howHeading}</h2>
        <p className="mt-3">{m.how[0]}</p>
        <p className="mt-3">
          {m.how[1][0]}
          <SiteLink en="/iss-tracker">{m.how[1][1]}</SiteLink>
          {m.how[1][2]}
        </p>
        <p className="mt-4 text-sm text-muted">{m.method}</p>
      </section>
      <LocalFaq locale={locale} items={m.faq} />
      <LocaleNote />
    </div>
  );
}
