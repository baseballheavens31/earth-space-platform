-- Round 147: official tide predictions for Ireland, Norway and New Zealand (all CC BY 4.0), for /world-tides.
-- Each refresh writes the high and low waters from yesterday to eight days ahead, per station, into provider_cache.
insert into public.providers (id, name, homepage_url, requires_key, license_summary, attribution_text, commercial_use, rate_limit_note, verified_at) values
  ('marine-institute-ie', 'Marine Institute (Ireland)', 'https://erddap.marine.ie/', false,
   'Creative Commons Attribution 4.0 (stated in the dataset metadata).', 'Tide predictions: Marine Institute, Ireland (CC BY 4.0).',
   'permitted', 'One request a day for all stations.', '2026-12-30'),
  ('kartverket', 'Kartverket, Norwegian Hydrographic Service', 'https://kartverket.no/en/api-and-data/tidal-and-water-level-data', false,
   'Creative Commons Attribution 4.0 International. Kartverket asks users to cache static data and avoid excessive polling.', 'Tide predictions: Kartverket (Norwegian Mapping Authority), CC BY 4.0.',
   'permitted', 'About 25 requests a day, one per permanent gauge.', '2026-12-30'),
  ('linz', 'Toitū Te Whenua Land Information New Zealand', 'https://www.linz.govt.nz/products-services/tides-and-tidal-streams/tide-predictions', false,
   'Creative Commons Attribution 4.0 International unless otherwise specified (hydro.linz.govt.nz/copyright).', 'Tide predictions: Toitū Te Whenua Land Information New Zealand, CC BY 4.0.',
   'permitted', 'Yearly files fetched once a month.', '2026-12-30')
on conflict (id) do nothing;

insert into public.datasets (id, provider_id, division_slug, name, description, update_cadence, methodology_note, limitations) values
  ('ie-tide-highlow', 'marine-institute-ie', 'oceans', 'Tide predictions, Ireland',
   'High and low water times and heights at Marine Institute tide stations around Ireland.', 'Daily',
   'Marine Institute ERDDAP dataset IMI_TidePrediction_HighLow (CC BY 4.0), cut to yesterday to eight days ahead. Heights above Ordnance Datum (Malin), close to mean sea level.',
   'Astronomical predictions: wind and air pressure can move the sea by tens of centimetres.'),
  ('no-tide-highlow', 'kartverket', 'oceans', 'Tide predictions, Norway',
   'High and low water times and heights at the Norwegian Mapping Authority''s permanent tide gauges.', 'Daily',
   'Kartverket water level API (tide_request=locationdata, datatype TAB, reference level chart datum), CC BY 4.0.',
   'Astronomical predictions: weather can change the water level. Chart datum is about the lowest astronomical tide.'),
  ('nz-tide-highlow', 'linz', 'oceans', 'Tide predictions, New Zealand',
   'High and low water times and heights at the LINZ daily-prediction ports.', 'Daily',
   'Toitū Te Whenua Land Information New Zealand yearly tide prediction files (CSV, CC BY 4.0), converted from New Zealand local time to UTC.',
   'Not official tide tables under Maritime Rules Part 25. Heights above chart datum.')
on conflict (id) do nothing;

create table if not exists ops.nz_tide_csv (
  port text not null,
  year int not null,
  body text not null,
  fetched_at timestamptz not null default now(),
  primary key (port, year)
);

create or replace function ops.write_tide_cache(ds text, src text, stations jsonb) returns void language plpgsql security definer set search_path = '' as $fn$
begin
  insert into public.provider_cache (dataset_id, source_url, fetched_at, http_status, body)
  values (ds, src, now(), 200, jsonb_build_object('stations', stations))
  on conflict (dataset_id) do update set source_url = excluded.source_url, fetched_at = excluded.fetched_at, http_status = excluded.http_status, body = excluded.body;
end;
$fn$;
revoke all on function ops.write_tide_cache(text, text, jsonb) from public, anon, authenticated;

-- Ireland: one request returns every station.
create or replace function ops.refresh_tides_ie() returns text language plpgsql security definer set search_path = '' as $fn$
declare
  src constant text := 'https://erddap.marine.ie/erddap/tabledap/IMI_TidePrediction_HighLow.json?&time%3E=now-1day&time%3C=now%2B8days';
  r record; doc jsonb; stations jsonb; run_id uuid;
begin
  insert into public.ingestion_runs (dataset_id, request_url) values ('ie-tide-highlow', src) returning id into run_id;
  perform extensions.http_set_curlopt('CURLOPT_TIMEOUT_MS', '60000');
  begin
    select * into r from extensions.http_get(src);
    doc := r.content::jsonb;
  exception when others then
    update public.ingestion_runs set finished_at = now(), status = 'failed', error = left(sqlerrm, 300) where id = run_id;
    return 'failed: ' || sqlerrm;
  end;
  if r.status <> 200 or jsonb_typeof(doc->'table'->'rows') <> 'array' then
    update public.ingestion_runs set finished_at = now(), status = 'failed', http_status = r.status, error = left(r.content, 300) where id = run_id;
    return 'failed: HTTP ' || r.status;
  end if;
  -- columns: stationID, time, longitude, latitude, tide_time_category, Water_Level_ODMalin
  select coalesce(jsonb_agg(s order by s->>'name'), '[]'::jsonb) into stations from (
    select jsonb_build_object(
      'name', x->>0, 'lat', round(max((x->>3)::numeric), 4), 'lon', round(max((x->>2)::numeric), 4), 'datum', 'OD Malin',
      'turns', jsonb_agg(jsonb_build_array(x->>1, lower(x->>4), round((x->>5)::numeric, 2)) order by x->>1)) s
    from jsonb_array_elements(doc->'table'->'rows') x
    where x->>4 in ('HIGH', 'LOW') and x->>5 is not null
    group by x->>0
  ) q;
  perform ops.write_tide_cache('ie-tide-highlow', src, stations);
  update public.ingestion_runs set finished_at = now(), status = 'succeeded', http_status = 200,
    records_fetched = jsonb_array_length(stations), records_accepted = jsonb_array_length(stations) where id = run_id;
  return 'ok: ' || jsonb_array_length(stations) || ' Irish stations';
end;
$fn$;
revoke all on function ops.refresh_tides_ie() from public, anon, authenticated;

-- Norway: the station list, then one request per permanent gauge.
create or replace function ops.refresh_tides_no() returns text language plpgsql security definer set search_path = '' as $fn$
declare
  list_src constant text := 'https://vannstand.kartverket.no/tideapi.php?tide_request=stationlist&type=perm&lang=en';
  r record; st record; doc xml; d xml; stations jsonb := '[]'::jsonb; turns jsonb; run_id uuid;
  t0 text := to_char((now() at time zone 'utc') - interval '1 day', 'YYYY-MM-DD"T"HH24:MI');
  t1 text := to_char((now() at time zone 'utc') + interval '8 days', 'YYYY-MM-DD"T"HH24:MI');
begin
  insert into public.ingestion_runs (dataset_id, request_url) values ('no-tide-highlow', list_src) returning id into run_id;
  perform extensions.http_set_curlopt('CURLOPT_TIMEOUT_MS', '30000');
  begin
    select * into r from extensions.http_get(list_src);
    doc := r.content::xml;
  exception when others then
    update public.ingestion_runs set finished_at = now(), status = 'failed', error = left(sqlerrm, 300) where id = run_id;
    return 'failed: ' || sqlerrm;
  end;
  for st in
    select (xpath('/*/@name', l))[1]::text as name, (xpath('/*/@latitude', l))[1]::text::numeric as lat, (xpath('/*/@longitude', l))[1]::text::numeric as lon
    from unnest(xpath('//location', doc)) l
  loop
    begin
      select * into r from extensions.http_get(format(
        'https://vannstand.kartverket.no/tideapi.php?tide_request=locationdata&lat=%s&lon=%s&datatype=TAB&refcode=CD&fromtime=%s&totime=%s&interval=10&lang=en&dst=0&tzone=0',
        st.lat, st.lon, t0, t1));
      if r.status <> 200 then continue; end if;
      d := r.content::xml;
      select coalesce(jsonb_agg(jsonb_build_array((xpath('/*/@time', w))[1]::text, (xpath('/*/@flag', w))[1]::text, round(((xpath('/*/@value', w))[1]::text::numeric) / 100, 2))
                                order by (xpath('/*/@time', w))[1]::text), '[]'::jsonb)
        into turns from unnest(xpath('//data[@type="prediction"]/waterlevel', d)) w;
      if jsonb_array_length(turns) > 0 then
        stations := stations || jsonb_build_array(jsonb_build_object('name', st.name, 'lat', round(st.lat, 4), 'lon', round(st.lon, 4), 'datum', 'chart datum', 'turns', turns));
      end if;
    exception when others then
      continue;
    end;
  end loop;
  if jsonb_array_length(stations) = 0 then
    update public.ingestion_runs set finished_at = now(), status = 'failed', error = 'no stations returned' where id = run_id;
    return 'failed: no stations';
  end if;
  perform ops.write_tide_cache('no-tide-highlow', list_src, stations);
  update public.ingestion_runs set finished_at = now(), status = 'succeeded', http_status = 200,
    records_fetched = jsonb_array_length(stations), records_accepted = jsonb_array_length(stations) where id = run_id;
  return 'ok: ' || jsonb_array_length(stations) || ' Norwegian stations';
end;
$fn$;
revoke all on function ops.refresh_tides_no() from public, anon, authenticated;

-- New Zealand: yearly files per port (fetched once a month), then the daily window.
create or replace function ops.refresh_nz_tide_files(yr int) returns text language plpgsql security definer set search_path = '' as $fn$
declare
  ports constant text[] := array['Akaroa','Anakakata Bay','Anawhata','Auckland','Ben Gunn Wharf','Bluff','Castlepoint','Charleston','Dargaville','Deep Cove','Dog Island','Dunedin','Elaine Bay','Elie Bay','Fishing Rock - Raoul Island','Flour Cask Bay','Fresh Water Basin','Gisborne','Green Island','Halfmoon Bay - Oban','Havelock','Helensville','Huruhi Harbour','Jackson Bay','Kaikōura','Kaingaroa - Chatham Island','Kaiteriteri','Kaituna River Entrance','Kawhia','Korotiti Bay','Leigh','Long Island','Lottin Point - Wakatiri','Lyttelton','Man o‘War Bay','Mana Marina','Manu Bay','Māpua','Marsden Point','Mātiatia Bay','Motuara Island','Moturiki Island','Napier','Nelson','New Brighton Pier','North Cape - Otou','Oamaru','Ōkukari Bay','Omaha Bridge','Ōmokoroa','Onehunga','Opononi','Ōpōtiki Wharf','Opua','Owenga - Chatham Island','Paratutae Island','Picton','Port Chalmers','Port Ōhope Wharf','Port Taranaki','Pouto Point','Raglan','Rangatira Point','Rangitaiki River Entrance','Richmond Bay','Riverton - Aparima','Scott Base','Spit Wharf','Sumner Head','Tāmaki River','Tarakohe','Tauranga','Thames','Timaru','Town Basin','Waihopai River Entrance','Waitangi - Chatham Island','Weiti River Entrance','Welcombe Bay','Wellington','Westport','Whakatāne','Whanganui River Entrance','Whangārei','Whangaroa','Whitianga','Wilson Bay'];
  p text; r record; ok int := 0;
begin
  perform extensions.http_set_curlopt('CURLOPT_TIMEOUT_MS', '30000');
  foreach p in array ports loop
    begin
      select * into r from extensions.http_get('https://static.charts.linz.govt.nz/tide-tables/maj-ports/csv/' || replace(extensions.urlencode(p || ' ' || yr), '+', '%20') || '.csv');
      if r.status = 200 and length(r.content) > 1000 then
        insert into ops.nz_tide_csv (port, year, body, fetched_at) values (p, yr, r.content, now())
        on conflict (port, year) do update set body = excluded.body, fetched_at = excluded.fetched_at;
        ok := ok + 1;
      end if;
    exception when others then
      continue;
    end;
  end loop;
  return 'ok: ' || ok || ' of ' || array_length(ports, 1) || ' files for ' || yr;
end;
$fn$;
revoke all on function ops.refresh_nz_tide_files(int) from public, anon, authenticated;

create or replace function ops.refresh_tides_nz() returns text language plpgsql security definer set search_path = '' as $fn$
declare
  stations jsonb; run_id uuid;
  w0 timestamptz := now() - interval '1 day';
  w1 timestamptz := now() + interval '8 days';
begin
  insert into public.ingestion_runs (dataset_id, request_url) values ('nz-tide-highlow', 'ops.nz_tide_csv') returning id into run_id;
  with lines as (
    select c.port, c.year, l.n, l.line
    from ops.nz_tide_csv c, regexp_split_to_table(replace(c.body, chr(65279), ''), E'\r?\n') with ordinality l(line, n)
    where c.year between extract(year from w0 at time zone 'Pacific/Auckland')::int and extract(year from w1 at time zone 'Pacific/Auckland')::int
  ),
  head as (
    -- first line: id, name, 36°51'S, 174°46'E (minutes sometimes written 44.1 without a quote mark)
    select port, year,
      (substring(split_part(line, ',', 3) from '(\d+)°')::numeric + coalesce(substring(split_part(line, ',', 3) from '°\s*([\d.]+)')::numeric, 0) / 60)
        * case when split_part(line, ',', 3) ~ 'S' then -1 else 1 end as lat,
      (substring(split_part(line, ',', 4) from '(\d+)°')::numeric + coalesce(substring(split_part(line, ',', 4) from '°\s*([\d.]+)')::numeric, 0) / 60)
        * case when split_part(line, ',', 4) ~ 'W' then -1 else 1 end as lon
    from lines where n = 1
  ),
  rows as (
    select port, string_to_array(line, ',') f from lines where n > 3 and line ~ '^\d+,'
  ),
  events as (
    select r.port,
      ((make_date(f[4]::int, f[3]::int, f[1]::int) + (f[k] || ':00')::time) at time zone 'Pacific/Auckland') as at,
      f[k + 1]::numeric as h
    from rows r, generate_series(5, 11, 2) k
    where coalesce(f[k], '') ~ '^\d{1,2}:\d{2}$' and coalesce(f[k + 1], '') ~ '^-?\d'
  ),
  labelled as (
    select port, at, h,
      case when h > coalesce(lag(h) over w, lead(h) over w) then 'high' else 'low' end as kind
    from events window w as (partition by port order by at)
  ),
  per as (
    select l.port, jsonb_agg(jsonb_build_array(to_char(l.at at time zone 'utc', 'YYYY-MM-DD"T"HH24:MI:SS"Z"'), l.kind, l.h) order by l.at) turns
    from labelled l where l.at between w0 and w1 group by l.port
  )
  select coalesce(jsonb_agg(jsonb_build_object('name', p.port, 'lat', round(h.lat, 4), 'lon', round(h.lon, 4), 'datum', 'chart datum', 'turns', p.turns) order by p.port), '[]'::jsonb)
  into stations
  from per p join (select distinct on (port) port, lat, lon from head order by port, year desc) h using (port);
  if jsonb_array_length(stations) = 0 then
    update public.ingestion_runs set finished_at = now(), status = 'failed', error = 'no ports in window' where id = run_id;
    return 'failed: no ports';
  end if;
  perform ops.write_tide_cache('nz-tide-highlow', 'https://www.linz.govt.nz/products-services/tides-and-tidal-streams/tide-predictions', stations);
  update public.ingestion_runs set finished_at = now(), status = 'succeeded', http_status = 200,
    records_fetched = jsonb_array_length(stations), records_accepted = jsonb_array_length(stations) where id = run_id;
  return 'ok: ' || jsonb_array_length(stations) || ' New Zealand ports';
end;
$fn$;
revoke all on function ops.refresh_tides_nz() from public, anon, authenticated;

select cron.schedule('cache-ie-tides', '17 3 * * *', $$ select ops.refresh_tides_ie() $$);
select cron.schedule('cache-no-tides', '27 3 * * *', $$ select ops.refresh_tides_no() $$);
select cron.schedule('cache-nz-tide-files', '7 2 1 * *', $$ select ops.refresh_nz_tide_files(extract(year from now())::int); select ops.refresh_nz_tide_files(extract(year from now())::int + 1) $$);
select cron.schedule('cache-nz-tides', '37 3 * * *', $$ select ops.refresh_tides_nz() $$);
insert into ops.freshness_rules (dataset_id, job_name, stale_after) values
  ('ie-tide-highlow', 'cache-ie-tides', '50 hours'),
  ('no-tide-highlow', 'cache-no-tides', '50 hours'),
  ('nz-tide-highlow', 'cache-nz-tides', '50 hours')
on conflict (dataset_id) do update set job_name = excluded.job_name, stale_after = excluded.stale_after;
