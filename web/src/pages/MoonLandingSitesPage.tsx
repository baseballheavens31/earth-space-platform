import { useMemo, useState } from 'react';
import { PageHeader } from '../components/PageHeader';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { FAR_SIDE, nextLunarEvent, nightPath, SITES, sunUpAt } from '../lib/landingSites';
import { useI18n } from '../i18n/useLocale';
import { LocaleNote } from '../i18n/LocaleNote';
import { twinFor } from '../i18n/twins';
import { LANDING_SITES_MESSAGES } from '../i18n/messages/landingSites';
import { Rich, T06Faq, t06Crumbs } from '../i18n/batches/t06Ui';


export default function MoonLandingSitesPage() {
  const { locale } = useI18n();
  const m = LANDING_SITES_MESSAGES[locale];
  const coord = m.coord;
  usePageTitle(m.metaTitle);
  const [sel, setSel] = useState(() => SITES.findIndex((x) => x.name === 'Apollo 11'));
  const now = useNow(10 * 60_000);
  const R = 150;
  const t = useMemo(() => new Date(now), [now]);
  const night = useMemo(() => nightPath(t, R), [t]);
  const light = useMemo(
    () => SITES.map((x) => ({ up: sunUpAt(x.lon, t), rise: nextLunarEvent(x.lon, t, 'sunrise'), set: nextLunarEvent(x.lon, t, 'sunset') })),
    [t],
  );
  // Orthographic view of the near side; longitude east positive.
  const xy = (lat: number, lon: number) => {
    const D = Math.PI / 180;
    return { x: R * Math.cos(lat * D) * Math.sin(lon * D), y: -R * Math.sin(lat * D) };
  };
  const s = SITES[sel]!;
  const sl = light[sel]!;
  return (
    <div>
      <PageHeader
        crumbs={t06Crumbs(
          locale,
          [{ label: 'Home', to: '/' }, { label: 'Moon calendar', to: '/moon-calendar' }, { label: 'Moon landing sites' }],
          m.crumb,
          { label: m.calendarCrumb, to: twinFor('/moon-calendar', locale) ?? '/moon-calendar' },
        )}
        title={m.title}
        lede={m.lede}
      />

      <div className="mt-8 grid items-start gap-8 md:grid-cols-[minmax(0,24rem)_1fr]">
        <svg viewBox={`${-R - 10} ${-R - 10} ${2 * R + 20} ${2 * R + 20}`} className="w-full" role="img" aria-label={m.mapLabel}>
          <defs>
            <radialGradient id="moonShade" cx="45%" cy="40%" r="70%">
              <stop offset="0%" stopColor="#d9d6cc" />
              <stop offset="100%" stopColor="#8f8b80" />
            </radialGradient>
          </defs>
          <circle r={R} fill="url(#moonShade)" />
          {night && <path d={night} fill="#1c1d22" fillOpacity={0.72} data-testid="moon-night" />}
          {SITES.map((x, i) => {
            const p = xy(x.lat, x.lon);
            return <circle key={x.name} cx={p.x} cy={p.y} r={i === sel ? 7 : 5} fill={x.crew ? '#c0271a' : '#1f6fb2'} stroke="#ffffff" strokeWidth={i === sel ? 2.5 : 1} />;
          })}
          <text x="0" y={-R + 14} textAnchor="middle" fill="#3b3a36" fontSize="11">{m.north}</text>
        </svg>
        <div>
          <label htmlFor="site-pick" className="block text-sm font-medium">{m.choose}</label>
          <select id="site-pick" value={sel} onChange={(e) => setSel(Number(e.target.value))} className="mt-1 w-full rounded-lg border border-border bg-transparent px-3 py-2">
            {SITES.map((x, i) => (
              <option key={x.name} value={i}>{m.mission(x.name)} ({x.year})</option>
            ))}
          </select>
          <section aria-live="polite" className="mt-4 border-l-4 bg-surface px-5 py-4" style={{ borderColor: s.crew ? '#c0271a' : '#1f6fb2' }}>
            <h2 className="text-2xl">
              {m.mission(s.name)}, {s.year}
            </h2>
            <p className="mt-1">
              {m.who(s.who)}. {m.note(s.name, s.note)}.
            </p>
            <p className="mt-2 text-sm text-muted">{coord(s.lat, s.lon)}</p>
            <p className="mt-3" data-testid="site-sun">
              {sl.up ? m.sunUp(sl.set) : m.sunDown(sl.rise)}
            </p>
            <p className="mt-1 text-sm">
              {sl.up && sl.set.getTime() - now > 12.8 * 86_400_000 ? m.justLit : m.bestTime(sl.rise)}
            </p>
          </section>
          <p className="mt-3 text-sm"><span className="mr-1 inline-block h-3 w-3 rounded-full bg-[#c0271a] align-middle" aria-hidden="true" /> {m.legendCrew} <span className="ml-4 mr-1 inline-block h-3 w-3 rounded-full bg-[#1f6fb2] align-middle" aria-hidden="true" /> {m.legendRobot} <span className="ml-4 mr-1 inline-block h-3 w-3 rounded-sm bg-[#1c1d22] align-middle" aria-hidden="true" /> {m.legendNight}</p>
        </div>
      </div>

      <section aria-labelledby="all-heading" className="mt-12">
        <h2 id="all-heading" className="text-2xl">{m.allHeading}</h2>
        <p className="mt-2 max-w-prose text-sm text-muted">{m.allIntro(SITES.length, SITES.filter((x) => x.crew).length)}</p>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[40rem] text-left text-sm">
            <caption className="sr-only">{m.caption}</caption>
            <thead>
              <tr className="border-b border-border">
                <th scope="col" className="py-2 pr-4">{m.cols.mission}</th>
                <th scope="col" className="py-2 pr-4">{m.cols.year}</th>
                <th scope="col" className="py-2 pr-4">{m.cols.who}</th>
                <th scope="col" className="py-2 pr-4">{m.cols.where}</th>
                <th scope="col" className="py-2 pr-4">{m.cols.now}</th>
                <th scope="col" className="py-2">{m.cols.sunrise}</th>
              </tr>
            </thead>
            <tbody>
              {SITES.map((x, i) => (
                <tr key={x.name} className="border-b border-border align-top">
                  <th scope="row" className="py-2 pr-4 font-medium">
                    <button type="button" onClick={() => setSel(i)} className="text-left underline decoration-dotted underline-offset-2 hover:text-accent" aria-label={m.showOnMap(m.mission(x.name))}>
                      {m.mission(x.name)}
                    </button>
                    {x.crew && <span className="ml-1 text-xs text-muted">{m.crewed}</span>}
                    <span className="block text-xs font-normal text-muted">{m.note(x.name, x.note)}</span>
                  </th>
                  <td className="py-2 pr-4">{x.year}</td>
                  <td className="py-2 pr-4">{m.who(x.who)}</td>
                  <td className="py-2 pr-4 tabular-nums">{coord(x.lat, x.lon)}</td>
                  <td className="py-2 pr-4">{light[i]!.up ? m.day : m.night}</td>
                  <td className="py-2 tabular-nums">{m.when(light[i]!.rise)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <h3 className="mt-8 text-xl">{m.farHeading}</h3>
        <ul className="mt-2 max-w-prose list-disc pl-5">
          {FAR_SIDE.map((x) => (
            <li key={x.name}>
              {m.mission(x.name)} ({m.who(x.who)}, {x.year}), {coord(x.lat, x.lon)}: {m.note(x.name, x.note)}.
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-12 max-w-prose">
        <h2 className="text-2xl">{m.canHeading}</h2>
        <p className="mt-3">{m.can1}</p>
        <p className="mt-3">
          <Rich text={m.can2} />
        </p>
        <p className="mt-3 text-sm text-muted">{m.credit}</p>
      </section>
      <T06Faq locale={locale} items={m.faq} />
      <LocaleNote />
    </div>
  );
}
