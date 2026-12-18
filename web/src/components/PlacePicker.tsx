import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { LocateFixed } from 'lucide-react';
import { PLACES, placeForTimeZone, zoneLabel, type Place } from '../lib/places';

export const viewerTz = typeof Intl !== 'undefined' ? Intl.DateTimeFormat().resolvedOptions().timeZone : undefined;

function readPlace(sp: URLSearchParams): Place | null {
  const id = sp.get('place');
  if (id) return PLACES.find((p) => p.id === id) ?? null;
  const lat = Number(sp.get('lat'));
  const lon = Number(sp.get('lon'));
  if (sp.has('lat') && sp.has('lon') && Number.isFinite(lat) && Number.isFinite(lon) && Math.abs(lat) <= 90 && Math.abs(lon) <= 180) {
    return { id: 'custom', name: sp.get('name') || `${lat.toFixed(2)}°, ${lon.toFixed(2)}°`, lat, lon, tz: null };
  }
  return null;
}

/** The place in the URL (?place= or ?lat=&lon=), else a preset matching the device's time zone, else New York. */
export function usePlace(): { place: Place; setPlace: (next: Record<string, string>) => void } {
  const [sp, setSp] = useSearchParams();
  const place = readPlace(sp) ?? placeForTimeZone(viewerTz) ?? PLACES[0]!;
  return {
    place,
    setPlace: (next) => {
      const merged = new URLSearchParams(sp);
      ['place', 'lat', 'lon', 'name'].forEach((k) => merged.delete(k));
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
              placeholder="40.71"
              value={manual.lat}
              onChange={(e) => setManual((m) => ({ ...m, lat: e.target.value }))}
            />
          </label>
          <label className="text-sm">
            <span className="mb-1 block text-muted">Longitude</span>
            <input
              inputMode="decimal"
              className="w-28 rounded-md border border-border bg-surface px-3 py-2"
              placeholder="-74.01"
              value={manual.lon}
              onChange={(e) => setManual((m) => ({ ...m, lon: e.target.value }))}
            />
          </label>
          <button type="submit" className="rounded-md border border-border bg-surface px-3 py-2 text-sm">
            Show this place
          </button>
        </form>
      </div>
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
