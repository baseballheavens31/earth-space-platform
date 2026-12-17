import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { lightDay, shadowRatio, sunAltitude, type Window } from '@esi/core/light';
import { PageHeader } from '../components/PageHeader';
import { PlacePicker, usePlace } from '../components/PlacePicker';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { startOfLocalDay } from '../lib/places';

export default function LightPage() {
  usePageTitle('Golden hour, blue hour and rainbows today');
  const nowMs = useNow(60_000);
  const now = useMemo(() => new Date(nowMs), [nowMs]);
  const { place, setPlace } = usePlace();
  const tz = place.tz;
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const dayStart = useMemo(() => startOfLocalDay(now, tz), [now, tz]);
  const day = useMemo(() => (mounted ? lightDay(place.lat, place.lon, dayStart) : null), [mounted, place.lat, place.lon, dayStart]);
  const alt = mounted ? sunAltitude(place.lat, place.lon, now) : null;
  const shadow = alt !== null ? shadowRatio(alt) : null;
  const t = (d: Date) => new Intl.DateTimeFormat('en-US', { timeZone: tz ?? undefined, hour: 'numeric', minute: '2-digit' }).format(d);
  const span = (w: Window | null) => (w ? `${t(w.start)} to ${t(w.end)}` : 'Not today');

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
        lede="When the light is best for photographs today, when a rainbow can form, and how long your shadow is right now, worked out from the Sun's height above your horizon."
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
              Today's light
            </h2>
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
                ? `Not today in ${place.name}: the Sun does not rise.`
                : day.maxSunAltitude <= 42
                  ? `All day today, from ${t(day.rainbow[0]!.start)} to ${t(day.rainbow[0]!.end)}: the Sun stays below 42°.`
                  : `${day.rainbow.map((w) => `${t(w.start)} to ${t(w.end)}`).join(' and ')}. Around midday the Sun is higher than 42°, so the bow would be below the horizon.`}
            </p>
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

      <p className="mt-12 max-w-3xl text-sm text-muted">
        Sun positions calculated in your browser with astronomy-engine, the same calculations behind <Link to="/sky">tonight's sky</Link>.
        Never look straight at the Sun.
      </p>
    </div>
  );
}
