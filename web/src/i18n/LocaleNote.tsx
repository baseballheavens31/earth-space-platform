import { Link, useLocation } from 'react-router-dom';
import { LOCALES } from './locales';
import { twinFor } from './twins';
import { useI18n } from './useLocale';

/** Foot of a translated page: a plain note that not everything is translated yet, and a link to the English page. */
export function LocaleNote() {
  const { pathname } = useLocation();
  const { locale, common } = useI18n();
  if (locale === 'en') return null;
  const en = twinFor(pathname, 'en');
  return (
    <p className="mt-12 max-w-prose border-t border-border pt-4 text-sm text-muted">
      {common.translatedNote(LOCALES[locale].name)}{' '}
      <Link to={LOCALES[locale].prefix} className="underline underline-offset-4">
        {common.allPagesInLanguage}
      </Link>
      {en && (
        <>
          {' · '}
          <Link to={en} hrefLang="en" lang="en" className="underline underline-offset-4">
            English version
          </Link>
        </>
      )}
    </p>
  );
}
