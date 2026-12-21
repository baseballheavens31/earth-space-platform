-- Batch 1 reference data:
--   zip_points        ZIP code (ZCTA) centres from the Census Bureau's TIGERweb service (public domain)
--   hardiness_zones   the 2023 USDA Plant Hardiness Zone for each ZIP (USDA/ARS with PRISM, Oregon State; public)
--   normals_stations  NOAA 1991-2020 climate normals stations with their positions (from the normals index and GHCN-Daily station list)
-- plus an hourly copy of who is in space (Launch Library 2) and lookups granted to the public site.
create table if not exists public.zip_points (
  zip text primary key,
  lat double precision not null,
  lon double precision not null,
  geog extensions.geography(Point, 4326) not null
);
create index if not exists zip_points_geog on public.zip_points using gist (geog);
create table if not exists public.hardiness_zones (
  zip text primary key,
  zone text not null,
  trange text not null
);
create table if not exists public.normals_stations (
  id text primary key,
  name text not null,
  state text,
  lat double precision not null,
  lon double precision not null,
  geog extensions.geography(Point, 4326) not null
);
create index if not exists normals_stations_geog on public.normals_stations using gist (geog);
alter table public.zip_points enable row level security;
alter table public.hardiness_zones enable row level security;
alter table public.normals_stations enable row level security;

insert into public.providers (id, name, homepage_url, requires_key, license_summary, attribution_text, commercial_use, rate_limit_note, verified_at) values
  ('usda-phzm', 'USDA Plant Hardiness Zone Map (2023)', 'https://planthardiness.ars.usda.gov/', false,
   'USDA Agricultural Research Service with the PRISM Climate Group, Oregon State University; public data.',
   'Plant hardiness zones: USDA ARS and the PRISM Climate Group, Oregon State University (2023).', 'unverified', 'One download a year.', '2026-12-20'),
  ('census-tigerweb', 'US Census Bureau TIGERweb', 'https://tigerweb.geo.census.gov/', false,
   'US federal government work; public domain.', 'ZIP code areas from the US Census Bureau.', 'unverified', 'Paged download once a year.', '2026-12-20'),
  ('noaa-ncei', 'NOAA National Centers for Environmental Information', 'https://www.ncei.noaa.gov/', false,
   'US federal government work; public domain.', 'Climate normals from NOAA NCEI (1991-2020).', 'unverified', 'No published limit.', '2026-12-20')
on conflict (id) do nothing;

insert into public.datasets (id, provider_id, division_slug, name, description, update_cadence, methodology_note, limitations) values
  ('usda-hardiness-zones', 'usda-phzm', 'climate', 'Plant hardiness zones by ZIP code',
   'The 2023 USDA hardiness zone (average coldest winter night, 1991-2020) for every US ZIP code.', 'Yearly check',
   'PRISM 2023 zone-by-ZIP files for the lower 48, Alaska, Hawaii and Puerto Rico; a place gets the zone of its nearest ZIP code centre.',
   'A ZIP code can span several zones in hilly areas; the file gives one. Local spots (hilltops, cities, hollows) can be a half zone off.'),
  ('census-zip-points', 'census-tigerweb', 'climate', 'ZIP code centres',
   'Centre point of each ZIP Code Tabulation Area (2020 Census).', 'Yearly check', 'TIGERweb ZCTA layer, CENTLAT/CENTLON.',
   'ZCTAs approximate postal ZIP codes; PO-box-only ZIP codes have none.'),
  ('ncei-normals-stations', 'noaa-ncei', 'climate', 'Climate normals stations',
   'Stations with 1991-2020 annual and seasonal normals, with their positions.', 'Yearly check',
   'Station IDs from the normals-annualseasonal access index, positions and names from ghcnd-stations.txt.',
   'Not every station has temperature normals; the frost page asks NOAA for the nearest few and uses the closest with data.'),
  ('ll2-in-space', 'thespacedevs-ll2', 'missions', 'People in space now',
   'Everyone currently in orbit, with agency, nationality and spaceflight record.', 'Hourly',
   'Launch Library 2 /astronauts/?in_space=true (normal mode).', 'Updated by Launch Library volunteers; a crew change can take a few hours to show.')
on conflict (id) do nothing;

create or replace function ops.load_zip_points() returns text language plpgsql security definer set search_path = '' as $fn$
declare r record; off int := 0; n int := 0; f jsonb; page jsonb; run_id uuid;
  base constant text := 'https://tigerweb.geo.census.gov/arcgis/rest/services/TIGERweb/PUMA_TAD_TAZ_UGA_ZCTA/MapServer/1/query?where=1%3D1&outFields=ZCTA5,CENTLAT,CENTLON&returnGeometry=false&orderByFields=ZCTA5&f=json&resultRecordCount=2000&resultOffset=';
begin
  insert into public.ingestion_runs (dataset_id, request_url) values ('census-zip-points', base) returning id into run_id;
  perform extensions.http_set_curlopt('CURLOPT_TIMEOUT_MS', '60000');
  loop
    select * into r from extensions.http_get(base || off);
    if r.status <> 200 then
      update public.ingestion_runs set finished_at = now(), status = 'failed', http_status = r.status where id = run_id;
      return 'failed at offset ' || off;
    end if;
    page := r.content::jsonb -> 'features';
    exit when page is null or jsonb_array_length(page) = 0;
    for f in select * from jsonb_array_elements(page) loop
      insert into public.zip_points (zip, lat, lon, geog)
      values (f->'attributes'->>'ZCTA5', (f->'attributes'->>'CENTLAT')::double precision, (f->'attributes'->>'CENTLON')::double precision,
              extensions.st_setsrid(extensions.st_makepoint((f->'attributes'->>'CENTLON')::double precision, (f->'attributes'->>'CENTLAT')::double precision), 4326)::extensions.geography)
      on conflict (zip) do update set lat = excluded.lat, lon = excluded.lon, geog = excluded.geog;
      n := n + 1;
    end loop;
    off := off + jsonb_array_length(page);
    exit when off > 60000;
  end loop;
  update public.ingestion_runs set finished_at = now(), status = 'succeeded', http_status = 200, records_fetched = n, records_accepted = n where id = run_id;
  return 'ok: ' || n || ' ZIP centres';
end;
$fn$;

create or replace function ops.load_hardiness() returns text language plpgsql security definer set search_path = '' as $fn$
declare r record; region text; line text; c text[]; n int := 0; run_id uuid;
  base constant text := 'https://prism.oregonstate.edu/phzm/data/2023/phzm_';
begin
  insert into public.ingestion_runs (dataset_id, request_url) values ('usda-hardiness-zones', base || '*_zipcode_2023.csv') returning id into run_id;
  perform extensions.http_set_curlopt('CURLOPT_TIMEOUT_MS', '60000');
  foreach region in array array['us', 'ak', 'hi', 'pr'] loop
    select * into r from extensions.http_get(base || region || '_zipcode_2023.csv');
    if r.status <> 200 then
      update public.ingestion_runs set finished_at = now(), status = 'failed', http_status = r.status, error = region where id = run_id;
      return 'failed: ' || region;
    end if;
    for line in select l from regexp_split_to_table(r.content, E'\r?\n') l loop
      c := string_to_array(line, ',');
      continue when c[1] is null or c[1] !~ '^\d{5}$' or c[2] is null;
      insert into public.hardiness_zones (zip, zone, trange) values (c[1], c[2], coalesce(c[3], ''))
      on conflict (zip) do update set zone = excluded.zone, trange = excluded.trange;
      n := n + 1;
    end loop;
  end loop;
  update public.ingestion_runs set finished_at = now(), status = 'succeeded', http_status = 200, records_fetched = n, records_accepted = n where id = run_id;
  return 'ok: ' || n || ' ZIP codes';
end;
$fn$;

create or replace function ops.load_normals_stations() returns text language plpgsql security definer set search_path = '' as $fn$
declare idx record; st record; ids text[]; line text; n int := 0; run_id uuid;
begin
  insert into public.ingestion_runs (dataset_id, request_url) values ('ncei-normals-stations', 'normals-annualseasonal index + ghcnd-stations.txt') returning id into run_id;
  perform extensions.http_set_curlopt('CURLOPT_TIMEOUT_MS', '120000');
  select * into idx from extensions.http_get('https://www.ncei.noaa.gov/data/normals-annualseasonal/1991-2020/access/');
  select array_agg(distinct m[1]) into ids from regexp_matches(idx.content, 'href="([A-Z0-9]{11})\.csv"', 'g') m;
  select * into st from extensions.http_get('https://www.ncei.noaa.gov/pub/data/ghcn/daily/ghcnd-stations.txt');
  if idx.status <> 200 or st.status <> 200 or coalesce(array_length(ids, 1), 0) < 5000 then
    update public.ingestion_runs set finished_at = now(), status = 'failed', http_status = greatest(idx.status, st.status), error = 'index or station list missing' where id = run_id;
    return 'failed';
  end if;
  create temp table if not exists normals_ids (id text primary key) on commit drop;
  insert into normals_ids select unnest(ids) on conflict do nothing;
  for line in select l from regexp_split_to_table(st.content, E'\n') l loop
    continue when length(line) < 71 or not exists (select 1 from normals_ids where id = substr(line, 1, 11));
    insert into public.normals_stations (id, name, state, lat, lon, geog)
    values (substr(line, 1, 11), initcap(btrim(substr(line, 42, 30))), nullif(btrim(substr(line, 39, 2)), ''),
            btrim(substr(line, 13, 8))::double precision, btrim(substr(line, 22, 9))::double precision,
            extensions.st_setsrid(extensions.st_makepoint(btrim(substr(line, 22, 9))::double precision, btrim(substr(line, 13, 8))::double precision), 4326)::extensions.geography)
    on conflict (id) do update set name = excluded.name, state = excluded.state, lat = excluded.lat, lon = excluded.lon, geog = excluded.geog;
    n := n + 1;
  end loop;
  update public.ingestion_runs set finished_at = now(), status = 'succeeded', http_status = 200, records_fetched = array_length(ids, 1), records_accepted = n where id = run_id;
  return 'ok: ' || n || ' stations';
end;
$fn$;

create or replace function ops.refresh_in_space() returns text language sql security definer set search_path = '' as $$
  select ops.copy_json('ll2-in-space', 'https://ll.thespacedevs.com/2.3.0/astronauts/?in_space=true&limit=100&mode=normal', 50)
$$;

-- Lookups for the public site.
create or replace function public.hardiness_at(p_lat double precision, p_lon double precision)
returns table (zip text, zone text, trange text, km int) language sql stable security definer set search_path = '' as $$
  with here as (select extensions.st_setsrid(extensions.st_makepoint(p_lon, p_lat), 4326)::extensions.geography g)
  select z.zip, h.zone, h.trange, round(extensions.st_distance(z.geog, here.g) / 1000)::int
  from public.zip_points z join public.hardiness_zones h on h.zip = z.zip, here
  where extensions.st_dwithin(z.geog, here.g, 40000)
  order by z.geog operator(extensions.<->) here.g
  limit 1;
$$;
create or replace function public.hardiness_for_zip(p_zip text)
returns table (zip text, zone text, trange text) language sql stable security definer set search_path = '' as $$
  select zip, zone, trange from public.hardiness_zones where zip = p_zip;
$$;
create or replace function public.normals_stations_near(p_lat double precision, p_lon double precision, p_n int default 10)
returns table (id text, name text, state text, lat double precision, lon double precision, km int) language sql stable security definer set search_path = '' as $$
  with here as (select extensions.st_setsrid(extensions.st_makepoint(p_lon, p_lat), 4326)::extensions.geography g)
  select s.id, s.name, s.state, s.lat, s.lon, round(extensions.st_distance(s.geog, here.g) / 1000)::int
  from public.normals_stations s, here
  where extensions.st_dwithin(s.geog, here.g, 150000)
  order by s.geog operator(extensions.<->) here.g
  limit least(greatest(p_n, 1), 25);
$$;
grant execute on function public.hardiness_at(double precision, double precision) to anon, authenticated;
grant execute on function public.hardiness_for_zip(text) to anon, authenticated;
grant execute on function public.normals_stations_near(double precision, double precision, int) to anon, authenticated;

select cron.schedule('cache-ll2-in-space', '41 * * * *', $$ select ops.refresh_in_space() $$);
select cron.schedule('load-reference-yearly', '11 4 2 2 *', $$ select ops.load_zip_points(); select ops.load_hardiness(); select ops.load_normals_stations(); $$);
insert into ops.freshness_rules (dataset_id, job_name, stale_after) values ('ll2-in-space', 'cache-ll2-in-space', '4 hours')
on conflict (dataset_id) do update set job_name = excluded.job_name, stale_after = excluded.stale_after;
