-- Replaces the SECURITY DEFINER freshness view (flagged by the Supabase security advisor)
-- with a security-invoker view over a column-limited, row-limited public grant.
drop view if exists public.dataset_freshness;
revoke all on public.ingestion_runs from anon, authenticated;
grant select (dataset_id, status, finished_at, source_generated_at) on public.ingestion_runs to anon, authenticated;
create policy ingestion_runs_public_freshness on public.ingestion_runs for select to anon, authenticated using (status in ('succeeded', 'partial'));
create view public.dataset_freshness with (security_invoker = on) as
  select dataset_id,
    max(finished_at) as last_success_at,
    max(source_generated_at) as last_source_generated_at
  from public.ingestion_runs
  where status in ('succeeded', 'partial')
  group by dataset_id;
grant select on public.dataset_freshness to anon, authenticated;
