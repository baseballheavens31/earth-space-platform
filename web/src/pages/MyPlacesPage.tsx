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
import { alertsCovered, cardLinks, moveItem, QUAKE_KM, quakesNear, savedAsPlace, tempCF, todayHighLow, zoneFrom } from '../lib/myPlaces';
import { formatClock, startOfLocalDay, zoneLabel, type Place } from '../lib/places';
import { offsetName } from '../lib/tzFromCoords';
import { loadSaved, MAX_SAVED, onSavedChange, storeSaved, type SavedPlace } from '../lib/savedPlaces';
import { FORECAST_QUERY, parseForecast, SKY_ICON, type Sky } from '../lib/worldWeather';
import { richText } from '../components/PageFaq';
import { localPath } from '../lib/astroCalendar';
import { cityName } from '../i18n/places';
import { useI18n } from '../i18n/useLocale';
import type { Locale } from '../i18n/locales';
import type { Formats } from '../i18n/format';
import { MY_PLACES_MESSAGES, type MyPlacesMessages } from '../i18n/messages/myPlaces';
import { WIDGET_MESSAGES } from '../i18n/messages/widgets';
import { WORLD_WEATHER_MESSAGES } from '../i18n/messages/worldWeather';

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

/** The page's words and formats, handed to every card. */
interface Words {
  locale: Locale;
  m: MyPlacesMessages;
  f: Formats;
  /** A place's name as the reader calls it (built-in cities translated). */
  name: (p: Place) => string;
  /** A site address in the page's language, and whether it stays in English. */
  to: (enPath: string) => { to: string; english: boolean };
}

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

function PlaceCard({
  place,
  nowMs,
  quakes,
  controls,
  words,
}: {
  place: Place;
  nowMs: number;
  quakes: FeedState;
  controls?: Controls;
  words: Words;
}) {
  const { locale, m, f } = words;
  const en = locale === 'en';
  const name = words.name(place);
  const key = keyOf(place);
  const now = useMemo(() => new Date(nowMs), [nowMs]);

  const weather = usePolled(
    useCallback(
      (signal: AbortSignal) =>
        fetch(
          `${OPEN_METEO_FORECAST_BASE}/v1/forecast?latitude=${place.lat.toFixed(3)}&longitude=${place.lon.toFixed(3)}&${FORECAST_QUERY}`,
          {
            signal,
          },
        ).then(async (r) => {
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
  // Links carry only a known zone (not a guess), so the linked page redoes and labels its own guess.
  const links = cardLinks(place, place.tz ?? weather.data?.tz ?? null).map((l, i) => {
    if (en) return { ...l, english: false };
    const [path, q] = l.to.split('?');
    const t = words.to(path!);
    const label = [m.links.place, m.links.sun, m.links.sky, m.links.aurora, alertsCovered(place) ? m.links.weather : m.links.forecast][i]!;
    return { to: `${t.to}?${q}`, label, english: t.english };
  });
  const temp = (c: number) => (en ? tempCF(c) : `${f.int(Math.round(c))} °C`);
  const pct = (p: number) => (en ? `${p}%` : f.pct(p / 100));
  const failed = (e: { message: string }) => <span className="text-warn">{m.failed(e.message)}</span>;
  const w = WIDGET_MESSAGES[locale];
  const auroraHeadline = (a: { chance: number; polewardMax: number }) =>
    en
      ? describeAurora(a as Parameters<typeof describeAurora>[0]).headline
      : a.chance >= 30
        ? w.auroraGood
        : a.chance >= 10
          ? w.auroraSome
          : a.polewardMax >= 10
            ? w.auroraLow
            : w.auroraUnlikely;
  const phase = (p: string) => (en ? p : (w.phases[p as keyof typeof w.phases] ?? p));
  const ago = (iso: string) => (en ? formatRelative(iso, nowMs) : m.relative(Math.floor((nowMs - Date.parse(iso)) / 60_000)));
  const quakeTo = (id: string) => words.to(`/earthquakes/${id}`);
  const headingId = `card-${key.replace(/[^0-9a-z]/gi, '-')}`;
  const clock = (d: Date | null) => (en || !d ? formatClock(d, tz) : f.time(d, tz));
  const g = !place.tz && !weather.data?.tz ? guessed.zoneGuess : undefined;
  const zone = !tz
    ? en
      ? `${zoneLabel(null, now)}, your device's time zone`
      : m.deviceZone(zoneLabel(null, now))
    : g?.how === 'longitude'
      ? en
        ? `${offsetName(tz)}, approximate`
        : offsetName(tz)
      : en && g && g.how !== 'city'
        ? `${zoneLabel(tz, now)}, a guess from ${g.city}`
        : zoneLabel(tz, now);

  return (
    <article aria-labelledby={headingId} className="rounded-md border border-border p-4" data-place-card={place.name}>
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 id={headingId} className="font-display text-2xl">
            {name}
            {controls?.index === 0 && <span className="ml-2 align-middle text-sm font-normal text-muted">{m.defaultMark}</span>}
          </h2>
          <p className="text-lg">
            <span className="sr-only">{m.localTime}</span>
            {clock(now)} <span className="text-sm text-muted">({zone})</span>
          </p>
        </div>
        {controls && (
          <div className="flex gap-1" role="group" aria-label={m.arrange(name)}>
            <button
              type="button"
              ref={(el) => controls.register(`${key}:up`, el)}
              onClick={() => controls.move(controls.index, controls.index - 1)}
              disabled={controls.index === 0}
              aria-label={m.up(name)}
              className="rounded-md border border-border bg-surface p-2 disabled:opacity-40"
            >
              <ArrowUp className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              ref={(el) => controls.register(`${key}:down`, el)}
              onClick={() => controls.move(controls.index, controls.index + 1)}
              disabled={controls.index === controls.count - 1}
              aria-label={m.down(name)}
              className="rounded-md border border-border bg-surface p-2 disabled:opacity-40"
            >
              <ArrowDown className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => controls.remove(controls.index)}
              aria-label={m.remove(name)}
              className="rounded-md border border-border bg-surface p-2"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>

      <dl className="mt-3">
        <Row label={m.sun}>
          {sky.sun.regime === 'normal'
            ? m.sunLine(clock(sky.sun.sunrise), clock(sky.sun.sunset))
            : sky.sun.regime === 'polar-night'
              ? m.polarNight
              : m.midnightSun}
        </Row>
        <Row label={m.sky}>
          {m.moonLine(phase(sky.moon.phaseName), pct(Math.round(sky.moon.illuminatedFraction * 100)))}{' '}
          {sky.dark.kind === 'astro'
            ? m.dark(clock(sky.dark.from), clock(sky.dark.to))
            : sky.dark.kind === 'nautical'
              ? m.darkest(clock(sky.dark.from), clock(sky.dark.to))
              : m.light}
        </Row>
        <Row label={m.aurora}>
          {aurora.loading && <span className="text-muted">{m.loading}</span>}
          {!aurora.data && aurora.error && !aurora.loading && failed(aurora.error)}
          {aurora.data && (
            <>
              {auroraHeadline(aurora.data)}
              {aurora.data.chance > 0 ? m.auroraPct(pct(aurora.data.chance)) : ''}
              {m.auroraSource}
              {sky.dark.kind === 'none' && m.auroraNoDark}
            </>
          )}
        </Row>
        <Row label={m.weather}>
          {weather.loading && <span className="text-muted">{m.loading}</span>}
          {!weather.data && weather.error && !weather.loading && failed(weather.error)}
          {weather.data &&
            (() => {
              const { fc } = weather.data;
              const hl = todayHighLow(fc);
              return (
                <>
                  <span aria-hidden="true">{SKY_ICON[fc.current.sky]} </span>
                  {temp(fc.current.temp)},{' '}
                  {(en ? SKY_WORDS : WORLD_WEATHER_MESSAGES[locale].skies)[fc.current.sky][locale === 'de' ? 'toString' : 'toLowerCase']()}.
                  {hl && <> {m.highLow(temp(hl.high), temp(hl.low))}</>}
                </>
              );
            })()}
        </Row>
        <Row label={m.quakes}>
          {quakes.loading && <span className="text-muted">{m.loading}</span>}
          {!quakes.data && quakes.error && !quakes.loading && failed(quakes.error)}
          {near && (
            <>
              {m.quakeLine(en ? String(QUAKE_KM) : f.int(QUAKE_KM), near.day, near.week)}
              {near.largest && (
                <>
                  {' '}
                  {m.largest} M
                  {en
                    ? (near.largest.event.ext.magnitude?.toFixed(1) ?? '?')
                    : near.largest.event.ext.magnitude != null
                      ? f.num(near.largest.event.ext.magnitude, 1)
                      : '?'}
                  , <Link to={quakeTo(near.largest.event.providerEventId).to}>{near.largest.event.place ?? near.largest.event.title}</Link>
                  {quakeTo(near.largest.event.providerEventId).english && m.inEnglish}, {ago(near.largest.event.occurredAt)}.
                </>
              )}
            </>
          )}
        </Row>
        <Row label={m.alerts}>
          {!covered ? (
            <span className="text-muted">{m.usOnly}</span>
          ) : (
            <>
              {alerts.loading && <span className="text-muted">{m.loading}</span>}
              {!alerts.data && alerts.error && !alerts.loading && failed(alerts.error)}
              {alerts.data &&
                (alerts.data.length === 0 ? (
                  m.noAlerts
                ) : (
                  <ul className="m-0 list-none p-0">
                    {alerts.data.map((a) => (
                      <li key={a.id} className="font-medium">
                        {a.event}
                        {(a.ends ?? a.expires) && (
                          <span className="font-normal text-muted">{m.until(clock(new Date((a.ends ?? a.expires)!)))}</span>
                        )}
                      </li>
                    ))}
                  </ul>
                ))}
            </>
          )}
        </Row>
      </dl>
      <ul className="mt-3 flex list-none flex-wrap gap-x-4 gap-y-1 p-0 text-sm" aria-label={m.fullPages(name)}>
        {links.map((l) => (
          <li key={l.to}>
            <Link to={l.to}>{l.label}</Link>
            {l.english && <span className="text-muted">{m.inEnglish}</span>}
          </li>
        ))}
      </ul>
    </article>
  );
}

export default function MyPlacesPage() {
  const { locale, f } = useI18n();
  const m = MY_PLACES_MESSAGES[locale];
  const en = locale === 'en';
  const words: Words = {
    locale,
    m,
    f,
    name: (p) => (en || p.id === 'custom' ? p.name : cityName(p.name, locale)),
    to: (path) => localPath(path, locale),
  };
  usePageTitle(m.title);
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
      setSaid(m.moved(words.name(savedAsPlace(p)), at + 1, next.length));
    },
    remove: (index) => {
      if (!list) return;
      const p = list[index]!;
      pendingFocus.current = [];
      storeSaved(list.filter((_, i) => i !== index));
      setSaid(m.removed(words.name(savedAsPlace(p))));
    },
  });

  const places = list?.map(savedAsPlace) ?? [];

  return (
    <div>
      <PageHeader crumbs={[{ label: m.home, to: en ? '/' : `/${locale}` }, { label: m.title }]} title={m.title} lede={m.lede} />
      <p className="sr-only" aria-live="polite">
        {said}
      </p>

      {list === null && <LoadingBlock label={m.reading} />}

      {list && list.length > 0 && (
        <section aria-labelledby="saved-heading">
          <h2 id="saved-heading" ref={listHeading} tabIndex={-1} className="text-xl">
            {m.savedCount(list.length)}
          </h2>
          <p className="mt-1 max-w-3xl text-sm text-muted">{m.savedNote}</p>
          <ol className="mt-4 grid list-none gap-5 p-0 lg:grid-cols-2">
            {places.map((p, i) => (
              <li key={keyOf(p)}>
                <WhenVisible
                  placeholder={
                    <div className="min-h-[22rem] rounded-md border border-border p-4 text-muted">{m.scrollLoad(words.name(p))}</div>
                  }
                >
                  <PlaceCard place={p} nowMs={nowMs} quakes={quakes} controls={controls(i, places.length)} words={words} />
                </WhenVisible>
              </li>
            ))}
          </ol>
        </section>
      )}

      {list && list.length === 0 && (
        <section aria-labelledby="empty-heading" className="rounded-md border border-dashed border-border p-5">
          <h2 id="empty-heading" tabIndex={-1} className="text-xl">
            {m.emptyHeading}
          </h2>
          <p className="mt-2 max-w-3xl">{m.emptyText(MAX_SAVED, words.name(place))}</p>
        </section>
      )}

      {list && (
        <section aria-labelledby="add-heading" className="mt-10">
          <h2 id="add-heading" className="text-xl">
            {list.length === 0 ? m.pick : m.add}
          </h2>
          {list.length >= MAX_SAVED && <p className="mt-1 text-sm text-muted">{m.full(MAX_SAVED)}</p>}
          <div className="mt-3">
            <PlacePicker place={place} setPlace={setPlace} now={now} />
          </div>
        </section>
      )}

      {list && list.length === 0 && (
        <div className="mt-6 max-w-3xl">
          <PlaceCard key={keyOf(place)} place={place} nowMs={nowMs} quakes={quakes} words={words} />
        </div>
      )}

      <section aria-labelledby="about-heading" className="mt-14 max-w-3xl">
        <h2 id="about-heading" className="text-2xl">
          {m.aboutHeading}
        </h2>
        <p className="mt-3">{m.about1}</p>
        <p className="mt-3">
          {richText(
            m.about2((p, text) => {
              const l = localPath(p, locale);
              return `[${text}](${l.to})${l.english ? m.inEnglish : ''}`;
            }),
            locale,
          )}
        </p>
      </section>
    </div>
  );
}
