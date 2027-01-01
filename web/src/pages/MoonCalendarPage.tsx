import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { moonState, nextQuarters } from '@esi/core/sky';
import { MonthNav, useMonthParam } from '../components/MonthNav';
import { MoonDisc } from '../components/MoonDisc';
import { PageHeader } from '../components/PageHeader';
import { PlacePicker, usePlace } from '../components/PlacePicker';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { daysInMonth, localMidnight, localYearMonth } from '../lib/localDate';
import { LOCALES } from '../i18n/locales';
import { LocaleNote } from '../i18n/LocaleNote';
import { COMMON_MESSAGES } from '../i18n/messages/common';
import { MOON_CALENDAR_MESSAGES } from '../i18n/messages/moonCalendar';
import { MOON_TODAY_MESSAGES } from '../i18n/messages/moonToday';
import { alternates } from '../i18n/twins';
import { useI18n } from '../i18n/useLocale';
import { TwinLink } from '../i18n/batches/t10Ui';
import { moonMonth } from '../lib/moonTimes';
import { apsidesBetween, supermoons } from '../lib/moonApsis';
import { fullMoonBase, MONTH_SLUGS } from '../lib/fullMoonPages';

export default function MoonCalendarPage() {
  const { locale, f } = useI18n();
  const m = MOON_CALENDAR_MESSAGES[locale];
  const intl = LOCALES[locale].intl;
  const QUARTER = m.quarters;
  // Weekday names in the page's language, starting on Sunday or Monday as is usual there.
  const WEEKDAYS = Array.from({ length: 7 }, (_, i) =>
    new Intl.DateTimeFormat(intl, { weekday: 'short', timeZone: 'UTC' }).format(new Date(Date.UTC(2023, 0, 1 + ((i + m.weekStart) % 7)))),
  );
  usePageTitle(m.pageTitle);
  const nowMs = useNow(60 * 60_000);
  const now = useMemo(() => new Date(nowMs), [nowMs]);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const { place, setPlace } = usePlace();
  // Prerendered HTML uses UTC; in the browser, the chosen place's time zone.
  const tz = mounted ? place.tz : 'UTC';
  const { year, month, go } = useMonthParam(localYearMonth(now, tz));
  const southern = mounted && place.lat < 0;

  const cal = useMemo(() => {
    const n = daysInMonth(year, month);
    const starts = Array.from({ length: n + 1 }, (_, i) => localMidnight(year, month, i + 1, tz));
    const quarters = nextQuarters(new Date(starts[0]!.getTime() - 1), 6).filter((q) => q.time < starts[n]!);
    const days = Array.from({ length: n }, (_, i) => {
      const noon = new Date((starts[i]!.getTime() + starts[i + 1]!.getTime()) / 2);
      const q = quarters.find((x) => x.time >= starts[i]! && x.time < starts[i + 1]!) ?? null;
      return { day: i + 1, moon: moonState(noon), quarter: q };
    });
    const firstWeekday = (new Date(Date.UTC(year, month - 1, 1)).getUTCDay() - m.weekStart + 7) % 7;
    const apsides = apsidesBetween(starts[0]!, starts[n]!);
    const supers = supermoons(
      quarters.filter((q) => q.quarter === 'full').map((q) => q.time),
      apsidesBetween(new Date(starts[0]!.getTime() - 2 * 86_400_000), new Date(starts[n]!.getTime() + 2 * 86_400_000)),
    );
    return { days, quarters, firstWeekday, starts, apsides, supers };
  }, [year, month, tz, m.weekStart]);
  // Moonrise and moonset need the visitor's place, so they are worked out in the browser only.
  const riseSet = useMemo(
    () => (mounted ? moonMonth(place.lat, place.lon, cal.starts) : null),
    [mounted, place.lat, place.lon, cal.starts],
  );
  const hm = (d: Date) =>
    new Intl.DateTimeFormat(intl, {
      timeZone: tz ?? 'UTC',
      hour: 'numeric',
      minute: '2-digit',
      ...(locale === 'en' ? {} : { hourCycle: 'h23' as const }),
      // Prerendered times are in UTC: say so, as the place line above names the place's own zone.
      ...(mounted ? {} : { timeZoneName: 'short' as const }),
    }).format(d);
  const km = (n: number) => new Intl.NumberFormat(intl).format(n);
  const fullMonthHref = `${fullMoonBase(locale)}/${MONTH_SLUGS[month - 1]}`;

  const todayKey = new Intl.DateTimeFormat('en-CA', { timeZone: tz ?? 'UTC' }).format(now);
  const clock = (d: Date) =>
    new Intl.DateTimeFormat(intl, {
      timeZone: tz ?? 'UTC',
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      ...(locale === 'en' ? {} : { hourCycle: 'h23' as const }),
      // Prerendered times are in UTC: say so, as the place line above names the place's own zone.
      ...(mounted ? {} : { timeZoneName: 'short' as const }),
    }).format(d);

  return (
    <div>
      <PageHeader
        crumbs={
          locale === 'en'
            ? [{ label: 'Home', to: '/' }, { label: 'Sky', to: '/sky-tonight' }, { label: m.crumb }]
            : [{ label: Object.values(COMMON_MESSAGES[locale].chrome.nav)[0]!, to: LOCALES[locale].prefix }, { label: m.crumb }]
        }
        title={m.title}
        lede={m.lede}
      />
      <PlacePicker place={place} setPlace={setPlace} now={now} />

      <div className="mt-8">
        <MonthNav year={year} month={month} go={go} label={m.chooseMonth} prevLabel={m.prevMonth} nextLabel={m.nextMonth} intl={intl} />
      </div>

      <ul className="mt-6 flex flex-wrap gap-x-8 gap-y-2 text-sm" aria-label={m.mainPhases}>
        {cal.quarters.map((q) => (
          <li key={q.time.toISOString()}>
            <span className="font-medium">{QUARTER[q.quarter]}</span> <span className="text-muted">{clock(q.time)}</span>
            {q.quarter === 'full' && (
              <>
                {' '}
                <Link to={fullMonthHref} className="text-sm">
                  {m.fullMoonLink}
                </Link>
              </>
            )}
          </li>
        ))}
      </ul>

      <div className="mt-6 overflow-x-auto" tabIndex={0} role="region" aria-label={m.gridRegion}>
        <table className="w-full min-w-[36rem] table-fixed border-collapse text-center">
          <caption className="sr-only">{m.caption}</caption>
          <thead>
            <tr>
              {WEEKDAYS.map((d) => (
                <th key={d} scope="col" className="pb-2 text-sm font-normal text-muted">
                  {d}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: Math.ceil((cal.firstWeekday + cal.days.length) / 7) }, (_, w) => (
              <tr key={w}>
                {Array.from({ length: 7 }, (_, k) => {
                  const idx = w * 7 + k - cal.firstWeekday;
                  const d = cal.days[idx];
                  if (!d) return <td key={k} />;
                  const isToday = `${year}-${String(month).padStart(2, '0')}-${String(d.day).padStart(2, '0')}` === todayKey;
                  return (
                    <td
                      key={k}
                      className={`border border-border p-1 align-top ${isToday ? 'bg-surface outline outline-2 -outline-offset-2 outline-accent' : ''}`}
                    >
                      <span className="block text-left text-sm font-medium">
                        {d.day}
                        {isToday && <span className="sr-only"> {m.today}</span>}
                      </span>
                      <span className="mx-auto block w-fit">
                        <MoonDisc fraction={d.moon.illuminatedFraction} waxing={d.moon.waxing} southern={southern} size={40} />
                      </span>
                      <span className="block text-xs text-muted">{f.pct(d.moon.illuminatedFraction)}</span>
                      {d.quarter && <span className="block text-xs font-medium leading-tight">{QUARTER[d.quarter.quarter]}</span>}
                      {riseSet?.[idx] && (
                        <span className="moon-rs mt-0.5 block text-[0.65rem] leading-tight text-muted">
                          {riseSet[idx]!.rise && (
                            <span className="block">
                              <span aria-hidden="true">↑</span>
                              <span className="sr-only">{m.rise} </span>
                              {hm(riseSet[idx]!.rise!)}
                            </span>
                          )}
                          {riseSet[idx]!.set && (
                            <span className="block">
                              <span aria-hidden="true">↓</span>
                              <span className="sr-only">{m.set} </span>
                              {hm(riseSet[idx]!.set!)}
                            </span>
                          )}
                        </span>
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-sm text-muted">{m.shapes(southern)}</p>
      {mounted && <p className="mt-1 text-sm text-muted">{m.riseSetNote}</p>}

      {cal.apsides.length > 0 && (
        <section aria-labelledby="apsis-heading" className="mt-10 max-w-3xl">
          <h2 id="apsis-heading" className="text-2xl">
            {m.apsisHeading}
          </h2>
          <ul className="mt-3 list-none space-y-1 p-0" id="apsis-list">
            {cal.apsides.map((a) => (
              <li key={a.time.toISOString()}>
                {a.kind === 'perigee' ? m.perigee(clock(a.time), km(a.km)) : m.apogee(clock(a.time), km(a.km))}
              </li>
            ))}
          </ul>
          {cal.supers.map((t) => (
            <p key={t.toISOString()} className="mt-3 font-medium" id="supermoon">
              {m.supermoon(clock(t))}
            </p>
          ))}
        </section>
      )}

      <section className="mt-12 max-w-prose">
        <h2 className="text-2xl">{m.readingHeading}</h2>
        <p className="mt-3">{m.reading}</p>
        <p className="mt-3">
          <Link to={alternates('/moon-phase-today')[locale] ?? '/moon-phase-today'}>{MOON_TODAY_MESSAGES[locale].title}</Link>
        </p>
        <p className="mt-3">
          {m.seeAlso[0]}
          <TwinLink to="/full-moons" locale={locale}>
            {m.seeAlso[1]}
          </TwinLink>
          {m.seeAlso[2]}
          <TwinLink to="/stargazing-forecast" locale={locale}>
            {m.seeAlso[3]}
          </TwinLink>
          {m.seeAlso[4]}
        </p>
      </section>
      <LocaleNote />
    </div>
  );
}
