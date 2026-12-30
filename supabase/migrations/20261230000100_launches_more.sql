-- Round 126: 50 launches instead of 25, plus launch-weather probability, weather concerns and launch counts.
create or replace function ops.refresh_launches()
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  src constant text := 'https://ll.thespacedevs.com/2.3.0/launches/upcoming/?limit=50&mode=normal';
  r record;
  doc jsonb;
  compact jsonb;
  run_id uuid;
begin
  insert into public.ingestion_runs (dataset_id, request_url) values ('ll2-launches-upcoming', src) returning id into run_id;
  begin
    select * into r from extensions.http_get(src);
    doc := r.content::jsonb;
  exception when others then
    update public.ingestion_runs set finished_at = now(), status = 'failed', error = sqlerrm where id = run_id;
    return 'failed: ' || sqlerrm;
  end;
  if r.status <> 200 or jsonb_typeof(doc->'results') <> 'array' then
    update public.ingestion_runs set finished_at = now(), status = 'failed', http_status = r.status, error = left(r.content, 300) where id = run_id;
    return 'failed: HTTP ' || r.status;
  end if;
  select coalesce(jsonb_agg(jsonb_strip_nulls(jsonb_build_object(
      'id', l->>'id',
      'name', l->>'name',
      'net', l->>'net',
      'netPrecision', l->'net_precision'->>'name',
      'windowStart', l->>'window_start',
      'windowEnd', l->>'window_end',
      'status', l->'status'->>'abbrev',
      'statusName', l->'status'->>'name',
      'provider', l->'launch_service_provider'->>'name',
      'rocket', l->'rocket'->'configuration'->>'full_name',
      'mission', l->'mission'->>'name',
      'missionType', l->'mission'->>'type',
      'missionDescription', left(l->'mission'->>'description', 400),
      'orbit', l->'mission'->'orbit'->>'name',
      'pad', l->'pad'->>'name',
      'location', l->'pad'->'location'->>'name',
      'country', l->'pad'->'country'->>'alpha_2_code',
      'lat', nullif(l->'pad'->>'latitude', '')::double precision,
      'lon', nullif(l->'pad'->>'longitude', '')::double precision,
      'webcastLive', (l->>'webcast_live')::boolean,
      'slug', l->>'slug',
      'probability', nullif(l->>'probability', '')::int,
      'weatherConcerns', left(l->>'weather_concerns', 200),
      'providerYearCount', nullif(l->>'agency_launch_attempt_count_year', '')::int,
      'padCount', nullif(l->>'pad_launch_attempt_count', '')::int
    )) order by l->>'net'), '[]'::jsonb)
  into compact
  from jsonb_array_elements(doc->'results') l;
  insert into public.provider_cache (dataset_id, source_url, fetched_at, http_status, body)
  values ('ll2-launches-upcoming', src, now(), 200, jsonb_build_object('launches', compact))
  on conflict (dataset_id) do update set source_url = excluded.source_url, fetched_at = excluded.fetched_at, http_status = excluded.http_status, body = excluded.body;
  update public.ingestion_runs set finished_at = now(), status = 'succeeded', http_status = 200,
    records_fetched = jsonb_array_length(compact), records_accepted = jsonb_array_length(compact) where id = run_id;
  return 'ok: ' || jsonb_array_length(compact) || ' launches';
end;
$$;
revoke all on function ops.refresh_launches() from public, anon, authenticated;

select ops.refresh_launches();
