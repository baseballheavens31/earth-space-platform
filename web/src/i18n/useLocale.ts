import { useEffect, useMemo } from 'react';
import { useLocation } from 'react-router-dom';
import { formats, type Formats } from './format';
import { LOCALES, localeOfPath, type Locale } from './locales';
import { COMMON_MESSAGES, type CommonMessages } from './messages/common';

/** The page's language, from its address. */
export function useLocale(): Locale {
  return localeOfPath(useLocation().pathname);
}

/** Language, shared text and formats for the current page. */
export function useI18n(): { locale: Locale; common: CommonMessages; f: Formats } {
  const locale = useLocale();
  return useMemo(() => ({ locale, common: COMMON_MESSAGES[locale], f: formats(locale) }), [locale]);
}

/** Keeps <html lang> in step with the page's language as visitors move between pages. */
export function useDocumentLang(locale: Locale): void {
  useEffect(() => {
    document.documentElement.lang = LOCALES[locale].htmlLang;
  }, [locale]);
}
