import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import * as A from 'astronomy-engine';
import { PageHeader } from '../components/PageHeader';
import { PlacePicker, usePlace } from '../components/PlacePicker';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { bestMonth, bestMonthIndex, constellations, LATIN } from '../lib/constellations';
import { tonightMoment } from '../lib/constellationsTonight';
import { compass8 } from '../lib/batch12';
import { brightestStars, skyReach, starTonight, type CatalogueStar } from '../lib/starsFromHere';
import sky from '../data/sky.json';
import { STAR_DISTANCES } from '../lib/starFacts';
import { richText } from '../components/PageFaq';
import { conName, conPath } from '../i18n/constellationLocale';
import { LocaleNote } from '../i18n/LocaleNote';
import { LOCALES } from '../i18n/locales';
import { BRIGHTEST_STARS_MESSAGES, type StarColour } from '../i18n/messages/brightestStars';
import { directionWord, inDirection } from '../i18n/messages/skyDirections';
import { cityName } from '../i18n/places';
import { useI18n } from '../i18n/useLocale';

// Distances in light years, rounded from Hipparcos and Gaia measurements; "about" where estimates disagree.
const DIST = STAR_DISTANCES;

// What a B−V colour index means to the eye: 0 blue-white, 1 white, 2 yellow-white, 3 yellow, 4 orange, 5 red-orange.
const color = (bv: number): StarColour => (bv < 0 ? 0 : bv < 0.3 ? 1 : bv < 0.6 ? 2 : bv < 1.0 ? 3 : bv < 1.4 ? 4 : 5);
const dot = (bv: number) => (bv < 0 ? '#a9c4ff' : bv < 0.3 ? '#e8efff' : bv < 0.6 ? '#fff6e0' : bv < 1.0 ? '#ffe6a8' : bv < 1.4 ? '#ffc27a' : '#ff9a5c');
const TOP = brightestStars((sky as unknown as { stars: CatalogueStar[] }).stars);

export default function BrightestStarsPage() {
  const { locale, f } = useI18n();
  const m = BRIGHTEST_STARS_MESSAGES[locale];
  const en = locale === 'en';
  usePageTitle(m.metaTitle);
  const starName = (name: string) => m.names[name] ?? name;
  const cons = constellations();
  const { place, setPlace } = usePlace();
  const nowMs = useNow(5 * 60_000);
  const tenMin = Math.floor(nowMs / 600_000);
  const tz = place.tz ?? undefined;
  const time = { format: (d: Date) => (en ? new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit', timeZone: tz }).format(d) : f.time(d, tz)) };
  const placeName = place.id === 'custom' ? place.name : cityName(place.name, locale);
  const dirIn = (az: number) => (en ? compass8(az) : inDirection(locale, az));
  const month = (ra: number) =>
    en ? bestMonth(ra) : new Intl.DateTimeFormat(LOCALES[locale].intl, { month: 'long', timeZone: 'UTC' }).format(Date.UTC(2001, bestMonthIndex(ra), 15));

  const here = useMemo(() => {
    const t = tonightMoment(place.lat, place.lon, new Date(tenMin * 600_000));
    return {
      t,
      stars: TOP.map((s) => ({ s, reach: skyReach(s.dec, place.lat), tonight: starTonight(s.ra, s.dec, place.lat, place.lon, t.at) })),
    };
  }, [place.lat, place.lon, tenMin]);
  const never = here.stars.filter((x) => x.reach.reach === 'never');
  const upNow = here.stars.filter((x) => x.reach.reach !== 'never' && x.tonight.alt > 5);
  const when = m.when(here.t.now, time.format(here.t.at));

  return (
    <div>
      <PageHeader
        crumbs={[
          { label: m.home, to: en ? '/' : `/${locale}` },
          { label: m.crumbParent, to: conPath('', locale).replace(/\/$/, '') },
          { label: m.crumb },
        ]}
        title={m.title}
        lede={m.lede}
      />
      <p className="mt-6 max-w-prose">
        <strong>{m.intro[0]}</strong>
        {m.intro[1]}
      </p>

      <PlacePicker place={place} setPlace={setPlace} now={here.t.at} />
      <section aria-labelledby="here-heading" aria-live="polite" className="mt-6 border-l-4 border-trace bg-surface px-5 py-5">
        <h2 id="here-heading" className="text-2xl">
          {m.hereHeading({ place: placeName, up: upNow.length, when })}
        </h2>
        <p className="mt-2">
          {upNow.length
            ? m.upList(when, upNow.map((x) => `${starName(x.s.name)} (${en ? compass8(x.tonight.az) : directionWord(locale, x.tonight.az)})`).join(', '))
            : m.noneUp(when)}
        </p>
        <p className="mt-2">
          {never.length ? m.neverRise(25 - never.length, never.length, place.lat >= 0, never.map((x) => starName(x.s.name)).join(', ')) : m.allRise}
        </p>
      </section>

      <ol className="mt-8 max-w-3xl list-none p-0">
        {here.stars.map(({ s, reach, tonight }, i) => {
          const abbr = A.Constellation(s.ra / 15, s.dec).symbol;
          const c = cons.find((x) => x.abbr === abbr);
          const d = DIST[s.key];
          const find = m.find[s.key];
          let local: string;
          if (reach.reach === 'never') local = m.local({ kind: 'never', place: placeName });
          else if (tonight.alt > 5) local = m.local({ kind: 'up', when, alt: f.int(tonight.alt), dir: dirIn(tonight.az) });
          else if (tonight.alt > 0) local = m.local({ kind: 'low', when, dir: dirIn(tonight.az) });
          else if (tonight.rises) local = m.local({ kind: 'below', when, rises: time.format(tonight.rises) });
          else local = m.local({ kind: 'notTonight', month: month(s.ra) });
          if (reach.reach === 'always') local += m.neverSets;
          else if (reach.reach === 'rises' && reach.maxAlt < 15) local += m.onlyReaches(f.int(reach.maxAlt));
          return (
            <li key={s.key} className="grid grid-cols-[2.5rem_1.5rem_minmax(0,1fr)] items-start gap-3 border-t border-border py-3">
              <span className="font-display text-2xl text-muted">{i + 1}</span>
              <span className="mt-1.5 inline-block h-4 w-4 rounded-full" style={{ background: dot(s.bv), boxShadow: `0 0 8px ${dot(s.bv)}` }} aria-hidden="true" />
              <span>
                <span className="font-medium">{starName(s.name)}</span>{' '}
                <span className="text-muted">
                  {m.inConstellation} {c ? <Link to={conPath(c.slug, locale)}>{en ? c.latin : conName(c, locale)}</Link> : LATIN[abbr] ?? abbr}
                </span>
                <span className="block text-sm">
                  {m.line(
                    en ? s.mag.toFixed(2) : f.num(s.mag, 2),
                    color(s.bv),
                    d ? { ly: en ? (d[0] < 20 ? String(d[0]) : f.int(d[0])) : d[0] < 20 ? f.num(d[0], d[0] % 1 ? 1 : 0) : f.int(d[0]), about: d[1] } : null,
                  )}
                </span>
                {find && <span className="block text-sm">{find}</span>}
                <span className="block text-sm text-muted">{local}</span>
              </span>
            </li>
          );
        })}
      </ol>

      <section className="mt-12 max-w-prose">
        <h2 className="text-2xl">{m.closeHeading}</h2>
        {m.close.map((t) => (
          <p key={t.slice(0, 24)} className="mt-3">
            {richText(t)}
          </p>
        ))}
        <p className="mt-3 text-sm text-muted">{m.credit}</p>
      </section>
      <LocaleNote />
    </div>
  );
}
