-- Every magnitude 7+ earthquake since 1900 from the USGS catalog, kept compact for "on this day":
-- [{ id, t (UTC ISO), m, p (place) }]. Refreshed weekly (new M7s are rare; the live pages cover recent ones).
insert into public.datasets (id, provider_id, division_slug, name, description, update_cadence, methodology_note, limitations) values
  ('usgs-m7-history', 'usgs-earthquakes', 'earthquakes-geology', 'Major earthquakes since 1900',
   'Every magnitude 7 or larger earthquake in the USGS ComCat catalog since 1900, for the on-this-day feature.',
   'Weekly', 'fdsnws/event/1/query, minmagnitude=7, starttime=1900-01-01, GeoJSON; kept: id, time, magnitude, place.',
   'Magnitudes of early-20th-century earthquakes are estimates with larger uncertainty.')
on conflict (id) do nothing;

create or replace function ops.refresh_quake_history()
returns text language plpgsql security definer set search_path = '' as $$
declare
  src constant text := 'https://earthquake.usgs.gov/fdsnws/event/1/query?format=geojson&starttime=1900-01-01&minmagnitude=7&orderby=time-asc';
  r record; doc jsonb; compact jsonb; run_id uuid;
begin
  insert into public.ingestion_runs (dataset_id, request_url) values ('usgs-m7-history', src) returning id into run_id;
  perform extensions.http_set_curlopt('CURLOPT_CONNECTTIMEOUT_MS', '15000');
  perform extensions.http_set_curlopt('CURLOPT_TIMEOUT_MS', '60000');
  begin
    select * into r from extensions.http_get(src);
    doc := r.content::jsonb;
  exception when others then
    update public.ingestion_runs set finished_at = now(), status = 'failed', error = sqlerrm where id = run_id;
    return 'failed: ' || sqlerrm;
  end;
  if r.status <> 200 or jsonb_typeof(doc->'features') <> 'array' or jsonb_array_length(doc->'features') < 500 then
    update public.ingestion_runs set finished_at = now(), status = 'failed', http_status = r.status, error = left(r.content, 300) where id = run_id;
    return 'failed: HTTP ' || r.status;
  end if;
  select jsonb_agg(jsonb_build_object(
      'id', f->>'id',
      't', to_char(to_timestamp((f->'properties'->>'time')::bigint / 1000.0) at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"'),
      'm', round((f->'properties'->>'mag')::numeric, 1),
      'p', f->'properties'->>'place'))
  into compact from jsonb_array_elements(doc->'features') f
  where f->'properties'->>'mag' is not null;
  insert into public.provider_cache (dataset_id, source_url, fetched_at, http_status, body)
  values ('usgs-m7-history', src, now(), 200, jsonb_build_object('quakes', compact))
  on conflict (dataset_id) do update set source_url = excluded.source_url, fetched_at = excluded.fetched_at, http_status = excluded.http_status, body = excluded.body;
  update public.ingestion_runs set finished_at = now(), status = 'succeeded', http_status = 200, records_fetched = jsonb_array_length(doc->'features'), records_accepted = jsonb_array_length(compact) where id = run_id;
  return 'ok: ' || jsonb_array_length(compact);
end;
$$;

select cron.schedule('cache-usgs-m7-history', '19 6 * * 1', $$ select ops.refresh_quake_history() $$);
insert into ops.freshness_rules (dataset_id, job_name, stale_after) values ('usgs-m7-history', 'cache-usgs-m7-history', '15 days')
on conflict (dataset_id) do update set job_name = excluded.job_name, stale_after = excluded.stale_after;
