import { Fragment, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { PageHeader } from '../../components/PageHeader';
import { usePageTitle } from '../../hooks/usePageTitle';
import { LocaleNote } from '../../i18n/LocaleNote';
import { useI18n } from '../../i18n/useLocale';
import { LEGAL_MESSAGES, type LegalKind } from '../../i18n/messages/legal';
import NotFound from '../NotFound';
import { ContactLine, Section } from './LegalShared';

/** Text with [links](/path); "EN" as a target means this page in English. */
function Rich({ text, english }: { text: string; english: string }) {
  const out: ReactNode[] = [];
  let last = 0;
  for (const m of text.matchAll(/\[([^\]]+)\]\(([^)]+)\)/g)) {
    out.push(text.slice(last, m.index));
    const to = m[2] === 'EN' ? english : m[2]!;
    out.push(
      <Link key={m.index} to={to} {...(m[2] === 'EN' ? { hrefLang: 'en' } : {})}>
        {m[1]}
      </Link>,
    );
    last = m.index! + m[0].length;
  }
  out.push(text.slice(last));
  return <>{out}</>;
}

/** Privacy, terms or about, in the page's language (texts in i18n/messages/legal.ts). */
export function LegalPage({ kind }: { kind: LegalKind }) {
  const { locale } = useI18n();
  const all = LEGAL_MESSAGES[locale];
  const page = all[kind];
  const english = LEGAL_MESSAGES.en[kind].path;
  usePageTitle(page.metaTitle);
  if (!page) return <NotFound />;
  return (
    <article>
      <PageHeader
        crumbs={[{ label: all.home, to: locale === 'en' ? '/' : `/${locale}` }, { label: page.crumb }]}
        title={page.title}
        lede={page.lede}
      />
      {all.translationNote && (
        <p className="max-w-prose text-sm text-muted">
          <Rich text={all.translationNote} english={english} />
        </p>
      )}
      {page.sections.map((s, si) => {
        const bullets = s.paras.every((p) => p.startsWith('• '));
        return (
          <Section key={s.id} id={s.id} title={s.title}>
            {bullets ? (
              <ul className="list-disc space-y-2 pl-6">
                {s.paras.map((p) => (
                  <li key={p}>
                    <Rich text={p.slice(2)} english={english} />
                  </li>
                ))}
              </ul>
            ) : (
              s.paras.map((p, pi) => (
                <Fragment key={p}>
                  <p className={page.strongFirst && si === 0 && pi === 0 ? 'font-medium' : undefined}>
                    <Rich text={p} english={english} />
                  </p>
                </Fragment>
              ))
            )}
            {s.contact && <ContactLine before={s.contact} />}
          </Section>
        );
      })}
      {kind !== 'about' && <p className="mt-12 text-sm text-muted">{all.updated(all.date)}</p>}
      <LocaleNote />
    </article>
  );
}
