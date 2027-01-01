import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { nightSkyMonth, type MonthEvent, type MonthEventKind } from '@esi/core/month';
import { compassPoint } from '@esi/core/sky';
import { MonthNav, useMonthParam } from '../components/MonthNav';
import { PageHeader } from '../components/PageHeader';
import { PlacePicker, usePlace } from '../components/PlacePicker';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { localMidnight, localYearMonth, shiftMonth } from '../lib/localDate';
import { alternates } from '../i18n/twins';
import { LOCALES } from '../i18n/locales';
import { LocaleNote } from '../i18n/LocaleNote';
import { useI18n } from '../i18n/useLocale';
import { MONTH_MESSAGES } from '../i18n/messages/month';
import { NIGHT_SKY_MESSAGES } from '../i18n/messages/nightSky';
import { bodyName, listOf, toward } from '../i18n/batches/t07Format';
import { constellationLabel } from '../i18n/batches/t07Sky';
import { T07Faq } from '../i18n/batches/T07Faq';
import { useReady } from '../lib/prerender';

const KIND_COLOR: Record<MonthEventKind, string> = {
  quarter: '#8a94a6',
  'moon-near': '#c8a46e',
  meteors: '#3a86ff',
  opposition: '#e4572e',
  elongation: '#e9c46a',
  'solar-eclipse': '#7b2d8b',
  'lunar-eclipse': '#7b2d8b',
  season: '#2a9d8f',
};
const LINK: Partial<Record<MonthEventKind, string>> = {
  quarter: '/moon-calendar',
  meteors: '/meteor-showers',
  opposition: '/planets',
  elongation: '/planets',
  'solar-eclipse': '/eclipses',
  'lunar-eclipse': '/eclipses',
  season: '/seasons',
};
const brightness = (m: number): 'brilliant' | 'veryBright' | 'bright' | 'easy' | 'faint' =>
  m < -3 ? 'brilliant' : m < -1 ? 'veryBright' : m < 0.5 ? 'bright' : m < 1.5 ? 'easy' : 'faint';

export default function NightSkyMonthPage() {
  const { locale, f } = useI18n();
  const m = NIGHT_SKY_MESSAGES[locale];
  const mm = MONTH_MESSAGES[locale];
  const intl = locale === 'en' ? 'en-US' : LOCALES[locale].intl;
  const h24 = locale === 'en' ? {} : { hourCycle: 'h23' as const };
  usePageTitle(m.metaTitle);
  const nowMs = useNow(60 * 60_000);
  const now = useMemo(() => new Date(nowMs), [nowMs]);
  // In the prerendered HTML too: for New York (or the address's place) on the build day (lib/prerender.ts).
  const mounted = useReady();
  const { place, setPlace } = usePlace();
  const tz = place.tz;
  const { year, month, go } = useMonthParam(localYearMonth(now, tz));

  const sky = useMemo(() => {
    if (!mounted) return null;
    const next = shiftMonth(year, month, 1);
    return nightSkyMonth(place.lat, place.lon, localMidnight(year, month, 1, tz), localMidnight(next.year, next.month, 1, tz));
  }, [mounted, year, month, tz, place.lat, place.lon]);

  const when = (d: Date) => new Intl.DateTimeFormat(intl, { timeZone: tz ?? 'UTC', weekday: 'short', month: 'short', day: 'numeric' }).format(d);
  const clock = (d: Date) => new Intl.DateTimeFormat(intl, { timeZone: tz ?? 'UTC', hour: 'numeric', minute: '2-digit', ...h24 }).format(d);
  const dir = (az: number) => (locale === 'en' ? compassPoint(az).toLowerCase() : toward(az, locale));
  const con = (name: string) => constellationLabel(name, locale);
  const link = (en: string) => alternates(en)[locale] ?? (locale === 'en' ? en : null);
  const word = (e: MonthEvent) => {
    const w = mm.event(e.info, f.pct, f.num) ?? { title: e.title, detail: e.detail };
    if (e.info.kind === 'moon-near' && !w.detail) return { ...w, detail: m.moonNear(f.num(e.info.degrees, 1)) };
    return w;
  };
  const evening = sky?.planets.filter((p) => p.evening) ?? [];
  const morning = sky?.planets.filter((p) => p.morning) ?? [];
  const hidden = sky?.planets.filter((p) => !p.evening && !p.morning) ?? [];
  const monthName = new Intl.DateTimeFormat(intl, { month: 'long', timeZone: 'UTC' }).format(new Date(Date.UTC(year, month - 1, 15)));

  return (
    <div>
      <PageHeader
        crumbs={
          locale === 'en'
            ? [{ label: m.home, to: '/' }, { label: m.skyCrumb, to: '/sky-tonight' }, { label: m.crumb }]
            : [{ label: m.home, to: `/${locale}` }, { label: m.crumb }]
        }
        title={m.title}
        lede={m.lede}
      />
      <PlacePicker place={place} setPlace={setPlace} now={now} />
      <div className="mt-8">
        <MonthNav year={year} month={month} go={go} label={m.chooseMonth} prevLabel={m.prevMonth} nextLabel={m.nextMonth} intl={intl} />
      </div>

      {!sky && <p className="mt-6 text-muted">{m.working}</p>}

      {sky && (
        <>
          <section aria-labelledby="planets-heading" className="mt-10">
            <h2 id="planets-heading" className="text-2xl">
              {m.planetsHeading(monthName)}
            </h2>
            <div className="mt-4 grid gap-x-10 gap-y-6 md:grid-cols-2">
              <div>
                <h3 className="font-display text-lg">{m.evening}</h3>
                {evening.length ? (
                  <ul className="mt-2 list-none space-y-2 p-0">
                    {evening.map((p) => (
                      <li key={p.name}>
                        <span className="font-medium">{bodyName(p.name, locale)}</span>
                        {m.eveningItem(bodyName(p.name, locale), m.bright[brightness(p.magnitude)], dir(p.evening!.azimuth), Math.round(p.evening!.altitude), con(p.constellation))}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-2 text-muted">{m.noEvening}</p>
                )}
              </div>
              <div>
                <h3 className="font-display text-lg">{m.morning}</h3>
                {morning.length ? (
                  <ul className="mt-2 list-none space-y-2 p-0">
                    {morning.map((p) => (
                      <li key={p.name}>
                        <span className="font-medium">{bodyName(p.name, locale)}</span>
                        {m.morningItem(bodyName(p.name, locale), m.bright[brightness(p.magnitude)], dir(p.morning!.azimuth), Math.round(p.morning!.altitude), con(p.constellation))}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-2 text-muted">{m.noMorning}</p>
                )}
              </div>
            </div>
            {hidden.length > 0 && (
              <p className="mt-4 text-sm text-muted">
                {m.hidden(listOf(hidden.map((p) => bodyName(p.name, locale)), locale))}
              </p>
            )}
            <p className="mt-2 text-sm text-muted">{m.checked}</p>
          </section>

          <section aria-labelledby="dates-heading" className="mt-12">
            <h2 id="dates-heading" className="text-2xl">
              {m.datesHeading}
            </h2>
            <ol className="mt-4 list-none p-0">
              {sky.events.map((e) => {
                const en = LINK[e.kind];
                const to = en ? link(en) : null;
                const w = word(e);
                return (
                  <li key={`${e.kind}-${e.time.toISOString()}-${e.title}`} className="grid grid-cols-[7.5rem_1fr] gap-4 border-t border-border py-3 sm:grid-cols-[10rem_1fr]">
                    <span>
                      <span className="block font-medium">{when(e.time)}</span>
                      <span className="block text-sm text-muted">{e.kind === 'moon-near' ? m.thatNight : clock(e.time)}</span>
                    </span>
                    <span>
                      <span className="mr-2 inline-block h-2.5 w-2.5 rounded-full align-middle" style={{ background: KIND_COLOR[e.kind] }} aria-hidden="true" />
                      {to ? (
                        <Link to={to} className="font-medium underline-offset-4 hover:underline">
                          {w.title}
                        </Link>
                      ) : (
                        <span className="font-medium">{w.title}</span>
                      )}
                      {w.detail && <span className="block text-sm text-muted">{w.detail}</span>}
                    </span>
                  </li>
                );
              })}
            </ol>
          </section>
        </>
      )}

      <section className="mt-12 max-w-prose">
        <h2 className="text-2xl">{m.tipsHeading}</h2>
        <p className="mt-3">{m.tips}</p>
        <p className="mt-3">
          {m.useBefore}
          <Link to="/sky-chart">{m.chartLink}</Link>
          {m.useMiddle}
          <Link to="/stargazing-forecast">{m.forecastLink}</Link>
          {m.useAfter}
        </p>
        <p className="mt-3 text-sm text-muted">{m.credit}</p>
      </section>
      {locale !== 'en' && <T07Faq heading={m.faqHeading} items={m.faq} />}
      <LocaleNote />
    </div>
  );
}
