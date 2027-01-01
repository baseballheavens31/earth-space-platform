import { useEffect, useMemo, useState } from 'react';
import { Link, Navigate, useLocation, useParams } from 'react-router-dom';
import { moonState, sunDay } from '@esi/core/sky';
import { PageHeader } from '../components/PageHeader';
import { usePageTitle } from '../hooks/usePageTitle';
import { useNow } from '../hooks/useNow';
import { citiesIn, cityBySlug, COUNTRY_CODES, countryBySlug, countryName } from '../lib/cities';
import { dayLengthRange, utcOffsetLabel, zoneGroups } from '../lib/citySky';
import { countryFaq } from '../lib/countryFaq';
import { Y } from '../lib/routeMeta';
import { FaqSection } from '../components/PageFaq';
import { localMidnight } from '../lib/localDate';
import { LOCALES } from '../i18n/locales';
import { LocaleNote } from '../i18n/LocaleNote';
import { useI18n } from '../i18n/useLocale';
import { CITY_MESSAGES } from '../i18n/messages/city';
import { WIDGET_MESSAGES } from '../i18n/messages/widgets';
import { cityNameIn, cityPath, countryIn, countryPath } from '../i18n/cityLocale';
import NotFound from './NotFound';

const hm = (min: number) => {
  const r = Math.round(min);
  return `${Math.floor(r / 60)}h ${String(r % 60).padStart(2, '0')}m`;
};
/** English country names that read with "the": "What time zone is the United States in?" */
const WITH_THE = new Set(['AE', 'BS', 'CF', 'DO', 'GB', 'NL', 'PH', 'US']);

export default function CountryCitiesPage() {
  const { locale, f } = useI18n();
  const m = CITY_MESSAGES[locale];
  const { country = '' } = useParams();
  const code = countryBySlug(country);
  const { search } = useLocation();
  const name = code ? countryIn(code, locale) : '';
  const list = useMemo(() => {
    if (!code) return [];
    const collate = new Intl.Collator(locale === 'en' ? 'en' : LOCALES[locale].intl);
    return [...citiesIn(code)].sort((a, b) => collate.compare(cityNameIn(a, locale), cityNameIn(b, locale)));
  }, [code, locale]);
  const title = m.countryTitle(name, list.length).length <= 65 ? m.countryTitle(name, list.length) : m.countryTitleShort(name);
  usePageTitle(code ? title : null);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const intl = locale === 'en' ? 'en-US' : LOCALES[locale].intl;

  // Today's Sun in each city's own time zone; worked out in the browser.
  const rows = useMemo(() => {
    if (!mounted) return null;
    const now = new Date();
    return list.map((c) => {
      const [y, mo, d] = new Intl.DateTimeFormat('en-CA', { timeZone: c.tz }).format(now).split('-').map(Number) as [
        number,
        number,
        number,
      ];
      return { c, s: sunDay(c.lat, c.lon, localMidnight(y, mo, d, c.tz)) };
    });
  }, [mounted, list]);
  const moon = useMemo(() => (mounted ? moonState(new Date()) : null), [mounted]);
  // The year's shortest and longest day is fixed astronomy, so it is in the prerendered page.
  const ranges = useMemo(() => list.map((c) => dayLengthRange(c.lat, c.lon, c.tz, Y)), [list]);
  const nowMs = useNow(60_000);
  const clocks = useMemo(() => (mounted ? zoneGroups(list, new Date(nowMs)) : null), [mounted, list, nowMs]);
  const others = useMemo(() => {
    const collate = new Intl.Collator(locale === 'en' ? 'en' : LOCALES[locale].intl);
    return COUNTRY_CODES.filter((c) => c !== code).sort((a, b) => collate.compare(countryIn(a, locale), countryIn(b, locale)));
  }, [code, locale]);

  if (!code) {
    // Before country pages (round 104) a city lived one level up, e.g. /cities/london; send old links on.
    const old = cityBySlug(country);
    if (old) return <Navigate replace to={cityPath(old.slug, locale) + search} />;
    return <NotFound />;
  }
  const clock = (d: Date | null, tz: string) =>
    d
      ? new Intl.DateTimeFormat(intl, {
          timeZone: tz,
          hour: 'numeric',
          minute: '2-digit',
          ...(locale === 'en' ? {} : { hourCycle: 'h23' as const }),
        }).format(d)
      : '—';

  return (
    <article>
      <PageHeader
        crumbs={[{ label: m.home, to: locale === 'en' ? '/' : `/${locale}` }, { label: m.crumb, to: m.base }, { label: name }]}
        title={m.countryTitle(name, list.length)}
        lede={m.countryLede(name, list.length)}
      />
      <div className="mt-6 overflow-x-auto" tabIndex={0} aria-label={m.countryTitle(name, list.length)}>
        <table id="country-cities" className="min-w-[36rem] text-left tabular-nums">
          <thead>
            <tr className="text-sm text-muted">
              <th scope="col" className="py-2 pr-6 font-normal">
                {m.countryCols.city}
              </th>
              <th scope="col" className="py-2 pr-6 font-normal">
                {m.countryCols.sunrise}
              </th>
              <th scope="col" className="py-2 pr-6 font-normal">
                {m.countryCols.sunset}
              </th>
              <th scope="col" className="py-2 pr-6 font-normal">
                {m.countryCols.length}
              </th>
              <th scope="col" className="py-2 font-normal">
                {m.countryRangeCol}
              </th>
            </tr>
          </thead>
          <tbody>
            {list.map((c, i) => {
              const s = rows?.[i]?.s;
              return (
                <tr key={c.slug} className="border-t border-border">
                  <th scope="row" className="py-2 pr-6 font-medium">
                    <Link to={cityPath(c.slug, locale)}>{cityNameIn(c, locale)}</Link>
                    {c.region && <span className="text-sm font-normal text-muted">, {c.region}</span>}
                  </th>
                  <td className="py-2 pr-6">{s ? clock(s.sunrise, c.tz) : '…'}</td>
                  <td className="py-2 pr-6">{s ? clock(s.sunset, c.tz) : '…'}</td>
                  <td className="py-2 pr-6">{s?.dayLengthMin != null ? hm(s.dayLengthMin) : s ? '—' : '…'}</td>
                  <td className="py-2">
                    {hm(ranges[i]!.short)} – {hm(ranges[i]!.long)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="mt-2 text-sm text-muted">
        {m.countryToday} {m.countryRangeNote(Y)}
      </p>
      {moon && (
        <p className="mt-4">
          {m.countryMoon(WIDGET_MESSAGES[locale].phases[moon.phaseName] ?? moon.phaseName, f.pct(moon.illuminatedFraction))}
        </p>
      )}

      {clocks && (
        <section aria-labelledby="country-time" className="mt-10" id="country-time-now">
          <h2 id="country-time" className="text-xl">
            {m.countryTimeHeading}
          </h2>
          <ul className="mt-3 list-none space-y-2 p-0">
            {clocks.map((g) => (
              <li key={g.offset}>
                <strong className="font-display text-lg">{clock(new Date(nowMs), g.cities[0]!.tz)}</strong> ({utcOffsetLabel(g.offset)}):{' '}
                {g.cities.map((c) => cityNameIn(c, locale)).join(', ')}
              </li>
            ))}
          </ul>
        </section>
      )}

      <section aria-labelledby="other-countries" className="mt-12">
        <h2 id="other-countries" className="text-xl">
          {m.countryOther}
        </h2>
        <ul className="mt-3 columns-2 gap-8 sm:columns-3 lg:columns-4">
          {others.map((o) => (
            <li key={o} className="py-1">
              <Link to={countryPath(o, locale)}>{countryIn(o, locale)}</Link>
            </li>
          ))}
        </ul>
      </section>
      <LocaleNote />
      <FaqSection
        items={
          locale === 'en'
            ? countryFaq(WITH_THE.has(code) ? `the ${countryName(code)}` : countryName(code), list, Y)
            : countryFaq(
                name,
                list.map((c) => ({ ...c, name: cityNameIn(c, locale) })),
                Y,
                locale,
              )
        }
        locale={locale}
      />
    </article>
  );
}
