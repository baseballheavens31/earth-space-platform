-- El Niño / La Niña from NOAA's Climate Prediction Center. CPC does not allow browser access, so the database
-- copies the three sources daily: the Oceanic Niño Index (since 1950), the last two years of weekly Niño
-- region readings, and the monthly ENSO discussion (status and synopsis are read from it in the browser).
insert into public.providers (id, name, homepage_url, requires_key, license_summary, attribution_text, commercial_use, rate_limit_note, verified_at) values
  ('noaa-cpc', 'NOAA Climate Prediction Center', 'https://www.cpc.ncep.noaa.gov/', false,
   'US federal government work; public domain in the US.', 'El Niño data from the NOAA Climate Prediction Center.',
   'unverified', 'No published limit; fetched once a day.', '2026-12-18')
on conflict (id) do nothing;

insert into public.datasets (id, provider_id, division_slug, name, description, update_cadence, methodology_note, limitations) values
  ('cpc-enso', 'noaa-cpc', 'climate', 'El Niño and La Niña',
   'The Oceanic Niño Index since 1950, weekly Niño region sea surface temperature anomalies, and NOAA''s official ENSO alert status and synopsis.',
   'Daily copy; ONI monthly, weekly readings every Monday, discussion on the second Thursday of each month',
   'oni.ascii.txt in full; wksst9120.for, last 110 weeks; ensodisc.shtml in full.',
   'The ONI for recent seasons can be revised by a few hundredths as data are finalised.')
on conflict (id) do nothing;

create or replace function ops.refresh_enso()
returns text language plpgsql security definer set search_path = '' as $$
declare
  u_oni constant text := 'https://www.cpc.ncep.noaa.gov/data/indices/oni.ascii.txt';
  u_wk constant text := 'https://www.cpc.ncep.noaa.gov/data/indices/wksst9120.for';
  u_disc constant text := 'https://www.cpc.ncep.noaa.gov/products/analysis_monitoring/enso_advisory/ensodisc.shtml';
  r1 record; r2 record; r3 record; weekly text; run_id uuid;
begin
  insert into public.ingestion_runs (dataset_id, request_url) values ('cpc-enso', u_oni) returning id into run_id;
  perform extensions.http_set_curlopt('CURLOPT_TIMEOUT_MS', '25000');
  begin
    select * into r1 from extensions.http_get(u_oni);
    select * into r2 from extensions.http_get(u_wk);
    select * into r3 from extensions.http_get(u_disc);
  exception when others then
    update public.ingestion_runs set finished_at = now(), status = 'failed', error = sqlerrm where id = run_id;
    return 'failed: ' || sqlerrm;
  end;
  if r1.status <> 200 or position('SEAS' in r1.content) = 0 then
    update public.ingestion_runs set finished_at = now(), status = 'failed', http_status = r1.status, error = left(r1.content, 300) where id = run_id;
    return 'failed: ONI HTTP ' || r1.status;
  end if;
  -- Keep the header and the last 110 weekly rows.
  select string_agg(l, E'\n' order by n) into weekly from (
    select l, n from regexp_split_to_table(coalesce(r2.content, ''), E'\n') with ordinality t(l, n)
  ) x where n <= 4 or n > (select count(*) from regexp_split_to_table(coalesce(r2.content, ''), E'\n')) - 111;
  insert into public.provider_cache (dataset_id, source_url, fetched_at, http_status, body)
  values ('cpc-enso', u_oni, now(), 200, jsonb_build_object(
    'oni', r1.content,
    'weekly', case when r2.status = 200 then weekly end,
    'discussion', case when r3.status = 200 then r3.content end))
  on conflict (dataset_id) do update set source_url = excluded.source_url, fetched_at = excluded.fetched_at, http_status = excluded.http_status, body = excluded.body;
  update public.ingestion_runs set finished_at = now(), status = 'succeeded', http_status = 200, records_fetched = 3, records_accepted = 3 where id = run_id;
  return 'ok';
end;
$$;

select cron.schedule('cache-cpc-enso', '23 14 * * *', $$ select ops.refresh_enso() $$);
