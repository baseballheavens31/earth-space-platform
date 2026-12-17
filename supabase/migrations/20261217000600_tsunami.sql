-- Latest bulletins from the two US Tsunami Warning Centers (National, Palmer AK = PAAQ; Pacific, Honolulu =
-- PHEB). tsunami.gov sends no CORS headers; the feeds are small, so the database copies them every 5 minutes.
insert into public.providers (id, name, homepage_url, requires_key, license_summary, attribution_text, commercial_use, rate_limit_note, verified_at) values
  ('noaa-tsunami', 'NOAA U.S. Tsunami Warning Centers', 'https://www.tsunami.gov/', false,
   'US federal government work; public domain in the US.', 'Tsunami bulletins from the NOAA/NWS U.S. Tsunami Warning Centers.',
   'unverified', 'No published limit; two small Atom feeds every 5 minutes.', '2026-12-17')
on conflict (id) do nothing;

insert into public.datasets (id, provider_id, division_slug, name, description, update_cadence, methodology_note, limitations) values
  ('tsunami-bulletins', 'noaa-tsunami', 'hazards', 'Latest tsunami bulletins',
   'The most recent bulletin from each US Tsunami Warning Center: category, region, earthquake magnitude and a link to the full text.',
   'Every 5 minutes', 'PAAQAtom.xml and PHEBAtom.xml, latest entry each.',
   'Copies can lag the centers by up to 5 minutes. Official warnings reach people through emergency alerts, radio and sirens; never wait for a website.')
on conflict (id) do nothing;

create or replace function ops.tsunami_entry(center text, xml text)
returns jsonb language sql immutable set search_path = '' as $$
  select case when e is null then null else jsonb_strip_nulls(jsonb_build_object(
    'center', center,
    'region', btrim(regexp_replace((regexp_match(e, '<title>([^<]*)</title>'))[1], '\s+', ' ', 'g')),
    'issued', (regexp_match(e, '<updated>([^<]*)</updated>'))[1],
    'lat', ((regexp_match(e, '<geo:lat>([-0-9.]+)</geo:lat>'))[1])::double precision,
    'lon', ((regexp_match(e, '<geo:long>([-0-9.]+)</geo:long>'))[1])::double precision,
    'category', btrim((regexp_match(e, '<strong>Category:</strong>\s*([^<]*)<'))[1]),
    'magnitude', ((regexp_match(e, 'Preliminary Magnitude: </strong>\s*([0-9.]+)'))[1])::numeric,
    'note', nullif(btrim(regexp_replace((regexp_match(e, '<b>Note:</b>(.*?)<br/>'))[1], '<[^>]+>|\*', '', 'g')), ''),
    'bulletinUrl', (regexp_match(e, 'rel="alternate" title="Bulletin" href="(https://www\.tsunami\.gov/[^"]+)"'))[1]
  )) end
  from (select (regexp_match(xml, '<entry>(.*?)</entry>', 's'))[1] e) x;
$$;

create or replace function ops.refresh_tsunami()
returns text language plpgsql security definer set search_path = '' as $$
declare
  a record; b record; list jsonb := '[]'::jsonb; e jsonb; run_id uuid;
begin
  insert into public.ingestion_runs (dataset_id, request_url) values ('tsunami-bulletins', 'https://www.tsunami.gov/events/xml/') returning id into run_id;
  perform extensions.http_set_curlopt('CURLOPT_TIMEOUT_MS', '20000');
  begin
    select * into a from extensions.http_get('https://www.tsunami.gov/events/xml/PAAQAtom.xml');
    select * into b from extensions.http_get('https://www.tsunami.gov/events/xml/PHEBAtom.xml');
  exception when others then
    update public.ingestion_runs set finished_at = now(), status = 'failed', error = sqlerrm where id = run_id;
    return 'failed: ' || sqlerrm;
  end;
  if a.status <> 200 or b.status <> 200 or position('<feed' in a.content) = 0 or position('<feed' in b.content) = 0 then
    update public.ingestion_runs set finished_at = now(), status = 'failed', http_status = greatest(a.status, b.status), error = left(a.content, 200) where id = run_id;
    return 'failed: HTTP ' || a.status || '/' || b.status;
  end if;
  e := ops.tsunami_entry('National Tsunami Warning Center', a.content);
  if e is not null then list := list || jsonb_build_array(e); end if;
  e := ops.tsunami_entry('Pacific Tsunami Warning Center', b.content);
  if e is not null then list := list || jsonb_build_array(e); end if;
  insert into public.provider_cache (dataset_id, source_url, fetched_at, http_status, body)
  values ('tsunami-bulletins', 'https://www.tsunami.gov/', now(), 200, jsonb_build_object('bulletins', list))
  on conflict (dataset_id) do update set source_url = excluded.source_url, fetched_at = excluded.fetched_at, http_status = excluded.http_status, body = excluded.body;
  update public.ingestion_runs set finished_at = now(), status = 'succeeded', http_status = 200, records_fetched = jsonb_array_length(list), records_accepted = jsonb_array_length(list) where id = run_id;
  return 'ok: ' || jsonb_array_length(list) || ' bulletins';
end;
$$;
revoke all on function ops.refresh_tsunami() from public, anon, authenticated;
revoke all on function ops.tsunami_entry(text, text) from public, anon, authenticated;
select cron.schedule('cache-tsunami', '*/5 * * * *', $$ select ops.refresh_tsunami() $$);
