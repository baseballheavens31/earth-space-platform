import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LocateFixed } from 'lucide-react';
import { PLACES, placeForTimeZone } from '../lib/places';
import { viewerTz } from './PlacePicker';

/** "Use my location" into Your place, with a few cities as one-tap alternatives. The location stays in the URL only. */
export function LocationCta() {
  const navigate = useNavigate();
  const [state, setState] = useState<'idle' | 'locating' | 'denied' | 'unavailable'>('idle');
  const home = placeForTimeZone(viewerTz);
  const cities = [home, ...PLACES.filter((p) => ['new-york', 'london', 'tokyo', 'sydney', 'los-angeles'].includes(p.id))]
    .filter((p, i, a): p is NonNullable<typeof p> => !!p && a.findIndex((x) => x?.id === p.id) === i)
    .slice(0, 4);

  function locate() {
    if (!('geolocation' in navigator)) return setState('unavailable');
    setState('locating');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const q = new URLSearchParams({ lat: pos.coords.latitude.toFixed(4), lon: pos.coords.longitude.toFixed(4), name: 'My location' });
        navigate(`/place?${q.toString()}`);
      },
      (err) => setState(err.code === err.PERMISSION_DENIED ? 'denied' : 'unavailable'),
      { maximumAge: 10 * 60_000, timeout: 15_000 },
    );
  }

  return (
    <div className="rounded-2xl border border-border bg-surface p-4 sm:p-5">
      <p className="font-display text-xl">Everything for where you are</p>
      <p className="mt-1 text-sm text-muted">Alerts, forecast, tides, rivers, tonight's sky and the next space station pass.</p>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={locate}
          disabled={state === 'locating'}
          className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-accent px-4 font-medium text-on-accent hover:bg-accent-strong disabled:opacity-70"
        >
          <LocateFixed className="h-4 w-4" aria-hidden="true" />
          {state === 'locating' ? 'Finding you…' : 'Use my location'}
        </button>
        <span className="text-sm text-muted">or</span>
        {cities.map((c) => (
          <Link
            key={c.id}
            to={`/place?place=${c.id}`}
            className="inline-flex min-h-11 items-center rounded-lg border border-border px-3 text-sm font-medium text-text no-underline hover:border-accent"
          >
            {c.name}
          </Link>
        ))}
      </div>
      <p className="mt-2 text-sm text-muted" role="status">
        {state === 'denied' && 'Location was blocked. Pick a city, or allow location for this site in your browser settings.'}
        {state === 'unavailable' && 'Your location could not be found. Pick a city instead.'}
      </p>
    </div>
  );
}
