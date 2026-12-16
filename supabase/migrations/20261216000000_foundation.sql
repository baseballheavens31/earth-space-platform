-- Foundation schema (docs/03-database-and-ingestion.md).
-- Scope of this migration: reference data, ingestion bookkeeping, the common
-- event envelope and the earthquake extension. User-facing tables (saved
-- locations, watchlists, alert rules, subscriptions) are deliberately NOT here
-- yet: they arrive with the features that use them (Phase 3+), so the schema
-- never holds tables nothing reads.
--
-- Applied to Supabase project earth-space-intelligence with `create extension postgis with schema extensions` and schema-qualified PostGIS calls (see docs/STATUS.md).

create extension if not exists postgis;

-- ---------------------------------------------------------------- enums
create type public.division_status as enum ('live', 'partial', 'planned');
create type public.commercial_use as enum ('permitted', 'restricted', 'unverified');
create type public.event_status as enum ('automatic', 'reviewed', 'deleted', 'unknown');
create type public.run_status as enum ('running', 'succeeded', 'partial', 'failed');

-- ------------------------------------------------------- reference data
create table public.divisions (
  slug          text primary key,
  number        smallint not null unique,
  name          text not null,
  summary       text not null,
  status        public.division_status not null default 'planned',
  target_phase  smallint not null,
  created_at    timestamptz not null default now()
);

create table public.providers (
  id                text primary key,
  name              text not null,
  homepage_url      text not null,
  requires_key      boolean not null default false,
  license_summary   text not null,
  attribution_text  text not null,
  -- 'unverified' until a human has read the current terms for our use case.
  commercial_use    public.commercial_use not null default 'unverified',
  rate_limit_note   text not null,
  verified_at       date,
  created_at        timestamptz not null default now()
);

create table public.datasets (
  id                text primary key,
  provider_id       text not null references public.providers (id),
  division_slug     text not null references public.divisions (slug),
  name              text not null,
  description       text not null,
  update_cadence    text not null,
  coverage_start    timestamptz,
  methodology_note  text,
  limitations       text,
  created_at        timestamptz not null default now()
);
create index datasets_provider_idx on public.datasets (provider_id);
create index datasets_division_idx on public.datasets (division_slug);

-- --------------------------------------------------- ingestion bookkeeping
create table public.ingestion_runs (
  id                   uuid primary key default gen_random_uuid(),
  dataset_id           text not null references public.datasets (id),
  started_at           timestamptz not null default now(),
  finished_at          timestamptz,
  status               public.run_status not null default 'running',
  request_url          text,
  http_status          integer,
  source_generated_at  timestamptz,
  records_fetched      integer not null default 0,
  records_accepted     integer not null default 0,
  records_rejected     integer not null default 0,
  records_changed      integer not null default 0,
  error                text
);
create index ingestion_runs_dataset_started_idx on public.ingestion_runs (dataset_id, started_at desc);

-- Raw payloads are preserved so any derived value can be re-derived and audited.
create table public.raw_payloads (
  id                uuid primary key default gen_random_uuid(),
  ingestion_run_id  uuid not null references public.ingestion_runs (id) on delete cascade,
  dataset_id        text not null references public.datasets (id),
  fetched_at        timestamptz not null default now(),
  content_sha256    text not null,
  byte_size         integer not null,
  payload           jsonb,
  storage_path      text,
  constraint raw_payloads_has_body check (payload is not null or storage_path is not null),
  -- Identical content is stored once: makes ingestion idempotent for unchanged feeds.
  constraint raw_payloads_dedupe unique (dataset_id, content_sha256)
);

create table public.data_quality_records (
  id                 bigint generated always as identity primary key,
  ingestion_run_id   uuid not null references public.ingestion_runs (id) on delete cascade,
  provider_event_id  text,
  severity           text not null check (severity in ('info', 'warning', 'error')),
  reason             text not null,
  created_at         timestamptz not null default now()
);
create index data_quality_run_idx on public.data_quality_records (ingestion_run_id);

-- ------------------------------------------------------- common event envelope
create table public.events (
  id                    text primary key,                -- 'usgs-earthquakes:us6000abcd'
  provider_id           text not null references public.providers (id),
  dataset_id            text not null references public.datasets (id),
  provider_event_id     text not null,
  division_slug         text not null references public.divisions (slug),
  kind                  text not null,
  title                 text not null,
  place                 text,
  occurred_at           timestamptz not null,
  provider_updated_at   timestamptz,
  status                public.event_status not null default 'unknown',
  -- lat/lon are the source of truth (easy to read from any client); geom is derived for spatial queries.
  lat                   double precision not null check (lat between -90 and 90),
  lon                   double precision not null check (lon between -180 and 180),
  geom                  geography(Point, 4326) generated always as
                          (st_setsrid(st_makepoint(lon, lat), 4326)::geography) stored,
  depth_km              double precision,
  first_seen_at         timestamptz not null default now(),
  last_seen_at          timestamptz not null default now(),
  source_generated_at   timestamptz,
  constraint events_provider_event_unique unique (provider_id, provider_event_id)
);
create index events_division_time_idx on public.events (division_slug, occurred_at desc);
create index events_geom_idx on public.events using gist (geom);
create index events_occurred_brin on public.events using brin (occurred_at);

-- Discipline-specific extension: one table per event family, not a generic blob.
create table public.event_earthquakes (
  event_id             text primary key references public.events (id) on delete cascade,
  magnitude            real,
  magnitude_type       text,
  significance         integer,
  felt_reports         integer,
  cdi                  real,
  mmi                  real,
  pager_alert          text check (pager_alert in ('green', 'yellow', 'orange', 'red')),
  -- USGS flag only: "consult tsunami warning centres". NOT "a tsunami occurred".
  tsunami_flag         boolean not null default false,
  network              text,
  stations_used        integer,
  azimuthal_gap_deg    real,
  nearest_station_deg  real,
  rms_seconds          real,
  event_page_url       text
);
create index event_earthquakes_magnitude_idx on public.event_earthquakes (magnitude desc);

-- Revision history: providers revise events; we keep what changed and when.
create table public.event_updates (
  id                bigint generated always as identity primary key,
  event_id          text not null references public.events (id) on delete cascade,
  ingestion_run_id  uuid references public.ingestion_runs (id) on delete set null,
  observed_at       timestamptz not null default now(),
  changed_fields    jsonb not null,
  snapshot          jsonb not null
);
create index event_updates_event_idx on public.event_updates (event_id, observed_at desc);

-- ------------------------------------------------------------------ RLS
-- Public, read-only reference and event data. Writes happen only with the
-- service role (ingestion), which bypasses RLS.
alter table public.divisions enable row level security;
alter table public.providers enable row level security;
alter table public.datasets enable row level security;
alter table public.events enable row level security;
alter table public.event_earthquakes enable row level security;
alter table public.event_updates enable row level security;

create policy divisions_public_read on public.divisions for select to anon, authenticated using (true);
create policy providers_public_read on public.providers for select to anon, authenticated using (true);
create policy datasets_public_read on public.datasets for select to anon, authenticated using (true);
create policy events_public_read on public.events for select to anon, authenticated using (true);
create policy event_earthquakes_public_read on public.event_earthquakes for select to anon, authenticated using (true);
create policy event_updates_public_read on public.event_updates for select to anon, authenticated using (true);

-- Operational tables: RLS on, no policies = no access except the service role.
alter table public.ingestion_runs enable row level security;
alter table public.raw_payloads enable row level security;
alter table public.data_quality_records enable row level security;

-- Safe, aggregate-only freshness for the UI. Runs with the owner's rights on
-- purpose so anon can see "last successful update" without reading run internals.
create view public.dataset_freshness
  with (security_invoker = off) as
  select
    dataset_id,
    max(finished_at) filter (where status in ('succeeded', 'partial')) as last_success_at,
    max(source_generated_at) filter (where status in ('succeeded', 'partial')) as last_source_generated_at
  from public.ingestion_runs
  group by dataset_id;

grant select on public.dataset_freshness to anon, authenticated;
