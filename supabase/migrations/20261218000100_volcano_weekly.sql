-- Smithsonian / USGS Weekly Volcanic Activity Report (RSS; no CORS). Only facts are kept: volcano, country,
-- report period, new or continuing activity and location. The report prose is the Smithsonian's and is not
-- copied; the page links to it.
insert into public.providers (id, name, homepage_url, requires_key, license_summary, attribution_text, commercial_use, rate_limit_note, verified_at) values
  ('si-gvp', 'Smithsonian Global Volcanism Program', 'https://volcano.si.edu/', false,
   'Smithsonian Institution; report text is copyrighted. We store only the volcano, country, dates, activity type and coordinates.',
   'Smithsonian / USGS Weekly Volcanic Activity Report (Global Volcanism Program and USGS Volcano Hazards Program).',
   'unverified', 'One small RSS file a day.', '2026-12-18')
on conflict (id) do nothing;

insert into public.datasets (id, provider_id, division_slug, name, description, update_cadence, methodology_note, limitations) values
  ('gvp-weekly', 'si-gvp', 'hazards', 'Volcanoes erupting worldwide this week',
   'Volcanoes in the latest Weekly Volcanic Activity Report, marked new or continuing activity, with location.',
   'Weekly report (Wednesdays/Thursdays); copied daily', 'WeeklyVolcanoRSS.xml titles and georss points.',
   'A summary of notable activity, not every eruption; preliminary. Some weeks the report is late or skipped.')
on conflict (id) do nothing;

create or replace function ops.refresh_gvp_weekly()
returns text language plpgsql security definer set search_path = '' as $$
declare
  src constant text := 'https://volcano.si.edu/news/WeeklyVolcanoRSS.xml';
  r record; list jsonb; run_id uuid;
begin
  insert into public.ingestion_runs (dataset_id, request_url) values ('gvp-weekly', src) returning id into run_id;
  perform extensions.http_set_curlopt('CURLOPT_TIMEOUT_MS', '20000');
  begin
    select * into r from extensions.http_get(src);
  exception when others then
    update public.ingestion_runs set finished_at = now(), status = 'failed', error = sqlerrm where id = run_id;
    return 'failed: ' || sqlerrm;
  end;
  if r.status <> 200 or position('<rss' in r.content) = 0 then
    update public.ingestion_runs set finished_at = now(), status = 'failed', http_status = r.status, error = left(r.content, 300) where id = run_id;
    return 'failed: HTTP ' || r.status;
  end if;
  -- Title: "Name (Country) - Report for 26 November-2 December 2026 - New Eruptive Activity"
  select coalesce(jsonb_agg(jsonb_build_object(
      'name', btrim(t[1]), 'country', btrim(t[2]), 'period', btrim(t[3]), 'activity', btrim(t[4]),
      'lat', split_part(btrim(m[2]), ' ', 1)::double precision, 'lon', split_part(btrim(m[2]), ' ', 2)::double precision,
      'published', m[3])), '[]'::jsonb)
  into list
  from regexp_matches(r.content, '<item>.*?<title>([^<]*)</title>.*?<georss:point>([^<]*)</georss:point>.*?<pubDate>([^<]*)</pubDate>.*?</item>', 'g') m,
       lateral (select regexp_match(m[1], '^(.*) \(([^)]*)\) - Report for (.*) - (.*)$') t) x
  where t is not null and btrim(m[2]) ~ '^-?[0-9.]+ -?[0-9.]+$';
  if jsonb_array_length(list) = 0 then
    update public.ingestion_runs set finished_at = now(), status = 'failed', http_status = 200, error = 'no items parsed' where id = run_id;
    return 'failed: no items';
  end if;
  insert into public.provider_cache (dataset_id, source_url, fetched_at, http_status, body)
  values ('gvp-weekly', src, now(), 200, jsonb_build_object('volcanoes', list))
  on conflict (dataset_id) do update set source_url = excluded.source_url, fetched_at = excluded.fetched_at, http_status = excluded.http_status, body = excluded.body;
  update public.ingestion_runs set finished_at = now(), status = 'succeeded', http_status = 200, records_fetched = jsonb_array_length(list), records_accepted = jsonb_array_length(list) where id = run_id;
  return 'ok: ' || jsonb_array_length(list) || ' volcanoes';
end;
$$;
revoke all on function ops.refresh_gvp_weekly() from public, anon, authenticated;
select cron.schedule('cache-gvp-weekly', '13 */6 * * *', $$ select ops.refresh_gvp_weekly() $$);
