/** Small pieces shared by the batch t02 translated pages: FAQ section, retry button, freshness line, names. */
import { Fragment } from 'react';
import { RefreshCw } from 'lucide-react';
import { richText } from '../../components/PageFaq';
import type { Faq } from '../../lib/faqs';
import { LATIN } from '../../lib/constellations';
import { constellationName } from '../constellationNames';
import { LOCALES, type Locale } from '../locales';
import { COMMON_MESSAGES } from '../messages/common';

type Tr = Exclude<Locale, 'en'>;

const FAQ_HEADING: Record<Tr, string> = {
  es: 'Preguntas frecuentes',
  pt: 'Perguntas frequentes',
  de: 'Häufige Fragen',
  fr: 'Questions fréquentes',
};

/** A translated page's questions, with the same look as the English FAQ (which the layout adds by address). */
export function LocalFaq({ locale, items }: { locale: Locale; items: Faq[] }) {
  if (locale === 'en' || !items.length) return null;
  return (
    <section aria-labelledby="page-faq-heading" className="mt-16 max-w-prose" id="faq">
      <h2 id="page-faq-heading" className="text-3xl">
        {FAQ_HEADING[locale]}
      </h2>
      {items.map(({ q, a }) => (
        <div key={q} className="mt-6 border-t border-border pt-4">
          <h3 className="font-display text-xl">{q}</h3>
          {a.split('\n\n').map((para, i) => (
            <Fragment key={i}>
              <p className="mt-2">{richText(para)}</p>
            </Fragment>
          ))}
        </div>
      ))}
    </section>
  );
}

const RETRY: Record<Locale, string> = { en: 'Try again', es: 'Reintentar', pt: 'Tentar de novo', de: 'Erneut versuchen', fr: 'Réessayer' };

/** "Try again" in the page's language, for ErrorState's children. */
export function RetryButton({ locale, onRetry }: { locale: Locale; onRetry: () => void }) {
  return (
    <button
      type="button"
      onClick={onRetry}
      className="mt-3 inline-flex items-center gap-2 rounded-lg border border-border bg-surface-2 px-3 py-2 text-sm font-medium hover:border-accent"
    >
      <RefreshCw className="h-4 w-4" aria-hidden="true" />
      {RETRY[locale]}
    </button>
  );
}

/** " (in English)" after a link to a page that has no translation yet. */
export const IN_ENGLISH: Record<Locale, string> = {
  en: '',
  es: ' (en inglés)',
  pt: ' (em inglês)',
  de: ' (auf Englisch)',
  fr: ' (en anglais)',
};

/** Home crumb of a translated page. */
export const homeCrumb = (locale: Locale) => ({
  label: locale === 'en' ? 'Home' : Object.values(COMMON_MESSAGES[locale].chrome.nav)[0]!,
  to: locale === 'en' ? '/' : LOCALES[locale].prefix,
});

/** "hace 5 minutos", "vor 3 Stunden": how long ago, in the page's language. */
export function agoIn(locale: Locale, iso: string, nowMs: number): string {
  const t = Date.parse(iso);
  const s = Math.max(0, Math.round((nowMs - t) / 1000));
  const rtf = new Intl.RelativeTimeFormat(LOCALES[locale].intl, { numeric: 'auto' });
  if (s < 60) return rtf.format(0, 'second');
  const m = Math.floor(s / 60);
  if (m < 60) return rtf.format(-m, 'minute');
  const h = Math.floor(m / 60);
  if (h < 48) return rtf.format(-h, 'hour');
  return rtf.format(-Math.floor(h / 24), 'day');
}

const UPDATED: Record<Tr, (ago: string, source: string) => string> = {
  es: (a, s) => `Actualizado ${a} · Fuente: ${s}`,
  pt: (a, s) => `Atualizado ${a} · Fonte: ${s}`,
  de: (a, s) => `Aktualisiert ${a} · Quelle: ${s}`,
  fr: (a, s) => `Mis à jour ${a} · Source : ${s}`,
};

/** The translated pages' short version of DataFreshness: when we copied the data, and from where. */
export function FreshLine({ locale, fetchedAt, nowMs, source }: { locale: Tr; fetchedAt: string; nowMs: number; source: string }) {
  return (
    <p className="text-sm text-muted" aria-live="polite">
      {UPDATED[locale](agoIn(locale, fetchedAt, nowMs), source)}
    </p>
  );
}

/** Eight compass points, as words after "to the" / "in the". */
export const POINTS: Record<Tr, string[]> = {
  es: ['norte', 'noreste', 'este', 'sureste', 'sur', 'suroeste', 'oeste', 'noroeste'],
  pt: ['norte', 'nordeste', 'leste', 'sudeste', 'sul', 'sudoeste', 'oeste', 'noroeste'],
  de: ['Norden', 'Nordosten', 'Osten', 'Südosten', 'Süden', 'Südwesten', 'Westen', 'Nordwesten'],
  fr: ['nord', 'nord-est', 'est', 'sud-est', 'sud', 'sud-ouest', 'ouest', 'nord-ouest'],
};
export const pointIndex = (az: number) => Math.round((((az % 360) + 360) % 360) / 45) % 8;

const fold = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const BY_LATIN = new Map(Object.entries(LATIN).map(([abbr, latin]) => [fold(latin), abbr]));

/** A constellation's name in the page's language, from its IAU abbreviation or Latin name; as given if unknown. */
export function conIn(nameOrAbbr: string, locale: Locale): string {
  if (locale === 'en') return nameOrAbbr;
  const abbr = /^Se[12]$/.test(nameOrAbbr) ? 'Ser' : LATIN[nameOrAbbr] ? nameOrAbbr : BY_LATIN.get(fold(nameOrAbbr));
  return (abbr && constellationName(abbr, locale)) || nameOrAbbr;
}

/** Number with fixed decimals: English keeps the page's plain toFixed, other languages their own punctuation. */
export const fixed = (locale: Locale, n: number, digits: number) =>
  locale === 'en' ? n.toFixed(digits) : new Intl.NumberFormat(LOCALES[locale].intl, { minimumFractionDigits: digits, maximumFractionDigits: digits }).format(n);
