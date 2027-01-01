import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { moonState, nextQuarters } from '@esi/core/sky';
import { MoonDisc } from '../components/MoonDisc';
import { PageHeader } from '../components/PageHeader';
import { PlacePicker, usePlace } from '../components/PlacePicker';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { localMidnight } from '../lib/localDate';
import { compass8, moonMonth } from '../lib/moonTimes';
import { alternates } from '../i18n/twins';
import { LOCALES } from '../i18n/locales';
import { LocaleNote } from '../i18n/LocaleNote';
import { useI18n } from '../i18n/useLocale';
import { MOON_TODAY_MESSAGES } from '../i18n/messages/moonToday';
import { WIDGET_MESSAGES } from '../i18n/messages/widgets';
import { useReady } from '../lib/prerender';

/** Mean Earth-Moon distance, km. */
const MEAN_KM = 384_400;

export default function MoonTodayPage() {
  const { locale, f } = useI18n();
  const m = MOON_TODAY_MESSAGES[locale];
  const phases = WIDGET_MESSAGES[locale].phases;
  usePageTitle(m.metaTitle);
  const nowMs = useNow(60_000);
  const now = useMemo(() => new Date(nowMs), [nowMs]);
  // In the prerendered HTML too: for New York (or the address's place) on the build day (lib/prerender.ts).
  const mounted = useReady();
  const { place, setPlace } = usePlace();
  const tz = place.tz;
  const intl = locale === 'en' ? 'en-US' : LOCALES[locale].intl;

  const state = useMemo(() => (mounted ? moonState(now) : null), [mounted, now]);
  const quarters = useMemo(() => (mounted ? nextQuarters(now, 4) : []), [mounted, now]);
  const days = useMemo(() => {
    if (!mounted) return [];
    const [y, mo, d] = new Intl.DateTimeFormat('en-CA', { timeZone: tz ?? 'UTC' }).format(now).split('-').map(Number) as [
      number,
      number,
      number,
    ];
    return moonMonth(
      place.lat,
      place.lon,
      [0, 1, 2].map((k) => localMidnight(y, mo, d + k, tz)),
    );
  }, [mounted, now, tz, place.lat, place.lon]);

  const when = (d: Date) =>
    new Intl.DateTimeFormat(intl, {
      timeZone: tz ?? 'UTC',
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      hour: 'numeric',
      minute: '2-digit',
      ...(locale === 'en' ? {} : { hourCycle: 'h23' as const }),
    }).format(d);
  const clock = (d: Date) =>
    new Intl.DateTimeFormat(intl, {
      timeZone: tz ?? 'UTC',
      hour: 'numeric',
      minute: '2-digit',
      ...(locale === 'en' ? {} : { hourCycle: 'h23' as const }),
    }).format(d);
  const inDays = (d: Date) => m.days(Math.max(0, Math.round((d.getTime() - nowMs) / 86_400_000)));
  const nextFull = quarters.find((q) => q.quarter === 'full');
  const nextNew = quarters.find((q) => q.quarter === 'new');
  const southern = place.lat < 0;
  const link = (en: string) => alternates(en)[locale] ?? en;

  return (
    <article>
      <PageHeader
        crumbs={[{ label: m.home, to: locale === 'en' ? '/' : `/${locale}` }, { label: m.crumb }]}
        title={m.title}
        lede={m.lede}
      />
      <PlacePicker place={place} setPlace={setPlace} now={now} />

      {!state && <p className="mt-8 text-muted">{m.working}</p>}
      {state && (
        <section id="moon-today" className="mt-8 flex flex-wrap items-center gap-8">
          <MoonDisc fraction={state.illuminatedFraction} waxing={state.waxing} southern={southern} size={200} />
          <div className="max-w-prose">
            <p className="font-display text-4xl">{phases[state.phaseName] ?? state.phaseName}</p>
            <p className="mt-2 text-xl">{m.lit(f.pct(state.illuminatedFraction))}</p>
            <p className="mt-1">{m.age(f.num(state.ageDays, 1))}</p>
            <p className="mt-1">{state.waxing ? m.waxing : m.waning}</p>
            {nextFull && <p className="mt-3 font-medium">{m.nextFull(when(nextFull.time), inDays(nextFull.time))}</p>}
            {nextNew && <p className="mt-1 font-medium">{m.nextNew(when(nextNew.time), inDays(nextNew.time))}</p>}
            {southern && <p className="mt-3 text-sm text-muted">{m.southernNote}</p>}
          </div>
        </section>
      )}

      {days.length >= 2 && (
        <section aria-labelledby="riseset" className="mt-10 max-w-prose">
          <h2 id="riseset" className="text-xl">
            {m.riseSetHeading}
          </h2>
          <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-6 gap-y-2">
            {days.slice(0, 2).map((d, i) => (
              <div key={i} className="contents">
                <dt className="font-medium">{i === 0 ? m.todayLabel : m.tomorrowLabel}</dt>
                <dd>
                  {d.rise && d.riseAz != null ? m.rise(clock(d.rise), m.dirs[compass8(d.riseAz)]) : m.noRise}
                  {'. '}
                  {d.set && d.setAz != null ? m.set(clock(d.set), m.dirs[compass8(d.setAz)]) : m.noSet}.
                </dd>
              </div>
            ))}
          </dl>
        </section>
      )}

      {state && (
        <p className="mt-6 max-w-prose">
          {m.distance(
            f.int(Math.round(state.distanceKm / 100) * 100),
            f.int(Math.round(state.distanceKm / 1.609344 / 100) * 100),
            state.distanceKm < MEAN_KM
              ? m.closer(f.pct((MEAN_KM - state.distanceKm) / MEAN_KM))
              : m.farther(f.pct((state.distanceKm - MEAN_KM) / MEAN_KM)),
          )}
        </p>
      )}

      {quarters.length > 0 && (
        <section aria-labelledby="phases" className="mt-10">
          <h2 id="phases" className="text-xl">
            {m.phasesHeading}
          </h2>
          <ul id="next-phases" className="mt-3 grid gap-3 sm:grid-cols-4">
            {quarters.map((q) => (
              <li key={q.time.getTime()} className="rounded-xl border border-border p-3">
                <MoonDisc
                  fraction={q.quarter === 'new' ? 0 : q.quarter === 'full' ? 1 : 0.5}
                  waxing={q.quarter === 'first' || q.quarter === 'new'}
                  southern={southern}
                  size={48}
                />
                <p className="mt-2 font-medium">{m.quarters[q.quarter]}</p>
                <p className="text-sm">{when(q.time)}</p>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section aria-labelledby="why" className="mt-12 max-w-prose">
        <h2 id="why" className="text-xl">
          {m.whyHeading}
        </h2>
        <p className="mt-3">{m.why}</p>
      </section>
      <section aria-labelledby="more" className="mt-10 max-w-prose">
        <h2 id="more" className="text-xl">
          {m.moreHeading}
        </h2>
        <ul className="mt-3 list-disc space-y-1 pl-5">
          <li>
            <Link to={link('/moon-calendar')}>{m.more.calendar}</Link>
          </li>
          <li>
            <Link to={link('/moonrise-moonset')}>{m.more.rise}</Link>
          </li>
          <li>
            <Link to="/full-moons">{m.more.full}</Link>
          </li>
          <li>
            <Link to="/moon-map-tonight">{m.more.map}</Link>
          </li>
        </ul>
        <p className="mt-4 text-sm text-muted">{m.credit}</p>
      </section>
      <LocaleNote />
    </article>
  );
}
