-- The wildfire job (feeds nifc-wildfires-current, read by the place page and /wildfires) also copies county,
-- cause and the "near" description. Drops the leftover duplicate dataset row from an earlier draft, if present.
select cron.schedule('cache-nifc-wildfires', '17 * * * *', $$ select ops.refresh_cache('nifc-wildfires-current',
  'https://services3.arcgis.com/T4QMspbfLg3qTGWY/arcgis/rest/services/WFIGS_Incident_Locations_Current/FeatureServer/0/query?where=IncidentTypeCategory%3D%27WF%27&outFields=IncidentName,IncidentSize,PercentContained,FireDiscoveryDateTime,ModifiedOnDateTime_dt,POOState,POOCounty,FireCause,IncidentShortDescription,UniqueFireIdentifier&returnGeometry=true&outSR=4326&resultRecordCount=4000&f=geojson') $$);
delete from ops.freshness_rules where dataset_id = 'nifc-wildfires';
delete from public.provider_cache where dataset_id = 'nifc-wildfires';
delete from public.ingestion_runs where dataset_id = 'nifc-wildfires';
delete from public.datasets where id = 'nifc-wildfires';
drop function if exists ops.refresh_wildfires();
