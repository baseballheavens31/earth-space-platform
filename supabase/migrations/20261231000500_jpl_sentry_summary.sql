-- The raw Sentry list is about 660 KB; the page needs a few dozen rows. After each fetch, write a small summary
-- (counts plus the top lists) that browsers read instead. The raw copy stays for checks.
insert into public.datasets (id, provider_id, division_slug, name, description, update_cadence, methodology_note, limitations) values
  ('jpl-sentry-summary', 'jpl-ssd-cneos', 'asteroids', 'JPL Sentry impact risk, summary',
   'Counts and the highest-risk, largest and soonest entries from the JPL Sentry list, worked out here after each fetch.',
   'Twice a day', 'Derived from jpl-sentry without changing any value.', 'Same as the Sentry list.')
on conflict (id) do nothing;

create or replace function ops.refresh_sentry() returns text language plpgsql security definer set search_path = '' as $fn$
declare
  raw jsonb; rows jsonb; summary jsonb;
begin
  perform ops.refresh_cache('jpl-sentry', 'https://ssd-api.jpl.nasa.gov/sentry.api');
  select body into raw from public.provider_cache where dataset_id = 'jpl-sentry';
  rows := raw->'data';
  if rows is null or jsonb_typeof(rows) <> 'array' or jsonb_array_length(rows) = 0 then return 'no data'; end if;
  with e as (
    select x->>'des' des, x->>'fullname' fullname, (x->>'ip')::float8 ip, (x->>'ps_cum')::float8 ps,
           nullif(x->>'ts_max', '')::int ts, (x->>'diameter')::float8 d, (x->>'h')::float8 h, x->>'range' rng,
           (x->>'n_imp')::int n, x->>'last_obs' last_obs
    from jsonb_array_elements(rows) x
  ), pick as (
    select to_jsonb(e) - 'h' j, e.* from e
  )
  select jsonb_build_object(
    'count', (select count(*) from e),
    'torinoAbove0', (select count(*) from e where coalesce(ts, 0) > 0),
    'over140m', (select count(*) from e where d >= 0.14),
    'over1km', (select count(*) from e where d >= 1),
    'highest', (select jsonb_agg(j order by ps desc) from (select j, ps from pick order by ps desc limit 12) t),
    'largest', (select jsonb_agg(j order by d desc) from (select j, d from pick where d is not null order by d desc limit 8) t),
    'soonest', (select jsonb_agg(j order by rng, ip desc) from (select j, rng, ip from pick where ip >= 1e-6 order by rng, ip desc limit 8) t)
  ) into summary;
  insert into public.provider_cache (dataset_id, source_url, fetched_at, http_status, body)
  values ('jpl-sentry-summary', 'https://ssd-api.jpl.nasa.gov/sentry.api', now(), 200, summary)
  on conflict (dataset_id) do update set source_url = excluded.source_url, fetched_at = excluded.fetched_at, http_status = excluded.http_status, body = excluded.body;
  return 'ok ' || (summary->>'count');
end;
$fn$;
revoke all on function ops.refresh_sentry() from public, anon, authenticated;

select cron.unschedule('cache-jpl-sentry');
select cron.schedule('cache-jpl-sentry', '23 5,17 * * *', $$ select ops.refresh_sentry() $$);
insert into ops.freshness_rules (dataset_id, job_name, stale_after) values ('jpl-sentry-summary', 'cache-jpl-sentry', '26 hours')
on conflict (dataset_id) do nothing;
