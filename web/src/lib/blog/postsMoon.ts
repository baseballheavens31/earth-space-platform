import type { BlogPost } from './types';

const MOON_SOURCES = [
  { label: 'NASA: Moon phases', url: 'https://science.nasa.gov/moon/moon-phases/' },
  { label: 'U.S. Naval Observatory: phases of the Moon defined', url: 'https://aa.usno.navy.mil/faq/moon_phases' },
  { label: 'NASA Space Place: what are the Moon’s phases?', url: 'https://spaceplace.nasa.gov/moon-phases/' },
];

export const MOON_POSTS: BlogPost[] = [
  {
    slug: 'crescent-moon',
    title: 'Crescent moon: waxing and waning crescents explained',
    h1: 'Crescent moon: waxing and waning crescents explained',
    description:
      'A crescent moon is less than half lit. How to tell a waxing crescent from a waning one, when each is visible, and why you can sometimes see the dark part too.',
    answer:
      'A crescent moon is any phase when less than half of the Moon’s face is lit. A waxing crescent grows night by night after the new moon and is seen in the evening; a waning crescent shrinks before the next new moon and is seen before dawn.',
    body: `## Why the Moon looks like a crescent
The Sun always lights half of the Moon. What changes through the month is how much of that lit half faces us. Around new moon, the Moon sits roughly between Earth and the Sun, so the lit side faces almost entirely away and we see only a thin edge of it: a crescent.

A full cycle of phases takes about 29.5 days, and the Moon spends around a week of it as a crescent, about half before the new moon and half after.

## Waxing crescent: the evening crescent
- **When**: the first few days after new moon.
- **Where**: low in the west after sunset, following the Sun down. Each evening it sits a little higher and stays up a little longer.
- **Shape**: from the Northern Hemisphere, the lit curve is on the right.
- **What it does**: grows toward first quarter, the half moon.

## Waning crescent: the morning crescent
- **When**: the last few days before new moon.
- **Where**: low in the east before sunrise. It rises in the early hours and sets in the afternoon, so it is rarely noticed.
- **Shape**: from the Northern Hemisphere, the lit curve is on the left.
- **What it does**: shrinks toward the next new moon.

## The ghostly glow on the dark side
During a thin crescent you can often see the rest of the Moon glowing faintly. That is earthshine: sunlight reflected off Earth's clouds and oceans onto the Moon, then back to your eye. Leonardo da Vinci was the first to explain it, in the early 1500s. It is easiest to see in a clear twilight sky a few days either side of new moon.

## Crescents in the Southern Hemisphere and near the equator
South of the equator the picture flips: a waxing crescent is lit on the left and a waning crescent on the right. Near the equator, the crescent lies on its back like a smile or a boat, because the Sun sets almost straight down.

## Good times to look
A waxing crescent is a lovely sight with the naked eye in the evening twilight, especially when it sits near Venus or Jupiter. Through binoculars, the line between light and dark shows craters in sharp relief, because the sunlight there strikes at a low angle and casts long shadows.

## Finding the thinnest crescent
Seeing the first crescent the evening after new moon is a traditional challenge. You need a clear, flat western horizon and a crescent usually at least a day old to spot it easily; the record naked-eye sightings are only about 15 hours after new moon. Look 20 to 40 minutes after sunset, with binoculars to find it first.`,
    faq: [
      {
        q: 'Is a crescent moon waxing or waning?',
        a: 'It can be either. In the evening sky after sunset it is waxing (growing). In the morning sky before sunrise it is waning (shrinking). From the Northern Hemisphere, lit on the right means waxing and lit on the left means waning.',
      },
      {
        q: 'How long does the crescent phase last?',
        a: 'About a week in total: roughly three or four days as a waxing crescent after new moon and the same as a waning crescent before it.',
      },
      {
        q: 'What does a crescent moon mean?',
        a: 'Astronomically, only that the Moon is within a few days of new moon. The crescent is also a symbol in many cultures and religions, and the sighting of the first thin crescent begins the month in the Islamic and some other lunar calendars.',
      },
      {
        q: 'Why can I see the dark part of a crescent moon?',
        a: 'That faint glow is earthshine, sunlight bounced off Earth onto the Moon. It is brightest when the crescent is thin.',
      },
    ],
    tools: [
      { to: '/moon-phase-today', label: 'Moon phase today', why: 'Tonight’s phase and how much of the Moon is lit' },
      { to: '/moon-calendar', label: 'Moon calendar', why: 'The phase for every day of the month' },
      { to: '/moonrise-moonset', label: 'Moonrise and moonset', why: 'When the crescent rises and sets where you are' },
    ],
    sources: MOON_SOURCES,
    related: ['waxing-vs-waning-moon', 'waxing-gibbous', 'waning-gibbous'],
    also: ['crescent moon', 'waxing crescent', 'waxing crescent moon', 'waning crescent', 'waning crescent moon', 'earthshine'],
    topic: 'Moon',
    published: '2027-01-02',
    checked: '2027-01-02',
  },
  {
    slug: 'waning-gibbous',
    title: 'Waning gibbous moon: what it is and when to see it',
    h1: 'Waning gibbous moon',
    description:
      'A waning gibbous moon is more than half lit but shrinking, in the week after full moon. When it rises, where to see it, and how to tell it from a waxing gibbous.',
    answer:
      'A waning gibbous moon is more than half lit but getting smaller each night. It is the phase in the week after full moon: it rises after sunset, is high in the sky after midnight and is often still visible in the morning.',
    body: `## What "waning gibbous" means
"Gibbous" describes a moon that is more than half lit but not full; the word comes from the Latin for humpbacked. "Waning" means the lit part is shrinking. Put together, a waning gibbous moon sits between full moon and last quarter, losing a little of its light every night.

## When to see it
The waning gibbous phase lasts about a week, from just after full moon to the last-quarter half moon. Because the Moon rises about 50 minutes later each day:

- Early in the phase it rises an hour or two after sunset and lights most of the night.
- Later in the phase it rises around midnight.
- It sets after sunrise, so a waning gibbous is often in the western sky on a morning walk or the school run.

## How to recognize it
From the Northern Hemisphere, a waning gibbous moon is lit on the left, with the dark part on the right. In the Southern Hemisphere it is the other way round. If you see a bright, nearly full moon in the west in daylight in the morning, it is almost certainly waning gibbous.

## Good for stargazing?
Not on the early side of the phase: a bright gibbous moon washes out faint stars and meteors for most of the night. Later in the phase, the evening hours before moonrise are dark, which makes a good window for an early-evening look at the stars.

## What you can see with binoculars
After full moon the line between day and night on the Moon, the terminator, moves back across the western seas and craters. Features near that line stand out with long shadows, so the view changes from night to night.

## Day by day through the phase
The Moon's lit share falls faster each day as the phase goes on. Roughly, counting from full moon:

- 1 day after: about 99% lit, rising about an hour after sunset.
- 2 days after: about 96% lit.
- 3 days after: about 90% lit, rising two to three hours after sunset.
- 4 days after: about 83% lit.
- 5 days after: about 74% lit.
- 6 days after: about 65% lit.
- 7 days after: about 54% lit, rising close to midnight, just before last quarter.

Moonrise comes about 50 minutes later each night on average, but the gap changes with the season and your latitude, from under half an hour to more than an hour.

## Photographing a waning gibbous moon
A morning waning gibbous hanging over a landscape in daylight makes an easy, striking photo: the sky is blue, so the Moon and the ground can both be exposed properly in one frame. At night, expose for the Moon itself (a fast shutter speed, around 1/250 second at ISO 100 and f/8 is a good starting point) or it will turn into a white blob.`,
    faq: [
      {
        q: 'Does a waning gibbous come before or after full moon?',
        a: 'After. The order is full moon, waning gibbous, last quarter, waning crescent, then new moon.',
      },
      {
        q: 'Why can I see the Moon in the morning?',
        a: 'In the week after full moon the Moon sets after sunrise, so a waning gibbous moon is often still up in the west in daylight.',
      },
      {
        q: 'How much of the Moon is lit during a waning gibbous?',
        a: 'Between about 99% and 51%, falling each night from full moon toward the last-quarter half moon.',
      },
    ],
    tools: [
      { to: '/moon-phase-today', label: 'Moon phase today', why: 'Tonight’s phase and percentage lit' },
      { to: '/moonrise-moonset', label: 'Moonrise and moonset', why: 'When the Moon rises tonight where you are' },
      { to: '/moon-map-tonight', label: 'Moon map tonight', why: 'Craters along the terminator to look for' },
    ],
    sources: MOON_SOURCES,
    related: ['waxing-gibbous', 'waxing-vs-waning-moon', 'crescent-moon'],
    also: ['waning gibbous', 'waning gibbous moon', 'gibbous moon', 'moon after full moon'],
    topic: 'Moon',
    published: '2027-01-02',
    checked: '2027-01-02',
  },
  {
    slug: 'waxing-gibbous',
    title: 'Waxing gibbous moon: what it is and when to see it',
    h1: 'Waxing gibbous moon',
    description:
      'A waxing gibbous moon is more than half lit and growing, in the week before full moon. When it rises, how to recognize it, and what gibbous means.',
    answer:
      'A waxing gibbous moon is more than half lit and getting bigger each night. It is the phase in the week before full moon: it rises in the afternoon, is already up at sunset and lights the evening sky.',
    body: `## What "waxing gibbous" means
"Waxing" means growing and "gibbous" means more than half lit but not full, from the Latin word for a hump. A waxing gibbous moon sits between first quarter (the half moon) and full moon.

## When to see it
The phase lasts about a week. The Moon rises about 50 minutes later each day, so:

- Early in the phase it rises around midday or early afternoon and is high in the south at sunset.
- Late in the phase it rises just before sunset and stays up almost all night.
- It sets in the early hours of the morning.

This is the easiest phase of all to notice: it is bright, high in the evening, and often visible in the afternoon sky too.

## How to recognize it
From the Northern Hemisphere, a waxing gibbous moon is lit on the right with a shrinking dark edge on the left. In the Southern Hemisphere it is mirrored. An almost-full moon that is already up in the east in the late afternoon is waxing gibbous.

## Why it is a favorite for telescopes
Many people point a telescope at the full moon, but the view is flat because the sunlight strikes it head-on. A waxing gibbous moon keeps a terminator, the line between lunar day and night, and craters near it throw long shadows. Plato, Copernicus and the long mountain chains around the Sea of Rains look their best in this phase.

## The full moon is not quite when you think
A moon that looks full to the eye on the night before full moon is still technically waxing gibbous, at about 98 or 99% lit. Full moon is an exact moment, when the Moon is opposite the Sun in the sky.

## Day by day through the phase
Counting down to full moon, the lit share grows roughly like this:

- 7 days before: about 54% lit, just after first quarter, high in the south at sunset.
- 6 days before: about 65% lit.
- 5 days before: about 74% lit.
- 4 days before: about 83% lit.
- 3 days before: about 90% lit, rising in mid-afternoon.
- 2 days before: about 96% lit.
- 1 day before: about 99% lit, rising an hour or so before sunset.

On average the Moon rises about 50 minutes later each day, so a waxing gibbous is up a little longer after dark every evening.

## Photographing a waxing gibbous moon
The phase is ideal for photographing the Moon over a sunset: it is already up and bright while the sky is still colored. Expose for the Moon, around 1/250 second at ISO 100 and f/8, and take a second frame for the landscape if you want detail in both.`,
    faq: [
      {
        q: 'Does a waxing gibbous come before or after full moon?',
        a: 'Before. The order is new moon, waxing crescent, first quarter, waxing gibbous, then full moon.',
      },
      {
        q: 'Why is the Moon out during the day?',
        a: 'In the waxing gibbous phase the Moon rises in the afternoon, so it is often visible in daylight in the eastern or southern sky before the Sun sets.',
      },
      {
        q: 'What is a gibbous moon?',
        a: 'Any phase when more than half, but not all, of the Moon’s face is lit. It is waxing before full moon and waning after it.',
      },
    ],
    tools: [
      { to: '/moon-phase-today', label: 'Moon phase today', why: 'Tonight’s phase and percentage lit' },
      { to: '/full-moons', label: 'Full moon calendar', why: 'When the next full moon is, with its name' },
      { to: '/moon-map-tonight', label: 'Moon map tonight', why: 'Craters on the terminator to find with binoculars' },
    ],
    sources: MOON_SOURCES,
    related: ['waning-gibbous', 'waxing-vs-waning-moon', 'crescent-moon'],
    also: ['waxing gibbous', 'waxing gibbous moon', 'gibbous moon', 'gibbous', 'moon before full moon'],
    topic: 'Moon',
    published: '2027-01-02',
    checked: '2027-01-02',
  },
  {
    slug: 'waxing-vs-waning-moon',
    title: 'Waxing vs waning moon: how to tell in 5 seconds',
    h1: 'Waxing vs waning moon: how to tell in 5 seconds',
    description:
      'A waxing moon is growing toward full; a waning moon is shrinking toward new. A quick way to tell which is which from either hemisphere, and the 8 phases in order.',
    answer:
      'A waxing moon is growing toward full moon; a waning moon is shrinking toward new moon. From the Northern Hemisphere: lit on the right means waxing, lit on the left means waning. South of the equator it is the reverse.',
    body: `## The five-second rule
Look at which side of the Moon is bright.

- **Northern Hemisphere**: bright on the right, it is waxing (getting brighter). Bright on the left, it is waning.
- **Southern Hemisphere**: swap them. Bright on the left is waxing; bright on the right is waning.

A memory aid some people use in the north is "DOC": a waxing crescent curves like a D, the full moon is an O, and a waning crescent curves like a C. In the south, read it the other way round.

## The time-of-day rule
This one works anywhere on Earth. A Moon you see in the evening sky after sunset is waxing. A Moon you see in the morning sky, still up after sunrise, is waning. The full moon rises at sunset and sets at sunrise, so it is up all night.

## The eight phases in order
1. New moon: not visible, near the Sun in the sky.
2. Waxing crescent: a thin evening sliver.
3. First quarter: a half moon, high at sunset.
4. Waxing gibbous: more than half lit, growing.
5. Full moon: the whole face lit, up all night.
6. Waning gibbous: more than half lit, shrinking.
7. Last (third) quarter: a half moon, high at dawn.
8. Waning crescent: a thin morning sliver.

Then it starts again. The whole cycle takes about 29.5 days.

## Why the Moon waxes and wanes
The Moon makes no light of its own. The Sun always lights the half facing it, and as the Moon orbits Earth we see different amounts of that lit half. When the Moon is moving out from between Earth and the Sun, we see more of the lit side each night: waxing. After full moon, as it heads back toward the Sun's side of the sky, we see less: waning.

## Common mix-ups
- **Half moons**: a first-quarter moon (waxing) is lit on the right and high in the south at sunset; a last-quarter moon (waning) is lit on the left and high in the south at dawn, from the Northern Hemisphere.
- **A daytime moon** can be either. An afternoon moon in the eastern sky is waxing; a morning moon in the western sky is waning.
- **"Quarter" means a half moon.** The name refers to the Moon being a quarter of the way around its orbit, not to a quarter of it being lit.

## Why the rule flips south of the equator
People in the Southern Hemisphere see the Moon upside down compared with people in the north, because they face north to see it while northerners face south. The same lit edge that is on the right for someone in New York is on the left for someone in Sydney. Near the equator the Moon's lit edge points up or down instead, so the time-of-day rule is the reliable one there.`,
    faq: [
      {
        q: 'Is the Moon waxing or waning tonight?',
        a: 'Check the Moon phase today page for your exact phase and percentage lit. As a rule of thumb, if the Moon is in the evening sky it is waxing; if it is in the morning sky it is waning.',
      },
      {
        q: 'What does waxing mean?',
        a: 'Growing. It comes from an Old English word meaning to increase. Waning means decreasing.',
      },
      {
        q: 'How long is the Moon waxing?',
        a: 'About two weeks, from new moon to full moon. It then wanes for about two weeks back to new moon.',
      },
    ],
    tools: [
      { to: '/moon-phase-today', label: 'Moon phase today', why: 'Whether the Moon is waxing or waning tonight' },
      { to: '/moon-calendar', label: 'Moon calendar', why: 'Every phase this month at a glance' },
      { to: '/moon-phase-on-my-birthday', label: 'Moon phase on my birthday', why: 'What the Moon looked like the day you were born' },
    ],
    sources: MOON_SOURCES,
    related: ['crescent-moon', 'waxing-gibbous', 'waning-gibbous'],
    also: ['waxing moon', 'waning moon', 'waxing or waning', 'moon phases in order', 'eight moon phases', 'moon phases explained'],
    topic: 'Moon',
    published: '2027-01-02',
    checked: '2027-01-02',
  },
  {
    slug: 'orange-moon',
    title: 'Why is the Moon orange tonight?',
    h1: 'Why is the Moon orange tonight?',
    description:
      'An orange or red moon is caused by Earth’s air, not the Moon. Why it happens near the horizon, how smoke and dust make it stronger, and when a moon turns red.',
    answer:
      'The Moon looks orange when you see it low in the sky, because its light passes through much more air on the way to you. The air scatters away blue light and lets orange and red through, the same reason sunsets are orange.',
    body: `## The air is the filter
Moonlight is sunlight reflected off grey lunar rock. When the Moon is high, its light crosses a fairly thin slice of atmosphere and looks white. Near the horizon, the same light travels through many times more air. Air molecules scatter short blue wavelengths far more than long red ones, so by the time the light reaches you, much of the blue has been scattered out of the beam. What is left looks yellow, orange or even deep red.

That is why a rising or setting moon is orange and turns white as it climbs. It is also why the sky is blue: the scattered blue light is what fills the daytime sky.

## Smoke, dust and haze make it stronger
Particles in the air add to the effect. Wildfire smoke, desert dust, volcanic ash and city pollution can turn even a fairly high moon orange or red. When smoke is thick, a full moon can rise a dull blood red and stay that color for hours.

## Why it looks so big too
A moon on the horizon often looks huge as well as orange. That is the Moon illusion: your brain judges it against trees and buildings and sees it as larger. Measured in a photo, the horizon moon is actually very slightly smaller, because it is a little farther from you than when it is overhead.

## When the Moon turns red on purpose: a lunar eclipse
During a total lunar eclipse, Earth blocks direct sunlight from the Moon. The only light reaching it has passed through Earth's atmosphere, bent inward around the planet, with the blue filtered out. It is like all the world's sunrises and sunsets projected onto the Moon, and it turns a coppery red. That is the "blood moon".

## Harvest and hunter's moons
The full moons near the September equinox and in October rise at about the same time for several evenings in a row, close to sunset. People see them low and orange more often, which helps explain why the harvest moon is famous for its color.

## How to photograph an orange moon
1. Check the moonrise time for your place and find a spot with a low, clear eastern horizon.
2. Arrive a few minutes before moonrise: the color is deepest in the first 10 to 20 minutes.
3. Use a long lens or your phone's zoom and put a building, hill or tree in the frame for scale.
4. Expose for the Moon, not the dark sky, or it will turn white.`,
    faq: [
      {
        q: 'Is an orange moon a bad sign?',
        a: 'No. It is caused by Earth’s air, not by anything happening to the Moon. A very red moon can be a sign of smoke or dust in the air, so check air quality if you are sensitive to smoke.',
      },
      {
        q: 'What is a blood moon?',
        a: 'A popular name for the Moon during a total lunar eclipse, when it turns red because the only light reaching it has passed through Earth’s atmosphere.',
      },
      {
        q: 'Why does the Moon look bigger when it is orange?',
        a: 'Both happen when the Moon is near the horizon. The color is real and comes from the air; the large size is an illusion created by your brain.',
      },
    ],
    tools: [
      { to: '/moonrise-moonset', label: 'Moonrise and moonset', why: 'When the Moon rises low and orange where you are' },
      { to: '/eclipses', label: 'Eclipses', why: 'When the next total lunar eclipse turns the Moon red' },
      { to: '/air-quality', label: 'Air quality', why: 'Whether smoke is in the air tonight' },
    ],
    sources: [
      { label: 'NASA Space Place: why is the sky blue?', url: 'https://spaceplace.nasa.gov/blue-sky/' },
      { label: 'NASA: Moon phases and lunar eclipses', url: 'https://science.nasa.gov/moon/moon-phases/' },
      { label: 'NASA Goddard: what color is the Sun?', url: 'https://science.gsfc.nasa.gov/attic/eclipse2017.gsfc.nasa.gov/what-color-sun.html' },
    ],
    related: ['ring-around-the-moon', 'what-color-is-the-sun', 'waxing-vs-waning-moon'],
    also: ['orange moon', 'red moon', 'why is the moon orange tonight', 'why is the moon red', 'blood moon', 'moon illusion'],
    topic: 'Moon',
    published: '2027-01-02',
    checked: '2027-01-02',
  },
  {
    slug: 'ring-around-the-moon',
    title: 'Ring around the Moon: what it means',
    h1: 'Ring around the Moon: what it means',
    description:
      'A ring around the Moon is a 22° halo made by ice crystals in high, thin cloud. Why it is always the same size, whether it means rain is coming, and sun dogs.',
    answer:
      'A ring around the Moon is a halo made by moonlight bending through millions of tiny ice crystals in thin, high cloud. It is almost always the same size, about 22 degrees from the Moon, roughly the width of your hand held at arm’s length.',
    body: `## How the halo forms
Cirrostratus cloud, a thin milky veil 20,000 feet or more up, is made of ice crystals rather than water drops. Most of those crystals are six-sided, like tiny hexagonal pencils. Light passing through two of their faces bends, the way it does through a prism, and the smallest angle it can bend by is about 22 degrees. Light piles up at that angle, so you see a bright ring 22 degrees from the Moon with a darker sky inside it.

Because it depends on the shape of ice crystals, not on the Moon, the same halo appears around the Sun. It is actually more common around the Sun; we notice it more around a bright moon at night.

## Does a ring around the Moon mean rain?
Often, yes. The old saying "ring around the moon, rain or snow soon" has a real basis. Cirrostratus cloud often spreads ahead of a warm front, a day or two before the thicker clouds and steady rain or snow arrive. It is not a guarantee: a halo can also appear in cloud that thins out and brings nothing.

## Measuring it yourself
Stretch your arm out and spread your hand. With your thumb on the Moon, your little finger should reach the ring. That span is about 20 to 22 degrees for most adults.

## Colors, sun dogs and other halos
- The inner edge of a halo is often faintly red and the outer edge bluish.
- **Sun dogs** (and moon dogs, with a bright moon) are bright, colored patches on one or both sides of the Sun, just outside the 22° halo. Flat, plate-shaped ice crystals drifting level like falling leaves make them.
- A much rarer **46° halo** can appear twice as far out.
- A small, colored ring hugging the Moon closely is not a halo but a **corona**, made by water droplets rather than ice.

## When to look
Halos are most common with high cloud on a winter night, around a bright gibbous or full moon. Cover the Moon with your hand or a building to see the ring more clearly.

## Where and when halos are most common
Halos need high ice-crystal cloud, which can form in any season, because it is always below freezing five or more miles up. In the Arctic and Antarctic, and on very cold winter nights elsewhere, ice crystals drifting near the ground, called diamond dust, can make halos even in a clear sky.`,
    faq: [
      {
        q: 'Is a ring around the Moon rare?',
        a: 'No. 22° halos are among the most common optical effects in the sky. They are seen more around the Sun, but they only need thin, high cloud and a bright moon at night.',
      },
      {
        q: 'Why is the ring always the same size?',
        a: 'Because the angle is set by the shape of the ice crystals. Six-sided crystals bend light by at least about 22 degrees, so the ring appears at that distance from the Moon every time.',
      },
      {
        q: 'What are sun dogs?',
        a: 'Bright spots on either side of the Sun, about 22 degrees away, made by flat ice crystals floating level in high cloud. With a bright moon the same effect makes moon dogs.',
      },
      {
        q: 'What is the difference between a halo and a corona?',
        a: 'A halo is a large ring 22 degrees from the Moon made by ice crystals. A corona is a small colored glow right around the Moon made by water droplets in thinner, lower cloud.',
      },
    ],
    tools: [
      { to: '/cloud-types', label: 'Cloud types', why: 'Photos of cirrostratus, the cloud that makes halos' },
      { to: '/moon-phase-today', label: 'Moon phase today', why: 'How bright the Moon is tonight' },
      { to: '/alerts', label: 'Weather alerts', why: 'Whether a storm is on the way' },
    ],
    sources: [
      { label: 'Met Office: optical effects, haloes and sun dogs', url: 'https://weather.metoffice.gov.uk/learn-about/weather/optical-effects' },
      { label: 'Royal Meteorological Society: haloes and sun dogs', url: 'https://www.rmets.org/metmatters/haloes-and-sun-dogs' },
      { label: 'Bureau of Meteorology: explainer, what are halos?', url: 'https://media.bom.gov.au/social/blog/1917/explainer-what-are-halos' },
    ],
    related: ['orange-moon', 'what-color-is-the-sun', 'what-is-sleet'],
    also: ['ring around the moon', 'moon halo', 'halo around the moon', '22 degree halo', 'sun dogs', 'moon ring', 'halo around the sun'],
    topic: 'Moon',
    published: '2027-01-02',
    checked: '2027-01-02',
  },
];
