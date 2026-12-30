-- Round 133: which station each person in orbit is on, their role and their expedition (Launch Library 2).
insert into public.datasets (id, provider_id, division_slug, name, description, update_cadence, methodology_note, limitations) values
  ('ll2-expeditions-active', 'thespacedevs-ll2', 'missions', 'Space station crews now',
   'Active expeditions on the space stations, with each crew member''s role.', 'Every 3 hours',
   'Launch Library 2 /expeditions/?is_active=true (detailed mode), cut down to names, roles, stations and start dates.',
   'Updated by Launch Library volunteers; a crew change can take a few hours to show. Short private flights are not expeditions.')
on conflict (id) do nothing;

create or replace function ops.refresh_expeditions() returns text language plpgsql security definer set search_path = '' as $fn$
declare
  src constant text := 'https://ll.thespacedevs.com/2.3.0/expeditions/?is_active=true&mode=detailed&limit=10';
  r record; doc jsonb; compact jsonb; run_id uuid;
begin
  insert into public.ingestion_runs (dataset_id, request_url) values ('ll2-expeditions-active', src) returning id into run_id;
  perform extensions.http_set_curlopt('CURLOPT_TIMEOUT_MS', '60000');
  begin
    select * into r from extensions.http_get(src);
    doc := r.content::jsonb;
  exception when others then
    update public.ingestion_runs set finished_at = now(), status = 'failed', error = left(sqlerrm, 300) where id = run_id;
    return 'failed: ' || sqlerrm;
  end;
  if r.status <> 200 or jsonb_typeof(doc->'results') <> 'array' then
    update public.ingestion_runs set finished_at = now(), status = 'failed', http_status = r.status, error = left(r.content, 300) where id = run_id;
    return 'failed: HTTP ' || r.status;
  end if;
  select coalesce(jsonb_agg(jsonb_strip_nulls(jsonb_build_object(
      'name', e->>'name',
      'start', e->>'start',
      'station', e->'spacestation'->>'name',
      'crew', (select coalesce(jsonb_agg(jsonb_build_object('id', (c->'astronaut'->>'id')::int, 'name', c->'astronaut'->>'name', 'role', c->'role'->>'role')), '[]'::jsonb)
               from jsonb_array_elements(e->'crew') c)
    ))), '[]'::jsonb)
  into compact from jsonb_array_elements(doc->'results') e;
  insert into public.provider_cache (dataset_id, source_url, fetched_at, http_status, body)
  values ('ll2-expeditions-active', src, now(), 200, jsonb_build_object('expeditions', compact))
  on conflict (dataset_id) do update set source_url = excluded.source_url, fetched_at = excluded.fetched_at, http_status = excluded.http_status, body = excluded.body;
  update public.ingestion_runs set finished_at = now(), status = 'succeeded', http_status = 200,
    records_fetched = jsonb_array_length(compact), records_accepted = jsonb_array_length(compact) where id = run_id;
  return 'ok: ' || jsonb_array_length(compact) || ' expeditions';
end;
$fn$;
revoke all on function ops.refresh_expeditions() from public, anon, authenticated;

select cron.schedule('cache-ll2-expeditions', '47 */3 * * *', $$ select ops.refresh_expeditions() $$);
insert into ops.freshness_rules (dataset_id, job_name, stale_after) values ('ll2-expeditions-active', 'cache-ll2-expeditions', '8 hours')
on conflict (dataset_id) do update set job_name = excluded.job_name, stale_after = excluded.stale_after;
select ops.refresh_expeditions();
