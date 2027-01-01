import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ProviderError } from '@esi/core';
import { parseGp, predictPasses, type OmmRecord, type Pass } from '@esi/core/passes';
import { PageHeader } from '../components/PageHeader';
import { PlacePicker, usePlace } from '../components/PlacePicker';
import { ErrorState, LoadingBlock } from '../components/States';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { usePolled } from '../hooks/usePolled';
import { runChunked } from '../lib/chunked';
import { CELESTRAK_BASE } from '../lib/config';
import { richText } from '../components/PageFaq';
import { LocaleNote } from '../i18n/LocaleNote';
import { LOCALES } from '../i18n/locales';
import { BRIGHT_SATELLITES_MESSAGES, type BrightSatellitesMessages } from '../i18n/messages/brightSatellites';
import { cityName } from '../i18n/places';
import { useI18n } from '../i18n/useLocale';

const HUBBLE = 20580;

async function loadVisual(signal: AbortSignal): Promise<OmmRecord[]> {
  let r: Response;
  try {
    r = await fetch(`${CELESTRAK_BASE}/NORAD/elements/gp.php?GROUP=visual&FORMAT=json`, { signal });
  } catch (e) {
    if ((e as Error).name === 'AbortError') throw e;
    throw new ProviderError('network', 'Could not reach CelesTrak for satellite orbits.');
  }
  if (!r.ok) throw new ProviderError('http', `CelesTrak responded with an error (HTTP ${r.status}).`, r.status);
  return parseGp(await r.json());
}

const tidy = (o: OmmRecord, m: BrightSatellitesMessages) => {
  if (m.names[o.NORAD_CAT_ID]) return m.names[o.NORAD_CAT_ID]!;
  const n = o.OBJECT_NAME.replace(/\bDEB\b/, m.debris);
  return /\s+R\/B$/.test(n) ? m.rocketBody(n.replace(/\s+R\/B$/, '')) : n;
};

export default function BrightSatellitesPage() {
  const { locale, f } = useI18n();
  const m = BRIGHT_SATELLITES_MESSAGES[locale];
  const en = locale === 'en';
  usePageTitle(m.metaTitle);
  const nowMs = useNow(60_000);
  const now = useMemo(() => new Date(nowMs), [nowMs]);
  const { place, setPlace } = usePlace();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const q = usePolled(useCallback((s: AbortSignal) => loadVisual(s), []), 6 * 3_600_000, 'satellite orbits');
  const [sp, setSp] = useSearchParams();
  // ?days=3 looks three days ahead; the default is the next 24 hours.
  const days = sp.get('days') === '3' ? 3 : 1;
  const hourKey = Math.floor(nowMs / 3_600_000);
  // A hundred or more orbits take a few seconds to search, so the work runs a few satellites at a time between frames.
  const [found, setFound] = useState<{ key: string; list: { o: OmmRecord; p: Pass }[] } | null>(null);
  const [progress, setProgress] = useState(0);
  const key = `${q.data?.length ?? 0}|${q.data?.[0]?.EPOCH ?? ''}|${place.lat}|${place.lon}|${hourKey}|${days}`;
  useEffect(() => {
    if (!mounted || !q.data) return;
    setProgress(0);
    const start = new Date(hourKey * 3_600_000);
    const jobs = q.data.map((o) => () => predictPasses(o, place.lat, place.lon, start, 24 * days, 25, 30).filter((p) => p.visible && p.visiblePeak).map((p) => ({ o, p })));
    return runChunked(
      jobs,
      (out) => setFound({ key, list: out.sort((a, b) => (a.p.visibleFrom ?? a.p.start).time.getTime() - (b.p.visibleFrom ?? b.p.start).time.getTime()) }),
      (done, total) => setProgress(Math.round((done / total) * 100)),
    );
  }, [mounted, q.data, key, place.lat, place.lon, hourKey, days]);
  const passes = found?.key === key ? found.list : null;
  const hubble = (passes ?? []).filter((x) => x.o.NORAD_CAT_ID === HUBBLE);
  const fmt = (d: Date) =>
    new Intl.DateTimeFormat(en ? 'en-US' : LOCALES[locale].intl, { weekday: 'short', hour: 'numeric', minute: '2-digit', timeZone: place.tz ?? undefined, ...(en ? {} : { hourCycle: 'h23' as const }) }).format(d);
  const longDay = (d: Date) => new Intl.DateTimeFormat(LOCALES[locale].intl, { weekday: 'long', timeZone: place.tz ?? undefined }).format(d);
  const clock = (d: Date) => (en ? fmt(d) : f.time(d, place.tz));
  const placeName = place.id === 'custom' ? place.name : cityName(place.name, locale);
  const mins = (p: Pass) => Math.max(1, Math.round((p.visibleUntil!.time.getTime() - p.visibleFrom!.time.getTime()) / 60_000));
  const setDays = (d: 1 | 3) => setSp((p) => { const n = new URLSearchParams(p); if (d === 1) n.delete('days'); else n.set('days', '3'); return n; }, { replace: true });

  return (
    <div>
      <PageHeader
        crumbs={[
          { label: m.home, to: en ? '/' : `/${locale}` },
          ...(m.crumbParent ? [{ label: m.crumbParent, to: '/iss-tracker' }] : []),
          { label: m.crumb },
        ]}
        title={m.title}
        lede={m.lede}
      />
      <PlacePicker place={place} setPlace={setPlace} now={now} />

      {q.loading && !q.data && <LoadingBlock label={m.loading} />}
      {q.error && !q.data && <ErrorState title={m.unavailable} message={m.retry ?? q.error.message} onRetry={q.refresh} />}

      <div role="group" aria-label={m.aheadGroup} className="mt-6 flex flex-wrap items-center gap-2">
        {([1, 3] as const).map((d) => (
          <button key={d} type="button" aria-pressed={days === d} onClick={() => setDays(d)} className={`rounded-lg border px-3 py-1.5 ${days === d ? 'border-accent bg-surface font-medium' : 'border-border'}`}>
            {m.ahead[d]}
          </button>
        ))}
      </div>

      {q.data && mounted && !passes && <LoadingBlock className="mt-6" label={m.working(f.int(q.data.length), f.int(progress))} />}

      {q.data && mounted && passes && (
        <>
          <section aria-labelledby="hst-heading" className="mt-8 border-l-4 border-trace bg-surface px-5 py-5">
            <h2 id="hst-heading" className="text-2xl">
              {hubble.length ? m.hubblePasses(placeName, hubble.length, days) : m.hubbleNot(placeName, days)}
            </h2>
            <p className="mt-2">
              {hubble.length
                ? m.hubbleFirst(
                    en ? fmt(hubble[0]!.p.visibleFrom!.time) : longDay(hubble[0]!.p.visibleFrom!.time),
                    clock(hubble[0]!.p.visibleFrom!.time),
                    f.int(hubble[0]!.p.visiblePeak!.altitudeDeg),
                    hubble[0]!.p.visiblePeak!.azimuthDeg,
                  )
                : m.hubbleWhy}
            </p>
          </section>

          <section aria-labelledby="list-heading" className="mt-10">
            <h2 id="list-heading" className="text-2xl">
              {m.listHeading}
            </h2>
            {passes.length === 0 ? (
              <p className="mt-2">{m.none(days)}</p>
            ) : (
              <ol className="mt-3 list-none p-0">
                {passes.slice(0, 60).map(({ o, p }) => (
                  <li key={`${o.NORAD_CAT_ID}-${p.start.time.getTime()}`} className="grid gap-1 border-t border-border py-3 sm:grid-cols-[11rem_minmax(0,1fr)]">
                    <span className="font-display text-lg">{fmt(p.visibleFrom!.time)}</span>
                    <span>
                      <span className="font-medium">{tidy(o, m)}</span>
                      <span className="block text-sm text-muted">
                        {m.pass({
                          fromAz: p.visibleFrom!.azimuthDeg,
                          alt: f.int(p.visiblePeak!.altitudeDeg),
                          peakAz: p.visiblePeak!.azimuthDeg,
                          until: clock(p.visibleUntil!.time),
                          shadow: p.endReason === 'shadow',
                          min: f.int(mins(p)),
                        })}
                      </span>
                    </span>
                  </li>
                ))}
              </ol>
            )}
            {passes.length > 60 && <p className="mt-2 text-sm text-muted">{m.more(f.int(passes.length))}</p>}
            <p className="mt-2 max-w-prose text-sm text-muted">{m.onlyHigh}</p>
          </section>
        </>
      )}

      <section className="mt-12 max-w-prose">
        <h2 className="text-2xl">{m.spotHeading}</h2>
        {m.spot.map((t) => (
          <p key={t.slice(0, 24)} className="mt-3">
            {richText(t)}
          </p>
        ))}
        <p className="mt-3 text-sm text-muted">{m.credit}</p>
      </section>
      <LocaleNote />
    </div>
  );
}
