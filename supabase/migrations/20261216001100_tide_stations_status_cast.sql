-- Fix: ingestion_runs.status is an enum, so the computed status needs a cast.
create or replace function ops.refresh_tide_stations()
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  src constant text := 'https://api.tidesandcurrents.noaa.gov/mdapi/prod/webapi/stations.json?type=tidepredictions';
  r record;
  n int;
  run_id uuid;
begin
  insert into public.ingestion_runs (dataset_id, request_url) values ('noaa-tide-stations', src) returning id into run_id;
  begin
    select * into r from extensions.http_get(src);
  exception when others then
    update public.ingestion_runs set finished_at = now(), status = 'failed', error = sqlerrm where id = run_id;
    return 'failed: ' || sqlerrm;
  end;
  if r.status <> 200 then
    update public.ingestion_runs set finished_at = now(), status = 'failed', http_status = r.status, error = 'HTTP ' || r.status where id = run_id;
    return 'failed: HTTP ' || r.status;
  end if;
  with s as (
    select e->>'id' as id, nullif(trim(e->>'name'), '') as name, nullif(e->>'state', '') as state,
           (e->>'lat')::double precision as lat, (e->>'lng')::double precision as lon, e->>'type' = 'R' as reference
    from jsonb_array_elements(r.content::jsonb -> 'stations') e
    where e->>'id' ~ '^[0-9A-Za-z]{5,12}$' and e->>'lat' is not null and e->>'lng' is not null
  )
  insert into public.tide_stations (id, name, state, lat, lon, reference, updated_at)
  select id, name, state, lat, lon, reference, now() from s
  where name is not null and lat between -90 and 90 and lon between -180 and 180
  on conflict (id) do update set name = excluded.name, state = excluded.state, lat = excluded.lat, lon = excluded.lon,
    reference = excluded.reference, updated_at = excluded.updated_at;
  get diagnostics n = row_count;
  update public.ingestion_runs set finished_at = now(), status = (case when n > 1000 then 'succeeded' else 'failed' end)::public.run_status, http_status = 200,
    records_fetched = n, records_accepted = n, error = case when n > 1000 then null else 'Only ' || n || ' stations parsed' end where id = run_id;
  return 'ok: ' || n || ' stations';
end;
$$;
