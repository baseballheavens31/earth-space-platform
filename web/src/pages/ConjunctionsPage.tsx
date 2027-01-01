import { useEffect, useId, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { PageHeader } from '../components/PageHeader';
import { PlacePicker, usePlace } from '../components/PlacePicker';
import { usePageTitle } from '../hooks/usePageTitle';
import { compassWord } from '../lib/planetParade';
import { bestView, moonPasses, NAKED_EYE, planetPairings, type Pairing } from '../lib/skyPairs';
import { alternates } from '../i18n/twins';
import { LOCALES } from '../i18n/locales';
import { LocaleNote } from '../i18n/LocaleNote';
import { useI18n } from '../i18n/useLocale';
import { cityName } from '../i18n/places';
import { CONJUNCTIONS_MESSAGES } from '../i18n/messages/conjunctions';
import { bodyName, longDate, toward } from '../i18n/batches/t07Format';
import { constellationLabel } from '../i18n/batches/t07Sky';
import { T07Faq } from '../i18n/batches/T07Faq';

/** Under this angle from the Sun a pairing is lost in the glare everywhere. */
const GLARE = 10;
const ALL = [...NAKED_EYE, 'uranus', 'neptune'];
const isFaint = (c: Pairing) => ['Uranus', 'Neptune'].includes(c.a) || ['Uranus', 'Neptune'].includes(c.b);

export default function ConjunctionsPage() {
  const { locale, f } = useI18n();
  const m = CONJUNCTIONS_MESSAGES[locale];
  usePageTitle(m.metaTitle);
  const [nowMs] = useState(() => Date.now());
  const now = useMemo(() => new Date(nowMs), [nowMs]);
  const { place, setPlace } = usePlace();
  const faintId = useId();
  const [faint, setFaint] = useState(false);
  const [data, setData] = useState<{ pairs: Pairing[]; moon: Pairing[] } | null>(null);
  useEffect(() => {
    // Several thousand position calculations: run after first paint so the page appears at once.
    const id = setTimeout(() => setData({ pairs: planetPairings(new Date(nowMs), 730, 5, ALL), moon: moonPasses(new Date(nowMs), 365, 3) }), 30);
    return () => clearTimeout(id);
  }, [nowMs]);
  const tz = place.tz ?? undefined;
  const intl = locale === 'en' ? 'en-US' : LOCALES[locale].intl;
  const fmt = (d: Date) => longDate(d, locale, tz);
  const when = (d: Date) => {
    const day = new Intl.DateTimeFormat(intl, locale === 'en' ? { weekday: 'short', month: 'short', day: 'numeric', timeZone: tz } : { weekday: 'long', month: 'long', day: 'numeric', timeZone: tz }).format(d);
    const clock = new Intl.DateTimeFormat(intl, { hour: 'numeric', minute: '2-digit', timeZone: tz, ...(locale === 'en' ? {} : { hourCycle: 'h23' as const }) }).format(d);
    return { day: locale === 'fr' ? day.replace(/ 1 /, ' 1er ') : day, clock };
  };
  const placeName = place.id === 'custom' ? place.name : cityName(place.name, locale);
  const dir = (az: number) => (locale === 'en' ? compassWord(az) : toward(az, locale));
  const sep = (deg: number) => m.sep(deg, f.num);
  const name = (n: string) => bodyName(n, locale);
  const pairName = (c: Pairing) => m.pair(name(c.a), name(c.b), c.a === 'Moon');
  const link = (en: string) => alternates(en)[locale] ?? en;

  const pairs = useMemo(
    () =>
      (data?.pairs ?? [])
        .filter((c) => c.sunDeg >= GLARE && (faint || !isFaint(c)))
        .map((c) => ({ c, view: bestView(place.lat, place.lon, c) })),
    [data, faint, place.lat, place.lon],
  );
  const moon = useMemo(() => (data?.moon ?? []).filter((c) => c.sunDeg >= GLARE).map((c) => ({ c, view: bestView(place.lat, place.lon, c) })), [data, place.lat, place.lon]);
  const seen = pairs.filter((p) => p.view).length;
  const hidden = (data?.pairs ?? []).filter((c) => c.sunDeg < GLARE && (faint || !isFaint(c))).length;
  const next = pairs.find((p) => p.view);

  const where = (v: ReturnType<typeof bestView>, moonPair: boolean) =>
    m.where(
      placeName,
      v ? { when: when(v.time), alt: Math.round(v.alt), dir: dir(v.az), sep: moonPair ? sep(v.sepDeg) : null, sunAlt: v.sunAlt } : null,
    );

  const row = (c: Pairing, view: ReturnType<typeof bestView>, moonPair: boolean, key: string) => (
    <li key={key} className="grid gap-1 border-t border-border py-3 sm:grid-cols-[12rem_minmax(0,1fr)]">
      <span className="font-display text-lg">{fmt(c.date)}</span>
      <span>
        <span className="font-medium">{pairName(c)}</span>
        {m.rowLine(sep(c.sepDeg), moonPair, c.sky, constellationLabel(c.constellation, locale))}
        <span className="block text-sm text-muted">{m.mags(c.a === 'Moon', name(c.b), f.num(c.magA, 1), f.num(c.magB, 1), c.binoculars, c.sunDeg)}</span>
        <span className={`block text-sm ${view ? '' : 'text-muted'}`}>{where(view, moonPair)}</span>
      </span>
    </li>
  );

  return (
    <div>
      <PageHeader
        crumbs={
          locale === 'en'
            ? [{ label: m.home, to: '/' }, { label: m.planetsCrumb, to: '/planets' }, { label: m.crumb }]
            : [{ label: m.home, to: `/${locale}` }, { label: m.crumb }]
        }
        title={m.title}
        lede={m.lede}
      />
      <PlacePicker place={place} setPlace={setPlace} now={now} />

      {!data && <p className="mt-6">{m.working}</p>}
      {data && (
        <>
          <section aria-labelledby="next-heading" aria-live="polite" className="mt-8 border-l-4 border-trace bg-surface px-5 py-5">
            <h2 id="next-heading" className="text-2xl">
              {next ? m.next(pairName(next.c), fmt(next.c.date)) : m.noNext(placeName)}
            </h2>
            {next?.view && (
              <p className="mt-2">{m.look(sep(next.c.sepDeg), when(next.view.time), Math.round(next.view.alt), dir(next.view.az))}</p>
            )}
          </section>

          <section aria-labelledby="list-heading" className="mt-10">
            <h2 id="list-heading" className="text-2xl">
              {m.listHeading(seen, placeName)}
            </h2>
            <div className="mt-3 flex items-center gap-2">
              <input id={faintId} type="checkbox" checked={faint} onChange={(e) => setFaint(e.target.checked)} className="h-4 w-4" />
              <label htmlFor={faintId}>{m.faint}</label>
            </div>
            <ol className="mt-3 max-w-3xl list-none p-0">
              {pairs.map(({ c, view }) => (
                row(c, view, false, `${c.a}-${c.b}-${c.date.getTime()}`)
              ))}
            </ol>
            {hidden > 0 && <p className="mt-2 text-sm text-muted">{m.hidden(hidden, GLARE)}</p>}
          </section>

          <section aria-labelledby="moon-heading" className="mt-10">
            <h2 id="moon-heading" className="text-2xl">{m.moonHeading}</h2>
            <p className="mt-2 max-w-prose text-sm text-muted">{m.moonNote(placeName)}</p>
            <ol className="mt-3 max-w-3xl list-none p-0">
              {moon.map(({ c, view }) => (
                row(c, view, true, `${c.b}-${c.date.getTime()}`)
              ))}
            </ol>
          </section>
        </>
      )}

      <section className="mt-12 max-w-prose">
        <h2 className="text-2xl">{m.whatHeading}</h2>
        <p className="mt-3">{m.what1}</p>
        <p className="mt-3">{m.what2}</p>
        <p className="mt-3">
          {m.seeBefore}
          <Link to={link('/planets')}>{m.planetsLink}</Link>
          {m.seeMiddle1}
          <Link to={link('/planetary-alignment')}>{m.alignLink}</Link>
          {m.seeMiddle2}
          <Link to={link('/retrograde')}>{m.retroLink}</Link>
          {m.seeAfter}
        </p>
        <p className="mt-3 text-sm text-muted">{m.credit(placeName)}</p>
      </section>
      {locale !== 'en' && <T07Faq heading={m.faqHeading} items={m.faq} />}
      <LocaleNote />
    </div>
  );
}
