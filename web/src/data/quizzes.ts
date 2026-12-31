/** Hand-written quizzes for /learn. Each answer's explanation should stand on its own and link to the page that goes deeper. */
export interface QuizQuestion {
  q: string;
  options: string[];
  answer: number;
  why: string;
  more?: { to: string; label: string };
}
export interface Quiz {
  id: string;
  title: string;
  intro: string;
  questions: QuizQuestion[];
}

export const QUIZZES: Quiz[] = [
  {
    id: 'earthquakes',
    title: 'Earthquakes',
    intro: 'Magnitudes, faults and what the numbers on the map really mean.',
    questions: [
      {
        q: 'A magnitude 7 earthquake releases roughly how much more energy than a magnitude 6?',
        options: ['About 2 times', 'About 10 times', 'About 32 times', 'About 100 times'],
        answer: 2,
        why: 'Each whole step in magnitude is about 32 times more energy (and 10 times more ground shaking on a seismograph). So a magnitude 8 releases about 1,000 times the energy of a 6.',
        more: { to: '/earthquakes', label: 'Live earthquakes' },
      },
      {
        q: 'Roughly how many earthquakes of magnitude 7 or more happen worldwide in a typical year?',
        options: ['1 or 2', 'About 15', 'About 150', 'More than 1,000'],
        answer: 1,
        why: 'The long-term average is about 15 a year, though some years have under 10 and others over 20. Smaller quakes are far more common: there are over a thousand of magnitude 5 or more.',
        more: { to: '/earthquakes', label: 'Live earthquakes' },
      },
      {
        q: 'Where do most of the world’s large earthquakes happen?',
        options: ['In the middle of continents', 'Around the edges of the Pacific Ocean', 'Along the equator', 'Near the poles'],
        answer: 1,
        why: 'The Ring of Fire, where the Pacific plate and its neighbours meet, has most large earthquakes and most active volcanoes.',
        more: { to: '/ring-of-fire', label: 'The Ring of Fire' },
      },
      {
        q: 'What does an earthquake’s depth tell you?',
        options: ['Nothing useful', 'How far below the surface the rock first broke', 'How deep the crack at the surface is', 'How long it shook'],
        answer: 1,
        why: 'Depth is where the rupture started. For the same magnitude, a shallow quake usually shakes the surface much harder than a deep one.',
      },
      {
        q: 'Can scientists predict the day and place of the next big earthquake?',
        options: ['Yes, a few days ahead', 'Yes, but only in Japan and California', 'No, only the long-term chances in an area', 'Yes, from animal behaviour'],
        answer: 2,
        why: 'Nobody can predict the time and place of a particular quake. Scientists can say how likely strong shaking is over decades, and warning systems can give seconds of notice once a quake has begun.',
      },
      {
        q: 'Which wave from an earthquake arrives first?',
        options: ['The P wave', 'The S wave', 'The surface wave', 'They all arrive together'],
        answer: 0,
        why: 'P (primary) waves are compression waves and travel fastest. Slower S waves and surface waves usually do most of the damage, which is what early-warning systems use to buy a few seconds.',
      },
    ],
  },
  {
    id: 'seasons',
    title: 'Seasons and the Sun',
    intro: 'Why we have summer and winter, and how daylight changes through the year.',
    questions: [
      {
        q: 'What causes the seasons?',
        options: ['Earth is closer to the Sun in summer', 'The tilt of Earth’s axis', 'Changes in the Sun’s brightness', 'The Moon’s pull'],
        answer: 1,
        why: 'Earth’s axis is tilted about 23.4°. For half the year your hemisphere leans toward the Sun, so sunlight hits more directly and days are longer.',
        more: { to: '/seasons', label: 'Seasons and solstices' },
      },
      {
        q: 'When is Earth closest to the Sun?',
        options: ['Late June', 'Late September', 'Early January', 'Early April'],
        answer: 2,
        why: 'Earth is closest in early January, during the northern winter. The difference in distance is only about 3%, too small to cause the seasons.',
        more: { to: '/seasons', label: 'Seasons and solstices' },
      },
      {
        q: 'On the equinox, roughly how long are day and night everywhere?',
        options: ['Exactly 12 hours each, everywhere', 'Close to 12 hours each, with day a little longer', 'Day is 16 hours in the north', 'It depends on the Moon'],
        answer: 1,
        why: 'Day and night are close to equal, but day is a few minutes longer because sunrise is counted from the top of the Sun’s disc and air bends sunlight over the horizon.',
        more: { to: '/sky-tonight', label: 'Sunrise and sunset' },
      },
      {
        q: 'Why is the latest sunrise of the year not on the shortest day?',
        options: ['Clocks are wrong', 'Earth’s orbit is an ellipse and its axis is tilted, so solar noon drifts', 'Daylight saving time', 'Clouds'],
        answer: 1,
        why: 'Around the December solstice, solar noon gets later each day. So the earliest sunset comes before the solstice and the latest sunrise after it, even though the shortest day is the solstice itself.',
        more: { to: '/sky-tonight', label: 'Sunrise and sunset' },
      },
      {
        q: 'At the North Pole, how many sunrises are there in a year?',
        options: ['365', 'About 180', 'One', 'None'],
        answer: 2,
        why: 'The Sun rises once around the March equinox and sets once around the September equinox, giving about six months of daylight and six of night.',
      },
    ],
  },
  {
    id: 'moon-eclipses',
    title: 'The Moon and eclipses',
    intro: 'Phases, eclipses and why they don’t happen every month.',
    questions: [
      {
        q: 'What causes the Moon’s phases?',
        options: ['Earth’s shadow', 'How much of the Moon’s sunlit side we can see', 'Clouds on the Moon', 'The Moon’s rotation'],
        answer: 1,
        why: 'Half the Moon is always lit by the Sun. As it orbits Earth we see more or less of that lit half. Earth’s shadow only falls on the Moon during a lunar eclipse.',
        more: { to: '/sky-tonight', label: 'Moon phase today' },
      },
      {
        q: 'Roughly how long from one full moon to the next?',
        options: ['27.3 days', '29.5 days', '30.4 days', '31 days'],
        answer: 1,
        why: 'A full cycle of phases takes about 29.5 days. The Moon goes once around Earth relative to the stars in 27.3 days, but Earth has moved along its orbit, so it takes two more days to line up with the Sun again.',
        more: { to: '/full-moons', label: 'Full moon calendar' },
      },
      {
        q: 'Why isn’t there a solar eclipse every new moon?',
        options: ['The Moon is too small', 'The Moon’s orbit is tilted about 5° to Earth’s', 'Clouds block it', 'There is, but it’s too faint to notice'],
        answer: 1,
        why: 'Usually the new moon passes a little above or below the Sun. Eclipses only happen when a new or full moon falls near the points where the two orbits cross, in two “eclipse seasons” a year.',
        more: { to: '/eclipses', label: 'Upcoming eclipses' },
      },
      {
        q: 'Which kind of eclipse can everyone on the night side of Earth see at once?',
        options: ['Total solar eclipse', 'Annular solar eclipse', 'Total lunar eclipse', 'None of them'],
        answer: 2,
        why: 'A lunar eclipse happens when the Moon moves into Earth’s shadow, so anyone who can see the Moon sees it. A total solar eclipse is only total along a narrow path.',
        more: { to: '/eclipses', label: 'Upcoming eclipses' },
      },
      {
        q: 'Why does the Moon turn red in a total lunar eclipse?',
        options: ['Dust on the Moon', 'Sunlight bent through Earth’s atmosphere', 'Heat from the Sun', 'Reflected light from Mars'],
        answer: 1,
        why: 'Earth’s atmosphere bends some sunlight into the shadow, and scatters away the blue on the way, the same reason sunsets are red. The Moon is lit by every sunrise and sunset on Earth at once.',
        more: { to: '/golden-hour', label: 'Why the sky is blue' },
      },
      {
        q: 'Is it safe to look at a partial solar eclipse without eye protection?',
        options: ['Yes, if it’s more than half covered', 'Yes, through sunglasses', 'No, only through certified eclipse glasses or a projector', 'Yes, at sunset'],
        answer: 2,
        why: 'Even a thin crescent of Sun can damage your eyes, and sunglasses don’t block enough. Only during the brief total phase of a total eclipse is it safe to look without protection.',
        more: { to: '/eclipses', label: 'Upcoming eclipses' },
      },
    ],
  },
  {
    id: 'space-weather',
    title: 'Space weather and aurora',
    intro: 'Solar storms, the Kp index and how to see the northern lights.',
    questions: [
      {
        q: 'What makes the aurora glow?',
        options: ['Sunlight reflecting off ice', 'Particles from the Sun hitting gases in the upper atmosphere', 'Lightning high in the sky', 'Moonlight on clouds'],
        answer: 1,
        why: 'Charged particles guided by Earth’s magnetic field crash into oxygen and nitrogen 100 to 300 km up, making them glow, mostly green from oxygen.',
        more: { to: '/aurora-forecast', label: 'Aurora forecast' },
      },
      {
        q: 'What does a Kp index of 7 mean?',
        options: ['A quiet day', 'A strong geomagnetic storm', '7% chance of aurora', '7 sunspots'],
        answer: 1,
        why: 'Kp runs from 0 to 9 and measures how disturbed Earth’s magnetic field is. 5 is a minor storm (G1), 7 a strong one (G3), when aurora can reach far from the poles.',
        more: { to: '/aurora-forecast', label: 'Space weather now' },
      },
      {
        q: 'How long does a burst of material from the Sun (a coronal mass ejection) usually take to reach Earth?',
        options: ['8 minutes', 'About 1 to 4 days', 'About a month', 'About a year'],
        answer: 1,
        why: 'Light from a flare arrives in about 8 minutes, but a coronal mass ejection usually takes 1 to 4 days, which is why storms can be forecast.',
        more: { to: '/aurora-forecast', label: 'Space weather now' },
      },
      {
        q: 'Which direction should you face to look for aurora from the northern hemisphere?',
        options: ['South', 'North', 'East', 'Straight up, always'],
        answer: 1,
        why: 'The aurora forms an oval around the magnetic pole, so from mid-latitudes it shows low on the northern horizon. In a big storm it can spread overhead or even to the south.',
        more: { to: '/aurora-forecast', label: 'Aurora forecast' },
      },
      {
        q: 'Why do phone cameras often show aurora better than your eyes?',
        options: ['Phones see ultraviolet', 'Long exposures collect more light and colour than our night vision', 'Phones add colour digitally to all photos', 'They don’t'],
        answer: 1,
        why: 'In the dark our eyes see mostly in black and white. A camera holding its shutter open for a few seconds gathers enough light to show colours that look faint or grey to us.',
      },
      {
        q: 'The Sun’s activity rises and falls in a cycle of about how many years?',
        options: ['1', '4', '11', '50'],
        answer: 2,
        why: 'The number of sunspots, flares and storms rises and falls over about 11 years. Solar maximum brings more aurora, though big storms can happen at any point in the cycle.',
        more: { to: '/aurora-forecast', label: 'The Sun now' },
      },
    ],
  },
  {
    id: 'storms',
    title: 'Hurricanes and tornadoes',
    intro: 'How storms form, how they’re measured, and what the warnings mean.',
    questions: [
      {
        q: 'What sustained wind speed makes a tropical storm a hurricane?',
        options: ['39 mph (63 km/h)', '74 mph (119 km/h)', '100 mph (161 km/h)', '157 mph (252 km/h)'],
        answer: 1,
        why: 'At 74 mph (64 knots) a tropical storm becomes a category 1 hurricane. Category 5 starts at 157 mph.',
        more: { to: '/hurricane-tracker', label: 'Hurricanes now' },
      },
      {
        q: 'What does the forecast “cone” around a hurricane’s track show?',
        options: ['The area that will get damaging winds', 'Where the storm’s centre will probably go', 'The size of the storm', 'Where it will rain'],
        answer: 1,
        why: 'The cone shows where the centre is likely to track, based on past forecast errors. Wind, rain and storm surge often reach far outside it.',
        more: { to: '/hurricane-tracker', label: 'Hurricanes now' },
      },
      {
        q: 'What usually causes the most deaths in a hurricane in the US?',
        options: ['Wind', 'Water: storm surge and flooding rain', 'Lightning', 'Tornadoes'],
        answer: 1,
        why: 'Water, from storm surge on the coast and flooding rain inland, has caused most US hurricane deaths. That’s why evacuation orders are about surge zones, not just wind.',
        more: { to: '/floods', label: 'River floods' },
      },
      {
        q: 'What is the difference between a tornado watch and a tornado warning?',
        options: ['There is none', 'Watch: conditions could produce tornadoes; warning: one is happening or about to', 'Warning is the weaker one', 'Watches are only for hurricanes'],
        answer: 1,
        why: 'A watch means be ready. A warning means a tornado has been seen or detected on radar near you: take shelter now.',
        more: { to: '/tornado-warnings', label: 'Tornadoes and storms' },
      },
      {
        q: 'How are tornadoes rated on the Enhanced Fujita (EF) scale?',
        options: ['By measured wind speed from instruments', 'By the damage they leave behind', 'By their width', 'By how long they last'],
        answer: 1,
        why: 'Surveyors rate tornadoes from EF0 to EF5 after the storm by the damage to buildings and trees, which they translate to estimated winds.',
        more: { to: '/tornado-warnings', label: 'Tornadoes and storms' },
      },
      {
        q: 'Which way do hurricanes spin in the northern hemisphere?',
        options: ['Clockwise', 'Counter-clockwise', 'Either way', 'They don’t spin'],
        answer: 1,
        why: 'Earth’s rotation turns the winds flowing into low pressure, so northern hemisphere hurricanes spin counter-clockwise and southern ones clockwise.',
        more: { to: '/hurricane-history', label: 'Hurricane history near you' },
      },
    ],
  },
];
