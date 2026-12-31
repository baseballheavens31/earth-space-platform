import { useEffect, useId, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { lightDay, rainbowNow, shadowRatio, sunAltitude, type Window } from '@esi/core/light';
import { compassPoint } from '@esi/core/sky';
import { PageHeader } from '../components/PageHeader';
import { PlacePicker, usePlace } from '../components/PlacePicker';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { startOfLocalDay } from '../lib/places';

/** The geometry of a rainbow: Sun behind, the point opposite the Sun, and the bow 42° around it. */
function RainbowDiagram() {
  const R = 150;
  const cx = 300;
  const cy = 210;
  const rad = (d: number) => (d * Math.PI) / 180;
  const colours = ['#e53935', '#fb8c00', '#fdd835', '#43a047', '#1e88e5', '#5e35b1'];
  return (
    <figure className="mt-6 max-w-2xl">
      <svg viewBox="0 0 600 260" role="img" aria-labelledby="bow-title bow-desc" className="w-full">
        <title id="bow-title">How a rainbow forms</title>
        <desc id="bow-desc">
          The Sun is behind the viewer and low in the sky. A line from the Sun through the viewer’s head points to a spot below the horizon,
          the antisolar point. The rainbow is a circle 42 degrees around that spot; only the part above the horizon is seen.
        </desc>
        <line x1="0" y1="190" x2="600" y2="190" stroke="currentColor" strokeOpacity="0.5" />
        <text x="8" y="184" fontSize="12" fill="currentColor" opacity="0.7">horizon</text>
        {colours.map((c, i) => (
          <path key={c} d={`M ${cx - (R - i * 4)} 190 A ${R - i * 4} ${R - i * 4} 0 0 1 ${cx + (R - i * 4)} 190`} fill="none" stroke={c} strokeWidth="4" opacity="0.9" />
        ))}
        <circle cx={cx} cy={cy} r="4" fill="currentColor" />
        <text x={cx + 8} y={cy + 16} fontSize="12" fill="currentColor">point opposite the Sun</text>
        <line x1={cx} y1={cy} x2={cx + R * Math.cos(rad(-60))} y2={cy + R * Math.sin(rad(-60))} stroke="currentColor" strokeDasharray="4 4" />
        <text x={cx + 30} y={cy - 70} fontSize="13" fill="currentColor">42°</text>
        <circle cx="530" cy="40" r="14" fill="#f5b700" />
        <text x="490" y="72" fontSize="12" fill="currentColor">Sun behind you</text>
        <line x1="530" y1="40" x2={cx} y2={cy} stroke="#f5b700" strokeDasharray="2 5" opacity="0.8" />
      </svg>
      <figcaption className="mt-1 text-sm text-muted">The bow is a circle 42° around the point opposite the Sun. The higher the Sun, the lower that point, and the less of the bow clears the horizon.</figcaption>
    </figure>
  );
}

export default function LightPage() {
  usePageTitle('Golden hour, blue hour and rainbows today');
  const nowMs = useNow(60_000);
  const now = useMemo(() => new Date(nowMs), [nowMs]);
  const { place, setPlace } = usePlace();
  const tz = place.tz;
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const [sp, setSp] = useSearchParams();
  const dateId = useId();
  const picked = /^\d{4}-\d{2}-\d{2}$/.test(sp.get('d') ?? '') ? sp.get('d')! : null;
  const ymd = (d: Date) => new Intl.DateTimeFormat('en-CA', { timeZone: tz ?? undefined }).format(d);
  const todayYmd = ymd(now);
  const chosen = picked && picked !== todayYmd ? picked : null;
  const dayStart = useMemo(() => {
    if (!chosen) return startOfLocalDay(now, tz);
    const [y, m, d] = chosen.split('-').map(Number) as [number, number, number];
    // Local noon of the chosen day, roughly, then back to that day's local midnight.
    return startOfLocalDay(new Date(Date.UTC(y, m - 1, d, 12) - (place.lon / 15) * 3_600_000), tz);
  }, [chosen, now, tz, place.lon]);
  const dayWord = chosen
    ? new Intl.DateTimeFormat('en-US', { timeZone: tz ?? undefined, weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }).format(new Date(dayStart.getTime() + 12 * 3_600_000))
    : null;
  const setDate = (v: string) => {
    const next = new URLSearchParams(sp);
    if (v && v !== todayYmd) next.set('d', v);
    else next.delete('d');
    setSp(next, { replace: true });
  };
  const day = useMemo(() => (mounted ? lightDay(place.lat, place.lon, dayStart) : null), [mounted, place.lat, place.lon, dayStart]);
  const alt = mounted ? sunAltitude(place.lat, place.lon, now) : null;
  const shadow = alt !== null ? shadowRatio(alt) : null;
  const bow = mounted ? rainbowNow(place.lat, place.lon, now) : null;
  const t = (d: Date) => new Intl.DateTimeFormat('en-US', { timeZone: tz ?? undefined, hour: 'numeric', minute: '2-digit' }).format(d);
  const span = (w: Window | null) => (w ? `${t(w.start)} to ${t(w.end)}` : chosen ? 'Not on this day' : 'Not today');

  const rows: { label: string; w: Window | null; note: string }[] = day
    ? [
        { label: 'Morning blue hour', w: day.morningBlue, note: 'Deep blue sky before sunrise; city lights and sky balance.' },
        { label: 'Morning golden hour', w: day.morningGolden, note: 'Low, warm, soft light with long shadows.' },
        { label: 'Evening golden hour', w: day.eveningGolden, note: 'Warm light as the Sun sinks; best for portraits and landscapes.' },
        {
          label: 'Evening blue hour',
          w: day.eveningBlue,
          note: 'After sunset, before dark. Look east for the pink band of the Belt of Venus.',
        },
      ]
    : [];

  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Light and rainbows' }]}
        title="Golden hour, blue hour and rainbows"
        lede="When the light is best for photographs today or on any day you plan, when a rainbow can form, and how long your shadow is right now, worked out from the Sun's height above your horizon."
      />
      <PlacePicker place={place} setPlace={setPlace} now={now} />

      {!day ? (
        <p className="mt-10 text-muted">Calculating for {place.name}…</p>
      ) : (
        <>
          <section aria-labelledby="now-heading" className="mt-12">
            <h2 id="now-heading" className="text-3xl sm:text-4xl">
              {alt! > 0
                ? `The Sun is ${alt!.toFixed(0)}° up in ${place.name}: a 1.8 m person casts a ${(1.8 * shadow!).toFixed(1)} m shadow`
                : `The Sun is down in ${place.name} (${Math.abs(alt!).toFixed(0)}° below the horizon)`}
            </h2>
          </section>

          <section aria-labelledby="windows-heading" className="mt-12">
            <h2 id="windows-heading" className="text-3xl">
              {dayWord ? `Light on ${dayWord}` : "Today's light"}
            </h2>
            <div className="mt-4 flex flex-wrap items-end gap-3">
              <label htmlFor={dateId} className="flex flex-col text-sm">
                Plan another day
                <input id={dateId} type="date" min="1900-01-01" max="2100-12-31" value={chosen ?? todayYmd} onChange={(e) => setDate(e.target.value)} className="mt-1 rounded-lg border border-border bg-transparent px-3 py-2 text-base" />
              </label>
              {chosen && (
                <button type="button" onClick={() => setDate('')} className="rounded-lg border border-border px-3 py-2">
                  Back to today
                </button>
              )}
            </div>
            <ul className="mt-6 list-none space-y-4 p-0">
              {rows.map((r) => (
                <li key={r.label} className="grid gap-1 border-t border-border pt-3 sm:grid-cols-[14rem_12rem_minmax(0,1fr)] sm:gap-6">
                  <span className="font-display text-lg">{r.label}</span>
                  <span className="tabular-nums">{span(r.w)}</span>
                  <span className="text-muted">{r.note}</span>
                </li>
              ))}
            </ul>
            <p className="mt-4 text-sm text-muted">
              Golden hour here means the Sun between 6° above and 4° below the horizon; blue hour, between 4° and 6° below. These are
              photographers' conventions, so other sites may differ by a few minutes. Near the poles the windows can stretch for hours or
              not happen at all.
            </p>
          </section>

          <section aria-labelledby="rainbow-heading" className="mt-12">
            <h2 id="rainbow-heading" className="text-3xl">
              When a rainbow is possible
            </h2>
            <p className="mt-3 max-w-3xl text-lg">
              {day.rainbow.length === 0
                ? `Not ${chosen ? 'on this day' : 'today'} in ${place.name}: the Sun does not rise.`
                : day.maxSunAltitude <= 42
                  ? `All day ${chosen ? 'on this day' : 'today'}, from ${t(day.rainbow[0]!.start)} to ${t(day.rainbow[0]!.end)}: the Sun stays below 42°.`
                  : `${day.rainbow.map((w) => `${t(w.start)} to ${t(w.end)}`).join(' and ')}. Around midday the Sun is higher than 42°, so the bow would be below the horizon.`}
            </p>
            <p className="mt-4 max-w-3xl border-l-4 border-trace bg-surface px-4 py-3">
              <strong className="font-medium">Right now: </strong>
              {bow
                ? `if it is raining in front of you while the Sun shines in ${place.name}, look ${compassPoint(bow.lookAzimuth)}. The top of the bow would be ${Math.round(bow.primaryTopDeg)}° above the horizon (about ${Math.max(1, Math.round(bow.primaryTopDeg / 10))} fist${Math.round(bow.primaryTopDeg / 10) === 1 ? '' : 's'} at arm’s length), with a second bow ${Math.round(bow.secondaryTopDeg)}° up.`
                : alt !== null && alt >= 42
                  ? `the Sun is ${Math.round(alt)}° up in ${place.name}, too high: any rainbow would be below the horizon. You might still see one in spray from a hose or a waterfall, looking down.`
                  : `the Sun is down in ${place.name}, so no rainbow (a faint white moonbow is possible under a bright Moon).`}
            </p>
            <RainbowDiagram />
            <p className="mt-2 max-w-3xl text-muted">
              You also need rain or spray in front of you and sunshine from behind. Stand with your back to the Sun: the bow is centred on
              the shadow of your head, 42° from it. A fainter second bow, with its colours reversed, sits at about 51°.
            </p>
          </section>
        </>
      )}

      <section aria-labelledby="more-heading" className="mt-16">
        <h2 id="more-heading" className="text-3xl">
          Other things to look for
        </h2>
        <dl className="mt-6 grid gap-x-10 gap-y-8 sm:grid-cols-2">
          <div className="border-t border-border pt-4">
            <dt className="font-display text-xl">22° halo</dt>
            <dd className="mt-1 text-muted">
              A ring around the Sun or Moon, about a hand's span at arm's length in radius, made by ice crystals in thin high cloud. That
              cloud often runs ahead of a warm front, so a halo can be a sign that rain or snow is on its way.
            </dd>
          </div>
          <div className="border-t border-border pt-4">
            <dt className="font-display text-xl">Sun dogs</dt>
            <dd className="mt-1 text-muted">
              Bright, coloured patches either side of a low Sun, from the same ice crystals, lined up horizontally.
            </dd>
          </div>
          <div className="border-t border-border pt-4">
            <dt className="font-display text-xl">Green flash</dt>
            <dd className="mt-1 text-muted">
              A brief green tip on the last sliver of a setting Sun, seen over a sharp, distant horizon such as the sea. The atmosphere
              bends green light slightly more than red.
            </dd>
          </div>
          <div className="border-t border-border pt-4">
            <dt className="font-display text-xl">Crepuscular rays</dt>
            <dd className="mt-1 text-muted">
              Shafts of light and shadow fanning out from behind clouds. They are parallel; perspective makes them spread, as railway tracks
              seem to meet.
            </dd>
          </div>
        </dl>
      </section>

      <section aria-labelledby="colours-heading" className="mt-16 max-w-3xl">
        <h2 id="colours-heading" className="text-3xl">
          Why the sky is blue and sunsets are red
        </h2>
        <p className="mt-3">
          Sunlight contains every colour. Air molecules scatter short, blue wavelengths far more than long, red ones (about five times more
          for blue than red), so blue light reaches your eyes from every part of the sky. The sky is not violet, though violet scatters even
          more, because sunlight has less violet in it and our eyes are less sensitive to it.
        </p>
        <p className="mt-3">
          When the Sun is low its light crosses up to 40 times more air. Most of the blue is scattered away on the way, leaving the yellows,
          oranges and reds. Dust and smoke scatter more light and can make sunsets deeper red; see{' '}
          <Link to="/air-quality">smoke and haze today</Link>.
        </p>
        <h3 className="mt-8 font-display text-2xl">Why rainbows are round and always 42°</h3>
        <p className="mt-3">
          Each raindrop bends sunlight as it enters, reflects it once off the back, and bends it again on the way out. The light comes back
          most strongly at about 42° from the direction it was going, a little less for violet and a little more for red, which spreads the
          colours. So every drop sitting 42° from the point opposite the Sun sends you its colour, and together they make a circle. The
          ground usually hides the lower part; from a plane you can see a full circle. In the second bow the light reflects twice inside
          each drop, which flips the colour order and makes it fainter.
        </p>
      </section>

      <p className="mt-12 max-w-3xl text-sm text-muted">
        Sun positions calculated in your browser with astronomy-engine, the same calculations behind <Link to="/sky-tonight">tonight's sky</Link>.
        Never look straight at the Sun.
      </p>
    </div>
  );
}
