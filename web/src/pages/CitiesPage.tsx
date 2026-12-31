import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { PageHeader } from '../components/PageHeader';
import { usePageTitle } from '../hooks/usePageTitle';
import { CITIES } from '../lib/cities';
import { LOCALES } from '../i18n/locales';
import { LocaleNote } from '../i18n/LocaleNote';
import { useI18n } from '../i18n/useLocale';
import { CITY_MESSAGES } from '../i18n/messages/city';
import { cityNameIn, cityPath, countryIn, countryPath, fold } from '../i18n/cityLocale';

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
      <label className="block max-w-sm text-sm">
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
