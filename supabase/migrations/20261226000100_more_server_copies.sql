-- Server copies for tools whose sources do not allow browser reads (no CORS): confirmed exoplanets (NASA Exoplanet
-- Archive), gravitational-wave alerts (GraceDB), past launches (Launch Library 2) and space object counts (CelesTrak
-- SATCAT, summarised here so the browser gets a few hundred bytes instead of 7 MB).
-- Pairs with 20261224000100_batch3_fireballs_greenland.sql. Each source was test-read on 2026-12-25.

insert into public.providers (id, name, homepage_url, requires_key, license_summary, attribution_text, commercial_use, rate_limit_note, verified_at) values
  ('nasa-exoplanet-archive', 'NASA Exoplanet Archive', 'https://exoplanetarchive.ipac.caltech.edu/', false,
   'Operated by Caltech/IPAC under contract with NASA; data free to use with acknowledgement.',
   'This research has made use of the NASA Exoplanet Archive, which is operated by the California Institute of Technology, under contract with NASA under the Exoplanet Exploration Program.',
   'unverified', 'TAP service; fetched weekly.', '2026-12-25'),
  ('gracedb', 'GraceDB (LIGO, Virgo and KAGRA)', 'https://gracedb.ligo.org/', false,
   'Public alerts from the LIGO-Virgo-KAGRA Collaboration; free to use with credit.',
   'Gravitational-wave alerts from GraceDB, LIGO-Virgo-KAGRA Collaboration.', 'unverified', 'Public API; fetched every 6 hours.', '2026-12-25')
on conflict (id) do nothing;

insert into public.datasets (id, provider_id, division_slug, name, description, update_cadence, methodology_note, limitations) values
  ('exoplanets', 'nasa-exoplanet-archive', 'astronomy', 'Confirmed exoplanets',
   'Every confirmed planet beyond the Solar System: host star, year and method of discovery, size, mass, orbit and distance.', 'Weekly',
   'Copy of the Planetary Systems Composite Parameters table (pscomppars) via TAP.', 'Composite values mix sources; many planets lack a measured size or mass.'),
  ('gracedb-superevents', 'gracedb', 'astronomy', 'Gravitational-wave alerts',
   'Recent public candidate gravitational-wave events from the LIGO, Virgo and KAGRA detectors.', 'Every 6 hours',
   'Copy of the newest 300 Production superevents from the GraceDB API.', 'Most alerts are low-significance candidates; some are retracted. No alerts arrive between observing runs.'),
  ('ll2-launches-previous', 'thespacedevs-ll2', 'missions', 'Recent rocket launches',
   'The latest 100 orbital launch attempts worldwide with rocket, provider, pad, mission and outcome.', 'Every 6 hours',
   'Launch Library 2 launches/previous (normal mode), trimmed on the server to the fields shown.', 'Community-maintained; details can change after a launch.'),
  ('satcat-counts', 'celestrak', 'satellites', 'Objects in Earth orbit',
   'Counts of tracked objects in orbit by type (working and dead satellites, rocket bodies, debris), orbit and owner.', 'Daily',
   'Summarised from the full CelesTrak SATCAT (pub/satcat.csv) on the database server.', 'Only objects big enough to track, roughly 10 cm and up in low orbit; classified objects are not listed.')
on conflict (id) do nothing;

create or replace function ops.refresh_satcat_counts() returns text language plpgsql security definer set search_path = '' as $fn$
declare r record; doc jsonb; run_id uuid;
begin
  insert into public.ingestion_runs (dataset_id, request_url) values ('satcat-counts', 'https://celestrak.org/pub/satcat.csv') returning id into run_id;
  perform extensions.http_set_curlopt('CURLOPT_CONNECTTIMEOUT_MS', '15000');
  perform extensions.http_set_curlopt('CURLOPT_TIMEOUT_MS', '60000');
  select * into r from extensions.http_get('https://celestrak.org/pub/satcat.csv');
  if r.status <> 200 or length(r.content) < 1000000 then
    update public.ingestion_runs set finished_at = now(), status = 'failed', http_status = r.status, error = 'bad response' where id = run_id;
    return 'failed';
  end if;
  -- Columns counted from the end, because a few object names contain commas.
  with x as (
    select c, array_length(c, 1) n from (select string_to_array(l, ',') c from regexp_split_to_table(r.content, E'\r?\n') l where l <> '' and l not like 'OBJECT_NAME,%') s
  ), f as (
    select c[n-13] typ, c[n-12] ops, c[n-11] owner, c[n-8] decay, nullif(c[n-5], '')::float apo, nullif(c[n-4], '')::float peri, c[n-1] center from x where n >= 17
  )
  select jsonb_build_object(
    'tracked', count(*),
    'inOrbit', count(*) filter (where decay = '' and center = 'EA'),
    'byType', (select jsonb_object_agg(typ, k) from (select typ, count(*) k from f where decay = '' and center = 'EA' group by typ) a),
    'activePayloads', count(*) filter (where decay = '' and center = 'EA' and typ = 'PAY' and ops in ('+', 'P', 'B', 'S', 'X')),
    'byOrbit', jsonb_build_object(
      'leo', count(*) filter (where decay = '' and center = 'EA' and peri < 2000 and apo < 2000),
      'meo', count(*) filter (where decay = '' and center = 'EA' and peri >= 2000 and apo < 35286),
      'geo', count(*) filter (where decay = '' and center = 'EA' and apo between 35286 and 36286 and peri between 35286 and 36286),
      'heo', count(*) filter (where decay = '' and center = 'EA' and apo - peri > 10000)),
    'decayed', count(*) filter (where decay <> ''),
    'beyondEarth', count(*) filter (where decay = '' and center <> 'EA'),
    'topOwners', (select jsonb_agg(jsonb_build_array(owner, k) order by k desc) from (select owner, count(*) k from f where decay = '' and center = 'EA' group by owner order by 2 desc limit 10) b)
  ) into doc from f;
  if (doc->>'inOrbit')::int < 10000 then
    update public.ingestion_runs set finished_at = now(), status = 'failed', http_status = 200, error = 'implausible count' where id = run_id;
    return 'failed';
  end if;
  insert into public.provider_cache (dataset_id, source_url, fetched_at, http_status, body)
  values ('satcat-counts', 'https://celestrak.org/pub/satcat.csv', now(), 200, doc)
  on conflict (dataset_id) do update set source_url = excluded.source_url, fetched_at = excluded.fetched_at, http_status = excluded.http_status, body = excluded.body;
  update public.ingestion_runs set finished_at = now(), status = 'succeeded', http_status = 200, records_fetched = (doc->>'tracked')::int, records_accepted = (doc->>'tracked')::int where id = run_id;
  return 'ok';
exception when others then
  update public.ingestion_runs set finished_at = now(), status = 'failed', error = left(sqlerrm, 500) where id = run_id;
  return 'failed';
end;
$fn$;

create or replace function ops.refresh_ll2_previous() returns text language plpgsql security definer set search_path = '' as $fn$
declare r record; j jsonb; doc jsonb; run_id uuid;
begin
  insert into public.ingestion_runs (dataset_id, request_url) values ('ll2-launches-previous', 'https://ll.thespacedevs.com/2.3.0/launches/previous/?limit=100&mode=normal') returning id into run_id;
  perform extensions.http_set_curlopt('CURLOPT_CONNECTTIMEOUT_MS', '15000');
  perform extensions.http_set_curlopt('CURLOPT_TIMEOUT_MS', '60000');
  select * into r from extensions.http_get('https://ll.thespacedevs.com/2.3.0/launches/previous/?limit=100&mode=normal');
  if r.status <> 200 then
    update public.ingestion_runs set finished_at = now(), status = 'failed', http_status = r.status, error = 'bad response' where id = run_id;
    return 'failed';
  end if;
  j := r.content::jsonb;
  -- Keep only what the page shows (about 50 KB instead of 1 MB).
  select jsonb_build_object('count', (j->>'count')::int, 'launches', jsonb_agg(jsonb_build_object(
      'net', x->>'net', 'name', x->>'name', 'rocket', x#>>'{rocket,configuration,full_name}', 'mission', x#>>'{mission,name}', 'type', x#>>'{mission,type}',
      'orbit', x#>>'{mission,orbit,abbrev}', 'provider', x#>>'{launch_service_provider,name}', 'providerAbbrev', x#>>'{launch_service_provider,abbrev}',
      'site', x#>>'{pad,location,name}', 'country', x#>>'{pad,country,name}', 'status', x#>>'{status,abbrev}', 'failreason', nullif(x->>'failreason', ''),
      'designator', x->>'launch_designator', 'yearCount', (x->>'orbital_launch_attempt_count_year')::int, 'slug', x->>'slug') order by x->>'net' desc))
  into doc from jsonb_array_elements(j->'results') x;
  if jsonb_array_length(coalesce(doc->'launches', '[]')) < 10 then
    update public.ingestion_runs set finished_at = now(), status = 'failed', http_status = 200, error = 'too few launches' where id = run_id;
    return 'failed';
  end if;
  insert into public.provider_cache (dataset_id, source_url, fetched_at, http_status, body)
  values ('ll2-launches-previous', 'https://ll.thespacedevs.com/2.3.0/launches/previous/', now(), 200, doc)
  on conflict (dataset_id) do update set source_url = excluded.source_url, fetched_at = excluded.fetched_at, http_status = excluded.http_status, body = excluded.body;
  update public.ingestion_runs set finished_at = now(), status = 'succeeded', http_status = 200, records_fetched = jsonb_array_length(doc->'launches'), records_accepted = jsonb_array_length(doc->'launches') where id = run_id;
  return 'ok';
exception when others then
  update public.ingestion_runs set finished_at = now(), status = 'failed', error = left(sqlerrm, 500) where id = run_id;
  return 'failed';
end;
$fn$;

select cron.schedule('cache-exoplanets', '41 5 * * 1', $$ select ops.copy_json('exoplanets', 'https://exoplanetarchive.ipac.caltech.edu/TAP/sync?query=select+pl_name,hostname,disc_year,discoverymethod,pl_rade,pl_bmasse,pl_orbper,sy_dist,pl_eqt+from+pscomppars&format=json', 500000) $$);
select cron.schedule('cache-gracedb-superevents', '23 */6 * * *', $$ select ops.copy_json('gracedb-superevents', 'https://gracedb.ligo.org/api/superevents/?format=json&count=300&query=category:+Production', 1000) $$);
select cron.schedule('cache-ll2-launches-previous', '53 */6 * * *', $$ select ops.refresh_ll2_previous() $$);
select cron.schedule('cache-satcat-counts', '11 4 * * *', $$ select ops.refresh_satcat_counts() $$);

insert into ops.freshness_rules (dataset_id, job_name, stale_after) values
  ('exoplanets', 'cache-exoplanets', '10 days'),
  ('gracedb-superevents', 'cache-gracedb-superevents', '1 day'),
  ('ll2-launches-previous', 'cache-ll2-launches-previous', '1 day'),
  ('satcat-counts', 'cache-satcat-counts', '3 days')
on conflict (dataset_id) do update set job_name = excluded.job_name, stale_after = excluded.stale_after;

-- Run each copy once now so the pages have data straight away.
select ops.copy_json('exoplanets', 'https://exoplanetarchive.ipac.caltech.edu/TAP/sync?query=select+pl_name,hostname,disc_year,discoverymethod,pl_rade,pl_bmasse,pl_orbper,sy_dist,pl_eqt+from+pscomppars&format=json', 500000);
select ops.copy_json('gracedb-superevents', 'https://gracedb.ligo.org/api/superevents/?format=json&count=300&query=category:+Production', 1000);
select ops.refresh_ll2_previous();
select ops.refresh_satcat_counts();
