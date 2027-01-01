import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { PageHeader } from '../components/PageHeader';
import { usePageTitle } from '../hooks/usePageTitle';
import { CITIES } from '../lib/cities';
import { LOCALES } from '../i18n/locales';
import { LocaleNote } from '../i18n/LocaleNote';
import { useI18n } from '../i18n/useLocale';
import { CITY_MESSAGES } from '../i18n/messages/city';
import { cityNameIn, cityPath, countryIn, countryPath, fold } from '../i18n/cityLocale';
import { biggestCities, isoDay, sunOnDay } from '../lib/citiesToday';

const BIGGEST = biggestCities(20, 2);
const hm = (min: number) => {
  const r = Math.round(min);
  return `${Math.floor(r / 60)}h ${String(r % 60).padStart(2, '0')}m`;
};

/**
 * Today's sunrise and sunset in the biggest cities. The prerendered page shows the build day, and says which day
 * that is; the browser starts from the same day (read back from the page, so hydration matches) and then moves
 * to the visitor's own day.
 */
function BiggestToday() {
  const { locale } = useI18n();
  const m = CITY_MESSAGES[locale];
  const intl = locale === 'en' ? 'en-US' : LOCALES[locale].intl;
  const [day, setDay] = useState(
    () => (typeof document !== 'undefined' && document.getElementById('cities-today')?.getAttribute('data-day')) || isoDay(new Date()),
  );
  useEffect(() => setDay(isoDay(new Date())), []);
  const rows = useMemo(() => sunOnDay(BIGGEST, day), [day]);
  const clock = (d: Date | null, tz: string) =>
    d ? new Intl.DateTimeFormat(intl, { timeZone: tz, hour: 'numeric', minute: '2-digit', ...(locale === 'en' ? {} : { hourCycle: 'h23' as const }) }).format(d) : '—';
  const shown = new Intl.DateTimeFormat(intl, { timeZone: 'UTC', day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(`${day}T12:00:00Z`));
  return (
    <section id="cities-today" data-day={day} className="mt-8">
      <h2 id="cities-today-heading" className="text-2xl">
        {m.hubHeading}
      </h2>
      <p className="mt-1 text-sm text-muted" aria-live="polite">
        {m.hubDate(shown)}
      </p>
      <div className="mt-3 overflow-x-auto" tabIndex={0} role="region" aria-labelledby="cities-today-heading">
        <table className="min-w-[30rem] text-left tabular-nums">
          <thead>
            <tr className="text-sm text-muted">
              <th scope="col" className="py-2 pr-6 font-normal">{m.countryCols.city}</th>
              <th scope="col" className="py-2 pr-6 font-normal">{m.countryCols.sunrise}</th>
              <th scope="col" className="py-2 pr-6 font-normal">{m.countryCols.sunset}</th>
              <th scope="col" className="py-2 font-normal">{m.countryCols.length}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(({ c, s }) => (
              <tr key={c.slug} className="border-t border-border">
                <th scope="row" className="py-2 pr-6 font-medium">
                  <Link to={cityPath(c.slug, locale)} className="underline underline-offset-2">{cityNameIn(c, locale)}</Link>
                  <span className="text-sm font-normal text-muted">, {c.region ?? countryIn(c.country, locale)}</span>
                </th>
                <td className="py-2 pr-6">{clock(s.sunrise, c.tz)}</td>
                <td className="py-2 pr-6">{clock(s.sunset, c.tz)}</td>
                <td className="py-2">{s.dayLengthMin != null ? hm(s.dayLengthMin) : s.regime === 'polar-day' ? m.allDay : m.noSunrise}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export default function CitiesPage() {
  const { locale } = useI18n();
  const m = CITY_MESSAGES[locale];
  usePageTitle(locale === 'en' ? 'Sunrise, sunset and moon phase by city' : m.listTitle);
  const [q, setQ] = useState('');
  const groups = useMemo(() => {
    // Accents and case are ignored, and the English names match too ("bogota", "Mexico City").
    const needle = fold(q.trim());
    const list = CITIES.filter(
      (c) =>
        !needle ||
        fold(cityNameIn(c, locale)).includes(needle) ||
        fold(c.name).includes(needle) ||
        fold(countryIn(c.country, locale)).includes(needle) ||
        (c.region ?? '').toLowerCase() === needle,
    );
    const byCountry = new Map<string, typeof list>();
    const codes = new Map<string, string>();
    for (const c of list) {
      const k = countryIn(c.country, locale);
      byCountry.set(k, [...(byCountry.get(k) ?? []), c]);
      codes.set(k, c.country);
    }
    const collate = new Intl.Collator(locale === 'en' ? 'en' : LOCALES[locale].intl);
    return [...byCountry.entries()]
      .sort((a, b) => collate.compare(a[0], b[0]))
      .map(([k, cs]) => [k, [...cs].sort((a, b) => collate.compare(cityNameIn(a, locale), cityNameIn(b, locale))), codes.get(k)!] as const);
  }, [q, locale]);
  return (
    <div>
      <PageHeader
        crumbs={[{ label: m.home, to: locale === 'en' ? '/' : `/${locale}` }, { label: m.crumb }]}
        title={m.listHeading}
        lede={m.listLede(CITIES.length)}
      />
      <BiggestToday />
      <h2 className="mt-10 text-2xl">{m.allCities(CITIES.length)}</h2>
      <label className="mt-3 block max-w-sm text-sm">
        <span className="text-muted">{m.find}</span>
        <input
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          className="mt-1 w-full rounded-lg border border-border bg-surface px-3 py-2 text-base"
          placeholder={m.findPlaceholder}
        />
      </label>
      <div className="mt-8 columns-1 gap-10 sm:columns-2 lg:columns-3">
        {groups.map(([country, list, code]) => (
          <section key={country} className="mb-6 break-inside-avoid">
            <h2 className="font-display text-xl">
              <Link to={countryPath(code, locale)}>{country}</Link>
            </h2>
            <ul className="mt-1 list-none p-0">
              {list.map((c) => (
                <li key={c.slug}>
                  <Link to={cityPath(c.slug, locale)}>{cityNameIn(c, locale)}</Link>
                  {c.region && <span className="text-sm text-muted">, {c.region}</span>}
                </li>
              ))}
            </ul>
          </section>
        ))}
        {groups.length === 0 && <p>{m.noMatch}</p>}
      </div>
      <p className="mt-10 text-sm text-muted">
        {m.listCredit}{' '}
        <a href="https://www.geonames.org/" target="_blank" rel="noreferrer">
          GeoNames
        </a>{' '}
        (CC BY 4.0).{' '}
        {locale === 'en' ? (
          <>
            Or <Link to="/sky-tonight">use your own location</Link>.
          </>
        ) : (
          <>
            <Link to={locale === 'es' ? '/es' : `/${locale}`}>{m.ownLocation}</Link>.
          </>
        )}
      </p>
      <LocaleNote />
    </div>
  );
}
