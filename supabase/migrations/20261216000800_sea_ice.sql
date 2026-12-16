-- Sea ice extent from the NSIDC Sea Ice Index (G02135, v4.0). The daily CSVs are ~2 MB each and send no
-- CORS header, so the database fetches them once a day and stores a compact summary that browsers read
-- from public.provider_cache: this year and last year day by day, the 1981-2010 average for each
-- calendar day, and each year's lowest daily extent.
update public.divisions set status = 'partial' where slug = 'climate';

insert into public.providers (id, name, homepage_url, requires_key, license_summary, attribution_text, commercial_use, rate_limit_note, verified_at) values
  ('nsidc-sea-ice-index', 'NSIDC Sea Ice Index (NOAA@NSIDC)', 'https://nsidc.org/data/g02135', false,
   'Distributed by the NOAA@NSIDC program; NSIDC asks users to cite the data set. No usage restrictions stated for the Sea Ice Index.',
   'Fetterer, F., et al. Sea Ice Index, Version 4. NSIDC: National Snow and Ice Data Center.',
   'unverified', 'Updated daily; fetched once a day.', '2026-12-16')
on conflict (id) do nothing;

insert into public.datasets (id, provider_id, division_slug, name, description, update_cadence, methodology_note, limitations) values
  ('nsidc-sea-ice', 'nsidc-sea-ice-index', 'climate', 'Arctic and Antarctic sea ice extent (daily summary)',
   'Daily sea ice extent for both hemispheres, summarised: the last two years, the 1981-2010 daily average and each year''s lowest daily extent.',
   'Daily', 'Extent is the area of ocean with at least 15% ice cover, from passive microwave satellite data.',
   'Near-real-time values are provisional. Before mid-1987 the record has a value every other day. Single days can be noisy; NSIDC''s own minimum dates use a 5-day average.')
on conflict (id) do nothing;

create or replace function ops.sea_ice_summary(p_csv text)
returns jsonb
language sql
immutable
set search_path = ''
as $$
  with rows as (
    select make_date(m[1]::int, m[2]::int, m[3]::int) as d, m[4]::numeric as extent, coalesce(m[5]::numeric, 0) as missing
    from regexp_matches(p_csv, '(?:^|\n)\s*(\d{4}),\s*(\d{1,2}),\s*(\d{1,2}),\s*([0-9.]+),\s*([0-9.]+)', 'g') as m
  ),
  good as (select d, extent from rows where missing = 0 and extent > 0 and extent < 25),
  last_day as (select max(d) as d from good),
  clim as (
    select to_char(d, 'MM-DD') as md, round(avg(extent), 3) as mean
    from good where extract(year from d) between 1981 and 2010 group by 1
  ),
  yearly as (
    select distinct on (extract(year from d)) extract(year from d)::int as y, d, extent
    from good
    where extract(year from d) > (select extract(year from min(d)) from good)  -- the first year (1978) starts in late October
    order by extract(year from d), extent, d
  )
  select jsonb_build_object(
    'lastDate', (select d from last_day),
    'recent', (select coalesce(jsonb_agg(jsonb_build_array(d, extent) order by d), '[]') from good
               where d >= make_date(extract(year from (select d from last_day))::int - 1, 1, 1)),
    'climatology', (select coalesce(jsonb_agg(jsonb_build_array(md, mean) order by md), '[]') from clim),
    'yearlyMinimum', (select coalesce(jsonb_agg(jsonb_build_array(y, d, extent) order by y), '[]') from yearly)
  );
$$;
revoke all on function ops.sea_ice_summary(text) from public, anon, authenticated;

create or replace function ops.refresh_sea_ice()
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  north_url constant text := 'https://noaadata.apps.nsidc.org/NOAA/G02135/north/daily/data/N_seaice_extent_daily_v4.0.csv';
  south_url constant text := 'https://noaadata.apps.nsidc.org/NOAA/G02135/south/daily/data/S_seaice_extent_daily_v4.0.csv';
  rn record;
  rs record;
  north jsonb;
  south jsonb;
  run_id uuid;
begin
  insert into public.ingestion_runs (dataset_id, request_url) values ('nsidc-sea-ice', north_url) returning id into run_id;
  begin
    select * into rn from extensions.http_get(north_url);
    select * into rs from extensions.http_get(south_url);
  exception when others then
    update public.ingestion_runs set finished_at = now(), status = 'failed', error = sqlerrm where id = run_id;
    return 'failed: ' || sqlerrm;
  end;
  if rn.status <> 200 or rs.status <> 200 then
    update public.ingestion_runs set finished_at = now(), status = 'failed', http_status = greatest(rn.status, rs.status),
      error = 'HTTP ' || rn.status || ' (north) / ' || rs.status || ' (south)' where id = run_id;
    return 'failed: HTTP';
  end if;
  north := ops.sea_ice_summary(rn.content);
  south := ops.sea_ice_summary(rs.content);
  -- Keep the previous copy if either file no longer parses (format change): an old summary beats an empty one.
  if jsonb_array_length(north->'recent') < 30 or jsonb_array_length(south->'recent') < 30
     or jsonb_array_length(north->'climatology') < 360 or jsonb_array_length(south->'climatology') < 360 then
    update public.ingestion_runs set finished_at = now(), status = 'failed', http_status = 200, error = 'Unexpected CSV format' where id = run_id;
    return 'failed: format';
  end if;
  insert into public.provider_cache (dataset_id, source_url, fetched_at, http_status, body)
  values ('nsidc-sea-ice', north_url, now(), 200, jsonb_build_object('north', north, 'south', south))
  on conflict (dataset_id) do update set source_url = excluded.source_url, fetched_at = excluded.fetched_at, http_status = excluded.http_status, body = excluded.body;
  update public.ingestion_runs set finished_at = now(), status = 'succeeded', http_status = 200,
    records_fetched = jsonb_array_length(north->'recent') + jsonb_array_length(south->'recent'),
    records_accepted = jsonb_array_length(north->'recent') + jsonb_array_length(south->'recent') where id = run_id;
  return 'ok: north to ' || (north->>'lastDate') || ', south to ' || (south->>'lastDate');
end;
$$;
revoke all on function ops.refresh_sea_ice() from public, anon, authenticated;

-- NSIDC posts the day's files around 14:00 UTC; fetch after that, once a day.
select cron.schedule('cache-nsidc-sea-ice', '41 15 * * *', $$ select ops.refresh_sea_ice() $$);
