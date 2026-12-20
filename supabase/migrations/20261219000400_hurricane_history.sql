-- Hurricane history from NOAA's HURDAT2 best-track archives (public domain): every Atlantic tropical cyclone since
-- 1851 and eastern Pacific since 1949, six-hourly positions and winds. The job finds the newest file on the NHC
-- index (names change with each yearly update), parses it, and replaces the tables. hurricanes_near() lists the
-- storms whose centre passed within a distance of a place.
create table if not exists public.hurricane_storms (
  id text primary key,          -- e.g. AL122005
  name text not null,
  year int not null,
  basin text not null,          -- AL or EP
  max_wind_kt int
);
create table if not exists public.hurricane_points (
  storm_id text not null references public.hurricane_storms (id) on delete cascade,
  t timestamptz not null,
  wind_kt int,
  status text,
  geog extensions.geography(Point, 4326) not null
);
create index if not exists hurricane_points_geog on public.hurricane_points using gist (geog);
create index if not exists hurricane_points_storm on public.hurricane_points (storm_id);
alter table public.hurricane_storms enable row level security;
alter table public.hurricane_points enable row level security;

insert into public.datasets (id, provider_id, division_slug, name, description, update_cadence, methodology_note, limitations) values
  ('nhc-hurdat2', 'noaa-nhc', 'hazards', 'Hurricane history (HURDAT2)',
   'Six-hourly best-track positions and winds of every Atlantic tropical cyclone since 1851 and eastern Pacific since 1949.',
   'Monthly check; NHC updates the archive each spring', 'Newest hurdat2-1851-*.txt and hurdat2-nepac-1949-*.txt from nhc.noaa.gov/data/hurdat/.',
   'Before satellites (about 1966) storms over open ocean were often missed or their tracks and winds are rougher.')
on conflict (id) do nothing;

create or replace function ops.load_hurdat2(body text, basin text)
returns int language plpgsql security definer set search_path = '' as $$
declare
  line text; f text[]; storm text; sname text; syear int; n int := 0; lat double precision; lon double precision;
begin
  for line in select l from regexp_split_to_table(body, E'\r?\n') l loop
    continue when btrim(line) = '';
    f := regexp_split_to_array(line, '\s*,\s*');
    if f[1] ~ '^[A-Z]{2}\d{6}$' then
      storm := f[1];
      sname := initcap(btrim(f[2]));
      syear := substr(storm, 5, 4)::int;
      insert into public.hurricane_storms (id, name, year, basin) values (storm, sname, syear, basin)
      on conflict (id) do update set name = excluded.name, year = excluded.year, basin = excluded.basin;
      n := n + 1;
    elsif storm is not null and f[1] ~ '^\d{8}$' then
      lat := substr(f[5], 1, length(f[5]) - 1)::double precision * case when right(f[5], 1) = 'S' then -1 else 1 end;
      lon := substr(f[6], 1, length(f[6]) - 1)::double precision * case when right(f[6], 1) = 'W' then -1 else 1 end;
      insert into public.hurricane_points (storm_id, t, wind_kt, status, geog)
      values (storm, to_timestamp(f[1] || lpad(btrim(f[2]), 4, '0'), 'YYYYMMDDHH24MI') at time zone 'UTC',
              nullif(f[7]::int, -99), btrim(f[4]),
              extensions.st_setsrid(extensions.st_makepoint(lon, lat), 4326)::extensions.geography);
    end if;
  end loop;
  return n;
end;
$$;

create or replace function ops.refresh_hurdat2()
returns text language plpgsql security definer set search_path = '' as $$
declare
  idx record; files text[]; atl text; ep text; r1 record; r2 record; n1 int; n2 int; run_id uuid;
  base constant text := 'https://www.nhc.noaa.gov/data/hurdat/';
begin
  insert into public.ingestion_runs (dataset_id, request_url) values ('nhc-hurdat2', base) returning id into run_id;
  perform extensions.http_set_curlopt('CURLOPT_CONNECTTIMEOUT_MS', '15000');
  perform extensions.http_set_curlopt('CURLOPT_TIMEOUT_MS', '120000');
  select * into idx from extensions.http_get(base);
  if idx.status <> 200 then
    update public.ingestion_runs set finished_at = now(), status = 'failed', http_status = idx.status where id = run_id;
    return 'failed: index HTTP ' || idx.status;
  end if;
  -- Newest file = latest final year, then latest release date in the name (MMDDYY or MMDDYYYY).
  select string_agg(distinct m[1], ' ') into atl from regexp_matches(idx.content, '(hurdat2-1851-\d{4}-\d{6,8}\.txt)', 'g') m;
  select f into atl from unnest(string_to_array(atl, ' ')) f
    order by substring(f from '1851-(\d{4})')::int desc,
             to_date(case when length(substring(f from '-(\d{6,8})\.txt')) = 6 then substring(f from '-(\d{6})\.txt') else substring(f from '-(\d{8})\.txt') end,
                     case when length(substring(f from '-(\d{6,8})\.txt')) = 6 then 'MMDDYY' else 'MMDDYYYY' end) desc limit 1;
  select string_agg(distinct m[1], ' ') into ep from regexp_matches(idx.content, '(hurdat2-nepac-1949-\d{4}-\d{6,8}\.txt)', 'g') m;
  select f into ep from unnest(string_to_array(ep, ' ')) f
    order by substring(f from '1949-(\d{4})')::int desc,
             to_date(case when length(substring(f from '-(\d{6,8})\.txt')) = 6 then substring(f from '-(\d{6})\.txt') else substring(f from '-(\d{8})\.txt') end,
                     case when length(substring(f from '-(\d{6,8})\.txt')) = 6 then 'MMDDYY' else 'MMDDYYYY' end) desc limit 1;
  select * into r1 from extensions.http_get(base || atl);
  select * into r2 from extensions.http_get(base || ep);
  if r1.status <> 200 or r2.status <> 200 or length(r1.content) < 1000000 or length(r2.content) < 500000 then
    update public.ingestion_runs set finished_at = now(), status = 'failed', http_status = greatest(r1.status, r2.status), error = 'download too small' where id = run_id;
    return 'failed: download';
  end if;
  delete from public.hurricane_points;
  delete from public.hurricane_storms;
  n1 := ops.load_hurdat2(r1.content, 'AL');
  n2 := ops.load_hurdat2(r2.content, 'EP');
  update public.hurricane_storms s set max_wind_kt = (select max(wind_kt) from public.hurricane_points p where p.storm_id = s.id);
  update public.ingestion_runs set finished_at = now(), status = 'succeeded', http_status = 200, records_fetched = n1 + n2, records_accepted = n1 + n2,
    request_url = base || atl || ' + ' || ep where id = run_id;
  return format('ok: %s Atlantic, %s eastern Pacific storms (%s, %s)', n1, n2, atl, ep);
end;
$$;

-- Storms whose centre passed within p_km of a place, closest first in time order, with the wind when closest.
create or replace function public.hurricanes_near(p_lat double precision, p_lon double precision, p_km int default 160)
returns table (id text, name text, year int, basin text, max_wind_kt int, closest_km int, wind_at_closest_kt int, closest_at timestamptz, status text)
language sql stable security definer set search_path = '' as $$
  with here as (select extensions.st_setsrid(extensions.st_makepoint(p_lon, p_lat), 4326)::extensions.geography g),
  near as (
    select p.storm_id, p.t, p.wind_kt, p.status, extensions.st_distance(p.geog, here.g) d
    from public.hurricane_points p, here
    where extensions.st_dwithin(p.geog, here.g, least(greatest(p_km, 20), 500) * 1000)
  ),
  best as (select distinct on (storm_id) * from near order by storm_id, d)
  select s.id, s.name, s.year, s.basin, s.max_wind_kt, round(b.d / 1000)::int, b.wind_kt, b.t, b.status
  from best b join public.hurricane_storms s on s.id = b.storm_id
  order by b.t desc;
$$;
grant execute on function public.hurricanes_near(double precision, double precision, int) to anon, authenticated;

select cron.schedule('cache-nhc-hurdat2', '41 7 3 * *', $$ select ops.refresh_hurdat2() $$);
insert into ops.freshness_rules (dataset_id, job_name, stale_after) values ('nhc-hurdat2', 'cache-nhc-hurdat2', '40 days')
on conflict (dataset_id) do update set job_name = excluded.job_name, stale_after = excluded.stale_after;
