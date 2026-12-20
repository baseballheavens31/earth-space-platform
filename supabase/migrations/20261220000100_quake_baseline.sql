-- "Is today normal?" for earthquakes: how many quakes of each size the USGS catalogue recorded worldwide over the
-- last 365 days, refreshed weekly, so the earthquakes page can compare today's count with a typical day.
insert into public.datasets (id, provider_id, division_slug, name, description, update_cadence, methodology_note, limitations) values
  ('usgs-quake-baseline', 'usgs-earthquakes', 'hazards', 'Earthquake counts, last 12 months',
   'Worldwide counts of magnitude 4.5+, 5+, 6+ and 7+ earthquakes over the past 365 days, for comparing with today.',
   'Weekly', 'USGS FDSN event count service, one request per magnitude threshold.',
   'Counts change slightly as the catalogue is reviewed; small quakes in remote areas are not all detected.')
on conflict (id) do nothing;

create or replace function ops.refresh_quake_baseline()
returns text language plpgsql security definer set search_path = '' as $fn$
declare
  t1 date := (now() at time zone 'utc')::date;
  t0 date := t1 - 365;
  m numeric; r record; counts jsonb := '{}'; run_id uuid;
  base constant text := 'https://earthquake.usgs.gov/fdsnws/event/1/count?format=geojson';
begin
  insert into public.ingestion_runs (dataset_id, request_url) values ('usgs-quake-baseline', base) returning id into run_id;
  perform extensions.http_set_curlopt('CURLOPT_TIMEOUT_MS', '30000');
  foreach m in array array[4.5, 5, 6, 7] loop
    begin
      select * into r from extensions.http_get(base || '&starttime=' || t0 || '&endtime=' || t1 || '&minmagnitude=' || m);
    exception when others then
      update public.ingestion_runs set finished_at = now(), status = 'failed', error = sqlerrm where id = run_id;
      return 'failed: ' || sqlerrm;
    end;
    if r.status <> 200 or ((r.content::jsonb)->>'count') is null then
      update public.ingestion_runs set finished_at = now(), status = 'failed', http_status = r.status, error = left(r.content, 200) where id = run_id;
      return 'failed: HTTP ' || r.status;
    end if;
    counts := counts || jsonb_build_object(m::text, ((r.content::jsonb)->>'count')::int);
  end loop;
  insert into public.provider_cache (dataset_id, source_url, fetched_at, http_status, body)
  values ('usgs-quake-baseline', base, now(), 200, jsonb_build_object('from', t0, 'to', t1, 'days', 365, 'counts', counts))
  on conflict (dataset_id) do update set source_url = excluded.source_url, fetched_at = excluded.fetched_at, http_status = excluded.http_status, body = excluded.body;
  update public.ingestion_runs set finished_at = now(), status = 'succeeded', http_status = 200, records_fetched = 4, records_accepted = 4 where id = run_id;
  return 'ok: ' || counts::text;
end;
$fn$;

select cron.schedule('cache-usgs-quake-baseline', '37 5 * * 1', $$ select ops.refresh_quake_baseline() $$);
insert into ops.freshness_rules (dataset_id, job_name, stale_after) values ('usgs-quake-baseline', 'cache-usgs-quake-baseline', '9 days')
on conflict (dataset_id) do update set job_name = excluded.job_name, stale_after = excluded.stale_after;
