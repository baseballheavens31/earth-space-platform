-- JPL Sentry impact-risk list for the planetary defense section of /asteroids. Same provider and terms as the
-- close-approach data (jpl-ssd-cneos). Sentry updates as new observations come in; twice a day is plenty.
insert into public.datasets (id, provider_id, division_slug, name, description, update_cadence, methodology_note, limitations) values
  ('jpl-sentry', 'jpl-ssd-cneos', 'asteroids', 'JPL Sentry impact risk list',
   'Every known near-Earth object with a non-zero chance of hitting Earth in the next 100 years, from the JPL Sentry API.',
   'Twice a day', 'Impact probabilities and Torino and Palermo scale values computed by JPL Sentry-II from all observations so far.',
   'Most entries have tiny, short-lived risks that fall to zero once more observations narrow the orbit; sizes are estimated from brightness.')
on conflict (id) do nothing;

select cron.schedule('cache-jpl-sentry', '23 5,17 * * *',
  $$ select ops.refresh_cache('jpl-sentry', 'https://ssd-api.jpl.nasa.gov/sentry.api') $$);

insert into ops.freshness_rules (dataset_id, job_name, stale_after) values ('jpl-sentry', 'cache-jpl-sentry', '26 hours')
on conflict (dataset_id) do nothing;
