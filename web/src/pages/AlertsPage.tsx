import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { PageHeader } from '../components/PageHeader';
import { PlacePicker, usePlace } from '../components/PlacePicker';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { SUPABASE_PUBLISHABLE_KEY, SUPABASE_URL } from '../lib/config';

/** Public half of the push signing key pair (the private half stays on the server). */
const VAPID_PUBLIC = 'BOazWMBbqL_Bd5g1-a6g_THnOj1fEI-jhzcQr8I0F_X5MlIC3_RpRkSBAcVELSjFBVR2lTwqmpcf9NI8MbpVS6o';

type Status = 'checking' | 'unsupported' | 'denied' | 'off' | 'on';
interface Prefs {
  aurora: boolean;
  quakeMin: number | null;
  quakeKm: number;
  warnings: boolean;
  sky: boolean;
}

const b64ToBytes = (b64: string) => {
  const s = atob((b64 + '='.repeat((4 - (b64.length % 4)) % 4)).replace(/-/g, '+').replace(/_/g, '/'));
  return Uint8Array.from(s, (c) => c.charCodeAt(0));
};

async function rpc<T>(name: string, args: Record<string, unknown>): Promise<T> {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/rpc/${name}`, {
    method: 'POST',
    headers: { apikey: SUPABASE_PUBLISHABLE_KEY, 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify(args),
  });
  if (!res.ok) throw new Error(`Our server could not save that (HTTP ${res.status}). Try again.`);
  return res.json() as Promise<T>;
}

async function currentSubscription(): Promise<PushSubscription | null> {
  const reg = await navigator.serviceWorker.getRegistration('/');
  return reg ? reg.pushManager.getSubscription() : null;
}

export default function AlertsPage() {
  usePageTitle('Alerts');
  const nowMs = useNow(60_000);
  const now = useMemo(() => new Date(nowMs), [nowMs]);
  const { place, setPlace } = usePlace();
  const [status, setStatus] = useState<Status>('checking');
  const [saved, setSaved] = useState<{ place_name: string } | null>(null);
  const [prefs, setPrefs] = useState<Prefs>({ aurora: true, quakeMin: 6, quakeKm: 500, warnings: true, sky: true });
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      if (!('serviceWorker' in navigator) || !('PushManager' in window) || !('Notification' in window)) {
        setStatus('unsupported');
        return;
      }
      if (Notification.permission === 'denied') {
        setStatus('denied');
        return;
      }
      const sub = await currentSubscription().catch(() => null);
      if (!sub) {
        setStatus('off');
        return;
      }
      const rows = await rpc<{ place_name: string; aurora: boolean; quake_min: number | null; quake_km: number; warnings: boolean; sky?: boolean }[]>(
        'alerts_settings',
        { p_endpoint: sub.endpoint },
      ).catch(() => []);
      const r = rows[0];
      if (r) {
        setSaved({ place_name: r.place_name });
        setPrefs({ aurora: r.aurora, quakeMin: r.quake_min, quakeKm: r.quake_km, warnings: r.warnings, sky: r.sky ?? false });
        setStatus('on');
      } else setStatus('off');
    })();
  }, []);

  async function turnOn() {
    setBusy(true);
    setMsg(null);
    try {
      const permission = await Notification.requestPermission();
      if (permission !== 'granted') {
        setStatus(permission === 'denied' ? 'denied' : 'off');
        setMsg('Notifications were not allowed, so alerts cannot be sent.');
        return;
      }
      const reg = await navigator.serviceWorker.register('/sw.js', { scope: '/' });
      await navigator.serviceWorker.ready;
      const sub =
        (await reg.pushManager.getSubscription()) ??
        (await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64ToBytes(VAPID_PUBLIC) }));
      const j = sub.toJSON() as { endpoint: string; keys: { p256dh: string; auth: string } };
      await rpc('alerts_subscribe', {
        p_endpoint: j.endpoint,
        p_p256dh: j.keys.p256dh,
        p_auth: j.keys.auth,
        p_lat: place.lat,
        p_lon: place.lon,
        p_place: place.name,
        p_aurora: prefs.aurora,
        p_quake_min: prefs.quakeMin,
        p_quake_km: prefs.quakeKm,
        p_warnings: prefs.warnings,
        p_sky: prefs.sky,
      });
      setSaved({ place_name: place.name });
      setStatus('on');
      setMsg(`Alerts are on for ${place.name}. Send a test to check they arrive.`);
    } catch (err) {
      setMsg((err as Error).message || 'Something stopped alerts from turning on. Try again.');
    } finally {
      setBusy(false);
    }
  }

  async function turnOff() {
    setBusy(true);
    try {
      const sub = await currentSubscription();
      if (sub) {
        await rpc('alerts_unsubscribe', { p_endpoint: sub.endpoint }).catch(() => null);
        await sub.unsubscribe();
      }
      setSaved(null);
      setStatus('off');
      setMsg('Alerts are off, and your place has been deleted from our server.');
    } finally {
      setBusy(false);
    }
  }

  async function test() {
    setMsg(null);
    const sub = await currentSubscription();
    if (!sub) return;
    const res = await fetch(`${SUPABASE_URL}/functions/v1/send-alerts`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', apikey: SUPABASE_PUBLISHABLE_KEY },
      body: JSON.stringify({ test: sub.endpoint }),
    })
      .then((r) => r.json())
      .catch(() => null);
    setMsg(
      res?.ok
        ? 'Test sent. It should appear within a few seconds; if not, check that notifications are allowed for your browser in your device settings.'
        : (res?.reason ?? 'The test could not be sent. Try again in a minute.'),
    );
  }

  const usLike = place.lat > 17 && place.lat < 72 && place.lon < -64;
  return (
    <div>
      <PageHeader
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Alerts' }]}
        title="Aurora, earthquake and storm alerts"
        lede="Get a free notification on this device when the aurora may be visible from your place after dark, when a strong earthquake happens near you, or when a US weather warning covers your place, and reminders before eclipses and meteor showers you can see."
      />

      <p className="max-w-3xl border-l-4 border-warn bg-surface px-4 py-3">
        These alerts are a convenience and can be late or missed. They do not replace official warnings: keep your phone’s emergency alerts
        on and follow your local weather service and officials.
      </p>

      <section aria-labelledby="setup-heading" className="mt-10">
        <h2 id="setup-heading" className="text-3xl">
          {status === 'on' ? `Alerts are on for ${saved?.place_name ?? 'your place'}` : 'Choose your place and alerts'}
        </h2>
        <PlacePicker place={place} setPlace={setPlace} now={now} />

        <fieldset className="mt-6 max-w-2xl space-y-4" disabled={busy || status === 'unsupported' || status === 'checking'}>
          <legend className="sr-only">Which alerts</legend>
          <label className="flex items-start gap-3">
            <input type="checkbox" className="mt-1.5" checked={prefs.aurora} onChange={(e) => setPrefs({ ...prefs, aurora: e.target.checked })} />
            <span>
              <strong className="font-medium">Aurora</strong>: once a night, when NOAA’s model gives at least a 20% chance near your place
              and it is dark there.
            </span>
          </label>
          <div className="flex items-start gap-3">
            <input
              id="quake-on"
              type="checkbox"
              className="mt-1.5"
              checked={prefs.quakeMin !== null}
              onChange={(e) => setPrefs({ ...prefs, quakeMin: e.target.checked ? 6 : null })}
            />
            <div>
              <label htmlFor="quake-on">
                <strong className="font-medium">Earthquakes</strong> near your place
              </label>
              {prefs.quakeMin !== null && (
                <div className="mt-2 flex flex-wrap gap-4 text-sm">
                  <label>
                    Magnitude at least{' '}
                    <select
                      className="rounded-md border border-border bg-surface px-2 py-1"
                      value={prefs.quakeMin}
                      onChange={(e) => setPrefs({ ...prefs, quakeMin: Number(e.target.value) })}
                    >
                      {[4, 4.5, 5, 5.5, 6, 6.5, 7].map((m) => (
                        <option key={m} value={m}>
                          {m}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label>
                    within{' '}
                    <select
                      className="rounded-md border border-border bg-surface px-2 py-1"
                      value={prefs.quakeKm}
                      onChange={(e) => setPrefs({ ...prefs, quakeKm: Number(e.target.value) })}
                    >
                      {[100, 250, 500, 1000, 2000].map((k) => (
                        <option key={k} value={k}>
                          {k} km ({Math.round(k * 0.621)} miles)
                        </option>
                      ))}
                    </select>
                  </label>
                </div>
              )}
            </div>
          </div>
          <label className="flex items-start gap-3">
            <input type="checkbox" className="mt-1.5" checked={prefs.warnings} onChange={(e) => setPrefs({ ...prefs, warnings: e.target.checked })} />
            <span>
              <strong className="font-medium">Weather warnings</strong> (US only): tornado, severe thunderstorm, flash flood, hurricane,
              tropical storm, storm surge, tsunami, extreme wind, blizzard and extreme heat warnings covering your place.
              {!usLike && prefs.warnings && <span className="block text-sm text-muted">Your place is outside the US, so this one will not send anything.</span>}
            </span>
          </label>
          <label className="flex items-start gap-3">
            <input type="checkbox" className="mt-1.5" checked={prefs.sky} onChange={(e) => setPrefs({ ...prefs, sky: e.target.checked })} />
            <span>
              <strong className="font-medium">Eclipses and meteor showers</strong>: a reminder the day before a solar or lunar eclipse
              that can be seen from your place, and on the day of the year’s main meteor shower peaks.
            </span>
          </label>
        </fieldset>

        <div className="mt-6 flex flex-wrap gap-3">
          {status === 'on' ? (
            <>
              <button type="button" onClick={turnOn} disabled={busy} className="rounded-lg bg-trace px-4 py-2 font-medium text-white">
                Save changes for {place.name}
              </button>
              <button type="button" onClick={test} disabled={busy} className="rounded-lg border border-border px-4 py-2">
                Send a test
              </button>
              <button type="button" onClick={turnOff} disabled={busy} className="rounded-lg border border-border px-4 py-2">
                Turn alerts off
              </button>
            </>
          ) : status === 'off' ? (
            <button type="button" onClick={turnOn} disabled={busy} className="rounded-lg bg-trace px-4 py-2 font-medium text-white">
              Turn on alerts for {place.name}
            </button>
          ) : null}
        </div>
        <div role="status" className="mt-3 max-w-2xl">
          {status === 'checking' && <p className="text-muted">Checking this browser…</p>}
          {status === 'unsupported' && (
            <p>
              This browser cannot receive alerts. On iPhone and iPad, first add this site to your Home Screen (Share, then Add to Home Screen)
              and open it from there; elsewhere, use a recent Chrome, Edge, Firefox or Safari.
            </p>
          )}
          {status === 'denied' && (
            <p>
              Notifications are blocked for this site. Allow them in your browser’s site settings (the icon left of the address bar), then
              reload this page.
            </p>
          )}
          {msg && <p className="mt-2">{msg}</p>}
        </div>
      </section>

      <section aria-labelledby="privacy-heading" className="mt-14 max-w-3xl">
        <h2 id="privacy-heading" className="text-3xl">
          What we store
        </h2>
        <p className="mt-3">
          Only what is needed to send the alerts: the place you chose (rounded to about 1 km) and its name, the alerts you picked, and the
          anonymous delivery address your browser creates for notifications. No account, name, email or tracking. Turning alerts off deletes
          all of it. Alerts are sent from this site’s server through your browser’s own notification service.
        </p>
        <p className="mt-3">
          See also <Link to="/aurora-forecast">the aurora forecast</Link>, <Link to="/earthquakes">earthquakes today</Link> and{' '}
          <Link to="/tornado-warnings">storm warnings</Link>.
        </p>
      </section>
    </div>
  );
}
