-- Trim two large server copies: GraceDB alerts (≈736 KB → ≈57 KB) and exoplanets (≈1.46 MB → ≈544 KB, compact
-- { fields, rows } form with rounded numbers). The pages read both the old and the new shapes.

create or replace function ops.refresh_gracedb() returns text language plpgsql security definer set search_path = '' as $fn$
declare r record; j jsonb; doc jsonb; run_id uuid; url text := 'https://gracedb.ligo.org/api/superevents/?format=json&count=300&query=category:+Production';
begin
  insert into public.ingestion_runs (dataset_id, request_url) values ('gracedb-superevents', url) returning id into run_id;
  perform extensions.http_set_curlopt('CURLOPT_CONNECTTIMEOUT_MS', '15000');
  perform extensions.http_set_curlopt('CURLOPT_TIMEOUT_MS', '90000');
  select * into r from extensions.http_get(url);
  if r.status <> 200 then
    update public.ingestion_runs set finished_at = now(), status = 'failed', http_status = r.status, error = 'bad response' where id = run_id;
    return 'failed';
  end if;
  j := r.content::jsonb;
  select jsonb_build_object('superevents', jsonb_agg(jsonb_build_object(
      'superevent_id', s->>'superevent_id', 'category', s->>'category', 't_0', round((s->>'t_0')::numeric, 2), 'far', (s->>'far')::float8,
      'labels', (select coalesce(jsonb_agg(l), '[]'::jsonb) from jsonb_array_elements_text(s->'labels') l where l in ('SIGNIF_LOCKED', 'ADVNO', 'ADVOK')),
      'preferred_event_data', jsonb_build_object('group', s#>>'{preferred_event_data,group}', 'instruments', s#>>'{preferred_event_data,instruments}'))))
  into doc from jsonb_array_elements(j->'superevents') s;
  if jsonb_array_length(coalesce(doc->'superevents', '[]')) < 10 then
    update public.ingestion_runs set finished_at = now(), status = 'failed', http_status = 200, error = 'too few alerts' where id = run_id;
    return 'failed';
  end if;
  insert into public.provider_cache (dataset_id, source_url, fetched_at, http_status, body)
  values ('gracedb-superevents', url, now(), 200, doc)
  on conflict (dataset_id) do update set source_url = excluded.source_url, fetched_at = excluded.fetched_at, http_status = excluded.http_status, body = excluded.body;
  update public.ingestion_runs set finished_at = now(), status = 'succeeded', http_status = 200, records_fetched = jsonb_array_length(doc->'superevents'), records_accepted = jsonb_array_length(doc->'superevents') where id = run_id;
  return 'ok';
exception when others then
  update public.ingestion_runs set finished_at = now(), status = 'failed', error = left(sqlerrm, 500) where id = run_id;
  return 'failed';
end;
$fn$;

create or replace function ops.refresh_exoplanets() returns text language plpgsql security definer set search_path = '' as $fn$
declare r record; j jsonb; doc jsonb; run_id uuid;
  url text := 'https://exoplanetarchive.ipac.caltech.edu/TAP/sync?query=select+pl_name,hostname,disc_year,discoverymethod,pl_rade,pl_bmasse,pl_orbper,sy_dist,pl_eqt+from+pscomppars&format=json';
begin
  insert into public.ingestion_runs (dataset_id, request_url) values ('exoplanets', url) returning id into run_id;
  perform extensions.http_set_curlopt('CURLOPT_CONNECTTIMEOUT_MS', '15000');
  perform extensions.http_set_curlopt('CURLOPT_TIMEOUT_MS', '120000'); -- the archive sometimes takes over a minute
  select * into r from extensions.http_get(url);
  if r.status <> 200 then
    update public.ingestion_runs set finished_at = now(), status = 'failed', http_status = r.status, error = 'bad response' where id = run_id;
    return 'failed';
  end if;
  j := r.content::jsonb;
  select jsonb_build_object('fields', jsonb_build_array('pl_name', 'hostname', 'disc_year', 'discoverymethod', 'pl_rade', 'pl_bmasse', 'pl_orbper', 'sy_dist', 'pl_eqt'),
    'rows', jsonb_agg(jsonb_build_array(p->>'pl_name', p->>'hostname', (p->>'disc_year')::int, p->>'discoverymethod',
      round((p->>'pl_rade')::numeric, 2), round((p->>'pl_bmasse')::numeric, 2), round((p->>'pl_orbper')::numeric, 3), round((p->>'sy_dist')::numeric, 2), round((p->>'pl_eqt')::numeric))))
  into doc from jsonb_array_elements(j) p;
  if jsonb_array_length(coalesce(doc->'rows', '[]')) < 5000 then
    update public.ingestion_runs set finished_at = now(), status = 'failed', http_status = 200, error = 'too few planets' where id = run_id;
    return 'failed';
  end if;
  insert into public.provider_cache (dataset_id, source_url, fetched_at, http_status, body)
  values ('exoplanets', url, now(), 200, doc)
  on conflict (dataset_id) do update set source_url = excluded.source_url, fetched_at = excluded.fetched_at, http_status = excluded.http_status, body = excluded.body;
  update public.ingestion_runs set finished_at = now(), status = 'succeeded', http_status = 200, records_fetched = jsonb_array_length(doc->'rows'), records_accepted = jsonb_array_length(doc->'rows') where id = run_id;
  return 'ok';
exception when others then
  update public.ingestion_runs set finished_at = now(), status = 'failed', error = left(sqlerrm, 500) where id = run_id;
  return 'failed';
end;
$fn$;

select cron.schedule('cache-gracedb-superevents', '23 */6 * * *', $$ select ops.refresh_gracedb() $$);
select cron.schedule('cache-exoplanets', '41 5 * * 1', $$ select ops.refresh_exoplanets() $$);
