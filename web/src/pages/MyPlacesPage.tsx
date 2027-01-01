import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowDown, ArrowUp, X } from 'lucide-react';
import { describeAurora, fetchNwsAlerts, parseAuroraAt, type EarthquakeEvent } from '@esi/core';
import { moonState, sunDay } from '@esi/core/sky';
import { PageHeader } from '../components/PageHeader';
import { PlacePicker, useGuessedZone, usePlace } from '../components/PlacePicker';
import { LoadingBlock } from '../components/States';
import { WhenVisible } from '../components/WhenVisible';
import { useEarthquakeFeed, type FeedState } from '../hooks/useEarthquakeFeed';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { usePolled } from '../hooks/usePolled';
import { fetchAuroraAt } from '../lib/cache';
import { NWS_BASE, OPEN_METEO_FORECAST_BASE } from '../lib/config';
import { tonightWindow } from '../lib/darkSky';
import { formatRelative } from '../lib/format';
import {
  alertsCovered,
  cardLinks,
  moveItem,
  QUAKE_KM,
  quakesNear,
  savedAsPlace,
  tempCF,
  todayHighLow,
  zoneFrom,
} from '../lib/myPlaces';
import { formatClock, startOfLocalDay, zoneLabel, type Place } from '../lib/places';
import { offsetName } from '../lib/tzFromCoords';
import { loadSaved, MAX_SAVED, onSavedChange, storeSaved, type SavedPlace } from '../lib/savedPlaces';
import { FORECAST_QUERY, parseForecast, SKY_ICON, type Sky } from '../lib/worldWeather';

const SKY_WORDS: Record<Sky, string> = {
  clear: 'Clear',
  mainlyClear: 'Mainly clear',
  partlyCloudy: 'Partly cloudy',
  overcast: 'Overcast',
  fog: 'Fog',
  drizzle: 'Drizzle',
  freezingDrizzle: 'Freezing drizzle',
  rainLight: 'Light rain',
  rain: 'Rain',
  rainHeavy: 'Heavy rain',
  freezingRain: 'Freezing rain',
  snowLight: 'Light snow',
  snow: 'Snow',
  snowHeavy: 'Heavy snow',
  showers: 'Showers',
  heavyShowers: 'Heavy showers',
  snowShowers: 'Snow showers',
  thunder: 'Thunderstorm',
  thunderHail: 'Thunderstorm with hail',
};

const keyOf = (p: { lat: number; lon: number }) => `${p.lat},${p.lon}`;

/** One line of a card: a label and what it says, with its own loading and error text. */
function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="border-t border-border py-2 sm:grid sm:grid-cols-[8.5rem_minmax(0,1fr)] sm:gap-3">
      <dt className="text-sm font-medium text-muted">{label}</dt>
      <dd className="m-0">{children}</dd>
    </div>
  );
}

interface Controls {
  index: number;
  count: number;
  move: (from: number, to: number) => void;
  remove: (index: number) => void;
  register: (id: string, el: HTMLButtonElement | null) => void;
}

function PlaceCard({ place, nowMs, quakes, controls }: { place: Place; nowMs: number; quakes: FeedState; controls?: Controls }) {
  const key = keyOf(place);
  const now = useMemo(() => new Date(nowMs), [nowMs]);

  const weather = usePolled(
    useCallback(
      (signal: AbortSignal) =>
        fetch(`${OPEN_METEO_FORECAST_BASE}/v1/forecast?latitude=${place.lat.toFixed(3)}&longitude=${place.lon.toFixed(3)}&${FORECAST_QUERY}`, {
          signal,
        }).then(async (r) => {
          if (!r.ok) throw new Error(`The forecast service responded with an error (HTTP ${r.status}).`);
          const j = await r.json();
          const fc = parseForecast(j);
          if (!fc) throw new Error('The forecast came back empty.');
          return { fc, tz: zoneFrom(j) };
        }),
      [place.lat, place.lon],
    ),
    30 * 60_000,
    'the forecast',
    key,
  );
  const aurora = usePolled(
    useCallback((signal: AbortSignal) => fetchAuroraAt(place.lat, place.lon, signal).then(parseAuroraAt), [place.lat, place.lon]),
    10 * 60_000,
    'the aurora forecast',
    key,
  );
  const covered = alertsCovered(place);
  const alerts = usePolled(
    useCallback(
      (signal: AbortSignal) => (covered ? fetchNwsAlerts(place.lat, place.lon, signal, NWS_BASE) : Promise.resolve([])),
      [covered, place.lat, place.lon],
    ),
    5 * 60_000,
    'weather alerts',
    key,
  );

  // A built-in city knows its time zone; for other places the forecast's answer is used once it arrives,
  // and until then (or if the forecast fails) a zone guessed from the coordinates.
  const guessed = useGuessedZone(place);
  const tz = place.tz ?? weather.data?.tz ?? guessed.tz ?? null;
  const sky = useMemo(() => {
    const sun = sunDay(place.lat, place.lon, startOfLocalDay(now, tz));
    const dark = tonightWindow(place.lat, place.lon, tz, now);
    const moonAt = dark.from && dark.to ? new Date((dark.from.getTime() + dark.to.getTime()) / 2) : now;
    return { sun, dark, moon: moonState(moonAt) };
    // Recompute every ten minutes, not every minute.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [place.lat, place.lon, tz, Math.floor(nowMs / 600_000)]);
  const near = useMemo(
    () => (quakes.data ? quakesNear(quakes.data.events, place.lat, place.lon, nowMs) : null),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [quakes.data, place.lat, place.lon, Math.floor(nowMs / 600_000)],
  );
  const links = cardLinks(place, place.tz ?? weather.data?.tz ?? null);
  const headingId = `card-${key.replace(/[^0-9a-z]/gi, '-')}`;
  const clock = (d: Date | null) => formatClock(d, tz);
  const g = !place.tz && !weather.data?.tz ? guessed.zoneGuess : undefined;
  const zone = !tz
    ? `${zoneLabel(null, now)}, your device's time zone`
    : g?.how === 'longitude'
      ? `${offsetName(tz)}, approximate`
      : g && g.how !== 'city'
        ? `${zoneLabel(tz, now)}, a guess from ${g.city}`
        : zoneLabel(tz, now);

  return (
    <article aria-labelledby={headingId} className="rounded-md border border-border p-4" data-place-card={place.name}>
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 id={headingId} className="font-display text-2xl">
            {place.name}
            {controls?.index === 0 && <span className="ml-2 align-middle text-sm font-normal text-muted">(default)</span>}
          </h2>
          <p className="text-lg">
            <span className="sr-only">Local time: </span>
            {clock(now)} <span className="text-sm text-muted">({zone})</span>
          </p>
        </div>
        {controls && (
          <div className="flex gap-1" role="group" aria-label={`Arrange ${place.name}`}>
            <button
              type="button"
              ref={(el) => controls.register(`${key}:up`, el)}
              onClick={() => controls.move(controls.index, controls.index - 1)}
              disabled={controls.index === 0}
              aria-label={`Move ${place.name} up`}
              className="rounded-md border border-border bg-surface p-2 disabled:opacity-40"
            >
              <ArrowUp className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              ref={(el) => controls.register(`${key}:down`, el)}
              onClick={() => controls.move(controls.index, controls.index + 1)}
              disabled={controls.index === controls.count - 1}
              aria-label={`Move ${place.name} down`}
              className="rounded-md border border-border bg-surface p-2 disabled:opacity-40"
            >
              <ArrowDown className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => controls.remove(controls.index)}
              aria-label={`Remove ${place.name} from saved places`}
              className="rounded-md border border-border bg-surface p-2"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>

      <dl className="mt-3">
        <Row label="Sun today">
          {sky.sun.regime === 'normal'
            ? `Sunrise ${clock(sky.sun.sunrise)}, sunset ${clock(sky.sun.sunset)}.`
            : sky.sun.regime === 'polar-night'
              ? 'Polar night: the Sun does not rise today.'
              : 'Midnight sun: the Sun does not set today.'}
        </Row>
        <Row label="Sky tonight">
          {sky.moon.phaseName}, {Math.round(sky.moon.illuminatedFraction * 100)}% lit.{' '}
          {sky.dark.kind === 'astro'
            ? `Fully dark ${clock(sky.dark.from)} to ${clock(sky.dark.to)}.`
            : sky.dark.kind === 'nautical'
              ? `Never fully dark; darkest ${clock(sky.dark.from)} to ${clock(sky.dark.to)}.`
              : 'It stays light all night.'}
        </Row>
        <Row label="Aurora">
          {aurora.loading && <span className="text-muted">Loading…</span>}
          {!aurora.data && aurora.error && !aurora.loading && <span className="text-warn">Could not be loaded ({aurora.error.message})</span>}
          {aurora.data && (
            <>
              {describeAurora(aurora.data).headline}
              {aurora.data.chance > 0 ? ` (${aurora.data.chance}% overhead)` : ''}, NOAA&rsquo;s next-hour forecast.
              {sky.dark.kind === 'none' && ' It does not get dark enough tonight to see it.'}
            </>
          )}
        </Row>
        <Row label="Weather">
          {weather.loading && <span className="text-muted">Loading…</span>}
          {!weather.data && weather.error && !weather.loading && <span className="text-warn">Could not be loaded ({weather.error.message})</span>}
          {weather.data &&
            (() => {
              const { fc } = weather.data;
              const hl = todayHighLow(fc);
              return (
                <>
                  <span aria-hidden="true">{SKY_ICON[fc.current.sky]} </span>
                  {tempCF(fc.current.temp)}, {SKY_WORDS[fc.current.sky].toLowerCase()}.
                  {hl && (
                    <>
                      {' '}
                      Today: high {tempCF(hl.high)}, low {tempCF(hl.low)}.
                    </>
                  )}
                </>
              );
            })()}
        </Row>
        <Row label="Earthquakes">
          {quakes.loading && <span className="text-muted">Loading…</span>}
          {!quakes.data && quakes.error && !quakes.loading && <span className="text-warn">Could not be loaded ({quakes.error.message})</span>}
          {near && (
            <>
              Magnitude 2.5 and up within {QUAKE_KM} km: {near.day} in the past 24 hours, {near.week} in the past 7 days.
              {near.largest && (
                <>
                  {' '}
                  Largest: M{near.largest.event.ext.magnitude?.toFixed(1) ?? '?'},{' '}
                  <Link to={`/earthquakes/${near.largest.event.providerEventId}`}>{near.largest.event.place ?? near.largest.event.title}</Link>,{' '}
                  {formatRelative(near.largest.event.occurredAt, nowMs)}.
                </>
              )}
            </>
          )}
        </Row>
        <Row label="Official alerts">
          {!covered ? (
            <span className="text-muted">US only: this site shows National Weather Service alerts, which cover the US and its territories.</span>
          ) : (
            <>
              {alerts.loading && <span className="text-muted">Loading…</span>}
              {!alerts.data && alerts.error && !alerts.loading && <span className="text-warn">Could not be loaded ({alerts.error.message})</span>}
              {alerts.data &&
                (alerts.data.length === 0 ? (
                  'No active National Weather Service alerts.'
                ) : (
                  <ul className="m-0 list-none p-0">
                    {alerts.data.map((a) => (
                      <li key={a.id} className="font-medium">
                        {a.event}
                        {(a.ends ?? a.expires) && <span className="font-normal text-muted"> until {clock(new Date((a.ends ?? a.expires)!))}</span>}
                      </li>
                    ))}
                  </ul>
                ))}
            </>
          )}
        </Row>
      </dl>
      <ul className="mt-3 flex list-none flex-wrap gap-x-4 gap-y-1 p-0 text-sm" aria-label={`Full pages for ${place.name}`}>
        {links.map((l) => (
          <li key={l.to}>
            <Link to={l.to}>{l.label}</Link>
          </li>
        ))}
      </ul>
    </article>
  );
}

export default function MyPlacesPage() {
  usePageTitle('My places');
  const nowMs = useNow(60_000);
  const now = useMemo(() => new Date(nowMs), [nowMs]);
  const { place, setPlace } = usePlace();
  const [list, setList] = useState<SavedPlace[] | null>(null);
  useEffect(() => {
    setList(loadSaved());
    return onSavedChange(() => setList(loadSaved()));
  }, []);
  // One 7-day feed serves every card.
  const quakes = useEarthquakeFeed('2.5', 'week');
  const [said, setSaid] = useState('');
  const buttons = useRef(new Map<string, HTMLButtonElement>());
  const pendingFocus = useRef<string[] | null>(null);
  const listHeading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const want = pendingFocus.current;
    if (!want) return;
    pendingFocus.current = null;
    const el = want.map((id) => buttons.current.get(id)).find((b) => b && !b.disabled);
    (el ?? listHeading.current ?? document.getElementById('empty-heading'))?.focus();
  }, [list]);

  const controls = (index: number, count: number): Controls => ({
    index,
    count,
    register: (id, el) => {
      if (el) buttons.current.set(id, el);
      else buttons.current.delete(id);
    },
    move: (from, to) => {
      if (!list) return;
      const p = list[from]!;
      const next = moveItem(list, from, to);
      const at = next.indexOf(p);
      const dir = to < from ? 'up' : 'down';
      pendingFocus.current = [`${keyOf(p)}:${dir}`, `${keyOf(p)}:${dir === 'up' ? 'down' : 'up'}`];
      storeSaved(next);
      setSaid(`${p.name} moved to place ${at + 1} of ${next.length}${at === 0 ? ', now the default' : ''}.`);
    },
    remove: (index) => {
      if (!list) return;
      const p = list[index]!;
      pendingFocus.current = [];
      storeSaved(list.filter((_, i) => i !== index));
      setSaid(`${p.name} removed from saved places.`);
    },
  });

  const places = list?.map(savedAsPlace) ?? [];

  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'My places' }]}
        title="My places"
        lede="Every place you have saved, side by side: local time, sunrise and sunset, tonight's sky and aurora chance, the weather, earthquakes nearby and official alerts."
      />
      <p className="sr-only" aria-live="polite">
        {said}
      </p>

      {list === null && <LoadingBlock label="Reading your saved places…" />}

      {list && list.length > 0 && (
        <section aria-labelledby="saved-heading">
          <h2 id="saved-heading" ref={listHeading} tabIndex={-1} className="text-xl">
            {list.length} saved {list.length === 1 ? 'place' : 'places'}
          </h2>
          <p className="mt-1 max-w-3xl text-sm text-muted">
            The first is your default: pages with no place in their address open on it. Use the arrows to change the order.
          </p>
          <ol className="mt-4 grid list-none gap-5 p-0 lg:grid-cols-2">
            {places.map((p, i) => (
              <li key={keyOf(p)}>
                <WhenVisible
                  placeholder={<div className="min-h-[22rem] rounded-md border border-border p-4 text-muted">{p.name}: loading when scrolled into view…</div>}
                >
                  <PlaceCard place={p} nowMs={nowMs} quakes={quakes} controls={controls(i, places.length)} />
                </WhenVisible>
              </li>
            ))}
          </ol>
        </section>
      )}

      {list && list.length === 0 && (
        <section aria-labelledby="empty-heading" className="rounded-md border border-dashed border-border p-5">
          <h2 id="empty-heading" tabIndex={-1} className="text-xl">
            No saved places yet
          </h2>
          <p className="mt-2 max-w-3xl">
            Choose a place below, by city, with your location or by coordinates, then press &ldquo;Save&rdquo; next to its name. You can
            save up to {MAX_SAVED} places. Until then, this is {place.name}, the place this page chose for you.
          </p>
        </section>
      )}

      {list && (
        <section aria-labelledby="add-heading" className="mt-10">
          <h2 id="add-heading" className="text-xl">
            {list.length === 0 ? 'Pick a place' : 'Add a place'}
          </h2>
          {list.length >= MAX_SAVED && (
            <p className="mt-1 text-sm text-muted">You have saved {MAX_SAVED} places, the most this site keeps. Remove one to add another.</p>
          )}
          <div className="mt-3">
            <PlacePicker place={place} setPlace={setPlace} now={now} />
          </div>
        </section>
      )}

      {list && list.length === 0 && (
        <div className="mt-6 max-w-3xl">
          <PlaceCard key={keyOf(place)} place={place} nowMs={nowMs} quakes={quakes} />
        </div>
      )}

      <section aria-labelledby="about-heading" className="mt-14 max-w-3xl">
        <h2 id="about-heading" className="text-2xl">
          Where this comes from
        </h2>
        <p className="mt-3">
          Your saved places are kept only in this browser; this site has no account and does not store them. Each card asks for the same
          lookups the single-place pages make, with the place&rsquo;s coordinates: the forecast from Open-Meteo, the aurora chance from NOAA&rsquo;s
          OVATION model through our data service, and, for places in the US, alerts from the National Weather Service. Earthquakes come from one
          U.S. Geological Survey list of the past week, shared by every card. Sunrise, sunset, darkness and the Moon are calculated in your
          browser. Cards further down load when you scroll to them.
        </p>
        <p className="mt-3">
          For one place in full, with tides, rivers, wildfires and space station passes, open <Link to="/place">your place, now</Link>. This page
          is not a warning service: follow your local authorities.
        </p>
      </section>
    </div>
  );
}
