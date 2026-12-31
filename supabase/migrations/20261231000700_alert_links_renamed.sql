-- Pages renamed to their keyword addresses (old ones redirect permanently); alert links go straight to the new ones.
CREATE OR REPLACE FUNCTION public.ops_alerts_due()
 RETURNS TABLE(subscription_id uuid, endpoint text, p256dh text, auth text, lat double precision, lon double precision, place_name text, warnings boolean, kind text, key text, title text, body text, url text)
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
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
  select s.id, s.endpoint, s.p256dh, s.auth, s.lat, s.lon, s.place_name, s.warnings,
         'aurora', to_char(now() at time zone 'UTC' - interval '12 hours', 'YYYY-MM-DD'),
         format('Aurora possible tonight from %s', s.place_name),
         format('NOAA''s model gives a %s%% chance nearby. Look %s from somewhere dark.',
                greatest((public.aurora_at(s.lat, s.lon)->>'chance')::int, (public.aurora_at(s.lat, s.lon)->>'polewardMax')::int),
                case when s.lat >= 0 then 'north' else 'south' end),
         '/aurora-forecast?lat=' || s.lat || '&lon=' || s.lon || '&name=' || replace(s.place_name, ' ', '+')
  from public.alert_subscriptions s
  where s.aurora and abs(s.lat) >= 30
    and greatest(coalesce((public.aurora_at(s.lat, s.lon)->>'chance')::int, 0), coalesce((public.aurora_at(s.lat, s.lon)->>'polewardMax')::int, 0)) >= 20
    and not exists (select 1 from ops.alert_log l where l.subscription_id = s.id and l.kind = 'aurora'
                      and l.key = to_char(now() at time zone 'UTC' - interval '12 hours', 'YYYY-MM-DD'))
  union all
  select s.id, s.endpoint, s.p256dh, s.auth, s.lat, s.lon, s.place_name, s.warnings,
         'sky', k.key, k.title, k.body, k.url
  from public.alert_subscriptions s
  join ops.sky_events k on now() >= k.notify_at and now() < k.event_at
  where s.sky
    and extract(hour from (now() at time zone 'UTC') + make_interval(mins => round(s.lon * 4)::int)) between 8 and 20
    and (k.visible is null or exists (
      select 1 from jsonb_array_elements(k.visible) r
      where abs((r->>0)::float8 - s.lat) <= 1.5 and s.lon between (r->>1)::float8 - 1.5 and (r->>2)::float8 + 1.5))
    and not exists (select 1 from ops.alert_log l where l.subscription_id = s.id and l.kind = 'sky' and l.key = k.key);
$function$;
