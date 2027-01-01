import { useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  Bird,
  CloudLightning,
  CloudRain,
  Compass,
  Eclipse,
  Flame,
  MoonStar,
  Orbit,
  Rainbow,
  Rocket,
  Satellite,
  Sparkles,
  Sun,
  SunDim,
  Telescope,
  Cloud,
  MapPin,
  CloudHail,
  CircleDot,
  Factory,
  Lightbulb,
  RadioTower,
  Image,
  Search,
  Flag,
  Cake,
  Locate,
  Star,
  Shapes,
  Timer,
  Leaf,
  RefreshCw,
  Cloudy,
  Layers,
  Fish,
  Sparkle,
  Undo2,
  GitMerge,
  CloudFog,
  Wind,
  Droplet,
  Gauge,
  Landmark,
  ShieldAlert,
  TrendingUp,
  CalendarRange,
  Trophy,
  Droplets,
  Bone,
  Ruler,
  Camera,
  SatelliteDish,
  Zap,
  Shell,
  Anchor,
  Scale,
  Hand,
  Sprout,
  Snowflake,
  Map,
  MountainSnow,
  Users,
  Radar,
  Shield,
  Globe2,
  Mountain,
  Sunset,
  CalendarDays,
  GraduationCap,
  History,
  Stars,
  SunMedium,
  CloudSun,
  BellRing,
  Moon,
  Sunrise,
  Thermometer,
  Tornado,
  Waves,
} from 'lucide-react';
import { GIBS_BASE } from '../lib/config';
import { EARTH_LINKS, SPACE_LINKS, type MenuLink } from './NavMenu';

/** A simple volcano cone with an ash plume (lucide has no volcano icon). */
function VolcanoIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="M3 21l6-10h6l6 10z" />
      <path d="M9.5 11l1.5 2 1-1.5 1 1.5 1.5-2" />
      <path d="M12 8c-1-1.5 0-3 1.5-3S15 3 17 3.5" />
    </svg>
  );
}

const ICONS: Record<string, ReactNode> = {
  '/earthquakes': <Activity />,
  '/tornado-warnings': <Tornado />,
  '/hurricane-tracker': <CloudLightning />,
  '/floods': <CloudRain />,
  '/tsunamis': <Waves />,
  '/volcanoes': <VolcanoIcon />,
  '/events': <Flame />,
  '/drought': <SunDim />,
  '/climate': <Thermometer />,
  '/wildlife': <Bird />,
  '/golden-hour': <Rainbow />,
  '/aurora-forecast': <Sun />,
  '/sky-tonight': <MoonStar />,
  '/planets': <Orbit />,
  '/meteor-showers': <Sparkles />,
  '/eclipses': <Eclipse />,
  '/rocket-launch-schedule': <Rocket />,
  '/iss-tracker': <Satellite />,
  '/asteroids': <Telescope />,
  '/full-moons': <Moon />,
  '/el-nino': <Waves />,
  '/starlink': <Satellite />,
  '/smoke-forecast': <Cloud />,
  '/snow-depth': <Snowflake />,
  '/yellowstone': <Mountain />,
  '/global-temperature': <Thermometer />,
  '/dark-sky-places': <MapPin />,
  '/space-junk': <Satellite />,
  '/launch-history': <Rocket />,
  '/gravitational-waves': <Waves />,
  '/exoplanets': <Orbit />,
  '/greenland-melt': <Snowflake />,
  '/fireballs': <Flame />,
  '/hurricane-seasons': <Wind />,
  '/webb-images': <Telescope />,
  '/hail-history': <CloudHail />,
  '/iss-transits': <CircleDot />,
  '/methane': <Factory />,
  '/tornado-history': <Tornado />,
  '/light-pollution': <Lightbulb />,
  '/moon-map-tonight': <MoonStar />,
  '/radio-blackout': <RadioTower />,
  '/mars-rover-photos': <Image />,
  '/satellite-catalog': <Search />,
  '/moon-landing-sites': <Flag />,
  '/past-eclipses': <History />,
  '/night-sky-on-my-birthday': <Cake />,
  '/nearest-stars': <Locate />,
  '/brightest-stars': <Star />,
  '/constellations': <Shapes />,
  '/leap-seconds': <Timer />,
  '/carbon-cycle': <Leaf />,
  '/water-cycle': <RefreshCw />,
  '/cloud-types': <Cloudy />,
  '/volcano-vei': <MountainSnow />,
  '/earth-layers': <Layers />,
  '/fishing-times': <Fish />,
  '/day-night-map': <Globe2 />,
  '/asteroid-impact-calculator': <Flame />,
  '/telescope-calculator': <Telescope />,
  '/sunrise-on-other-planets': <Sunrise />,
  '/moon-distance': <Ruler />,
  '/earth-sun-distance': <Sun />,
  '/zodiac-constellation-dates': <Sparkles />,
  '/milky-way-calendar': <Sparkle />,
  '/retrograde': <Undo2 />,
  '/planet-conjunctions': <GitMerge />,
  '/planetary-alignment': <Orbit />,
  '/planetary-k-index': <Gauge />,
  '/planetary-mnemonic': <Orbit />,
  '/fog-visibility': <CloudFog />,
  '/wind-forecast': <Wind />,
  '/dew-point': <Droplet />,
  '/wet-bulb-temperature': <Thermometer />,
  '/growing-degree-days': <Sprout />,
  '/barometric-pressure': <Gauge />,
  '/disaster-declarations': <Landmark />,
  '/earthquake-risk': <ShieldAlert />,
  '/moon-phase-on-my-birthday': <MoonStar />,
  '/this-year-vs-normal': <TrendingUp />,
  '/climate-normals': <CalendarRange />,
  '/weather-records-today': <Trophy />,
  '/where-does-my-rain-go': <Droplets />,
  '/fossils-near-me': <Bone />,
  '/rocks-under-me': <Mountain />,
  '/sun-path': <SunMedium />,
  '/shadow-length': <Ruler />,
  '/magnetic-declination': <Compass />,
  '/astrophotography-calculator': <Camera />,
  '/bright-satellites': <SatelliteDish />,
  '/deep-sky-tonight': <Sparkles />,
  '/planetary-nebula': <Sparkles />,
  '/planetary-science': <Orbit />,
  '/solar-cycle': <Activity />,
  '/sun-today': <Sun />,
  '/cosmic-timeline': <History />,
  '/light-travel-time': <Zap />,
  '/how-long-to-get-to-mars': <Rocket />,
  '/escape-velocity-calculator': <Gauge />,
  '/planet-weight-age': <Scale />,
  '/planetary-positions': <Orbit />,
  '/drought-outlook': <SunDim />,
  '/heat-risk': <Thermometer />,
  '/snowfall-totals': <Snowflake />,
  '/rainfall-totals': <CloudRain />,
  '/coral-bleaching': <Shell />,
  '/great-lakes-water-levels': <Waves />,
  '/ocean-buoys': <Anchor />,
  '/tide-times': <Waves />,
  '/earthquake-size-comparer': <Scale />,
  '/did-you-feel-it': <Hand />,
  '/seismograph': <Activity />,
  '/hardiness-zone': <Sprout />,
  '/frost-dates': <Snowflake />,
  '/sea-level-rise-map': <Map />,
  '/elevation': <MountainSnow />,
  '/people-in-space': <Users />,
  '/radar': <Radar />,
  '/ozone-layer': <Shield />,
  '/tectonic-plates': <Globe2 />,
  '/sea-level': <Waves />,
  '/river-levels': <Waves />,
  '/avalanche': <Mountain />,
  '/wildfires': <Flame />,
  '/earthquake-history': <Activity />,
  '/largest-earthquakes': <Activity />,
  '/earthquakes-per-year': <Activity />,
  '/night-sky': <Sparkles />,
  '/month': <Sparkles />,
  '/sunrise-sunset': <Sunset />,
  '/moon-calendar': <CalendarDays />,
  '/astronomy-calendar': <CalendarDays />,
  '/learn': <GraduationCap />,
  '/spacecraft': <Rocket />,
  '/hurricane-history': <History />,
  '/sky-chart': <Compass />,
  '/stargazing-forecast': <Stars />,
  '/uv-index': <SunMedium />,
  '/weather': <CloudSun />,
  '/alerts': <BellRing />,
  '/ring-of-fire': <Flame />,
  '/comets': <Sparkles />,
  '/seasons': <Sunrise />,
};

/**
 * Real satellite imagery (NASA GIBS) for the topics that are images: one 256-pixel tile over the Americas and
 * Atlantic. Layer names match @esi/core's gibs.ts and air.ts (kept out of this file so the home page's main
 * script stays small).
 */
export function satelliteThumb(to: string, day: string): { src: string } | null {
  const layer: Record<string, [string, string, string]> = {
    '/earth-from-space': ['VIIRS_NOAA20_CorrectedReflectance_TrueColor', 'GoogleMapsCompatible_Level9', 'jpg'],
    '/oceans': ['GHRSST_L4_MUR_Sea_Surface_Temperature', 'GoogleMapsCompatible_Level7', 'png'],
    '/air-quality': ['VIIRS_NOAA20_AOD_Deep_Blue_Land_Ocean', 'GoogleMapsCompatible_Level6', 'png'],
  };
  const l = layer[to];
  return l ? { src: `${GIBS_BASE}/${l[0]}/default/${day}/${l[1]}/2/1/1.${l[2]}` } : null;
}

function Thumb({ link, day, space }: { link: MenuLink; day: string | null; space: boolean }) {
  const [failed, setFailed] = useState(false);
  const sat = day ? satelliteThumb(link.to, day) : null;
  if (sat && !failed)
    return (
      <img
        src={sat.src}
        alt=""
        loading="lazy"
        decoding="async"
        width={256}
        height={256}
        onError={() => setFailed(true)}
        className="h-full w-full object-cover transition duration-500 group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:scale-100"
      />
    );
  return (
    <span
      className={`topic-thumb flex h-full w-full items-center justify-center ${space ? 'topic-space' : HAZARD_GROUPS.has(link.group ?? '') ? 'topic-hazard' : 'topic-planet'}`}
    >
      <span className="block h-12 w-12 transition duration-500 group-hover:scale-110 motion-reduce:transition-none [&>svg]:h-full [&>svg]:w-full [&>svg]:stroke-[1.6]">
        {ICONS[link.to] ?? <Sparkles />}
      </span>
    </span>
  );
}

/**
 * Every topic on the site as a picture card: live satellite imagery where the topic is an image, otherwise its
 * icon. Built from the menu's own lists, so a new page shows up here automatically.
 */
const HAZARD_GROUPS = new Set(['Earthquakes and volcanoes', 'Storms and hazards']);

export function TopicGrid({ day }: { day: string | null }) {
  const earthGroups = [...new Set(EARTH_LINKS.map((l) => l.group ?? 'Earth'))];
  const groups: { title: string; links: MenuLink[]; space: boolean }[] = [
    ...earthGroups.map((g) => ({ title: g, links: EARTH_LINKS.filter((l) => (l.group ?? 'Earth') === g), space: false })),
    { title: 'Space', links: SPACE_LINKS, space: true },
  ];
  return (
    <div className="space-y-10">
      {groups.map((g) => (
        <div key={g.title}>
          <h3 className="text-xl">{g.title}</h3>
          <ul className="mt-3 grid list-none grid-cols-2 gap-3 p-0 sm:grid-cols-3 lg:grid-cols-4">
            {g.links.map((l) => (
              <li key={l.to}>
                <Link
                  to={l.to}
                  className="group block h-full overflow-hidden rounded-2xl border border-border bg-surface text-text no-underline transition hover:border-accent"
                >
                  <span className="block aspect-[16/10] overflow-hidden">
                    <Thumb link={l} day={day} space={g.space} />
                  </span>
                  <span className="block p-3">
                    <span className="block font-medium group-hover:underline">{l.label}</span>
                    <span className="mt-0.5 block text-sm text-muted">{l.hint}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}
