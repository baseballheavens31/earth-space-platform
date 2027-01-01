import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { PageHeader } from '../components/PageHeader';
import { PlacePicker, usePlace } from '../components/PlacePicker';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { bestMonth, bestMonthIndex, constellations, LATIN } from '../lib/constellations';
import { constellationOf, EYE_LIMIT, seenByEye, SYSTEMS, type StarSystem } from '../lib/nearestStars';
import { skyReach } from '../lib/starsFromHere';
import { alternates } from '../i18n/twins';
import { LOCALES } from '../i18n/locales';
import { LocaleNote } from '../i18n/LocaleNote';
import { useI18n } from '../i18n/useLocale';
import { cityName } from '../i18n/places';
import { NEAREST_STARS_MESSAGES } from '../i18n/messages/nearestStars';
import { listOf } from '../i18n/batches/t07Format';
import { constellationHref, constellationLabel } from '../i18n/batches/t07Sky';
import { T07Faq } from '../i18n/batches/T07Faq';

const MAX = 13.5;

export default function NearestStarsPage() {
  const { locale, f } = useI18n();
  const m = NEAREST_STARS_MESSAGES[locale];
  usePageTitle(m.metaTitle);
  const [sel, setSel] = useState(0);
  const { place, setPlace } = usePlace();
  const nowMs = useNow(24 * 3_600_000);
  const now = useMemo(() => new Date(nowMs), [nowMs]);
  const cons = useMemo(() => constellations(), []);
  const R = 150;
  const s = SYSTEMS[sel]!;
  const placeName = place.id === 'custom' ? place.name : cityName(place.name, locale);
  const nameOf = (x: StarSystem) => m.names[x.name] ?? x.name;
  const kindOf = (x: StarSystem) => m.kinds[x.name] ?? x.kind;
  const monthOf = (ra: number) =>
    locale === 'en'
      ? bestMonth(ra)
      : new Intl.DateTimeFormat(LOCALES[locale].intl, { month: 'long', timeZone: 'UTC' }).format(Date.UTC(2001, bestMonthIndex(ra), 15));
  const conLink = (x: StarSystem) => {
    const abbr = constellationOf(x);
    const c = cons.find((k) => k.abbr === abbr);
    return c ? <Link to={constellationHref(c, locale)}>{constellationLabel(c.abbr, locale)}</Link> : <>{LATIN[abbr] ?? abbr}</>;
  };
  const fromHere = (x: StarSystem) => {
    const r = skyReach(x.dec, place.lat);
    if (r.reach === 'never') return m.reach.never;
    if (!seenByEye(x)) return r.reach === 'always' ? m.reach.alwaysScope : m.reach.risesScope;
    return r.reach === 'always' ? m.reach.always : m.best(monthOf(x.ra * 15), r.maxAlt < 15 ? Math.round(r.maxAlt) : null);
  };
  const cap = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);
  const eyeHere = SYSTEMS.filter((x) => seenByEye(x) && skyReach(x.dec, place.lat).reach !== 'never');
  const link = (en: string) => alternates(en)[locale] ?? en;
  const lyPlain = (n: number) => new Intl.NumberFormat(locale === 'en' ? 'en-US' : LOCALES[locale].intl, { maximumFractionDigits: 2 }).format(n);
  return (
    <div>
      <PageHeader
        crumbs={[{ label: m.home, to: locale === 'en' ? '/' : `/${locale}` }, { label: m.consCrumb, to: link('/constellations') }, { label: m.crumb }]}
        title={m.title}
        lede={m.lede(SYSTEMS.length)}
      />
      <PlacePicker place={place} setPlace={setPlace} now={now} />

      <div className="mt-8 grid items-start gap-8 md:grid-cols-[minmax(0,26rem)_1fr]">
        <svg viewBox={`${-R - 20} ${-R - 20} ${2 * R + 40} ${2 * R + 40}`} className="w-full rounded-2xl bg-[#070b16]" role="img" aria-label={m.mapLabel}>
          {[4, 8, 12].map((ly) => (
            <g key={ly}>
              <circle r={(ly / MAX) * R} fill="none" stroke="#ffffff" strokeOpacity="0.15" />
              <text x="4" y={-(ly / MAX) * R + 12} fill="#8a94ad" fontSize="10">{m.ring(ly)}</text>
            </g>
          ))}
          <circle r="5" fill="#ffcf4d" />
          {SYSTEMS.map((x, i) => {
            const r = (x.ly / MAX) * R, a = (x.ra / 24) * 2 * Math.PI;
            return (
              <circle key={x.name} cx={r * Math.cos(a)} cy={-r * Math.sin(a)} r={i === sel ? 6 : 4} fill={seenByEye(x) ? '#f6f3e8' : '#ff9a5c'} stroke={i === sel ? '#ffffff' : 'none'} strokeWidth="2" />
            );
          })}
        </svg>
        <div>
          <label htmlFor="star-pick" className="block text-sm font-medium">{m.pick}</label>
          <select id="star-pick" value={sel} onChange={(e) => setSel(Number(e.target.value))} className="mt-1 w-full rounded-lg border border-border bg-transparent px-3 py-2">
            {SYSTEMS.map((x, i) => (
              <option key={x.name} value={i}>{m.option(nameOf(x), lyPlain(x.ly))}</option>
            ))}
          </select>
          <section aria-live="polite" className="mt-4 border-l-4 border-trace bg-surface px-5 py-4">
            <h2 className="text-2xl">{nameOf(s)}</h2>
            <p className="mt-1">{m.where(f.num(s.ly, 1), s.ly, f.int)}{conLink(s)}{m.kind(kindOf(s))}</p>
            <p className="mt-2 text-sm text-muted">{seenByEye(s) ? m.eye : s.mag === null ? m.brownDwarf : m.tooFaint}{m.from(placeName, fromHere(s))}</p>
          </section>
        </div>
      </div>
      <p className="mt-3 text-sm text-muted">{m.mapNote}</p>

      <section aria-labelledby="list-heading" className="mt-10">
        <h2 id="list-heading" className="text-2xl">{m.listHeading(SYSTEMS.length)}</h2>
        <p className="mt-2 max-w-prose" aria-live="polite">
          {m.summary(
            placeName,
            eyeHere.length,
            listOf(eyeHere.map((x) => nameOf(x).replace(/ \([^)]*\)$/, '')), locale),
            SYSTEMS.length - eyeHere.length,
            eyeHere.length < SYSTEMS.filter(seenByEye).length ? (place.lat >= 0 ? 'north' : 'south') : null,
          )}
        </p>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[40rem] text-left text-sm">
            <caption className="sr-only">{m.caption(placeName)}</caption>
            <thead>
              <tr className="border-b border-border">
                <th scope="col" className="py-2 pr-3">{m.cols.n}</th>
                <th scope="col" className="py-2 pr-3">{m.cols.system}</th>
                <th scope="col" className="py-2 pr-3">{m.cols.ly}</th>
                <th scope="col" className="py-2 pr-3">{m.cols.con}</th>
                <th scope="col" className="py-2 pr-3">{m.cols.mag}</th>
                <th scope="col" className="py-2">{m.cols.see(placeName)}</th>
              </tr>
            </thead>
            <tbody>
              {SYSTEMS.map((x, i) => (
                <tr key={x.name} className="border-t border-border align-top">
                  <td className="py-2 pr-3 tabular-nums text-muted">{i + 1}</td>
                  <th scope="row" className="py-2 pr-3 font-medium">
                    {nameOf(x)}
                    <span className="block font-normal text-muted">{kindOf(x)}</span>
                  </th>
                  <td className="py-2 pr-3 tabular-nums">{f.num(x.ly, 2)}</td>
                  <td className="py-2 pr-3">{conLink(x)}</td>
                  <td className="py-2 pr-3 tabular-nums">{x.mag === null ? m.infrared : f.num(x.mag, 2)}</td>
                  <td className="py-2">{cap(fromHere(x))}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-2 text-sm text-muted">{m.magNote(EYE_LIMIT)}</p>
      </section>

      <section className="mt-12 max-w-prose">
        <h2 className="text-2xl">{m.neighbourHeading}</h2>
        <p className="mt-3">{m.neighbour}</p>
        <p className="mt-3">
          {m.moreBefore}
          <Link to={link('/brightest-stars')}>{m.brightLink}</Link>
          {m.moreMiddle}
          <Link to={link('/light-travel-time')}>{m.lightLink}</Link>
          {m.moreAfter}
        </p>
        <p className="mt-3 text-sm text-muted">{m.credit}</p>
      </section>
      {locale !== 'en' && <T07Faq heading={m.faqHeading} items={m.faq} />}
      <LocaleNote />
    </div>
  );
}
