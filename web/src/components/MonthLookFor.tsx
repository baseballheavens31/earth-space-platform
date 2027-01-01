import { Link } from 'react-router-dom';
import type { MonthEvent } from '@esi/core/month';
import type { MonthLookFor as Look } from '../lib/monthLookFor';
import { fullMoonBase, MONTH_SLUGS } from '../lib/fullMoonPages';
import { conName } from '../i18n/constellationLocale';
import { formats } from '../i18n/format';
import type { Locale } from '../i18n/locales';
import { FULL_MOON_MONTH_MESSAGES } from '../i18n/messages/fullMoonMonth';
import { LOOK_FOR_MESSAGES } from '../i18n/messages/lookFor';
import { MONTH_MESSAGES } from '../i18n/messages/month';
import { CONSTELLATION_PAGES } from '../i18n/twins';

/** A magnitude with a true minus sign: "−4.4" / "−4,4". */
export const magText = (m: number, locale: Locale) => formats(locale).num(m, 1).replace('-', '−');

/**
 * The "what to look for" summary of a month's sky: main event, darkest nights, full Moon, brightest planet.
 * All computed, so it is in the prerendered page.
 */
export function MonthLookFor({
  look,
  locale,
  date,
  eventTitle,
  heading,
  withFullMoon,
}: {
  look: Look;
  locale: Locale;
  /** "3 January" in the page's language. */
  date: (d: Date) => string;
  eventTitle: (e: MonthEvent) => string;
  heading: string;
  /** Leave out the full Moon's name on the full moon pages themselves. */
  withFullMoon: boolean;
}) {
  const t = LOOK_FOR_MESSAGES[locale];
  const planetName = (p: string) => MONTH_MESSAGES[locale].planets[p as keyof (typeof MONTH_MESSAGES)['en']['planets']] ?? p;
  const seen = look.planets.filter((p) => p.where !== 'sun');
  const brightest = seen.reduce<(typeof seen)[number] | null>((a, b) => (!a || b.magnitude < a.magnitude ? b : a), null);
  const moonName = look.fullMoon ? (FULL_MOON_MONTH_MESSAGES[locale].names[look.fullMoon.name] ?? look.fullMoon.name) : '';
  const [before, after] = look.fullMoon ? t.fullMoon(date(look.fullMoon.time)) : ['', ''];
  return (
    <section aria-labelledby="look-heading" className="mt-6 max-w-3xl border-l-4 border-trace bg-surface px-5 py-5" id="look-for">
      <h2 id="look-heading" className="text-2xl">
        {heading}
      </h2>
      <ul className="mt-3 list-disc space-y-1.5 pl-5">
        {look.main && <li>{t.main(eventTitle(look.main), date(look.main.time))}</li>}
        {look.newMoon && <li>{t.dark(date(look.newMoon))}</li>}
        {withFullMoon && look.fullMoon && look.fullMoon.name && (
          <li>
            {before}
            <Link to={`${fullMoonBase(locale)}/${MONTH_SLUGS[look.fullMoon.time.getUTCMonth()]}`}>{moonName}</Link>
            {after}
          </li>
        )}
        <li>
          {brightest
            ? t.brightest(
                planetName(brightest.planet),
                magText(brightest.magnitude, locale),
                brightest.where as Exclude<typeof brightest.where, 'sun'>,
              )
            : t.noneVisible}
        </li>
      </ul>
    </section>
  );
}

/** The five bright planets at mid-month: when to look, in which constellation, how bright. */
export function MonthPlanets({ look, locale, month }: { look: Look; locale: Locale; month: string }) {
  const t = LOOK_FOR_MESSAGES[locale];
  const planetName = (p: string) => MONTH_MESSAGES[locale].planets[p as keyof (typeof MONTH_MESSAGES)['en']['planets']] ?? p;
  return (
    <section aria-labelledby="planets-month-heading" className="mt-10">
      <h3 id="planets-month-heading" className="font-display text-xl">
        {t.planetsHeading(month)}
      </h3>
      <div className="mt-3 overflow-x-auto" role="region" aria-labelledby="planets-month-heading" tabIndex={0}>
        <table className="w-full max-w-3xl text-left text-sm" id="planets-month">
          <thead className="text-muted">
            <tr>
              <th scope="col" className="py-1 pr-4 font-medium">
                {t.cols.planet}
              </th>
              <th scope="col" className="py-1 pr-4 font-medium">
                {t.cols.when}
              </th>
              <th scope="col" className="py-1 pr-4 font-medium">
                {t.cols.constellation}
              </th>
              <th scope="col" className="py-1 font-medium">
                {t.cols.magnitude}
              </th>
            </tr>
          </thead>
          <tbody>
            {look.planets.map((p) => (
              <tr key={p.planet} className={`border-t border-border ${p.where === 'sun' ? 'text-muted' : ''}`}>
                <th scope="row" className="py-1.5 pr-4 text-left font-medium">
                  {planetName(p.planet)}
                </th>
                <td className="py-1.5 pr-4">{t.where[p.where]}</td>
                <td className="py-1.5 pr-4">
                  {p.constellation ? (
                    <Link to={`${CONSTELLATION_PAGES[locale]}/${p.constellation.slug}`}>
                      {locale === 'en' ? p.constellation.latin : conName(p.constellation, locale)}
                    </Link>
                  ) : (
                    '—'
                  )}
                </td>
                <td className="py-1.5 tabular-nums">{magText(p.magnitude, locale)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-2 max-w-3xl text-sm text-muted">{t.magNote}</p>
    </section>
  );
}
