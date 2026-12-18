-- CelesTrak's "not updated since your last download" (403 within its 2-hour cycle) is a normal no-op, not a failure.
CREATE OR REPLACE FUNCTION ops.refresh_starlink()
 RETURNS text
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  src constant text := 'https://celestrak.org/NORAD/elements/gp.php?GROUP=starlink&FORMAT=json';
  r record; doc jsonb; total int; batches jsonb; newest jsonb; run_id uuid;
begin
  insert into public.ingestion_runs (dataset_id, request_url) values ('celestrak-starlink', src) returning id into run_id;
  perform extensions.http_set_curlopt('CURLOPT_CONNECTTIMEOUT_MS', '15000');
  perform extensions.http_set_curlopt('CURLOPT_TIMEOUT_MS', '45000');
  begin
    select * into r from extensions.http_get(src);
  exception when others then
    update public.ingestion_runs set finished_at = now(), status = 'failed', error = sqlerrm where id = run_id;
    return 'failed: ' || sqlerrm;
  end;
  -- CelesTrak answers 403 "has not updated since your last download" within its 2-hour cycle: nothing new.
  if r.status = 403 and r.content ilike '%has not updated%' and exists (select 1 from public.provider_cache where dataset_id = 'celestrak-starlink') then
    update public.ingestion_runs set finished_at = now(), status = 'succeeded', http_status = 403, records_fetched = 0, records_accepted = 0, error = 'not updated yet' where id = run_id;
    return 'ok: not updated';
  end if;
  if r.status <> 200 then
    update public.ingestion_runs set finished_at = now(), status = 'failed', http_status = r.status, error = left(r.content, 300) where id = run_id;
    return 'failed: HTTP ' || r.status;
  end if;
  begin
    doc := r.content::jsonb;
  exception when others then
    update public.ingestion_runs set finished_at = now(), status = 'failed', http_status = r.status, error = 'not JSON: ' || left(r.content, 200) where id = run_id;
    return 'failed: not JSON';
  end;
  if jsonb_typeof(doc) <> 'array' or jsonb_array_length(doc) < 100 then
    update public.ingestion_runs set finished_at = now(), status = 'failed', http_status = r.status, error = 'unexpected shape' where id = run_id;
    return 'failed: unexpected shape';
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
$function$;
