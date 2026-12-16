-- Shared secret between pg_cron and the ingest-usgs Edge Function (deployed with JWT checks off).
-- The value is generated inside the database and never leaves it except in the cron job's header.
create extension if not exists pgcrypto with schema extensions;
create extension if not exists pg_net with schema extensions;
create extension if not exists pg_cron;

create table if not exists ops.settings (key text primary key, value text not null);
revoke all on ops.settings from anon, authenticated;
insert into ops.settings (key, value)
values ('cron_secret', encode(extensions.gen_random_bytes(32), 'hex'))
on conflict (key) do nothing;

create or replace function public.ops_check_cron_secret(candidate text)
returns boolean
language sql
security definer
set search_path = ''
as $$
  select coalesce(length(candidate) = 64 and candidate = (select value from ops.settings where key = 'cron_secret'), false);
$$;
revoke all on function public.ops_check_cron_secret(text) from public, anon, authenticated;
grant execute on function public.ops_check_cron_secret(text) to service_role;
