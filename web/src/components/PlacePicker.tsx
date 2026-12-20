import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { LocateFixed } from 'lucide-react';
import { PLACES, placeForTimeZone, zoneLabel, type Place } from '../lib/places';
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

/** The place in the URL (?place= or ?lat=&lon=), else a preset matching the device's time zone, else New York. */
export function usePlace(): { place: Place; setPlace: (next: Record<string, string>) => void } {
  const [sp, setSp] = useSearchParams();
  const fromUrl = readPlace(sp);
  const place = fromUrl ?? placeForTimeZone(viewerTz) ?? PLACES[0]!;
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
  const [geoMsg, setGeoMsg] = useState<string | null>(null);
  const [manual, setManual] = useState({ lat: '', lon: '' });
  const zone = tz ? zoneLabel(tz, now) : `${zoneLabel(null, now)}, your device's time zone`;

  function choose(next: Record<string, string>) {
    setPlace(next);
    setGeoMsg(null);
  }

  function useMyLocation() {
    if (!('geolocation' in navigator)) {
      setGeoMsg('This browser cannot share a location. Pick a city or enter coordinates instead.');
      return;
    }
    setGeoMsg('Asking your browser for your location…');
    navigator.geolocation.getCurrentPosition(
      (pos) =>
        choose({
          lat: pos.coords.latitude.toFixed(3),
          lon: pos.coords.longitude.toFixed(3),
          name: 'Your location',
        }),
      () => setGeoMsg('Location was not shared. Pick a city or enter coordinates instead.'),
      { maximumAge: 600_000, timeout: 15_000 },
    );
  }

  return (
    <section aria-labelledby="place-heading" className="rounded-md border border-border p-4">
      <h2 id="place-heading" className="font-display text-xl">
        {place.name}
      </h2>
      <p className="mt-1 text-sm text-muted">
        {Math.abs(place.lat).toFixed(2)}° {place.lat >= 0 ? 'N' : 'S'}, {Math.abs(place.lon).toFixed(2)}° {place.lon >= 0 ? 'E' : 'W'}.
        Times are in {zone}.
      </p>
      <div className="mt-3 flex flex-wrap items-end gap-3">
        <label className="text-sm">
          <span className="mb-1 block text-muted">Choose a city</span>
          <select
            className="rounded-md border border-border bg-surface px-3 py-2"
            value={place.id === 'custom' ? '' : place.id}
            onChange={(e) => e.target.value && choose({ place: e.target.value })}
          >
            {place.id === 'custom' && <option value="">Custom location</option>}
            {PLACES.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </label>
        <button
          type="button"
          onClick={useMyLocation}
          className="inline-flex items-center gap-2 rounded-md border border-border bg-surface px-3 py-2 text-sm"
        >
          <LocateFixed className="h-4 w-4" aria-hidden="true" /> Use my location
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
              setGeoMsg('Latitude must be between -90 and 90, and longitude between -180 and 180.');
              return;
            }
            choose({ lat: String(lat), lon: String(lon) });
          }}
        >
          <label className="text-sm">
            <span className="mb-1 block text-muted">Latitude</span>
            <input
              inputMode="decimal"
              className="w-28 rounded-md border border-border bg-surface px-3 py-2"
              placeholder={place.lat.toFixed(2)}
              value={manual.lat}
              onChange={(e) => setManual((m) => ({ ...m, lat: e.target.value }))}
            />
          </label>
          <label className="text-sm">
            <span className="mb-1 block text-muted">Longitude</span>
            <input
              inputMode="decimal"
              className="w-28 rounded-md border border-border bg-surface px-3 py-2"
              placeholder={place.lon.toFixed(2)}
              value={manual.lon}
              onChange={(e) => setManual((m) => ({ ...m, lon: e.target.value }))}
            />
          </label>
          <button type="submit" className="rounded-md border border-border bg-surface px-3 py-2 text-sm">
            Show this place
          </button>
        </form>
      </div>
      <SavedPlaces place={place} choose={choose} />
      {geoMsg && (
        <p role="status" className="mt-2 text-sm text-warn">
          {geoMsg}
        </p>
      )}
      {place.id === 'custom' && (
        <p className="mt-2 text-sm text-muted">
          Your location is used to calculate and look up what this page shows. This site does not store it.
        </p>
      )}
    </section>
  );
}

/** Saved places: one tap to switch, save the current place, remove, or make one the default. */
function SavedPlaces({ place, choose }: { place: Place; choose: (next: Record<string, string>) => void }) {
  const [list, setList] = useState<SavedPlace[] | null>(null);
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
      {list.length > 0 && <span className="text-muted">Saved:</span>}
      {list.map((p, i) => (
        <span key={`${p.lat},${p.lon}`} className="inline-flex items-center overflow-hidden rounded-full border border-border">
          <button
            type="button"
            onClick={() => choose(savedToParams(p))}
            aria-pressed={samePlace(p, place)}
            className={`px-3 py-1 ${samePlace(p, place) ? 'bg-surface-2 font-medium' : ''}`}
          >
            {p.name}
            {i === 0 && <span className="text-muted"> (default)</span>}
          </button>
          <button type="button" onClick={() => storeSaved(list.filter((x) => x !== p))} aria-label={`Remove ${p.name} from saved places`} className="border-l border-border px-2 py-1 text-muted hover:text-text">
            ×
          </button>
        </span>
      ))}
      {!current && list.length < MAX_SAVED && (
        <button type="button" onClick={save} className="rounded-full border border-dashed border-border px-3 py-1">
          Save {place.name}
        </button>
      )}
      {current && list[0] !== current && (
        <button type="button" onClick={() => storeSaved([current, ...list.filter((x) => x !== current)])} className="rounded-full border border-dashed border-border px-3 py-1">
          Make {current.name} the default
        </button>
      )}
    </div>
  );
}
