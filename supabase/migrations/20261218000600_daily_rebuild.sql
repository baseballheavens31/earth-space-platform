-- Daily site rebuild, so prerendered pages (titles with the year, the eclipse and full moon pages, the sitemap)
-- roll forward even when no code changes. Uses a Vercel deploy hook URL kept in ops.settings under
-- 'vercel_deploy_hook' (not readable through the public API). Does nothing until that setting exists.
create or replace function ops.daily_rebuild()
returns text language plpgsql security definer set search_path = '' as $$
declare hook text;
begin
  select value into hook from ops.settings where key = 'vercel_deploy_hook';
  if hook is null or hook !~ '^https://api\.vercel\.com/v1/integrations/deploy/' then
    return 'skipped: no deploy hook set';
  end if;
  perform net.http_post(url := hook, body := '{}'::jsonb, timeout_milliseconds := 30000);
  return 'requested';
end;
$$;

-- 09:17 UTC: early morning in the Americas, after the overnight data updates.
select cron.schedule('daily-rebuild', '17 9 * * *', $$ select ops.daily_rebuild() $$);
