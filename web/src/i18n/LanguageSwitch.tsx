import { Link, useLocation } from 'react-router-dom';
import { LOCALE_LIST, LOCALES, type Locale } from './locales';
import { twinFor } from './twins';
import { useI18n } from './useLocale';

const SHORT: Record<Locale, string> = { en: 'EN', es: 'ES', pt: 'PT', de: 'DE', fr: 'FR' };

/**
 * Links to this page in the other languages, or to that language's home when the page is not translated yet.
 * Never redirects on its own: visitors choose.
 */
export function LanguageSwitch({ className = '' }: { className?: string }) {
  const { pathname, search } = useLocation();
  const { locale, common } = useI18n();
  return (
    <nav aria-label={common.languageSwitch} className={`flex items-center gap-1 text-sm ${className}`}>
      {LOCALE_LIST.map((l) => {
        const twin = twinFor(pathname, l);
        const to = (twin ?? LOCALES[l].prefix) || '/';
        const current = l === locale;
        return (
          <Link
            key={l}
            to={twin ? `${to}${search}` : to}
            lang={LOCALES[l].htmlLang}
            hrefLang={twin ? LOCALES[l].hreflang[0] : undefined}
            aria-current={current ? 'page' : undefined}
            title={LOCALES[l].name}
            className={`inline-flex min-h-6 min-w-8 items-center justify-center rounded px-1.5 py-1 ${current ? 'font-semibold text-text' : 'text-muted hover:text-text'}`}
          >
            <span aria-hidden="true">{SHORT[l]}</span>
            <span className="sr-only">{LOCALES[l].name}</span>
          </Link>
        );
      })}
    </nav>
  );
}
