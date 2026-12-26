import { useState } from 'react';
import { PageHeader } from '../components/PageHeader';
import { usePageTitle } from '../hooks/usePageTitle';
import { usePlace } from '../components/PlacePicker';
import { PUBLIC_SITE_URL } from '../lib/config';
import { LOCALE_LIST, LOCALES, type Locale } from '../i18n/locales';

const SITE = PUBLIC_SITE_URL;
const WIDGETS = [
  { id: 'aurora', name: 'Aurora chance', note: 'The aurora outlook for a place you choose, updated every 10 minutes.', place: true },
  { id: 'moon', name: 'Moon tonight', note: 'Today’s Moon phase and how much is lit.', place: false },
  { id: 'earthquakes', name: 'Earthquakes today', note: 'The latest magnitude 4.5+ earthquakes worldwide, from USGS.', place: false },
  { id: 'sun', name: 'Sunrise and sunset', note: 'Today’s sunrise, sunset and hours of daylight for a place you choose.', place: true },
  { id: 'eclipse', name: 'Next solar eclipse', note: 'The next solar eclipse visible from a place you choose, and how much of the Sun it covers.', place: true },
  { id: 'meteors', name: 'Next meteor shower', note: 'The next meteor shower peak and how much moonlight will interfere.', place: false },
] as const;

export default function WidgetsPage() {
  usePageTitle('Free widgets for your website');
  const { place } = usePlace();
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [lang, setLang] = useState<Locale>('en');
  const [copied, setCopied] = useState<string | null>(null);
  const code = (w: (typeof WIDGETS)[number]) => {
    const q = new URLSearchParams(w.place ? { lat: String(place.lat), lon: String(place.lon), name: place.name } : {});
    if (theme === 'light') q.set('theme', 'light');
    if (lang !== 'en') q.set('lang', lang);
    const qs = q.toString();
    return `<iframe src="${SITE}/embed/${w.id}${qs ? `?${qs}` : ''}" title="${w.name}" width="320" height="190" style="border:0" loading="lazy"></iframe>`;
  };
  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Widgets' }]}
        title="Free widgets for your website"
        lede="Put a live aurora outlook, tonight’s Moon, today’s earthquakes, sunrise and sunset, or the next eclipse or meteor shower on your own site, in English, Spanish, Portuguese, German or French. Copy the code and paste it where you want the widget. Free, no sign-up, and they update by themselves."
      />
      <div className="flex flex-wrap items-center gap-4 text-sm">
        <span>
          Place for the aurora widget: <strong>{place.name}</strong> (change it on any page with a place picker)
        </span>
        <label className="flex items-center gap-2">
          Style
          <select className="rounded-md border border-border bg-surface px-2 py-1" value={theme} onChange={(e) => setTheme(e.target.value as 'dark' | 'light')}>
            <option value="dark">Dark</option>
            <option value="light">Light</option>
          </select>
        </label>
        <label className="flex items-center gap-2">
          Language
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
        {WIDGETS.map((w) => (
          <section key={w.id} aria-labelledby={`w-${w.id}`}>
            <h2 id={`w-${w.id}`} className="text-2xl">
              {w.name}
            </h2>
            <p className="mt-1 text-muted">{w.note}</p>
            <iframe src={code(w).match(/src="([^"]+)"/)![1]!.replace(SITE, '')} title={`${w.name} preview`} width="320" height="190" className="mt-3 border-0" loading="lazy" />
            <label className="mt-3 block text-sm">
              <span className="text-muted">Code to paste</span>
              <textarea readOnly value={code(w)} rows={3} className="mt-1 w-full rounded-lg border border-border bg-surface p-2 font-mono text-xs" onFocus={(e) => e.currentTarget.select()} />
            </label>
            <button
              type="button"
              className="mt-2 rounded-full border border-border px-3 py-1 text-sm"
              onClick={() => navigator.clipboard?.writeText(code(w)).then(() => setCopied(w.id)).catch(() => setCopied(null))}
            >
              {copied === w.id ? 'Copied' : 'Copy code'}
            </button>
          </section>
        ))}
      </div>
      <p className="mt-10 max-w-3xl text-sm text-muted">
        Widgets show data from NOAA and USGS through this site. Please keep the link to Earth &amp; Space Intelligence at the bottom of each.
        They do not use cookies or tracking.
      </p>
    </div>
  );
}
