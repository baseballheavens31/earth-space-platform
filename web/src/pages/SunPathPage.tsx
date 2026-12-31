import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { PageHeader } from '../components/PageHeader';
import { PlacePicker, usePlace } from '../components/PlacePicker';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { noonAltitude, panelTilt, sunAt } from '../lib/batch5';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** The Sun's track across the sky on one date, as (azimuth, altitude) every 10 minutes while it is up. */
function track(lat: number, lon: number, dateUtcMidnight: number, lonOffsetMs: number): [number, number][] {
  const pts: [number, number][] = [];
  for (let m = 0; m < 1440; m += 10) {
    const s = sunAt(lat, lon, new Date(dateUtcMidnight - lonOffsetMs + m * 60_000));
    if (s.alt > -1) pts.push([s.az, Math.max(0, s.alt)]);
  }
  return pts;
}

export default function SunPathPage() {
  usePageTitle('Sun path chart and solar panel angle for your location');
  const nowMs = useNow(30 * 60_000);
  const now = useMemo(() => new Date(nowMs), [nowMs]);
  const { place, setPlace } = usePlace();
  const y = now.getUTCFullYear();
  // Shift by longitude so each day's track covers local daytime.
  const lonOffset = (place.lon / 15) * 3_600_000;
  // North of the equator the noon Sun is in the south, so the chart is centred on south.
  const south = place.lat >= 0;
  const days = useMemo(
    () => [
      { label: 'June solstice', d: Date.UTC(y, 5, 21), color: '#e0a63a' },
      { label: 'Equinoxes', d: Date.UTC(y, 2, 20), color: '#5aa469' },
      { label: 'December solstice', d: Date.UTC(y, 11, 21), color: '#4f6fd8' },
      { label: 'Today', d: Date.UTC(y, now.getUTCMonth(), now.getUTCDate()), color: '#c0271a' },
    ].map((x) => ({ ...x, pts: track(place.lat, place.lon, x.d, lonOffset) })),
    [place.lat, place.lon, y, now, lonOffset],
  );
  const W = 720, H = 300;
  // Centre the chart on the direction the Sun is at noon: south in the north, north in the south.
  const centre = south ? 180 : 0;
  const x = (az: number) => (((az - centre + 540) % 360) / 360) * W;
  const yy = (alt: number) => H - (alt / 90) * H;
  const tilt = panelTilt(place.lat);
  const monthly = MONTHS.map((m, i) => ({ m, alt: noonAltitude(place.lat, new Date(Date.UTC(y, i, 21))) }));
  const nowSun = sunAt(place.lat, place.lon, now);

  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Light and rainbows', to: '/golden-hour' }, { label: 'Sun path and solar panels' }]}
        title="Sun path chart and solar panel angle"
        lede="Where the Sun rises, how high it climbs and where it sets at your location through the year, and the best tilt for solar panels facing the Sun."
      />
      <PlacePicker place={place} setPlace={setPlace} now={now} />

      <figure className="mt-8">
        <svg viewBox={`0 0 ${W} ${H + 30}`} className="w-full max-w-3xl" role="img" aria-label="The Sun's path across the sky at the solstices, equinoxes and today.">
          {[15, 30, 45, 60, 75].map((a) => (
            <g key={a}>
              <line x1="0" x2={W} y1={yy(a)} y2={yy(a)} className="stroke-border" strokeDasharray="3 4" />
              <text x="4" y={yy(a) - 3} className="fill-muted text-[11px]">{a}°</text>
            </g>
          ))}
          <line x1="0" x2={W} y1={H} y2={H} className="stroke-border" />
          {(south ? ['E', 'S', 'W'] : ['W', 'N', 'E']).map((c, i) => (
            <text key={c} x={(W / 4) * (i + 1)} y={H + 20} textAnchor="middle" className="fill-current text-[14px]">{c}</text>
          ))}
          {days.map((d) => (
            <polyline key={d.label} points={d.pts.map(([az, alt]) => `${x(az).toFixed(1)},${yy(alt).toFixed(1)}`).join(' ')} fill="none" stroke={d.color} strokeWidth={d.label === 'Today' ? 3 : 2} strokeDasharray={d.label === 'Today' ? '6 4' : undefined} />
          ))}
          {nowSun.alt > 0 && <circle cx={x(nowSun.az)} cy={yy(nowSun.alt)} r="8" fill="#ffcf4d" stroke="#c0271a" strokeWidth="2" />}
        </svg>
        <figcaption className="mt-2 flex flex-wrap gap-4 text-sm">
          {days.map((d) => (
            <span key={d.label} className="inline-flex items-center gap-1.5">
              <span className="inline-block h-1 w-5" style={{ background: d.color }} aria-hidden="true" />
              {d.label}
            </span>
          ))}
          {nowSun.alt > 0 && <span>Yellow dot: the Sun now</span>}
        </figcaption>
      </figure>

      <section aria-labelledby="panel-heading" className="mt-10 border-l-4 border-trace bg-surface px-5 py-5">
        <h2 id="panel-heading" className="text-2xl">
          Solar panel tilt for {place.name}
        </h2>
        <ul className="mt-3 list-disc pl-5">
          <li>
            Fixed all year: about <strong>{tilt.yearRound}°</strong> from flat, facing {south ? 'south' : 'north'}
          </li>
          <li>Adjusted for winter: about {tilt.winter}°</li>
          <li>Adjusted for summer: about {tilt.summer}°</li>
        </ul>
        <p className="mt-3 text-sm text-muted">Rules of thumb (tilt equal to latitude, ±15° by season). Shade, roof pitch and local weather matter more than a few degrees; installers use tools like NREL’s PVWatts for exact yields.</p>
      </section>

      <section aria-labelledby="noon-heading" className="mt-10">
        <h2 id="noon-heading" className="text-2xl">
          How high the Sun gets at noon, month by month
        </h2>
        <ul className="mt-3 grid max-w-2xl list-none grid-cols-3 gap-2 p-0 sm:grid-cols-6">
          {monthly.map((r) => (
            <li key={r.m} className="rounded-lg border border-border px-2 py-2 text-center">
              <span className="block text-sm text-muted">{r.m}</span>
              <span className="font-display text-xl tabular-nums">{Math.round(r.alt)}°</span>
            </li>
          ))}
        </ul>
        <p className="mt-2 text-sm text-muted">On the 21st of each month.</p>
      </section>

      <section className="mt-12 max-w-prose">
        <h2 className="text-2xl">Reading the chart</h2>
        <p className="mt-3">
          Each line is the Sun’s path across your sky on one day, from sunrise on the left to sunset on the right. In summer it rises well north of east (in the
          northern hemisphere), climbs high and sets well north of west, which is why summer days are long. In winter it stays low and short in the south.
        </p>
        <p className="mt-3">
          Gardeners can use the chart to see which walls get winter sun; photographers to plan where the Sun will set. For today’s times see <Link to="/sunrise-sunset">sunrise and sunset</Link>, and for shadows the <Link to="/shadow-length">shadow length calculator</Link>.
        </p>
        <p className="mt-3 text-sm text-muted">Sun positions computed in your browser with astronomy-engine.</p>
      </section>
    </div>
  );
}
