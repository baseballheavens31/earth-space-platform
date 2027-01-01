import { useId, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import * as A from 'astronomy-engine';
import { moonState } from '@esi/core/sky';
import { PageHeader } from '../components/PageHeader';
import { PlacePicker, usePlace } from '../components/PlacePicker';
import { usePageTitle } from '../hooks/usePageTitle';
import { constellations } from '../lib/constellations';
import { compass8 } from '../lib/batch5';
import { moonConstellation, nightAround, planetsLaterThatNight, sunConstellation } from '../lib/birthdaySky';
import { alternates } from '../i18n/twins';
import { LocaleNote } from '../i18n/LocaleNote';
import { useI18n } from '../i18n/useLocale';
import { cityName } from '../i18n/places';
import { BIRTHDAY_SKY_MESSAGES } from '../i18n/messages/birthdaySky';
import { WIDGET_MESSAGES } from '../i18n/messages/widgets';
import { bodyName, clockTime, dirAbbr, listOf, longDate, toward } from '../i18n/batches/t07Format';
import { constellationHref, constellationLabel } from '../i18n/batches/t07Sky';
import { T07Faq } from '../i18n/batches/T07Faq';

const BODIES: [string, A.Body][] = [['Mercury', A.Body.Mercury], ['Venus', A.Body.Venus], ['Mars', A.Body.Mars], ['Jupiter', A.Body.Jupiter], ['Saturn', A.Body.Saturn]];

/** The UTC instant of a local wall-clock time in a time zone. */
function zonedInstant(date: string, time: string, tz: string | null): Date {
  const guess = new Date(`${date}T${time}:00Z`);
  if (!tz) return guess;
  const p = new Intl.DateTimeFormat('en-US', { timeZone: tz, year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' }).formatToParts(guess);
  const g = (t: string) => Number(p.find((x) => x.type === t)?.value ?? 0);
  const shown = Date.UTC(g('year'), g('month') - 1, g('day'), g('hour'), g('minute'));
  return new Date(guess.getTime() - (shown - guess.getTime()));
}

export default function BirthdaySkyPage() {
  const { locale, f } = useI18n();
  const m = BIRTHDAY_SKY_MESSAGES[locale];
  const phases = WIDGET_MESSAGES[locale].phases;
  usePageTitle(m.metaTitle);
  const [sp, setSp] = useSearchParams();
  const { place, setPlace } = usePlace();
  const dId = useId(), tId = useId();
  const date = sp.get('d') ?? '', time = sp.get('t') ?? '21:00';
  const valid = /^\d{4}-\d{2}-\d{2}$/.test(date) && Number(date.slice(0, 4)) >= 1800 && Number(date.slice(0, 4)) <= 2100 && /^\d{2}:\d{2}$/.test(time);
  const set = (k: string, v: string) => {
    const n = new URLSearchParams(sp);
    if (v) n.set(k, v);
    else n.delete(k);
    setSp(n, { replace: true });
  };
  const at = useMemo(() => (valid ? zonedInstant(date, time, place.tz ?? null) : null), [valid, date, time, place.tz]);
  const sky = useMemo(() => {
    if (!at) return null;
    const obs = new A.Observer(place.lat, place.lon, 0);
    const hz = (b: A.Body) => {
      const eq = A.Equator(b, at, obs, true, true);
      return A.Horizon(at, obs, eq.ra, eq.dec, 'normal');
    };
    const sunAlt = hz(A.Body.Sun).altitude;
    const planets = BODIES.map(([n, b]) => ({ n, h: hz(b) })).filter((x) => x.h.altitude > 0);
    const moonH = hz(A.Body.Moon);
    const overhead = constellations()
      .map((c) => ({ c, alt: A.Horizon(at, obs, c.ra / 15, c.dec, 'normal').altitude }))
      .filter((x) => x.alt > 40)
      .sort((a, b) => b.alt - a.alt)
      .slice(0, 5);
    return {
      sunAlt,
      planets,
      moonH,
      moon: moonState(at),
      overhead,
      sunIn: sunConstellation(at),
      moonIn: moonConstellation(at, place.lat, place.lon),
      later: sunAlt < -6 ? planetsLaterThatNight(at, place.lat, place.lon) : [],
      night: nightAround(at, place.lat, place.lon),
    };
  }, [at, place.lat, place.lon]);
  const clock = (d: Date) => clockTime(d, locale, place.tz);
  const cons = constellations();
  const conLink = (abbr: string, name: string) => {
    const c = cons.find((x) => x.abbr === abbr);
    return c ? <Link to={constellationHref(c, locale)}>{constellationLabel(c.abbr, locale)}</Link> : <>{name}</>;
  };
  const label = valid ? longDate(new Date(`${date}T12:00:00Z`), locale, 'UTC') : '';
  const placeName = place.id === 'custom' ? place.name : cityName(place.name, locale);
  const dirShort = (az: number) => (locale === 'en' ? compass8(az) : dirAbbr(az, locale));
  const dirIn = (az: number) => (locale === 'en' ? compass8(az) : toward(az, locale));
  const link = (en: string) => alternates(en)[locale] ?? en;

  return (
    <div>
      <PageHeader
        crumbs={
          locale === 'en'
            ? [{ label: m.home, to: '/' }, { label: m.chartCrumb, to: '/sky-chart' }, { label: m.crumb }]
            : [{ label: m.home, to: `/${locale}` }, { label: m.crumb }]
        }
        title={m.title}
        lede={m.lede}
      />
      <PlacePicker place={place} setPlace={setPlace} now={at ?? new Date()} />
      <form className="mt-4 flex flex-wrap items-end gap-4" onSubmit={(e) => e.preventDefault()}>
        <div>
          <label htmlFor={dId} className="block text-sm font-medium">{m.dateLabel}</label>
          <input id={dId} type="date" min="1800-01-01" max="2100-12-31" value={date} onChange={(e) => set('d', e.target.value)} className="mt-1 rounded-lg border border-border bg-transparent px-3 py-2" />
        </div>
        <div>
          <label htmlFor={tId} className="block text-sm font-medium">{m.timeLabel}</label>
          <input id={tId} type="time" value={time} onChange={(e) => set('t', e.target.value)} className="mt-1 rounded-lg border border-border bg-transparent px-3 py-2" />
        </div>
      </form>
      <p className="mt-2 text-sm text-muted">{m.note}</p>

      <div aria-live="polite">
        {sky && at && (
          <>
            <section aria-labelledby="sum-heading" className="mt-8 border-l-4 border-trace bg-surface px-5 py-5">
              <h2 id="sum-heading" className="text-2xl">
                {m.heading(label, time, placeName)}
              </h2>
              <p className="mt-2">
                {sky.sunAlt > -6 ? m.twilight : ''}
                {m.moon(
                  phases[sky.moon.phaseName] ?? sky.moon.phaseName,
                  f.pct(sky.moon.illuminatedFraction),
                  sky.moonH.altitude > 0 ? m.moonUp(Math.round(sky.moonH.altitude), dirIn(sky.moonH.azimuth)) : m.moonDown,
                )}
              </p>
              <p className="mt-2">
                {sky.planets.length
                  ? m.planetsUp(listOf(sky.planets.map((p) => m.planetUp(bodyName(p.n, locale), dirShort(p.h.azimuth), Math.round(p.h.altitude))), locale))
                  : m.noPlanets}
              </p>
              {sky.later.length > 0 && (
                <p className="mt-2">{m.later(listOf(sky.later.map((p) => m.laterOne(bodyName(p.name, locale), clock(p.rises))), locale))}</p>
              )}
              {sky.overhead.length > 0 && (
                <p className="mt-2">
                  {m.overhead}{sky.overhead.map((o, i) => (
                    <span key={o.c.abbr}>{i ? ', ' : ''}<Link to={constellationHref(o.c, locale)}>{constellationLabel(o.c.abbr, locale)}</Link></span>
                  ))}.
                </p>
              )}
              <p className="mt-2">
                {m.sunMoonBefore}{conLink(sky.sunIn.abbr, sky.sunIn.name)}{m.sunMoonMiddle}{conLink(sky.moonIn.abbr, sky.moonIn.name)}{m.sunMoonAfter}
                {sky.sunAlt < -6 && sky.night.sunset && sky.night.sunrise ? m.night(clock(sky.night.sunset), clock(sky.night.sunrise)) : ''}
              </p>
              <p className="mt-4">
                <Link to={`/sky-chart?${place.id === 'custom' ? `lat=${place.lat}&lon=${place.lon}&name=${encodeURIComponent(place.name)}${place.tz ? `&tz=${encodeURIComponent(place.tz)}` : ''}` : `place=${encodeURIComponent(place.id)}`}&at=${encodeURIComponent(at.toISOString())}`} className="font-medium">{m.chartLink}</Link>
              </p>
            </section>
          </>
        )}
      </div>

      <section className="mt-12 max-w-prose">
        <h2 className="text-2xl">{m.movesHeading}</h2>
        <p className="mt-3">
          {m.moves}
          {m.movesLinkBefore}
          <Link to={link('/moon-phase-on-my-birthday')}>{m.movesLink}</Link>.
        </p>
        <h2 className="mt-8 text-2xl">{m.signHeading}</h2>
        <p className="mt-3">{m.sign}</p>
        <p className="mt-3 text-sm text-muted">{m.credit}</p>
      </section>
      {locale !== 'en' && <T07Faq heading={m.faqHeading} items={m.faq} />}
      <LocaleNote />
    </div>
  );
}
