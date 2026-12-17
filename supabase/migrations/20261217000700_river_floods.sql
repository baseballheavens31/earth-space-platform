-- River gauges at or above action stage across the US (NWS National Water Prediction Service gauges as
-- published in NOAA's riv_gauges map service). Asking the NWPS API for the whole country times out, and
-- the map service sends no CORS headers, so the database copies the flooding gauges hourly (~100 rows).
insert into public.providers (id, name, homepage_url, requires_key, license_summary, attribution_text, commercial_use, rate_limit_note, verified_at) values
  ('noaa-nwps', 'NOAA/NWS National Water Prediction Service', 'https://water.noaa.gov/', false,
   'US federal government work; public domain in the US.', 'River observations and flood categories from the NOAA National Water Prediction Service.',
   'unverified', 'No published limit; one filtered query an hour.', '2026-12-17')
on conflict (id) do nothing;

insert into public.datasets (id, provider_id, division_slug, name, description, update_cadence, methodology_note, limitations) values
  ('nwps-floods-now', 'noaa-nwps', 'hydrology', 'Rivers in flood across the US',
   'Every river, lake and coastal gauge at action stage or in minor, moderate or major flood, with the latest reading and flood thresholds.',
   'Hourly', 'mapservices.weather.noaa.gov water/riv_gauges layer 0, status in (action, minor, moderate, major).',
   'Observed categories only (not forecasts). Readings can be hours old; thresholds at a few lake gauges use a different datum from the reading.')
on conflict (id) do nothing;

create or replace function ops.refresh_river_floods()
returns text language plpgsql security definer set search_path = '' as $$
declare
  src constant text := 'https://mapservices.weather.noaa.gov/eventdriven/rest/services/water/riv_gauges/MapServer/0/query?where=status+in+(%27action%27,%27minor%27,%27moderate%27,%27major%27)&returnGeometry=false&outFields=gaugelid,status,location,waterbody,state,obstime,units,action,flood,moderate,major,observed,latitude,longitude,wfo&resultRecordCount=2000&f=json';
  r record; doc jsonb; compact jsonb; run_id uuid;
begin
  insert into public.ingestion_runs (dataset_id, request_url) values ('nwps-floods-now', src) returning id into run_id;
  perform extensions.http_set_curlopt('CURLOPT_TIMEOUT_MS', '40000');
  begin
    select * into r from extensions.http_get(src);
    doc := r.content::jsonb;
  exception when others then
    update public.ingestion_runs set finished_at = now(), status = 'failed', error = sqlerrm where id = run_id;
    return 'failed: ' || sqlerrm;
  end;
  if r.status <> 200 or jsonb_typeof(doc->'features') <> 'array' then
    update public.ingestion_runs set finished_at = now(), status = 'failed', http_status = r.status, error = left(r.content, 300) where id = run_id;
    return 'failed: HTTP ' || r.status;
  end if;
  select coalesce(jsonb_agg(jsonb_strip_nulls(jsonb_build_object(
      'id', a->>'gaugelid', 'status', a->>'status', 'location', nullif(a->>'location', ''), 'waterbody', nullif(a->>'waterbody', ''),
      'state', nullif(a->>'state', ''), 'time', nullif(a->>'obstime', ''), 'units', nullif(a->>'units', ''),
      'observed', case when a->>'observed' ~ '^-?[0-9.]+$' then (a->>'observed')::numeric end,
      'action', case when a->>'action' ~ '^-?[0-9.]+$' then (a->>'action')::numeric end,
      'flood', case when a->>'flood' ~ '^-?[0-9.]+$' then (a->>'flood')::numeric end,
      'moderate', case when a->>'moderate' ~ '^-?[0-9.]+$' then (a->>'moderate')::numeric end,
      'major', case when a->>'major' ~ '^-?[0-9.]+$' then (a->>'major')::numeric end,
      'lat', (a->>'latitude')::double precision, 'lon', (a->>'longitude')::double precision, 'wfo', a->>'wfo'
    ))), '[]'::jsonb)
  into compact
  from jsonb_array_elements(doc->'features') f, lateral (select f->'attributes' a) x;
  insert into public.provider_cache (dataset_id, source_url, fetched_at, http_status, body)
  values ('nwps-floods-now', src, now(), 200, jsonb_build_object('gauges', compact, 'exceededLimit', coalesce((doc->>'exceededTransferLimit')::boolean, false)))
  on conflict (dataset_id) do update set source_url = excluded.source_url, fetched_at = excluded.fetched_at, http_status = excluded.http_status, body = excluded.body;
  update public.ingestion_runs set finished_at = now(), status = 'succeeded', http_status = 200,
    records_fetched = jsonb_array_length(compact), records_accepted = jsonb_array_length(compact) where id = run_id;
  return 'ok: ' || jsonb_array_length(compact) || ' gauges';
end;
$$;
revoke all on function ops.refresh_river_floods() from public, anon, authenticated;
select cron.schedule('cache-river-floods', '51 * * * *', $$ select ops.refresh_river_floods() $$);
