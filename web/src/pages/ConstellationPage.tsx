import { useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import { PageHeader } from '../components/PageHeader';
import { usePageTitle } from '../hooks/usePageTitle';
import { FaqSection } from '../components/PageFaq';
import { constellationFaq } from '../lib/constellationFaq';
import { bestMonth, constellationBySlug, constellations, projector, visibleLatitudes, type Constellation } from '../lib/constellations';
import NotFound from './NotFound';
import { LocaleNote } from '../i18n/LocaleNote';
import { useI18n } from '../i18n/useLocale';
import { CONSTELLATION_MESSAGES } from '../i18n/messages/constellation';
import { conMonth, conName, conPath, conTitle } from '../i18n/constellationLocale';
import { PlacePicker, usePlace } from '../components/PlacePicker';
import { useNow } from '../hooks/useNow';
import { cityName } from '../i18n/places';
import { compass8 } from '../lib/moonTimes';
import { constellationTonight, deepSkyIn, dsoGear, hopAt, neighbours, ORIGIN, signpost, sizeRank, type Relative } from '../lib/constellationGuide';
import { tonightMoment } from '../lib/constellationsTonight';
import { constellationStory } from '../lib/constellationStories';
import { alternates } from '../i18n/twins';
import { dsoLocal, meaningSentence } from '../i18n/messages/constellationFaq';
import { starColour, starDistance } from '../lib/starFacts';
import { findingSteps } from '../lib/constellationFinding';

function Chart({ c, label }: { c: Constellation; label: string }) {
  // Fit the figure: scale so the farthest star of the stick figure lands near the edge.
  const pts = [...c.lines.flat(), ...c.stars.slice(0, 15).map((s) => [s.ra, s.dec] as [number, number])];
  // Centre on the figure itself: average the points as unit vectors, so RA wrap-around at 0h is handled.
  const D = Math.PI / 180;
  let vx = 0,
    vy = 0,
    vz = 0;
  for (const [ra, dec] of c.lines.length ? c.lines.flat() : pts) {
    vx += Math.cos(dec * D) * Math.cos(ra * D);
    vy += Math.cos(dec * D) * Math.sin(ra * D);
    vz += Math.sin(dec * D);
  }
  const cRa = (Math.atan2(vy, vx) / D + 360) % 360,
    cDec = Math.atan2(vz, Math.hypot(vx, vy)) / D;
  const unit = projector(cRa, cDec, 1);
  const r = Math.max(0.05, ...pts.map(([ra, dec]) => Math.hypot(unit(ra, dec).x, unit(ra, dec).y)));
  const p = projector(cRa, cDec, 140 / r);
  return (
    <svg viewBox="-160 -160 320 320" className="w-full max-w-md rounded-2xl bg-[#070b16]" role="img" aria-label={label}>
      {c.lines.map((l, i) => (
        <polyline
          key={i}
          points={l
            .map(([ra, dec]) => {
              const q = p(ra, dec);
              return `${q.x.toFixed(1)},${q.y.toFixed(1)}`;
            })
            .join(' ')}
          fill="none"
          stroke="#8fb3e8"
          strokeOpacity="0.6"
          strokeWidth="1.2"
        />
      ))}
      {c.stars.map((s, i) => {
        const q = p(s.ra, s.dec);
        if (!q.front || Math.abs(q.x) > 158 || Math.abs(q.y) > 158) return null;
        return <circle key={i} cx={q.x} cy={q.y} r={Math.max(0.8, 4.2 - s.mag * 0.75)} fill="#f6f3e8" />;
      })}
      {c.stars
        .filter((s) => s.name)
        .slice(0, 4)
        .map((s) => {
          const q = p(s.ra, s.dec);
          return (
            <text key={s.name} x={q.x + 6} y={q.y - 6} fill="#e6e9f2" fontSize="11">
              {s.name}
            </text>
          );
        })}
    </svg>
  );
}

export default function ConstellationPage() {
  const { slug = '' } = useParams();
  const c = constellationBySlug(slug);
  const { locale, f } = useI18n();
  const m = CONSTELLATION_MESSAGES[locale];
  usePageTitle(c ? (locale === 'en' ? `${c.latin} constellation: how to find it` : conTitle(c, locale)) : 'Constellation not found');
  const { place, setPlace } = usePlace();
  const nowMs = useNow(5 * 60_000);
  const tenMin = Math.floor(nowMs / 600_000);
  const here = useMemo(() => {
    if (!c) return null;
    const t = constellationTonight(c, place.lat, place.lon, new Date(tenMin * 600_000));
    const sp = signpost(c, constellations());
    // The hop is worked out for early in the night if both are up then, else for its best time in the dark.
    const times = [tonightMoment(place.lat, place.lon, new Date(tenMin * 600_000)).at, ...(t.bestDark ? [t.bestDark.time] : [])];
    let hop: { at: Date; star: { alt: number; az: number }; rel: Relative } | null = null;
    for (const at of sp && !sp.own ? times : []) {
      const h = hopAt(c, sp!, place.lat, place.lon, at);
      if (h) {
        hop = { at, ...h };
        break;
      }
    }
    return { t, sp, hop };
  }, [c, place.lat, place.lon, tenMin]);
  if (!c || !here) return <NotFound />;
  const name = conName(c, locale);
  const display = locale === 'en' ? c.latin : name;
  const month = conMonth(c, locale);
  const lat = (x: number) => `${Math.abs(Math.round(x))}° ${x >= 0 ? m.n : m.s}`;
  // Round first, so −0.01 shows as 0.0, not −0.0.
  const mag = (x: number) => (locale === 'en' ? (Math.round(x * 10) / 10 || 0).toFixed(1) : f.num(Math.round(x * 10) / 10 || 0, 1));
  const chart = alternates('/sky-chart')[locale] ?? '/sky-chart';
  const v = visibleLatitudes(c);
  const named = c.stars.filter((s) => s.name).slice(0, 8);
  const all = constellations();
  const i = all.findIndex((x) => x.abbr === c.abbr);
  const prev = all[(i + all.length - 1) % all.length]!,
    next = all[(i + 1) % all.length]!;
  const raH = c.ra / 15;
  const size = sizeRank(c.abbr);
  const origin = ORIGIN[c.abbr];
  const story = constellationStory(c.slug, locale);
  const near = neighbours(c.abbr)
    .map((a) => all.find((x) => x.abbr === a))
    .filter((x): x is (typeof all)[number] => !!x);
  const dso = deepSkyIn(c.abbr).slice(0, 12);
  const tz = place.tz ?? null;
  const time = (d: Date) => f.time(d, tz);
  const placeName = place.id === 'custom' ? place.name : cityName(place.name, locale);
  const where = (alt: number, az: number) => (alt >= 75 ? m.overhead : m.height(Math.round(alt), m.dirs[compass8(az)]));
  const { t, sp, hop } = here;
  // The famous ones start from the patterns people learn first (the Belt, the Dipper, the W); the rest from the nearest bright star.
  const steps = findingSteps(c.slug, locale);
  // Rise and set in the order they happen tonight.
  const events = [
    ...(t.rise ? [{ label: m.risesLabel, at: t.rise, text: time(t.rise) }] : []),
    // The highest point gets its own line unless it is also the best moment in the dark.
    ...(t.highest && t.highest.alt > 0 && !(t.bestDark && Math.abs(t.bestDark.time.getTime() - t.highest.time.getTime()) < 20 * 60e3) ? [{ label: m.highestLabel, at: t.highest.time, text: `${time(t.highest.time)}, ${where(t.highest.alt, t.highest.az)}` }] : []),
    ...(t.set ? [{ label: m.setsLabel, at: t.set, text: time(t.set) }] : []),
  ].sort((a, b) => a.at.getTime() - b.at.getTime());
  const fists = sp ? Math.max(1, Math.round(sp.sep / 5) / 2) : 1;

  return (
    <div>
      <PageHeader
        crumbs={[
          { label: m.home, to: locale === 'en' ? '/' : `/${locale}` },
          { label: m.crumb, to: m.base },
          { label: display },
        ]}
        title={locale === 'en' ? `${c.latin} constellation${c.english !== c.latin ? ` (the ${c.english})` : ''}` : m.heading(name, c.latin)}
        lede={locale === 'en' ? `Where to find ${c.latin} in the sky tonight, when it is best placed, its brightest stars and what else is in it.` : m.lede}
      />

      <div className="mt-8 grid items-start gap-8 md:grid-cols-[minmax(0,28rem)_1fr]">
        <Chart c={c} label={locale === 'en' ? `Star pattern of ${c.latin}, with north up.` : m.chartLabel(name)} />
        <section aria-labelledby="facts-heading">
          <h2 id="facts-heading" className="text-2xl">
            {m.glance}
          </h2>
          <dl className="mt-3 grid grid-cols-[11rem_minmax(0,1fr)] gap-y-2">
            {locale !== 'en' && (
              <>
                <dt className="text-muted">{m.latinName}</dt>
                <dd>{c.latin}</dd>
              </>
            )}
            <dt className="text-muted">{m.abbreviation}</dt>
            <dd>{c.abbr}</dd>
            <dt className="text-muted">{m.bestMonth}</dt>
            <dd>{month}</dd>
            <dt className="text-muted">{m.visibleFrom}</dt>
            <dd>{v.north >= 90 && v.south <= -90 ? m.everywhere : m.latRange(lat(v.north), lat(v.south))}</dd>
            <dt className="text-muted">{m.areaLabel}</dt>
            <dd>{m.areaValue(f.int(Math.round(size.area)), size.rank)}</dd>
            <dt className="text-muted">{m.position}</dt>
            <dd>
              RA {Math.floor(raH)}h {Math.round((raH % 1) * 60)}m, Dec {c.dec > 0 ? '+' : ''}
              {Math.round(c.dec)}°
            </dd>
            <dt className="text-muted">{m.stars}</dt>
            <dd>{c.stars.length}</dd>
            {near.length > 0 && (
              <>
                <dt className="text-muted">{m.bordering}</dt>
                <dd>
                  {near.map((x, k) => (
                    <span key={x.abbr}>
                      {k > 0 && ', '}
                      <Link to={conPath(x.slug, locale)}>{locale === 'en' ? x.latin : conName(x, locale)}</Link>
                    </span>
                  ))}
                </dd>
              </>
            )}
          </dl>
          {origin && (
            <>
              <h3 className="mt-6 text-xl">{m.originLabel}</h3>
              <p className="mt-2">
                {locale === 'en' ? (c.english !== c.latin ? `The name means “the ${c.english}”. ` : '') : meaningSentence(c, locale)}
                {m.origins[origin]}
              </p>
            </>
          )}
        </section>
      </div>

      <section aria-labelledby="here-heading" className="mt-12">
        <h2 id="here-heading" className="text-2xl">
          {m.hereHeading(placeName)}
        </h2>
        <div className="mt-3">
          <PlacePicker place={place} setPlace={setPlace} now={new Date(nowMs)} />
        </div>
        <div id="con-tonight" aria-live="polite" className="mt-4 max-w-prose">
          <p>
            {t.reach === 'never'
              ? m.reachNever(lat(place.lat >= 0 ? 90 + c.decMax : -90 + c.decMin), place.lat >= 0 ? 'south' : 'north')
              : t.reach === 'part'
                ? m.reachPart(place.lat > 90 + c.decMin ? 'south' : 'north')
                : t.circumpolar
                  ? m.circumpolarNote
                  : m.reachWhole}
            {t.reach === 'part' && t.circumpolar && ` ${m.circumpolarNote}`}
          </p>
          {t.reach !== 'never' && !t.centreNeverRises && (
            <dl className="mt-3 grid grid-cols-[11rem_minmax(0,1fr)] gap-y-2">
              {events.map((e) => (
                <div key={e.label} className="contents">
                  <dt className="text-muted">{e.label}</dt>
                  <dd className="tabular-nums">{e.text}</dd>
                </div>
              ))}
              <dt className="text-muted">{m.bestDarkLabel}</dt>
              <dd className="tabular-nums">
                {t.bestDark ? `${time(t.bestDark.time)}, ${where(t.bestDark.alt, t.bestDark.az)}` : t.dark ? m.notInDark(month) : m.noDark}
              </dd>
            </dl>
          )}
          {t.reach !== 'never' && <p className="mt-3 text-sm text-muted">{m.centreNote}</p>}
        </div>
      </section>

      <section aria-labelledby="finding-heading" className="mt-12 max-w-prose">
        <h2 id="finding-heading" className="text-2xl">
          {locale === 'en' ? `How to find ${c.latin}` : m.findingHeading}
        </h2>
        {steps ? (
          <p className="mt-3">{steps}</p>
        ) : sp && (
          <p className="mt-3">
            {sp.own ? m.hopOwn(sp.name, mag(sp.mag)) : m.hopFrom(sp.name, f.int(Math.round(sp.sep)), f.num(fists, fists % 1 ? 1 : 0))}
            {hop && ` ${m.hopTonight(time(hop.at), sp.name, Math.round(hop.star.alt), m.dirs[compass8(hop.star.az)], hop.rel)}`}
          </p>
        )}
        <p className="mt-3">
          {locale === 'en'
            ? `${c.latin} is best seen on ${bestMonth(c.ra)} evenings, when it is highest in the sky around 9 pm${c.dec > 30 ? ', high in the north for northern observers' : c.dec < -30 ? ', low in the south or out of sight from much of the northern hemisphere' : ''}. It rises about four minutes earlier each night, so a month later it is in the same place two hours earlier. Use the`
            : m.finding(month, c.dec > 30 ? 'north' : c.dec < -30 ? 'south' : null)}{' '}
          <Link to={chart}>{m.chartLink}</Link>
          {m.inEnglish} {m.findingEnd}
        </p>
      </section>

      {story && (
        <section aria-labelledby="story-heading" className="mt-12 max-w-prose">
          <h2 id="story-heading" className="text-2xl">
            {m.storyHeading}
          </h2>
          <p className="mt-3">{story}</p>
        </section>
      )}

      <section className="mt-12">
        <h2 id="stars-heading" className="text-2xl">
          {m.brightest}
        </h2>
        {named.length > 0 ? (
          <>
            <div className="mt-3 overflow-x-auto" role="region" aria-labelledby="stars-heading" tabIndex={0}>
              <table className="w-full min-w-[32rem] text-left">
                <caption className="sr-only">{m.starsCaption(display)}</caption>
                <thead className="text-sm text-muted">
                  <tr>
                    <th scope="col" className="py-2 pr-3 font-medium">{m.colStar}</th>
                    <th scope="col" className="py-2 pr-3 font-medium">{m.colMag}</th>
                    <th scope="col" className="py-2 pr-3 font-medium">{m.colColour}</th>
                    <th scope="col" className="py-2 font-medium">{m.colDistance}</th>
                  </tr>
                </thead>
                <tbody>
                  {named.map((s) => {
                    const d = starDistance(s.name!, c.abbr);
                    return (
                      <tr key={s.name} className="border-t border-border">
                        <th scope="row" className="py-2 pr-3 font-medium">{s.name}</th>
                        <td className="py-2 pr-3 tabular-nums">{mag(s.mag)}</td>
                        <td className="py-2 pr-3">{m.colours[starColour(s.bv)]}</td>
                        <td className="py-2 tabular-nums">{d ? m.lightYears(d.ly < 20 ? f.num(d.ly, 1) : f.int(d.ly), d.about) : '—'}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <p className="mt-3 max-w-prose text-sm text-muted">{m.starsNote}</p>
          </>
        ) : (
          <p className="mt-3 max-w-prose">{m.noNamed(c.stars[0] ? mag(c.stars[0].mag) : null, c.stars.length)}</p>
        )}
      </section>

      {dso.length > 0 && (
        <section className="mt-12">
          <h2 id="dso-heading" className="text-2xl">
            {m.dsoHeading}
          </h2>
          <p className="mt-2 max-w-prose text-muted">{m.dsoLede}</p>
          <div className="mt-3 overflow-x-auto" role="region" aria-labelledby="dso-heading" tabIndex={0}>
            <table className="w-full min-w-[36rem] text-left">
              <caption className="sr-only">{m.dsoCaption(display)}</caption>
              <thead className="text-sm text-muted">
                <tr>
                  <th scope="col" className="py-2 pr-3 font-medium">{m.colObject}</th>
                  <th scope="col" className="py-2 pr-3 font-medium">{m.colType}</th>
                  <th scope="col" className="py-2 pr-3 font-medium">{m.colMag}</th>
                  <th scope="col" className="py-2 font-medium">{m.colNeed}</th>
                </tr>
              </thead>
              <tbody>
                {dso.map((d) => {
                  // Other languages show the object's usual local name, or only its catalogue label.
                  const shown = locale === 'en' ? d : dsoLocal(d, locale);
                  return (
                    <tr key={d.label} className="border-t border-border">
                      <th scope="row" className="py-2 pr-3 font-normal">
                        <span className="font-medium">{shown.label}</span>
                        {shown.name ? ` ${shown.name}` : ''}
                        {d.also && <span className="block text-sm text-muted">{d.also}</span>}
                      </th>
                      <td className="py-2 pr-3">{m.dsoTypes[d.type]}</td>
                      <td className="py-2 pr-3 tabular-nums">{d.mag !== null ? mag(d.mag) : '—'}</td>
                      <td className="py-2">{m.gear[dsoGear(d.mag)]}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <p className="mt-3">
            <Link to="/deep-sky-tonight">{m.dsoMore}</Link>
            {m.inEnglish}
          </p>
        </section>
      )}

      <section className="mt-12 max-w-prose">
        <nav aria-label={m.others} className="flex flex-wrap justify-between gap-3">
          <Link to={conPath(prev.slug, locale)}>← {locale === 'en' ? prev.latin : conName(prev, locale)}</Link>
          <Link to={m.base}>{m.allLink}</Link>
          <Link to={conPath(next.slug, locale)}>{locale === 'en' ? next.latin : conName(next, locale)} →</Link>
        </nav>
        <p className="mt-6 text-sm text-muted">
          {m.credit}
        </p>
      </section>
      <LocaleNote />
      <FaqSection items={constellationFaq(c, locale)} />
    </div>
  );
}
