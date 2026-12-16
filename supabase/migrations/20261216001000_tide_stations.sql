-- NOAA CO-OPS tide prediction stations. The full list is ~3 MB, too much for a browser to download to
-- find one nearby station, so the database copies it weekly and answers "nearest stations to here".
-- Predictions themselves are fetched by the browser straight from NOAA (CORS *).
insert into public.providers (id, name, homepage_url, requires_key, license_summary, attribution_text, commercial_use, rate_limit_note, verified_at) values
  ('noaa-coops', 'NOAA Tides and Currents (CO-OPS)', 'https://tidesandcurrents.noaa.gov/', false,
   'US government work; NOAA data are generally public domain. NOAA asks apps to identify themselves with the application parameter.',
   'NOAA National Ocean Service, Center for Operational Oceanographic Products and Services.',
   'unverified', 'No published hard limit; requests are small and made per visitor.', '2026-12-16')
on conflict (id) do nothing;

insert into public.datasets (id, provider_id, division_slug, name, description, update_cadence, methodology_note, limitations) values
  ('noaa-tide-stations', 'noaa-coops', 'oceans', 'Tide prediction stations (US)',
   'Names and positions of NOAA stations that publish tide predictions, used to find the nearest one to a place.',
   'Weekly', 'Copied from the CO-OPS metadata API (type=tidepredictions).',
   'US coasts, territories and a few neighbouring areas only. Subordinate stations publish high and low tides only.')
on conflict (id) do nothing;

create table if not exists public.tide_stations (
  id text primary key,
  name text not null,
  state text,
  lat double precision not null check (lat between -90 and 90),
  lon double precision not null check (lon between -180 and 180),
  reference boolean not null,
  updated_at timestamptz not null default now()
);
alter table public.tide_stations enable row level security;
create policy "tide stations are public" on public.tide_stations for select to anon, authenticated using (true);
grant select on public.tide_stations to anon, authenticated;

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
  update public.ingestion_runs set finished_at = now(), status = case when n > 1000 then 'succeeded' else 'failed' end, http_status = 200,
    records_fetched = n, records_accepted = n, error = case when n > 1000 then null else 'Only ' || n || ' stations parsed' end where id = run_id;
  return 'ok: ' || n || ' stations';
end;
$$;
revoke all on function ops.refresh_tide_stations() from public, anon, authenticated;

-- Nearest stations to a point, closest first. Stations not seen in the last 30 days of refreshes are
-- skipped, so a station NOAA retires drops out without deleting anything.
create or replace function public.tide_stations_near(p_lat double precision, p_lon double precision, p_max_km double precision default 60)
returns table (id text, name text, state text, lat double precision, lon double precision, reference boolean, distance_km double precision)
language sql
stable
security invoker
set search_path = ''
as $$
  select s.id, s.name, s.state, s.lat, s.lon, s.reference, d.km
  from public.tide_stations s,
  lateral (select 6371.0 * 2 * asin(sqrt(
      power(sin(radians(s.lat - p_lat) / 2), 2) +
      cos(radians(p_lat)) * cos(radians(s.lat)) * power(sin(radians(s.lon - p_lon) / 2), 2))) as km) d
  where s.lat between p_lat - (p_max_km / 111.0) and p_lat + (p_max_km / 111.0)
    and s.updated_at > now() - interval '30 days'
    and d.km <= least(p_max_km, 150)
  order by d.km
  limit 5;
$$;
grant execute on function public.tide_stations_near(double precision, double precision, double precision) to anon, authenticated;

select cron.schedule('refresh-tide-stations', '23 4 * * 0', $$ select ops.refresh_tide_stations() $$);
