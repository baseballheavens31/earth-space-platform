-- US Drought Monitor statistics (National Drought Mitigation Center, USDA, NOAA). The data service
-- sends no CORS headers, so the database copies it weekly (maps are released Thursdays). Values are
-- cumulative percent of area: D0 includes D1-D4, and so on.
insert into public.providers (id, name, homepage_url, requires_key, license_summary, attribution_text, commercial_use, rate_limit_note, verified_at) values
  ('usdm', 'U.S. Drought Monitor (NDMC, USDA, NOAA)', 'https://droughtmonitor.unl.edu/', false,
   'Produced with public funds by the National Drought Mitigation Center at the University of Nebraska-Lincoln, USDA and NOAA; the site asks for credit.',
   'The U.S. Drought Monitor is jointly produced by the National Drought Mitigation Center at the University of Nebraska-Lincoln, the United States Department of Agriculture, and the National Oceanic and Atmospheric Administration.',
   'unverified', 'No published limit; fetched once a day.', '2026-12-17')
on conflict (id) do nothing;

insert into public.datasets (id, provider_id, division_slug, name, description, update_cadence, methodology_note, limitations) values
  ('usdm-drought', 'usdm', 'hydrology', 'Drought across the US and by state',
   'Share of land in each drought category (D0 abnormally dry to D4 exceptional) for the US and every state, weekly.',
   'Weekly (Thursdays); copied daily', 'USDM data services: US statistics for the past two years, state statistics for the latest five weeks.',
   'Weekly expert assessment of conditions as of the Tuesday before release; not a forecast. State figures cover land area, not population.')
on conflict (id) do nothing;

create or replace function ops.usdm_rows(csv text)
returns jsonb language sql immutable set search_path = '' as $$
  -- MapDate,Area,None,D0,D1,D2,D3,D4,... -> [[yyyy-mm-dd, area, d0, d1, d2, d3, d4], ...]
  select coalesce(jsonb_agg(jsonb_build_array(
      to_char(to_date(f[1], 'YYYYMMDD'), 'YYYY-MM-DD'), f[2], f[4]::numeric, f[5]::numeric, f[6]::numeric, f[7]::numeric, f[8]::numeric)
    order by f[1], f[2]), '[]'::jsonb)
  from (select string_to_array(btrim(l, E'\r '), ',') f from regexp_split_to_table(csv, E'\n') l) x
  where f[1] ~ '^\d{8}$' and array_length(f, 1) >= 8 and f[4] ~ '^[0-9.]+$';
$$;

create or replace function ops.refresh_drought()
returns text language plpgsql security definer set search_path = '' as $$
declare
  base constant text := 'https://usdmdataservices.unl.edu/api/';
  fips constant text := '01,02,04,05,06,08,09,10,11,12,13,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,44,45,46,47,48,49,50,51,53,54,55,56,72';
  fmt constant text := 'FMMM/FMDD/YYYY';
  us_url text; st_url text; a record; b record; nat jsonb; st jsonb; run_id uuid;
begin
  us_url := base || 'USStatistics/GetDroughtSeverityStatisticsByAreaPercent?aoi=us&statisticsType=1&startdate=' || to_char(now() - interval '2 years', fmt) || '&enddate=' || to_char(now(), fmt);
  st_url := base || 'StateStatistics/GetDroughtSeverityStatisticsByAreaPercent?aoi=' || fips || '&statisticsType=1&startdate=' || to_char(now() - interval '36 days', fmt) || '&enddate=' || to_char(now(), fmt);
  insert into public.ingestion_runs (dataset_id, request_url) values ('usdm-drought', us_url) returning id into run_id;
  perform extensions.http_set_curlopt('CURLOPT_TIMEOUT_MS', '25000');
  begin
    select * into a from extensions.http_get(us_url);
    select * into b from extensions.http_get(st_url);
  exception when others then
    update public.ingestion_runs set finished_at = now(), status = 'failed', error = sqlerrm where id = run_id;
    return 'failed: ' || sqlerrm;
  end;
  if a.status <> 200 or b.status <> 200 or left(a.content, 7) <> 'MapDate' or left(b.content, 7) <> 'MapDate' then
    update public.ingestion_runs set finished_at = now(), status = 'failed', http_status = greatest(a.status, b.status), error = left(a.content, 200) || ' / ' || left(b.content, 200) where id = run_id;
    return 'failed: HTTP ' || a.status || '/' || b.status;
  end if;
  -- The US file has CONUS and Total (with Alaska, Hawaii, Puerto Rico) rows; keep Total.
  select coalesce(jsonb_agg(r), '[]'::jsonb) into nat from jsonb_array_elements(ops.usdm_rows(a.content)) r where r->>1 = 'Total';
  st := ops.usdm_rows(b.content);
  if jsonb_array_length(nat) = 0 or jsonb_array_length(st) = 0 then
    update public.ingestion_runs set finished_at = now(), status = 'failed', http_status = 200, error = 'no rows' where id = run_id;
    return 'failed: no rows';
  end if;
  insert into public.provider_cache (dataset_id, source_url, fetched_at, http_status, body)
  values ('usdm-drought', us_url, now(), 200, jsonb_build_object('columns', jsonb_build_array('date','area','d0','d1','d2','d3','d4'), 'us', nat, 'states', st))
  on conflict (dataset_id) do update set source_url = excluded.source_url, fetched_at = excluded.fetched_at, http_status = excluded.http_status, body = excluded.body;
  update public.ingestion_runs set finished_at = now(), status = 'succeeded', http_status = 200,
    records_fetched = jsonb_array_length(nat) + jsonb_array_length(st), records_accepted = jsonb_array_length(nat) + jsonb_array_length(st) where id = run_id;
  return 'ok: ' || jsonb_array_length(nat) || ' US weeks, ' || jsonb_array_length(st) || ' state rows';
end;
$$;
revoke all on function ops.refresh_drought() from public, anon, authenticated;
revoke all on function ops.usdm_rows(text) from public, anon, authenticated;
select cron.schedule('cache-usdm-drought', '23 16 * * *', $$ select ops.refresh_drought() $$);
