-- Coral Reef Watch 5 km "virtual stations": today's bleaching heat stress for 428 reef regions.
-- The source file is 5.8 MB of polygons; the copy keeps each region's numbers and one point.
insert into public.providers (id, name, homepage_url, requires_key, license_summary, attribution_text, commercial_use, rate_limit_note, verified_at) values
  ('noaa-crw', 'NOAA Coral Reef Watch', 'https://coralreefwatch.noaa.gov/', false,
   'US federal government work; public domain in the US. NOAA asks for credit.',
   'Bleaching heat stress from NOAA Coral Reef Watch (5 km virtual stations).', 'unverified', 'No published limit; fetched daily.', '2026-12-20')
on conflict (id) do nothing;

insert into public.datasets (id, provider_id, division_slug, name, description, update_cadence, methodology_note, limitations) values
  ('crw-virtual-stations', 'noaa-crw', 'oceans', 'Coral bleaching heat stress by reef region',
   'Daily bleaching alert level, sea surface temperature, HotSpot and Degree Heating Weeks for each reef virtual station.', 'Daily',
   'NOAA Coral Reef Watch daily global 5 km satellite product, summarized per reef region.',
   'Satellite heat stress, not observed bleaching. A region''s value is the highest stress among its pixels, so not every reef in it is affected.')
on conflict (id) do nothing;

create or replace function ops.refresh_coral() returns text language plpgsql security definer set search_path = '' as $fn$
declare r record; doc jsonb; rows jsonb; run_id uuid;
  src constant text := 'https://coralreefwatch.noaa.gov/product/vs/vs_polygons.json';
begin
  insert into public.ingestion_runs (dataset_id, request_url) values ('crw-virtual-stations', src) returning id into run_id;
  perform extensions.http_set_curlopt('CURLOPT_TIMEOUT_MS', '90000');
  begin
    select * into r from extensions.http_get(src);
    doc := r.content::jsonb;
  exception when others then
    update public.ingestion_runs set finished_at = now(), status = 'failed', error = left(sqlerrm, 300) where id = run_id;
    return 'failed: ' || sqlerrm;
  end;
  select coalesce(jsonb_agg(jsonb_build_object(
      'name', p->>'name', 'date', p->>'date', 'alert', (p->>'alert')::int,
      'sst', round((p->>'sst')::numeric, 2), 'ssta', round((p->>'ssta')::numeric, 2),
      'hs', round((p->>'hs')::numeric, 2), 'dhw', round((p->>'dhw')::numeric, 2),
      'page', p->>'gauge_page', 'lon', round(pt.lon::numeric, 3), 'lat', round(pt.lat::numeric, 3))), '[]')
    into rows
  from jsonb_array_elements(doc->'features') f,
    lateral (select f->'properties' p) pp,
    lateral (select
      case f->'geometry'->>'type' when 'Point' then (f->'geometry'->'coordinates'->>0)::float
        when 'Polygon' then (f->'geometry'->'coordinates'->0->0->>0)::float
        else (f->'geometry'->'coordinates'->0->0->0->>0)::float end lon,
      case f->'geometry'->>'type' when 'Point' then (f->'geometry'->'coordinates'->>1)::float
        when 'Polygon' then (f->'geometry'->'coordinates'->0->0->>1)::float
        else (f->'geometry'->'coordinates'->0->0->1->>1)::float end lat) pt
  where p->>'alert' ~ '^\d$';
  if r.status <> 200 or jsonb_array_length(rows) < 100 then
    update public.ingestion_runs set finished_at = now(), status = 'failed', http_status = r.status, error = 'too few stations' where id = run_id;
    return 'failed';
  end if;
  insert into public.provider_cache (dataset_id, source_url, fetched_at, http_status, body)
  values ('crw-virtual-stations', src, now(), 200, jsonb_build_object('stations', rows))
  on conflict (dataset_id) do update set source_url = excluded.source_url, fetched_at = excluded.fetched_at, http_status = excluded.http_status, body = excluded.body;
  update public.ingestion_runs set finished_at = now(), status = 'succeeded', http_status = 200,
    records_fetched = jsonb_array_length(rows), records_accepted = jsonb_array_length(rows) where id = run_id;
  return 'ok';
end;
$fn$;

select cron.schedule('cache-crw-virtual-stations', '23 */6 * * *', $$ select ops.refresh_coral() $$);
insert into ops.freshness_rules (dataset_id, job_name, stale_after) values ('crw-virtual-stations', 'cache-crw-virtual-stations', '3 days')
on conflict (dataset_id) do update set job_name = excluded.job_name, stale_after = excluded.stale_after;
