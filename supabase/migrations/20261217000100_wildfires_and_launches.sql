-- US wildfires (NIFC WFIGS current incident locations) and upcoming rocket launches (The Space Devs
-- Launch Library 2). Both allow browser access, but both ask callers not to query often (WFIGS asks
-- users to refrain from repeated queries; LL2 allows 15 requests an hour without a key), so the
-- database fetches each once an hour and browsers read public.provider_cache.
insert into public.providers (id, name, homepage_url, requires_key, license_summary, attribution_text, commercial_use, rate_limit_note, verified_at) values
  ('nifc-wfigs', 'NIFC Wildland Fire Interagency Geospatial Services (WFIGS)', 'https://data-nifc.opendata.arcgis.com/', false,
   'US federal interagency public data; catalogue rights "Public", dataset pages list no licence.',
   'Wildland fire incident data from the National Interagency Fire Center (WFIGS).',
   'unverified', 'Asks users not to query repeatedly; fetched hourly.', '2026-12-17'),
  ('thespacedevs-ll2', 'The Space Devs Launch Library 2', 'https://thespacedevs.com/llapi', false,
   'Free and open to everyone per the provider; no written terms found for commercial use or redistribution.',
   'Launch data from Launch Library 2 by The Space Devs.',
   'unverified', '15 requests an hour without a key; fetched hourly.', '2026-12-17')
on conflict (id) do nothing;

insert into public.datasets (id, provider_id, division_slug, name, description, update_cadence, methodology_note, limitations) values
  ('nifc-wildfires-current', 'nifc-wfigs', 'wildfires-land', 'Current US wildfire incidents',
   'Location, size, containment and discovery date of current wildfire incidents reported through IRWIN.',
   'Hourly', 'WFIGS_Incident_Locations_Current, wildfires only (IncidentTypeCategory = WF), as GeoJSON points.',
   'US only. Sizes and containment are reported by incident teams and can lag. Small fires may not have size reported. A point marks the origin, not the fire''s extent.'),
  ('ll2-launches-upcoming', 'thespacedevs-ll2', 'missions', 'Upcoming rocket launches worldwide',
   'The next launches with provider, rocket, mission, pad and launch window.',
   'Hourly', 'Launch Library 2 /2.3.0/launches/upcoming/ (normal mode, 25 launches).',
   'Launch times change often and are only as current as the last hourly copy; always check the provider before travelling to watch.')
on conflict (id) do nothing;

select cron.schedule('cache-nifc-wildfires', '17 * * * *', $$ select ops.refresh_cache('nifc-wildfires-current',
  'https://services3.arcgis.com/T4QMspbfLg3qTGWY/arcgis/rest/services/WFIGS_Incident_Locations_Current/FeatureServer/0/query?where=IncidentTypeCategory%3D%27WF%27&outFields=IncidentName,IncidentSize,PercentContained,FireDiscoveryDateTime,ModifiedOnDateTime_dt,POOState,UniqueFireIdentifier&returnGeometry=true&outSR=4326&resultRecordCount=4000&f=geojson') $$);
select cron.schedule('cache-ll2-launches', '29 * * * *', $$ select ops.refresh_cache('ll2-launches-upcoming',
  'https://ll.thespacedevs.com/2.3.0/launches/upcoming/?limit=25&mode=normal') $$);
