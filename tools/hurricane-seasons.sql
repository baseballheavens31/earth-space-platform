-- Builds web/src/data/hurricane-seasons.json (basins → seasons) from the HURDAT2 copy in the database.
-- Run in the SQL editor after each spring HURDAT2 update, then wrap the result as
-- {"source": ..., "fields": ["year","named","hurricanes","majors","ace","strongestKt","strongest"], "basins": {"AL": [...], "EP": [...]}}.
-- Named storm: reached 34 kt while tropical or subtropical (TS, SS, HU). Hurricane: reached HU status. Major: 96 kt or more as HU.
-- ACE: sum of (wind in kt)² / 10⁴ at 00, 06, 12 and 18 UTC while TS or HU at 35 kt or more (NOAA's definition; subtropical excluded).
with p as (
  select s.basin, s.year, s.id, s.name, hp.t, hp.wind_kt, hp.status from public.hurricane_points hp join public.hurricane_storms s on s.id = hp.storm_id
), per as (
  select basin, year, id, name,
    max(wind_kt) filter (where status in ('TS','SS','HU')) trop_max,
    bool_or(status = 'HU') is_hu,
    max(wind_kt) filter (where status = 'HU') hu_max,
    coalesce(sum(wind_kt*wind_kt) filter (where status in ('TS','HU') and wind_kt >= 35 and extract(minute from t)=0 and extract(hour from t at time zone 'utc') in (0,6,12,18)),0)/10000.0 ace
  from p group by basin, year, id, name
)
select basin, jsonb_agg(jsonb_build_array(year, named, hurricanes, majors, ace, strongest_kt, strongest) order by year) seasons from (
  select basin, year,
   count(*) filter (where trop_max >= 34) named,
   count(*) filter (where is_hu) hurricanes,
   count(*) filter (where hu_max >= 96) majors,
   round(sum(ace)::numeric, 1) ace,
   max(trop_max) strongest_kt,
   (array_agg(name order by trop_max desc nulls last, id))[1] strongest
  from per group by basin, year) x group by basin;
