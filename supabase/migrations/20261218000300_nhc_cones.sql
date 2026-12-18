-- Forecast cones, forecast tracks and points, and past tracks for each active tropical cyclone, from the NHC's
-- tropical map service (mapservices.weather.noaa.gov). Each storm has a "bin" (AT1..AT5, EP1..EP5, CP1..CP5)
-- that selects a fixed group of layers. Fetched only for storms in the cached CurrentStorms list, so when
-- nothing is active the job makes no requests.
insert into public.datasets (id, provider_id, division_slug, name, description, update_cadence, methodology_note, limitations) values
  ('nhc-forecast-cones', 'noaa-nhc', 'hazards', 'Hurricane forecast cones and tracks',
   'The cone of uncertainty, forecast track and forecast points (wind, category, time) and the past track for each active storm.',
   'Every 30 minutes', 'NHC_tropical_weather map service, GeoJSON, simplified to about 2 km.',
   'The cone shows where the centre will probably go (about two thirds of the time); impacts reach well outside it.')
on conflict (id) do nothing;

-- Layer id of the "Forecast Track" layer for a bin; points are id - 1, cone id + 1, past track id + 5.
create or replace function ops.nhc_bin_layer(bin text)
returns int language sql immutable set search_path = '' as $$
  select case upper(left(bin, 2))
    when 'AT' then 7 when 'EP' then 137 when 'CP' then 267 end
    + (right(bin, 1)::int - 1) * 26
  where bin ~* '^(AT|EP|CP)[1-5]$';
$$;

create or replace function ops.refresh_nhc_cones()
returns text language plpgsql security definer set search_path = '' as $$
declare
  base constant text := 'https://mapservices.weather.noaa.gov/tropical/rest/services/tropical/NHC_tropical_weather/MapServer/';
  q constant text := '/query?where=1%3D1&outFields=*&returnGeometry=true&maxAllowableOffset=0.02&geometryPrecision=3&f=geojson';
  storms jsonb; s jsonb; bin text; lyr int; part text; off int; r record; out jsonb := '{}'::jsonb; one jsonb; run_id uuid; n int := 0;
begin
  select body->'storms' into storms from public.provider_cache where dataset_id = 'nhc-active-storms';
  insert into public.ingestion_runs (dataset_id, request_url) values ('nhc-forecast-cones', base) returning id into run_id;
  perform extensions.http_set_curlopt('CURLOPT_TIMEOUT_MS', '25000');
  for s in select * from jsonb_array_elements(coalesce(storms, '[]'::jsonb)) loop
    bin := s->>'bin';
    lyr := ops.nhc_bin_layer(bin);
    continue when lyr is null;
    one := '{}'::jsonb;
    for part, off in select * from (values ('points', -1), ('track', 0), ('cone', 1), ('past', 5)) v(p, o) loop
      begin
        select * into r from extensions.http_get(base || (lyr + off) || q);
        if r.status = 200 and (r.content::jsonb)->>'type' = 'FeatureCollection' then
          one := one || jsonb_build_object(part, r.content::jsonb->'features');
        end if;
      exception when others then
        null; -- one missing layer should not lose the rest
      end;
    end loop;
    out := out || jsonb_build_object(upper(bin), one);
    n := n + 1;
  end loop;
  insert into public.provider_cache (dataset_id, source_url, fetched_at, http_status, body)
  values ('nhc-forecast-cones', base, now(), 200, jsonb_build_object('bins', out))
  on conflict (dataset_id) do update set source_url = excluded.source_url, fetched_at = excluded.fetched_at, http_status = excluded.http_status, body = excluded.body;
  update public.ingestion_runs set finished_at = now(), status = 'succeeded', http_status = 200, records_fetched = n, records_accepted = n where id = run_id;
  return 'ok: ' || n || ' storms';
end;
$$;

-- Two minutes after the storm list refreshes.
select cron.schedule('cache-nhc-cones', '9,39 * * * *', $$ select ops.refresh_nhc_cones() $$);
