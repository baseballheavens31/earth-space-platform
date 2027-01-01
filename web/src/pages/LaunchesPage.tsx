import { useCallback, useEffect, useMemo, useState } from 'react';
import { exactTime, parseLaunches, upcomingLaunches, type Launch } from '@esi/core';
import { DataFreshness } from '../components/DataFreshness';
import { PageHeader } from '../components/PageHeader';
import { richText } from '../components/PageFaq';
import { PlacePicker, usePlace } from '../components/PlacePicker';
import { ErrorState, LoadingBlock } from '../components/States';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { usePolled } from '../hooks/usePolled';
import { fetchCached } from '../lib/cache';
import { icsEvent } from '../lib/ics';
import { compass, distanceBearing, launchLight, launchRegion, windowMinutes } from '../lib/launchViewing';
import { dateFormat } from '../i18n/batches/t09Words';
import { LOCALES, type Locale } from '../i18n/locales';
import { LocaleNote } from '../i18n/LocaleNote';
import { LAUNCHES_MESSAGES, type LaunchesMessages } from '../i18n/messages/launches';
import { cityName } from '../i18n/places';
import { useI18n } from '../i18n/useLocale';

const VISIBLE_KM = 500;
function when(l: Launch, tz: string | null, locale: Locale, m: LaunchesMessages, midSentence = false) {
  const d = new Date(l.net);
  if (exactTime(l)) {
    return dateFormat(locale, {
      timeZone: tz ?? undefined,
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      timeZoneName: 'short',
    })(d);
  }
  if (l.precision === 'Hour' || l.precision === 'Day') {
    const day =
      locale === 'en'
        ? dateFormat(locale, { timeZone: tz ?? undefined, weekday: 'short', month: 'short', day: 'numeric' })(d)
        : dateFormat(locale, { timeZone: tz ?? undefined, month: 'long', day: 'numeric' })(d);
    return m.noEarlier(day, midSentence, false);
  }
  return m.noEarlier(dateFormat(locale, { timeZone: 'UTC', month: 'long', year: 'numeric' })(d), midSentence, true);
}

function windowText(l: Launch, tz: string | null, locale: Locale, m: LaunchesMessages) {
  const w = windowMinutes(l);
  if (w === null || !exactTime(l)) return null;
  if (w === 0) return m.instantWindow;
  const t = (iso: string) => dateFormat(locale, { timeZone: tz ?? undefined, hour: 'numeric', minute: '2-digit' })(new Date(iso));
  const hours = Math.round(w / 6) / 10;
  return m.window(
    t(l.windowStart!),
    t(l.windowEnd!),
    w >= 120 ? m.hours(locale === 'en' ? String(hours) : new Intl.NumberFormat(LOCALES[locale].intl).format(hours)) : m.minutes(w),
  );
}

function downloadIcs(l: Launch, m: LaunchesMessages) {
  const start = new Date(l.net);
  const ics = icsEvent({
    uid: `${l.id}@earth-space-launches`,
    start,
    end: new Date(start.getTime() + 30 * 60_000),
    title: m.icsTitle(l.name),
    description: [l.provider, l.rocket, l.location, m.icsNote].filter(Boolean).join('\n'),
  });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }));
  a.download = `${(l.slug ?? l.id).slice(0, 60)}.ics`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

/** lib/launchViewing's English country names, back to their codes, for their names in other languages. */
const REGION_CODES: Record<string, string> = {
  China: 'CN',
  Russia: 'RU',
  Kazakhstan: 'KZ',
  India: 'IN',
  Japan: 'JP',
  'French Guiana': 'GF',
  'South Korea': 'KR',
  Iran: 'IR',
  'North Korea': 'KP',
  Australia: 'AU',
  'United Kingdom': 'GB',
  Norway: 'NO',
  Sweden: 'SE',
  'New Zealand': 'NZ',
};
function regionLabel(r: string, locale: Locale, m: LaunchesMessages): string {
  if (locale === 'en') return r;
  if (m.regions[r]) return m.regions[r]!;
  const code = REGION_CODES[r] ?? (/^[A-Z]{2}$/.test(r) ? r : null);
  if (!code) return r;
  try {
    return new Intl.DisplayNames([LOCALES[locale].intl], { type: 'region' }).of(code) ?? r;
  } catch {
    return r;
  }
}

export default function LaunchesPage() {
  const { locale } = useI18n();
  const m = LAUNCHES_MESSAGES[locale];
  const en = locale === 'en';
  usePageTitle(m.metaTitle);
  const nowMs = useNow(30_000);
  const now = useMemo(() => new Date(nowMs), [nowMs]);
  const { place, setPlace } = usePlace();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const q = usePolled(
    useCallback(async (signal: AbortSignal) => {
      const c = await fetchCached('ll2-launches-upcoming', signal);
      return { fetchedAt: c.fetchedAt, launches: parseLaunches(c.body) };
    }, []),
    15 * 60_000,
    'the launch list',
  );
  const list = useMemo(() => (q.data && mounted ? upcomingLaunches(q.data.launches, nowMs) : []), [q.data, mounted, nowMs]);
  const nearby = list
    .filter((l) => l.lat !== null && l.lon !== null)
    .map((l) => ({ l, ...distanceBearing(place.lat, place.lon, l.lat!, l.lon!) }))
    .filter((x) => x.km <= VISIBLE_KM);
  const [region, setRegion] = useState('All');
  const regions = useMemo(() => {
    const m = new Map<string, number>();
    for (const l of list) m.set(launchRegion(l), (m.get(launchRegion(l)) ?? 0) + 1);
    return [...m.entries()].sort((a, b) => b[1] - a[1]);
  }, [list]);
  const shown = region === 'All' ? list : list.filter((l) => launchRegion(l) === region);
  const next = list[0];
  const tz = place.tz;
  const placeName = place.id === 'custom' ? place.name : cityName(place.name, locale);
  const dir = (deg: number) => (en ? compass(deg) : (m.compass[compass(deg)] ?? compass(deg)));
  const copyAge = q.data ? Math.max(0, Math.round((nowMs - Date.parse(q.data.fetchedAt)) / 60_000)) : 0;

  return (
    <div>
      <PageHeader
        crumbs={[{ label: m.home, to: en ? '/' : `/${locale}` }, { label: m.crumb }]}
        title={m.title}
        lede={m.lede}
      />
      <PlacePicker place={place} setPlace={setPlace} now={now} />

      {q.loading && <LoadingBlock className="mt-6" label={m.loading} />}
      {!q.data && q.error && !q.loading && (
        <div className="mt-6">
          <ErrorState title={m.error} message={en ? q.error.message : m.errorText} onRetry={q.refresh} retryLabel={m.retry} />
        </div>
      )}
      {q.data && mounted && (
        <>
          <div className="mt-6">
            {en ? (
              <DataFreshness
                fetchedAt={q.data.fetchedAt}
                generatedAt={null}
                sourceName="Launch Library 2 by The Space Devs (copied hourly)"
                copyStaleAfterMinutes={150}
                refreshing={q.refreshing}
                onRefresh={q.refresh}
              />
            ) : (
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted" aria-live="polite">
                <span>{m.updated(copyAge)}</span>
                <span>{m.source}</span>
                {copyAge > 150 && (
                  <span className="rounded-md border border-warn px-2 py-0.5 text-warn">{m.stale(Math.round(copyAge / 60))}</span>
                )}
                <button
                  type="button"
                  onClick={q.refresh}
                  disabled={q.refreshing}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface-2 px-2.5 py-1 text-sm text-text hover:border-accent disabled:opacity-60"
                >
                  {q.refreshing ? m.refreshing : m.refresh}
                </button>
              </div>
            )}
          </div>
          {next && (
            <p
              className="mt-6 max-w-3xl border-l-4 border-trace-soft pl-5 font-display text-2xl leading-snug sm:text-3xl"
              style={{ fontWeight: 420 }}
            >
              {m.next(next.name, exactTime(next) ? m.countdown(Date.parse(next.net) - nowMs) : when(next, tz, locale, m, true), next.location)}
            </p>
          )}

          <section aria-labelledby="near-heading" className="mt-12">
            <h2 id="near-heading" className="text-3xl">
              {m.nearHeading(placeName)}
            </h2>
            {nearby.length === 0 ? (
              <p className="mt-2 text-muted">{m.noneNear(list.length, VISIBLE_KM)}</p>
            ) : (
              <p className="mt-2">{m.someNear(nearby.length, list.length, VISIBLE_KM)}</p>
            )}
            {nearby.length > 0 && (
              <ul className="mt-4 list-none space-y-3 p-0" id="nearby-launches">
                {nearby.map(({ l, km, bearing }) => {
                  const light = launchLight(l);
                  return (
                    <li key={l.id} className="border-l-4 border-trace-soft bg-surface px-4 py-3">
                      <p className="font-medium">{l.name}</p>
                      <p className="text-sm">
                        {m.nearLine(when(l, tz, locale, m), Math.round(km), Math.round(km / 1.609), dir(bearing), km > 150)}
                        {light && m.lightNote[light]}
                      </p>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          <section aria-labelledby="list-heading" className="mt-12">
            <h2 id="list-heading" className="text-3xl">
              {m.listHeading}
            </h2>
            <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label={m.filterLabel}>
              {[['All', list.length] as [string, number], ...regions].map(([r, n]) => (
                <button
                  key={r}
                  type="button"
                  aria-pressed={region === r}
                  onClick={() => setRegion(r)}
                  className={`rounded-full border px-3 py-1.5 text-sm ${region === r ? 'border-accent bg-surface font-medium' : 'border-border'}`}
                >
                  {r === 'All' ? m.all : regionLabel(r, locale, m)} ({n})
                </button>
              ))}
            </div>
            <ol className="mt-6 list-none space-y-5 p-0" id="launch-list">
              {shown.map((l) => (
                <li key={l.id} className="grid gap-1 border-t border-border pt-4 md:grid-cols-[16rem_minmax(0,1fr)] md:gap-6">
                  <div>
                    <p className="font-medium">{when(l, tz, locale, m)}</p>
                    {exactTime(l) && <p className="text-sm text-muted">{m.countdown(Date.parse(l.net) - nowMs)}</p>}
                    <p className="mt-1 flex flex-wrap gap-1.5 text-sm">
                      {en || !m.status[l.status] ? (
                        <span className="rounded-sm bg-surface-2 px-1.5 py-0.5" lang={en ? undefined : 'en'}>
                          {l.statusName}
                        </span>
                      ) : (
                        <span className="rounded-sm bg-surface-2 px-1.5 py-0.5">{m.status[l.status]}</span>
                      )}
                      {l.webcastLive && (
                        <span className="rounded-sm bg-[#b3261e] px-1.5 py-0.5 font-medium text-white">{m.webcastLive}</span>
                      )}
                    </p>
                    {windowText(l, tz, locale, m) && <p className="mt-1 text-sm text-muted">{windowText(l, tz, locale, m)}</p>}
                    {exactTime(l) && Date.parse(l.net) > nowMs && (
                      <button type="button" className="mt-1 text-sm text-accent underline" onClick={() => downloadIcs(l, m)}>
                        {m.addToCalendar}
                      </button>
                    )}
                  </div>
                  <div>
                    <h3 className="font-display text-xl">{l.name}</h3>
                    <p className="text-sm text-muted">
                      {[l.provider, l.rocket, l.orbit && !en ? (m.orbits[l.orbit] ?? l.orbit) : l.orbit, l.location].filter(Boolean).join(', ')}
                    </p>
                    {(() => {
                      const notes: string[] = [];
                      if (exactTime(l) && launchLight(l) === 'twilight') notes.push(m.twilightNote);
                      if (l.probability != null) notes.push(m.weather(l.probability, l.weatherConcerns ?? null));
                      if (l.provider && l.providerYearCount && l.providerYearCount > 1)
                        notes.push(m.attempt(l.provider, l.providerYearCount, new Date(l.net).getUTCFullYear()));
                      return notes.length ? <p className="mt-1 text-sm">{notes.join(' ')}</p> : null;
                    })()}
                    {l.description && (
                      <details className="mt-1">
                        <summary className="cursor-pointer text-accent">{m.aboutMission}</summary>
                        <p className="mt-1 max-w-3xl whitespace-pre-line" lang={en ? undefined : 'en'}>
                          {l.description}
                        </p>
                      </details>
                    )}
                  </div>
                </li>
              ))}
            </ol>
          </section>
        </>
      )}

      <section aria-labelledby="read-heading" className="mt-12 max-w-3xl">
        <h2 id="read-heading" className="text-2xl">
          {m.readHeading}
        </h2>
        <p className="mt-3 leading-relaxed">{m.read}</p>
      </section>

      <p className="mt-12 max-w-3xl text-sm text-muted">{richText(m.credit, locale)}</p>
      <LocaleNote />
    </div>
  );
}
