-- Distances of far-travelling spacecraft from Earth and the Sun, from JPL Horizons (public, NASA/JPL-Caltech).
-- Once a day, for each craft, ask for range from Earth (delta, deldot) and from the Sun (r, rdot) at daily steps
-- from yesterday to two days ahead; the page interpolates between them so the numbers count up live.
insert into public.datasets (id, provider_id, division_slug, name, description, update_cadence, methodology_note, limitations) values
  ('jpl-spacecraft', 'jpl-ssd-cneos', 'solar-system', 'Spacecraft distances (JPL Horizons)',
   'Distance and speed of deep-space probes from Earth and from the Sun.',
   'Daily', 'JPL Horizons observer tables, quantities 19 and 20, geocentric, one-day steps.',
   'Positions are JPL''s reconstructed and predicted trajectories, not live telemetry; Pioneer 10 and 11 are no longer in contact, so theirs are predictions.')
on conflict (id) do nothing;

create or replace function ops.refresh_spacecraft()
returns text language plpgsql security definer set search_path = '' as $fn$
declare
  crafts constant jsonb := '[
    ["-31","Voyager 1"],["-32","Voyager 2"],["-98","New Horizons"],["-23","Pioneer 10"],["-24","Pioneer 11"],
    ["-170","James Webb Space Telescope"],["-96","Parker Solar Probe"],["-61","Juno"],["-159","Europa Clipper"],
    ["-28","Juice"],["-49","Lucy"],["-255","Psyche"],["-121","BepiColombo"],["-144","Solar Orbiter"],["-64","OSIRIS-APEX"],["-91","Hera"]
  ]';
  c jsonb; r record; body text; rows jsonb; f text[]; line text; out jsonb := '[]'; run_id uuid; failed text[] := '{}';
  t0 text := to_char((now() at time zone 'utc')::date - 1, 'YYYY-MM-DD');
  t1 text := to_char((now() at time zone 'utc')::date + 2, 'YYYY-MM-DD');
  base constant text := 'https://ssd.jpl.nasa.gov/api/horizons.api';
  q text;
begin
  insert into public.ingestion_runs (dataset_id, request_url) values ('jpl-spacecraft', base) returning id into run_id;
  perform extensions.http_set_curlopt('CURLOPT_CONNECTTIMEOUT_MS', '15000');
  perform extensions.http_set_curlopt('CURLOPT_TIMEOUT_MS', '30000');
  for c in select * from jsonb_array_elements(crafts) loop
    q := base || '?format=json&COMMAND=%27' || (c->>0) || '%27&OBJ_DATA=NO&MAKE_EPHEM=YES&EPHEM_TYPE=OBSERVER&CENTER=%27500@399%27'
      || '&START_TIME=%27' || t0 || '%27&STOP_TIME=%27' || t1 || '%27&STEP_SIZE=%271d%27&QUANTITIES=%2719,20%27&CSV_FORMAT=YES';
    begin
      select * into r from extensions.http_get(q);
      body := (r.content::jsonb)->>'result';
    exception when others then
      failed := failed || (c->>1); continue;
    end;
    if r.status <> 200 or body is null or position('$$SOE' in body) = 0 then
      failed := failed || (c->>1); continue;
    end if;
    rows := '[]';
    for line in select l from regexp_split_to_table(split_part(split_part(body, '$$SOE', 2), '$$EOE', 1), E'\n') l loop
      continue when btrim(line) = '';
      f := regexp_split_to_array(btrim(line), '\s*,\s*');
      -- Date, (solar presence), (lunar presence), r au, rdot km/s, delta au, deldot km/s
      rows := rows || jsonb_build_array(jsonb_build_array(
        to_char(to_timestamp(f[1], 'YYYY-Mon-DD HH24:MI'), 'YYYY-MM-DD"T"HH24:MI:SS"Z"'),
        f[4]::numeric, f[5]::numeric, f[6]::numeric, f[7]::numeric));
    end loop;
    if jsonb_array_length(rows) >= 2 then
      out := out || jsonb_build_object('id', c->>0, 'name', c->>1, 'rows', rows);
    else
      failed := failed || (c->>1);
    end if;
  end loop;
  if jsonb_array_length(out) < 5 then
    update public.ingestion_runs set finished_at = now(), status = 'failed', error = 'too few: ' || array_to_string(failed, ', ') where id = run_id;
    return 'failed: ' || array_to_string(failed, ', ');
  end if;
  insert into public.provider_cache (dataset_id, source_url, fetched_at, http_status, body)
  values ('jpl-spacecraft', base, now(), 200, jsonb_build_object('craft', out))
  on conflict (dataset_id) do update set source_url = excluded.source_url, fetched_at = excluded.fetched_at, http_status = excluded.http_status, body = excluded.body;
  update public.ingestion_runs set finished_at = now(), status = 'succeeded', http_status = 200,
    records_fetched = jsonb_array_length(crafts), records_accepted = jsonb_array_length(out),
    error = nullif(array_to_string(failed, ', '), '') where id = run_id;
  return format('ok: %s craft%s', jsonb_array_length(out), case when cardinality(failed) > 0 then ' (missing ' || array_to_string(failed, ', ') || ')' else '' end);
end;
$fn$;

select cron.schedule('cache-jpl-spacecraft', '23 6 * * *', $$ select ops.refresh_spacecraft() $$);
insert into ops.freshness_rules (dataset_id, job_name, stale_after) values ('jpl-spacecraft', 'cache-jpl-spacecraft', '30 hours')
on conflict (dataset_id) do update set job_name = excluded.job_name, stale_after = excluded.stale_after;
