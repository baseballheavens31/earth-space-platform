import { Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout';
import { lazyPage, type LazyPage } from './lib/lazyPage';
import Home from './pages/Home';
import { batchRoutes, T11_TWINS } from './i18n/batches/t11';
import NotFound from './pages/NotFound';
import { T12_ROUTES } from './i18n/batches/t12.routes';
import { T09_ROUTES } from './i18n/batches/t09Routes';
import { T10_ALIASES } from './i18n/batches/t10';
// translation batches
import { T14_ROUTES } from './i18n/batches/t14.routes';
import { T13_ROUTES } from './i18n/batches/t13Routes';
import { T08_ROUTES } from './i18n/batches/t08Routes';
import { T07_ROUTES } from './i18n/batches/t07.routes';
import { t06Routes } from './i18n/batches/t06';
import { T04_ROUTES } from './i18n/batches/t04-routes';
import { T02_ROUTES } from './i18n/batches/t02Routes';
import { T05_ROUTES } from './i18n/batches/t05Routes';
import { T03_ROUTES } from './i18n/batches/t03Routes';
import { T01_ROUTES } from './i18n/batches/t01Routes';

// Every page but the home page is its own download, so a visitor only pays for what they open.
const EarthquakesPage = lazyPage(() => import('./pages/EarthquakesPage'));
const EarthquakeEventPage = lazyPage(() => import('./pages/EarthquakeEventPage'));
const MagnitudeLearnPage = lazyPage(() => import('./pages/MagnitudeLearnPage'));
const SpaceWeatherPage = lazyPage(() => import('./pages/SpaceWeatherPage'));
const MeteorShowersPage = lazyPage(() => import('./pages/MeteorShowersPage'));
const MeteorShowerPage = lazyPage(() => import('./pages/MeteorShowerPage'));
const FullMoonMonthPage = lazyPage(() => import('./pages/FullMoonMonthPage'));
const EclipsesPage = lazyPage(() => import('./pages/EclipsesPage'));
const EclipseEventPage = lazyPage(() => import('./pages/EclipseEventPage'), 'Calculating the eclipse…');
const SeasonsPage = lazyPage(() => import('./pages/SeasonsPage'));
const FullMoonsPage = lazyPage(() => import('./pages/FullMoonsPage'));
const StarlinkPage = lazyPage(() => import('./pages/StarlinkPage'));
const ElNinoPage = lazyPage(() => import('./pages/ElNinoPage'));
const CometsPage = lazyPage(() => import('./pages/CometsPage'));
const RingOfFirePage = lazyPage(() => import('./pages/RingOfFirePage'));
const AlertsPage = lazyPage(() => import('./pages/AlertsPage'));
const CitiesPage = lazyPage(() => import('./pages/CitiesPage'));
const CityPage = lazyPage(() => import('./pages/CityPage'));
const CountryCitiesPage = lazyPage(() => import('./pages/CountryCitiesPage'));
const WeatherPage = lazyPage(() => import('./pages/WeatherPage'));
const UvIndexPage = lazyPage(() => import('./pages/UvIndexPage'));
const StargazingPage = lazyPage(() => import('./pages/StargazingPage'));
const SkyChartPage = lazyPage(() => import('./pages/SkyChartPage'));
const EmbedPage = lazyPage(() => import('./pages/EmbedPage'));
const WidgetsPage = lazyPage(() => import('./pages/WidgetsPage'));
const HurricaneHistoryPage = lazyPage(() => import('./pages/HurricaneHistoryPage'));
const SpacecraftPage = lazyPage(() => import('./pages/SpacecraftPage'));
const LearnPage = lazyPage(() => import('./pages/LearnPage'));
const ForTeachersPage = lazyPage(() => import('./pages/ForTeachersPage'));
const IntlHurricanesPage = lazyPage(() => import('./pages/intl/IntlHurricanesPage'));
const AboutPage = lazyPage(() => import('./pages/legal/AboutPage'));
const PrivacyPage = lazyPage(() => import('./pages/legal/PrivacyPage'));
const TermsPage = lazyPage(() => import('./pages/legal/TermsPage'));
const Eclipse2027Page = lazyPage(() => import('./pages/Eclipse2027Page'));
const FrostDatesGlobalPage = lazyPage(() => import('./pages/FrostDatesGlobalPage'));
const SupportPage = lazyPage(() => import('./pages/SupportPage'));
const DstPage = lazyPage(() => import('./pages/DstPage'));
const PollenPage = lazyPage(() => import('./pages/PollenPage'));
const MoonTodayPage = lazyPage(() => import('./pages/MoonTodayPage'));
const WorldTidesPage = lazyPage(() => import('./pages/WorldTidesPage'));
const WorldAirQualityPage = lazyPage(() => import('./pages/WorldAirQualityPage'));
const WorldWeatherPage = lazyPage(() => import('./pages/WorldWeatherPage'));
const BestTimeToVisitPage = lazyPage(() => import('./pages/BestTimeToVisitPage'));
const SnowChancePage = lazyPage(() => import('./pages/SnowChancePage'));
const RainbowForecastPage = lazyPage(() => import('./pages/RainbowForecastPage'));
const ThunderDistancePage = lazyPage(() => import('./pages/ThunderDistancePage'));
const FeelsLikePage = lazyPage(() => import('./pages/FeelsLikePage'));
const LaundryDryingPage = lazyPage(() => import('./pages/LaundryDryingPage'));
const SeaTemperaturePage = lazyPage(() => import('./pages/SeaTemperaturePage'));
const BrightLightsPage = lazyPage(() => import('./pages/BrightLightsPage'));
const MoonriseMoonsetPage = lazyPage(() => import('./pages/MoonriseMoonsetPage'));
const SunsetForecastPage = lazyPage(() => import('./pages/SunsetForecastPage'));
const HazardRiskPage = lazyPage(() => import('./pages/HazardRiskPage'));
const LocalClimatePage = lazyPage(() => import('./pages/LocalClimatePage'));
const EsHomePage = lazyPage(() => import('./pages/es/EsHomePage'));
const EsTerremotosPage = lazyPage(() => import('./pages/es/EsTerremotosPage'));
const EsLunaPage = lazyPage(() => import('./pages/es/EsLunaPage'));
const EsEclipsesPage = lazyPage(() => import('./pages/es/EsEclipsesPage'));
const EsHuracanesPage = lazyPage(() => import('./pages/es/EsHuracanesPage'));
const IntlHomePage = lazyPage(() => import('./pages/intl/IntlHomePage'));
const IntlEclipsesPage = lazyPage(() => import('./pages/intl/IntlEclipsesPage'));
const IntlMoonPage = lazyPage(() => import('./pages/intl/IntlMoonPage'));
const IntlAuroraPage = lazyPage(() => import('./pages/intl/IntlAuroraPage'));
const IntlEarthquakesPage = lazyPage(() => import('./pages/intl/IntlEarthquakesPage'));
const MoonCalendarPage = lazyPage(() => import('./pages/MoonCalendarPage'));
const SunriseSunsetPage = lazyPage(() => import('./pages/SunriseSunsetPage'));
const NightSkyMonthPage = lazyPage(() => import('./pages/NightSkyMonthPage'));
const MonthRoundupPage = lazyPage(() => import('./pages/MonthRoundupPage'));
const EarthquakeHistoryPage = lazyPage(() => import('./pages/EarthquakeHistoryPage'));
const LargestEarthquakesPage = lazyPage(() => import('./pages/LargestEarthquakesPage'));
const EarthquakesPerYearPage = lazyPage(() => import('./pages/EarthquakesPerYearPage'));
const WildfiresPage = lazyPage(() => import('./pages/WildfiresPage'));
const AvalanchePage = lazyPage(() => import('./pages/AvalanchePage'));
const RiversPage = lazyPage(() => import('./pages/RiversPage'));
const SeaLevelPage = lazyPage(() => import('./pages/SeaLevelPage'));
const TectonicPlatesPage = lazyPage(() => import('./pages/TectonicPlatesPage'));
const OzonePage = lazyPage(() => import('./pages/OzonePage'));
const RadarPage = lazyPage(() => import('./pages/RadarPage'));
const PeopleInSpacePage = lazyPage(() => import('./pages/PeopleInSpacePage'));
const ElevationPage = lazyPage(() => import('./pages/ElevationPage'));
const SeaLevelRiseMapPage = lazyPage(() => import('./pages/SeaLevelRiseMapPage'));
const FrostDatesPage = lazyPage(() => import('./pages/FrostDatesPage'));
const HardinessZonePage = lazyPage(() => import('./pages/HardinessZonePage'));
const SeismographPage = lazyPage(() => import('./pages/SeismographPage'));
const DidYouFeelItPage = lazyPage(() => import('./pages/DidYouFeelItPage'));
const QuakeSizeComparerPage = lazyPage(() => import('./pages/QuakeSizeComparerPage'));
const OceanBuoysPage = lazyPage(() => import('./pages/OceanBuoysPage'));
const GreatLakesLevelsPage = lazyPage(() => import('./pages/GreatLakesLevelsPage'));
const CoralBleachingPage = lazyPage(() => import('./pages/CoralBleachingPage'));
const RainfallTotalsPage = lazyPage(() => import('./pages/RainfallTotalsPage'));
const SnowfallTotalsPage = lazyPage(() => import('./pages/SnowfallTotalsPage'));
const HeatRiskPage = lazyPage(() => import('./pages/HeatRiskPage'));
const DroughtOutlookPage = lazyPage(() => import('./pages/DroughtOutlookPage'));
const SolarSystemMapPage = lazyPage(() => import('./pages/SolarSystemMapPage'));
const PlanetWeightAgePage = lazyPage(() => import('./pages/PlanetWeightAgePage'));
const LightTravelTimePage = lazyPage(() => import('./pages/LightTravelTimePage'));
const CosmicTimelinePage = lazyPage(() => import('./pages/CosmicTimelinePage'));
const SunTodayPage = lazyPage(() => import('./pages/SunTodayPage'));
const SolarCyclePage = lazyPage(() => import('./pages/SolarCyclePage'));
const DeepSkyTonightPage = lazyPage(() => import('./pages/DeepSkyTonightPage'));
const BrightSatellitesPage = lazyPage(() => import('./pages/BrightSatellitesPage'));
const AstrophotographyPage = lazyPage(() => import('./pages/AstrophotographyPage'));
const ShadowLengthPage = lazyPage(() => import('./pages/ShadowLengthPage'));
const SunPathPage = lazyPage(() => import('./pages/SunPathPage'));
const RocksUnderMePage = lazyPage(() => import('./pages/RocksUnderMePage'));
const FossilsNearMePage = lazyPage(() => import('./pages/FossilsNearMePage'));
const WhereRainGoesPage = lazyPage(() => import('./pages/WhereRainGoesPage'));
const WeatherRecordsTodayPage = lazyPage(() => import('./pages/WeatherRecordsTodayPage'));
const ClimateNormalsPage = lazyPage(() => import('./pages/ClimateNormalsPage'));
const ThisYearVsNormalPage = lazyPage(() => import('./pages/ThisYearVsNormalPage'));
const MoonOnBirthdayPage = lazyPage(() => import('./pages/MoonOnBirthdayPage'));
const EarthquakeRiskPage = lazyPage(() => import('./pages/EarthquakeRiskPage'));
const DisasterDeclarationsPage = lazyPage(() => import('./pages/DisasterDeclarationsPage'));
const BarometerPage = lazyPage(() => import('./pages/BarometerPage'));
const DewPointPage = lazyPage(() => import('./pages/DewPointPage'));
const WetBulbPage = lazyPage(() => import('./pages/WetBulbPage'));
const GrowingDegreeDaysPage = lazyPage(() => import('./pages/GrowingDegreeDaysPage'));
const WindForecastPage = lazyPage(() => import('./pages/WindForecastPage'));
const FogVisibilityPage = lazyPage(() => import('./pages/FogVisibilityPage'));
const ConjunctionsPage = lazyPage(() => import('./pages/ConjunctionsPage'));
const AstronomyCalendarPage = lazyPage(() => import('./pages/AstronomyCalendarPage'));
const MarsTravelTimePage = lazyPage(() => import('./pages/MarsTravelTimePage'));
const EscapeVelocityPage = lazyPage(() => import('./pages/EscapeVelocityPage'));
const PlanetaryAlignmentPage = lazyPage(() => import('./pages/PlanetaryAlignmentPage'));
const PlanetaryKIndexPage = lazyPage(() => import('./pages/PlanetaryKIndexPage'));
const PlanetaryNebulaPage = lazyPage(() => import('./pages/PlanetaryNebulaPage'));
const PlanetaryScienceHubPage = lazyPage(() => import('./pages/PlanetaryScienceHubPage'));
const PlanetaryMnemonicPage = lazyPage(() => import('./pages/PlanetaryMnemonicPage'));
const RetrogradePage = lazyPage(() => import('./pages/RetrogradePage'));
const MilkyWayCalendarPage = lazyPage(() => import('./pages/MilkyWayCalendarPage'));
const MoonDistancePage = lazyPage(() => import('./pages/MoonDistancePage'));
const EarthSunDistancePage = lazyPage(() => import('./pages/EarthSunDistancePage'));
const ZodiacConstellationDatesPage = lazyPage(() => import('./pages/ZodiacConstellationDatesPage'));
const SunriseOtherPlanetsPage = lazyPage(() => import('./pages/SunriseOtherPlanetsPage'));
const TelescopeCalculatorPage = lazyPage(() => import('./pages/TelescopeCalculatorPage'));
const AsteroidImpactPage = lazyPage(() => import('./pages/AsteroidImpactPage'));
const DayNightMapPage = lazyPage(() => import('./pages/DayNightMapPage'));
const FishingTimesPage = lazyPage(() => import('./pages/FishingTimesPage'));
const EarthLayersPage = lazyPage(() => import('./pages/EarthLayersPage'));
const BlogIndexPage = lazyPage(() => import('./pages/BlogIndexPage'));
const BlogPostPage = lazyPage(() => import('./pages/BlogPostPage'));
const VolcanoVeiPage = lazyPage(() => import('./pages/VolcanoVeiPage'));
const CloudTypesPage = lazyPage(() => import('./pages/CloudTypesPage'));
const WaterCyclePage = lazyPage(() => import('./pages/WaterCyclePage'));
const CarbonCyclePage = lazyPage(() => import('./pages/CarbonCyclePage'));
const LeapSecondsPage = lazyPage(() => import('./pages/LeapSecondsPage'));
const ConstellationPage = lazyPage(() => import('./pages/ConstellationPage'));
const ConstellationsPage = lazyPage(() => import('./pages/ConstellationsPage'));
const BrightestStarsPage = lazyPage(() => import('./pages/BrightestStarsPage'));
const NearestStarsPage = lazyPage(() => import('./pages/NearestStarsPage'));
const BirthdaySkyPage = lazyPage(() => import('./pages/BirthdaySkyPage'));
const PastEclipsesPage = lazyPage(() => import('./pages/PastEclipsesPage'));
const MoonLandingSitesPage = lazyPage(() => import('./pages/MoonLandingSitesPage'));
const SatelliteCatalogPage = lazyPage(() => import('./pages/SatelliteCatalogPage'));
const MarsRoverPhotosPage = lazyPage(() => import('./pages/MarsRoverPhotosPage'));
const RadioBlackoutPage = lazyPage(() => import('./pages/RadioBlackoutPage'));
const MoonTonightPage = lazyPage(() => import('./pages/MoonTonightPage'));
const LightPollutionPage = lazyPage(() => import('./pages/LightPollutionPage'));
const TornadoHistoryPage = lazyPage(() => import('./pages/TornadoHistoryPage'));
const MethanePage = lazyPage(() => import('./pages/MethanePage'));
const IssTransitsPage = lazyPage(() => import('./pages/IssTransitsPage'));
const HailHistoryPage = lazyPage(() => import('./pages/HailHistoryPage'));
const WebbImagesPage = lazyPage(() => import('./pages/WebbImagesPage'));
const HurricaneSeasonsPage = lazyPage(() => import('./pages/HurricaneSeasonsPage'));
const FireballsPage = lazyPage(() => import('./pages/FireballsPage'));
const GreenlandMeltPage = lazyPage(() => import('./pages/GreenlandMeltPage'));
const ExoplanetsPage = lazyPage(() => import('./pages/ExoplanetsPage'));
const GravitationalWavesPage = lazyPage(() => import('./pages/GravitationalWavesPage'));
const LaunchHistoryPage = lazyPage(() => import('./pages/LaunchHistoryPage'));
const SpaceJunkPage = lazyPage(() => import('./pages/SpaceJunkPage'));
const DarkSkyPlacesPage = lazyPage(() => import('./pages/DarkSkyPlacesPage'));
const GlobalTemperaturePage = lazyPage(() => import('./pages/GlobalTemperaturePage'));
const YellowstonePage = lazyPage(() => import('./pages/YellowstonePage'));
const SnowDepthPage = lazyPage(() => import('./pages/SnowDepthPage'));
const SmokeForecastPage = lazyPage(() => import('./pages/SmokeForecastPage'));
const SolarSystemPage = lazyPage(() => import('./pages/SolarSystemPage'));
const LaunchesPage = lazyPage(() => import('./pages/LaunchesPage'));
const EarthFromSpacePage = lazyPage(() => import('./pages/EarthFromSpacePage'));
const MagneticFieldPage = lazyPage(() => import('./pages/MagneticFieldPage'));
const LightPage = lazyPage(() => import('./pages/LightPage'));
const WildlifePage = lazyPage(() => import('./pages/WildlifePage'));
const AirQualityPage = lazyPage(() => import('./pages/AirQualityPage'));
const FloodsPage = lazyPage(() => import('./pages/FloodsPage'));
const TsunamisPage = lazyPage(() => import('./pages/TsunamisPage'));
const DroughtPage = lazyPage(() => import('./pages/DroughtPage'));
const HurricanesPage = lazyPage(() => import('./pages/HurricanesPage'));
const OceansPage = lazyPage(() => import('./pages/OceansPage'));
const SevereStormsPage = lazyPage(() => import('./pages/SevereStormsPage'));
const SkyPage = lazyPage(() => import('./pages/SkyPage'), 'Loading the sky calculator…');
const AsteroidsPage = lazyPage(() => import('./pages/AsteroidsPage'));
const SatellitesPage = lazyPage(() => import('./pages/SatellitesPage'), 'Loading the pass calculator…');
const EventsPage = lazyPage(() => import('./pages/EventsPage'));
const PlacePage = lazyPage(() => import('./pages/PlacePage'));
const MyPlacesPage = lazyPage(() => import('./pages/MyPlacesPage'));
const ClimatePage = lazyPage(() => import('./pages/ClimatePage'));
const VolcanoesPage = lazyPage(() => import('./pages/VolcanoesPage'));
const CoveragePage = lazyPage(() => import('./pages/CoveragePage'));
const MethodologyPage = lazyPage(() => import('./pages/MethodologyPage'));

const ROUTES: [path: string, page: LazyPage][] = [
  ['earthquakes', EarthquakesPage],
  ['earthquakes/:id', EarthquakeEventPage],
  ['learn/magnitude', MagnitudeLearnPage],
  ['aurora-forecast', SpaceWeatherPage],
  ['events', EventsPage],
  ['volcanoes', VolcanoesPage],
  ['tornado-warnings', SevereStormsPage],
  ['hurricane-tracker', HurricanesPage],
  ['oceans', OceansPage],
  ['drought', DroughtPage],
  ['tsunamis', TsunamisPage],
  ['floods', FloodsPage],
  ['air-quality', AirQualityPage],
  ['climate', ClimatePage],
  ['earth-from-space', EarthFromSpacePage],
  ['golden-hour', LightPage],
  ['wildlife', WildlifePage],
  ['place', PlacePage],
  ['my-places', MyPlacesPage],
  ['asteroids', AsteroidsPage],
  ['iss-tracker', SatellitesPage],
  ['sky-tonight', SkyPage],
  ['meteor-showers', MeteorShowersPage],
  ['meteor-showers/:shower', MeteorShowerPage],
  ['eclipses', EclipsesPage],
  ['eclipses/:date', EclipseEventPage],
  ['seasons', SeasonsPage],
  ['smoke-forecast', SmokeForecastPage],
  ['snow-depth', SnowDepthPage],
  ['yellowstone', YellowstonePage],
  ['global-temperature', GlobalTemperaturePage],
  ['dark-sky-places', DarkSkyPlacesPage],
  ['space-junk', SpaceJunkPage],
  ['launch-history', LaunchHistoryPage],
  ['gravitational-waves', GravitationalWavesPage],
  ['exoplanets', ExoplanetsPage],
  ['greenland-melt', GreenlandMeltPage],
  ['fireballs', FireballsPage],
  ['hurricane-seasons', HurricaneSeasonsPage],
  ['webb-images', WebbImagesPage],
  ['hail-history', HailHistoryPage],
  ['iss-transits', IssTransitsPage],
  ['methane', MethanePage],
  ['tornado-history', TornadoHistoryPage],
  ['light-pollution', LightPollutionPage],
  ['moon-map-tonight', MoonTonightPage],
  ['radio-blackout', RadioBlackoutPage],
  ['mars-rover-photos', MarsRoverPhotosPage],
  ['satellite-catalog', SatelliteCatalogPage],
  ['moon-landing-sites', MoonLandingSitesPage],
  ['past-eclipses', PastEclipsesPage],
  ['night-sky-on-my-birthday', BirthdaySkyPage],
  ['nearest-stars', NearestStarsPage],
  ['brightest-stars', BrightestStarsPage],
  ['constellations', ConstellationsPage],
  ['leap-seconds', LeapSecondsPage],
  ['carbon-cycle', CarbonCyclePage],
  ['water-cycle', WaterCyclePage],
  ['cloud-types', CloudTypesPage],
  ['volcano-vei', VolcanoVeiPage],
  ['earth-layers', EarthLayersPage],
  ['blog', BlogIndexPage],
  ['blog/:slug', BlogPostPage],
  ['fishing-times', FishingTimesPage],
  ['day-night-map', DayNightMapPage],
  ['asteroid-impact-calculator', AsteroidImpactPage],
  ['telescope-calculator', TelescopeCalculatorPage],
  ['sunrise-on-other-planets', SunriseOtherPlanetsPage],
  ['moon-distance', MoonDistancePage],
  ['earth-sun-distance', EarthSunDistancePage],
  ['zodiac-constellation-dates', ZodiacConstellationDatesPage],
  ['milky-way-calendar', MilkyWayCalendarPage],
  ['retrograde', RetrogradePage],
  ['planet-conjunctions', ConjunctionsPage],
  ['astronomy-calendar', AstronomyCalendarPage],
  ['planetary-alignment', PlanetaryAlignmentPage],
  ['planetary-k-index', PlanetaryKIndexPage],
  ['planetary-nebula', PlanetaryNebulaPage],
  ['planetary-science', PlanetaryScienceHubPage],
  ['planetary-mnemonic', PlanetaryMnemonicPage],
  ['fog-visibility', FogVisibilityPage],
  ['wind-forecast', WindForecastPage],
  ['dew-point', DewPointPage],
  ['wet-bulb-temperature', WetBulbPage],
  ['growing-degree-days', GrowingDegreeDaysPage],
  ['barometric-pressure', BarometerPage],
  ['disaster-declarations', DisasterDeclarationsPage],
  ['earthquake-risk', EarthquakeRiskPage],
  ['moon-phase-on-my-birthday', MoonOnBirthdayPage],
  ['this-year-vs-normal', ThisYearVsNormalPage],
  ['climate-normals', ClimateNormalsPage],
  ['weather-records-today', WeatherRecordsTodayPage],
  ['where-does-my-rain-go', WhereRainGoesPage],
  ['fossils-near-me', FossilsNearMePage],
  ['rocks-under-me', RocksUnderMePage],
  ['sun-path', SunPathPage],
  ['shadow-length', ShadowLengthPage],
  ['magnetic-declination', MagneticFieldPage],
  ['astrophotography-calculator', AstrophotographyPage],
  ['bright-satellites', BrightSatellitesPage],
  ['deep-sky-tonight', DeepSkyTonightPage],
  ['solar-cycle', SolarCyclePage],
  ['sun-today', SunTodayPage],
  ['cosmic-timeline', CosmicTimelinePage],
  ['light-travel-time', LightTravelTimePage],
  ['how-long-to-get-to-mars', MarsTravelTimePage],
  ['escape-velocity-calculator', EscapeVelocityPage],
  ['planet-weight-age', PlanetWeightAgePage],
  ['planetary-positions', SolarSystemMapPage],
  ['drought-outlook', DroughtOutlookPage],
  ['heat-risk', HeatRiskPage],
  ['snowfall-totals', SnowfallTotalsPage],
  ['rainfall-totals', RainfallTotalsPage],
  ['coral-bleaching', CoralBleachingPage],
  ['great-lakes-water-levels', GreatLakesLevelsPage],
  ['ocean-buoys', OceanBuoysPage],
  ['earthquake-size-comparer', QuakeSizeComparerPage],
  ['did-you-feel-it', DidYouFeelItPage],
  ['seismograph', SeismographPage],
  ['hardiness-zone', HardinessZonePage],
  ['frost-dates', FrostDatesPage],
  ['sea-level-rise-map', SeaLevelRiseMapPage],
  ['elevation', ElevationPage],
  ['people-in-space', PeopleInSpacePage],
  ['radar', RadarPage],
  ['ozone-layer', OzonePage],
  ['tectonic-plates', TectonicPlatesPage],
  ['sea-level', SeaLevelPage],
  ['river-levels', RiversPage],
  ['avalanche', AvalanchePage],
  ['wildfires', WildfiresPage],
  ['earthquake-history', EarthquakeHistoryPage],
  ['largest-earthquakes', LargestEarthquakesPage],
  ['earthquakes-per-year', EarthquakesPerYearPage],
  ['night-sky', NightSkyMonthPage],
  ['about', AboutPage],
  ['privacy', PrivacyPage],
  ['terms', TermsPage],
  ['month', MonthRoundupPage],
  ['month/:ym', MonthRoundupPage],
  ['es/mes/:ym', MonthRoundupPage],
  ['pt/mes/:ym', MonthRoundupPage],
  ['de/monat/:ym', MonthRoundupPage],
  ['fr/mois/:ym', MonthRoundupPage],
  ['fr/ouragans', IntlHurricanesPage],
  ['es/ciudades', CitiesPage],
  ['es/ciudades/:country', CountryCitiesPage],
  ['es/ciudades/:country/:slug', CityPage],
  ['pt/cidades', CitiesPage],
  ['pt/cidades/:country', CountryCitiesPage],
  ['pt/cidades/:country/:slug', CityPage],
  ['de/staedte', CitiesPage],
  ['de/staedte/:country', CountryCitiesPage],
  ['de/staedte/:country/:slug', CityPage],
  ['fr/villes', CitiesPage],
  ['fr/villes/:country', CountryCitiesPage],
  ['fr/villes/:country/:slug', CityPage],
  ['es/constelaciones', ConstellationsPage],
  ['es/constelaciones/:slug', ConstellationPage],
  ['pt/constelacoes', ConstellationsPage],
  ['pt/constelacoes/:slug', ConstellationPage],
  ['de/sternbilder', ConstellationsPage],
  ['de/sternbilder/:slug', ConstellationPage],
  ['fr/constellations', ConstellationsPage],
  ['fr/constellations/:slug', ConstellationPage],
  ['es/privacidad', PrivacyPage],
  ['pt/privacidade', PrivacyPage],
  ['de/datenschutz', PrivacyPage],
  ['fr/confidentialite', PrivacyPage],
  ['es/condiciones', TermsPage],
  ['pt/termos-de-uso', TermsPage],
  ['de/nutzungsbedingungen', TermsPage],
  ['fr/conditions-utilisation', TermsPage],
  ['es/acerca-de', AboutPage],
  ['pt/sobre', AboutPage],
  ['de/ueber-uns', AboutPage],
  ['fr/a-propos', AboutPage],
  ['eclipse-2027', Eclipse2027Page],
  ['es/eclipse-2027', Eclipse2027Page],
  ['pt/eclipse-2027', Eclipse2027Page],
  ['de/sonnenfinsternis-2027', Eclipse2027Page],
  ['fr/eclipse-2027', Eclipse2027Page],
  ['es/heladas', FrostDatesGlobalPage],
  ['pt/geadas', FrostDatesGlobalPage],
  ['de/frosttermine', FrostDatesGlobalPage],
  ['fr/gelees', FrostDatesGlobalPage],
  ['support', SupportPage],
  ['es/apoyar', SupportPage],
  ['pt/apoiar', SupportPage],
  ['de/unterstuetzen', SupportPage],
  ['fr/soutenir', SupportPage],
  ['daylight-saving-time', DstPage],
  ['es/cambio-de-hora', DstPage],
  ['pt/horario-de-verao', DstPage],
  ['de/zeitumstellung', DstPage],
  ['fr/changement-heure', DstPage],
  ['pollen', PollenPage],
  ['es/polen', PollenPage],
  ['pt/polen', PollenPage],
  ['de/pollenflug', PollenPage],
  ['fr/pollens', PollenPage],
  ['moon-phase-today', MoonTodayPage],
  ['es/fase-lunar-hoy', MoonTodayPage],
  ['pt/fase-da-lua-hoje', MoonTodayPage],
  ['de/mondphase-heute', MoonTodayPage],
  ['fr/phase-de-la-lune-aujourdhui', MoonTodayPage],
  ['tide-times', WorldTidesPage],
  ['es/mareas', WorldTidesPage],
  ['pt/tabua-de-mares', WorldTidesPage],
  ['de/gezeiten', WorldTidesPage],
  ['fr/horaires-des-marees', WorldTidesPage],
  ['world-air-quality', WorldAirQualityPage],
  ['es/calidad-del-aire', WorldAirQualityPage],
  ['pt/qualidade-do-ar', WorldAirQualityPage],
  ['de/luftqualitaet', WorldAirQualityPage],
  ['fr/qualite-de-l-air', WorldAirQualityPage],
  ['world-weather', WorldWeatherPage],
  ['es/el-tiempo', WorldWeatherPage],
  ['pt/previsao-do-tempo', WorldWeatherPage],
  ['de/wetter', WorldWeatherPage],
  ['fr/meteo', WorldWeatherPage],
  ['best-time-to-visit', BestTimeToVisitPage],
  ['es/mejor-epoca-para-viajar', BestTimeToVisitPage],
  ['pt/melhor-epoca-para-viajar', BestTimeToVisitPage],
  ['de/beste-reisezeit', BestTimeToVisitPage],
  ['fr/meilleure-periode-pour-partir', BestTimeToVisitPage],
  ['white-christmas-odds', SnowChancePage],
  ['es/probabilidad-de-nieve-en-navidad', SnowChancePage],
  ['pt/chance-de-neve-no-natal', SnowChancePage],
  ['de/weisse-weihnachten-wahrscheinlichkeit', SnowChancePage],
  ['fr/noel-blanc-probabilite', SnowChancePage],
  ['rainbow-forecast', RainbowForecastPage],
  ['es/prevision-arcoiris', RainbowForecastPage],
  ['pt/previsao-arco-iris', RainbowForecastPage],
  ['de/regenbogen-vorhersage', RainbowForecastPage],
  ['fr/prevision-arc-en-ciel', RainbowForecastPage],
  ['thunder-distance', ThunderDistancePage],
  ['es/distancia-de-una-tormenta', ThunderDistancePage],
  ['pt/distancia-do-trovao', ThunderDistancePage],
  ['de/gewitter-entfernung', ThunderDistancePage],
  ['fr/distance-orage', ThunderDistancePage],
  ['feels-like-temperature', FeelsLikePage],
  ['es/sensacion-termica', FeelsLikePage],
  ['pt/sensacao-termica', FeelsLikePage],
  ['de/gefuehlte-temperatur', FeelsLikePage],
  ['fr/temperature-ressentie', FeelsLikePage],
  ['laundry-drying-forecast', LaundryDryingPage],
  ['es/tender-la-ropa', LaundryDryingPage],
  ['pt/secar-roupa-no-varal', LaundryDryingPage],
  ['de/waesche-trocknen-wetter', LaundryDryingPage],
  ['fr/secher-le-linge-dehors', LaundryDryingPage],
  ['sea-temperature', SeaTemperaturePage],
  ['es/temperatura-del-mar', SeaTemperaturePage],
  ['pt/temperatura-do-mar', SeaTemperaturePage],
  ['de/wassertemperatur-meer', SeaTemperaturePage],
  ['fr/temperature-de-la-mer', SeaTemperaturePage],
  ['whats-that-light', BrightLightsPage],
  ['es/que-es-esa-luz-en-el-cielo', BrightLightsPage],
  ['pt/que-luz-e-essa-no-ceu', BrightLightsPage],
  ['de/was-ist-das-licht-am-himmel', BrightLightsPage],
  ['fr/quelle-est-cette-lumiere-dans-le-ciel', BrightLightsPage],
  ['moonrise-moonset', MoonriseMoonsetPage],
  ['es/salida-y-puesta-de-la-luna', MoonriseMoonsetPage],
  ['pt/nascer-e-por-da-lua', MoonriseMoonsetPage],
  ['de/mondaufgang', MoonriseMoonsetPage],
  ['fr/lever-et-coucher-de-la-lune', MoonriseMoonsetPage],
  ['sunset-forecast', SunsetForecastPage],
  ['es/prevision-atardecer', SunsetForecastPage],
  ['pt/previsao-por-do-sol', SunsetForecastPage],
  ['de/sonnenuntergang-vorhersage', SunsetForecastPage],
  ['fr/prevision-coucher-soleil', SunsetForecastPage],
  ['natural-hazard-risk', HazardRiskPage],
  ['es/riesgo-desastres-naturales', HazardRiskPage],
  ['pt/risco-desastres-naturais', HazardRiskPage],
  ['de/naturgefahren-usa', HazardRiskPage],
  ['fr/risques-naturels-usa', HazardRiskPage],
  ['how-has-my-climate-changed', LocalClimatePage],
  ['es/cambio-climatico-local', LocalClimatePage],
  ['pt/mudanca-climatica-local', LocalClimatePage],
  ['de/klimawandel-vor-ort', LocalClimatePage],
  ['fr/climat-local', LocalClimatePage],
  ['sunrise-sunset', SunriseSunsetPage],
  ['moon-calendar', MoonCalendarPage],
  ['es', EsHomePage],
  ['es/terremotos', EsTerremotosPage],
  ['es/luna', EsLunaPage],
  ['es/luna/:month', FullMoonMonthPage],
  ['es/eclipses', EsEclipsesPage],
  ['es/huracanes', EsHuracanesPage],
  ['es/eclipses/:date', EclipseEventPage],
  ['es/lluvias-de-estrellas', MeteorShowersPage],
  ['es/lluvias-de-estrellas/:shower', MeteorShowerPage],
  ['pt/chuvas-de-meteoros', MeteorShowersPage],
  ['pt/chuvas-de-meteoros/:shower', MeteorShowerPage],
  ['de/sternschnuppen', MeteorShowersPage],
  ['de/sternschnuppen/:shower', MeteorShowerPage],
  ['fr/etoiles-filantes', MeteorShowersPage],
  ['fr/etoiles-filantes/:shower', MeteorShowerPage],
  ['pt', IntlHomePage],
  ['pt/eclipses', IntlEclipsesPage],
  ['pt/fases-da-lua', IntlMoonPage],
  ['pt/fases-da-lua/:month', FullMoonMonthPage],
  ['es/auroras', IntlAuroraPage],
  ['es/amanecer-y-atardecer', SunriseSunsetPage],
  ['es/calendario-lunar', MoonCalendarPage],
  ['pt/calendario-lunar', MoonCalendarPage],
  ['de/mondkalender', MoonCalendarPage],
  ['fr/calendrier-lunaire', MoonCalendarPage],
  ['pt/nascer-e-por-do-sol', SunriseSunsetPage],
  ['de/sonnenaufgang', SunriseSunsetPage],
  ['fr/lever-et-coucher-du-soleil', SunriseSunsetPage],
  ['pt/terremotos', IntlEarthquakesPage],
  ['de/erdbeben', IntlEarthquakesPage],
  ['fr/seismes', IntlEarthquakesPage],
  ['pt/auroras', IntlAuroraPage],
  ['de/polarlicht', IntlAuroraPage],
  ['fr/aurores', IntlAuroraPage],
  ['de/mondphasen', IntlMoonPage],
  ['de/mondphasen/:month', FullMoonMonthPage],
  ['fr/phases-de-la-lune', IntlMoonPage],
  ['fr/phases-de-la-lune/:month', FullMoonMonthPage],
  ['pt/eclipses/:date', EclipseEventPage],
  ['de', IntlHomePage],
  ['de/finsternisse', IntlEclipsesPage],
  ['de/finsternisse/:date', EclipseEventPage],
  ['fr', IntlHomePage],
  ['fr/eclipses', IntlEclipsesPage],
  ['fr/eclipses/:date', EclipseEventPage],
  ['learn', LearnPage],
  ['for-teachers', ForTeachersPage],
  ['spacecraft', SpacecraftPage],
  ['hurricane-history', HurricaneHistoryPage],
  ['widgets', WidgetsPage],
  ['sky-chart', SkyChartPage],
  ['stargazing-forecast', StargazingPage],
  ['uv-index', UvIndexPage],
  ['weather', WeatherPage],
  ['cities', CitiesPage],
  ['cities/:country', CountryCitiesPage],
  ['cities/:country/:slug', CityPage],
  ['constellations/:slug', ConstellationPage],
  ['alerts', AlertsPage],
  ['ring-of-fire', RingOfFirePage],
  ['comets', CometsPage],
  ['el-nino', ElNinoPage],
  ['starlink', StarlinkPage],
  ['full-moons', FullMoonsPage],
  ['full-moons/:month', FullMoonMonthPage],
  ['planets', SolarSystemPage],
  ['rocket-launch-schedule', LaunchesPage],
  ['coverage', CoveragePage],
  ['methodology', MethodologyPage],
  // translation batches
  ...T14_ROUTES,
  ...T13_ROUTES,
  ...T12_ROUTES,
  ...T09_ROUTES,
  ...T08_ROUTES,
  ...T07_ROUTES,
  ...T04_ROUTES,
  ...T02_ROUTES,
  ...T05_ROUTES,
  ...T03_ROUTES,
  ...T01_ROUTES,
];
// translation batches: each translated address is drawn by its English page's component.
ROUTES.push(...T10_ALIASES.map(([p, en]): [string, LazyPage] => [p, ROUTES.find(([q]) => q === en)![1]]));
// translation batches
ROUTES.push(...batchRoutes(T11_TWINS, ROUTES));
ROUTES.push(...t06Routes(ROUTES));

/** Preload the code for the page at this address (no-op for the home page and unknown addresses). */
export function preloadRoute(pathname: string): Promise<void> {
  const parts = pathname.replace(/^\/+|\/+$/g, '').split('/');
  const hit = ROUTES.find(([p]) => {
    const pp = p.split('/');
    return pp.length === parts.length && pp.every((seg, i) => seg.startsWith(':') || seg === parts[i]);
  });
  return hit ? hit[1].preload() : Promise.resolve();
}

export default function App() {
  return (
    <Routes>
      <Route path="/embed/:widget" element={<EmbedPage />} />
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        {ROUTES.map(([path, Page]) => (
          <Route key={path} path={path} element={<Page />} />
        ))}
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
