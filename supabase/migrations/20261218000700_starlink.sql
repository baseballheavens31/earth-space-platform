-- Starlink from CelesTrak (US Space Force elements). The full group is about 5 MB, so the database keeps a
-- summary: how many are tracked, the newest launch batches with their mean altitude, and full orbital
-- elements for the two newest batches (the ones that can still look like a "train").
insert into public.datasets (id, provider_id, division_slug, name, description, update_cadence, methodology_note, limitations) values
  ('celestrak-starlink', 'celestrak', 'satellites', 'Starlink satellites',
   'How many Starlink satellites are tracked, the newest launch batches and their altitude, and orbital elements for the two newest batches.',
   'Every 6 hours', 'GROUP=starlink, FORMAT=json; batches grouped by international designator (launch year and number); altitude from mean motion.',
   'Elements for a batch in its first days can be rough until each satellite is identified; pass times can be off by a minute or more.')
on conflict (id) do nothing;

create or replace function ops.refresh_starlink()
returns text language plpgsql security definer set search_path = '' as $$
declare
  src constant text := 'https://celestrak.org/NORAD/elements/gp.php?GROUP=starlink&FORMAT=json';
  r record; doc jsonb; total int; batches jsonb; newest jsonb; run_id uuid;
begin
  insert into public.ingestion_runs (dataset_id, request_url) values ('celestrak-starlink', src) returning id into run_id;
  perform extensions.http_set_curlopt('CURLOPT_CONNECTTIMEOUT_MS', '15000');
  perform extensions.http_set_curlopt('CURLOPT_TIMEOUT_MS', '45000');
  begin
    select * into r from extensions.http_get(src);
    doc := r.content::jsonb;
  exception when others then
    update public.ingestion_runs set finished_at = now(), status = 'failed', error = sqlerrm where id = run_id;
    return 'failed: ' || sqlerrm;
  end;
  if r.status <> 200 or jsonb_typeof(doc) <> 'array' or jsonb_array_length(doc) < 100 then
    update public.ingestion_runs set finished_at = now(), status = 'failed', http_status = r.status, error = left(r.content, 300) where id = run_id;
    return 'failed: HTTP ' || r.status;
  end if;
  total := jsonb_array_length(doc);
  with b as (
    select left(e->>'OBJECT_ID', 8) as launch, count(*) as n,
      round(avg(power(398600.4418 / power((e->>'MEAN_MOTION')::numeric * 2 * pi() / 86400, 2), 1.0 / 3) - 6378.137)) as alt_km,
      round(min(power(398600.4418 / power((e->>'MEAN_MOTION')::numeric * 2 * pi() / 86400, 2), 1.0 / 3) - 6378.137)) as alt_min_km,
      max(e->>'EPOCH') as epoch
    from jsonb_array_elements(doc) e
    where e->>'OBJECT_ID' ~ '^\d{4}-\d{3}'
    group by 1 order by 1 desc limit 10
  )
  select jsonb_agg(jsonb_build_object('launch', launch, 'count', n, 'altKm', alt_km, 'altMinKm', alt_min_km, 'epoch', epoch) order by launch desc)
  into batches from b;
  select jsonb_agg(e) into newest from jsonb_array_elements(doc) e
  where left(e->>'OBJECT_ID', 8) in (select x->>'launch' from jsonb_array_elements(batches) with ordinality t(x, i) where i <= 2);
  insert into public.provider_cache (dataset_id, source_url, fetched_at, http_status, body)
  values ('celestrak-starlink', src, now(), 200, jsonb_build_object('total', total, 'batches', batches, 'newest', newest))
  on conflict (dataset_id) do update set source_url = excluded.source_url, fetched_at = excluded.fetched_at, http_status = excluded.http_status, body = excluded.body;
  update public.ingestion_runs set finished_at = now(), status = 'succeeded', http_status = 200, records_fetched = total, records_accepted = coalesce(jsonb_array_length(newest), 0) where id = run_id;
  return 'ok: ' || total || ' tracked';
end;
$$;

select cron.schedule('cache-celestrak-starlink', '47 */6 * * *', $$ select ops.refresh_starlink() $$);

insert into ops.freshness_rules (dataset_id, job_name, stale_after) values ('celestrak-starlink', 'cache-celestrak-starlink', '13 hours')
on conflict (dataset_id) do update set job_name = excluded.job_name, stale_after = excluded.stale_after;
