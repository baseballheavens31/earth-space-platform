import { PageHeader } from '../components/PageHeader';
import { usePageTitle } from '../hooks/usePageTitle';
import { useI18n } from '../i18n/useLocale';
import { LocaleNote } from '../i18n/LocaleNote';
import { METHODOLOGY_MESSAGES } from '../i18n/messages/methodology';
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
