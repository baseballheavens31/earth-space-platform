import { useEffect, useMemo, useState } from 'react';
import { Link, Navigate, useLocation, useParams } from 'react-router-dom';
import { moonState, sunDay } from '@esi/core/sky';
import { PageHeader } from '../components/PageHeader';
import { usePageTitle } from '../hooks/usePageTitle';
import { citiesIn, cityBySlug, COUNTRY_CODES, countryBySlug } from '../lib/cities';
import { localMidnight } from '../lib/localDate';
import { LOCALES } from '../i18n/locales';
import { LocaleNote } from '../i18n/LocaleNote';
import { useI18n } from '../i18n/useLocale';
import { CITY_MESSAGES } from '../i18n/messages/city';
import { WIDGET_MESSAGES } from '../i18n/messages/widgets';
import { cityNameIn, cityPath, countryIn, countryPath } from '../i18n/cityLocale';
import NotFound from './NotFound';

const hm = (min: number) => `${Math.floor(min / 60)}h ${String(Math.round(min % 60)).padStart(2, '0')}m`;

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
        <table id="country-cities" className="min-w-[28rem] text-left tabular-nums">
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
              <th scope="col" className="py-2 font-normal">
                {m.countryCols.length}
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
                  <td className="py-2">{s?.dayLengthMin != null ? hm(s.dayLengthMin) : s ? '—' : '…'}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="mt-2 text-sm text-muted">{m.countryToday}</p>
      {moon && (
        <p className="mt-4">
          {m.countryMoon(WIDGET_MESSAGES[locale].phases[moon.phaseName] ?? moon.phaseName, f.pct(moon.illuminatedFraction))}
        </p>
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
    </article>
  );
}
