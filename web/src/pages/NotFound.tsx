import { useEffect } from 'react';
import { usePageTitle } from '../hooks/usePageTitle';
import { TwinLink } from '../i18n/batches/t10Ui';
import { NOT_FOUND_MESSAGES } from '../i18n/messages/notFound';
import { useI18n } from '../i18n/useLocale';

export default function NotFound() {
  const { locale } = useI18n();
  const m = NOT_FOUND_MESSAGES[locale];
  usePageTitle(m.metaTitle);
  // Dynamic addresses (an unknown earthquake ID, say) reach this page through the app shell with status 200:
  // tell search engines not to index it.
  useEffect(() => {
    const meta = document.createElement('meta');
    meta.name = 'robots';
    meta.content = 'noindex';
    document.head.appendChild(meta);
    return () => meta.remove();
  }, []);
  return (
    <div className="max-w-3xl pt-6">
      <div className="paper relative h-28" aria-hidden="true">
        <div className="paper-baseline" />
      </div>
      <h1 className="mt-8 text-4xl leading-tight sm:text-6xl">{m.heading}</h1>
      <p className="mt-4 max-w-xl text-lg text-muted">{m.text}</p>
      <ul className="mt-6 space-y-3 text-lg">
        {m.links.map((l) => (
          <li key={l.to}>
            <TwinLink to={l.to} locale={locale}>
              {l.label}
            </TwinLink>
          </li>
        ))}
      </ul>
    </div>
  );
}
