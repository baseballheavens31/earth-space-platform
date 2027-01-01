/**
 * Small pieces shared by the pages translated in batch t11 (Sun today, sunrise on other planets, telescope
 * calculator, VEI, tectonic plates, UV index, tsunamis): the FAQ section, data freshness, error and retry, and
 * relative times, in the page's language. English pages keep the site's own components.
 */
import { AlertTriangle, Clock, RefreshCw } from 'lucide-react';
import { Fragment, type ReactNode } from 'react';
import { richText } from '../../components/PageFaq';
import type { Faq } from '../../lib/faqs';
import { minutesBetween } from '../../lib/format';
import { useNow } from '../../hooks/useNow';
import { LOCALES, type Locale } from '../locales';

type Other = Exclude<Locale, 'en'>;

interface UiWords {
  faqHeading: string;
  retry: string;
  refresh: string;
  refreshing: string;
  updated: (ago: string) => string;
  source: (name: string) => string;
  copyStale: (age: string) => string;
  justNow: string;
}

const UI: Record<Other, UiWords> = {
  es: {
    faqHeading: 'Preguntas frecuentes',
    retry: 'Reintentar',
    refresh: 'Actualizar',
    refreshing: 'Actualizando',
    updated: (a) => `Actualizado ${a}`,
    source: (n) => `Fuente: ${n}`,
    copyStale: (a) => `Nuestra copia tiene ${a}, más de lo previsto; la fuente puede tener datos más recientes`,
    justNow: 'ahora mismo',
  },
  pt: {
    faqHeading: 'Perguntas frequentes',
    retry: 'Tentar de novo',
    refresh: 'Atualizar',
    refreshing: 'Atualizando',
    updated: (a) => `Atualizado ${a}`,
    source: (n) => `Fonte: ${n}`,
    copyStale: (a) => `Nossa cópia tem ${a}, mais do que o previsto; a fonte pode ter dados mais novos`,
    justNow: 'agora mesmo',
  },
  de: {
    faqHeading: 'Häufige Fragen',
    retry: 'Erneut versuchen',
    refresh: 'Aktualisieren',
    refreshing: 'Wird aktualisiert',
    updated: (a) => `Aktualisiert ${a}`,
    source: (n) => `Quelle: ${n}`,
    copyStale: (a) => `Unsere Kopie ist ${a} alt, älter als geplant; die Quelle hat vielleicht neuere Daten`,
    justNow: 'gerade eben',
  },
  fr: {
    faqHeading: 'Questions fréquentes',
    retry: 'Réessayer',
    refresh: 'Actualiser',
    refreshing: 'Actualisation',
    updated: (a) => `Mis à jour ${a}`,
    source: (n) => `Source : ${n}`,
    copyStale: (a) => `Notre copie date de ${a}, plus que prévu ; la source a peut-être des données plus récentes`,
    justNow: 'à l’instant',
  },
};

export const uiWords = (l: Other): UiWords => UI[l];

/** "hace 5 min", "vor 2 Stunden", "il y a 3 jours": how long ago, in the page's language. */
export function ago(locale: Locale, iso: string, nowMs: number): string {
  const t = Date.parse(iso);
  if (Number.isNaN(t)) return '—';
  const s = Math.round((nowMs - t) / 1000);
  if (locale !== 'en' && s < 60) return UI[locale].justNow;
  const rtf = new Intl.RelativeTimeFormat(LOCALES[locale].intl, { numeric: 'always', style: 'short' });
  const m = Math.floor(s / 60);
  if (m < 60) return rtf.format(-Math.max(1, m), 'minute');
  const h = Math.floor(m / 60);
  if (h < 48) return rtf.format(-h, 'hour');
  return rtf.format(-Math.floor(h / 24), 'day');
}

/** A length of time with no "ago": "3 horas", "2 Tage". */
function span(locale: Other, minutes: number): string {
  const unit = minutes < 120 ? 'minute' : minutes < 2880 ? 'hour' : 'day';
  const n = unit === 'minute' ? minutes : unit === 'hour' ? Math.round(minutes / 60) : Math.round(minutes / 1440);
  return new Intl.NumberFormat(LOCALES[locale].intl, { style: 'unit', unit, unitDisplay: 'long' }).format(n);
}

/** The translated pages' FAQ: same look as the English one. */
export function LocalFaq({ locale, items }: { locale: Locale; items: Faq[] }) {
  if (locale === 'en' || !items.length) return null;
  return (
    <section aria-labelledby="page-faq-heading" className="mt-16 max-w-prose" id="faq">
      <h2 id="page-faq-heading" className="text-3xl">
        {UI[locale].faqHeading}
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

/** Data freshness in the page's language: when we fetched it, the source, a stale warning and a refresh button. */
export function LocalFreshness({
  locale,
  fetchedAt,
  sourceName,
  refreshing,
  onRefresh,
  copyStaleAfterMinutes,
}: {
  locale: Other;
  fetchedAt: string;
  sourceName: string;
  refreshing?: boolean;
  onRefresh?: () => void;
  copyStaleAfterMinutes?: number;
}) {
  const now = useNow();
  const w = UI[locale];
  const age = minutesBetween(fetchedAt, now);
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted" aria-live="polite">
      <span className="inline-flex items-center gap-1.5">
        <Clock className="h-4 w-4" aria-hidden="true" />
        {w.updated(ago(locale, fetchedAt, now))}
      </span>
      <span>{w.source(sourceName)}</span>
      {copyStaleAfterMinutes !== undefined && age > copyStaleAfterMinutes && (
        <span className="rounded-md border border-warn px-2 py-0.5 text-warn">{w.copyStale(span(locale, age))}</span>
      )}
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

/** Error box in the page's language (the provider's own message is English, so a plain one is shown instead). */
export function LocalError({ locale, title, message, onRetry, children }: { locale: Other; title: string; message: string; onRetry?: () => void; children?: ReactNode }) {
  return (
    <div role="alert" className="rounded-xl border border-danger/60 bg-surface p-5">
      <div className="flex items-start gap-3">
        <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-danger" aria-hidden="true" />
        <div className="min-w-0">
          <h2 className="text-base font-semibold">{title}</h2>
          <p className="mt-1 text-muted">{message}</p>
          {children}
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="mt-3 inline-flex items-center gap-2 rounded-lg border border-border bg-surface-2 px-3 py-2 text-sm font-medium hover:border-accent"
            >
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              {UI[locale].retry}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
