import { Link } from 'react-router-dom';
import { fullMoonBase, MONTH_SLUGS } from '../lib/fullMoonPages';
import { LOCALES } from '../i18n/locales';
import { FULL_MOON_MONTH_MESSAGES } from '../i18n/messages/fullMoonMonth';
import { useI18n } from '../i18n/useLocale';

/** Links to the twelve month pages (/full-moons/january …) from a moon page. */
export function FullMoonMonthsNav() {
  const { locale } = useI18n();
  const intl = locale === 'en' ? 'en-US' : LOCALES[locale].intl;
  return (
    <nav aria-labelledby="full-moon-months" className="mt-12" id="full-moon-months-nav">
      <h2 id="full-moon-months" className="text-2xl">
        {FULL_MOON_MONTH_MESSAGES[locale].byMonth}
      </h2>
      <ul className="mt-3 grid grid-cols-2 gap-x-6 gap-y-1 sm:grid-cols-4">
        {MONTH_SLUGS.map((s, k) => (
          <li key={s}>
            <Link to={`${fullMoonBase(locale)}/${s}`} className="inline-block py-1">
              {new Intl.DateTimeFormat(intl, { month: 'long', timeZone: 'UTC' }).format(new Date(Date.UTC(2001, k, 15)))}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
