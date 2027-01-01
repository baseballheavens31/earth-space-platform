import { PageHeader } from '../components/PageHeader';
import { usePageTitle } from '../hooks/usePageTitle';
import { useI18n } from '../i18n/useLocale';
import { LocaleNote } from '../i18n/LocaleNote';
import { Link } from 'react-router-dom';
import { METHODOLOGY_MESSAGES, SOURCE_TABLE_WORDS } from '../i18n/messages/methodology';
import { twinFor } from '../i18n/twins';
import { DATA_SOURCES, FREQ_WORDS, LICENCE_WORDS } from '../lib/dataSources';
import { Rich, T06Faq, t06Crumbs } from '../i18n/batches/t06Ui';

export default function MethodologyPage() {
  const { locale } = useI18n();
  const m = METHODOLOGY_MESSAGES[locale];
  usePageTitle(m.metaTitle);
  return (
    <div className="max-w-3xl">
      <PageHeader
        crumbs={t06Crumbs(locale, [{ label: 'Home', to: '/' }, { label: 'Sources and methodology' }], m.crumb)}
        title={m.title}
        lede={m.lede}
      />

      {m.sections.map((s) => (
        <Section key={s.title} title={s.title}>
          {s.paras?.map((p) => (
            <p key={p}>
              <Rich text={p} />
            </p>
          ))}
          {s.items && (
            <ul className="list-disc space-y-1 pl-5">
              {s.items.map((it) => (
                <li key={it.t}>
                  {it.b && <strong>{it.b}</strong>}
                  {it.b && ' '}
                  {it.t}
                </li>
              ))}
            </ul>
          )}
          {s.after?.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </Section>
      ))}
      <SourcesTable />
      <T06Faq locale={locale} items={m.faq} />
      <LocaleNote />
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-12 border-t border-border pt-8">
      <h2 className="text-2xl sm:text-3xl">{title}</h2>
      <div className="mt-3 space-y-3 text-[1.05rem] leading-relaxed text-muted [&_strong]:text-text">{children}</div>
    </section>
  );
}

const LOCALE_INDEX = { en: 0, es: 1, pt: 2, de: 3, fr: 4 } as const;

/** Every outside data source (lib/dataSources.ts, kept in step with lib/config.ts by its test). */
function SourcesTable() {
  const { locale } = useI18n();
  const w = SOURCE_TABLE_WORDS[locale];
  return (
    <section aria-labelledby="all-sources" className="mt-12 border-t border-border pt-8">
      <h2 id="all-sources" className="text-2xl sm:text-3xl">
        {w.title}
      </h2>
      <p className="mt-3 text-[1.05rem] leading-relaxed text-muted">{w.intro}</p>
      <div className="mt-4 overflow-x-auto">
        <table className="w-full min-w-[44rem] text-left text-sm">
          <caption className="sr-only">{w.caption}</caption>
          <thead>
            <tr className="border-b border-border">
              {w.cols.map((c) => (
                <th key={c} scope="col" className="py-2 pr-3 align-bottom">
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {DATA_SOURCES.map((s) => (
              <tr key={s.id} className="border-b border-border align-top">
                <th scope="row" className="py-2 pr-3 font-medium">
                  {s.what[LOCALE_INDEX[locale]]}
                </th>
                <td className="py-2 pr-3">
                  <a href={s.url} rel="noopener">
                    {s.provider}
                  </a>
                </td>
                <td className="py-2 pr-3">{LICENCE_WORDS[s.licence][locale]}</td>
                <td className="py-2 pr-3">{FREQ_WORDS[s.freq][locale]}</td>
                <td className="py-2">
                  <ul className="m-0 list-none space-y-1 p-0">
                    {s.pages.map((p) => {
                      const to = (locale === 'en' ? null : twinFor(p, locale)) ?? p;
                      return (
                        <li key={p}>
                          <Link to={to} className="inline-block py-0.5">{to}</Link>
                        </li>
                      );
                    })}
                  </ul>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
