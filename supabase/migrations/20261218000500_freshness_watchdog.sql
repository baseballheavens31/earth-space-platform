-- Freshness watchdog. Each dataset has a "stale after" age (about two missed runs) and the scheduled job that
-- refreshes it. Every hour, any dataset whose last successful run is older than that has its job run again
-- straight away, and the attempt is logged. The status view is readable by the site for a sources page.
create table if not exists ops.freshness_rules (
  dataset_id text primary key,
  job_name text not null,
  stale_after interval not null
);

insert into ops.freshness_rules (dataset_id, job_name, stale_after) values
  ('usgs-earthquakes-summary', 'ingest-usgs', '15 minutes'),
  ('tsunami-bulletins', 'cache-tsunami', '20 minutes'),
  ('swpc-ovation', 'refresh-aurora', '40 minutes'),
  ('nhc-active-storms', 'cache-nhc-storms', '90 minutes'),
  ('nhc-forecast-cones', 'cache-nhc-cones', '90 minutes'),
  ('ndbc-latest-obs', 'cache-ndbc-obs', '90 minutes'),
  ('eonet-open-30d', 'cache-eonet', '3 hours'),
  ('ll2-launches-upcoming', 'cache-ll2-launches', '3 hours'),
  ('nifc-wildfires-current', 'cache-nifc-wildfires', '3 hours'),
  ('nwps-floods-now', 'cache-river-floods', '3 hours'),
  ('celestrak-stations', 'cache-celestrak-stations', '5 hours'),
  ('jpl-cad-60d', 'cache-jpl-cad', '13 hours'),
  ('gvp-weekly', 'cache-gvp-weekly', '13 hours'),
  ('cpc-enso', 'cache-cpc-enso', '2 days'),
  ('usdm-drought', 'cache-usdm-drought', '2 days'),
  ('nsidc-sea-ice', 'cache-nsidc-sea-ice', '2 days'),
  ('noaa-tide-stations', 'refresh-tide-stations', '8 days')
on conflict (dataset_id) do update set job_name = excluded.job_name, stale_after = excluded.stale_after;

create table if not exists ops.watchdog_log (
  id bigserial primary key,
  at timestamptz not null default now(),
  dataset_id text not null,
  age interval,
  outcome text
);

create or replace view ops.freshness_status as
select r.dataset_id, r.job_name, r.stale_after,
  (select max(finished_at) from public.ingestion_runs i where i.dataset_id = r.dataset_id and i.status = 'succeeded') as last_success,
  now() - (select max(finished_at) from public.ingestion_runs i where i.dataset_id = r.dataset_id and i.status = 'succeeded') as age,
  coalesce(now() - (select max(finished_at) from public.ingestion_runs i where i.dataset_id = r.dataset_id and i.status = 'succeeded') > r.stale_after, true) as stale
from ops.freshness_rules r;

create or replace function ops.watchdog()
returns text language plpgsql security definer set search_path = '' as $$
declare s record; cmd text; n int := 0;
begin
  for s in select * from ops.freshness_status where stale loop
    select command into cmd from cron.job where jobname = s.job_name;
    if cmd is null then
      insert into ops.watchdog_log (dataset_id, age, outcome) values (s.dataset_id, s.age, 'no such job: ' || s.job_name);
      continue;
    end if;
    begin
      execute cmd;
      insert into ops.watchdog_log (dataset_id, age, outcome) values (s.dataset_id, s.age, 're-ran ' || s.job_name);
    exception when others then
      insert into ops.watchdog_log (dataset_id, age, outcome) values (s.dataset_id, s.age, 'failed: ' || left(sqlerrm, 200));
    end;
    n := n + 1;
  end loop;
  delete from ops.watchdog_log where at < now() - interval '60 days';
  return n || ' stale';
end;
$$;

select cron.schedule('freshness-watchdog', '55 * * * *', $$ select ops.watchdog() $$);
