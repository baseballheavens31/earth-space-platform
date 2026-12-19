-- Push alerts. A visitor's browser subscribes with the place and alert types they choose; every 5 minutes the
-- send-alerts function asks ops_alerts_due() what is new for each subscriber, sends web push notifications,
-- and records them so nothing is sent twice. Only the chosen place is stored (rounded to 0.01°, about 1 km),
-- with no account, name or email. The signing key lives in ops.settings ('vapid_private'), like the cron secret.
create table if not exists public.alert_subscriptions (
  id uuid primary key default gen_random_uuid(),
  endpoint text not null unique check (endpoint ~ '^https://'),
  p256dh text not null,
  auth text not null,
  lat double precision not null check (lat between -90 and 90),
  lon double precision not null check (lon between -180 and 180),
  place_name text not null check (length(place_name) <= 80),
  aurora boolean not null default true,
  quake_min real check (quake_min is null or quake_min between 4 and 9),
  quake_km integer not null default 300 check (quake_km between 50 and 2000),
  warnings boolean not null default true,
  created_at timestamptz not null default now(),
  last_test_at timestamptz
);
alter table public.alert_subscriptions enable row level security;
revoke all on public.alert_subscriptions from anon, authenticated;

create table if not exists ops.alert_log (
  subscription_id uuid not null references public.alert_subscriptions (id) on delete cascade,
  kind text not null,
  key text not null,
  sent_at timestamptz not null default now(),
  primary key (subscription_id, kind, key)
);

-- Subscribe or update. Callable by anyone: knowing a push endpoint is what proves ownership of it.
create or replace function public.alerts_subscribe(
  p_endpoint text, p_p256dh text, p_auth text, p_lat double precision, p_lon double precision, p_place text,
  p_aurora boolean, p_quake_min real, p_quake_km integer, p_warnings boolean)
returns boolean language sql security definer set search_path = '' as $$
  insert into public.alert_subscriptions (endpoint, p256dh, auth, lat, lon, place_name, aurora, quake_min, quake_km, warnings)
  values (p_endpoint, p_p256dh, p_auth, round(p_lat::numeric, 2), round(p_lon::numeric, 2), left(coalesce(p_place, ''), 80),
          coalesce(p_aurora, true), p_quake_min, coalesce(p_quake_km, 300), coalesce(p_warnings, true))
  on conflict (endpoint) do update set p256dh = excluded.p256dh, auth = excluded.auth, lat = excluded.lat, lon = excluded.lon,
    place_name = excluded.place_name, aurora = excluded.aurora, quake_min = excluded.quake_min, quake_km = excluded.quake_km,
    warnings = excluded.warnings
  returning true;
$$;

create or replace function public.alerts_unsubscribe(p_endpoint text)
returns boolean language sql security definer set search_path = '' as $$
  with d as (delete from public.alert_subscriptions where endpoint = p_endpoint returning 1) select exists (select 1 from d);
$$;

-- The current settings for an endpoint, so the page can show them. Returns nothing for unknown endpoints.
create or replace function public.alerts_settings(p_endpoint text)
returns table (place_name text, lat double precision, lon double precision, aurora boolean, quake_min real, quake_km integer, warnings boolean)
language sql security definer set search_path = '' stable as $$
  select place_name, lat, lon, aurora, quake_min, quake_km, warnings from public.alert_subscriptions where endpoint = p_endpoint;
$$;

grant execute on function public.alerts_subscribe(text, text, text, double precision, double precision, text, boolean, real, integer, boolean) to anon, authenticated;
grant execute on function public.alerts_unsubscribe(text) to anon, authenticated;
grant execute on function public.alerts_settings(text) to anon, authenticated;

-- What to send now: earthquakes and aurora (warnings are fetched per place by the function from NWS).
create or replace function public.ops_alerts_due()
returns table (subscription_id uuid, endpoint text, p256dh text, auth text, lat double precision, lon double precision,
               place_name text, warnings boolean, kind text, key text, title text, body text, url text)
language sql security definer set search_path = '' stable as $$
  -- Earthquakes in the last 30 minutes at or above the subscriber's magnitude, within their distance.
  select s.id, s.endpoint, s.p256dh, s.auth, s.lat, s.lon, s.place_name, s.warnings,
         'quake', e.provider_event_id,
         format('M%s earthquake %s km from %s', round(q.magnitude::numeric, 1), round(extensions.st_distance(e.geom, extensions.st_setsrid(extensions.st_makepoint(s.lon, s.lat), 4326)::extensions.geography) / 1000), s.place_name),
         coalesce(e.place, e.title),
         '/earthquakes/' || e.provider_event_id
  from public.alert_subscriptions s
  join public.events e on e.kind = 'earthquake' and e.occurred_at > now() - interval '30 minutes'
  join public.event_earthquakes q on q.event_id = e.id
  where s.quake_min is not null and q.magnitude >= s.quake_min
    and extensions.st_dwithin(e.geom, extensions.st_setsrid(extensions.st_makepoint(s.lon, s.lat), 4326)::extensions.geography, s.quake_km * 1000)
    and not exists (select 1 from ops.alert_log l where l.subscription_id = s.id and l.kind = 'quake' and l.key = e.provider_event_id)
  union all
  -- Aurora: one alert per night when the chance overhead or toward the pole is at least 20%. Darkness is
  -- checked by the function.
  select s.id, s.endpoint, s.p256dh, s.auth, s.lat, s.lon, s.place_name, s.warnings,
         'aurora', to_char(now() at time zone 'UTC' - interval '12 hours', 'YYYY-MM-DD'),
         format('Aurora possible tonight from %s', s.place_name),
         format('NOAA''s model gives a %s%% chance nearby. Look %s from somewhere dark.',
                greatest((public.aurora_at(s.lat, s.lon)->>'chance')::int, (public.aurora_at(s.lat, s.lon)->>'polewardMax')::int),
                case when s.lat >= 0 then 'north' else 'south' end),
         '/space-weather?lat=' || s.lat || '&lon=' || s.lon || '&name=' || replace(s.place_name, ' ', '+')
  from public.alert_subscriptions s
  where s.aurora and abs(s.lat) >= 30
    and greatest(coalesce((public.aurora_at(s.lat, s.lon)->>'chance')::int, 0), coalesce((public.aurora_at(s.lat, s.lon)->>'polewardMax')::int, 0)) >= 20
    and not exists (select 1 from ops.alert_log l where l.subscription_id = s.id and l.kind = 'aurora'
                      and l.key = to_char(now() at time zone 'UTC' - interval '12 hours', 'YYYY-MM-DD'));
$$;

create or replace function public.ops_alert_sent(p_subscription uuid, p_kind text, p_key text)
returns void language sql security definer set search_path = '' as $$
  insert into ops.alert_log (subscription_id, kind, key) values (p_subscription, p_kind, p_key) on conflict do nothing;
$$;

create or replace function public.ops_alert_gone(p_endpoint text)
returns void language sql security definer set search_path = '' as $$
  delete from public.alert_subscriptions where endpoint = p_endpoint;
$$;

-- Subscribers who want warnings, for the function to check with NWS (US only, so a rough US box).
create or replace function public.ops_warning_subscribers()
returns table (subscription_id uuid, endpoint text, p256dh text, auth text, lat double precision, lon double precision, place_name text)
language sql security definer set search_path = '' stable as $$
  select id, endpoint, p256dh, auth, lat, lon, place_name from public.alert_subscriptions
  where warnings and lat between 17 and 72 and (lon between -180 and -64 or lon between 144 and 146);
$$;

create or replace function public.ops_warning_sent(p_subscription uuid, p_alert_id text)
returns boolean language sql security definer set search_path = '' as $$
  with i as (insert into ops.alert_log (subscription_id, kind, key) values (p_subscription, 'warning', p_alert_id)
             on conflict do nothing returning 1)
  select exists (select 1 from i);
$$;

create or replace function public.ops_vapid_private()
returns text language sql security definer set search_path = '' stable as $$
  select value from ops.settings where key = 'vapid_private';
$$;

-- Test notification: at most one a minute per subscription.
create or replace function public.alerts_claim_test(p_endpoint text)
returns table (endpoint text, p256dh text, auth text, place_name text)
language sql security definer set search_path = '' as $$
  update public.alert_subscriptions set last_test_at = now()
  where endpoint = p_endpoint and (last_test_at is null or last_test_at < now() - interval '1 minute')
  returning endpoint, p256dh, auth, place_name;
$$;

revoke all on function public.ops_alerts_due() from public, anon, authenticated;
revoke all on function public.ops_alert_sent(uuid, text, text) from public, anon, authenticated;
revoke all on function public.ops_alert_gone(text) from public, anon, authenticated;
revoke all on function public.ops_warning_subscribers() from public, anon, authenticated;
revoke all on function public.ops_warning_sent(uuid, text) from public, anon, authenticated;
revoke all on function public.ops_vapid_private() from public, anon, authenticated;
revoke all on function public.alerts_claim_test(text) from public, anon, authenticated;
grant execute on function public.ops_alerts_due(), public.ops_alert_sent(uuid, text, text), public.ops_alert_gone(text),
  public.ops_warning_subscribers(), public.ops_warning_sent(uuid, text), public.ops_vapid_private(), public.alerts_claim_test(text) to service_role;


select cron.schedule('send-alerts', '*/5 * * * *', $$
  select net.http_post(
    url := 'https://clwvkuoquprsagwokkit.supabase.co/functions/v1/send-alerts',
    headers := jsonb_build_object('Content-Type', 'application/json', 'x-cron-secret', (select value from ops.settings where key = 'cron_secret')),
    body := '{}'::jsonb,
    timeout_milliseconds := 60000)
$$);
