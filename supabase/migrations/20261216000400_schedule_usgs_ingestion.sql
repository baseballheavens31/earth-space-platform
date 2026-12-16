-- Project-specific: replace the project ref in the URL when applying elsewhere.
select cron.schedule(
  'ingest-usgs',
  '*/2 * * * *',
  $$
  select net.http_post(
    url := 'https://clwvkuoquprsagwokkit.supabase.co/functions/v1/ingest-usgs',
    headers := jsonb_build_object('Content-Type', 'application/json', 'x-cron-secret', (select value from ops.settings where key = 'cron_secret')),
    body := '{}'::jsonb,
    timeout_milliseconds := 60000
  );
  $$
);

-- Keep raw payloads for 14 days; events, revisions and run logs are kept.
select cron.schedule('prune-raw-payloads', '17 3 * * *', $$ delete from public.raw_payloads where fetched_at < now() - interval '14 days' $$);
