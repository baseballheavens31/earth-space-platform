-- NOAA OVATION aurora grid (non-zero cells only) with a tiny public lookup, and the NASA EONET cache.
-- Applied to the project as migration "aurora_and_eonet"; see docs/03.
insert into public.divisions (slug, number, name, summary, status, target_phase) values
  ('hazards', 15, 'Natural hazards and disaster intelligence', 'Cross-hazard events, exposure, disaster history and recovery.', 'partial', 3)
on conflict (slug) do update set status = excluded.status;

insert into public.datasets (id, provider_id, division_slug, name, description, update_cadence, methodology_note, limitations) values
  ('swpc-ovation', 'noaa-swpc', 'space-weather', 'NOAA OVATION aurora forecast',
   'Short-term forecast of the chance of visible aurora on a 1-degree grid, from the OVATION Prime model run by SWPC.',
   'About every 5 minutes (we refresh every 10)', 'Model driven by real-time solar wind; covers roughly the next 30 to 90 minutes.',
   'A model estimate, not an observation. Clouds, moonlight and light pollution are not included.'),
  ('eonet-open-30d', 'nasa-eonet', 'hazards', 'NASA EONET open events, last 30 days',
   'Wildfires, volcanoes, severe storms and sea and lake ice events curated by NASA EONET from public sources.',
   'Every hour', 'EONET links each event to its original sources (for example IRWIN, JTWC, Smithsonian GVP).',
   'Not a complete list of hazards; coverage depends on the contributing sources. Positions are points, not footprints.')
on conflict (id) do nothing;

create table if not exists public.aurora_grid (
  lon smallint not null check (lon between 0 and 359),
  lat smallint not null check (lat between -90 and 90),
  chance smallint not null check (chance between 0 and 100),
  primary key (lat, lon)
);
create table if not exists public.aurora_meta (
  id boolean primary key default true check (id),
  observation_time timestamptz not null,
  forecast_time timestamptz not null,
  fetched_at timestamptz not null default now()
);
alter table public.aurora_grid enable row level security;
alter table public.aurora_meta enable row level security;
create policy aurora_grid_public_read on public.aurora_grid for select to anon, authenticated using (true);
create policy aurora_meta_public_read on public.aurora_meta for select to anon, authenticated using (true);
grant select on public.aurora_grid, public.aurora_meta to anon, authenticated;

create or replace function ops.refresh_aurora()
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  r record;
  doc jsonb;
  run_id uuid;
  n integer;
begin
  insert into public.ingestion_runs (dataset_id, request_url)
  values ('swpc-ovation', 'https://services.swpc.noaa.gov/json/ovation_aurora_latest.json') returning id into run_id;
  begin
    select * into r from extensions.http_get('https://services.swpc.noaa.gov/json/ovation_aurora_latest.json');
    if r.status <> 200 then raise exception 'HTTP %', r.status; end if;
    doc := r.content::jsonb;
    if jsonb_typeof(doc->'coordinates') <> 'array' or doc->>'Observation Time' is null then raise exception 'Unexpected format'; end if;
  exception when others then
    update public.ingestion_runs set finished_at = now(), status = 'failed', http_status = r.status, error = sqlerrm where id = run_id;
    return 'failed: ' || sqlerrm;
  end;
  update public.aurora_grid set chance = 0 where chance <> 0;
  insert into public.aurora_grid (lon, lat, chance)
  select (c->>0)::smallint, (c->>1)::smallint, least(100, greatest(0, (c->>2)::int))::smallint
  from jsonb_array_elements(doc->'coordinates') c
  where (c->>2)::int > 0 and (c->>0)::int between 0 and 359 and (c->>1)::int between -90 and 90
  on conflict (lat, lon) do update set chance = excluded.chance;
  get diagnostics n = row_count;
  insert into public.aurora_meta (id, observation_time, forecast_time, fetched_at)
  values (true, (doc->>'Observation Time')::timestamptz, (doc->>'Forecast Time')::timestamptz, now())
  on conflict (id) do update set observation_time = excluded.observation_time, forecast_time = excluded.forecast_time, fetched_at = excluded.fetched_at;
  update public.ingestion_runs set finished_at = now(), status = 'succeeded', http_status = 200,
    records_fetched = jsonb_array_length(doc->'coordinates'), records_accepted = n where id = run_id;
  return 'ok: ' || n || ' non-zero cells';
end;
$$;
revoke all on function ops.refresh_aurora() from public, anon, authenticated;

create or replace function public.aurora_at(p_lat double precision, p_lon double precision)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  with q as (
    select round(p_lat)::int as lat, ((round(p_lon)::int % 360) + 360) % 360 as lon
  )
  select jsonb_build_object(
    'chance', coalesce((select g.chance from public.aurora_grid g, q where g.lat = q.lat and g.lon = q.lon), 0),
    'polewardMax', coalesce((
      select max(g.chance) from public.aurora_grid g, q
      where (case when q.lat >= 0 then g.lat between q.lat and q.lat + 8 else g.lat between q.lat - 8 and q.lat end)
        and least(abs(g.lon - q.lon), 360 - abs(g.lon - q.lon)) <= 6
    ), 0),
    'observationTime', (select observation_time from public.aurora_meta),
    'forecastTime', (select forecast_time from public.aurora_meta),
    'fetchedAt', (select fetched_at from public.aurora_meta)
  );
$$;
revoke all on function public.aurora_at(double precision, double precision) from public;
grant execute on function public.aurora_at(double precision, double precision) to anon, authenticated;

select cron.schedule('refresh-aurora', '*/10 * * * *', $$ select ops.refresh_aurora() $$);
select cron.schedule('cache-eonet', '41 * * * *',
  $$ select ops.refresh_cache('eonet-open-30d', 'https://eonet.gsfc.nasa.gov/api/v3/events?status=open&days=30') $$);
