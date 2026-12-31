/**
 * The 20 scientific divisions (spec §12). The platform is architected for all
 * of them, but the UI only links to what actually works. `status` is the single
 * source of truth for the public Coverage page, the seed SQL and navigation.
 */
export type DivisionStatus = 'live' | 'partial' | 'planned';

export interface Division {
  slug: string;
  number: number;
  name: string;
  summary: string;
  status: DivisionStatus;
  /** What a visitor can actually do today. Empty when planned. */
  liveFeatures: string[];
  /** Route of the division's main page, only when one exists. */
  href?: string;
  /** Roadmap phase in which the first real data lands (docs/05-roadmap.md). */
  targetPhase: number;
  keywords: string[];
}

export const DIVISIONS: Division[] = [
  {
    slug: 'weather',
    number: 1,
    name: 'Weather, meteorology and atmospheric science',
    summary: 'Forecasts, radar, severe weather, tropical systems and atmospheric circulation.',
    status: 'partial',
    liveFeatures: ['US forecast for the next three periods and official NWS alerts, on Your place'],
    href: '/place',
    targetPhase: 4,
    keywords: ['forecast', 'radar', 'tornado', 'hurricane', 'storm', 'lightning', 'jet stream', 'ENSO'],
  },
  {
    slug: 'earthquakes-geology',
    number: 2,
    name: 'Earthquakes, geology and geophysics',
    summary: 'Earthquake monitoring, faults, plates, volcanoes and geological time.',
    status: 'partial',
    liveFeatures: [
      'Live global earthquake monitor',
      'Earthquake event pages',
      'Magnitude explainer and calculator',
      'US volcano alert levels and USGS notices',
    ],
    href: '/earthquakes',
    targetPhase: 2,
    keywords: ['earthquake', 'seismic', 'magnitude', 'fault', 'tectonic', 'volcano', 'aftershock', 'landslide'],
  },
  {
    slug: 'oceans',
    number: 3,
    name: 'Oceans and marine science',
    summary: 'Sea surface temperature, currents, waves, tides, coral bleaching and ocean chemistry.',
    status: 'partial',
    liveFeatures: [
      'Waves, wind and water temperature at the nearest buoys (NDBC)',
      'High and low tides at the nearest NOAA station (US coasts), on Your place',
    ],
    href: '/oceans',
    targetPhase: 4,
    keywords: ['sea surface temperature', 'current', 'tide', 'wave', 'coral', 'acidification', 'algal bloom'],
  },
  {
    slug: 'climate',
    number: 4,
    name: 'Climate science',
    summary: 'Warming, anomalies, projections, ice, drought and greenhouse gases.',
    status: 'partial',
    liveFeatures: [
      'Carbon dioxide at Mauna Loa since 1958 (NOAA GML)',
      'Global temperature since 1850 (NOAA NCEI)',
      'Arctic and Antarctic sea ice extent since 1978 (NSIDC Sea Ice Index)',
    ],
    href: '/climate',
    targetPhase: 4,
    keywords: ['global warming', 'anomaly', 'CO2', 'methane', 'permafrost', 'drought', 'tipping point'],
  },
  {
    slug: 'space-weather',
    number: 5,
    name: 'Solar science and space weather',
    summary: 'Flares, CMEs, solar wind, geomagnetic storms, Kp and aurora.',
    status: 'partial',
    liveFeatures: [
      'Geomagnetic activity (Kp index) for the past days',
      'Official 3-day Kp forecast',
      'Solar wind speed and density',
      'Aurora chance for any place (NOAA OVATION)',
      'Solar X-ray level and flares in the past 7 days (GOES)',
    ],
    href: '/aurora-forecast',
    targetPhase: 2,
    keywords: ['solar flare', 'CME', 'Kp', 'aurora', 'geomagnetic storm', 'sunspot', 'solar wind'],
  },
  {
    slug: 'astronomy',
    number: 6,
    name: 'Astronomy and celestial events',
    summary: 'Eclipses, meteor showers, conjunctions, stars, galaxies and observing.',
    status: 'partial',
    liveFeatures: [
      'Moon phase and the next quarters',
      'Sunrise, sunset and twilight for a chosen place',
      'Planets visible tonight',
      'Solar and lunar eclipses, worldwide and from a chosen place',
      'Meteor shower peaks with moonlight and radiant height for a chosen place',
    ],
    href: '/sky-tonight',
    targetPhase: 4,
    keywords: ['eclipse', 'meteor shower', 'moon phase', 'comet', 'black hole', 'galaxy', 'constellation'],
  },
  {
    slug: 'solar-system',
    number: 7,
    name: 'Solar system and planetary science',
    summary: 'Planets, moons, atmospheres, orbits and missions.',
    status: 'partial',
    liveFeatures: [
      'Planets now: distance, light time, brightness, constellation',
      'Next opposition or greatest elongation for each planet',
    ],
    href: '/planets',
    targetPhase: 4,
    keywords: ['mars', 'jupiter', 'europa', 'titan', 'enceladus', 'moon', 'orbit'],
  },
  {
    slug: 'asteroids',
    number: 8,
    name: 'Asteroids, comets, meteors and planetary defense',
    summary: 'Near-Earth objects, close approaches, impact risk and fireballs.',
    status: 'partial',
    liveFeatures: ['Close approaches in the next 60 days, from NASA/JPL'],
    href: '/asteroids',
    targetPhase: 4,
    keywords: ['asteroid', 'NEO', 'close approach', 'impact', 'fireball', 'meteorite', 'DART'],
  },
  {
    slug: 'satellites',
    number: 9,
    name: 'Satellites and space infrastructure',
    summary: 'Satellite tracking, passes, launches, reentries and debris.',
    status: 'partial',
    liveFeatures: ['Visible passes of the ISS and Tiangong for any place'],
    href: '/iss-tracker',
    targetPhase: 4,
    keywords: ['satellite', 'starlink', 'ISS', 'GPS', 'debris', 'reentry', 'orbit'],
  },
  {
    slug: 'missions',
    number: 10,
    name: 'Space exploration and missions',
    summary: 'Agencies, missions, rovers, telescopes and launches.',
    status: 'partial',
    liveFeatures: ['Upcoming rocket launches worldwide, with countdowns and launches near a chosen place'],
    href: '/rocket-launch-schedule',
    targetPhase: 4,
    keywords: ['NASA', 'SpaceX', 'ESA', 'Artemis', 'JWST', 'Hubble', 'Voyager', 'rover'],
  },
  {
    slug: 'air-quality',
    number: 11,
    name: 'Air quality and atmospheric chemistry',
    summary: 'AQI, particulates, ozone, smoke, dust and UV.',
    status: 'partial',
    liveFeatures: [
      'Air quality, smoke and ashfall alerts across the US (NWS)',
      'Daily satellite map of smoke, dust and haze (NASA VIIRS aerosol optical depth)',
    ],
    href: '/air-quality',
    targetPhase: 4,
    keywords: ['AQI', 'PM2.5', 'ozone', 'smoke', 'pollution', 'UV'],
  },
  {
    slug: 'wildfires-land',
    number: 12,
    name: 'Wildfires, forests and land science',
    summary: 'Active fires, fire danger, land cover, vegetation and deforestation.',
    status: 'partial',
    liveFeatures: ['Active US wildfires within 100 km of a place (NIFC), on Your place'],
    href: '/place',
    targetPhase: 2,
    keywords: ['wildfire', 'fire', 'NDVI', 'deforestation', 'land cover', 'urban heat island'],
  },
  {
    slug: 'hydrology',
    number: 13,
    name: 'Hydrology, rivers, lakes and freshwater',
    summary: 'River levels, flooding, reservoirs, groundwater and water quality.',
    status: 'partial',
    liveFeatures: [
      'Every US river gauge in flood or near flood stage, hourly (NWPS)',
      'Drought for the US and every state, weekly (U.S. Drought Monitor)',
      'River and stream gauges near a US place with NWS flood categories, on Your place',
    ],
    href: '/place',
    targetPhase: 4,
    keywords: ['river', 'flood', 'reservoir', 'lake', 'groundwater', 'watershed', 'snowmelt'],
  },
  {
    slug: 'biodiversity',
    number: 14,
    name: 'Biodiversity, wildlife and ecology',
    summary: 'Species, habitats, migrations, reefs and conservation.',
    status: 'partial',
    liveFeatures: ['Most-recorded species near any place by group, from openly licensed GBIF records'],
    href: '/wildlife',
    targetPhase: 7,
    keywords: ['endangered', 'migration', 'coral reef', 'habitat', 'invasive species', 'pollinator'],
  },
  {
    slug: 'hazards',
    number: 15,
    name: 'Natural hazards and disaster intelligence',
    summary: 'Cross-hazard events, exposure, disaster history and recovery.',
    status: 'partial',
    liveFeatures: [
      'Tsunami alerts for US coasts and the latest Tsunami Warning Center bulletins',
      'Hurricanes and tropical storms being tracked (NHC)',
      'Tornado and severe thunderstorm watches and warnings, and today’s storm reports (SPC)',
      'Open wildfires, volcanoes, storms and ice events worldwide (NASA EONET)',
      'Earthquakes and events near any place',
    ],
    href: '/events',
    targetPhase: 3,
    keywords: ['hazard', 'disaster', 'tsunami', 'flood', 'heat', 'drought'],
  },
  {
    slug: 'polar',
    number: 16,
    name: 'Polar science, ice and cryosphere',
    summary: 'Sea ice, ice sheets, glaciers, permafrost and polar conditions.',
    status: 'partial',
    liveFeatures: ['Arctic and Antarctic sea ice extent since 1978 (NSIDC)'],
    href: '/climate',
    targetPhase: 4,
    keywords: ['arctic', 'antarctic', 'sea ice', 'iceberg', 'glacier', 'ice sheet'],
  },
  {
    slug: 'earth-interior',
    number: 17,
    name: "Earth's magnetic field and interior",
    summary: 'Geomagnetism, core, mantle, gravity, geodesy and Earth rotation.',
    status: 'partial',
    liveFeatures: ['Magnetic declination, dip and field strength for any place (World Magnetic Model 2025)'],
    href: '/magnetic-declination',
    targetPhase: 7,
    keywords: ['magnetic pole', 'declination', 'core', 'mantle', 'geoid', 'gravity'],
  },
  {
    slug: 'remote-sensing',
    number: 18,
    name: 'Environmental monitoring and remote sensing',
    summary: 'Satellite imagery, vegetation, surface temperature and land-use change.',
    status: 'partial',
    liveFeatures: ['Daily true-colour satellite imagery of any place for the last week (NASA GIBS, VIIRS)'],
    href: '/earth-from-space',
    targetPhase: 4,
    keywords: ['satellite imagery', 'NDVI', 'night lights', 'thermal anomaly', 'chlorophyll'],
  },
  {
    slug: 'phenomena',
    number: 19,
    name: 'Scientific phenomena and natural wonders',
    summary: 'Bioluminescence, ball lightning, rogue waves, mirages and other rare phenomena.',
    status: 'partial',
    liveFeatures: [
      'Golden hour, blue hour, rainbow times and shadow length for any place, with halos, sun dogs and the green flash explained',
    ],
    href: '/golden-hour',
    targetPhase: 5,
    keywords: ['bioluminescence', 'ball lightning', 'rogue wave', 'moonbow', 'mirage', 'fata morgana'],
  },
  {
    slug: 'education-tools',
    number: 20,
    name: 'Scientific education, reference and calculators',
    summary: 'Explainers, terminology and calculators.',
    status: 'partial',
    liveFeatures: ['Earthquake magnitude explainer', 'Magnitude comparison calculator'],
    href: '/learn/magnitude',
    targetPhase: 1,
    keywords: ['calculator', 'glossary', 'explainer', 'magnitude', 'energy', 'definition'],
  },
];

export function getDivision(slug: string): Division | undefined {
  return DIVISIONS.find((d) => d.slug === slug);
}
