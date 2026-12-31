import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { METEOR_SHOWERS, showerViewing, solarLongitudeTime, upcomingShowerPeaks } from '@esi/core/meteors';
import { PageHeader } from '../components/PageHeader';
import { meteorBase, showerSlug } from '../lib/meteorShowerPages';
import { MeteorShowers } from '../components/MeteorShowers';
import { PlacePicker, usePlace } from '../components/PlacePicker';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { LOCALES } from '../i18n/locales';
import { LocaleNote } from '../i18n/LocaleNote';
import { COMMON_MESSAGES } from '../i18n/messages/common';
import { METEOR_MESSAGES, showerName } from '../i18n/messages/meteors';
import { cityName } from '../i18n/places';
import { useI18n } from '../i18n/useLocale';

const hemiKey = (dec: number) =>
  dec >= 30 ? 'north' : dec <= -30 ? 'south' : dec >= 10 ? 'bestNorth' : dec <= -10 ? 'bestSouth' : ('both' as const);

export default function MeteorShowersPage() {
  const { locale } = useI18n();
  const m = METEOR_MESSAGES[locale];
  const intl = LOCALES[locale].intl;
  const dayMonth = (d: Date) => new Intl.DateTimeFormat(intl, { timeZone: 'UTC', month: 'long', day: 'numeric' }).format(d);
  const monthDay = (md: string) =>
    new Intl.DateTimeFormat(intl, { timeZone: 'UTC', month: 'short', day: 'numeric' }).format(new Date(`2001-${md}T12:00:00Z`));
  usePageTitle(locale === 'en' ? 'Meteor showers: when and where to look' : m.title);
  const nowMs = useNow(60_000);
  const now = useMemo(() => new Date(nowMs), [nowMs]);
  const { place, setPlace } = usePlace();
  const placeName = place.id === 'custom' ? place.name : cityName(place.name, locale);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  // The yearly calendar is evergreen: the peak falls on nearly the same date every year, so it is
  // computed for a fixed year and safe to bake into the prerendered page.
  const calendar = useMemo(
    () =>
      METEOR_SHOWERS.map((s) => ({ s, typical: solarLongitudeTime(s.solarLongitude, new Date('2027-01-01T00:00:00Z')) })).sort(
        (a, b) => a.typical.getTime() - b.typical.getTime(),
      ),
    [],
  );
  const next = useMemo(() => {
    if (!mounted) return null;
    const p = upcomingShowerPeaks(new Date(now.toISOString().slice(0, 10) + 'T00:00:00Z'))[0]!;
    return { p, v: showerViewing(p, place.lat, place.lon) };
  }, [mounted, now, place.lat, place.lon]);

  return (
    <div>
      <PageHeader
        crumbs={
          locale === 'en'
            ? [{ label: 'Home', to: '/' }, { label: 'Sky', to: '/sky-tonight' }, { label: 'Meteor showers' }]
            : [{ label: Object.values(COMMON_MESSAGES[locale].chrome.nav)[0]!, to: LOCALES[locale].prefix }, { label: m.crumb }]
        }
        title={m.title}
        lede={m.lede}
      />

      <PlacePicker place={place} setPlace={setPlace} now={now} />

      {next && (
        <p
          className="mt-8 max-w-3xl border-l-4 border-trace-soft pl-5 font-display text-2xl leading-snug sm:text-3xl"
          style={{ fontWeight: 420 }}
        >
          {m.nextUp(
            showerName(next.p.shower.name, locale),
            new Intl.DateTimeFormat(intl, { timeZone: place.tz ?? undefined, weekday: 'long', month: 'long', day: 'numeric' }).format(
              next.p.peak,
            ),
          )}
          {next.v.best ? m.underMoon(new Intl.NumberFormat(intl, { style: 'percent' }).format(next.p.moonFraction)) : m.hardHere(placeName)}
        </p>
      )}

      <section aria-labelledby="peaks-heading" className="mt-12">
        <h2 id="peaks-heading" className="text-3xl">
          {m.upcomingHeading(mounted ? placeName : m.yourPlace)}
        </h2>
        {mounted ? <MeteorShowers place={place} now={now} /> : <p className="mt-2 text-muted">{m.calculating}</p>}
      </section>

      <section aria-labelledby="calendar-heading" className="mt-16">
        <h2 id="calendar-heading" className="text-3xl">
          {m.calendarHeading}
        </h2>
        <p className="mt-2 max-w-3xl text-muted">{m.calendarIntro}</p>
        <div className="mt-6 overflow-x-auto" role="region" aria-label={m.calendarRegion} tabIndex={0}>
          <table className="w-full min-w-[44rem] text-left">
            <caption className="sr-only">{m.calendarCaption}</caption>
            <thead className="text-sm text-muted">
              <tr>
                <th scope="col" className="py-2 pr-4 font-medium">
                  {m.cols.shower}
                </th>
                <th scope="col" className="py-2 pr-4 font-medium">
                  {m.cols.peak}
                </th>
                <th scope="col" className="py-2 pr-4 font-medium">
                  {m.cols.active}
                </th>
                <th scope="col" className="py-2 pr-4 font-medium">
                  {m.cols.rate}
                </th>
                <th scope="col" className="py-2 pr-4 font-medium">
                  {m.cols.where}
                </th>
                <th scope="col" className="py-2 font-medium">
                  {m.cols.from}
                </th>
              </tr>
            </thead>
            <tbody>
              {calendar.map(({ s, typical }) => (
                <tr key={s.code} className="border-t border-border align-top">
                  <th scope="row" className="py-2 pr-4 font-display text-lg font-semibold">
                    <Link to={`${meteorBase(locale)}/${showerSlug(s)}`}>{showerName(s.name, locale)}</Link>
                  </th>
                  <td className="py-2 pr-4">{dayMonth(typical)}</td>
                  <td className="py-2 pr-4">{m.range(monthDay(s.activity[0]), monthDay(s.activity[1]))}</td>
                  <td className="py-2 pr-4 tabular-nums">{s.zhr}</td>
                  <td className="py-2 pr-4">{m.hemi[hemiKey(s.decDeg)]}</td>
                  <td className="py-2">{m.parents[s.parent] ?? s.parent}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section aria-labelledby="how-heading" className="mt-16">
        <h2 id="how-heading" className="text-3xl">
          {m.howHeading}
        </h2>
        <dl className="mt-6 grid gap-x-10 gap-y-8 sm:grid-cols-2">
          {m.how.map(([t, d]) => (
            <div key={t} className="border-t border-border pt-4">
              <dt className="font-display text-xl">{t}</dt>
              <dd className="mt-1 text-muted">{d}</dd>
            </div>
          ))}
        </dl>
      </section>

      {locale === 'en' ? (
        <p className="mt-12 max-w-3xl text-sm text-muted">
          Shower data from the{' '}
          <a href="https://www.imo.net/resources/calendar/" target="_blank" rel="noreferrer">
            International Meteor Organization
          </a>
          . See also <Link to="/eclipses">eclipses</Link> and <Link to="/sky-tonight">tonight's Sun, Moon and planets</Link>.
        </p>
      ) : (
        <>
          <p className="mt-12 max-w-3xl text-sm text-muted">
            {m.sourceCredit}{' '}
            <a href="https://www.imo.net/resources/calendar/" target="_blank" rel="noreferrer">
              {m.sourceLink}
            </a>
            .
          </p>
          <LocaleNote />
        </>
      )}
    </div>
  );
}
