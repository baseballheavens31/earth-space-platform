import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { PageHeader } from '../components/PageHeader';
import { LOCALES } from '../i18n/locales';
import { LocaleNote } from '../i18n/LocaleNote';
import { useI18n } from '../i18n/useLocale';
import { CONSTELLATION_MESSAGES } from '../i18n/messages/constellation';
import { conMonth, conName, conPath } from '../i18n/constellationLocale';
import { usePageTitle } from '../hooks/usePageTitle';
import { constellations, visibleLatitudes } from '../lib/constellations';

const FILTERS = ['all', 'north', 'south', 'zodiac'] as const;
const ZODIAC = new Set(['Ari', 'Tau', 'Gem', 'Cnc', 'Leo', 'Vir', 'Lib', 'Sco', 'Oph', 'Sgr', 'Cap', 'Aqr', 'Psc']);

export default function ConstellationsPage() {
  const { locale } = useI18n();
  const m = CONSTELLATION_MESSAGES[locale];
  usePageTitle(m.listTitle);
  const [f, setF] = useState<(typeof FILTERS)[number]>('all');
  const all = useMemo(() => {
    const list = constellations();
    if (locale === 'en') return list;
    const collate = new Intl.Collator(LOCALES[locale].intl);
    return [...list].sort((a, b) => collate.compare(conName(a, locale), conName(b, locale)));
  }, [locale]);
  const shown = all.filter((c) => {
    const v = visibleLatitudes(c);
    return f === 'all' || (f === 'north' && v.north >= 40) || (f === 'south' && c.dec < -30) || (f === 'zodiac' && ZODIAC.has(c.abbr));
  });

  return (
    <div>
      <PageHeader
        crumbs={
          locale === 'en'
            ? [{ label: 'Home', to: '/' }, { label: 'Star chart', to: '/sky-chart' }, { label: 'Constellations' }]
            : [{ label: m.home, to: `/${locale}` }, { label: m.crumb }]
        }
        title={m.listHeading}
        lede={m.listLede}
      />

      <div role="group" aria-label={m.show} className="mt-6 flex flex-wrap gap-2">
        {FILTERS.map((x) => (
          <button
            key={x}
            type="button"
            aria-pressed={f === x}
            onClick={() => setF(x)}
            className={`rounded-lg border px-3 py-1.5 ${f === x ? 'border-accent bg-surface font-medium' : 'border-border'}`}
          >
            {m.filters[x]}
          </button>
        ))}
      </div>

      <ul className="mt-6 grid list-none gap-3 p-0 sm:grid-cols-2 lg:grid-cols-3">
        {shown.map((c) => (
          <li key={c.abbr} className="rounded-xl border border-border bg-surface px-4 py-3">
            <Link to={conPath(c.slug, locale)} className="font-medium">
              {locale === 'en' ? c.latin : conName(c, locale)}
            </Link>
            {locale === 'en'
              ? c.english !== c.latin && <span className="text-muted"> · {c.english}</span>
              : conName(c, locale) !== c.latin && <span className="text-muted"> · {c.latin}</span>}
            <span className="block text-sm text-muted">
              {m.bestIn(conMonth(c, locale))}
              {c.stars[0]?.name ? m.brightestStar(c.stars[0].name) : ''}
            </span>
          </li>
        ))}
      </ul>

      <section className="mt-12 max-w-prose">
        <h2 className="text-2xl">{m.whatHeading}</h2>
        <p className="mt-3">{m.what}</p>
        <p className="mt-3">
          {m.seeTonight} <Link to="/sky-chart">{m.chartLink}</Link>
          {m.inEnglish}, {m.and} <Link to="/brightest-stars">{m.brightestStarsLink}</Link>
          {m.inEnglish}.
        </p>
        <p className="mt-3 text-sm text-muted">{m.listCredit}</p>
      </section>
      <LocaleNote />
    </div>
  );
}
