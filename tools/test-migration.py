"""Executes the migration + seed on a real (embedded) PostgreSQL and probes constraints/RLS.
PostGIS is NOT available here, so its functions are stubbed: spatial semantics are untested.
Run: pip install pixeltable-pgserver fasteners ; python3 tools/test-migration.py
"""
import re, sys, tempfile, subprocess
import pixeltable_pgserver as pgserver
import os
proj = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
mig = open(f'{proj}/supabase/migrations/20261216000000_foundation.sql').read()
seed = open(f'{proj}/supabase/seed.sql').read()

# --- PostGIS shim: real PostGIS is not available here. This validates everything EXCEPT spatial semantics.
shim = """
create role anon nologin; create role authenticated nologin;
create domain geography as point;
create function st_makepoint(double precision, double precision) returns point language sql immutable as 'select point($1,$2)';
create function st_setsrid(point, int) returns point language sql immutable as 'select $1';
"""
mig = mig.replace("create extension if not exists postgis;", "")
mig = mig.replace("geography(Point, 4326)", "geography")
mig = mig.replace("(st_setsrid(st_makepoint(lon, lat), 4326)::geography)", "(st_setsrid(st_makepoint(lon, lat), 4326)::geography)")

d = tempfile.mkdtemp()
srv = pgserver.get_server(d)
def q(sql):
    return srv.psql(sql)
print(q("select version();"))
print(q(shim))
r = q(mig)
print("MIGRATION OUTPUT TAIL:", r[-300:] if r else r)
print(q(seed)[-200:])
print(q("select count(*) divisions from public.divisions; select count(*) providers from public.providers; select count(*) datasets from public.datasets;"))
# Insert event + extension; check generated geom, constraints
print(q("""
insert into public.ingestion_runs(dataset_id) values ('usgs-earthquakes-summary');
insert into public.events(id,provider_id,dataset_id,provider_event_id,division_slug,kind,title,occurred_at,lat,lon)
 values ('usgs-earthquakes:t1','usgs-earthquakes','usgs-earthquakes-summary','t1','earthquakes-geology','earthquake','t',now(),35.7,-117.5);
insert into public.event_earthquakes(event_id,magnitude,pager_alert) values ('usgs-earthquakes:t1',4.6,'green');
select id, geom from public.events;
"""))
for name, sql in {
  "bad lat rejected": "insert into public.events(id,provider_id,dataset_id,provider_event_id,division_slug,kind,title,occurred_at,lat,lon) values ('x','usgs-earthquakes','usgs-earthquakes-summary','x','earthquakes-geology','e','t',now(),95,0);",
  "duplicate provider event rejected": "insert into public.events(id,provider_id,dataset_id,provider_event_id,division_slug,kind,title,occurred_at,lat,lon) values ('y','usgs-earthquakes','usgs-earthquakes-summary','t1','earthquakes-geology','e','t',now(),1,1);",
  "bad pager alert rejected": "insert into public.event_earthquakes(event_id,pager_alert) values ('usgs-earthquakes:t1','purple');",
  "raw payload needs a body": "insert into public.raw_payloads(ingestion_run_id,dataset_id,content_sha256,byte_size) select id,'usgs-earthquakes-summary','a',1 from public.ingestion_runs limit 1;",
}.items():
    # pgserver's psql() hides stderr from the return value, so call the psql CLI directly.
    res = subprocess.run(["psql", srv.get_uri(), "-v", "ON_ERROR_STOP=1", "-c", sql], capture_output=True, text=True)
    print(("ok   (rejected): " if res.returncode != 0 else "FAIL (accepted): ") + name + ("" if res.returncode == 0 else "  <- " + res.stderr.strip().splitlines()[0]))
# RLS: anon may read events/divisions but nothing operational
print(q("""
grant usage on schema public to anon;
grant select on all tables in schema public to anon;
set role anon;
select count(*) as anon_events from public.events;
select count(*) as anon_divisions from public.divisions;
select count(*) as anon_runs from public.ingestion_runs;
select count(*) as anon_raw from public.raw_payloads;
reset role;
"""))
srv.cleanup()
