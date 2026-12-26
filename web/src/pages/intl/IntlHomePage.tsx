import { Link } from 'react-router-dom';
import { PageHeader } from '../../components/PageHeader';
import { usePageTitle } from '../../hooks/usePageTitle';
import { LocaleNote } from '../../i18n/LocaleNote';
import { HUB_MESSAGES, isHubLocale } from '../../i18n/messages/hub';
import { ECLIPSE_MESSAGES } from '../../i18n/messages/eclipse';
import { LOCALES } from '../../i18n/locales';
import { eclipseBase } from '../../i18n/twins';
import { useLocale } from '../../i18n/useLocale';
import NotFound from '../NotFound';

/** Home page for a language with only some pages translated (Portuguese, German, French). */
export default function IntlHomePage() {
  const locale = useLocale();
  const m = isHubLocale(locale) ? HUB_MESSAGES[locale] : null;
  usePageTitle(m?.homeTitle ?? null);
  if (!m) return <NotFound />;
  return (
    <div>
      <PageHeader crumbs={[{ label: ECLIPSE_MESSAGES[locale].crumbs.home, to: LOCALES[locale].prefix }]} title={m.homeTitle} lede={m.homeLede} />
      <ul className="grid list-none gap-x-10 gap-y-8 p-0 sm:grid-cols-2">
        <li className="border-t border-border pt-3">
          <Link to={eclipseBase(locale)} className="font-display text-2xl underline-offset-4 hover:underline">
            {m.eclipsesLink}
          </Link>
          <p className="mt-1 text-muted">{m.eclipsesBlurb}</p>
        </li>
      </ul>
      <LocaleNote />
    </div>
  );
}
