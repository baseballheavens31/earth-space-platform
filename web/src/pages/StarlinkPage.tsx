import { useCallback, useEffect, useMemo, useState } from 'react';
import { parseLaunches, ProviderError, upcomingLaunches } from '@esi/core';
import { compassPoint } from '@esi/core/sky';
import { parseStarlink, STARLINK_WORKING_ALT_KM, starlinkTrains, type StarlinkTrain } from '@esi/core/starlink';
import { PageHeader } from '../components/PageHeader';
import { PlacePicker, usePlace } from '../components/PlacePicker';
import { LoadingBlock } from '../components/States';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { usePolled } from '../hooks/usePolled';
import { fetchCachedMany } from '../lib/cache';
import { useI18n } from '../i18n/useLocale';
import { LocaleNote } from '../i18n/LocaleNote';
import type { Locale } from '../i18n/locales';
import { STARLINK_MESSAGES } from '../i18n/messages/starlink';
import { dirIn, dt, numIn, UI } from '../i18n/messages/t10Shared';
import { cityName } from '../i18n/places';
import { LocalError, LocalFreshness, TwinLink } from '../i18n/batches/t10Ui';

const WHEN: Intl.DateTimeFormatOptions = { weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' };
const CLOCK: Intl.DateTimeFormatOptions = { hour: 'numeric', minute: '2-digit' };
const fmtIn = (o: Intl.DateTimeFormatOptions, d: Date, tz: string | null, locale: Locale) =>
  locale === 'en' ? new Intl.DateTimeFormat('en-US', { timeZone: tz ?? undefined, ...o }).format(d) : dt(locale, { timeZone: tz ?? undefined, ...o }, d);
const thousandsIn = (n: number, locale: Locale) => (locale === 'en' ? n.toLocaleString('en-US') : numIn(n, locale));

function TrainItem({ t, tz, locale }: { t: StarlinkTrain; tz: string | null; locale: Locale }) {
  const m = STARLINK_MESSAGES[locale];
  const where = (az: number) => (locale === 'en' ? `in the ${compassPoint(az)}` : dirIn(az, locale));
  return (
    <li className="border-t border-border py-3">
      <p className="font-display text-xl">{fmtIn(WHEN, t.start.time, tz, locale)}</p>
      <p className="mt-1">
        {m.train(
          t.count,
          where(t.start.azimuthDeg),
          Math.round(t.peak.altitudeDeg),
          where(t.peak.azimuthDeg),
          fmtIn(CLOCK, t.end.time, tz, locale),
          where(t.end.azimuthDeg),
        )}
      </p>
    </li>
  );
}

export default function StarlinkPage() {
  const { locale } = useI18n();
  const m = STARLINK_MESSAGES[locale];
  const en = locale === 'en';
  usePageTitle(en ? 'Starlink satellites' : m.metaTitle);
  const thousands = (n: number) => thousandsIn(n, locale);
  const fmtWhen = (d: Date, tz: string | null) => fmtIn(WHEN, d, tz, locale);
  const nowMs = useNow(60_000);
  const now = useMemo(() => new Date(nowMs), [nowMs]);
  const { place, setPlace } = usePlace();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const q = usePolled(
    useCallback(async (signal: AbortSignal) => {
      const m = await fetchCachedMany(['celestrak-starlink', 'll2-launches-upcoming'], signal);
      const s = m.get('celestrak-starlink');
      if (!s) throw new ProviderError('not-found', 'Our server has not made its first copy of the Starlink data yet. It updates every 6 hours; check back later today.');
      return {
        fetchedAt: s.fetchedAt,
        summary: parseStarlink(s.body),
        launches: parseLaunches(m.get('ll2-launches-upcoming')?.body ?? null),
      };
    }, []),
    60 * 60_000,
    'the Starlink data',
  );

  // Pass prediction takes a moment for a few dozen satellites, so it runs after the page has drawn.
  const [trains, setTrains] = useState<StarlinkTrain[] | null>(null);
  const hour = Math.floor(nowMs / 3_600_000);
  useEffect(() => {
    if (!mounted || !q.data) return;
    setTrains(null);
    const id = window.setTimeout(() => {
      setTrains(starlinkTrains(q.data!.summary.newest, place.lat, place.lon, new Date(hour * 3_600_000), 48));
    }, 30);
    return () => window.clearTimeout(id);
  }, [mounted, q.data, place.lat, place.lon, hour]);

  const d = q.data;
  const newestBatch = d?.summary.batches[0];
  const climbing = newestBatch ? newestBatch.altKm < STARLINK_WORKING_ALT_KM : false;
  const placeName = en || place.id === 'custom' ? place.name : cityName(place.name, locale);
  const nextStarlink = useMemo(
    () => (d ? upcomingLaunches(d.launches, nowMs).filter((l) => /starlink/i.test(`${l.name} ${l.mission ?? ''}`)).slice(0, 3) : []),
    [d, nowMs],
  );

  return (
    <div>
      <PageHeader crumbs={[{ label: m.home, to: en ? '/' : `/${locale}` }, { label: m.crumb }]} title={m.title} lede={m.lede} />

      <PlacePicker place={place} setPlace={setPlace} now={now} />

      {q.loading && !d && <LoadingBlock className="mt-8" label={m.loading} />}
      {!d && q.error && !q.loading && (
        <div className="mt-8">
          <LocalError locale={locale} title={m.unavailable} message={en ? q.error.message : UI[locale].tryLater} onRetry={q.refresh} />
        </div>
      )}

      {d && (
        <>
          <section aria-labelledby="passes-heading" className="mt-10">
            <h2 id="passes-heading" className="text-3xl">
              {m.passesHeading(mounted ? placeName : m.yourPlace)}
            </h2>
            <div className="mt-3">
              <LocalFreshness
                locale={locale}
                fetchedAt={d.fetchedAt}
                sourceName={m.source}
                copyStaleAfterMinutes={13 * 60}
                refreshing={q.refreshing}
                onRefresh={q.refresh}
              />
            </div>
            {newestBatch && (
              <p className="mt-4 max-w-3xl">
                {climbing ? m.climbing(newestBatch.count, thousands(newestBatch.altKm)) : m.spread(thousands(newestBatch.altKm))}
              </p>
            )}
            {!mounted || trains === null ? (
              <LoadingBlock className="mt-4" label={m.working} />
            ) : trains.length === 0 ? (
              <p className="mt-4 max-w-3xl font-display text-2xl leading-snug">{m.noPasses(placeName)}</p>
            ) : (
              <ul className="mt-4 max-w-3xl list-none p-0">
                {trains.slice(0, 8).map((t) => (
                  <TrainItem key={`${t.launch}-${t.start.time.getTime()}`} t={t} tz={place.tz} locale={locale} />
                ))}
              </ul>
            )}
            <p className="mt-3 max-w-3xl text-sm text-muted">{m.passesNote}</p>
          </section>

          <section aria-labelledby="launch-heading" className="mt-14">
            <h2 id="launch-heading" className="text-3xl">
              {m.launchHeading}
            </h2>
            {nextStarlink.length === 0 ? (
              <p className="mt-3 max-w-3xl">{m.noLaunch}</p>
            ) : (
              <ul className="mt-4 max-w-3xl list-none p-0">
                {nextStarlink.map((l) => (
                  <li key={l.id} className="border-t border-border py-3">
                    <p className="font-display text-xl">{l.name}</p>
                    <p className="mt-1 text-muted">
                      {fmtWhen(new Date(l.net), mounted ? place.tz : 'UTC')}
                      {l.precision && !['Second', 'Minute'].includes(l.precision) ? m.notExact : ''}
                      {l.location ? `, ${l.location}` : ''}. {m.status[l.statusName] ?? l.statusName}.
                    </p>
                  </li>
                ))}
              </ul>
            )}
            <p className="mt-3 max-w-3xl text-sm text-muted">
              {m.launchNote} {m.allLaunches}{' '}
              <TwinLink to="/rocket-launch-schedule" locale={locale}>
                {m.scheduleLink}
              </TwinLink>
              .
            </p>
          </section>

          <section aria-labelledby="numbers-heading" className="mt-14">
            <h2 id="numbers-heading" className="text-3xl">
              {m.numbersHeading}
            </h2>
            <p className="mt-3 font-display text-3xl">{m.total(thousands(d.summary.total))}</p>
            <p className="mt-1 text-sm text-muted">{m.totalNote}</p>
            {d.summary.batches.length > 0 && (
              <div className="mt-6 overflow-x-auto" role="region" aria-label={m.tableAria} tabIndex={0}>
                <table className="w-full min-w-[30rem] text-left">
                  <caption className="sr-only">{m.caption}</caption>
                  <thead className="text-sm text-muted">
                    <tr>
                      <th scope="col" className="py-2 pr-4 font-medium">{m.cols.launch}</th>
                      <th scope="col" className="py-2 pr-4 font-medium">{m.cols.count}</th>
                      <th scope="col" className="py-2 pr-4 font-medium">{m.cols.height}</th>
                      <th scope="col" className="py-2 font-medium">{m.cols.stage}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {d.summary.batches.slice(0, 8).map((b) => (
                      <tr key={b.launch} className="border-t border-border">
                        <th scope="row" className="py-2 pr-4 text-left font-medium">
                          {m.launchNo(b.launch.slice(0, 4), Number(b.launch.slice(5)))}
                        </th>
                        <td className="py-2 pr-4 tabular-nums">{b.count}</td>
                        <td className="py-2 pr-4 tabular-nums">{thousands(b.altKm)} km</td>
                        <td className="py-2">{b.altKm < STARLINK_WORKING_ALT_KM ? m.climbingStage : m.atHeight}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            <p className="mt-3 max-w-3xl text-sm text-muted">{m.designator}</p>
          </section>
        </>
      )}

      <section aria-labelledby="why-heading" className="mt-16 max-w-3xl">
        <h2 id="why-heading" className="text-3xl">
          {m.whyHeading}
        </h2>
        <p className="mt-3">{m.why}</p>
        <h3 className="mt-8 font-display text-2xl">{m.howHeading}</h3>
        <p className="mt-3">{m.how}</p>
        <p className="mt-3">
          {m.iss[0]}
          <TwinLink to="/iss-tracker" locale={locale}>
            {m.iss[1]}
          </TwinLink>
          {m.iss[2]}
        </p>
      </section>

      <p className="mt-12 max-w-3xl text-sm text-muted">
        {m.creditOrbits}{' '}
        <a href="https://celestrak.org/" target="_blank" rel="noreferrer">
          CelesTrak
        </a>{' '}
        {m.creditRest}
      </p>
      <LocaleNote />
    </div>
  );
}
