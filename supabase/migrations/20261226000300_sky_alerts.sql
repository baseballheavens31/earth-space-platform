-- Eclipse and meteor shower reminders for phone alerts. Events are precomputed by tools/build-sky-events.ts
-- (astronomy-engine, the same maths as the site) and stored with where on Earth each is visible. The send-alerts
-- function needs no change: ops_alerts_due() returns these as kind 'sky'.
create table if not exists ops.sky_events (
  key text primary key,
  kind text not null check (kind in ('eclipse', 'meteors')),
  notify_at timestamptz not null,
  event_at timestamptz not null,
  title text not null,
  body text not null,
  url text not null,
  visible jsonb -- [[lat, lonFrom, lonTo], ...] on a 3-degree grid; null means anywhere the sky is dark
);
alter table ops.sky_events enable row level security;

alter table public.alert_subscriptions add column if not exists sky boolean not null default false;

drop function if exists public.alerts_subscribe(text, text, text, double precision, double precision, text, boolean, real, integer, boolean);
create or replace function public.alerts_subscribe(
  p_endpoint text, p_p256dh text, p_auth text, p_lat double precision, p_lon double precision, p_place text,
  p_aurora boolean, p_quake_min real, p_quake_km integer, p_warnings boolean, p_sky boolean default false)
returns boolean language sql security definer set search_path = '' as $$
  insert into public.alert_subscriptions (endpoint, p256dh, auth, lat, lon, place_name, aurora, quake_min, quake_km, warnings, sky)
  values (p_endpoint, p_p256dh, p_auth, round(p_lat::numeric, 2), round(p_lon::numeric, 2), left(coalesce(p_place, ''), 80),
          coalesce(p_aurora, true), p_quake_min, coalesce(p_quake_km, 300), coalesce(p_warnings, true), coalesce(p_sky, false))
  on conflict (endpoint) do update set p256dh = excluded.p256dh, auth = excluded.auth, lat = excluded.lat, lon = excluded.lon,
    place_name = excluded.place_name, aurora = excluded.aurora, quake_min = excluded.quake_min, quake_km = excluded.quake_km,
    warnings = excluded.warnings, sky = excluded.sky
  returning true;
$$;
grant execute on function public.alerts_subscribe(text, text, text, double precision, double precision, text, boolean, real, integer, boolean, boolean) to anon, authenticated;

drop function if exists public.alerts_settings(text);
create or replace function public.alerts_settings(p_endpoint text)
returns table (place_name text, lat double precision, lon double precision, aurora boolean, quake_min real, quake_km integer, warnings boolean, sky boolean)
language sql security definer set search_path = '' stable as $$
  select place_name, lat, lon, aurora, quake_min, quake_km, warnings, sky from public.alert_subscriptions where endpoint = p_endpoint;
$$;
grant execute on function public.alerts_settings(text) to anon, authenticated;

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
                      and l.key = to_char(now() at time zone 'UTC' - interval '12 hours', 'YYYY-MM-DD'))
  union all
  -- Eclipses and meteor shower peaks visible from the subscriber's place, once each, from notify_at until the event.
  select s.id, s.endpoint, s.p256dh, s.auth, s.lat, s.lon, s.place_name, s.warnings,
         'sky', k.key, k.title, k.body, k.url
  from public.alert_subscriptions s
  join ops.sky_events k on now() >= k.notify_at and now() < k.event_at
  where s.sky
    -- Daytime or evening where they are (sun time from longitude), so nobody is woken at night.
    and extract(hour from (now() at time zone 'UTC') + make_interval(mins => round(s.lon * 4)::int)) between 8 and 20
    and (k.visible is null or exists (
      select 1 from jsonb_array_elements(k.visible) r
      where abs((r->>0)::float8 - s.lat) <= 1.5 and s.lon between (r->>1)::float8 - 1.5 and (r->>2)::float8 + 1.5))
    and not exists (select 1 from ops.alert_log l where l.subscription_id = s.id and l.kind = 'sky' and l.key = k.key);
$$;
revoke all on function public.ops_alerts_due() from public, anon, authenticated;
grant execute on function public.ops_alerts_due() to service_role;

-- Generated by tools/build-sky-events.ts on 2026-12-26; rerun to extend past 2029.
insert into ops.sky_events (key, kind, notify_at, event_at, title, body, url, visible) values
('solar-2027-02-06', 'eclipse', '2027-02-05T15:59:32.957Z', '2027-02-06T15:59:32.957Z', 'Solar eclipse tomorrow', 'An annular solar eclipse is visible from your area. Never look at the Sun without certified eclipse glasses.', '/eclipses/2027-02-06', '[[-75,-129,-72],[-72,-147,-54],[-69,-159,-42],[-66,-168,-36],[-63,-171,-30],[-60,-165,-27],[-57,-162,-24],[-54,-159,-21],[-51,-156,-18],[-48,-153,-15],[-45,-153,-12],[-42,-150,-9],[-39,-147,-6],[-36,-147,-3],[-33,-144,0],[-30,-141,6],[-27,-141,12],[-24,-138,21],[-21,-135,30],[-18,-135,-105],[-18,-78,30],[-15,-132,-117],[-15,-72,27],[-12,-129,-129],[-12,-66,27],[-9,-63,27],[-6,-60,24],[-3,-57,24],[0,-54,21],[3,-51,21],[6,-48,21],[9,-45,18],[12,-42,18],[15,-39,15],[18,-36,15],[21,-30,12],[24,-24,9],[27,-18,9],[30,-9,6],[33,0,3]]'::jsonb),
('solar-2027-08-02', 'eclipse', '2027-08-01T10:06:34.636Z', '2027-08-02T10:06:34.636Z', 'Solar eclipse tomorrow', 'A total solar eclipse is visible from your area. Never look at the Sun without certified eclipse glasses.', '/eclipses/2027-08-02', '[[-36,81,90],[-33,75,93],[-30,66,93],[-27,63,96],[-24,57,99],[-21,51,99],[-18,48,102],[-15,45,102],[-12,39,102],[-9,36,105],[-6,33,105],[-3,30,108],[0,27,108],[3,-42,-42],[3,24,108],[6,-45,-33],[6,18,108],[9,-48,-21],[9,12,111],[12,-48,105],[15,-51,96],[18,-51,90],[21,-54,84],[24,-54,81],[27,-57,75],[30,-57,72],[33,-60,69],[36,-60,66],[39,-63,63],[42,-66,57],[45,-66,54],[48,-69,51],[51,-66,45],[54,-57,39],[57,-48,30],[60,-33,21]]'::jsonb),
('solar-2028-01-26', 'eclipse', '2028-01-25T15:07:42.381Z', '2028-01-26T15:07:42.381Z', 'Solar eclipse tomorrow', 'An annular solar eclipse is visible from your area. Never look at the Sun without certified eclipse glasses.', '/eclipses/2028-01-26', '[[-30,-84,-63],[-27,-96,-51],[-24,-108,-45],[-21,-117,-39],[-18,-123,-36],[-15,-123,-33],[-12,-123,-30],[-9,-123,-27],[-6,-123,-24],[-3,-123,-21],[0,-123,-18],[3,-123,-15],[6,-120,-9],[9,-120,-3],[12,-120,3],[15,-120,9],[18,-120,18],[21,-117,21],[24,-117,21],[27,-117,21],[30,-117,21],[33,-114,-96],[33,-69,21],[36,-114,-105],[36,-63,21],[39,-60,18],[42,-57,18],[45,-54,15],[48,-51,15],[51,-48,12],[54,-45,9],[57,-42,6],[60,-36,3],[63,-33,0],[66,-30,-9],[69,-24,-18]]'::jsonb),
('solar-2028-07-22', 'eclipse', '2028-07-21T02:55:24.627Z', '2028-07-22T02:55:24.627Z', 'Solar eclipse tomorrow', 'A total solar eclipse is visible from your area. Never look at the Sun without certified eclipse glasses.', '/eclipses/2028-07-22', '[[-69,102,159],[-66,90,171],[-63,-180,-180],[-63,84,177],[-60,-180,-174],[-60,81,177],[-57,-180,-171],[-57,78,177],[-54,-180,-168],[-54,75,177],[-51,-180,-165],[-51,72,177],[-48,-180,-165],[-48,69,177],[-45,-180,-162],[-45,69,177],[-42,-180,-162],[-42,69,177],[-39,-180,-162],[-39,66,177],[-36,-180,-162],[-36,66,177],[-33,-180,-159],[-33,66,177],[-30,-180,-159],[-30,63,177],[-27,-180,-165],[-27,63,177],[-24,-180,-174],[-24,63,177],[-21,-180,-180],[-21,63,177],[-18,63,174],[-15,63,168],[-12,63,165],[-9,63,162],[-6,63,156],[-3,63,153],[0,63,150],[3,63,147],[6,69,141],[9,75,138],[12,84,132],[15,96,123]]'::jsonb),
('solar-2029-01-14', 'eclipse', '2029-01-13T17:12:28.816Z', '2029-01-14T17:12:28.816Z', 'Solar eclipse tomorrow', 'A partial solar eclipse is visible from your area. Never look at the Sun without certified eclipse glasses.', '/eclipses/2029-01-14', '[[12,-108,-96],[15,-120,-87],[18,-129,-81],[21,-138,-78],[24,-144,-72],[27,-147,-69],[30,-147,-66],[33,-147,-63],[36,-147,-57],[39,-147,-54],[42,-147,-48],[45,-147,-42],[48,-144,-36],[51,-144,-30],[54,-141,-27],[57,-141,-30],[60,-138,-30],[63,-132,-36],[66,-123,-42],[69,-108,-90],[69,-75,-60]]'::jsonb),
('solar-2029-06-12', 'eclipse', '2029-06-11T04:04:55.151Z', '2029-06-12T04:04:55.151Z', 'Solar eclipse tomorrow', 'A partial solar eclipse is visible from your area. Never look at the Sun without certified eclipse glasses.', '/eclipses/2029-06-12', '[[51,-135,-123],[51,3,3],[54,-141,-117],[54,-3,9],[57,-147,-108],[57,-12,15],[60,-153,-99],[60,-21,21],[63,-156,-87],[63,-36,24],[66,-162,30],[69,-165,36],[72,-174,42],[75,-180,51],[78,-180,63],[78,168,177],[81,-180,87],[81,144,177],[84,-180,177],[87,-180,177]]'::jsonb),
('solar-2029-07-11', 'eclipse', '2029-07-10T15:36:03.870Z', '2029-07-11T15:36:03.870Z', 'Solar eclipse tomorrow', 'A partial solar eclipse is visible from your area. Never look at the Sun without certified eclipse glasses.', '/eclipses/2029-07-11', '[[-66,-90,-66],[-63,-99,-66],[-60,-102,-69],[-57,-96,-72],[-54,-87,-78]]'::jsonb),
('solar-2029-12-05', 'eclipse', '2029-12-04T15:02:39.906Z', '2029-12-05T15:02:39.906Z', 'Solar eclipse tomorrow', 'A partial solar eclipse is visible from your area. Never look at the Sun without certified eclipse glasses.', '/eclipses/2029-12-05', '[[-87,-180,177],[-84,-180,177],[-81,-180,177],[-78,-180,177],[-75,-180,177],[-72,-180,177],[-69,-180,177],[-66,-180,123],[-66,138,177],[-63,-180,105],[-63,159,177],[-60,-180,-69],[-60,-24,93],[-60,171,177],[-57,-180,-81],[-57,-9,84],[-54,-174,-90],[-54,0,78],[-51,-168,-99],[-51,9,72],[-48,-162,-105],[-48,15,66],[-45,-159,-111],[-45,21,60],[-42,-153,-117],[-42,30,57],[-39,-150,-123],[-39,36,51],[-36,-144,-132],[-36,42,45],[-33,-141,-138]]'::jsonb),
('lunar-2028-01-12', 'eclipse', '2028-01-11T04:13:00.859Z', '2028-01-12T04:13:00.859Z', 'Lunar eclipse tomorrow', 'A partial lunar eclipse is visible from your area, safe to watch with your eyes.', '/eclipses/2028-01-12', '[[-66,-84,-39],[-63,-99,-24],[-60,-108,-15],[-57,-114,-6],[-54,-120,-3],[-51,-126,3],[-48,-129,6],[-45,-132,9],[-42,-135,12],[-39,-135,15],[-36,-138,15],[-33,-141,18],[-30,-141,21],[-27,-144,21],[-24,-144,24],[-21,-147,24],[-18,-147,27],[-15,-150,27],[-12,-150,30],[-9,-153,30],[-6,-153,30],[-3,-156,33],[0,-156,33],[3,-156,36],[6,-159,36],[9,-159,39],[12,-162,39],[15,-162,39],[18,-165,42],[21,-165,42],[24,-168,45],[27,-168,45],[30,-171,48],[33,-171,51],[36,-174,51],[39,-177,54],[42,-177,57],[45,-180,60],[48,-180,60],[48,177,177],[51,-180,66],[51,174,177],[54,-180,69],[54,171,177],[57,-180,75],[57,165,177],[60,-180,81],[60,159,177],[63,-180,87],[63,150,177],[66,-180,102],[66,138,177],[69,-180,177],[72,-180,177],[75,-180,177],[78,-180,177],[81,-180,177],[84,-180,177],[87,-180,177]]'::jsonb),
('lunar-2028-07-06', 'eclipse', '2028-07-05T18:19:38.379Z', '2028-07-06T18:19:38.379Z', 'Lunar eclipse tomorrow', 'A partial lunar eclipse is visible from your area, safe to watch with your eyes.', '/eclipses/2028-07-06', '[[-87,-180,177],[-84,-180,177],[-81,-180,177],[-78,-180,177],[-75,-180,177],[-72,-180,177],[-69,-180,177],[-66,-180,-96],[-66,-90,177],[-63,-180,-111],[-63,-75,177],[-60,-180,-120],[-60,-66,177],[-57,-180,-126],[-57,-60,177],[-54,-180,-132],[-54,-54,177],[-51,-180,-135],[-51,-51,177],[-48,-180,-141],[-48,-48,177],[-45,-180,-144],[-45,-45,177],[-42,-180,-144],[-42,-42,177],[-39,-180,-147],[-39,-39,177],[-36,-180,-150],[-36,-36,177],[-33,-180,-153],[-33,-36,177],[-30,-180,-153],[-30,-33,177],[-27,-180,-156],[-27,-30,177],[-24,-180,-156],[-24,-30,177],[-21,-180,-159],[-21,-27,177],[-18,-180,-159],[-18,-27,177],[-15,-180,-162],[-15,-24,177],[-12,-180,-162],[-12,-24,177],[-9,-180,-165],[-9,-24,177],[-6,-180,-165],[-6,-21,177],[-3,-180,-168],[-3,-21,177],[0,-180,-168],[0,-18,177],[3,-180,-168],[3,-18,177],[6,-180,-171],[6,-15,177],[9,-180,-171],[9,-15,177],[12,-180,-174],[12,-15,177],[15,-180,-174],[15,-12,177],[18,-180,-177],[18,-12,177],[21,-180,-177],[21,-9,177],[24,-180,-180],[24,-9,177],[27,-180,-180],[27,-6,177],[30,-3,177],[33,-3,174],[36,0,174],[39,3,171],[42,3,168],[45,6,165],[48,9,162],[51,12,159],[54,18,156],[57,24,150],[60,30,141],[63,39,132],[66,57,111]]'::jsonb),
('lunar-2028-12-31', 'eclipse', '2028-12-30T16:51:54.549Z', '2028-12-31T16:51:54.549Z', 'Lunar eclipse tomorrow', 'A total lunar eclipse is visible from your area, safe to watch with your eyes.', '/eclipses/2028-12-31', '[[-66,72,138],[-63,54,162],[-60,42,171],[-57,-180,-180],[-57,36,177],[-54,-180,-177],[-54,30,177],[-51,-180,-171],[-51,27,177],[-48,-180,-168],[-48,24,177],[-45,-180,-165],[-45,21,177],[-42,-180,-162],[-42,18,177],[-39,-180,-159],[-39,15,177],[-36,-180,-156],[-36,12,177],[-33,-180,-156],[-33,12,177],[-30,-180,-153],[-30,9,177],[-27,-180,-153],[-27,6,177],[-24,-180,-150],[-24,6,177],[-21,-180,-147],[-21,3,177],[-18,-180,-147],[-18,3,177],[-15,-180,-147],[-15,0,177],[-12,-180,-144],[-12,0,177],[-9,-180,-144],[-9,0,177],[-6,-180,-141],[-6,-3,177],[-3,-180,-141],[-3,-3,177],[0,-180,-138],[0,-6,177],[3,-180,-138],[3,-6,177],[6,-180,-135],[6,-9,177],[9,-180,-135],[9,-9,177],[12,-180,-135],[12,-12,177],[15,-180,-132],[15,-12,177],[18,-180,-132],[18,-12,177],[21,-180,-129],[21,-15,177],[24,-180,-129],[24,-15,177],[27,-180,-126],[27,-18,177],[30,-180,-123],[30,-21,177],[33,-180,-123],[33,-21,177],[36,-180,-120],[36,-24,177],[39,-180,-117],[39,-24,177],[42,-180,-117],[42,-27,177],[45,-180,-114],[45,-30,177],[48,-180,-111],[48,-33,177],[51,-180,-108],[51,-36,177],[54,-180,-102],[54,-42,177],[57,-180,-96],[57,-45,177],[60,-180,-90],[60,-51,177],[63,-180,-81],[63,-60,177],[66,-180,177],[69,-180,177],[72,-180,177],[75,-180,177],[78,-180,177],[81,-180,177],[84,-180,177],[87,-180,177]]'::jsonb),
('lunar-2029-06-26', 'eclipse', '2029-06-25T03:22:06.538Z', '2029-06-26T03:22:06.538Z', 'Lunar eclipse tomorrow', 'A total lunar eclipse is visible from your area, safe to watch with your eyes.', '/eclipses/2029-06-26', '[[-87,-180,177],[-84,-180,177],[-81,-180,177],[-78,-180,177],[-75,-180,177],[-72,-180,177],[-69,-180,177],[-66,-180,177],[-63,-180,123],[-63,141,177],[-60,-180,114],[-60,150,177],[-57,-180,105],[-57,156,177],[-54,-180,102],[-54,159,177],[-51,-180,96],[-51,165,177],[-48,-180,93],[-48,168,177],[-45,-180,90],[-45,171,177],[-42,-180,87],[-42,174,177],[-39,-180,84],[-39,177,177],[-36,-180,84],[-36,177,177],[-33,-180,81],[-30,-180,78],[-27,-177,78],[-24,-174,75],[-21,-174,75],[-18,-171,72],[-15,-171,72],[-12,-171,69],[-9,-168,69],[-6,-168,66],[-3,-165,66],[0,-165,66],[3,-162,63],[6,-162,63],[9,-159,60],[12,-159,60],[15,-159,57],[18,-156,57],[21,-156,54],[24,-153,54],[27,-153,51],[30,-150,51],[33,-147,48],[36,-147,45],[39,-144,45],[42,-141,42],[45,-138,39],[48,-135,36],[51,-132,33],[54,-129,27],[57,-123,21],[60,-117,15],[63,-105,6],[66,-87,-18]]'::jsonb),
('lunar-2029-12-20', 'eclipse', '2029-12-19T22:41:54.610Z', '2029-12-20T22:41:54.610Z', 'Lunar eclipse tomorrow', 'A total lunar eclipse is visible from your area, safe to watch with your eyes.', '/eclipses/2029-12-20', '[[-66,-21,57],[-63,-36,75],[-60,-48,84],[-57,-54,90],[-54,-60,96],[-51,-63,102],[-48,-66,105],[-45,-69,108],[-42,-72,111],[-39,-75,114],[-36,-78,114],[-33,-78,117],[-30,-81,120],[-27,-81,120],[-24,-84,123],[-21,-87,123],[-18,-87,126],[-15,-87,126],[-12,-90,129],[-9,-90,129],[-6,-93,129],[-3,-93,132],[0,-96,132],[3,-96,135],[6,-99,135],[9,-99,138],[12,-99,138],[15,-102,138],[18,-102,141],[21,-105,141],[24,-105,144],[27,-108,144],[30,-108,147],[33,-111,150],[36,-114,150],[39,-114,153],[42,-117,156],[45,-120,159],[48,-123,162],[51,-126,165],[54,-129,168],[57,-135,174],[60,-180,-180],[60,-141,177],[63,-180,-171],[63,-150,177],[66,-180,177],[69,-180,177],[72,-180,177],[75,-180,177],[78,-180,177],[81,-180,177],[84,-180,177],[87,-180,177]]'::jsonb),
('meteor-qua-2027-01-04', 'meteors', '2027-01-03T09:29:42.453Z', '2027-01-04T03:29:42.453Z', 'Quadrantids peak tonight', 'Up to 80 meteors an hour under a dark sky, with little moonlight. Best after midnight, away from lights.', '/meteor-showers', null),
('meteor-lyr-2027-04-23', 'meteors', '2027-04-22T07:38:20.785Z', '2027-04-23T01:38:20.785Z', 'Lyrids peak tonight', 'Up to 18 meteors an hour under a dark sky, with bright moonlight. Best after midnight, away from lights.', '/meteor-showers', null),
('meteor-eta-2027-05-06', 'meteors', '2027-05-05T21:07:48.649Z', '2027-05-06T15:07:48.649Z', 'Eta Aquariids peak tonight', 'Up to 50 meteors an hour under a dark sky, with little moonlight. Best after midnight, away from lights.', '/meteor-showers', null),
('meteor-per-2027-08-13', 'meteors', '2027-08-12T14:00:06.091Z', '2027-08-13T08:00:06.091Z', 'Perseids peak tonight', 'Up to 110 meteors an hour under a dark sky, with bright moonlight. Best after midnight, away from lights.', '/meteor-showers', null),
('meteor-ori-2027-10-22', 'meteors', '2027-10-21T06:23:56.030Z', '2027-10-22T00:23:56.030Z', 'Orionids peak tonight', 'Up to 20 meteors an hour under a dark sky, with some moonlight. Best after midnight, away from lights.', '/meteor-showers', null),
('meteor-leo-2027-11-18', 'meteors', '2027-11-17T11:44:50.998Z', '2027-11-18T05:44:50.998Z', 'Leonids peak tonight', 'Up to 15 meteors an hour under a dark sky, with bright moonlight. Best after midnight, away from lights.', '/meteor-showers', null),
('meteor-gem-2027-12-14', 'meteors', '2027-12-14T01:37:53.816Z', '2027-12-14T19:37:53.816Z', 'Geminids peak tonight', 'Up to 150 meteors an hour under a dark sky, with bright moonlight. Best after midnight, away from lights.', '/meteor-showers', null),
('meteor-qua-2028-01-04', 'meteors', '2028-01-03T15:32:42.012Z', '2028-01-04T09:32:42.012Z', 'Quadrantids peak tonight', 'Up to 80 meteors an hour under a dark sky, with some moonlight. Best after midnight, away from lights.', '/meteor-showers', null),
('meteor-lyr-2028-04-22', 'meteors', '2028-04-21T13:47:55.720Z', '2028-04-22T07:47:55.720Z', 'Lyrids peak tonight', 'Up to 18 meteors an hour under a dark sky, with little moonlight. Best after midnight, away from lights.', '/meteor-showers', null),
('meteor-eta-2028-05-05', 'meteors', '2028-05-05T03:16:33.886Z', '2028-05-05T21:16:33.886Z', 'Eta Aquariids peak tonight', 'Up to 50 meteors an hour under a dark sky, with bright moonlight. Best after midnight, away from lights.', '/meteor-showers', null),
('meteor-per-2028-08-12', 'meteors', '2028-08-11T20:16:41.680Z', '2028-08-12T14:16:41.680Z', 'Perseids peak tonight', 'Up to 110 meteors an hour under a dark sky, with some moonlight. Best after midnight, away from lights.', '/meteor-showers', null),
('meteor-ori-2028-10-21', 'meteors', '2028-10-20T12:25:10.580Z', '2028-10-21T06:25:10.580Z', 'Orionids peak tonight', 'Up to 20 meteors an hour under a dark sky, with little moonlight. Best after midnight, away from lights.', '/meteor-showers', null),
('meteor-leo-2028-11-17', 'meteors', '2028-11-16T17:45:17.685Z', '2028-11-17T11:45:17.685Z', 'Leonids peak tonight', 'Up to 15 meteors an hour under a dark sky, with little moonlight. Best after midnight, away from lights.', '/meteor-showers', null),
('meteor-gem-2028-12-14', 'meteors', '2028-12-13T07:40:12.134Z', '2028-12-14T01:40:12.134Z', 'Geminids peak tonight', 'Up to 150 meteors an hour under a dark sky, with little moonlight. Best after midnight, away from lights.', '/meteor-showers', null),
('meteor-qua-2029-01-03', 'meteors', '2029-01-02T21:39:28.672Z', '2029-01-03T15:39:28.672Z', 'Quadrantids peak tonight', 'Up to 80 meteors an hour under a dark sky, with bright moonlight. Best after midnight, away from lights.', '/meteor-showers', null),
('meteor-lyr-2029-04-22', 'meteors', '2029-04-21T19:55:36.466Z', '2029-04-22T13:55:36.466Z', 'Lyrids peak tonight', 'Up to 18 meteors an hour under a dark sky, with some moonlight. Best after midnight, away from lights.', '/meteor-showers', null),
('meteor-eta-2029-05-06', 'meteors', '2029-05-05T09:32:25.261Z', '2029-05-06T03:32:25.261Z', 'Eta Aquariids peak tonight', 'Up to 50 meteors an hour under a dark sky, with some moonlight. Best after midnight, away from lights.', '/meteor-showers', null),
('meteor-per-2029-08-12', 'meteors', '2029-08-12T02:22:59.523Z', '2029-08-12T20:22:59.523Z', 'Perseids peak tonight', 'Up to 110 meteors an hour under a dark sky, with little moonlight. Best after midnight, away from lights.', '/meteor-showers', null),
('meteor-ori-2029-10-21', 'meteors', '2029-10-20T18:37:50.316Z', '2029-10-21T12:37:50.316Z', 'Orionids peak tonight', 'Up to 20 meteors an hour under a dark sky, with bright moonlight. Best after midnight, away from lights.', '/meteor-showers', null),
('meteor-leo-2029-11-17', 'meteors', '2029-11-16T23:55:33.969Z', '2029-11-17T17:55:33.969Z', 'Leonids peak tonight', 'Up to 15 meteors an hour under a dark sky, with bright moonlight. Best after midnight, away from lights.', '/meteor-showers', null),
('meteor-gem-2029-12-14', 'meteors', '2029-12-13T13:47:39.910Z', '2029-12-14T07:47:39.910Z', 'Geminids peak tonight', 'Up to 150 meteors an hour under a dark sky, with bright moonlight. Best after midnight, away from lights.', '/meteor-showers', null)
on conflict (key) do update set notify_at = excluded.notify_at, event_at = excluded.event_at, title = excluded.title, body = excluded.body, url = excluded.url, visible = excluded.visible;
