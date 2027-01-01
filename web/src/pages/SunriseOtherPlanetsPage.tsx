import { Link } from 'react-router-dom';
import { PageHeader } from '../components/PageHeader';
import { usePageTitle } from '../hooks/usePageTitle';
import { WORLDS } from '../lib/batch4';
import { sunFrom } from '../lib/batch8';
import { formatSpan, sunArcmin, sunriseSeconds, sunVsFullMoon } from '../lib/planetSunrise';
import { LocaleNote } from '../i18n/LocaleNote';
import { useI18n } from '../i18n/useLocale';
import { PLANET_SUNRISE_MESSAGES, type WorldId } from '../i18n/messages/planetSunrise';
import { LocalFaq } from '../i18n/batches/t11Ui';

// Average distance from the Sun (AU); sky descriptions (from NASA mission imagery and models) are in the messages file.
// rises: where the Sun comes up; Venus, Uranus and Pluto spin backwards compared with their orbits.
const SKIES: Record<string, { au: number; solidSurface: boolean; rises: 'east' | 'west' }> = {
  mercury: { au: 0.387, solidSurface: true, rises: 'east' },
  venus: { au: 0.723, solidSurface: true, rises: 'west' },
  earth: { au: 1.0, solidSurface: true, rises: 'east' },
  moon: { au: 1.0, solidSurface: true, rises: 'east' },
  mars: { au: 1.524, solidSurface: true, rises: 'east' },
  jupiter: { au: 5.2, solidSurface: false, rises: 'east' },
  saturn: { au: 9.58, solidSurface: false, rises: 'east' },
  uranus: { au: 19.2, solidSurface: false, rises: 'west' },
  neptune: { au: 30.1, solidSurface: false, rises: 'east' },
  pluto: { au: 39.5, solidSurface: true, rises: 'west' },
};

/** The full-Moon comparison is a rough one (the Moon's brightness varies), so show two significant figures. */
const twoFigures = (x: number) => {
  const step = 10 ** Math.max(0, Math.floor(Math.log10(x)) - 1);
  return Math.round(x / step) * step;
};

export default function SunriseOtherPlanetsPage() {
  const { locale, f } = useI18n();
  const m = PLANET_SUNRISE_MESSAGES[locale];
  const en = locale === 'en';
  usePageTitle(en ? 'What does sunrise look like on other planets?' : m.metaTitle);
  const hours = (h: number) => m.hours(h, f.num);
  const rows = WORLDS.filter((w) => SKIES[w.id]).map((w) => ({
    w: { ...w, name: m.names[w.id as WorldId] },
    ...SKIES[w.id]!,
    sky: m.skies[w.id as WorldId],
    sun: sunFrom(SKIES[w.id]!.au),
    riseSec: sunriseSeconds(SKIES[w.id]!.au, w.dayHours),
  }));
  // English keeps its old number style; other languages use their decimal comma and "65 %" spacing.
  const n = (v: number, d: number) => (en ? v.toFixed(d) : f.num(v, d));
  const pctSign = (s: string) => (en || locale === 'pt' ? `${s}%` : `${s}\u00a0%`);
  const pct = (v: number) => (v >= 1 ? `${n(v, 1)}×` : pctSign(n(v * 100, v < 0.01 ? 2 : 0)));
  const span = (sec: number) => (en ? formatSpan(sec) : m.span(sec, f.num));
  return (
    <div>
      <PageHeader
        crumbs={
          en
            ? [{ label: 'Home', to: '/' }, { label: 'The planets', to: '/planets' }, { label: 'Sunrise on other planets' }]
            : [{ label: m.home, to: `/${locale}` }, { label: m.crumb }]
        }
        title={m.title}
        lede={m.lede}
      />

      <section aria-labelledby="compare-heading" className="mt-8">
        <h2 id="compare-heading" className="text-2xl">{m.glanceHeading}</h2>
        <div className="mt-3 overflow-x-auto" role="region" aria-label={m.tableAria} tabIndex={0}>
          <table className="w-full min-w-[44rem] text-left">
            <caption className="sr-only">{m.caption}</caption>
            <thead className="text-sm text-muted">
              <tr>
                <th scope="col" className="py-2 pr-3 font-medium">{m.cols.world}</th>
                <th scope="col" className="py-2 pr-3 font-medium">{m.cols.width}</th>
                <th scope="col" className="py-2 pr-3 font-medium">{m.cols.light}</th>
                <th scope="col" className="py-2 pr-3 font-medium">{m.cols.lasts}</th>
                <th scope="col" className="py-2 pr-3 font-medium">{m.cols.rises}</th>
                <th scope="col" className="py-2 font-medium">{m.cols.day}</th>
              </tr>
            </thead>
            <tbody>
              {rows.map(({ w, sun, riseSec, rises }) => (
                <tr key={w.id} className="border-t border-border">
                  <th scope="row" className="py-2 pr-3 font-normal">{w.name}</th>
                  <td className="py-2 pr-3 tabular-nums">{sunArcmin(SKIES[w.id]!.au) >= 10 ? Math.round(sunArcmin(SKIES[w.id]!.au)) : n(sunArcmin(SKIES[w.id]!.au), 1)}′ ({pct(sun.vsEarth)})</td>
                  <td className="py-2 pr-3 tabular-nums">{pct(sun.brightness)}</td>
                  <td className="py-2 pr-3 tabular-nums">{span(riseSec)}</td>
                  <td className="py-2 pr-3">{rises === 'east' ? m.east : m.west}</td>
                  <td className="py-2 tabular-nums">{hours(w.dayHours)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-2 max-w-prose text-sm text-muted">{m.tableNote}</p>
      </section>

      <div className="mt-10 grid gap-6 md:grid-cols-2">
        {rows.map(({ w, sky, sun, solidSurface, riseSec }) => (
          <section key={w.id} aria-labelledby={`${w.id}-h`} className="rounded-2xl border border-border bg-surface p-5">
            <div className="flex items-center gap-4">
              <svg viewBox="0 0 100 100" className="h-20 w-20 shrink-0 rounded-full bg-black" aria-hidden="true">
                <circle cx="50" cy="50" r={Math.max(1.2, 18 * sun.vsEarth)} fill="#fff6d5" />
              </svg>
              <div>
                <h2 id={`${w.id}-h`} className="text-xl">{w.name}</h2>
                <p className="text-sm text-muted">
                  {m.cardSun(
                    sun.vsEarth >= 1 ? `${n(sun.vsEarth, 1)}×` : pctSign(n(sun.vsEarth * 100, 0)),
                    sun.vsEarth >= 1,
                    sun.brightness >= 1 ? `${n(sun.brightness, 1)}×` : pctSign(n(sun.brightness * 100, sun.brightness < 0.01 ? 2 : 0)),
                    sun.brightness >= 1,
                  )}
                </p>
              </div>
            </div>
            <p className="mt-3">{sky}</p>
            <p className="mt-2 text-sm text-muted">
              {m.cardDay(
                hours(w.dayHours),
                !solidSurface,
                span(riseSec),
                w.id === 'earth' || w.id === 'moon' ? null : en ? twoFigures(sunVsFullMoon(SKIES[w.id]!.au)).toLocaleString('en-US') : f.int(twoFigures(sunVsFullMoon(SKIES[w.id]!.au))),
              )}
            </p>
          </section>
        ))}
      </div>
      <p className="mt-3 text-sm text-muted">{m.discNote}</p>

      <section className="mt-12 max-w-prose">
        <h2 className="text-2xl">{m.whyHeading}</h2>
        <p className="mt-3">{m.why}</p>
        {en ? (
          <p className="mt-3">
            Compare your <Link to="/planet-weight-age">weight and age on other planets</Link>, and see sunrise here on <Link to="/sunrise-sunset">sunrise and sunset times</Link>.
          </p>
        ) : (
          <p className="mt-3">{m.links.map((x, i) => (x.to ? <Link key={i} to={x.to}>{x.text}</Link> : x.text))}</p>
        )}
        <p className="mt-3 text-sm text-muted">{m.credit}</p>
      </section>
      <LocalFaq locale={locale} items={m.faq} />
      <LocaleNote />
    </div>
  );
}
