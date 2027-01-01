import { useState } from 'react';
import { PageHeader } from '../components/PageHeader';
import { usePageTitle } from '../hooks/usePageTitle';
import { usePlace } from '../components/PlacePicker';
import { PUBLIC_SITE_URL } from '../lib/config';
import { LOCALE_LIST, LOCALES, type Locale } from '../i18n/locales';
import { LocaleNote } from '../i18n/LocaleNote';
import { cityName } from '../i18n/places';
import { useI18n } from '../i18n/useLocale';
import { WIDGETS_PAGE_MESSAGES, type WidgetId } from '../i18n/messages/widgetsPage';

const SITE = PUBLIC_SITE_URL;
const WIDGETS: { id: WidgetId; place: boolean }[] = [
  { id: 'aurora', place: true },
  { id: 'moon', place: false },
  { id: 'earthquakes', place: false },
  { id: 'sun', place: true },
  { id: 'eclipse', place: true },
  { id: 'meteors', place: false },
];

export default function WidgetsPage() {
  const { locale } = useI18n();
  const m = WIDGETS_PAGE_MESSAGES[locale];
  usePageTitle(m.metaTitle);
  const { place } = usePlace();
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  // The widgets start in the page's language; any of the five can be chosen.
  const [lang, setLang] = useState<Locale>(locale);
  const [copied, setCopied] = useState<string | null>(null);
  const placeName = place.id === 'custom' ? place.name : cityName(place.name, locale);
  const code = (w: (typeof WIDGETS)[number]) => {
    const q = new URLSearchParams(w.place ? { lat: String(place.lat), lon: String(place.lon), name: place.id === 'custom' ? place.name : cityName(place.name, lang) } : {});
    if (theme === 'light') q.set('theme', 'light');
    if (lang !== 'en') q.set('lang', lang);
    const qs = q.toString();
    return `<iframe src="${SITE}/embed/${w.id}${qs ? `?${qs}` : ''}" title="${WIDGETS_PAGE_MESSAGES[lang].widgets[w.id].name}" width="320" height="190" style="border:0" loading="lazy"></iframe>`;
  };
  return (
    <div>
      <PageHeader crumbs={[{ label: m.home, to: locale === 'en' ? '/' : `/${locale}` }, { label: m.crumb }]} title={m.title} lede={m.lede} />
      <div className="flex flex-wrap items-center gap-4 text-sm">
        <span>
          {m.placeFor} <strong>{placeName}</strong> {m.placeHint}
        </span>
        <label className="flex items-center gap-2">
          {m.style}
          <select className="rounded-md border border-border bg-surface px-2 py-1" value={theme} onChange={(e) => setTheme(e.target.value as 'dark' | 'light')}>
            <option value="dark">{m.dark}</option>
            <option value="light">{m.light}</option>
          </select>
        </label>
        <label className="flex items-center gap-2">
          {m.language}
          <select className="rounded-md border border-border bg-surface px-2 py-1" value={lang} onChange={(e) => setLang(e.target.value as Locale)}>
            {LOCALE_LIST.map((l) => (
              <option key={l} value={l} lang={LOCALES[l].htmlLang}>
                {LOCALES[l].name}
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className="mt-8 grid gap-10 lg:grid-cols-2">
        {WIDGETS.map((w) => {
          const t = m.widgets[w.id];
          return (
            <section key={w.id} aria-labelledby={`w-${w.id}`}>
              <h2 id={`w-${w.id}`} className="text-2xl">
                {t.name}
              </h2>
              <p className="mt-1 text-muted">{t.note}</p>
              <iframe src={code(w).match(/src="([^"]+)"/)![1]!.replace(SITE, '')} title={m.preview(t.name)} width="320" height="190" className="mt-3 border-0" loading="lazy" />
              <label className="mt-3 block text-sm">
                <span className="text-muted">{m.code}</span>
                <textarea readOnly value={code(w)} rows={3} className="mt-1 w-full rounded-lg border border-border bg-surface p-2 font-mono text-xs" onFocus={(e) => e.currentTarget.select()} />
              </label>
              <button
                type="button"
                className="mt-2 rounded-full border border-border px-3 py-1 text-sm"
                onClick={() => navigator.clipboard?.writeText(code(w)).then(() => setCopied(w.id)).catch(() => setCopied(null))}
              >
                {copied === w.id ? m.copied : m.copy}
              </button>
            </section>
          );
        })}
      </div>
      <p className="mt-10 max-w-3xl text-sm text-muted">{m.footer}</p>
      <LocaleNote />
    </div>
  );
}
