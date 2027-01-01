import { GLOSSARY, MAGNITUDE_CLASSES } from '@esi/core';
import { PageHeader } from '../components/PageHeader';
import { MagnitudeCalculator } from '../components/MagnitudeCalculator';
import { usePageTitle } from '../hooks/usePageTitle';
import { LOCALES } from '../i18n/locales';
import { LocaleNote } from '../i18n/LocaleNote';
import { useI18n } from '../i18n/useLocale';
import { MAGNITUDE_MESSAGES } from '../i18n/messages/magnitude';
import { HOME, LocalFaq, SiteLink } from '../i18n/batches/t05Ui';

const QUAKE_TERMS = new Set(MAGNITUDE_MESSAGES.es.terms.map((t) => t.slug));

export default function MagnitudeLearnPage() {
  const { locale } = useI18n();
  const m = MAGNITUDE_MESSAGES[locale];
  usePageTitle(m.metaTitle);
  const en = locale === 'en';
  const classes = MAGNITUDE_CLASSES.map((c) => ({
    id: c.id,
    label: en ? c.label : m.calc.classes[c.id as keyof typeof m.calc.classes],
    range: en ? c.rangeLabel : m.classRows[c.id as keyof typeof m.classRows][0],
    effects: en ? c.typicalEffects : m.classRows[c.id as keyof typeof m.classRows][1],
  }));
  // Earthquake terms only, the same entries the translated pages list (weather and sky terms have their own pages).
  const terms = en ? GLOSSARY.filter((g) => QUAKE_TERMS.has(g.slug)) : m.terms;
  return (
    <div className="max-w-5xl">
      <PageHeader
        crumbs={[HOME[locale], ...(en ? [{ label: m.crumbLearn }] : []), { label: m.crumb }]}
        title={m.title}
      />

      <section aria-labelledby="quick" className="border-l-4 border-trace-soft pl-6">
        <h2 id="quick" className="sr-only">
          {m.shortHeading}
        </h2>
        <p className="font-display text-2xl leading-snug sm:text-3xl" style={{ fontWeight: 420 }}>
          {m.short[0]}
          <strong>{m.short[1]}</strong>
          {m.short[2]}
          <strong>{m.short[3]}</strong>
          {m.short[4]}
        </p>
        <p className="mt-4 text-lg text-muted">{m.shortNote}</p>
      </section>

      <section id="calculator" aria-labelledby="calc-heading" className="mt-16 scroll-mt-24">
        <h2 id="calc-heading" className="text-3xl">
          {m.calcHeading}
        </h2>
        <p className="mb-4 mt-1 text-muted">{m.calcLede}</p>
        <MagnitudeCalculator words={m.calc} intl={LOCALES[locale].intl} />
      </section>

      <section id="classes" aria-labelledby="classes-heading" className="mt-16 scroll-mt-24">
        <h2 id="classes-heading" className="text-3xl">
          {m.classesHeading}
        </h2>
        <p className="mb-3 mt-1 text-muted">{m.classesLede}</p>
        <div
          className="overflow-x-auto rounded-xl border border-border"
          role="region"
          aria-label={m.classesRegion}
          tabIndex={0}
        >
          <table className="w-full min-w-[36rem] border-collapse text-left text-sm">
            <caption className="sr-only">{m.classesCaption}</caption>
            <thead className="bg-surface-2 text-muted">
              <tr>
                <th scope="col" className="px-3 py-2 font-medium">
                  {m.classCols[0]}
                </th>
                <th scope="col" className="px-3 py-2 font-medium">
                  {m.classCols[1]}
                </th>
                <th scope="col" className="px-3 py-2 font-medium">
                  {m.classCols[2]}
                </th>
              </tr>
            </thead>
            <tbody>
              {classes.map((c) => (
                <tr key={c.id} className="border-t border-border bg-surface">
                  <th scope="row" className="px-3 py-2 font-medium">
                    {c.label}
                  </th>
                  <td className="px-3 py-2 tabular-nums">{c.range}</td>
                  <td className="px-3 py-2 text-muted">{c.effects}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section id="why-logarithmic" aria-labelledby="log-heading" className="mt-16 scroll-mt-24">
        <h2 id="log-heading" className="text-3xl">
          {m.logHeading}
        </h2>
        <p className="mt-2 text-muted">{m.log[0]}</p>
        <p className="mt-2 text-muted">
          {m.log[1][0]}
          <em>{m.log[1][1]}</em>
          {m.log[1][2]}
        </p>
      </section>

      <section id="terms" aria-labelledby="terms-heading" className="mt-16 scroll-mt-24">
        <h2 id="terms-heading" className="text-3xl">
          {m.termsHeading}
        </h2>
        <dl className="mt-6 grid gap-x-10 gap-y-8 sm:grid-cols-2">
          {terms.map((g) => (
            <div key={g.slug} id={g.slug} className="scroll-mt-24 border-t border-border pt-4">
              <dt className="font-display text-xl">{g.term}</dt>
              <dd className="mt-1">{g.quick}</dd>
              <dd className="mt-2 text-sm text-muted">{g.detail}</dd>
            </div>
          ))}
        </dl>
      </section>

      <p className="mt-10 text-sm text-muted">
        {m.footer[0]}
        <SiteLink en="/earthquakes">{m.footer[1]}</SiteLink>
        {m.footer[2]}
      </p>
      <LocalFaq locale={locale} items={m.faq} />
      <LocaleNote />
    </div>
  );
}
