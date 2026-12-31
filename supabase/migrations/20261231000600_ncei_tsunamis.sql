-- NOAA NCEI Global Historical Tsunami Database: recent confirmed tsunamis and the deadliest since 1900, for /tsunamis.
insert into public.providers (id, name, homepage_url, requires_key, license_summary, attribution_text, commercial_use, rate_limit_note, verified_at) values
  ('noaa-ncei-hazards', 'NOAA NCEI Natural Hazards', 'https://www.ngdc.noaa.gov/hazel/view/hazards/tsunami/event-search',
   false, 'US federal government work; public domain in the US.',
   'Tsunami history: NOAA National Centers for Environmental Information (NCEI) / World Data Service, Global Historical Tsunami Database. doi:10.7289/V5PN93H7',
   'unverified', 'No published limit; at most 200 rows per request. Fetched once a day.', '2026-12-31')
on conflict (id) do nothing;

insert into public.datasets (id, provider_id, division_slug, name, description, update_cadence, methodology_note, limitations) values
  ('ncei-tsunamis', 'noaa-ncei-hazards', 'oceans', 'Recent and deadliest tsunamis',
   'Tsunamis recorded worldwide in the last three calendar years, and every tsunami since 1900 that killed 1,000 or more people.',
   'Daily', 'Copied from the NCEI hazard service API; only events rated probable or definite (validity 3 or 4) are kept for the recent list.',
   'NCEI adds events after review, often days to weeks later, so the newest tsunami may not be listed yet. Wave heights are the highest measured or observed.')
on conflict (id) do nothing;

create or replace function ops.refresh_ncei_tsunamis() returns text language plpgsql security definer set search_path = '' as $fn$
declare
  y int := extract(year from now() at time zone 'utc')::int;
  base text := 'https://www.ngdc.noaa.gov/hazel/hazard-service/api/v1/tsunamis/events';
  r record; recent jsonb; deadly jsonb; body jsonb;
  keep text[] := array['id','year','month','day','hour','minute','country','locationName','latitude','longitude','causeCode','eqMagnitude','maxWaterHeight','deaths','deathsTotal','eventValidity','numRunups'];
begin
  select status, content into r from extensions.http_get(base || '?minYear=' || (y - 2) || '&maxYear=' || y || '&itemsPerPage=200');
  if r.status <> 200 then return 'recent ' || r.status; end if;
  select coalesce(jsonb_agg(sub order by (e->>'year')::int desc, coalesce((e->>'month')::int, 0) desc, coalesce((e->>'day')::int, 0) desc), '[]')
    into recent
    from jsonb_array_elements(r.content::jsonb->'items') e,
         lateral (select jsonb_object_agg(k, v) sub from jsonb_each(e) x(k, v) where k = any(keep)) s
   where coalesce((e->>'eventValidity')::int, 0) >= 3;
  select status, content into r from extensions.http_get(base || '?minYear=1900&maxYear=' || y || '&minDeaths=1000&itemsPerPage=200');
  if r.status <> 200 then return 'deadly ' || r.status; end if;
  select coalesce(jsonb_agg(sub order by coalesce((e->>'deaths')::int, 0) desc), '[]')
    into deadly
    from jsonb_array_elements(r.content::jsonb->'items') e,
         lateral (select jsonb_object_agg(k, v) sub from jsonb_each(e) x(k, v) where k = any(keep)) s;
  body := jsonb_build_object('recent', recent, 'deadliest', deadly, 'fromYear', y - 2);
  insert into public.provider_cache (dataset_id, source_url, fetched_at, http_status, body)
  values ('ncei-tsunamis', base, now(), 200, body)
  on conflict (dataset_id) do update set source_url = excluded.source_url, fetched_at = excluded.fetched_at, http_status = excluded.http_status, body = excluded.body;
  return 'ok ' || jsonb_array_length(recent) || ' recent, ' || jsonb_array_length(deadly) || ' deadliest';
end;
$fn$;
revoke all on function ops.refresh_ncei_tsunamis() from public, anon, authenticated;

select cron.schedule('cache-ncei-tsunamis', '41 6 * * *', $$ select ops.refresh_ncei_tsunamis() $$);
insert into ops.freshness_rules (dataset_id, job_name, stale_after) values ('ncei-tsunamis', 'cache-ncei-tsunamis', '3 days')
on conflict (dataset_id) do nothing;
