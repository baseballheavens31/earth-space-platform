/** Small pieces shared by the pages of translation batch t05: FAQ, links to twins, data age, retry. */
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { RefreshCw } from 'lucide-react';
import { richText } from '../../components/PageFaq';
import { ErrorState } from '../../components/States';
import type { Faq } from '../../lib/faqs';
import type { Locale } from '../locales';
import { twinFor } from '../twins';
import { useI18n } from '../useLocale';

type Other = Exclude<Locale, 'en'>;

const WORDS: Record<
  Other,
  {
    faq: string;
    inEnglish: string;
    retry: string;
    tryLater: string;
    updated: (ago: string) => string;
    source: (name: string) => string;
    justNow: string;
    refreshing: string;
    refresh: string;
  }
> = {
  es: {
    faq: 'Preguntas frecuentes',
    inEnglish: ' (en inglés)',
    retry: 'Reintentar',
    tryLater: 'No se pudieron cargar los datos. Vuelve a intentarlo en unos minutos.',
    updated: (ago) => `Actualizado ${ago}`,
    source: (n) => `Fuente: ${n}`,
    justNow: 'hace un momento',
    refreshing: 'Actualizando',
    refresh: 'Actualizar',
  },
  pt: {
    faq: 'Perguntas frequentes',
    inEnglish: ' (em inglês)',
    retry: 'Tentar de novo',
    tryLater: 'Não foi possível carregar os dados. Tente de novo em alguns minutos.',
    updated: (ago) => `Atualizado ${ago}`,
    source: (n) => `Fonte: ${n}`,
    justNow: 'agora mesmo',
    refreshing: 'Atualizando',
    refresh: 'Atualizar',
  },
  de: {
    faq: 'Häufige Fragen',
    inEnglish: ' (auf Englisch)',
    retry: 'Erneut versuchen',
    tryLater: 'Die Daten konnten nicht geladen werden. Versuchen Sie es in ein paar Minuten erneut.',
    updated: (ago) => `Aktualisiert ${ago}`,
    source: (n) => `Quelle: ${n}`,
    justNow: 'gerade eben',
    refreshing: 'Wird aktualisiert',
    refresh: 'Aktualisieren',
  },
  fr: {
    faq: 'Questions fréquentes',
    inEnglish: ' (en anglais)',
    retry: 'Réessayer',
    tryLater: 'Les données n’ont pas pu être chargées. Réessayez dans quelques minutes.',
    updated: (ago) => `Mis à jour ${ago}`,
    source: (n) => `Source : ${n}`,
    justNow: 'à l’instant',
    refreshing: 'Actualisation',
    refresh: 'Actualiser',
  },
};

/** Address of a page in this language when it has been translated, otherwise the English page and a note saying so. */
export function useSiteLink(): (enPath: string) => { to: string; note: string } {
  const { locale } = useI18n();
  return (enPath) => {
    if (locale === 'en') return { to: enPath, note: '' };
    const twin = twinFor(enPath, locale);
    return twin ? { to: twin, note: '' } : { to: enPath, note: WORDS[locale].inEnglish };
  };
}

/** A link to another page of the site: its twin in this language, or the English page marked "(in English)". */
export function SiteLink({ en, children }: { en: string; children: ReactNode }) {
  const link = useSiteLink();
  const { to, note } = link(en);
  return (
    <>
      <Link to={to} {...(note ? { hrefLang: 'en' } : {})}>
        {children}
      </Link>
      {note}
    </>
  );
}

/** "3 hours ago" in the page's language. */
export function agoWords(locale: Other, iso: string, nowMs: number): string {
  const t = Date.parse(iso);
  const s = Math.round((nowMs - t) / 1000);
  if (!Number.isFinite(s) || s < 60) return WORDS[locale].justNow;
  const rtf = new Intl.RelativeTimeFormat(locale === 'pt' ? 'pt-BR' : locale, { numeric: 'always' });
  const m = Math.floor(s / 60);
  if (m < 60) return rtf.format(-m, 'minute');
  const h = Math.floor(m / 60);
  if (h < 48) return rtf.format(-h, 'hour');
  return rtf.format(-Math.floor(h / 24), 'day');
}

/** The translated pages' version of DataFreshness: when our copy was made and where the data comes from. */
export function Freshness({
  locale,
  fetchedAt,
  nowMs,
  source,
  refreshing,
  onRefresh,
}: {
  locale: Other;
  fetchedAt: string;
  nowMs: number;
  source: string;
  refreshing?: boolean;
  onRefresh?: () => void;
}) {
  const w = WORDS[locale];
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted" aria-live="polite">
      <span>{w.updated(agoWords(locale, fetchedAt, nowMs))}</span>
      <span>{w.source(source)}</span>
      {onRefresh && (
        <button
          type="button"
          onClick={onRefresh}
          disabled={refreshing}
          className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface-2 px-2.5 py-1 text-sm text-text hover:border-accent disabled:opacity-60"
        >
          <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} aria-hidden="true" />
          {refreshing ? w.refreshing : w.refresh}
        </button>
      )}
    </div>
  );
}

/**
 * ErrorState with its retry button in the page's language (the shared one says "Try again"). Error messages come
 * from the data code in English, so translated pages show a plain "try again later" instead.
 */
export function LocalError({
  locale,
  title,
  message,
  onRetry,
  translated = false,
}: {
  locale: Locale;
  title: string;
  message: string;
  onRetry?: () => void;
  /** The message is already in the page's language. */
  translated?: boolean;
}) {
  if (locale === 'en') return <ErrorState title={title} message={message} onRetry={onRetry} />;
  return (
    <ErrorState title={title} message={translated ? message : WORDS[locale].tryLater}>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-3 inline-flex items-center gap-2 rounded-lg border border-border bg-surface-2 px-3 py-2 text-sm font-medium hover:border-accent"
        >
          <RefreshCw className="h-4 w-4" aria-hidden="true" />
          {WORDS[locale].retry}
        </button>
      )}
    </ErrorState>
  );
}

/** Questions people ask, in the page's language (English pages get theirs from the layout). */
export function LocalFaq({ locale, items }: { locale: Locale; items: Faq[] }) {
  if (locale === 'en' || !items.length) return null;
  return (
    <section aria-labelledby="page-faq-heading" className="mt-16 max-w-prose" id="faq">
      <h2 id="page-faq-heading" className="text-3xl">
        {WORDS[locale].faq}
      </h2>
      {items.map(({ q, a }) => (
        <div key={q} className="mt-6 border-t border-border pt-4">
          <h3 className="font-display text-xl">{q}</h3>
          {a.split('\n\n').map((para, i) => (
            <p key={i} className="mt-2">
              {richText(para)}
            </p>
          ))}
        </div>
      ))}
    </section>
  );
}

/** Home crumb for a page in any language. */
export const HOME: Record<Locale, { label: string; to: string }> = {
  en: { label: 'Home', to: '/' },
  es: { label: 'Inicio', to: '/es' },
  pt: { label: 'Início', to: '/pt' },
  de: { label: 'Startseite', to: '/de' },
  fr: { label: 'Accueil', to: '/fr' },
};

/** Compass point index 0..7 (N, NE, E, SE, S, SW, W, NW) of an azimuth. */
export const point8 = (deg: number) => Math.round((((deg % 360) + 360) % 360) / 45) % 8;
