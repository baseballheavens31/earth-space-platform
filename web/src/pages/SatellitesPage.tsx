import { lazy, Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import { parseGp, predictPasses, satelliteAltitudeKm, type OmmRecord, type Pass } from '@esi/core/passes';
import { PageHeader } from '../components/PageHeader';
import { PassSkyPlot } from '../components/PassSkyPlot';
import { icsEvent } from '../lib/ics';
import { DataFreshness } from '../components/DataFreshness';
import { PlacePicker, usePlace } from '../components/PlacePicker';
import { LoadingBlock } from '../components/States';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { usePolled } from '../hooks/usePolled';
import { fetchCached } from '../lib/cache';
import { formatClock, formatDayTime } from '../lib/places';
import { formatRelative } from '../lib/format';
import { LOCALES } from '../i18n/locales';
import { LocaleNote } from '../i18n/LocaleNote';
import { useI18n } from '../i18n/useLocale';
import { ISS_TRACKER_MESSAGES } from '../i18n/messages/issTracker';
import { agoWords, Freshness, HOME, LocalError, LocalFaq, point8 } from '../i18n/batches/t05Ui';

const IssLiveMap = lazy(() => import('../components/IssLiveMap'));

const STATIONS = [
  { id: 25544, key: 'iss' },
  { id: 48274, key: 'tiangong' },
] as const;
/** File name for a calendar download: plain letters only. */
const fileSlug = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^A-Za-z0-9]+/g, '-');

export default function SatellitesPage() {
  const { locale, f } = useI18n();
  const m = ISS_TRACKER_MESSAGES[locale];
  usePageTitle(m.metaTitle);
  const nowMs = useNow(60_000);
  const now = useMemo(() => new Date(nowMs), [nowMs]);
  const { place, setPlace } = usePlace();
  const tz = place.tz;
  const [showAll, setShowAll] = useState(false);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const gp = usePolled(
    useCallback((signal: AbortSignal) => fetchCached('celestrak-stations', signal), []),
    30 * 60_000,
    'orbital elements',
  );
  const records = useMemo<OmmRecord[]>(() => (gp.data ? parseGp(gp.data.body) : []), [gp.data]);
  // Recompute passes when the place, the elements or the hour change, not every minute.
  const hourKey = Math.floor(nowMs / 3_600_000);
  const results = useMemo(() => {
    if (!mounted) return [];
    const start = new Date(hourKey * 3_600_000);
    return STATIONS.map((s) => {
      const omm = records.find((r) => r.NORAD_CAT_ID === s.id);
      return { ...s, label: m.stations[s.key], omm, passes: omm ? predictPasses(omm, place.lat, place.lon, start, 240) : [] };
    });
  }, [records, place.lat, place.lon, hourKey, mounted, m]);
  const clock = (d: Date) => (locale === 'en' ? formatClock(d, tz) : f.time(d, tz));
  const dayTime = (d: Date) =>
    locale === 'en'
      ? formatDayTime(d, tz)
      : new Intl.DateTimeFormat(LOCALES[locale].intl, {
          timeZone: tz ?? undefined,
          weekday: 'short',
          month: 'short',
          day: 'numeric',
          hour: 'numeric',
          minute: '2-digit',
          hourCycle: 'h23',
        }).format(d);

  return (
    <div>
      <PageHeader
        crumbs={[HOME[locale], { label: m.crumb }]}
        title={m.title}
        lede={m.lede}
      />

      <PlacePicker place={place} setPlace={setPlace} now={now} />

      {gp.loading && <LoadingBlock className="mt-8" label={m.loading} />}
      {!gp.data && gp.error && !gp.loading && (
        <div className="mt-8">
          <LocalError locale={locale} title={m.unavailable} message={gp.error.message} onRetry={gp.refresh} />
        </div>
      )}

      {gp.data && mounted && (
        <>
          <div className="mt-6">
            {locale === 'en' ? (
              <DataFreshness
                fetchedAt={gp.data.fetchedAt}
                generatedAt={null}
                sourceName={m.source}
                copyStaleAfterMinutes={300}
                refreshing={gp.refreshing}
                onRefresh={gp.refresh}
              />
            ) : (
              <Freshness locale={locale} fetchedAt={gp.data.fetchedAt} nowMs={nowMs} source={m.source} refreshing={gp.refreshing} onRefresh={gp.refresh} />
            )}
          </div>

          <label className="mt-6 inline-flex items-center gap-2 text-sm">
            <input type="checkbox" checked={showAll} onChange={(e) => setShowAll(e.target.checked)} />
            {m.showAll}
          </label>

          {results.map((r) => {
            const list: Pass[] = showAll ? r.passes : r.passes.filter((p) => p.visible);
            const altKm = r.omm ? satelliteAltitudeKm(r.omm, now) : null;
            const ageH = r.omm ? (nowMs - Date.parse(r.omm.EPOCH + (r.omm.EPOCH.endsWith('Z') ? '' : 'Z'))) / 3_600_000 : null;
            return (
              <section key={r.id} aria-labelledby={`st-${r.id}`} className="mt-14">
                <h2 id={`st-${r.id}`} className="text-3xl">
                  {r.label}
                </h2>
                {!r.omm ? (
                  <p className="mt-2 text-muted">{m.noElements}</p>
                ) : (
                  <>
                    {r.id === results[0]?.id && mounted && (
                      <div className="mt-4">
                        <Suspense fallback={<LoadingBlock label={m.mapLoading} />}>
                          <IssLiveMap omm={r.omm} name={r.label} place={place} words={m.map} intl={LOCALES[locale].intl} letters={m.letters} />
                        </Suspense>
                      </div>
                    )}
                    <p className="mt-2 text-muted">
                      {m.orbit(
                        altKm !== null ? (locale === 'en' ? String(Math.round(altKm)) : f.int(altKm)) : '?',
                        Math.round(1440 / r.omm.MEAN_MOTION),
                        ageH !== null ? Math.round(ageH) : null,
                      )}
                    </p>
                    {list.length === 0 ? (
                      <p className="mt-5 text-lg">
                        {r.passes.length === 0 ? m.neverHigh(place.name) : m.noneVisible(place.name)}
                      </p>
                    ) : (
                      <ol className="mt-5">
                        {list.map((p) => (
                          <li
                            key={p.start.time.toISOString()}
                            className={`grid gap-1 border-t border-border py-4 sm:grid-cols-[14rem_minmax(0,1fr)] ${p.visible ? '' : 'text-muted'}`}
                          >
                            <span className="font-display text-xl">{dayTime((p.visibleFrom ?? p.start).time)}</span>
                            <span>
                              {p.visible && p.visibleFrom && p.visiblePeak && p.visibleUntil ? (
                                <>
                                  <strong className="font-semibold">{m.visible}</strong>
                                  {m.pass({
                                    fromDir: point8(p.visibleFrom.azimuthDeg),
                                    peakAlt: Math.round(p.visiblePeak.altitudeDeg),
                                    peakDir: point8(p.visiblePeak.azimuthDeg),
                                    peakTime: clock(p.visiblePeak.time),
                                    end: p.endReason === 'shadow' ? 'shadow' : p.endReason === 'daylight' ? 'daylight' : 'set',
                                    untilDir: point8(p.visibleUntil.azimuthDeg),
                                    untilTime: clock(p.visibleUntil.time),
                                  })}
                                  {p.visiblePeak.altitudeDeg >= 40 ? m.highPass : ''}
                                  {m.visibleFor(Math.max(1, Math.round((p.visibleUntil.time.getTime() - p.visibleFrom.time.getTime()) / 60_000)))}
                                  <span className="mt-3 flex items-center gap-4">
                                    <PassSkyPlot
                                      from={p.visibleFrom}
                                      peak={p.visiblePeak}
                                      until={p.visibleUntil}
                                      label={m.chartLabel(point8(p.visibleFrom.azimuthDeg), Math.round(p.visiblePeak.altitudeDeg), point8(p.visibleUntil.azimuthDeg))}
                                      letters={m.letters}
                                    />
                                    <button
                                      type="button"
                                      className="rounded-full border border-border px-3 py-1.5 text-sm hover:border-accent"
                                      onClick={() => {
                                        const ics = icsEvent({
                                          uid: `${r.id}-${p.visibleFrom!.time.getTime()}@earth-space`,
                                          start: new Date(p.visibleFrom!.time.getTime() - 60_000),
                                          end: p.visibleUntil!.time,
                                          title: m.icsTitle(r.label, Math.round(p.visiblePeak!.altitudeDeg)),
                                          description: m.icsDescription(
                                            point8(p.visibleFrom!.azimuthDeg),
                                            clock(p.visibleFrom!.time),
                                            point8(p.visiblePeak!.azimuthDeg),
                                            point8(p.visibleUntil!.azimuthDeg),
                                            clock(p.visibleUntil!.time),
                                            place.name,
                                          ),
                                        });
                                        const url = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }));
                                        const a = document.createElement('a');
                                        a.href = url;
                                        a.download = `${locale === 'en' ? r.label.replace(/[^A-Za-z0-9]+/g, '-') : fileSlug(r.label)}-pass.ics`;
                                        a.click();
                                        setTimeout(() => URL.revokeObjectURL(url), 5000);
                                      }}
                                    >
                                      {m.addToCalendar}
                                    </button>
                                  </span>
                                </>
                              ) : (
                                <>
                                  {m.notVisible(point8(p.start.azimuthDeg), Math.round(p.peak.altitudeDeg), clock(p.peak.time), point8(p.end.azimuthDeg), clock(p.end.time))}
                                </>
                              )}
                            </span>
                          </li>
                        ))}
                      </ol>
                    )}
                  </>
                )}
              </section>
            );
          })}
        </>
      )}
      {/* True without the live elements, so it is in the prerendered HTML too. */}
      <section aria-labelledby="how-heading" className="mt-14">
        <h2 id="how-heading" className="text-3xl">
          {m.howHeading}
        </h2>
        <p className="mt-3 max-w-3xl text-[1.05rem] leading-relaxed text-muted">{m.how}</p>
        {gp.data && mounted && (
          <p className="mt-4 max-w-3xl text-sm text-muted">
            {m.method(locale === 'en' ? formatRelative(gp.data.fetchedAt, nowMs) : agoWords(locale, gp.data.fetchedAt, nowMs))}
          </p>
        )}
      </section>
      <LocalFaq locale={locale} items={m.faq} />
      <LocaleNote />
    </div>
  );
}
