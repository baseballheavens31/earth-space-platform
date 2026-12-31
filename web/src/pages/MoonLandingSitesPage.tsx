import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { PageHeader } from '../components/PageHeader';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { FAR_SIDE, nextLunarEvent, nightPath, SITES, sunUpAt } from '../lib/landingSites';

const when = new Intl.DateTimeFormat('en-US', { weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
const dayOnly = new Intl.DateTimeFormat('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
const coord = (lat: number, lon: number) => `${Math.abs(lat).toFixed(1)}° ${lat >= 0 ? 'N' : 'S'}, ${Math.abs(lon).toFixed(1)}° ${lon >= 0 ? 'E' : 'W'}`;

export default function MoonLandingSitesPage() {
  usePageTitle('Moon landing sites map: Apollo and every lander');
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
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Moon calendar', to: '/moon-calendar' }, { label: 'Moon landing sites' }]}
        title="Moon landing sites"
        lede="Where every crewed Apollo mission and the robotic landers that came before and after touched down on the side of the Moon that faces us."
      />

      <div className="mt-8 grid items-start gap-8 md:grid-cols-[minmax(0,24rem)_1fr]">
        <svg viewBox={`${-R - 10} ${-R - 10} ${2 * R + 20} ${2 * R + 20}`} className="w-full" role="img" aria-label="The near side of the Moon with landing sites marked and the part in darkness now shaded; north is up.">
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
          <text x="0" y={-R + 14} textAnchor="middle" fill="#3b3a36" fontSize="11">N</text>
        </svg>
        <div>
          <label htmlFor="site-pick" className="block text-sm font-medium">Choose a landing</label>
          <select id="site-pick" value={sel} onChange={(e) => setSel(Number(e.target.value))} className="mt-1 w-full rounded-lg border border-border bg-transparent px-3 py-2">
            {SITES.map((x, i) => (
              <option key={x.name} value={i}>{x.name} ({x.year})</option>
            ))}
          </select>
          <section aria-live="polite" className="mt-4 border-l-4 bg-surface px-5 py-4" style={{ borderColor: s.crew ? '#c0271a' : '#1f6fb2' }}>
            <h2 className="text-2xl">{s.name}, {s.year}</h2>
            <p className="mt-1">{s.who}. {s.note}.</p>
            <p className="mt-2 text-sm text-muted">{coord(s.lat, s.lon)}</p>
            <p className="mt-3" data-testid="site-sun">
              {sl.up
                ? `The Sun is up at the site now; it sets there ${when.format(sl.set)}.`
                : `It is night at the site now; the Sun rises there ${when.format(sl.rise)}.`}
            </p>
            <p className="mt-1 text-sm">
              {sl.up && sl.set.getTime() - now > 12.8 * 86_400_000
                ? 'Sunrise reached it in the last day or so: tonight and tomorrow are good nights to find the area with binoculars or a small telescope, while shadows are long.'
                : `Best time to find the area with binoculars or a small telescope: the evening of ${dayOnly.format(sl.rise)} and the night or two after, while the line of sunrise is close by and shadows are long.`}
            </p>
          </section>
          <p className="mt-3 text-sm"><span className="mr-1 inline-block h-3 w-3 rounded-full bg-[#c0271a] align-middle" aria-hidden="true" /> Crewed <span className="ml-4 mr-1 inline-block h-3 w-3 rounded-full bg-[#1f6fb2] align-middle" aria-hidden="true" /> Robotic <span className="ml-4 mr-1 inline-block h-3 w-3 rounded-sm bg-[#1c1d22] align-middle" aria-hidden="true" /> Night on the Moon now</p>
        </div>
      </div>

      <section aria-labelledby="all-heading" className="mt-12">
        <h2 id="all-heading" className="text-2xl">Every landing, oldest first</h2>
        <p className="mt-2 max-w-prose text-sm text-muted">
          {SITES.length} soft landings on the near side, {SITES.filter((x) => x.crew).length} of them with crews. Times are in your time zone; a day on the Moon
          lasts about two weeks, so sunrise reaches each site once a month.
        </p>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[40rem] text-left text-sm">
            <caption className="sr-only">Moon landings with year, country, coordinates and sunlight at each site now</caption>
            <thead>
              <tr className="border-b border-border">
                <th scope="col" className="py-2 pr-4">Mission</th>
                <th scope="col" className="py-2 pr-4">Year</th>
                <th scope="col" className="py-2 pr-4">Who</th>
                <th scope="col" className="py-2 pr-4">Where</th>
                <th scope="col" className="py-2 pr-4">At the site now</th>
                <th scope="col" className="py-2">Next sunrise there</th>
              </tr>
            </thead>
            <tbody>
              {SITES.map((x, i) => (
                <tr key={x.name} className="border-b border-border align-top">
                  <th scope="row" className="py-2 pr-4 font-medium">
                    <button type="button" onClick={() => setSel(i)} className="text-left underline decoration-dotted underline-offset-2 hover:text-accent" aria-label={`Show ${x.name} on the map`}>
                      {x.name}
                    </button>
                    {x.crew && <span className="ml-1 text-xs text-muted">(crewed)</span>}
                    <span className="block text-xs font-normal text-muted">{x.note}</span>
                  </th>
                  <td className="py-2 pr-4">{x.year}</td>
                  <td className="py-2 pr-4">{x.who}</td>
                  <td className="py-2 pr-4 tabular-nums">{coord(x.lat, x.lon)}</td>
                  <td className="py-2 pr-4">{light[i]!.up ? 'Day' : 'Night'}</td>
                  <td className="py-2 tabular-nums">{when.format(light[i]!.rise)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <h3 className="mt-8 text-xl">On the far side</h3>
        <ul className="mt-2 max-w-prose list-disc pl-5">
          {FAR_SIDE.map((x) => (
            <li key={x.name}>
              {x.name} ({x.who}, {x.year}), {coord(x.lat, x.lon)}: {x.note}.
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-12 max-w-prose">
        <h2 className="text-2xl">Can you see them from Earth?</h2>
        <p className="mt-3">
          No telescope on Earth can see the landers or flags: the biggest Apollo leftovers are a few metres across, and the Moon is 239,000 miles away. NASA’s Lunar
          Reconnaissance Orbiter has photographed every Apollo site from orbit, showing the descent stages and the astronauts’ footpaths. With binoculars you can
          find the Sea of Tranquility, the dark patch where Apollo 11 landed, on the Moon’s right side.
        </p>
        <p className="mt-3">
          The area around a site is easiest to pick out when the line between day and night on the Moon is close to it, because low sunlight throws long
          shadows; at full Moon everything looks flat. For the Apollo sites that means from about five days after new Moon (Apollo 17 and 11) to about nine
          days after (Apollo 14 and 12). See the Moon tonight on the <Link to="/moon-calendar">moon calendar</Link>, which craters are on the line tonight on
          the <Link to="/moon-map-tonight">Moon map tonight</Link>, and its distance on <Link to="/moon-distance">moon distance</Link>.
        </p>
        <p className="mt-3 text-sm text-muted">Coordinates rounded from NASA, CNSA, ISRO, JAXA and company mission reports. Sunrise and sunset are worked out from the Moon’s phase with
          astronomy-engine; the Moon’s slight wobble (libration) can move them by up to about a day, and the map ignores it. Failed and crashed landers are not listed.</p>
      </section>
    </div>
  );
}
