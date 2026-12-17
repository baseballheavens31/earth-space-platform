-- Active tropical cyclones (NOAA National Hurricane Center, Atlantic and eastern/central Pacific) and the
-- latest ocean buoy observations (NOAA National Data Buoy Center). Neither allows browser access (no CORS),
-- so the database fetches them and browsers read compact copies from public.provider_cache.
insert into public.providers (id, name, homepage_url, requires_key, license_summary, attribution_text, commercial_use, rate_limit_note, verified_at) values
  ('noaa-nhc', 'NOAA National Hurricane Center', 'https://www.nhc.noaa.gov/', false,
   'US federal government work; public domain in the US.', 'Tropical cyclone data from the NOAA National Hurricane Center.',
   'unverified', 'No published limit; fetched every 30 minutes.', '2026-12-17'),
  ('noaa-ndbc', 'NOAA National Data Buoy Center', 'https://www.ndbc.noaa.gov/', false,
   'US federal government work; public domain in the US. Some stations belong to partner networks.',
   'Buoy observations from the NOAA National Data Buoy Center and partners.',
   'unverified', 'No published limit; latest_obs.txt fetched every 30 minutes.', '2026-12-17')
on conflict (id) do nothing;

insert into public.datasets (id, provider_id, division_slug, name, description, update_cadence, methodology_note, limitations) values
  ('nhc-active-storms', 'noaa-nhc', 'hazards', 'Active tropical cyclones',
   'Every tropical cyclone the National Hurricane Center is advising on: position, peak wind, pressure, movement and links to the advisory.',
   'Every 30 minutes', 'CurrentStorms.json, reduced to the fields the site shows.',
   'Atlantic, eastern and central Pacific only. Advisories are issued every 6 hours (3 hours with warnings); the copy can lag the advisory by up to 30 minutes.'),
  ('ndbc-latest-obs', 'noaa-ndbc', 'oceans', 'Latest ocean buoy observations',
   'Wind, gusts, wave height and period, air and water temperature and pressure from moored buoys and coastal stations.',
   'Every 30 minutes', 'latest_obs.txt; only observations from the last 6 hours are kept; missing values (MM) become null.',
   'Station coverage is mostly US and partner waters. Buoys go offline for maintenance; wave data comes only from buoys with wave sensors.')
on conflict (id) do nothing;

create or replace function ops.refresh_nhc()
returns text language plpgsql security definer set search_path = '' as $$
declare
  src constant text := 'https://www.nhc.noaa.gov/CurrentStorms.json';
  r record; doc jsonb; compact jsonb; run_id uuid;
begin
  insert into public.ingestion_runs (dataset_id, request_url) values ('nhc-active-storms', src) returning id into run_id;
  perform extensions.http_set_curlopt('CURLOPT_TIMEOUT_MS', '25000');
  begin
    select * into r from extensions.http_get(src);
    doc := r.content::jsonb;
  exception when others then
    update public.ingestion_runs set finished_at = now(), status = 'failed', error = sqlerrm where id = run_id;
    return 'failed: ' || sqlerrm;
  end;
  if r.status <> 200 or jsonb_typeof(doc->'activeStorms') <> 'array' then
    update public.ingestion_runs set finished_at = now(), status = 'failed', http_status = r.status, error = left(r.content, 300) where id = run_id;
    return 'failed: HTTP ' || r.status;
  end if;
  compact := ops.nhc_compact(doc);
  insert into public.provider_cache (dataset_id, source_url, fetched_at, http_status, body)
  values ('nhc-active-storms', src, now(), 200, jsonb_build_object('storms', compact))
  on conflict (dataset_id) do update set source_url = excluded.source_url, fetched_at = excluded.fetched_at, http_status = excluded.http_status, body = excluded.body;
  update public.ingestion_runs set finished_at = now(), status = 'succeeded', http_status = 200,
    records_fetched = jsonb_array_length(compact), records_accepted = jsonb_array_length(compact) where id = run_id;
  return 'ok: ' || jsonb_array_length(compact) || ' storms';
end;
$$;

create or replace function ops.nhc_compact(doc jsonb)
returns jsonb language sql immutable set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_strip_nulls(jsonb_build_object(
      'id', s->>'id',
      'bin', s->>'binNumber',
      'name', s->>'name',
      'classification', s->>'classification',
      'windKt', nullif(s->>'intensity', '')::int,
      'pressureMb', nullif(s->>'pressure', '')::int,
      'lat', (s->>'latitudeNumeric')::double precision,
      'lon', (s->>'longitudeNumeric')::double precision,
      'movementDir', (s->>'movementDir')::int,
      'movementMph', (s->>'movementSpeed')::int,
      'lastUpdate', s->>'lastUpdate',
      'advisoryNumber', s->'publicAdvisory'->>'advNum',
      'advisoryUrl', s->'publicAdvisory'->>'url',
      'graphicsUrl', s->'forecastGraphics'->>'url',
      'hasWatchesWarnings', (s->'windWatchesWarnings' is not null and jsonb_typeof(s->'windWatchesWarnings') = 'object'),
      'hasSurgeWarnings', (s->'stormSurgeWatchWarningGIS' is not null and jsonb_typeof(s->'stormSurgeWatchWarningGIS') = 'object')
    )) order by (s->>'intensity')::int desc nulls last), '[]'::jsonb)
  from jsonb_array_elements(doc->'activeStorms') s;
$$;

create or replace function ops.refresh_ndbc()
returns text language plpgsql security definer set search_path = '' as $$
declare
  src constant text := 'https://www.ndbc.noaa.gov/data/latest_obs/latest_obs.txt';
  r record; compact jsonb; run_id uuid; total int;
begin
  insert into public.ingestion_runs (dataset_id, request_url) values ('ndbc-latest-obs', src) returning id into run_id;
  perform extensions.http_set_curlopt('CURLOPT_TIMEOUT_MS', '25000');
  begin
    select * into r from extensions.http_get(src);
  exception when others then
    update public.ingestion_runs set finished_at = now(), status = 'failed', error = sqlerrm where id = run_id;
    return 'failed: ' || sqlerrm;
  end;
  if r.status <> 200 or left(r.content, 4) <> '#STN' then
    update public.ingestion_runs set finished_at = now(), status = 'failed', http_status = r.status, error = left(r.content, 300) where id = run_id;
    return 'failed: HTTP ' || r.status;
  end if;
  select count(*)::int, coalesce(jsonb_agg(row order by row->>0), '[]'::jsonb) into total, compact
  from (select ops.ndbc_row(line, now()) as row from regexp_split_to_table(r.content, E'\n') line) x where row is not null;
  insert into public.provider_cache (dataset_id, source_url, fetched_at, http_status, body)
  values ('ndbc-latest-obs', src, now(), 200, jsonb_build_object(
    'columns', jsonb_build_array('id','lat','lon','time','windDir','windMs','gustMs','waveM','wavePeriodS','airC','waterC','pressureHpa'),
    'rows', compact))
  on conflict (dataset_id) do update set source_url = excluded.source_url, fetched_at = excluded.fetched_at, http_status = excluded.http_status, body = excluded.body;
  update public.ingestion_runs set finished_at = now(), status = 'succeeded', http_status = 200, records_fetched = total, records_accepted = total where id = run_id;
  return 'ok: ' || total || ' stations';
end;
$$;

-- One latest_obs.txt line -> [id, lat, lon, iso time, wdir, wspd, gst, wvht, dpd, atmp, wtmp, pres], or null
-- for headers, malformed lines and observations older than 6 hours.
create or replace function ops.ndbc_row(line text, now_ts timestamptz)
returns jsonb language plpgsql immutable set search_path = '' as $$
declare f text[]; t timestamptz;
begin
  if line is null or line = '' or left(line, 1) = '#' then return null; end if;
  f := regexp_split_to_array(btrim(line), '\s+');
  if array_length(f, 1) < 18 then return null; end if;
  begin
    t := make_timestamptz(f[4]::int, f[5]::int, f[6]::int, f[7]::int, f[8]::int, 0, 'UTC');
  exception when others then return null; end;
  if t < now_ts - interval '6 hours' or t > now_ts + interval '1 hour' then return null; end if;
  return jsonb_build_array(
    f[1], f[2]::double precision, f[3]::double precision, to_char(t at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI"Z"'),
    case when f[9] ~ '^-?[0-9.]+$' then f[9]::int end,
    case when f[10] ~ '^-?[0-9.]+$' then f[10]::numeric end,
    case when f[11] ~ '^-?[0-9.]+$' then f[11]::numeric end,
    case when f[12] ~ '^-?[0-9.]+$' then f[12]::numeric end,
    case when f[13] ~ '^-?[0-9.]+$' then f[13]::numeric end,
    case when f[17] ~ '^-?[0-9.]+$' then f[17]::numeric end,
    case when f[18] ~ '^-?[0-9.]+$' then f[18]::numeric end,
    case when f[15] ~ '^-?[0-9.]+$' then f[15]::numeric end);
end;
$$;

revoke all on function ops.refresh_nhc() from public, anon, authenticated;
revoke all on function ops.refresh_ndbc() from public, anon, authenticated;
revoke all on function ops.nhc_compact(jsonb) from public, anon, authenticated;
revoke all on function ops.ndbc_row(text, timestamptz) from public, anon, authenticated;

select cron.schedule('cache-nhc-storms', '7,37 * * * *', $$ select ops.refresh_nhc() $$);
select cron.schedule('cache-ndbc-obs', '12,42 * * * *', $$ select ops.refresh_ndbc() $$);
