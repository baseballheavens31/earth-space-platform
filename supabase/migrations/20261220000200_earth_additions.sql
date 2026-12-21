-- Three more copies for Earth pages: avalanche danger by forecast zone
-- (avalanche.org), long-term sea level trends at tide gauges (NOAA CO-OPS), and the yearly Antarctic ozone
-- hole (NASA Ozone Watch). Each is a public JSON or text file copied on a schedule; pages read the copy.
insert into public.providers (id, name, homepage_url, requires_key, license_summary, attribution_text, commercial_use, rate_limit_note, verified_at) values
  ('avalanche-org', 'Avalanche.org (American Avalanche Association)', 'https://avalanche.org/', false,
   'Forecasts belong to each avalanche center; shared publicly through the avalanche.org map layer. Terms of reuse not published.',
   'Avalanche danger from the regional avalanche centers via avalanche.org.', 'unverified', 'No published limit; fetched hourly.', '2026-12-20'),
  ('nasa-ozonewatch', 'NASA Ozone Watch', 'https://ozonewatch.gsfc.nasa.gov/', false,
   'US federal government work; public domain in the US.', 'Ozone hole data from NASA Ozone Watch (TOMS, OMI and OMPS satellites).', 'unverified',
   'No published limit; fetched weekly.', '2026-12-20')
on conflict (id) do nothing;

insert into public.datasets (id, provider_id, division_slug, name, description, update_cadence, methodology_note, limitations) values
  ('avalanche-danger', 'avalanche-org', 'hazards', 'Avalanche danger by zone',
   'Today''s avalanche danger rating (1 Low to 5 Extreme) for each US backcountry forecast zone.', 'Hourly',
   'avalanche.org public map layer; one feature per forecast zone with its center''s rating.',
   'Ratings are a summary. Each center''s full forecast has the details by elevation and aspect, and some zones are not rated every day.'),
  ('noaa-sea-level-trends', 'noaa-coops', 'oceans', 'Sea level trends at tide gauges',
   'Long-term rate of relative sea level change at NOAA tide gauges, in inches per decade.', 'Monthly',
   'NOAA CO-OPS sea level trends, linear fit to monthly means over each gauge''s record.',
   'Relative to the land at each gauge, which can be sinking or rising; a past trend, not a forecast.'),
  ('nasa-ozone-hole', 'nasa-ozonewatch', 'climate', 'Antarctic ozone hole by year',
   'Mean ozone hole area (7 September to 13 October) and minimum ozone each year since 1979.', 'Weekly',
   'NASA Ozone Watch annual statistics file.', 'One number per season; no data for 1995.')
on conflict (id) do nothing;

create or replace function ops.copy_json(p_dataset text, p_url text, p_min_len int default 100)
returns text language plpgsql security definer set search_path = '' as $fn$
declare r record; doc jsonb; run_id uuid;
begin
  insert into public.ingestion_runs (dataset_id, request_url) values (p_dataset, p_url) returning id into run_id;
  perform extensions.http_set_curlopt('CURLOPT_CONNECTTIMEOUT_MS', '15000');
  perform extensions.http_set_curlopt('CURLOPT_TIMEOUT_MS', '60000');
  begin
    select * into r from extensions.http_get(p_url);
    doc := r.content::jsonb;
  exception when others then
    update public.ingestion_runs set finished_at = now(), status = 'failed', error = left(sqlerrm, 300) where id = run_id;
    return 'failed: ' || sqlerrm;
  end;
  if r.status <> 200 or length(r.content) < p_min_len then
    update public.ingestion_runs set finished_at = now(), status = 'failed', http_status = r.status, error = left(r.content, 300) where id = run_id;
    return 'failed: HTTP ' || r.status;
  end if;
  insert into public.provider_cache (dataset_id, source_url, fetched_at, http_status, body)
  values (p_dataset, p_url, now(), 200, doc)
  on conflict (dataset_id) do update set source_url = excluded.source_url, fetched_at = excluded.fetched_at, http_status = excluded.http_status, body = excluded.body;
  update public.ingestion_runs set finished_at = now(), status = 'succeeded', http_status = 200,
    records_fetched = coalesce(jsonb_array_length(doc->'features'), jsonb_array_length(doc->'SeaLvlTrends'), 1),
    records_accepted = coalesce(jsonb_array_length(doc->'features'), jsonb_array_length(doc->'SeaLvlTrends'), 1) where id = run_id;
  return 'ok';
end;
$fn$;

create or replace function ops.refresh_avalanche() returns text language sql security definer set search_path = '' as $$
  select ops.copy_json('avalanche-danger', 'https://api.avalanche.org/v2/public/products/map-layer', 1000)
$$;
create or replace function ops.refresh_sea_level_trends() returns text language sql security definer set search_path = '' as $$
  select ops.copy_json('noaa-sea-level-trends', 'https://api.tidesandcurrents.noaa.gov/dpapi/prod/webapi/product/sealvltrends.json', 10000)
$$;

-- The ozone file is a plain-text table: "year  area  minimum", with comment and header lines.
create or replace function ops.refresh_ozone() returns text language plpgsql security definer set search_path = '' as $fn$
declare r record; line text; m text[]; rows jsonb := '[]'; run_id uuid;
  src constant text := 'https://ozonewatch.gsfc.nasa.gov/statistics/annual_data.txt';
begin
  insert into public.ingestion_runs (dataset_id, request_url) values ('nasa-ozone-hole', src) returning id into run_id;
  perform extensions.http_set_curlopt('CURLOPT_TIMEOUT_MS', '30000');
  begin
    select * into r from extensions.http_get(src);
  exception when others then
    update public.ingestion_runs set finished_at = now(), status = 'failed', error = sqlerrm where id = run_id;
    return 'failed: ' || sqlerrm;
  end;
  if r.status = 200 then
    for line in select l from regexp_split_to_table(r.content, E'\n') l loop
      m := regexp_match(line, '^\s*(\d{4})\s+([\d.]+)\s+([\d.]+)\s*$');
      if m is not null then rows := rows || jsonb_build_array(jsonb_build_array(m[1]::int, m[2]::numeric, m[3]::numeric)); end if;
    end loop;
  end if;
  if r.status <> 200 or jsonb_array_length(rows) < 30 then
    update public.ingestion_runs set finished_at = now(), status = 'failed', http_status = r.status, error = 'too few rows' where id = run_id;
    return 'failed';
  end if;
  insert into public.provider_cache (dataset_id, source_url, fetched_at, http_status, body)
  values ('nasa-ozone-hole', src, now(), 200, jsonb_build_object('columns', jsonb_build_array('year', 'area_million_km2', 'min_ozone_du'), 'rows', rows))
  on conflict (dataset_id) do update set source_url = excluded.source_url, fetched_at = excluded.fetched_at, http_status = excluded.http_status, body = excluded.body;
  update public.ingestion_runs set finished_at = now(), status = 'succeeded', http_status = 200, records_fetched = jsonb_array_length(rows), records_accepted = jsonb_array_length(rows) where id = run_id;
  return 'ok: ' || jsonb_array_length(rows) || ' years';
end;
$fn$;

select cron.schedule('cache-avalanche-danger', '13 * * * *', $$ select ops.refresh_avalanche() $$);
select cron.schedule('cache-noaa-sea-level-trends', '29 4 5 * *', $$ select ops.refresh_sea_level_trends() $$);
select cron.schedule('cache-nasa-ozone-hole', '47 3 * * 2', $$ select ops.refresh_ozone() $$);
insert into ops.freshness_rules (dataset_id, job_name, stale_after) values
  ('avalanche-danger', 'cache-avalanche-danger', '4 hours'),
  ('noaa-sea-level-trends', 'cache-noaa-sea-level-trends', '40 days'),
  ('nasa-ozone-hole', 'cache-nasa-ozone-hole', '10 days')
on conflict (dataset_id) do update set job_name = excluded.job_name, stale_after = excluded.stale_after;
