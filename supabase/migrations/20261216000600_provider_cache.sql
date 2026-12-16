-- Cached copies of provider files that browsers cannot fetch directly (no CORS: JPL, CelesTrak) or must
-- not fetch per visitor (CelesTrak fair use). Refreshed by pg_cron from the database server; public read.
insert into public.divisions (slug, number, name, summary, status, target_phase) values
  ('asteroids', 8, 'Asteroids, comets, meteors and planetary defense', 'Near-Earth objects, close approaches, impact risk and fireballs.', 'partial', 4),
  ('satellites', 9, 'Satellites and space infrastructure', 'Satellite tracking, passes, launches, reentries and debris.', 'partial', 4)
on conflict (slug) do update set status = excluded.status;

insert into public.datasets (id, provider_id, division_slug, name, description, update_cadence, methodology_note, limitations) values
  ('jpl-cad-60d', 'jpl-ssd-cneos', 'asteroids', 'JPL close approaches, next 60 days',
   'Asteroids and comets passing within 0.05 au of Earth in the next 60 days, from the JPL SBDB Close Approach Data API.',
   'Every 6 hours', 'Orbits computed by JPL Solar System Dynamics; distances are nominal with a 3-sigma range.',
   'Newly found objects can have large uncertainties; sizes are estimated from brightness unless measured.'),
  ('celestrak-stations', 'celestrak', 'satellites', 'CelesTrak space stations (GP elements)',
   'General perturbations orbital elements for crewed space stations and attached modules, in OMM JSON.',
   'Every 2 hours (CelesTrak update cycle)', 'SGP4 propagation from US Space Force GP elements.',
   'Accuracy falls with time from the element epoch; predictions more than a few days out can be off by minutes.')
on conflict (id) do nothing;

create table public.provider_cache (
  dataset_id   text primary key references public.datasets (id),
  source_url   text not null,
  fetched_at   timestamptz not null,
  http_status  integer not null,
  body         jsonb not null
);
alter table public.provider_cache enable row level security;
create policy provider_cache_public_read on public.provider_cache for select to anon, authenticated using (true);
grant select on public.provider_cache to anon, authenticated;

-- Fetch one URL; keep the previous copy unless the new response is a 200 with valid JSON. Logs every attempt.
create or replace function ops.refresh_cache(p_dataset text, p_url text)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  r record;
  doc jsonb;
  run_id uuid;
  n integer;
begin
  insert into public.ingestion_runs (dataset_id, request_url) values (p_dataset, p_url) returning id into run_id;
  begin
    select * into r from extensions.http_get(p_url);
  exception when others then
    update public.ingestion_runs set finished_at = now(), status = 'failed', error = sqlerrm where id = run_id;
    return 'failed: ' || sqlerrm;
  end;
  if r.status <> 200 then
    update public.ingestion_runs set finished_at = now(), status = 'failed', http_status = r.status, error = left(r.content, 300) where id = run_id;
    return 'failed: HTTP ' || r.status;
  end if;
  begin
    doc := r.content::jsonb;
  exception when others then
    update public.ingestion_runs set finished_at = now(), status = 'failed', http_status = r.status, error = 'Response was not valid JSON' where id = run_id;
    return 'failed: not JSON';
  end;
  n := case when jsonb_typeof(doc) = 'array' then jsonb_array_length(doc)
            when doc ? 'data' and jsonb_typeof(doc->'data') = 'array' then jsonb_array_length(doc->'data')
            else null end;
  insert into public.provider_cache (dataset_id, source_url, fetched_at, http_status, body)
  values (p_dataset, p_url, now(), r.status, doc)
  on conflict (dataset_id) do update set source_url = excluded.source_url, fetched_at = excluded.fetched_at, http_status = excluded.http_status, body = excluded.body;
  update public.ingestion_runs set finished_at = now(), status = 'succeeded', http_status = r.status, records_fetched = coalesce(n, 0), records_accepted = coalesce(n, 0) where id = run_id;
  return 'ok: ' || coalesce(n::text, '?') || ' records';
end;
$$;
revoke all on function ops.refresh_cache(text, text) from public, anon, authenticated;

select cron.schedule('cache-jpl-cad', '7 */6 * * *',
  $$ select ops.refresh_cache('jpl-cad-60d', 'https://ssd-api.jpl.nasa.gov/cad.api?date-min=now&date-max=%2B60&dist-max=0.05&diameter=true&fullname=true&sort=date') $$);
select cron.schedule('cache-celestrak-stations', '23 */2 * * *',
  $$ select ops.refresh_cache('celestrak-stations', 'https://celestrak.org/NORAD/elements/gp.php?GROUP=stations&FORMAT=json') $$);
