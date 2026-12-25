-- Batch 3 server copies: CNEOS fireballs (no CORS) and NSIDC Greenland melt with a 1981-2010 median.
insert into public.providers (id, name, homepage_url, requires_key, license_summary, attribution_text, commercial_use, rate_limit_note, verified_at) values
  ('nsidc-greenland', 'NSIDC Greenland Today', 'https://nsidc.org/greenland-today/', false,
   'NSIDC data; free to use with credit (NSIDC data use policy). Melt extent from passive microwave satellites.',
   'Greenland melt extent from the National Snow and Ice Data Center (NSIDC), Greenland Today.', 'unverified', 'No published limit; fetched daily, history weekly.', '2026-12-23')
on conflict (id) do nothing;

insert into public.datasets (id, provider_id, division_slug, name, description, update_cadence, methodology_note, limitations) values
  ('cneos-fireballs', 'jpl-ssd-cneos', 'asteroids', 'Fireballs reported by US government sensors',
   'Date, location, altitude, speed and energy of bright meteors detected by US government sensors since 1988.', 'Daily',
   'Copy of the JPL Fireball Data API.', 'Only events bright enough for the sensors; some entries lack location, altitude or speed. Reports arrive weeks to months after the event.'),
  ('nsidc-greenland-melt', 'nsidc-greenland', 'polar', 'Greenland ice sheet melt extent',
   'Daily area of the Greenland ice sheet with surface melt, April to October, this year, last year, 2012 and the 1981-2010 median.', 'Daily in season',
   'Each year from the NSIDC Greenland Today melt-area API; days missing in alternate-day early years are filled from the neighbouring days before the median is taken.',
   'Surface melt extent, not ice lost. Satellite data are preliminary for the current year.')
on conflict (id) do nothing;

create or replace function ops.refresh_greenland_melt() returns text language plpgsql security definer set search_path = '' as $fn$
declare
  yr int; r record; doc jsonb; run_id uuid; cur int := extract(year from now() at time zone 'utc')::int;
  years int[]; out_years jsonb := '{}'; median jsonb; d record;
begin
  insert into public.ingestion_runs (dataset_id, request_url) values ('nsidc-greenland-melt', 'https://nsidc.org/api/greenland/melt_area/{year}') returning id into run_id;
  perform extensions.http_set_curlopt('CURLOPT_TIMEOUT_MS', '30000');
  create temporary table if not exists gm (year int, doy int, km2 float) on commit drop;
  truncate gm;
  years := array(select generate_series(1981, 2010)) || array[2012, cur - 1, cur];
  foreach yr in array years loop
    begin
      select * into r from extensions.http_get('https://nsidc.org/api/greenland/melt_area/' || yr);
      if r.status <> 200 then continue; end if;
      doc := r.content::jsonb;
      insert into gm select yr, extract(doy from (k)::timestamptz at time zone 'utc')::int, v::float from jsonb_each_text(doc) as e(k, v) where v ~ '^[0-9.]+$';
    exception when others then null;
    end;
  end loop;
  if (select count(distinct year) from gm where year between 1981 and 2010) < 25 then
    update public.ingestion_runs set finished_at = now(), status = 'failed', error = 'too few history years' where id = run_id;
    return 'failed';
  end if;
  -- Fill alternate-day gaps (days 91-304) from the neighbouring days.
  insert into gm
  select y.year, g.doy, (select avg(km2) from gm a where a.year = y.year and a.doy in (g.doy - 1, g.doy + 1))
  from (select distinct year from gm) y, generate_series(91, 304) g(doy)
  where not exists (select 1 from gm b where b.year = y.year and b.doy = g.doy)
    and exists (select 1 from gm a where a.year = y.year and a.doy in (g.doy - 1, g.doy + 1));
  select jsonb_agg(jsonb_build_array(doy, round(m::numeric)) order by doy) into median
  from (select doy, percentile_cont(0.5) within group (order by km2) m from gm where year between 1981 and 2010 and doy between 91 and 304 group by doy) x;
  for d in select year, jsonb_agg(jsonb_build_array(doy, round(km2::numeric)) order by doy) pts from gm where year in (2012, cur - 1, cur) and doy between 91 and 304 group by year loop
    out_years := out_years || jsonb_build_object(d.year::text, d.pts);
  end loop;
  insert into public.provider_cache (dataset_id, source_url, fetched_at, http_status, body)
  values ('nsidc-greenland-melt', 'https://nsidc.org/api/greenland/melt_area/', now(), 200,
          jsonb_build_object('median', median, 'years', out_years, 'iceSheetKm2', 1710000))
  on conflict (dataset_id) do update set source_url = excluded.source_url, fetched_at = excluded.fetched_at, http_status = excluded.http_status, body = excluded.body;
  update public.ingestion_runs set finished_at = now(), status = 'succeeded', http_status = 200, records_fetched = (select count(*) from gm), records_accepted = (select count(*) from gm) where id = run_id;
  return 'ok';
end;
$fn$;

select cron.schedule('cache-cneos-fireballs', '17 6 * * *', $$ select ops.copy_json('cneos-fireballs', 'https://ssd-api.jpl.nasa.gov/fireball.api', 500) $$);
select cron.schedule('cache-nsidc-greenland-melt', '29 7 * * *', $$ select ops.refresh_greenland_melt() $$);
insert into ops.freshness_rules (dataset_id, job_name, stale_after) values
  ('cneos-fireballs', 'cache-cneos-fireballs', '4 days'),
  ('nsidc-greenland-melt', 'cache-nsidc-greenland-melt', '4 days')
on conflict (dataset_id) do update set job_name = excluded.job_name, stale_after = excluded.stale_after;
