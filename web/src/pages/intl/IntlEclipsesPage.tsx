import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { eclipseSlug, upcomingLunarEclipses, upcomingSolarEclipses } from '@esi/core/eclipses';
import { PageHeader } from '../../components/PageHeader';
import { useNow } from '../../hooks/useNow';
import { usePageTitle } from '../../hooks/usePageTitle';
import { eclipseTitle } from '../../lib/eclipseRoutes';
import { LocaleNote } from '../../i18n/LocaleNote';
import { HUB_MESSAGES, isHubLocale } from '../../i18n/messages/hub';
import { ECLIPSE_MESSAGES } from '../../i18n/messages/eclipse';
import { LOCALES } from '../../i18n/locales';
import { eclipseBase } from '../../i18n/twins';
import { useI18n } from '../../i18n/useLocale';
import NotFound from '../NotFound';
import { eclipseRegion, regionText } from '../../lib/eclipseRegions';

/** Eclipse list for a language with only some pages translated (Portuguese, German, French). */
export default function IntlEclipsesPage() {
  const { locale, f } = useI18n();
  const m = isHubLocale(locale) ? HUB_MESSAGES[locale] : null;
  usePageTitle(m?.listTitle ?? null);
  const nowMs = useNow(60 * 60_000);
  const day = new Date(nowMs).toISOString().slice(0, 10);
  const list = useMemo(() => {
    const from = new Date(`${day}T00:00:00Z`);
    const until = from.getTime() + 5 * 365.25 * 86_400_000;
    return [
      ...upcomingSolarEclipses(from, 14).map((e) => ({ peak: e.peak, label: eclipseTitle('solar', e.kind, e.peak, locale) })),
      ...upcomingLunarEclipses(from, 14).map((e) => ({ peak: e.peak, label: eclipseTitle('lunar', e.kind, e.peak, locale) })),
    ]
      .filter((e) => e.peak.getTime() < until)
      .sort((a, b) => a.peak.getTime() - b.peak.getTime());
  }, [day, locale]);
  if (!m) return <NotFound />;
  const base = eclipseBase(locale);

  return (
    <div>
      <PageHeader
        crumbs={[{ label: ECLIPSE_MESSAGES[locale].crumbs.home, to: LOCALES[locale].prefix }, { label: ECLIPSE_MESSAGES[locale].crumbs.eclipses }]}
        title={m.listTitle}
        lede={m.listLede}
      />
      <ul className="list-none divide-y divide-border p-0">
        {list.map((e) => {
          const slug = eclipseSlug(e.peak);
          return (
            <li key={slug} className="py-4">
              <Link to={`${base}/${slug}`} className="font-display text-xl underline-offset-4 hover:underline">
                {e.label}
              </Link>
              <p className="text-muted">{m.peakAt(f.utcDate(e.peak), f.utcTime(e.peak))}</p>
              {eclipseRegion(slug) && <p className="mt-1 max-w-prose text-sm">{regionText(eclipseRegion(slug)!, locale).seenLabel} {regionText(eclipseRegion(slug)!, locale).seen}.</p>}
              {m.notes[slug] && <p className="mt-2 max-w-prose">{m.notes[slug]}</p>}
            </li>
          );
        })}
      </ul>

      <section className="mt-12 max-w-prose">
        <h2 className="font-display text-2xl">{m.safetyHeading}</h2>
        {m.safety.map((p) => (
          <p key={p.slice(0, 20)} className="mt-3">
            {p}
          </p>
        ))}
        <p className="mt-3 text-sm text-muted">{m.credit}</p>
      </section>
      <LocaleNote />
    </div>
  );
}
