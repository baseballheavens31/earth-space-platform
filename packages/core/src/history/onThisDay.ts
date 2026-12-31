/**
 * Earth and space milestones by calendar date, written for this site. Dates are UTC except where the event is
 * known by its local date (noted). Kept short and factual; each entry was checked against NASA, USGS, NOAA or
 * the Smithsonian's published histories. Big earthquakes come separately, from the USGS catalogue.
 */
export interface Milestone {
  /** "MM-DD" */
  date: string;
  year: number;
  text: string;
  /** A page on this site about the topic, if there is one. */
  link?: string;
}

export const MILESTONES: Milestone[] = [
  { date: '01-01', year: 1801, text: 'Giuseppe Piazzi spotted Ceres, the first asteroid found (now a dwarf planet).', link: '/asteroids' },
  { date: '01-03', year: 2019, text: 'China’s Chang’e 4 made the first landing on the far side of the Moon.' },
  { date: '01-04', year: 2004, text: 'NASA’s rover Spirit landed on Mars, starting a mission planned for 90 days that lasted six years.' },
  { date: '01-07', year: 1610, text: 'Galileo first saw the moons of Jupiter through his telescope.', link: '/planets' },
  { date: '01-15', year: 2022, text: 'Hunga Tonga–Hunga Ha’apai erupted, the largest explosion in the atmosphere in over a century; its pressure wave circled the Earth several times.', link: '/volcanoes' },
  { date: '01-25', year: 2004, text: 'The rover Opportunity landed on Mars; it would drive more than a marathon’s distance over 14 years.' },
  { date: '01-28', year: 1986, text: 'The space shuttle Challenger broke apart 73 seconds after launch, killing its crew of seven.' },
  { date: '01-31', year: 1958, text: 'Explorer 1, the first US satellite, was launched; it found the Van Allen radiation belts.', link: '/aurora-forecast' },
  { date: '02-01', year: 2003, text: 'The space shuttle Columbia broke up on its way home, killing its crew of seven.' },
  { date: '02-14', year: 1990, text: 'Voyager 1 took the “Pale Blue Dot” photo of Earth from about 6 billion km away.' },
  { date: '02-18', year: 1930, text: 'Clyde Tombaugh found Pluto by comparing photographs taken nights apart.' },
  { date: '02-18', year: 2021, text: 'NASA’s Perseverance rover landed in Jezero Crater on Mars, with the Ingenuity helicopter aboard.' },
  { date: '02-20', year: 1962, text: 'John Glenn became the first American to orbit the Earth.', link: '/iss-tracker' },
  { date: '03-13', year: 1781, text: 'William Herschel discovered Uranus, the first planet found with a telescope.', link: '/planets' },
  { date: '03-16', year: 1926, text: 'Robert Goddard launched the first liquid-fuelled rocket, which flew for about 2.5 seconds.', link: '/rocket-launch-schedule' },
  { date: '03-18', year: 1925, text: 'The Tri-State Tornado crossed Missouri, Illinois and Indiana, the deadliest tornado in US history.', link: '/tornado-warnings' },
  { date: '03-18', year: 1965, text: 'Alexei Leonov made the first spacewalk, about 12 minutes outside Voskhod 2.' },
  { date: '04-03', year: 1974, text: 'The Super Outbreak began: 148 tornadoes in 13 US states in under a day.', link: '/tornado-warnings' },
  { date: '04-10', year: 1815, text: 'Mount Tambora in Indonesia had its largest explosion; the next year became the “year without a summer”.', link: '/volcanoes' },
  { date: '04-10', year: 2019, text: 'Astronomers released the first image of a black hole, in the galaxy M87.' },
  { date: '04-12', year: 1961, text: 'Yuri Gagarin became the first person in space, orbiting the Earth once.', link: '/iss-tracker' },
  { date: '04-12', year: 1981, text: 'The first space shuttle, Columbia, launched, exactly 20 years after Gagarin.' },
  { date: '04-24', year: 1990, text: 'The Hubble Space Telescope was launched aboard the shuttle Discovery.' },
  { date: '05-05', year: 1961, text: 'Alan Shepard became the first American in space, on a 15-minute flight.' },
  { date: '05-18', year: 1980, text: 'Mount St. Helens erupted in Washington after its north side collapsed in the largest landslide on record.', link: '/volcanoes' },
  { date: '05-20', year: 2013, text: 'An EF5 tornado struck Moore, Oklahoma.', link: '/tornado-warnings' },
  { date: '06-15', year: 1991, text: 'Mount Pinatubo in the Philippines had the second-largest eruption of the 20th century; its haze cooled the globe by about 0.5 °C for a year.', link: '/volcanoes' },
  { date: '06-16', year: 1963, text: 'Valentina Tereshkova became the first woman in space.' },
  { date: '06-18', year: 1983, text: 'Sally Ride became the first American woman in space.' },
  { date: '06-30', year: 1908, text: 'An exploding space rock flattened about 2,000 km² of forest near Tunguska in Siberia.', link: '/asteroids' },
  { date: '07-04', year: 1997, text: 'Mars Pathfinder landed and released Sojourner, the first rover on another planet.' },
  { date: '07-04', year: 2005, text: 'NASA’s Deep Impact fired a probe into comet Tempel 1 to see what was inside.', link: '/comets' },
  { date: '07-12', year: 2022, text: 'The first full-colour images from the James Webb Space Telescope were released.' },
  { date: '07-14', year: 2015, text: 'New Horizons flew past Pluto, showing mountains of ice and a heart-shaped plain.' },
  { date: '07-16', year: 1994, text: 'The first pieces of comet Shoemaker–Levy 9 slammed into Jupiter.', link: '/comets' },
  { date: '07-20', year: 1969, text: 'Apollo 11’s Neil Armstrong and Buzz Aldrin became the first people to walk on the Moon.', link: '/sky-tonight' },
  { date: '07-20', year: 1976, text: 'Viking 1 made the first successful landing on Mars, seven years to the day after Apollo 11.' },
  { date: '08-06', year: 2012, text: 'NASA’s Curiosity rover landed in Gale Crater on Mars (UTC date).' },
  { date: '08-20', year: 1977, text: 'Voyager 2 was launched; it is the only spacecraft to visit Uranus and Neptune.' },
  { date: '08-24', year: 2006, text: 'Astronomers voted to classify Pluto as a dwarf planet.' },
  { date: '08-25', year: 2012, text: 'Voyager 1 crossed into interstellar space, the first human-made object to do so.' },
  { date: '08-27', year: 1883, text: 'Krakatoa erupted; the explosion was heard nearly 4,800 km away.', link: '/volcanoes' },
  { date: '08-29', year: 2005, text: 'Hurricane Katrina made landfall in Louisiana, flooding most of New Orleans.', link: '/hurricane-tracker' },
  { date: '09-01', year: 1859, text: 'Richard Carrington saw a solar flare; the geomagnetic storm that followed lit aurora near the tropics and disrupted telegraphs.', link: '/aurora-forecast' },
  { date: '09-05', year: 1977, text: 'Voyager 1 was launched; it is now the most distant human-made object.' },
  { date: '09-08', year: 1900, text: 'A hurricane struck Galveston, Texas, the deadliest natural disaster in US history.', link: '/hurricane-tracker' },
  { date: '09-14', year: 2015, text: 'LIGO detected gravitational waves for the first time, from two black holes merging.' },
  { date: '09-15', year: 2017, text: 'Cassini ended its 13 years at Saturn by diving into the planet’s atmosphere.' },
  { date: '09-23', year: 1846, text: 'Johann Galle found Neptune where mathematicians had predicted it from Uranus’s wobbles.', link: '/planets' },
  { date: '09-26', year: 2022, text: 'NASA’s DART spacecraft hit the asteroid moonlet Dimorphos and shortened its orbit, the first test of planetary defence.', link: '/asteroids' },
  { date: '10-01', year: 1958, text: 'NASA began operations.' },
  { date: '10-04', year: 1957, text: 'The Soviet Union launched Sputnik 1, the first artificial satellite.', link: '/iss-tracker' },
  { date: '10-07', year: 1959, text: 'Luna 3 took the first photographs of the far side of the Moon.' },
  { date: '10-29', year: 2012, text: 'Hurricane Sandy came ashore in New Jersey, pushing record storm surge into New York City.', link: '/hurricane-tracker' },
  { date: '11-02', year: 2000, text: 'The first crew moved into the International Space Station; it has been lived on ever since.', link: '/iss-tracker' },
  { date: '11-03', year: 1957, text: 'Sputnik 2 carried Laika, the first animal to orbit the Earth.' },
  { date: '11-12', year: 2014, text: 'The Philae lander touched down on comet 67P, the first landing on a comet.', link: '/comets' },
  { date: '11-20', year: 1998, text: 'Zarya, the first piece of the International Space Station, was launched.', link: '/iss-tracker' },
  { date: '11-26', year: 2018, text: 'NASA’s InSight landed on Mars to listen for marsquakes.' },
  { date: '12-02', year: 1993, text: 'Astronauts launched on the first mission to fix the Hubble Space Telescope’s blurry mirror.' },
  { date: '12-07', year: 1972, text: 'The Apollo 17 crew took “The Blue Marble”, one of the most reproduced photographs ever.', link: '/earth-from-space' },
  { date: '12-14', year: 1972, text: 'Gene Cernan left the Moon, the last person to walk on it so far.', link: '/sky-tonight' },
  { date: '12-21', year: 1968, text: 'Apollo 8 launched, carrying the first people to leave Earth orbit and circle the Moon.' },
  { date: '12-24', year: 1968, text: 'Apollo 8’s Bill Anders photographed “Earthrise” over the Moon’s horizon.', link: '/sky-tonight' },
  { date: '12-25', year: 2021, text: 'The James Webb Space Telescope was launched.' },
];

export interface HistoricQuake {
  id: string;
  t: string;
  m: number;
  p: string;
}

export function parseQuakeHistory(body: unknown): HistoricQuake[] {
  const q = (body as { quakes?: unknown } | null)?.quakes;
  if (!Array.isArray(q)) return [];
  return q.flatMap((x) => {
    const o = x as Record<string, unknown>;
    const m = Number(o.m);
    return typeof o.id === 'string' && typeof o.t === 'string' && Number.isFinite(m) ? [{ id: o.id, t: o.t, m, p: String(o.p ?? '') }] : [];
  });
}

/** Milestones and the largest earthquakes (UTC date) for a month (1-12) and day. */
export function onThisDay(month: number, day: number, quakes: HistoricQuake[] = []): { milestones: Milestone[]; quakes: HistoricQuake[] } {
  const key = `${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
  return {
    milestones: MILESTONES.filter((m) => m.date === key).sort((a, b) => a.year - b.year),
    quakes: quakes.filter((q) => q.t.slice(5, 10) === key).sort((a, b) => b.m - a.m).slice(0, 3),
  };
}
