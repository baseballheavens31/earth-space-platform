import type { Faq } from './index';

export const TOOLS: Record<string, Faq[]> = {
  '/widgets': [
    {
      q: 'How do I add a widget to my website?',
      a: 'Copy the code under the widget you want and paste it into your page’s HTML where it should appear. In WordPress use a Custom HTML block; most site builders have an “embed” or “code” block that takes the same code.',
    },
    {
      q: 'Are the widgets really free?',
      a: 'Yes, with no sign-up and no key. The only request is that you keep the small link to Planetary Now at the bottom of each widget.',
    },
    {
      q: 'Can I show a different place?',
      a: 'Yes. The aurora, sunrise and eclipse widgets take the place from the code’s address (latitude, longitude and name). Choose another place on any page with a place picker before copying, or change those three values in the code yourself.',
    },
    {
      q: 'Do the widgets track my visitors?',
      a: 'No. They set no cookies and load no advertising or tracking code, so adding one does not change what your own privacy notice needs to say about tracking.',
    },
  ],
  '/place': [
    {
      q: 'What can I see for my place on this page?',
      a: 'Tonight’s aurora chance, the Moon, sunset and darkness, the next visible space station pass, earthquakes within 500 km in the past 30 days and natural events within 1,000 km. In the US it adds weather warnings, tides, river gauges and wildfires where they apply.',
    },
    {
      q: 'Can I save or share a place?',
      a: 'Yes. The address keeps the place you choose, so a bookmark or a shared link opens the same place. Save several and compare them side by side on My places.',
    },
    {
      q: 'Is this page a warning service?',
      a: 'No. It gathers public data from NOAA, USGS, NASA and others, which can arrive minutes late. For warnings and evacuation orders, follow your national weather service and local authorities.',
    },
  ],
  '/my-places': [
    {
      q: 'How do I save a place?',
      a: 'Choose a place in the place picker on any page, by city, with your location or by coordinates, then press the Save button next to its name. You can save up to 8 places.',
    },
    {
      q: 'Where are my saved places kept?',
      a: 'Only in this browser, in its local storage. There is no account and the site does not store them; another browser or device will not see them, and clearing site data removes them.',
    },
    {
      q: 'What does the default place do?',
      a: 'The first saved place is the default: pages opened without a place in their address show it. Move another place to the top with the arrow buttons to make it the default.',
    },
    {
      q: 'Why are there no official alerts for some places?',
      a: 'The alerts shown come from the US National Weather Service, which covers the US and its territories. Elsewhere, check your national weather service.',
    },
  ],
  '/for-teachers': [
    {
      q: 'Can I copy these lessons for my class?',
      a: 'Yes. The lesson text is free to use in classrooms: print it, paste it into a worksheet or share a lesson’s link with students. A mention of Planetary Now is appreciated. The data on the linked pages belongs to the agencies that publish it, credited on each page and on the [sources page](/methodology).',
    },
    {
      q: 'Do students need an account or an app?',
      a: 'No. There is nothing to sign up for or install, and no ads. The pages run in any up-to-date web browser on laptops, Chromebooks, tablets and phones. Students can choose a city from the list rather than share their location.',
    },
    {
      q: 'Why do the numbers my class sees differ from what I saw when planning?',
      a: 'Most pages show live data: earthquakes, buoy readings, air pressure and space station passes change by the hour, and sky positions change with the date. The lessons never quote a live number, so open the pages on the day and have students note the date and time of what they record.',
    },
    {
      q: 'Which standards do the lessons support?',
      a: 'Each lesson lists the Next Generation Science Standards performance expectations it can help with, by code (for example MS-ESS1-1 for Moon phases, eclipses and seasons), with a short description in our own words. Check the full wording and your own state’s standards before using a lesson for assessment.',
    },
    {
      q: 'Is the site safe to use for watching an eclipse with students?',
      a: 'The site tells you when and how much of the Sun is covered; it cannot make looking safe. Never look at the Sun without eclipse glasses or viewers that meet the ISO 12312-2 standard; a pinhole projector is a safe way for a whole class to watch.',
    },
  ],
  '/learn': [
    {
      q: 'Are these quizzes free?',
      a: 'Yes. Every quiz and explainer is free, with no sign-up. Your answers and score stay on the page: they are not saved or sent anywhere.',
    },
    {
      q: 'Where do the answers come from?',
      a: 'Each question is written for this site and checked against agency and research sources such as the USGS, NOAA, NASA and the Smithsonian. Every answer says why, and most link to the page here that goes deeper, often with live data for your place.',
    },
    {
      q: 'Can I use the quizzes in class?',
      a: 'Yes. Each quiz has its own link (the address changes when you pick one), so you can share it with a class. The [lesson plans for teachers](/for-teachers) build activities around the same pages.',
    },
  ],
  '/planetary-science': [
    {
      q: 'What is planetary science?',
      a: 'The study of planets, moons, asteroids, comets and the systems they form, including our own Earth. It draws on astronomy, geology, chemistry and atmospheric science, mostly using data from spacecraft and telescopes.',
    },
    {
      q: 'What is the largest planet?',
      a: 'Jupiter, about 11 times as wide as Earth and more than twice as massive as all the other planets combined. The smallest is Mercury.',
    },
    {
      q: 'Which planet is the hottest?',
      a: 'Venus, at about 464 °C on average, hotter than Mercury even though it is farther from the Sun, because its thick carbon dioxide atmosphere traps heat.',
    },
  ],
  '/planetary-mnemonic': [
    {
      q: 'What is the most common planet mnemonic?',
      a: '"My Very Educated Mother Just Served Us Nachos": Mercury, Venus, Earth, Mars, Jupiter, Saturn, Uranus, Neptune. Before Pluto was reclassified in 2006 the classic version ended "…Just Served Us Nine Pizzas".',
    },
    {
      q: 'Why is Pluto not a planet anymore?',
      a: 'In 2006 the International Astronomical Union defined a planet as a body that orbits the Sun, is round, and has cleared its orbit of other objects. Pluto shares its orbit with many Kuiper Belt objects, so it became a dwarf planet.',
    },
  ],
  '/astrophotography-calculator': [
    {
      q: 'What is the 500 rule?',
      a: 'Divide 500 by your lens’s focal length (times the crop factor) for the longest exposure in seconds before stars start to trail. With a 20 mm lens on a full-frame camera, 500 ÷ 20 = 25 seconds. It was made for film and is too generous for modern high-resolution sensors.',
    },
    {
      q: 'What is the NPF rule?',
      a: 'A stricter formula that also uses the sensor’s pixel size and the lens aperture, giving sharp stars on today’s cameras. It usually gives about half the 500-rule time.',
    },
    {
      q: 'Why do my stars still trail with the 500 rule?',
      a: 'The 500 rule lets a star drift the same number of pixels whatever the lens, about 6 on a 24-megapixel full-frame camera and more on higher-resolution sensors. That shows as short lines when you zoom in. The NPF rule allows for pixel size and keeps the drift to about half that.',
    },
  ],
  '/telescope-calculator': [
    {
      q: 'How do I work out telescope magnification?',
      a: 'Divide the telescope’s focal length by the eyepiece’s focal length. A 1,000 mm telescope with a 25 mm eyepiece magnifies 40 times.',
    },
    {
      q: 'What is the maximum useful magnification?',
      a: 'About twice the aperture in millimetres (50 times the aperture in inches), so about 200x for a 100 mm telescope. Beyond that the image gets dimmer and blurrier, and the air rarely allows more than about 250x anyway.',
    },
    {
      q: 'What does a Barlow lens do?',
      a: 'It multiplies the telescope’s focal length, by 2 for a 2× Barlow, so every eyepiece gives twice the power and half the field of view. It is a cheap way to double an eyepiece set, but it cannot raise the maximum useful power set by the aperture.',
    },
  ],
  '/fishing-times': [
    {
      q: 'What are solunar times?',
      a: 'Periods when fish and game are said to be most active, based on the Moon: major periods when the Moon is highest (overhead) and lowest (underfoot), and minor periods around moonrise and moonset. The theory comes from John Alden Knight in the 1920s; evidence for it is mixed, but many anglers use it.',
    },
    {
      q: 'What is the best time of day to fish?',
      a: 'Dawn and dusk are reliably good for most species, when light is low and many fish feed. Weather, water temperature and tides often matter more than the Moon.',
    },
  ],
  '/wildlife': [
    {
      q: 'What animals live near me?',
      a: 'The list shows species recorded near your place by observers on iNaturalist and other citizen science projects shared through GBIF, with photos. What you see depends on the season and on where people have looked.',
    },
    {
      q: 'How can I add my own sightings?',
      a: 'Upload a photo to iNaturalist; the community helps identify it and research-grade records are shared with scientists through GBIF.',
    },
    {
      q: 'What wildlife can I see near me this month?',
      a: 'Choose “This time of year” to count only records from the current calendar month in each of the last five years. Migrant birds, butterflies and wildflowers that are about now rise to the top.',
    },
  ],
  '/earth-from-space': [
    {
      q: 'How can I see a satellite image of my house?',
      a: 'Choose your place to see the latest daily image from NASA’s satellites. These show areas about 375 metres per pixel: good for clouds, smoke, snow and floods, but too coarse for buildings. Detailed images in map apps are older and come from commercial satellites and aircraft.',
    },
    {
      q: 'How often are new satellite images taken?',
      a: 'The VIIRS instruments on the NOAA-20 and NOAA-21 satellites photograph the whole planet every day, each crossing most places once around 1:30 p.m. local time. Clouds often hide the ground, so a clear view can take days.',
    },
  ],
  '/cloud-types': [
    {
      q: 'What are the main types of clouds?',
      a: 'Ten main types, by height: high clouds (cirrus, cirrocumulus, cirrostratus), middle clouds (altocumulus, altostratus), low clouds (nimbostratus, stratocumulus, stratus, cumulus) and cumulonimbus, the thunderstorm cloud that towers from near the ground to the top of the troposphere. The WMO files nimbostratus with the middle clouds, but its thick rain layer usually hangs low.',
    },
    {
      q: 'Which clouds mean rain?',
      a: 'Nimbostratus brings steady rain or snow; cumulonimbus brings showers, thunder and sometimes hail. Thickening cirrostratus and altostratus often mean rain within a day.',
    },
  ],
};
