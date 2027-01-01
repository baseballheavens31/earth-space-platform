import { twinFor } from '../i18n/twins';
import { useEffect, useState } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import { LocateFixed } from 'lucide-react';
import { PLACES, placeForTimeZone, zoneLabel, type Place } from '../lib/places';
import { useI18n } from '../i18n/useLocale';
import { cityName } from '../i18n/places';
import { cachedZone, offsetName, tzFromCoords } from '../lib/tzFromCoords';
import { isPrerender, longDateIn, PRERENDER_PLACE } from '../lib/prerender';
import { loadSaved, MAX_SAVED, onSavedChange, samePlace, savedToParams, storeSaved, type SavedPlace } from '../lib/savedPlaces';

export const viewerTz = typeof Intl !== 'undefined' ? Intl.DateTimeFormat().resolvedOptions().timeZone : undefined;

function readPlace(sp: URLSearchParams): Place | null {
  const id = sp.get('place');
  if (id) return PLACES.find((p) => p.id === id) ?? null;
  const lat = Number(sp.get('lat'));
  const lon = Number(sp.get('lon'));
  if (sp.has('lat') && sp.has('lon') && Number.isFinite(lat) && Number.isFinite(lon) && Math.abs(lat) <= 90 && Math.abs(lon) <= 180) {
    // An optional time zone (city pages pass one) is used only if the browser recognises it.
    const tzParam = sp.get('tz');
    let tz: string | null = null;
    if (tzParam) {
      try {
        new Intl.DateTimeFormat('en-US', { timeZone: tzParam });
        tz = tzParam;
      } catch {
        tz = null;
      }
    }
    return { id: 'custom', name: sp.get('name') || `${lat.toFixed(2)}°, ${lon.toFixed(2)}°`, lat, lon, tz };
  }
  return null;
}

/**
 * A custom place without a known zone gets one guessed from its coordinates (tzFromCoords.ts, loaded only then),
 * so its times are not shown in the visitor's own zone. Until the guess loads, tz stays null.
 */
export function useGuessedZone(place: Place): Place {
  const needs = place.id === 'custom' && !place.tz;
  const [, rerender] = useState(0);
  const hit = needs ? cachedZone(place.lat, place.lon) : undefined;
  useEffect(() => {
    if (!needs || hit) return;
    let live = true;
    void tzFromCoords(place.lat, place.lon).then(() => live && rerender((n) => n + 1));
    return () => {
      live = false;
    };
  }, [needs, hit, place.lat, place.lon]);
  return hit ? { ...place, tz: hit.tz, zoneGuess: hit } : place;
}

/**
 * The place in the URL (?place= or ?lat=&lon=), else a preset matching the device's time zone, else New York.
 * The prerendered HTML is always for the address's place or New York (lib/prerender.ts), whatever zone the build
 * machine runs in.
 */
export function usePlace(): { place: Place; setPlace: (next: Record<string, string>) => void } {
  const [sp, setSp] = useSearchParams();
  const fromUrl = readPlace(sp);
  const place = useGuessedZone(fromUrl ?? (isPrerender() ? PRERENDER_PLACE : (placeForTimeZone(viewerTz) ?? PLACES[0]!)));
  useEffect(() => {
    if (fromUrl) return;
    const home = loadSaved()[0];
    if (!home) return;
    const merged = new URLSearchParams(sp);
    Object.entries(savedToParams(home)).forEach(([k, v]) => merged.set(k, v));
    setSp(merged, { replace: true });
    // Only on arrival: once a place is in the address the visitor's choice wins.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [!!fromUrl]);
  return {
    place,
    setPlace: (next) => {
      const merged = new URLSearchParams(sp);
      ['place', 'lat', 'lon', 'name', 'tz'].forEach((k) => merged.delete(k));
      Object.entries(next).forEach(([k, v]) => merged.set(k, v));
      setSp(merged, { replace: true });
    },
  };
}

/** City list, "use my location" and manual coordinates. The location never leaves the page. */
export function PlacePicker({ place, setPlace, now }: { place: Place; setPlace: (next: Record<string, string>) => void; now: Date }) {
  const tz = place.tz;
  const { locale, common, f } = useI18n();
  const m = common.picker;
  const [geoMsg, setGeoMsg] = useState<string | null>(null);
  const [manual, setManual] = useState({ lat: '', lon: '' });
  const g = place.zoneGuess;
  const zone = !tz
    ? m.deviceZone(zoneLabel(null, now))
    : !g
      ? zoneLabel(tz, now)
      : g.how === 'longitude'
        ? m.zoneFromLongitude(offsetName(tz))
        : m.zoneFromCity(zoneLabel(tz, now), tz, g.city ?? '', g.how !== 'city');
  const shown = place.id === 'custom' ? place.name : cityName(place.name, locale);

  function choose(next: Record<string, string>) {
    setPlace(next);
    setGeoMsg(null);
  }

  function useMyLocation() {
    if (!('geolocation' in navigator)) {
      setGeoMsg(m.noGeo);
      return;
    }
    setGeoMsg(m.asking);
    navigator.geolocation.getCurrentPosition(
      (pos) =>
        choose({
          lat: pos.coords.latitude.toFixed(3),
          lon: pos.coords.longitude.toFixed(3),
          name: m.yourLocation,
        }),
      () => setGeoMsg(m.notShared),
      { maximumAge: 600_000, timeout: 15_000 },
    );
  }

  return (
    <section aria-labelledby="place-heading" className="rounded-md border border-border p-4">
      <h2 id="place-heading" className="font-display text-xl">
        {shown}
      </h2>
      <p className="mt-1 text-sm text-muted">
        {m.coords(
          f.num(Math.abs(place.lat), 2),
          place.lat >= 0 ? m.north : m.south,
          f.num(Math.abs(place.lon), 2),
          place.lon >= 0 ? m.east : m.west,
        )}{' '}
        {m.timesIn(zone)}
      </p>
      <PrerenderNote place={shown} now={now} tz={tz} />
      <div className="mt-3 flex flex-wrap items-end gap-3">
        <label className="text-sm">
          <span className="mb-1 block text-muted">{m.chooseCity}</span>
          <select
            className="rounded-md border border-border bg-surface px-3 py-2"
            value={place.id === 'custom' ? '' : place.id}
            onChange={(e) => e.target.value && choose({ place: e.target.value })}
          >
            {place.id === 'custom' && <option value="">{m.custom}</option>}
            {PLACES.map((p) => (
              <option key={p.id} value={p.id}>
                {cityName(p.name, locale)}
              </option>
            ))}
          </select>
        </label>
        <button
          type="button"
          onClick={useMyLocation}
          className="inline-flex items-center gap-2 rounded-md border border-border bg-surface px-3 py-2 text-sm"
        >
          <LocateFixed className="h-4 w-4" aria-hidden="true" /> {m.useMine}
        </button>
        <form
          className="flex flex-wrap items-end gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            const lat = Number(manual.lat);
            const lon = Number(manual.lon);
            if (
              !Number.isFinite(lat) ||
              !Number.isFinite(lon) ||
              Math.abs(lat) > 90 ||
              Math.abs(lon) > 180 ||
              manual.lat === '' ||
              manual.lon === ''
            ) {
              setGeoMsg(m.badCoords);
              return;
            }
            choose({ lat: String(lat), lon: String(lon) });
          }}
        >
          <label className="text-sm">
            <span className="mb-1 block text-muted">{m.latitude}</span>
            <input
              inputMode="decimal"
              className="w-28 rounded-md border border-border bg-surface px-3 py-2"
              placeholder={place.lat.toFixed(2)}
              value={manual.lat}
              onChange={(e) => setManual((m) => ({ ...m, lat: e.target.value }))}
            />
          </label>
          <label className="text-sm">
            <span className="mb-1 block text-muted">{m.longitude}</span>
            <input
              inputMode="decimal"
              className="w-28 rounded-md border border-border bg-surface px-3 py-2"
              placeholder={place.lon.toFixed(2)}
              value={manual.lon}
              onChange={(e) => setManual((m) => ({ ...m, lon: e.target.value }))}
            />
          </label>
          <button type="submit" className="rounded-md border border-border bg-surface px-3 py-2 text-sm">
            {m.show}
          </button>
        </form>
      </div>
      <SavedPlaces place={place} choose={choose} />
      {geoMsg && (
        <p role="status" className="mt-2 text-sm text-warn">
          {geoMsg}
        </p>
      )}
      {place.id === 'custom' && <p className="mt-2 text-sm text-muted">{m.privacy}</p>}
    </section>
  );
}

/** Saved places: one tap to switch, save the current place, remove, or make one the default. */
function SavedPlaces({ place, choose }: { place: Place; choose: (next: Record<string, string>) => void }) {
  const { locale, common } = useI18n();
  const m = common.picker;
  const label = (p: { name: string; id?: string }) => (p.id ? cityName(p.name, locale) : p.name);
  const [list, setList] = useState<SavedPlace[] | null>(null);
  const myPlaces = locale === 'en' ? '/my-places' : (twinFor('/my-places', locale) ?? '/my-places');
  const onMyPlaces = useLocation().pathname === myPlaces;
  useEffect(() => {
    setList(loadSaved());
    return onSavedChange(() => setList(loadSaved()));
  }, []);
  if (!list) return null;
  const current = list.find((p) => samePlace(p, place));
  const save = () =>
    storeSaved([...list, { name: place.name, lat: place.lat, lon: place.lon, ...(place.id !== 'custom' ? { id: place.id } : {}) }]);
  return (
    <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
      {list.length > 0 && <span className="text-muted">{m.saved}</span>}
      {list.map((p, i) => (
        <span key={`${p.lat},${p.lon}`} className="inline-flex items-center overflow-hidden rounded-full border border-border">
          <button
            type="button"
            onClick={() => choose(savedToParams(p))}
            aria-pressed={samePlace(p, place)}
            className={`px-3 py-1 ${samePlace(p, place) ? 'bg-surface-2 font-medium' : ''}`}
          >
            {label(p)}
            {i === 0 && <span className="text-muted">{m.defaultMark}</span>}
          </button>
          <button
            type="button"
            onClick={() => storeSaved(list.filter((x) => x !== p))}
            aria-label={m.remove(label(p))}
            className="border-l border-border px-2 py-1 text-muted hover:text-text"
          >
            ×
          </button>
        </span>
      ))}
      {!current && list.length < MAX_SAVED && (
        <button type="button" onClick={save} className="rounded-full border border-dashed border-border px-3 py-1">
          {m.save(place.id === 'custom' ? place.name : cityName(place.name, locale))}
        </button>
      )}
      {current && list[0] !== current && (
        <button
          type="button"
          onClick={() => storeSaved([current, ...list.filter((x) => x !== current)])}
          className="rounded-full border border-dashed border-border px-3 py-1"
        >
          {m.makeDefault(label(current))}
        </button>
      )}
      {list.length > 0 && !onMyPlaces && (
        <Link to={myPlaces} className="px-1">
          {m.seeAll}
        </Link>
      )}
    </div>
  );
}

/**
 * Only in the prerendered HTML: which place and day the page was worked out for, so a reader (or a search
 * engine) never takes a build-day answer for the current one. The browser's own render leaves it out.
 * Without a place (a city page, which stays on its city; a page with no place), it names the day only.
 */
export function PrerenderNote({ place, now, tz, className = 'mt-1 text-sm text-muted' }: { place?: string; now: Date; tz: string | null; className?: string }) {
  const { locale, common } = useI18n();
  if (!isPrerender()) return null;
  const date = longDateIn(locale, now, tz);
  return (
    <p className={className} data-prerender-note="">
      {place ? common.picker.prepared(place, date) : common.picker.preparedOn(date)}
    </p>
  );
}
