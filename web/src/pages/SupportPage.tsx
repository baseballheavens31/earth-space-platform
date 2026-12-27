import { PageHeader } from '../components/PageHeader';
import { usePageTitle } from '../hooks/usePageTitle';
import { TIP_URL } from '../lib/config';
import { LocaleNote } from '../i18n/LocaleNote';
import { useI18n } from '../i18n/useLocale';
import { SUPPORT_MESSAGES } from '../i18n/messages/support';
import { LEGAL_MESSAGES } from '../i18n/messages/legal';
import NotFound from './NotFound';

/** Exists only when VITE_TIP_URL is set. */
export default function SupportPage() {
  const { locale } = useI18n();
  const m = SUPPORT_MESSAGES[locale];
  usePageTitle(m.metaTitle);
  if (!TIP_URL) return <NotFound />;
  return (
    <article className="max-w-prose">
      <PageHeader
        crumbs={[{ label: LEGAL_MESSAGES[locale].home, to: locale === 'en' ? '/' : `/${locale}` }, { label: m.title }]}
        title={m.title}
        lede={m.lede}
      />
      {m.body.map((p) => (
        <p key={p} className="mt-3">
          {p}
        </p>
      ))}
      <p className="mt-6">
        <a href={TIP_URL} rel="noopener" className="inline-block rounded-full bg-accent px-5 py-2.5 font-medium text-white no-underline">
          {m.button}
        </a>
      </p>
      <LocaleNote />
    </article>
  );
}
