/**
 * Seed glossary. Every entry gives a quick answer first, then more detail
 * (spec §2.C progressive explanation). Keep statements conservative and
 * checkable; add sources in docs when entries grow beyond definitions.
 */
export interface GlossaryEntry {
  slug: string;
  term: string;
  quick: string;
  detail: string;
  related: string[];
  /** Page that explains this further, when one exists. */
  href?: string;
  /** Science area; entries without one belong to earthquakes. */
  topic?: 'space-weather';
}

export const GLOSSARY: GlossaryEntry[] = [
  {
    slug: 'magnitude',
    term: 'Magnitude',
    quick:
      'A number for the size of an earthquake at its source. Each whole-number step is about 10 times more ground motion and about 32 times more energy.',
    detail:
      'Magnitude is calculated from seismic-wave recordings, so it describes the earthquake itself, not how strongly any one place shook. It is logarithmic, which is why a magnitude 7 is far larger than a magnitude 6. Early magnitudes are automatic estimates and are often revised within hours.',
    related: ['moment-magnitude', 'intensity', 'review-status'],
    href: '/learn/magnitude',
  },
  {
    slug: 'moment-magnitude',
    term: 'Moment magnitude (Mw)',
    quick: 'The standard modern magnitude scale for medium and large earthquakes, based on how much rock slipped over what fault area.',
    detail:
      'Moment magnitude comes from the seismic moment: the rigidity of the rock times the area of the fault that slipped times the average slip. Unlike older scales, it does not saturate for the largest earthquakes. Smaller events are often reported with other magnitude types (such as ml or md), shown as the "magnitude type" in the data.',
    related: ['magnitude'],
  },
  {
    slug: 'depth',
    term: 'Depth',
    quick: 'How far below the surface the earthquake started, in kilometres.',
    detail:
      'Seismologists commonly call 0 to 70 km shallow, 70 to 300 km intermediate and deeper than 300 km deep. For the same magnitude, shallow earthquakes usually shake the surface harder than deep ones. Depth is one of the less certain measurements, especially for automatic solutions and remote regions, and a small share of events are reported at a default depth when it cannot be resolved.',
    related: ['hypocenter', 'epicenter'],
  },
  {
    slug: 'epicenter',
    term: 'Epicenter',
    quick: "The point on Earth's surface directly above where the earthquake started.",
    detail:
      'The map shows epicenters. For large earthquakes the fault can rupture for tens or hundreds of kilometres, so damage can extend well beyond the epicenter.',
    related: ['hypocenter'],
  },
  {
    slug: 'hypocenter',
    term: 'Hypocenter (focus)',
    quick: 'The point underground where the rupture began.',
    detail: 'Its depth is the earthquake depth. The epicenter is the point on the surface directly above it.',
    related: ['epicenter', 'depth'],
  },
  {
    slug: 'aftershock',
    term: 'Aftershock',
    quick: 'A smaller earthquake that follows a larger one (the mainshock) in the same area.',
    detail:
      'Aftershocks occur as the crust adjusts to the stress changes caused by the mainshock. They become less frequent over time, but can continue for weeks to years. Whether a given event is an aftershock is a scientific judgement, so this platform does not label events as aftershocks automatically.',
    related: ['magnitude'],
  },
  {
    slug: 'intensity',
    term: 'Intensity (Modified Mercalli)',
    quick: 'How strongly the shaking was felt and how much damage it did at one place, on a scale from I to XII.',
    detail:
      'An earthquake has one magnitude but many intensities: shaking is usually stronger near the epicenter and varies with local geology. USGS combines instrument data and "Did You Feel It?" reports to estimate intensity.',
    related: ['magnitude', 'felt-reports'],
  },
  {
    slug: 'felt-reports',
    term: 'Felt reports ("Did You Feel It?")',
    quick: 'Reports from people who felt the earthquake, collected by USGS.',
    detail:
      'More reports generally mean the earthquake was felt by more people, but the count also depends on population near the epicenter and on how quickly reports were submitted, so it is not a measure of earthquake size.',
    related: ['intensity'],
  },
  {
    slug: 'pager-alert',
    term: 'PAGER alert level',
    quick: 'A USGS automated estimate of the likely fatalities and economic losses: green, yellow, orange or red.',
    detail:
      'PAGER (Prompt Assessment of Global Earthquakes for Response) is produced only for some earthquakes and is revised as better information arrives. It is an estimate, not an observation of what happened.',
    related: ['intensity'],
  },
  {
    slug: 'tsunami-flag',
    term: 'Tsunami flag',
    quick:
      'A flag meaning the earthquake was in an ocean region and large enough that tsunami warning centres should be consulted. It does not mean a tsunami happened or will happen.',
    detail:
      'The flag in the USGS data is only a pointer to official tsunami guidance. For tsunami information, follow the official warning centres (for example the NOAA Tsunami Warning Centers) and local emergency management.',
    related: ['magnitude'],
  },
  {
    slug: 'review-status',
    term: 'Automatic vs reviewed',
    quick: 'Automatic events are computer-generated and may change. Reviewed events have been checked by a seismologist.',
    detail:
      'Magnitude, location and depth of an automatic solution can shift noticeably when it is reviewed. Events can also be deleted if they turn out not to be earthquakes. This platform shows the review status next to every event.',
    related: ['magnitude', 'depth'],
  },
  {
    slug: 'significance',
    term: 'Significance',
    quick: 'A USGS number that rates how significant an event is. Larger means more significant.',
    detail:
      'It combines factors such as magnitude, maximum estimated intensity, felt reports and estimated impact. It is a ranking aid created by USGS, not a physical measurement.',
    related: ['magnitude', 'intensity'],
  },
  {
    slug: 'volcano-alert-level',
    term: 'Volcano alert level',
    quick:
      'The USGS rating of a US volcano: Normal, Advisory, Watch or Warning on the ground, with a Green to Red colour code for aviation.',
    detail:
      'Each US volcano observatory sets the levels for the volcanoes it monitors and announces every change in a public notice. The ground alert level describes hazards to people nearby; the aviation colour code describes the risk of ash to aircraft. Volcanoes without enough monitoring instruments may have no level assigned.',
    related: ['magnitude'],
    href: '/volcanoes',
  },
  {
    slug: 'eclipse',
    term: 'Eclipse (solar and lunar)',
    quick: "A solar eclipse is the Moon passing in front of the Sun; a lunar eclipse is the Moon passing through Earth's shadow.",
    detail:
      'Solar eclipses are total, annular (a ring of Sun left around the Moon) or partial, and each is seen only along a narrow path or a wider region. Lunar eclipses are total, partial or penumbral (a faint dimming), and can be seen from anywhere the Moon is above the horizon. Never look at the Sun without proper eclipse glasses except during totality.',
    related: [],
    href: '/eclipses',
  },
  {
    slug: 'meteor-shower',
    term: 'Meteor shower and ZHR',
    quick:
      'Many meteors over a few nights, all appearing to come from one point in the sky (the radiant), as Earth crosses a stream of comet or asteroid debris.',
    detail:
      'The zenithal hourly rate (ZHR) is how many meteors one observer would see in an hour under a perfectly dark sky with the radiant straight overhead. Real counts are lower: a radiant 30° up roughly halves the rate, and moonlight or city lights hide the fainter meteors.',
    related: ['eclipse'],
    href: '/meteor-showers',
  },
  {
    slug: 'solar-flare',
    term: 'Solar flare',
    quick: 'A sudden burst of X-rays and other light from an active region on the Sun, lasting minutes to hours.',
    detail:
      'Flares are graded A, B, C, M or X by the peak X-ray brightness that the GOES satellites measure in the 0.1 to 0.8 nm band. Each letter is ten times brighter than the one before, and the number after it is a multiplier: M5 is five times M1, and an X10 is ten times X1. Strong flares are sometimes, but not always, accompanied by a coronal mass ejection, which is what drives geomagnetic storms.',
    related: ['r-scale', 'kp-index'],
    href: '/aurora-forecast',
    topic: 'space-weather',
  },
  {
    slug: 'r-scale',
    term: 'Radio blackout scale (R1 to R5)',
    quick: "NOAA's scale for how much a flare disrupts high-frequency radio on the sunlit side of Earth, from R1 (minor) to R5 (extreme).",
    detail:
      'R1 starts at an M1 flare, R2 at M5, R3 at X1, R4 at X10 and R5 at X20. The effect lasts about as long as the flare and is felt mainly by aviation, maritime and amateur HF radio users, and by some navigation signals.',
    related: ['solar-flare'],
    href: '/aurora-forecast',
    topic: 'space-weather',
  },
  {
    slug: 'kp-index',
    term: 'Kp index',
    quick:
      "A 0 to 9 measure of how disturbed Earth's magnetic field is worldwide, given for each 3-hour period. 5 or more is a geomagnetic storm.",
    detail:
      'Kp combines readings from ground magnetometers around the world. It is quasi-logarithmic, and values are often written in thirds: 5- (4.67), 5o (5.00), 5+ (5.33). NOAA publishes an estimated Kp in near real time; the definitive Kp is produced later from more stations.',
    related: ['g-scale', 'solar-wind'],
    href: '/aurora-forecast',
    topic: 'space-weather',
  },
  {
    slug: 'g-scale',
    term: 'NOAA G scale',
    quick: "NOAA's five-step scale for geomagnetic storms, from G1 (minor, Kp 5) to G5 (extreme, Kp 9).",
    detail:
      'G1 storms are common and can make aurora visible farther from the poles than usual. Strong storms (G3 and above) can affect power grids, satellite operations, radio communication and GPS accuracy. NOAA SWPC issues the official watches, warnings and alerts.',
    related: ['kp-index'],
    href: '/aurora-forecast',
    topic: 'space-weather',
  },
  {
    slug: 'solar-wind',
    term: 'Solar wind',
    quick:
      'A continuous stream of charged particles from the Sun. Its speed and density are measured by spacecraft between Earth and the Sun.',
    detail:
      'Spacecraft at the L1 point, about 1.5 million km sunward of Earth, give roughly an hour of advance notice of changes. Faster and denser wind, especially with a southward magnetic field, is more likely to drive geomagnetic activity.',
    related: ['kp-index'],
    href: '/aurora-forecast',
    topic: 'space-weather',
  },
  {
    slug: 'aurora',
    term: 'Aurora',
    quick: "Light emitted high in the atmosphere when charged particles guided by Earth's magnetic field strike air molecules.",
    detail:
      'Aurora is usually seen near the poles. During geomagnetic storms the auroral zone expands, so it can be seen farther from the poles. Clouds, moonlight and light pollution matter as much as the Kp value. NOAA SWPC publishes a short-term aurora forecast.',
    related: ['kp-index', 'g-scale'],
    href: '/aurora-forecast',
    topic: 'space-weather',
  },
  {
    slug: 'watch-warning',
    term: 'Watch, warning and advisory',
    quick: 'A watch means a hazard is possible soon, so be ready; a warning means it is happening or about to, so act now.',
    detail:
      'The National Weather Service uses the same pattern for tornadoes, severe thunderstorms, floods, hurricanes and tsunamis. An advisory is a step below a warning: the hazard is less serious but still a nuisance or danger, such as dense smoke or minor flooding.',
    related: [],
    href: '/tornado-warnings',
  },
  {
    slug: 'saffir-simpson',
    term: 'Hurricane category (Saffir-Simpson scale)',
    quick: 'Hurricanes are rated 1 to 5 by their strongest sustained wind, from 74 mph (category 1) to 157 mph or more (category 5).',
    detail:
      'Category 3 and above are called major hurricanes. The scale leaves out storm surge and rain, which cause most hurricane deaths, so a category 1 storm can still be deadly.',
    related: [],
    href: '/hurricane-tracker',
  },
  {
    slug: 'flood-stage',
    term: 'Flood stage',
    quick: 'The water level at a river gauge where flooding begins to cause trouble; each gauge has its own.',
    detail:
      'Forecasters set minor, moderate and major flood levels for each gauge from what floods at those heights, plus a lower action stage where people start preparing. Levels are in feet of gauge height, not water depth.',
    related: [],
    href: '/floods',
  },
  {
    slug: 'aqi',
    term: 'Air Quality Index (AQI)',
    quick: 'A 0 to 500 scale for how polluted the air is: 0 to 50 is good, above 100 is unhealthy for some people, above 150 for everyone.',
    detail:
      "Each pollutant (fine particles, ozone and others) has its own index, and the highest sets the day's number. Smoke from wildfires mostly shows up as fine particles (PM2.5).",
    related: [],
    href: '/air-quality',
  },
  {
    slug: 'drought-categories',
    term: 'Drought levels (D0 to D4)',
    quick:
      'The U.S. Drought Monitor rates dryness from D0, abnormally dry, through D1 moderate, D2 severe and D3 extreme to D4 exceptional drought.',
    detail:
      'Experts redraw the map each week from rainfall, soil moisture, streamflow and reports from the ground. "In drought" usually means D1 or worse.',
    related: [],
    href: '/drought',
  },
  {
    slug: 'significant-wave-height',
    term: 'Wave height (significant)',
    quick: 'The average height of the highest third of waves, which is close to what an observer would judge by eye.',
    detail:
      'Buoys measure it over about 20 minutes. The single highest wave in that time can be nearly twice as high. The wave period, the seconds between crests, tells long-travelled swell from local wind chop.',
    related: [],
    href: '/oceans',
  },
  {
    slug: 'tsunami',
    term: 'Tsunami',
    quick: 'A series of ocean waves, usually set off by an undersea earthquake, that can flood coasts far inland.',
    detail:
      'The first wave is often not the largest, and danger can last for hours. Strong shaking at the coast, or the sea pulling back unusually far, is a natural warning to move to high ground at once.',
    related: [],
    href: '/tsunamis',
  },
];

export function getGlossaryEntry(slug: string): GlossaryEntry | undefined {
  return GLOSSARY.find((g) => g.slug === slug);
}
