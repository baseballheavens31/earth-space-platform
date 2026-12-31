import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import * as A from 'astronomy-engine';
import { PageHeader } from '../components/PageHeader';
import { PlacePicker, usePlace } from '../components/PlacePicker';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { bestMonth, constellations, LATIN } from '../lib/constellations';
import { tonightMoment } from '../lib/constellationsTonight';
import { compass8 } from '../lib/batch12';
import { brightestStars, skyReach, starTonight, type CatalogueStar } from '../lib/starsFromHere';
import sky from '../data/sky.json';

// Distances in light years, rounded from Hipparcos and Gaia measurements; "about" where estimates disagree.
const DIST: Record<string, [number, boolean]> = {
  Sirius: [8.6, false], Canopus: [310, true], Arcturus: [37, false], Vega: [25, false], Capella: [43, false], Rigel: [860, true],
  Procyon: [11.5, false], Achernar: [139, false], Betelgeuse: [550, true], Hadar: [390, true], Altair: [16.7, false], Acrux: [320, true],
  Aldebaran: [65, false], Antares: [550, true], Spica: [250, true], Pollux: [34, false], Fomalhaut: [25, false], Deneb: [2600, true],
  Mimosa: [280, true], Regulus: [79, false], Adhara: [430, true], Castor: [51, false], Shaula: [570, true], Gacrux: [88, false],
  Bellatrix: [250, true], Elnath: [134, false], Miaplacidus: [113, false], Alnilam: [1300, true], 'Rigil Kentaurus': [4.4, false], Polaris: [430, true],
};

// How to find each one, from patterns most people can pick out.
const FIND: Record<string, string> = {
  Sirius: 'Follow the three stars of Orion’s belt down and to the left (up and to the right from the Southern Hemisphere).',
  Canopus: 'Far below Sirius. It is only seen from south of about 37° north: low in the south from the southern United States, high from the Southern Hemisphere.',
  'Rigil Kentaurus': 'The brighter of the two “pointer” stars that lead to the Southern Cross.',
  Arcturus: 'Follow the curve of the Big Dipper’s handle away from the bowl: “arc to Arcturus”.',
  Vega: 'The brightest corner of the Summer Triangle, nearly overhead on summer evenings in the north.',
  Capella: 'Nearly overhead on winter evenings in the north, high above Orion.',
  Rigel: 'Orion’s bright blue-white foot, opposite the red shoulder Betelgeuse.',
  Procyon: 'East of Orion; with Sirius and Betelgeuse it makes the Winter Triangle.',
  Achernar: 'Alone in the far southern sky, at the end of the long river Eridanus.',
  Betelgeuse: 'Orion’s orange-red shoulder, above the belt on the left (as seen from the north).',
  Hadar: 'The fainter pointer star, next to Alpha Centauri.',
  Altair: 'The southern corner of the Summer Triangle, with a fainter star on each side.',
  Acrux: 'The foot of the Southern Cross, the end nearest the south pole of the sky.',
  Aldebaran: 'Follow Orion’s belt up and to the right to this orange eye of Taurus.',
  Spica: 'Keep going past Arcturus along the same curve: “speed on to Spica”.',
  Antares: 'The red heart of Scorpius, low in the south on summer evenings in the north.',
  Pollux: 'The brighter, orange one of the two Gemini twins, up and to the left of Orion.',
  Fomalhaut: 'The only bright star low in the south on autumn evenings in the north.',
  Mimosa: 'The eastern arm of the Southern Cross.',
  Deneb: 'The faintest corner of the Summer Triangle, at the top of the Northern Cross.',
  Regulus: 'The bottom of the backward question mark that marks the Lion’s head.',
  Adhara: 'Below and a little left of Sirius, as seen from the north.',
  Castor: 'The whiter twin beside Pollux; a small telescope splits it in two.',
  Gacrux: 'The top of the Southern Cross, a cool red giant.',
  Shaula: 'The bright end of the curling tail of Scorpius, its sting.',
};

// What a B−V colour index means to the eye.
const color = (bv: number) => (bv < 0 ? 'blue-white' : bv < 0.3 ? 'white' : bv < 0.6 ? 'yellow-white' : bv < 1.0 ? 'yellow' : bv < 1.4 ? 'orange' : 'red-orange');
const dot = (bv: number) => (bv < 0 ? '#a9c4ff' : bv < 0.3 ? '#e8efff' : bv < 0.6 ? '#fff6e0' : bv < 1.0 ? '#ffe6a8' : bv < 1.4 ? '#ffc27a' : '#ff9a5c');
const TOP = brightestStars((sky as unknown as { stars: CatalogueStar[] }).stars);

export default function BrightestStarsPage() {
  usePageTitle('The brightest stars in the night sky');
  const cons = constellations();
  const { place, setPlace } = usePlace();
  const nowMs = useNow(5 * 60_000);
  const tenMin = Math.floor(nowMs / 600_000);
  const tz = place.tz ?? undefined;
  const time = new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit', timeZone: tz });

  const here = useMemo(() => {
    const t = tonightMoment(place.lat, place.lon, new Date(tenMin * 600_000));
    return {
      t,
      stars: TOP.map((s) => ({ s, reach: skyReach(s.dec, place.lat), tonight: starTonight(s.ra, s.dec, place.lat, place.lon, t.at) })),
    };
  }, [place.lat, place.lon, tenMin]);
  const never = here.stars.filter((x) => x.reach.reach === 'never');
  const upNow = here.stars.filter((x) => x.reach.reach !== 'never' && x.tonight.alt > 5);
  const when = here.t.now ? 'now' : `at ${time.format(here.t.at)} tonight`;

  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Constellations', to: '/constellations' }, { label: 'Brightest stars' }]}
        title="The brightest stars in the night sky"
        lede="The 25 brightest stars you can see, in order: how bright, what colour, how far away, which constellation to find each in, how to spot it, and whether it is up tonight where you are."
      />
      <p className="mt-6 max-w-prose">
        <strong>Sirius</strong> is the brightest star in the night sky, almost twice as bright as the next, Canopus. Third is Alpha Centauri, then Arcturus, the
        brightest star in the northern half of the sky.
      </p>

      <PlacePicker place={place} setPlace={setPlace} now={here.t.at} />
      <section aria-labelledby="here-heading" aria-live="polite" className="mt-6 border-l-4 border-trace bg-surface px-5 py-5">
        <h2 id="here-heading" className="text-2xl">
          From {place.name}: {upNow.length} of the 25 {upNow.length === 1 ? 'is' : 'are'} up {when}
        </h2>
        <p className="mt-2">
          {upNow.length ? `Up ${when}: ${upNow.map((x) => `${x.s.name} (${compass8(x.tonight.az)})`).join(', ')}.` : `None of them is well up ${when}.`}
        </p>
        <p className="mt-2">
          {never.length
            ? `${25 - never.length} of the 25 can be seen from here at some time of year. ${never.length === 1 ? 'One never rises' : `${never.length} never rise`} this far ${place.lat >= 0 ? 'north' : 'south'}: ${never.map((x) => x.s.name).join(', ')}.`
            : 'All 25 rise above the horizon here at some time of year.'}
        </p>
      </section>

      <ol className="mt-8 max-w-3xl list-none p-0">
        {here.stars.map(({ s, reach, tonight }, i) => {
          const abbr = A.Constellation(s.ra / 15, s.dec).symbol;
          const c = cons.find((x) => x.abbr === abbr);
          const d = DIST[s.key];
          const find = FIND[s.key];
          let local: string;
          if (reach.reach === 'never') local = `Never rises from ${place.name}.`;
          else if (tonight.alt > 5) local = `Up ${when}, ${Math.round(tonight.alt)}° high in the ${compass8(tonight.az)}.`;
          else if (tonight.alt > 0) local = `Just above the ${compass8(tonight.az)} horizon ${when}.`;
          else if (tonight.rises) local = `Below the horizon ${when}; rises at ${time.format(tonight.rises)}.`;
          else local = `Not up tonight; best on ${bestMonth(s.ra)} evenings.`;
          if (reach.reach === 'always') local += ' It never sets from here.';
          else if (reach.reach === 'rises' && reach.maxAlt < 15) local += ` It only reaches ${Math.round(reach.maxAlt)}° above the horizon here.`;
          return (
            <li key={s.key} className="grid grid-cols-[2.5rem_1.5rem_minmax(0,1fr)] items-start gap-3 border-t border-border py-3">
              <span className="font-display text-2xl text-muted">{i + 1}</span>
              <span className="mt-1.5 inline-block h-4 w-4 rounded-full" style={{ background: dot(s.bv), boxShadow: `0 0 8px ${dot(s.bv)}` }} aria-hidden="true" />
              <span>
                <span className="font-medium">{s.name}</span> <span className="text-muted">in {c ? <Link to={`/constellations/${c.slug}`}>{c.latin}</Link> : LATIN[abbr] ?? abbr}</span>
                <span className="block text-sm">
                  Magnitude {s.mag.toFixed(2)}, {color(s.bv)}
                  {d ? `, ${d[1] ? 'about ' : ''}${d[0] < 20 ? d[0] : Math.round(d[0]).toLocaleString('en-US')} light years away` : ''}.
                </span>
                {find && <span className="block text-sm">{find}</span>}
                <span className="block text-sm text-muted">{local}</span>
              </span>
            </li>
          );
        })}
      </ol>

      <section className="mt-12 max-w-prose">
        <h2 className="text-2xl">Bright is not the same as close</h2>
        <p className="mt-3">
          A star’s brightness in our sky depends on how much light it gives off and how far away it is. Sirius is bright mainly because it is close, under nine light
          years. Rigel and Deneb are hundreds or thousands of light years away and look bright because they are tens of thousands of times more luminous than the
          Sun. The planets Venus and Jupiter, and often Mars, outshine every star.
        </p>
        <p className="mt-3">
          Magnitudes run backwards: lower is brighter, and each step is about 2.5 times. Colour shows temperature: blue-white stars are hottest, red-orange coolest.
          See which are closest on <Link to="/nearest-stars">the nearest stars</Link>, and the whole sky from your place on the <Link to="/sky-chart">star chart</Link>.
        </p>
        <p className="mt-3 text-sm text-muted">
          Brightness and colour from the d3-celestial catalogue (BSD-3); distances rounded from Hipparcos and Gaia. Alpha Centauri counts once, with the combined
          light of its two bright stars, Rigil Kentaurus and Toliman, which look like one point to the eye. Positions for your place are computed in your browser
          with astronomy-engine; “tonight” means now if it is dark, otherwise 90 minutes after sunset, and “up” means at least 5° above the horizon.
        </p>
      </section>
    </div>
  );
}
