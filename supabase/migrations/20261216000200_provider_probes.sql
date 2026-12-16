-- Lets the database server fetch provider URLs (the build sandbox cannot), so adapters can be
-- checked against real responses. ops is not exposed through the API.
create extension if not exists http with schema extensions;
create schema if not exists ops;
revoke all on schema ops from anon, authenticated;
create table ops.provider_probes (
  id bigint generated always as identity primary key,
  url text not null,
  fetched_at timestamptz not null default now(),
  status integer,
  content_type text,
  headers jsonb,
  body text
);
