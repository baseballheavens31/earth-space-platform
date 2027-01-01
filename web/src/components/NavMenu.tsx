import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { ChevronDown } from 'lucide-react';

export interface MenuLink {
  to: string;
  label: string;
  hint: string;
  /** Heading the link is listed under in a menu with several groups; links with the same group are shown together. */
  group?: string;
}

export const EARTH_LINKS: MenuLink[] = [
  { group: 'Earthquakes and volcanoes', to: '/earthquakes', label: 'Earthquakes', hint: 'Live worldwide, with magnitudes explained' },
  { group: 'Earthquakes and volcanoes', to: '/seismograph', label: "Live seismograph", hint: "The last hour at the nearest station" },
  { group: 'Earthquakes and volcanoes', to: '/did-you-feel-it', label: "Did you feel it?", hint: "Earthquakes felt near you" },
  { group: 'Earthquakes and volcanoes', to: '/earthquake-size-comparer', label: "Earthquake size comparer", hint: "Energy and fault length side by side" },
  { group: 'Earthquakes and volcanoes', to: '/earthquake-history', label: "Earthquake history", hint: "Big quakes near you since 1900" },
  { group: 'Earthquakes and volcanoes', to: '/largest-earthquakes', label: "Largest earthquakes", hint: "Every magnitude 8+ since 1900" },
  { group: 'Earthquakes and volcanoes', to: '/earthquakes-per-year', label: "Earthquakes per year", hint: "This year so far vs normal" },
  { group: 'Earthquakes and volcanoes', to: '/ring-of-fire', label: "Ring of Fire", hint: "Pacific quakes and volcanoes" },
  { group: 'Earthquakes and volcanoes', to: '/tectonic-plates', label: "Tectonic plates", hint: "The plate under your feet" },
  { group: 'Earthquakes and volcanoes', to: '/volcanoes', label: 'Volcanoes', hint: 'US volcano alert levels and USGS notices' },
  { group: 'Earthquakes and volcanoes', to: '/tsunamis', label: 'Tsunamis', hint: 'Warnings and latest bulletins' },
  { group: 'Earthquakes and volcanoes', to: '/earthquake-risk', label: "Earthquake risk", hint: "Hazard and history where you live" },
  { group: 'Earthquakes and volcanoes', to: '/earth-layers', label: "Earth\u2019s layers", hint: "Crust, mantle and core" },
  { group: 'Earthquakes and volcanoes', to: '/volcano-vei', label: "Eruption sizes (VEI)", hint: "The 0 to 8 eruption scale" },
  { group: 'Earthquakes and volcanoes', to: '/yellowstone', label: "Yellowstone today", hint: "Alert level, quakes and geysers" },
  { group: 'Storms and hazards', to: '/alerts', label: "Alerts", hint: "Aurora, quakes and warnings, sent to you" },
  { group: 'Storms and hazards', to: '/tornado-warnings', label: 'Tornadoes and storms', hint: 'Warnings now and today’s storm reports' },
  { group: 'Storms and hazards', to: '/hurricane-tracker', label: 'Hurricanes', hint: 'Storms being tracked now' },
  { group: 'Storms and hazards', to: '/hurricane-history', label: "Hurricane history", hint: "Every storm that passed near you" },
  { group: 'Storms and hazards', to: '/floods', label: 'River floods', hint: 'Gauges in flood across the US' },
  { group: 'Storms and hazards', to: '/wildfires', label: "Wildfires", hint: "Active fires near you" },
  { group: 'Storms and hazards', to: '/avalanche', label: "Avalanche danger", hint: "Today\u2019s rating by zone" },
  { group: 'Storms and hazards', to: '/events', label: 'Natural events', hint: 'Wildfires, storms, eruptions and ice' },
  { group: 'Storms and hazards', to: '/disaster-declarations', label: "Disasters in your county", hint: "Every FEMA declaration since 1953" },
  { group: 'Storms and hazards', to: '/tornado-history', label: "Tornado history", hint: "Every tornado near you since 1950" },
  { group: 'Storms and hazards', to: '/hail-history', label: "Hail history", hint: "The biggest hail near you since 1955" },
  { group: 'Storms and hazards', to: '/hurricane-seasons', label: "Hurricane seasons compared", hint: "Any season against the average" },
  { group: 'Storms and hazards', to: '/smoke-forecast', label: "Smoke forecast", hint: "Wildfire smoke, next 48 hours" },
  { group: 'Weather', to: '/weather', label: "Weather forecast", hint: "Now, hourly and 7 days (US)" },
  { group: 'Weather', to: '/radar', label: "Weather radar", hint: "Rain and storms, last hour" },
  { group: 'Weather', to: '/rainfall-totals', label: "Rainfall totals", hint: "How much rain fell, vs normal" },
  { group: 'Weather', to: '/snowfall-totals', label: "Snowfall totals", hint: "Snow depth and season total" },
  { group: 'Weather', to: '/heat-risk', label: "Heat risk", hint: "Health risk from heat, 7 days" },
  { group: 'Weather', to: '/uv-index', label: "UV index", hint: "Sun protection hour by hour" },
  { group: 'Weather', to: '/air-quality', label: 'Air quality', hint: 'Smoke, haze and alerts' },
  { group: 'Weather', to: '/weather-records-today', label: "Records for today", hint: "Hottest, coldest, wettest on this date" },
  { group: 'Weather', to: '/climate-normals', label: "Climate normals", hint: "Typical weather month by month" },
  { group: 'Weather', to: '/this-year-vs-normal', label: "This year vs normal", hint: "Warmer or wetter than usual?" },
  { group: 'Weather', to: '/barometric-pressure', label: "Barometer", hint: "Pressure now and its trend" },
  { group: 'Weather', to: '/dew-point', label: "Humidity and dew point", hint: "How muggy it feels" },
  { group: 'Weather', to: '/wet-bulb-temperature', label: 'Wet bulb temperature', hint: 'Heat plus humidity, calculator' },
  { group: 'Weather', to: '/wind-forecast', label: "Wind forecast", hint: "Speed and gusts by hour" },
  { group: 'Weather', to: '/fog-visibility', label: "Fog and visibility", hint: "How far you can see" },
  { group: 'Weather', to: '/cloud-types', label: "Cloud types", hint: "Guide and quiz" },
  { group: 'Weather', to: '/snow-depth', label: "Snow depth", hint: "How much snow is on the ground" },
  { group: 'Water and oceans', to: '/oceans', label: 'Oceans', hint: 'Waves, wind and water temperature' },
  { group: 'Water and oceans', to: '/ocean-buoys', label: "Ocean buoys", hint: "Waves and water temperature offshore" },
  { group: 'Water and oceans', to: '/tide-times', label: 'Tide times', hint: 'High and low tides for any coast' },
  { group: 'Water and oceans', to: '/sea-temperature', label: 'Sea temperature and waves', hint: 'Water temperature at any coast' },
  { group: 'Water and oceans', to: '/river-levels', label: "River levels", hint: "Live gauges near you" },
  { group: 'Water and oceans', to: '/great-lakes-water-levels', label: "Great Lakes levels", hint: "Each lake against normal" },
  { group: 'Water and oceans', to: '/sea-level', label: "Sea level rise", hint: "Trend at your coast" },
  { group: 'Water and oceans', to: '/sea-level-rise-map', label: "Sea level rise map", hint: "1 to 10 feet of rise" },
  { group: 'Water and oceans', to: '/coral-bleaching', label: "Coral bleaching", hint: "Reef heat stress today" },
  { group: 'Water and oceans', to: '/where-does-my-rain-go', label: "Where your rain goes", hint: "Trace a raindrop to the sea" },
  { group: 'Water and oceans', to: '/water-cycle', label: "The water cycle", hint: "Where Earth\u2019s water goes" },
  { group: 'Land, garden and climate', to: '/climate', label: 'Climate and sea ice', hint: 'Carbon dioxide, temperature, polar ice' },
  { group: 'Land, garden and climate', to: '/el-nino', label: 'El Niño and La Niña', hint: 'How strong it is and what it means' },
  { group: 'Land, garden and climate', to: '/drought', label: 'Drought', hint: 'Every state this week' },
  { group: 'Land, garden and climate', to: '/drought-outlook', label: "Drought outlook", hint: "Will drought start or end?" },
  { group: 'Land, garden and climate', to: '/ozone-layer', label: "Ozone layer", hint: "The ozone hole by year" },
  { group: 'Weather', to: '/world-air-quality', label: 'Air quality, worldwide', hint: 'AQI now and 4-day forecast' },
  { group: 'Weather', to: '/world-weather', label: 'Weather forecast, worldwide', hint: '7 days for any place on Earth' },
  { group: 'Weather', to: '/best-time-to-visit', label: 'Best time to visit', hint: 'Weather month by month, anywhere' },
  { group: 'Weather', to: '/white-christmas-odds', label: 'White Christmas odds', hint: 'Snow on any date, 30 years' },
  { group: 'Weather', to: '/rainbow-forecast', label: 'Rainbow forecast', hint: 'When a rainbow is possible this week' },
  { group: 'Weather', to: '/thunder-distance', label: 'How far is the storm?', hint: 'Flash-to-thunder timer' },
  { group: 'Weather', to: '/feels-like-temperature', label: 'Feels-like calculator', hint: 'Wind chill and heat index' },
  { group: 'Weather', to: '/laundry-drying-forecast', label: 'Laundry drying forecast', hint: 'Good day to hang washing out?' },
  { group: 'Weather', to: '/sunset-forecast', label: 'Sunset forecast', hint: 'Will tonight’s sunset be colorful?' },
  { group: 'Weather', to: '/pollen', label: 'Pollen forecast', hint: 'Trees, grass and weeds, Europe' },
  { group: 'Weather', to: '/daylight-saving-time', label: 'When the clocks change', hint: 'Daylight saving time dates, every country' },
  { group: 'Land, garden and climate', to: '/natural-hazard-risk', label: 'Natural hazard risk', hint: '18 hazards for any US place' },
  { group: 'Land, garden and climate', to: '/how-has-my-climate-changed', label: 'How my climate has changed', hint: 'Warming since 1950 where you live' },
  { group: 'Land, garden and climate', to: '/frost-dates', label: "Frost dates", hint: "Last and first frost" },
  { group: 'Land, garden and climate', to: '/hardiness-zone', label: "Hardiness zone", hint: "USDA zone by ZIP" },
  { group: 'Land, garden and climate', to: '/growing-degree-days', label: 'Growing degree days', hint: 'Crop heat units since planting' },
  { group: 'Land, garden and climate', to: '/elevation', label: "Elevation", hint: "How high you are" },
  { group: 'Land, garden and climate', to: '/wildlife', label: 'Wildlife near you', hint: 'Birds, plants and insects recorded nearby' },
  { group: 'Land, garden and climate', to: '/earth-from-space', label: 'Earth from space', hint: 'Satellite view of your place this week' },
  { group: 'Land, garden and climate', to: '/golden-hour', label: 'Light and rainbows', hint: 'Golden hour, blue hour, rainbow times' },
  { group: 'Land, garden and climate', to: '/learn', label: "Quizzes and explainers", hint: "Test yourself, with answers explained" },
  { group: 'Land, garden and climate', to: '/magnetic-declination', label: "Magnetic declination", hint: "Compass vs true north" },
  { group: 'Land, garden and climate', to: '/shadow-length', label: "Shadow length", hint: "Any height, any time today" },
  { group: 'Land, garden and climate', to: '/sun-path', label: "Sun path and solar panels", hint: "The Sun\u2019s track and panel tilt" },
  { group: 'Land, garden and climate', to: '/rocks-under-me', label: "Rocks under me", hint: "Your bedrock and its age" },
  { group: 'Land, garden and climate', to: '/fossils-near-me', label: "Fossils near me", hint: "What lived here, and when" },
  { group: 'Land, garden and climate', to: '/day-night-map', label: "Day and night map", hint: "Where the Sun is up now" },
  { group: 'Land, garden and climate', to: '/carbon-cycle', label: "The carbon cycle", hint: "Where our CO\u2082 goes" },
  { group: 'Land, garden and climate', to: '/methane', label: "Methane", hint: "The global methane record" },
  { group: 'Land, garden and climate', to: '/greenland-melt', label: "Greenland melt", hint: "Ice sheet melt this year" },
  { group: 'Land, garden and climate', to: '/global-temperature', label: "Global temperature", hint: "How warm the world is this year" },
];

export const SPACE_LINKS: MenuLink[] = [
  { group: 'Tonight’s sky', to: '/night-sky', label: "Night sky this month", hint: "Planets, Moon and meteors" },
  { group: 'Tonight’s sky', to: '/astronomy-calendar', label: 'Astronomy calendar', hint: 'Every sky event of the year' },
  { group: 'Tonight’s sky', to: '/month', label: 'Month by month', hint: 'Sky events, big quakes and temperature' },
  { group: 'Tonight’s sky', to: '/sky-tonight', label: 'Planets and Moon tonight', hint: 'Moon phase, sunrise, planets tonight' },
  { group: 'Tonight’s sky', to: '/sky-chart', label: "Star chart", hint: "The whole sky above you, any time" },
  { group: 'Tonight’s sky', to: '/stargazing-forecast', label: "Stargazing forecast", hint: "Best night this week to see stars" },
  { group: 'Tonight’s sky', to: '/moon-phase-today', label: 'Moon phase today', hint: 'How full the Moon is tonight' },
  { group: 'Tonight’s sky', to: '/whats-that-light', label: 'What’s that light?', hint: 'Planet, star or satellite' },
  { group: 'Tonight’s sky', to: '/moonrise-moonset', label: 'Moonrise and moonset', hint: 'Times and direction, every day' },
  { group: 'Tonight’s sky', to: '/moon-calendar', label: "Moon calendar", hint: "Phase for every day" },
  { group: 'Tonight’s sky', to: '/full-moons', label: 'Full moons', hint: 'Dates, names and supermoons' },
  { group: 'Tonight’s sky', to: '/meteor-showers', label: 'Meteor showers', hint: 'Next peaks and the best time to look' },
  { group: 'Tonight’s sky', to: '/comets', label: "Comets", hint: "Brightest now and where to look" },
  { group: 'Tonight’s sky', to: '/sunrise-sunset', label: "Sunrise and sunset table", hint: "Every day this month" },
  { group: 'Tonight’s sky', to: '/deep-sky-tonight', label: "Deep-sky objects tonight", hint: "Galaxies, clusters and nebulae" },
  { group: 'Tonight’s sky', to: '/planetary-nebula', label: "Planetary nebulae", hint: "Dying stars' glowing shells to see" },
  { group: 'Tonight’s sky', to: '/astrophotography-calculator', label: "Astrophotography calculator", hint: "500 and NPF exposure rules" },
  { group: 'Tonight’s sky', to: '/moon-phase-on-my-birthday', label: "Moon on your birthday", hint: "The phase on any date" },
  { group: 'Tonight’s sky', to: '/milky-way-calendar', label: "Milky Way calendar", hint: "Best nights for the galactic core" },
  { group: 'Tonight’s sky', to: '/moon-distance', label: "Moon distance", hint: "Distance now and supermoons" },
  { group: 'Tonight’s sky', to: '/earth-sun-distance', label: "Sun distance", hint: "Perihelion and aphelion" },
  { group: 'Tonight’s sky', to: '/zodiac-constellation-dates', label: "Zodiac constellation dates", hint: "The Sun's constellation today" },
  { group: 'Tonight’s sky', to: '/telescope-calculator', label: "Telescope calculator", hint: "Power, field and limits" },
  { group: 'Tonight’s sky', to: '/fishing-times', label: "Fishing and hunting times", hint: "Solunar periods for the week" },
  { group: 'Tonight’s sky', to: '/constellations', label: "The 88 constellations", hint: "Every constellation, and when to look" },
  { group: 'Tonight’s sky', to: '/brightest-stars', label: "Brightest stars", hint: "The top 25, ranked" },
  { group: 'Tonight’s sky', to: '/night-sky-on-my-birthday', label: "Sky on your birthday", hint: "The sky on any night" },
  { group: 'Tonight’s sky', to: '/moon-map-tonight', label: "Moon map tonight", hint: "Craters to look for tonight" },
  { group: 'Tonight’s sky', to: '/light-pollution', label: "Light pollution", hint: "How dark is your sky?" },
  { group: 'Tonight’s sky', to: '/dark-sky-places', label: "Dark sky places", hint: "Certified dark skies near you" },
  { group: 'Sun and space weather', to: '/aurora-forecast', label: 'Aurora and space weather', hint: 'Aurora forecast, geomagnetic storms, the Sun' },
  { group: 'Sun and space weather', to: '/planetary-k-index', label: 'Planetary K-index', hint: 'Kp now, today and the 3-day forecast' },
  { group: 'Sun and space weather', to: '/sun-today', label: "The Sun today", hint: "Live in six colours of ultraviolet" },
  { group: 'Sun and space weather', to: '/solar-cycle', label: "Solar cycle", hint: "Sunspots now and the forecast" },
  { group: 'Sun and space weather', to: '/eclipses', label: 'Eclipses', hint: 'Solar and lunar, and what you will see' },
  { group: 'Sun and space weather', to: '/eclipse-2027', label: 'Eclipse of 2 August 2027', hint: 'Where to see it and the odds of clear sky' },
  { group: 'Sun and space weather', to: '/seasons', label: 'Solstices and equinoxes', hint: 'When the seasons turn, and day length' },
  { group: 'Sun and space weather', to: '/leap-seconds', label: "Leap seconds", hint: "Earth\u2019s spin and our clocks" },
  { group: 'Sun and space weather', to: '/past-eclipses', label: "Past eclipses here", hint: "Every eclipse since 1950" },
  { group: 'Sun and space weather', to: '/radio-blackout', label: "Radio blackouts", hint: "Flare effects on radio and GPS" },
  { group: 'Solar system and beyond', to: '/planetary-science', label: 'Planetary science', hint: 'Every planetary page in one place' },
  { group: 'Solar system and beyond', to: '/planets', label: 'The planets', hint: 'Distances now and best viewing dates' },
  { group: 'Solar system and beyond', to: '/planetary-positions', label: "Planetary positions", hint: "Where the planets are now" },
  { group: 'Solar system and beyond', to: '/planet-weight-age', label: "Weight and age on planets", hint: "Your weight and age elsewhere" },
  { group: 'Solar system and beyond', to: '/light-travel-time', label: "Light travel time", hint: "How old the light you see is" },
  { group: 'Solar system and beyond', to: '/how-long-to-get-to-mars', label: 'How long to get to Mars', hint: 'Travel time and launch windows' },
  { group: 'Solar system and beyond', to: '/escape-velocity-calculator', label: 'Escape velocity calculator', hint: 'Speed to leave any world' },
  { group: 'Solar system and beyond', to: '/cosmic-timeline', label: "Cosmic timeline", hint: "The universe in one year" },
  { group: 'Solar system and beyond', to: '/asteroids', label: 'Asteroids', hint: 'Close approaches in the next 60 days' },
  { group: 'Solar system and beyond', to: '/planet-conjunctions', label: "Planet conjunctions", hint: "When planets meet in the sky" },
  { group: 'Solar system and beyond', to: '/planetary-alignment', label: "Planetary alignment", hint: "Planet parades: next dates" },
  { group: 'Solar system and beyond', to: '/planetary-mnemonic', label: "Planetary mnemonic", hint: "Remember the planets in order" },
  { group: 'Solar system and beyond', to: '/retrograde', label: "Retrograde dates", hint: "When planets seem to reverse" },
  { group: 'Solar system and beyond', to: '/sunrise-on-other-planets', label: "Sunrise on other planets", hint: "The Sun from Mars to Neptune" },
  { group: 'Solar system and beyond', to: '/asteroid-impact-calculator', label: "Asteroid impact calculator", hint: "Energy and crater size" },
  { group: 'Solar system and beyond', to: '/nearest-stars', label: "Nearest stars", hint: "All within 13 light years" },
  { group: 'Solar system and beyond', to: '/webb-images', label: "Webb telescope images", hint: "Newest pictures from Webb" },
  { group: 'Solar system and beyond', to: '/fireballs', label: "Fireballs", hint: "Big meteors caught by sensors" },
  { group: 'Solar system and beyond', to: '/exoplanets', label: "Exoplanets", hint: "Planets around other stars" },
  { group: 'Solar system and beyond', to: '/gravitational-waves', label: "Gravitational waves", hint: "Black hole mergers detected" },
  { group: 'Spaceflight', to: '/rocket-launch-schedule', label: 'Rocket launches', hint: 'What is going up next, with countdowns' },
  { group: 'Spaceflight', to: '/iss-tracker', label: 'ISS tracker', hint: 'When to see the space stations pass' },
  { group: 'Spaceflight', to: '/starlink', label: 'Starlink', hint: 'Satellite trains over you, next launch' },
  { group: 'Spaceflight', to: '/spacecraft', label: "Spacecraft distances", hint: "Voyager, Webb and more, live" },
  { group: 'Spaceflight', to: '/people-in-space', label: "People in space", hint: "Who is in orbit now" },
  { group: 'Spaceflight', to: '/bright-satellites', label: "Bright satellites tonight", hint: "Hubble and the brightest 100" },
  { group: 'Spaceflight', to: '/moon-landing-sites', label: "Moon landing sites", hint: "Apollo and every lander" },
  { group: 'Spaceflight', to: '/satellite-catalog', label: "Satellite catalog search", hint: "Look up any object in orbit" },
  { group: 'Spaceflight', to: '/mars-rover-photos', label: "Mars rover photos", hint: "Newest pictures from Mars" },
  { group: 'Spaceflight', to: '/iss-transits', label: "ISS transits", hint: "When the station crosses the Sun or Moon" },
  { group: 'Spaceflight', to: '/launch-history', label: "Launch history", hint: "The last 100 launches" },
  { group: 'Spaceflight', to: '/space-junk', label: "Space junk counter", hint: "How crowded orbit is" },
];

/**
 * Disclosure menu (a button that shows a list of links), not an ARIA menu: links stay links,
 * Tab moves through them, Escape closes and returns focus to the button.
 */
export function NavMenu({ label, links, linkClass }: { label: string; links: MenuLink[]; linkClass: string }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const wrap = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const { pathname } = useLocation();
  const active = links.some((l) => pathname.startsWith(l.to));
  const groups: [string | undefined, MenuLink[]][] = [];
  for (const l of links) {
    const g = groups.find((x) => x[0] === l.group);
    if (g) g[1].push(l);
    else groups.push([l.group, [l]]);
  }
  const big = links.length > 24;
  const panel = useRef<HTMLDivElement>(null);
  const [shift, setShift] = useState(0);
  // Keep a wide panel on screen: slide it left when it would run past the right edge.
  useLayoutEffect(() => {
    if (!open || !panel.current) return setShift(0);
    const r = panel.current.getBoundingClientRect();
    const over = r.right - shift - (window.innerWidth - 16);
    setShift(over > 0 ? -Math.min(over, r.left - shift - 16) : 0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (!wrap.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        button.current?.focus();
      }
    };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div
      ref={wrap}
      className="relative"
      onBlur={(e) => {
        if (!wrap.current?.contains(e.relatedTarget as Node)) setOpen(false);
      }}
    >
      <button
        ref={button}
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((v) => !v)}
        className={`${linkClass} inline-flex items-center gap-1 ${active ? 'text-text' : 'text-muted hover:text-text'}`}
        aria-current={active ? 'true' : undefined}
      >
        {label} <ChevronDown className={`h-4 w-4 transition-transform ${open ? 'rotate-180' : ''}`} aria-hidden="true" />
      </button>
      {open && (
        <div
          id={id}
          ref={panel}
          style={shift ? { transform: `translateX(${shift}px)` } : undefined}
          className={`absolute left-0 top-full z-50 mt-2 rounded-md border border-border bg-surface p-2 shadow-lg ${big ? 'max-h-[80vh] w-[min(64rem,calc(100vw-2rem))] gap-x-2 overflow-y-auto sm:columns-2 lg:columns-3' : groups.length > 1 ? 'w-[min(38rem,calc(100vw-2rem))] sm:grid sm:grid-cols-2 sm:gap-x-2' : 'w-80'}`}
        >
          {groups.map(([group, items]) => (
            <div key={group ?? 'all'} className="break-inside-avoid">
              {group && <p className="px-3 pb-1 pt-2 text-sm font-medium text-muted">{group}</p>}
              <ul aria-label={group ?? undefined}>
                {items.map((l) => (
                  <li key={l.to}>
                    <NavLink
                      to={l.to}
                      className={({ isActive }) =>
                        `block rounded-md px-3 ${big ? 'py-1.5' : 'py-2'} no-underline hover:bg-surface-2 ${isActive ? 'bg-surface-2' : ''}`
                      }
                    >
                      <span className="block font-medium text-text">{l.label}</span>
                      {!big && <span className="block text-sm text-muted">{l.hint}</span>}
                    </NavLink>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
