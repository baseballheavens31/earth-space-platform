import type { BlogPost } from './types';

export const WEATHER_POSTS: BlogPost[] = [
  {
    slug: 'what-is-sleet',
    title: 'What is sleet? Sleet vs freezing rain vs snow',
    h1: 'What is sleet? Sleet vs freezing rain vs snow',
    description:
      'Sleet is rain that freezes into ice pellets before it lands. How it differs from freezing rain and snow, why it bounces, and which one is most dangerous.',
    answer:
      'Sleet is small pellets of ice that bounce when they hit the ground. It starts as snow, melts into rain in a warm layer of air, then freezes again in a deep layer of cold air near the ground before it lands.',
    body: `## Why one storm can bring snow, sleet and freezing rain
Almost all winter precipitation starts as snow high in the cloud. What reaches you depends on the layers of air it falls through on the way down, and a difference of a degree or two in one of those layers changes everything.

- **Snow**: the air stays at or below freezing (32°F, 0°C) all the way to the ground, so the flakes never melt.
- **Sleet**: the flakes fall through a warm layer and melt, then drop through a thick layer of cold air near the ground. That gives the drops time to freeze solid into pellets before they land.
- **Freezing rain**: the warm layer melts the flakes, but the cold layer near the ground is too thin for them to refreeze. The drops land as liquid that is colder than freezing, and turn to ice the moment they touch a road, a branch or a power line.
- **Rain**: the air near the ground is above freezing, so the melted drops stay liquid.

## How to tell sleet from freezing rain
Listen and look. Sleet ticks against windows and bounces off the ground like tiny beads, and it piles up loosely like coarse sand. Freezing rain makes no sound beyond ordinary rain, but it leaves a clear, smooth glaze on everything it touches.

Forecasters measure sleet the same way as snow, so a sleet storm can add to a snowfall total even though it looks nothing like snow.

## Which is most dangerous?
Freezing rain. Sleet is slippery, but its pellets give tires a little grip. Freezing rain coats roads in a smooth sheet of ice, and when a quarter of an inch or more builds up, the National Weather Service calls it an ice storm: branches break and power lines come down under the weight.

## What people outside the US mean by "sleet"
In the UK and Ireland, "sleet" means a wet mix of rain and snow falling together. What Americans call sleet, British forecasters call ice pellets. If you read a UK forecast, keep the difference in mind.

## What to do when sleet or freezing rain is forecast
1. Check for winter weather alerts where you are before you travel.
2. Treat every bridge and overpass as icy: they freeze first because cold air reaches them from below as well as above.
3. Drive slowly, brake gently and leave far more room than usual.
4. If freezing rain is forecast, charge phones and have a plan for a power cut.`,
    faq: [
      {
        q: 'Is sleet the same as hail?',
        a: 'No. Sleet forms in winter storms when melted snow refreezes on the way down. Hail forms inside thunderstorms, mostly in warm weather, when strong updrafts carry drops high enough to freeze and grow in layers. Hailstones are usually much bigger.',
      },
      {
        q: 'Can it sleet when it is above freezing?',
        a: 'Yes, briefly. The air at ground level can be a little above 32°F while a cold layer just above it still freezes the drops. Sleet usually turns to rain soon after.',
      },
      {
        q: 'Does sleet count as snow?',
        a: 'Forecasters measure it the same way, so it counts toward the snow and sleet total. It is denser than snow, so an inch of sleet holds far more water than an inch of fluffy snow.',
      },
      {
        q: 'What is the difference between sleet and freezing rain?',
        a: 'Sleet freezes before it lands and bounces. Freezing rain lands as liquid and freezes on contact, leaving a glaze of ice. The depth of the cold air near the ground decides which one you get.',
      },
    ],
    tools: [
      { to: '/alerts', label: 'Weather alerts', why: 'Winter storm and ice storm warnings for your area' },
      { to: '/snowfall-totals', label: 'Snowfall totals near me', why: 'How much snow and sleet has fallen this winter' },
      { to: '/white-christmas-odds', label: 'White Christmas odds', why: 'How often snow covers the ground on 25 December' },
    ],
    sources: [
      { label: 'NOAA National Severe Storms Laboratory: types of winter weather', url: 'https://nssl.noaa.gov/education/svrwx101/winter/types' },
      { label: 'National Weather Service Lincoln, IL: winter precipitation types', url: 'https://www.weather.gov/ilx/swop-wintertopics' },
      { label: 'National Weather Service Amarillo: ice storms and winter hazards', url: 'https://www.weather.gov/ama/winterprep-types' },
    ],
    related: ['what-is-black-ice', 'noreaster'],
    also: ['sleet', 'sleet meaning', 'freezing rain', 'ice pellets', 'sleet vs freezing rain', 'ice storm'],
    topic: 'Weather',
    published: '2027-01-02',
    checked: '2027-01-02',
  },
  {
    slug: 'what-is-black-ice',
    title: 'What is black ice, and when does it form?',
    h1: 'What is black ice, and when does it form?',
    description:
      'Black ice is a thin, clear coat of ice you cannot see on the road. When it forms, why bridges ice first, how freezing fog causes it, and what to do if you skid.',
    answer:
      'Black ice is a thin layer of clear ice on a road or path. It is not black: it is so clear that you see the dark pavement through it, which is why it looks like a wet road and catches drivers out.',
    body: `## How black ice forms
Black ice forms when a thin film of water freezes without trapping air bubbles, so it stays clear instead of turning white. The most common ways are:

- **Melt and refreeze**: snow or slush melts in the daytime sun, runs across the road, then freezes again after dark.
- **Rain on a frozen road**: rain or drizzle falls on pavement that is still below freezing after a cold night.
- **Freezing fog**: fog droplets stay liquid below 32°F (0°C) and freeze the instant they touch a cold road, sidewalk or windshield. The National Weather Service warns that freezing fog can leave black ice even when nothing is falling from the sky.
- **Frost on a damp road**: on clear, calm nights the road loses heat to the sky and moisture in the air freezes onto it.

## Where it forms first
Bridges and overpasses ice before the roads around them. Cold air flows underneath as well as above, and there is no warm ground below to hold heat in. Shaded stretches, tunnel exits, roads beside rivers and valley bottoms where cold air pools are the next most likely places.

## When to expect it
The riskiest times are late at night and early in the morning, when temperatures hover near freezing and the sun has not yet warmed the road. A sunny afternoon that melts snow is a warning sign for the evening drive home.

## How to spot it
You usually cannot see it directly, but these clues help:

- The road looks wet or glossy while the air is near or below freezing.
- There is frost on car windows, grass or roofs.
- The car in front moves sideways slightly, or the steering suddenly feels light.
- There is fog and the temperature is at or below freezing.

## What to do if you hit black ice
1. Take your foot off the accelerator and keep the steering wheel straight.
2. Do not brake hard. If you must brake, press gently; with anti-lock brakes, press firmly and steadily and let the system pulse.
3. If the back of the car slides, steer gently in the direction you want the front to go.
4. Once you have grip again, slow down well below the speed limit and keep far back from other cars.

Walking on black ice calls for short, flat-footed steps with your weight over your front foot, like a penguin, and hands out of your pockets.`,
    faq: [
      {
        q: 'At what temperature does black ice form?',
        a: 'Usually when the road surface is at or just below 32°F (0°C). The air can be a few degrees warmer than the road, especially on clear nights and on bridges, so black ice can form when your car thermometer reads 35°F to 38°F.',
      },
      {
        q: 'Why is it called black ice?',
        a: 'Because it is clear, you see the black pavement through it. It looks like part of the road rather than ice.',
      },
      {
        q: 'Does salt stop black ice?',
        a: 'Road salt lowers the temperature at which water freezes, so it prevents and melts thin ice down to about 15°F to 20°F. In colder weather it works slowly or not at all, and crews switch to sand or other chemicals.',
      },
      {
        q: 'What is freezing fog?',
        a: 'Fog made of droplets that stay liquid below freezing. They freeze on contact with cold surfaces, coating roads, trees and cars in ice. The National Weather Service issues freezing fog advisories when it is likely.',
      },
    ],
    tools: [
      { to: '/fog-visibility', label: 'Fog and visibility near me', why: 'Where fog is forecast in the next 48 hours' },
      { to: '/alerts', label: 'Weather alerts', why: 'Freezing fog advisories and winter weather warnings' },
      { to: '/frost-dates', label: 'Frost dates', why: 'When the first and last frosts usually come where you live' },
    ],
    sources: [
      { label: 'National Weather Service: ice and frost safety, including black ice', url: 'https://www.weather.gov/safety/winter-ice-frost' },
      { label: 'National Weather Service: freezing fog', url: 'https://www.weather.gov/safety/fog-freezing' },
      { label: 'National Weather Service: winter driving and why bridges freeze first', url: 'https://www.weather.gov/wrn/winter-driving-sm' },
    ],
    related: ['what-is-sleet', 'noreaster'],
    also: ['black ice', 'freezing fog', 'bridges freeze first', 'icy roads', 'clear ice'],
    topic: 'Weather',
    published: '2027-01-02',
    checked: '2027-01-02',
  },
  {
    slug: 'noreaster',
    title: "What is a nor'easter? East Coast storms explained",
    h1: "What is a nor'easter?",
    description:
      "A nor'easter is a storm that travels up the East Coast with strong winds from the northeast. How they form, when they happen, and why snow is not required.",
    answer:
      "A nor'easter is a storm that moves up the East Coast of North America, named for the strong winds that blow onto the coast from the northeast. It can bring heavy snow or rain, damaging wind, coastal flooding and big waves.",
    body: `## How a nor'easter forms
A nor'easter is a low-pressure system, the same kind of storm that brings ordinary rain and snow. What makes it special is where it grows. In the cold months, frigid air from Canada sits over land while the Gulf Stream keeps the Atlantic Ocean warm just offshore. When a storm forms along that boundary, the contrast in temperature feeds it, and it can strengthen quickly as it tracks northeast along the coast.

Counterclockwise winds around the storm's center blow in from the ocean over New England and the Mid-Atlantic, from the northeast. That wind direction gives the storm its name.

## When they happen
Nor'easters can form in any month, but they are most common and strongest from September to April, when the difference between cold land and warm ocean is greatest. Many of the biggest snowstorms in Boston, New York, Philadelphia and Washington have been nor'easters.

## Snow is not required
A storm counts as a nor'easter because of its wind, not its snow. In the fall or in a mild winter, a nor'easter may bring only cold, wind-driven rain. When there is enough cold air inland, the same storm can bury cities in a foot or more of snow, often with rain near the coast and snow a few miles inland.

## What a strong nor'easter can do
- Heavy snow or rain, sometimes several inches of water in total.
- Wind gusts that can reach hurricane force along the coast.
- Coastal flooding and beach erosion from storm surge and pounding waves, worst when the storm lasts through several high tides.
- Blizzard conditions inland when strong wind combines with falling or blowing snow.

## Nor'easter vs hurricane
Both are low-pressure storms with strong winds, but they run on different fuel. Hurricanes are warm-core storms that form over tropical oceans and draw their energy from warm water. Nor'easters are cold-season storms that draw their energy from the clash of cold and warm air. A nor'easter can cover a much larger area and last longer over one stretch of coast.

## How to prepare
1. Watch for winter storm, blizzard and coastal flood warnings.
2. If you live near the shore, know whether your area floods at high tide.
3. Have supplies for a few days without power or travel: water, food, medicines, batteries and a charged phone.

## Famous nor'easters
The "Storm of the Century" in March 1993 brought snow from Alabama to Maine. The "Perfect Storm" of October 1991 churned up huge seas off New England. The Blizzard of 1978 buried Boston and Providence under more than two feet of snow.`,
    faq: [
      {
        q: "Why is it spelled nor'easter?",
        a: 'It is a shortened form of "northeaster", the wind direction along the coast during the storm. The apostrophe marks the missing letters.',
      },
      {
        q: "Where do nor'easters happen?",
        a: 'Along the East Coast of the United States and Atlantic Canada, with the heaviest effects usually from the Mid-Atlantic to New England.',
      },
      {
        q: "Is a nor'easter worse than a hurricane?",
        a: 'Hurricanes usually have stronger winds at their center. A strong nor\'easter can still cause as much damage, because it can be larger, last longer and hit the coast over several high tides, with heavy snow inland.',
      },
      {
        q: "What is a bomb cyclone?",
        a: 'A storm whose central pressure falls at least 24 millibars in 24 hours. Some nor\'easters strengthen that fast and are called bomb cyclones.',
      },
    ],
    tools: [
      { to: '/alerts', label: 'Weather alerts', why: 'Winter storm and coastal flood warnings' },
      { to: '/snowfall-totals', label: 'Snowfall totals near me', why: 'How much snow the storm left compared with normal' },
      { to: '/hurricane-tracker', label: 'Hurricane tracker', why: 'Active tropical storms, for comparison' },
    ],
    sources: [
      { label: "NOAA NESDIS: what is a nor'easter?", url: 'https://www.nesdis.noaa.gov/about/k-12-education/severe-weather/what-noreaster' },
      { label: "National Weather Service: nor'easter safety", url: 'https://www.weather.gov/safety/winter-noreaster' },
      { label: 'NOAA National Severe Storms Laboratory: winter weather FAQ', url: 'https://nssl.noaa.gov/education/svrwx101/winter/faq' },
    ],
    related: ['what-is-sleet', 'what-is-black-ice'],
    also: ['noreaster', "nor'easter", 'nor easter storm', 'northeaster', 'east coast storm', 'bomb cyclone'],
    topic: 'Weather',
    published: '2027-01-02',
    checked: '2027-01-02',
  },
];
