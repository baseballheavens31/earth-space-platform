-- The first fetch jobs relied on pgsql-http's default 5-second timeout; NASA EONET sometimes takes longer and
-- the hourly copy failed twice on 18 December 2026. Each of those scheduled runs now raises the timeout to
-- 25 seconds before fetching (the setting lasts for that run's session). Newer refresh functions set it themselves.
do $$
declare j record;
begin
  for j in
    select jobid, command from cron.job
    where jobname in ('cache-jpl-cad', 'cache-celestrak-stations', 'refresh-aurora', 'cache-eonet', 'cache-nsidc-sea-ice',
                      'refresh-tide-stations', 'cache-nifc-wildfires', 'cache-ll2-launches')
      and command not like '%CURLOPT_TIMEOUT_MS%'
  loop
    perform cron.alter_job(j.jobid, command := 'select extensions.http_set_curlopt(''CURLOPT_TIMEOUT_MS'', ''25000''); ' || btrim(j.command));
  end loop;
end $$;
