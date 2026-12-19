-- Comets near perihelion from NASA/JPL's Small-Body Database query API: every comet passing closest to the Sun
-- within a year either side of today, inside 4 AU, with its orbit and total-magnitude parameters. Copied daily;
-- positions and brightness are worked out in the browser.
insert into public.datasets (id, provider_id, division_slug, name, description, update_cadence, methodology_note, limitations) values
  ('jpl-comets', 'jpl-ssd-cneos', 'solar-system', 'Comets near the Sun',
   'Orbits and brightness parameters for comets with perihelion within a year of today and inside 4 AU.',
   'Daily', 'sbdb_query.api, sb-kind=c, tp within ±365 days of today, q < 4 AU; fields full_name, pdes, e, q, i, om, w, tp, M1, K1.',
   'Predicted brightness from M1/K1 is often off by a magnitude or more: comets can flare or fade.')
on conflict (id) do nothing;

create or replace function ops.refresh_comets()
returns text language plpgsql security definer set search_path = '' as $$
declare
  jd_now numeric := extract(epoch from now()) / 86400 + 2440587.5;
  cdata text; src text; r record; doc jsonb; run_id uuid;
begin
  cdata := format('{"AND":["q|LT|4","tp|RG|%s|%s"]}', round(jd_now - 365, 1), round(jd_now + 365, 1));
  src := 'https://ssd-api.jpl.nasa.gov/sbdb_query.api?fields=full_name,pdes,e,q,i,om,w,tp,M1,K1&sb-kind=c&sb-cdata=' || replace(replace(replace(replace(replace(cdata, '{', '%7B'), '}', '%7D'), '"', '%22'), '|', '%7C'), ':', '%3A');
  insert into public.ingestion_runs (dataset_id, request_url) values ('jpl-comets', src) returning id into run_id;
  perform extensions.http_set_curlopt('CURLOPT_CONNECTTIMEOUT_MS', '15000');
  perform extensions.http_set_curlopt('CURLOPT_TIMEOUT_MS', '30000');
  begin
    select * into r from extensions.http_get(src);
    doc := r.content::jsonb;
  exception when others then
    update public.ingestion_runs set finished_at = now(), status = 'failed', error = sqlerrm where id = run_id;
    return 'failed: ' || sqlerrm;
  end;
  if r.status <> 200 or jsonb_typeof(doc->'data') <> 'array' then
    update public.ingestion_runs set finished_at = now(), status = 'failed', http_status = r.status, error = left(r.content, 300) where id = run_id;
    return 'failed: HTTP ' || r.status;
  end if;
  insert into public.provider_cache (dataset_id, source_url, fetched_at, http_status, body)
  values ('jpl-comets', src, now(), 200, doc)
  on conflict (dataset_id) do update set source_url = excluded.source_url, fetched_at = excluded.fetched_at, http_status = excluded.http_status, body = excluded.body;
  update public.ingestion_runs set finished_at = now(), status = 'succeeded', http_status = 200, records_fetched = jsonb_array_length(doc->'data'), records_accepted = jsonb_array_length(doc->'data') where id = run_id;
  return 'ok: ' || jsonb_array_length(doc->'data') || ' comets';
end;
$$;

select cron.schedule('cache-jpl-comets', '33 5 * * *', $$ select ops.refresh_comets() $$);
insert into ops.freshness_rules (dataset_id, job_name, stale_after) values ('jpl-comets', 'cache-jpl-comets', '2 days')
on conflict (dataset_id) do update set job_name = excluded.job_name, stale_after = excluded.stale_after;
