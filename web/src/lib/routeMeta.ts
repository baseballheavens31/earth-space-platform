/** Static routes that get their own prerendered HTML, title and description (used by tools/prerender.ts). */
export interface RouteMeta {
  path: string;
  title: string;
  description: string;
  /** Page language when not English (sets <html lang> and hreflang). */
  lang?: 'es' | 'pt' | 'de' | 'fr';
  /** Canonical address when this page repeats another (e.g. /month shows the current month). */
  canonical?: string;
  /** A real place the page is about (city pages), for structured data. */
  place?: { name: string; lat: number; lon: number };
  /** Kept out of search and the sitemap even when indexing is on: the page only repeats another (e.g. a country with one city). */
  noindex?: boolean;
  /** Blog posts: dates for the BlogPosting structured data. */
  article?: { published: string; modified: string };
}

export const SITE_NAME = 'Planetary Now';

/**
 * The year that dated pages (meteor showers, full Moons, solstices) lead with: the year two weeks from now, so
 * pages built in late December already name the coming year. Pages are rebuilt on every deploy.
 */
export const Y = new Date(Date.now() + 14 * 86_400_000).getUTCFullYear();

/** The text of the browser tab and search result title. The site name is added only where it still fits. */
export function documentTitle(title: string): string {
  const full = `${title} | ${SITE_NAME}`;
  return full.length <= 65 ? full : title;
}

export const STATIC_ROUTES: RouteMeta[] = [
  {
    path: '/',
    title: "Earthquakes, aurora, storms and tonight's sky",
    description:
      'Live earthquakes, the aurora forecast, storm and flood warnings, and the Moon, planets and eclipses for your place, from NASA, NOAA and USGS data, in plain language.',
  },
  {
    path: '/earthquakes',
    title: 'Earthquakes today: live map of the latest quakes',
    description:
      'Every earthquake in the last day, week or month on a live map, from the U.S. Geological Survey: how strong, how deep, where, and whether it was felt.',
  },
  {
    path: '/aurora-forecast',
    title: 'Aurora forecast tonight and space weather now',
    description:
      "Will the northern lights be visible tonight? The Kp index now, NOAA's 3-day aurora and geomagnetic storm forecast, solar wind and a live view of the Sun.",
  },
  {
    path: '/sky-tonight',
    title: "What's in the sky tonight: planets you can see and the Moon",
    description:
      "Which planets you can see tonight from your place, when and where to look, the Moon's phase and moonrise, and sunset and twilight times.",
  },
  {
    path: '/place',
    title: 'Your place now: aurora, sky and hazards nearby',
    description:
      'One page for any place: aurora chances tonight, the next space station pass, the sky, and earthquakes, floods and fires nearby.',
  },
  {
    path: '/my-places',
    title: 'My places: all your saved places side by side',
    description:
      'Your saved places on one page: local time, sunrise and sunset, tonight’s sky and aurora chance, the weather, nearby earthquakes and alerts.',
    // Personal: it shows only what this browser saved, so there is nothing for search engines.
    noindex: true,
  },
  {
    path: '/meteor-showers',
    title: `Meteor showers ${Y}: dates, peaks and best times`,
    description: `The next meteor shower, when each ${Y} shower peaks, how bright the Moon will be, and the best hours to watch from your location.`,
  },
  {
    path: '/rocket-launch-schedule',
    title: 'Rocket launch schedule: upcoming launches',
    description:
      'The next 50 rocket launches worldwide with countdowns, windows and calendar reminders, filters by site, and which you can see from your place.',
  },
  {
    path: '/planets',
    title: 'Planets now: how far each one is from Earth today',
    description:
      'How far each planet is from Earth right now, how long its light takes to reach us, how bright it is, and its next best viewing date.',
  },
  {
    path: '/eclipses',
    title: 'Next solar and lunar eclipses: dates and times',
    description:
      'Every solar and lunar eclipse in the next five years, and what each looks like from your location: how much of the Sun is covered, totality and times.',
  },
  {
    path: '/tornado-warnings',
    title: 'Tornado warnings and storm reports today',
    description:
      "Tornado and severe thunderstorm watches and warnings in force across the US now, today's tornado, wind and hail reports on a map, and the EF scale explained.",
  },
  {
    path: '/hurricane-tracker',
    title: 'Hurricane tracker: active storms now',
    description:
      'Every hurricane and tropical storm the National Hurricane Center is tracking, with category, winds, movement, a map and the official advisory.',
  },
  {
    path: '/oceans',
    title: 'Buoy data near me: waves, wind and water temperature',
    description:
      'Wave height, wind and water temperature from the buoys nearest you, updated every 30 minutes, and the biggest waves reported right now.',
  },
  {
    path: '/drought',
    title: 'US drought map this week, by state',
    description:
      'How much of the US and each state is in drought this week, the two-year trend, and what D0 to D4 mean, from the U.S. Drought Monitor.',
  },
  {
    path: '/tsunamis',
    title: 'Tsunami warnings now: US alerts and bulletins',
    description:
      'Tsunami warnings in force, whether this week\u2019s big earthquakes caused a tsunami, the warning centre for every coast, and recent and deadliest tsunamis.',
  },
  {
    path: '/floods',
    title: 'River flooding now: US flood gauge map',
    description: 'Every US river, lake and coastal gauge in major, moderate or minor flood or near flood stage, on a map and by state.',
  },
  {
    path: '/air-quality',
    // No "AirNow" in the title: monitor readings show only once the AIRNOW_API_KEY Supabase secret is set, a
    // server secret the build cannot see. Until then the AQI is the CAMS model. Put AirNow back once it is live.
    title: 'US air quality today: AQI forecast, alerts and smoke map',
    description:
      'Air quality at your place now and for the next days, the best hours to be outside, US air alerts, a smoke and haze map, and what each AQI level means.',
  },
  {
    path: '/volcanoes',
    title: 'Volcano alert levels and eruptions now',
    description:
      "US volcanoes above normal alert level with nearby earthquakes, the volcanoes nearest you, this week's eruptions worldwide, and what levels mean.",
  },
  {
    path: '/wildlife',
    title: 'Wildlife near me: animals and plants seen nearby',
    description:
      'The birds, plants, insects and mammals people have recorded near your location in the last two years, with photos, from GBIF.',
  },
  {
    path: '/golden-hour',
    title: 'Golden hour today, blue hour and rainbow times',
    description:
      "Today's golden hour and blue hour for your location, when a rainbow can form, how long your shadow is now, and halos and sun dogs.",
  },
  {
    path: '/earth-from-space',
    title: 'Satellite images of any place, from the last week',
    description:
      'True-colour NASA satellite pictures of any place on Earth from the last week: clouds, snow, smoke, dust and flooding, with a guide to reading them.',
  },
  {
    path: '/climate',
    title: 'CO2 levels, global temperature and sea ice now',
    description:
      'Carbon dioxide at Mauna Loa since 1958, global temperature since 1850, and Arctic and Antarctic sea ice since 1978, from NOAA and NSIDC.',
  },
  {
    path: '/events',
    title: 'Wildfires, eruptions and storms active now',
    description:
      "Wildfires, erupting volcanoes, tropical storms and large icebergs active now around the world, from NASA's Earth Observatory Natural Event Tracker.",
  },
  {
    path: '/asteroids',
    title: 'Asteroids passing Earth: next close approaches',
    description:
      'Asteroids and comets passing close to Earth in the next 60 days, plus planetary defense: NASA\u2019s impact risk list with each object\u2019s odds and Torino rating.',
  },
  {
    path: '/iss-tracker',
    title: 'ISS tracker: live map and when to see it',
    description:
      "Where the ISS and China's Tiangong are now on a live map, when they pass over your location in the next ten days, which passes you can see, and reminders.",
  },
  {
    path: '/learn/magnitude',
    title: 'Earthquake magnitude explained, with a calculator',
    description:
      'Why a magnitude 7 earthquake releases about 32 times the energy of a magnitude 6, the Richter and moment magnitude scales, and a calculator.',
  },
  {
    path: '/starlink',
    title: 'Starlink satellites tonight: passes, trains, launches',
    description:
      'When the newest Starlink satellites pass over your location and where to look, the next Starlink launch, and how many Starlink satellites are in orbit.',
  },
  {
    path: '/el-nino',
    title: 'El Niño now: strength, forecast and what it means',
    description:
      "Is it El Niño or La Niña now? This week's Pacific temperature, NOAA's official status and forecast, every episode since 1950, and the usual effects on weather.",
  },
  {
    path: '/comets',
    title: 'Comets visible now: brightness and where to look',
    description:
      'The brightest comets right now with predicted brightness, the best time and direction to look from your location, and comets expected to brighten this year.',
  },
  {
    path: '/ring-of-fire',
    title: 'Ring of Fire: map of this month\u2019s quakes and volcanoes',
    description:
      'The Ring of Fire arc by arc: countries, volcanoes, largest quakes since 1900, and a live map of this month\u2019s earthquakes and this week\u2019s eruptions.',
  },
  {
    path: '/alerts',
    title: 'Aurora, earthquake and storm alerts for your place',
    description:
      'Free notifications on your phone or computer when the aurora may be visible from your place, a strong earthquake strikes nearby, or a US weather warning covers you.',
  },
  {
    path: '/cities',
    title: 'Sunrise, sunset and moon phase in 998 cities',
    description:
      'Sunrise and sunset, day length through the year, the Moon today and the next eclipses for the world’s biggest cities and every large US city.',
  },
  {
    path: '/weather',
    title: 'US weather forecast: NWS hourly, 7-day and warnings',
    description:
      'The National Weather Service forecast for your place: warnings, conditions now, 48 hours of rain, gusts and humidity, and seven days with rain totals.',
  },
  {
    path: '/uv-index',
    title: 'UV index today and this week, and how long until you burn',
    description:
      'The UV index at your place hour by hour today and for the next seven days, allowing for cloud and ozone, when to protect your skin, and time to burn.',
  },
  {
    path: '/stargazing-forecast',
    title: 'Stargazing forecast: the best night this week',
    description:
      'The best night and hours this week to see stars from anywhere, with hourly low, mid and high cloud, the Moon, dew on optics and true darkness.',
  },
  {
    path: '/sky-chart',
    title: 'Star chart: the night sky above you, at any time',
    description:
      'An interactive map of the whole sky above your place, with planets, the Moon, bright stars and constellations, for now or any time; point your phone to find them.',
  },
  {
    path: '/widgets',
    title: 'Free aurora, Moon, sky and earthquake widgets for your site',
    description:
      'Free widgets for your own website: aurora outlook, Moon phase, sunrise and sunset, the next eclipse and meteor shower, and today’s earthquakes. Copy and paste.',
  },
  {
    path: '/hurricane-history',
    title: 'Hurricane history near you: every storm since 1851',
    description:
      'Every tropical storm and hurricane that passed near your town since 1851 (Atlantic) and 1949 (eastern Pacific): how often, how strong, the latest and the worst.',
  },
  {
    path: '/spacecraft',
    title: 'Where is Voyager 1 now? Live spacecraft distances',
    description:
      'Live distance of Voyager 1 and 2, New Horizons, the Webb telescope, Parker Solar Probe and 11 more spacecraft from Earth and the Sun, and their signal times.',
  },
  {
    path: '/learn',
    // The counts are checked against data/quizzes.ts by quizzes.test.ts.
    title: 'Earth and space quizzes: 120+ questions, every answer explained',
    description:
      '12 free quizzes on earthquakes, volcanoes, weather, climate, oceans, the Moon, planets, stars and spaceflight, each answer explained and linked to learn more.',
  },
  {
    path: '/for-teachers',
    title: 'Earth and space science lesson plans with live data',
    description:
      'Free lessons for grades 3 to 12 built on live USGS, NOAA and NASA data: steps, questions and NGSS codes for earthquakes, weather, the Moon, planets and more.',
  },
  {
    path: '/es',
    lang: 'es',
    title: 'La Tierra y el espacio, en directo',
    description:
      'Terremotos de hoy, fase lunar, próximos eclipses, huracanes, lluvias de estrellas y auroras, con datos oficiales actualizados y explicados en español.',
  },
  {
    path: '/es/terremotos',
    lang: 'es',
    title: 'Terremotos hoy en el mundo: lista en directo',
    description:
      'Todos los terremotos de magnitud 4,5 o más de las últimas 24 horas y los últimos 7 días, con hora, lugar y profundidad, según el USGS.',
  },
  {
    path: '/es/luna',
    lang: 'es',
    title: 'Fase lunar hoy y calendario de lunas llenas',
    description:
      'Cómo está la Luna hoy, cuánto está iluminada y las fechas y horas de las lunas llenas de los próximos 12 meses, con superlunas y eclipses.',
  },
  {
    path: '/es/eclipses',
    lang: 'es',
    title: 'Próximos eclipses de Sol y de Luna',
    description:
      'Todos los eclipses solares y lunares de los próximos cinco años, con fecha y hora, dónde se verán y cómo mirarlos sin peligro.',
  },
  {
    path: '/es/huracanes',
    lang: 'es',
    title: 'Huracanes y tormentas tropicales activos hoy',
    description:
      'Los huracanes y tormentas tropicales que sigue el Centro Nacional de Huracanes en el Atlántico y el Pacífico: categoría, viento y movimiento.',
  },
  {
    path: '/pt',
    lang: 'pt',
    title: 'A Terra e o espaço, ao vivo',
    description:
      'Terremotos de hoje, fase da Lua, próximos eclipses, chuvas de meteoros e auroras, com dados oficiais e cálculos próprios explicados em português.',
  },
  {
    path: '/pt/eclipses',
    lang: 'pt',
    title: 'Próximos eclipses do Sol e da Lua: datas e horários',
    description:
      'Todos os eclipses solares e lunares dos próximos cinco anos, com data e horário, onde serão visíveis no Brasil e como observar com segurança.',
  },
  {
    path: '/de',
    lang: 'de',
    title: 'Erde und Weltraum, live',
    description:
      'Erdbeben heute, Mondphase, kommende Finsternisse, Sternschnuppen und Polarlicht, mit amtlichen Daten und eigenen Berechnungen auf Deutsch erklärt.',
  },
  {
    path: '/de/finsternisse',
    lang: 'de',
    title: 'Kommende Sonnen- und Mondfinsternisse: Termine und Uhrzeiten',
    description:
      'Alle Sonnen- und Mondfinsternisse der nächsten fünf Jahre mit Datum und Uhrzeit, wo sie zu sehen sind und wie man sie sicher beobachtet.',
  },
  {
    path: '/fr',
    lang: 'fr',
    title: 'La Terre et l’espace, en direct',
    description:
      'Séismes du jour, phase de la Lune, prochaines éclipses, étoiles filantes et aurores, avec des données officielles et nos calculs, expliqués en français.',
  },
  {
    path: '/fr/eclipses',
    lang: 'fr',
    title: 'Prochaines éclipses de Soleil et de Lune : dates et horaires',
    description:
      'Toutes les éclipses solaires et lunaires des cinq prochaines années, avec date et heure, où les voir et comment les observer sans danger.',
  },
  {
    path: '/es/lluvias-de-estrellas',
    lang: 'es',
    title: 'Lluvias de estrellas: calendario y cuándo verlas',
    description:
      'Cuándo llegan al máximo las Perseidas, las Gemínidas y las demás lluvias de estrellas, cuánto molestará la Luna y a qué hora mirar desde tu ciudad.',
  },
  {
    path: '/pt/chuvas-de-meteoros',
    lang: 'pt',
    title: 'Chuvas de meteoros: calendário e quando ver',
    description:
      'Quando as Perseidas, as Geminídeas e as outras chuvas de meteoros atingem o máximo, quanto a Lua vai atrapalhar e a que horas olhar da sua cidade.',
  },
  {
    path: '/de/sternschnuppen',
    lang: 'de',
    title: 'Sternschnuppen: Kalender der Meteorströme und beste Zeiten',
    description:
      'Wann Perseiden, Geminiden und die anderen Meteorströme ihr Maximum erreichen, wie stark der Mond stört und wann Sie von Ihrem Ort aus schauen sollten.',
  },
  {
    path: '/fr/etoiles-filantes',
    lang: 'fr',
    title: 'Étoiles filantes : calendrier des pluies et meilleures heures',
    description:
      'Quand les Perséides, les Géminides et les autres pluies d’étoiles filantes atteignent leur maximum, la gêne due à la Lune et l’heure où regarder chez vous.',
  },
  {
    path: '/pt/fases-da-lua',
    lang: 'pt',
    title: 'Fase da Lua hoje e próximas luas cheias',
    description:
      'Qual é a fase da Lua hoje, quanto ela está iluminada e as datas e horários das luas cheias dos próximos 12 meses, com superluas e eclipses lunares.',
  },
  {
    path: '/de/mondphasen',
    lang: 'de',
    title: 'Mondphase heute und nächste Vollmonde',
    description:
      'Welche Mondphase heute ist, wie viel vom Mond beleuchtet ist und wann die Vollmonde der nächsten 12 Monate sind, mit Supermonden und Mondfinsternissen.',
  },
  {
    path: '/fr/phases-de-la-lune',
    lang: 'fr',
    title: 'Phase de la Lune aujourd’hui et prochaines pleines lunes',
    description:
      'La phase de la Lune aujourd’hui, sa part éclairée, et les dates et heures des pleines lunes des 12 prochains mois, avec super-lunes et éclipses de Lune.',
  },
  {
    path: '/es/auroras',
    lang: 'es',
    title: 'Auroras hoy: probabilidad de verlas desde tu ubicación',
    description:
      'La probabilidad de ver auroras boreales o australes esta noche donde estás, según el modelo de la NOAA, y el índice Kp ahora y en los próximos tres días.',
  },
  {
    path: '/pt/auroras',
    lang: 'pt',
    title: 'Auroras hoje: chance de ver da sua localização',
    description:
      'A chance de ver auroras boreais ou austrais esta noite onde você está, pelo modelo da NOAA, e o índice Kp agora e nos próximos três dias.',
  },
  {
    path: '/de/polarlicht',
    lang: 'de',
    title: 'Polarlicht-Vorhersage: Chance für Ihren Ort heute',
    description:
      'Wie wahrscheinlich heute Nacht Polarlicht an Ihrem Ort ist, nach dem Modell der NOAA, und der Kp-Index jetzt und für die nächsten drei Tage.',
  },
  {
    path: '/fr/ouragans',
    lang: 'fr',
    title: 'Ouragans et tempêtes tropicales en cours aujourd’hui',
    description:
      'Les ouragans et tempêtes tropicales suivis par le NHC dans l’Atlantique et les Caraïbes : catégorie, vent et déplacement, pour les Antilles.',
  },
  {
    path: '/fr/aurores',
    lang: 'fr',
    title: 'Aurores boréales : probabilité ce soir chez vous',
    description:
      'La probabilité de voir une aurore boréale ou australe ce soir là où vous êtes, d’après le modèle de la NOAA, et l’indice Kp maintenant et sur trois jours.',
  },
  {
    path: '/pt/terremotos',
    lang: 'pt',
    title: 'Terremotos hoje no mundo: lista ao vivo',
    description:
      'Todos os terremotos de magnitude 4,5 ou mais das últimas 24 horas e dos últimos 7 dias, com horário, local e profundidade, segundo o USGS.',
  },
  {
    path: '/de/erdbeben',
    lang: 'de',
    title: 'Erdbeben heute weltweit: aktuelle Liste',
    description:
      'Alle Erdbeben der Stärke 4,5 oder mehr der letzten 24 Stunden und 7 Tage, mit Uhrzeit, Ort und Tiefe, nach Daten des US Geological Survey.',
  },
  {
    path: '/fr/seismes',
    lang: 'fr',
    title: 'Séismes aujourd’hui dans le monde : liste en direct',
    description:
      'Tous les séismes de magnitude 4,5 ou plus des dernières 24 heures et des 7 derniers jours, avec heure, lieu et profondeur, d’après l’USGS.',
  },
  {
    path: '/es/amanecer-y-atardecer',
    lang: 'es',
    title: 'Hora de salida y puesta del sol en tu ciudad',
    description:
      'A qué hora sale y se pone el sol cada día del mes en tu ciudad, por dónde sale, todos los crepúsculos, la duración del día y la luz de todo el año.',
  },
  {
    path: '/pt/nascer-e-por-do-sol',
    lang: 'pt',
    title: 'Horário do nascer e do pôr do sol na sua cidade',
    description:
      'Que horas o sol nasce e se põe em cada dia do mês na sua cidade, de que lado nasce, todos os crepúsculos, a duração do dia e a luz do ano inteiro.',
  },
  {
    path: '/de/sonnenaufgang',
    lang: 'de',
    title: 'Sonnenaufgang und Sonnenuntergang heute an Ihrem Ort',
    description:
      'Wann die Sonne an jedem Tag des Monats an Ihrem Ort auf- und untergeht, in welcher Richtung, mit allen Dämmerungen, Tageslänge und dem Tageslicht im Jahr.',
  },
  {
    path: '/fr/lever-et-coucher-du-soleil',
    lang: 'fr',
    title: 'Heure du lever et du coucher du soleil chez vous',
    description:
      'L’heure du lever et du coucher du soleil chaque jour du mois chez vous, sa direction, tous les crépuscules, la durée du jour et la lumière de l’année.',
  },
  {
    path: '/es/calendario-lunar',
    lang: 'es',
    title: 'Calendario lunar: fases de la Luna día a día',
    description:
      'El calendario lunar de cada mes con la fase de la Luna para cada día y la hora exacta de la luna nueva, llena y los cuartos en tu zona horaria.',
  },
  {
    path: '/pt/calendario-lunar',
    lang: 'pt',
    title: 'Calendário lunar: fases da Lua dia a dia',
    description:
      'O calendário lunar de cada mês com a fase da Lua em cada dia e o horário exato da lua nova, da lua cheia e dos quartos no seu fuso horário.',
  },
  {
    path: '/de/mondkalender',
    lang: 'de',
    title: 'Mondkalender: Mondphasen Tag für Tag',
    description:
      'Der Mondkalender für jeden Monat mit der Mondphase an jedem Tag und den genauen Zeiten von Neumond, Vollmond und den Vierteln in Ihrer Zeitzone.',
  },
  {
    path: '/fr/calendrier-lunaire',
    lang: 'fr',
    title: 'Calendrier lunaire : phases de la Lune jour par jour',
    description:
      'Le calendrier lunaire de chaque mois avec la phase de la Lune chaque jour et l’heure exacte de la nouvelle lune, de la pleine lune et des quartiers.',
  },
  {
    path: '/moon-calendar',
    title: 'Moon calendar: phase for every day of the month',
    description:
      'The Moon\u2019s phase on every day of the month, with exact times of new Moon, first quarter, full Moon and last quarter in your own time zone.',
  },
  {
    path: '/sunrise-sunset',
    title: 'What time is sunset? Sunrise, sunset and dusk times',
    description:
      'What time the sun sets and rises at your place, every day of the month, with dawn and dusk (civil, nautical and astronomical), day length and sunset direction.',
  },
  {
    path: '/night-sky',
    title: 'Night sky this month: planets, Moon and meteors',
    description:
      'What to see in the night sky this month from your place: planets after dark and before dawn, Moon phases and close passes, meteor showers and eclipses.',
  },
  {
    path: '/largest-earthquakes',
    title: 'Largest earthquakes in history: every magnitude 8+ since 1900',
    description:
      'The largest earthquakes ever recorded, live from the USGS catalogue: every magnitude 8+ since 1900, the newest, where they strike, and great quakes before 1900.',
  },
  {
    path: '/earthquakes-per-year',
    title: 'How many earthquakes per year? This year so far vs normal',
    description:
      'How many earthquakes of each size happen in a year, the USGS count so far this year and last year against normal, and magnitude 7s every year since 1900.',
  },
  {
    path: '/earthquake-history',
    title: 'Earthquake history near you: every big quake since 1900',
    description:
      'Every magnitude 5, 6 or 7+ earthquake near your place since 1900 from the USGS catalogue: how often they happen, the biggest, the closest and the latest.',
  },
  {
    path: '/wildfires',
    title: 'Wildfires near me: active US fire map and list',
    description:
      'Every active US wildfire with size and containment, the fires nearest you and which way they are, Red Flag warnings, a map and a filter by state.',
  },
  {
    path: '/avalanche',
    title: 'Avalanche danger today: forecast map for every US zone',
    description:
      'Today\u2019s avalanche danger, Low to Extreme, for every US backcountry forecast zone, on a map and by avalanche center, with what each level means.',
  },
  {
    path: '/river-levels',
    title: 'River levels near me: live USGS gauges',
    description:
      'Live water level and flow at the river and stream gauges nearest you, updated about every 15 minutes, with how each river changed over the past week.',
  },
  {
    path: '/sea-level',
    title: 'Sea level rise near me: the trend on every US coast',
    description:
      'How fast the sea is rising or falling at the tide gauge nearest you, from NOAA records going back up to a century, with a map of every US gauge.',
  },
  {
    path: '/tectonic-plates',
    title: 'Tectonic plates map: boundaries, types and speeds',
    description:
      'Map of all 52 tectonic plates and where they meet: pulling apart, pushing together or sliding past, how fast, and the plate under your feet.',
  },
  {
    path: '/ozone-layer',
    title: 'Ozone hole: size every year since 1979',
    description:
      'How big the Antarctic ozone hole has been each year since 1979 from NASA satellites, the record years, and why the ozone layer is slowly recovering.',
  },
  {
    path: '/radar',
    title: 'Weather radar near me: live US rain and storm radar',
    description:
      'Live rain, snow and storm radar for the US over the last hour, from the National Weather Service radar mosaic, with a loop you can pause and step through.',
  },
  {
    path: '/people-in-space',
    title: 'How many people are in space right now?',
    description:
      'Everyone in orbit right now by space station, with their role, agency and days on this flight, career time in space and the next crewed launch.',
  },
  {
    path: '/elevation',
    title: 'Elevation: how high above sea level am I?',
    description:
      'Height above sea level for any spot in the world, from USGS data in the US and a satellite terrain model elsewhere, and what it means for air and boiling water.',
  },
  {
    path: '/sea-level-rise-map',
    title: 'Sea level rise map: 1 to 10 feet on the US coast',
    description:
      'See which US coastal land would flood at high tide with 1 to 10 feet of sea level rise, from NOAA data, with what NOAA expects by 2050 and 2100.',
  },
  {
    path: '/frost-dates',
    title: 'Frost dates near me: last spring and first fall frost',
    description:
      'Last spring and first fall frost for your place, the chance of frost after any date, a vegetable planting calendar and frost in the forecast.',
  },
  {
    path: '/hardiness-zone',
    title: 'What is my plant hardiness zone? 2023 USDA map',
    description:
      'Your USDA hardiness zone from the 2023 map by place or ZIP code, or estimated anywhere in the world, with the coldest night and what grows there.',
  },
  {
    path: '/seismograph',
    title: 'Live seismograph near me: the last hour of ground motion',
    description:
      'The last hour or 24 hours of ground motion at the nearest live seismic station, from EarthScope, with each earthquake marked where its waves arrive.',
  },
  {
    path: '/did-you-feel-it',
    title: 'Did you feel that earthquake? Felt reports near you',
    description:
      'The newest quake recorded near you, and those people felt in the last 30 days from USGS "Did You Feel It?" reports: how strong the shaking was, and how to report.',
  },
  {
    path: '/earthquake-size-comparer',
    title: 'Earthquake size comparer: how much bigger is one quake?',
    description:
      'Compare any two earthquakes or type any magnitude: how many times the energy, shaking and fault length, in Hiroshima bombs, and how often each size happens.',
  },
  {
    path: '/ocean-buoys',
    title: 'Ocean buoys near me: waves, wind and water temperature',
    description:
      'Live wave height, period, wind, water temperature and pressure from the NOAA buoys nearest you, plus the biggest waves reported anywhere now.',
  },
  {
    path: '/great-lakes-water-levels',
    title: 'Great Lakes water levels now vs normal',
    description:
      "This month's level on Lakes Superior, Michigan-Huron, Erie and Ontario against the 1991-2020 average, a year ago, and the highs and lows since 1991.",
  },
  {
    path: '/coral-bleaching',
    title: 'Coral bleaching alerts today: reef heat stress',
    description:
      'Which coral reefs are hot enough to bleach today, from NOAA Coral Reef Watch satellites: alert levels 1 to 5, water temperature and heating weeks.',
  },
  {
    path: '/rainfall-totals',
    title: 'Rainfall totals near me: this week, month and year vs normal',
    description:
      'Rain at the nearest NOAA station: latest day, 7 and 30 days, this year, last year and each month vs the 1991-2020 normal, plus other gauges nearby.',
  },
  {
    path: '/snowfall-totals',
    title: 'Snowfall totals near me: this winter vs normal',
    description:
      'Snow on the ground and fallen this winter at the nearest NOAA station: last 1 to 30 days, each month vs the 1991-2020 normal, last winter, nearby reports.',
  },
  {
    path: '/heat-risk',
    title: 'Heat risk forecast near me: NWS HeatRisk for 7 days',
    description:
      'The National Weather Service HeatRisk for the next seven days where you are, from 0 to 4, with who is at risk at each level and what to do.',
  },
  {
    path: '/drought-outlook',
    title: 'Drought outlook near me: next month and next 3 months',
    description:
      "Whether drought is expected to develop, persist, ease or end where you are, from NOAA's Climate Prediction Center monthly and seasonal outlooks.",
  },
  {
    path: '/planetary-positions',
    title: 'Planetary positions today: where the planets are now',
    description:
      'Where every planet is today: its constellation, sky coordinates, rise and set times for your place, distance, and a live map of the solar system.',
  },
  {
    path: '/planet-weight-age',
    title: 'Your weight and age on other planets: calculator',
    description:
      'What you would weigh on the Moon, Mars, the Sun and every planet, how high you could jump, your age in each planet\u2019s years and your next birthday there.',
  },
  {
    path: '/light-travel-time',
    title: 'How long does light take from the Sun, Moon and planets?',
    description:
      'How long light and radio take from the Moon, the Sun and every planet today or on any date, closest and farthest times, and light from stars and galaxies.',
  },
  {
    path: '/how-long-to-get-to-mars',
    title: 'How long does it take to get to Mars? Travel time today',
    description:
      'About 7 months: the next Mars launch windows from the real orbits, today\u2019s distance at everyday speeds, and the flight time of every mission that got there.',
  },
  {
    path: '/escape-velocity-calculator',
    title: 'Escape velocity calculator: Earth, Moon, planets, any mass',
    description:
      'Escape velocity of Earth (11.2 km/s), the Moon, the Sun and every planet, or any mass and radius, at any height, with orbit speed, orbit time and gravity.',
  },
  {
    path: '/cosmic-timeline',
    title: 'Cosmic timeline: the history of the universe in one year',
    description:
      'The universe\u2019s 13.8 billion years squeezed into one calendar year, from the Big Bang to the Moon landing, with a date converter and your life in cosmic seconds.',
  },
  {
    path: '/sun-today',
    title: 'The Sun today: live images in six ultraviolet colours',
    description:
      'The Sun right now in six wavelengths of ultraviolet light from NOAA\u2019s GOES satellite, what each shows, and today\u2019s solar flares from its X-ray sensor.',
  },
  {
    path: '/solar-cycle',
    title: 'Solar cycle 25 tracker: sunspot number and forecast',
    description:
      'This month\u2019s sunspot number, whether solar maximum has passed, Cycle 25 against cycles 21 to 24, radio flux and NOAA\u2019s forecast.',
  },
  {
    path: '/planetary-science',
    title: 'Planetary science: the planets, the Sun and small worlds, live',
    description: 'Which planets are up tonight, the next planet parade, the eight planets compared side by side, and every planetary page on the site in one place.',
  },  {
    path: '/planetary-nebula',
    title: 'Planetary nebulae: what they are and the best ones to see',
    description: 'What a planetary nebula is and why it has nothing to do with planets, the 13 best ones for small telescopes, and which are up tonight from your place.',
  },  {
    path: '/deep-sky-tonight',
    title: 'Deep-sky objects to see tonight: the Messier list for your sky',
    description:
      'Which of the 110 Messier galaxies, star clusters and nebulae are well placed in your dark sky tonight or any night, when and where to look, and what gear you need.',
  },
  {
    path: '/bright-satellites',
    title: 'Bright satellites to see tonight, including Hubble',
    description:
      'Visible passes in the next 24 hours or 3 days of the brightest satellites, including the Hubble Space Telescope and old rocket stages, for where you are.',
  },
  {
    path: '/astrophotography-calculator',
    title: '500 rule and NPF rule calculator for star photos',
    description:
      'The longest exposure for sharp stars without a tracker, from your sensor, lens and aperture, by the 500 rule and the more accurate NPF rule.',
  },
  {
    path: '/magnetic-declination',
    title: 'Magnetic declination near me: compass vs true north',
    description:
      'How far a compass points from true north where you are, from the World Magnetic Model 2025, how fast it is changing and how to correct a bearing.',
  },
  {
    path: '/shadow-length',
    title: 'Shadow length calculator: how long is my shadow now?',
    description:
      'The length and direction of the shadow cast by a person, pole or tree where you are, at any time on any date, hour by hour, and a height from a shadow.',
  },
  {
    path: '/sun-path',
    title: 'Sun path chart and solar panel angle for your location',
    description:
      'Where the Sun rises, how high it climbs and where it sets through the year at your location, with the best tilt for solar panels.',
  },
  {
    path: '/rocks-under-me',
    title: 'What rocks are under me? Bedrock geology at your location',
    description:
      'The bedrock beneath your feet, what it is made of and how old it is, from the Macrostrat geologic map compiled from state and national maps.',
  },
  {
    path: '/fossils-near-me',
    title: 'Fossils near me: sites to visit and what lived here',
    description:
      'Public fossil sites near you with their collecting rules, and the fossils recorded within about 35 miles: the kinds of life, their ages, the nearest finds.',
  },
  {
    path: '/where-does-my-rain-go',
    title: 'Where does my rain go? Trace your water to the sea',
    description:
      'Follow a raindrop from where you are down the US river network to the sea: the rivers it passes through and how far it travels.',
  },
  {
    path: '/weather-records-today',
    title: 'Weather records for today\u2019s date near me',
    description:
      'Record high, low, rain and snow for today\u2019s date or any date at the nearest long-running NOAA station, how often it rains or snows, and the last 10 years.',
  },
  {
    path: '/climate-normals',
    title: 'Climate normals by month near me (1991\u20132020)',
    description:
      'The typical high, low, rain and snow for every month: NOAA\u2019s official 1991\u20132020 normals at the nearest US station, and 1991\u20132020 averages anywhere else.',
  },
  {
    path: '/this-year-vs-normal',
    title: 'This year vs normal: temperature and rain near me',
    description:
      'Month by month, how much warmer or wetter this year has been at the nearest weather station than the 1991\u20132020 normals, and where it ranks on record.',
  },
  {
    path: '/moon-phase-on-my-birthday',
    title: 'What was the Moon phase on my birthday?',
    description:
      'The Moon\u2019s phase on any date from 1700 to 2200, how much was lit, the nearest full and new Moon, and the Moon on your next ten birthdays.',
  },
  {
    path: '/earthquake-risk',
    title: 'Earthquake risk where I live: hazard and history',
    description:
      'How strong the ground could shake where you are, the chance of a big earthquake nearby in 30 years, the last month of quakes, and the largest since 1900.',
  },
  {
    path: '/disaster-declarations',
    title: 'Disasters declared in my county since 1953',
    description:
      'Every federal disaster and emergency declaration that has covered your county, from FEMA: what happened, when, the help approved and whether you can still apply.',
  },
  {
    path: '/barometric-pressure',
    title: 'Barometric pressure near me: last 48 hours and 3-day outlook',
    description:
      'Air pressure now for any place, whether it is rising or falling, the last two days and the next three on one chart, and what the changes mean.',
  },
  {
    path: '/wet-bulb-temperature',
    title: 'Wet bulb temperature: calculator and forecast near me',
    description:
      'Work out the wet bulb temperature from heat and humidity, see it now and for 48 hours where you are, with a chart and what 31 °C and 35 °C mean for the body.',
  },
  {
    path: '/growing-degree-days',
    title: 'Growing degree days near me: GDD calculator and totals',
    description:
      'Growing degree days since any date at the nearest NOAA station, against last year and the 1991–2020 normal, for corn (86/50), wheat and other crops.',
  },
  {
    path: '/dew-point',
    title: 'Humidity and dew point near me: how muggy will it feel?',
    description:
      'The dew point and relative humidity now for any place, what they feel like, and the comfort forecast for the next two days.',
  },
  {
    path: '/wind-forecast',
    title: 'Wind forecast near me: speed, gusts and direction by hour',
    description:
      'Hour-by-hour wind speed, gusts and direction for the next two days for any place, with the windiest time and what each wind speed feels like.',
  },
  {
    path: '/fog-visibility',
    title: 'Fog and visibility near me: now and the next 48 hours',
    description:
      'How far you can see right now and when fog is expected over the next two days, for any place, with what each level of visibility means.',
  },
  {
    path: '/planet-conjunctions',
    title: 'Planet conjunctions calendar: when planets meet in the sky',
    description:
      'When two planets, or the Moon and a planet, pass close together in the next two years: how close, morning or evening sky, and when and where to look from your place.',
  },  {
    path: '/planetary-alignment',
    title: `Planetary alignment ${Y}: next planet parade dates`,
    description: 'Every planet parade in the next three years for your place: which planets line up, what time and where to look, and which need binoculars.',
  },  {
    path: '/planetary-k-index',
    title: 'Kp index now: geomagnetic storm levels and 3-day forecast',
    description: 'The latest Kp from NOAA with its geomagnetic storm level (G1 to G5), every 3-hour value for the past week, the 3-day forecast and the Kp you need to see aurora.',
  },  {
    path: '/planetary-mnemonic',
    title: 'Planetary mnemonic: remember the planets in order',
    description: 'My Very Educated Mother Just Served Us Nachos and other planet mnemonics, the planet behind each word, a maker for your own, and a quick quiz.',
  },


  {
    path: '/retrograde',
    title: 'Retrograde meaning: planet retrograde dates and why',
    description:
      'Every planet\u2019s retrograde dates for the next two years to the minute, how far each slides back, a checker for any date, and why it happens. Astronomy, not astrology.',
  },
  {
    path: '/milky-way-calendar',
    title: 'Milky Way calendar: best nights to see the galactic core',
    description:
      'The nights over the next year when the Milky Way\u2019s core is up in a moonless dark sky where you are: the season, best nights each month, what time and where to look.',
  },
  {
    path: '/moon-distance',
    title: 'How far away is the Moon right now? Distance and supermoons',
    description:
      'The Moon\u2019s distance from Earth this minute and on any date you pick, the next perigee and apogee, the closest of the year, and which full moons are supermoons.',
  },
  {
    path: '/earth-sun-distance',
    title: 'How far is the Sun from Earth today? Perihelion and aphelion',
    description:
      'The Sun\u2019s distance from Earth this minute and on any date, every perihelion and aphelion for ten years in your time zone, and why closest is not summer.',
  },
  {
    path: '/zodiac-constellation-dates',
    title: 'Zodiac constellation dates: which one is the Sun in today?',
    description:
      'The constellation the Sun is in today and the real dates it enters all 13 along its path, Ophiuchus included, against the sign dates, with a birthday checker.',
  },
  {
    path: '/sunrise-on-other-planets',
    title: 'What does sunrise look like on other planets?',
    description:
      'How big and bright the Sun looks from each planet and the Moon, how long sunrise takes, which way it rises, day length and the colour of the sky.',
  },
  {
    path: '/telescope-calculator',
    title: 'Telescope calculator: magnification, field of view and limits',
    description:
      'Magnification, true field of view, exit pupil, faintest stars and finest detail for your telescope, eyepieces and Barlow, with what each eyepiece is good for.',
  },
  {
    path: '/asteroid-impact-calculator',
    title: 'Asteroid impact calculator: energy and crater size',
    description:
      'Pick an asteroid\u2019s size, speed and type to see its energy, air burst or crater, the quake, how far the blast reaches and how often such impacts happen.',
  },
  {
    path: '/day-night-map',
    title: 'Day and night world map: where the Sun is up right now',
    description:
      'A live world map of day, twilight and night right now or at any date and time, the point where the Sun is overhead, and day or night in world cities.',
  },
  {
    path: '/fishing-times',
    title: 'Solunar fishing and hunting times for the week',
    description:
      'The traditional best times to fish and hunt today and for the next week, from when the Moon is overhead, underfoot, rising and setting where you are.',
  },
  {
    path: '/earth-layers',
    title: 'Earth\u2019s layers: crust, mantle and core explained',
    description:
      'An interactive cross-section of the Earth: how deep, hot and thick each layer is, what it is made of, and how we know without digging.',
  },
  {
    path: '/volcano-vei',
    title: 'Volcanic Explosivity Index (VEI): eruption sizes compared',
    description:
      'The 0 to 8 scale for volcanic eruptions: how much rock and ash each level throws out, how high the column rises, and famous examples.',
  },
  {
    path: '/cloud-types',
    title: 'Cloud types with photos: cirrus, cumulus and 8 more',
    description:
      'Photos of the ten main cloud types, from cirrus to cumulonimbus: how high each floats, how to recognize it and what weather it brings, with a quick quiz.',
  },
  {
    path: '/water-cycle',
    title: 'The water cycle explained: where Earth\u2019s water goes',
    description:
      'Where Earth\u2019s water is stored, how it moves through evaporation, clouds, rain and rivers, and how little of it is usable fresh water.',
  },
  {
    path: '/carbon-cycle',
    title: 'The carbon cycle explained: where our CO\u2082 goes',
    description:
      'How much carbon the air, oceans, plants, soils and rocks hold, how it flows between them, and where the carbon from fossil fuels ends up.',
  },
  {
    path: '/leap-seconds',
    title: 'Leap seconds and Earth\u2019s rotation: why they are ending',
    description:
      'Every leap second since 1972 with TAI and GPS offsets, live atomic and GPS clocks, why Earth\u2019s day varies, and the 2026 vote ending leap seconds in 2027.',
  },
  {
    path: '/constellations',
    title: 'All 88 constellations: when and where to see each one',
    description:
      'Every IAU constellation with its brightest stars, the best month to see it in the evening and how far north or south it can be seen.',
  },
  {
    path: '/brightest-stars',
    title: 'The brightest stars in the night sky, ranked',
    description:
      'The 25 brightest stars you can see, ranked: how bright, what colour, how far away, how to find each one and whether it is up tonight from your place.',
  },
  {
    path: '/nearest-stars',
    title: 'The nearest stars to the Sun: map and list',
    description:
      'All 27 star systems within 13 light years: a map and a table of how far, how bright and in which constellation each is, and which you can see from your place.',
  },
  {
    path: '/night-sky-on-my-birthday',
    title: 'The night sky on your birthday: planets, Moon and stars',
    description:
      'The sky on any night from 1800 to 2100 where you choose: the Moon, the planets up, the constellation behind the Sun and the stars overhead, with a star chart.',
  },
  {
    path: '/past-eclipses',
    title: 'Past eclipses seen from my city since 1950',
    description:
      'Every solar eclipse that reached your location and every lunar eclipse seen from it since 1950, with local times and how much of the Sun was covered.',
  },
  {
    path: '/moon-landing-sites',
    title: 'Moon landing sites map: Apollo and every lander',
    description:
      'Where every Apollo crew and robotic lander from Luna 9 to IM-2 touched down on the Moon, with day or night at each site now and its next sunrise.',
  },
  {
    path: '/satellite-catalog',
    title: 'Satellite catalog search: look up any object in orbit',
    description:
      'Search every tracked object in orbit by name, number or launch: owner, launch date, orbit and whether it is still up, from the US Space Force catalog.',
  },
  {
    path: '/mars-rover-photos',
    title: 'Latest Mars rover photos from Perseverance and Curiosity',
    description:
      'The newest raw pictures from NASA\u2019s Perseverance and Curiosity rovers, by camera, plus what sol it is on Mars today and a sol to date converter.',
  },
  {
    path: '/radio-blackout',
    title: 'Radio blackout and GPS impact from solar flares right now',
    description:
      'Whether a solar flare is causing a radio blackout now, its R1 to R5 level, which shortwave bands are absorbed at your place, the absorption map and recent flares.',
  },
  {
    path: '/moon-map-tonight',
    title: 'Moon map tonight: craters and seas to see on the terminator',
    description:
      'Which seas and craters are sunlit on the Moon tonight or any night you pick, which sit on the terminator where shadows are long, and the week ahead.',
  },
  {
    path: '/light-pollution',
    title: 'Light pollution near me: how dark is my sky?',
    description:
      'How much light pollution there is where you are, from NASA\u2019s night images, and how far to the nearest rural and truly dark sky, with the direction.',
  },
  {
    path: '/tornado-history',
    title: 'Tornado history near me: every tornado since 1950',
    description:
      'Every tornado NOAA has recorded within 10, 25 or 50 miles of a US place since 1950, with tracks on a map, ratings, deaths and injuries, and the months they happen.',
  },
  {
    path: '/methane',
    title: 'Methane in the atmosphere: the global record from NOAA',
    description:
      'Global methane in the air now, how fast it is rising each year, and why it matters for warming, from NOAA\u2019s worldwide air sampling since 1983.',
  },
  {
    path: '/iss-transits',
    title: 'ISS transits of the Sun and Moon near me',
    description:
      'When the ISS or Tiangong will cross in front of the Sun or the Moon in the next week, where to stand to see it and the cloud forecast, from the latest orbits.',
  },
  {
    path: '/hail-history',
    title: 'Hail history near me: hail reports since 1955',
    description:
      'Every hail report NOAA has logged within 5, 10 or 25 miles of a US place since 1955: each hail day by date, the biggest stones and the months hail comes.',
  },
  {
    path: '/webb-images',
    title: 'Latest James Webb Space Telescope images',
    description:
      'The newest James Webb Space Telescope pictures from ESA/Webb, which instrument took each, and how far Webb is from Earth right now.',
  },
  {
    path: '/hurricane-seasons',
    title: 'Hurricane seasons compared: any season vs the average',
    description:
      'How any Atlantic or Eastern Pacific hurricane season compares with the 1991\u20132020 average or another year, and every season ranked by storms and energy (ACE).',
  },
  {
    path: '/fireballs',
    title: 'Fireballs: big meteors seen by US government sensors',
    description:
      'Bright fireballs seen by US government sensors since 1988: the ones nearest you, every report by year, and how high, fast and powerful each explosion was.',
  },
  {
    path: '/greenland-melt',
    title: 'Greenland ice sheet melt: this year against the average',
    description:
      'How much of the Greenland ice sheet is melting at the surface each day from April to October, against 2012\u2019s record and the 1981\u20132010 median, from NSIDC.',
  },
  {
    path: '/exoplanets',
    title: 'Exoplanets: every confirmed planet beyond the Solar System',
    description:
      'Every planet found around other stars: how many, how they were found, the nearest, the planetary systems with the most planets and the rocky, temperate few.',
  },
  {
    path: '/gravitational-waves',
    title: 'Gravitational waves: the latest LIGO, Virgo and KAGRA alerts',
    description:
      'Public LIGO, Virgo and KAGRA alerts: when black holes or neutron stars merged, how sure scientists are, alerts per month and how many have been detected.',
  },
  {
    path: '/launch-history',
    title: 'Recent rocket launches worldwide and how they went',
    description:
      'The last 100 orbital launches worldwide, with this year\u2019s total, success rates by rocket and company, and filters by country, company and outcome.',
  },
  {
    path: '/space-junk',
    title: 'Space junk: how many objects are in orbit around Earth',
    description:
      'How many tracked objects circle Earth today: working and dead satellites, rocket stages and debris, by orbit and owner, plus the millions too small to track.',
  },
  {
    path: '/dark-sky-places',
    title: 'Dark sky places near me: certified parks and reserves',
    description:
      'The nearest certified International Dark Sky Places to you: dark sky parks, reserves, sanctuaries and communities, with distances, directions and a world map.',
  },
  {
    path: '/global-temperature',
    title: 'Global temperature: how warm is the world this year?',
    description:
      'How much warmer the whole planet is this year than before the industrial age, month by month since 1850, with the warmest years on record, from NOAA.',
  },
  {
    path: '/yellowstone',
    title: 'Yellowstone volcano today: alert level and earthquakes',
    description:
      'The Yellowstone volcano alert level, every earthquake under the park in the last 30 days on a map, and Old Faithful basics, from the USGS and the Park Service.',
  },
  {
    path: '/snow-depth',
    title: 'Snow depth near me: how much snow is on the ground',
    description:
      'How deep the snow is on the ground near you and how much water it holds, with a national snow depth map, from NOAA\u2019s daily snow analysis (SNODAS).',
  },
  {
    path: '/smoke-forecast',
    title: 'Wildfire smoke forecast near me: the next 48 hours',
    description:
      'How much wildfire smoke NOAA expects at ground level near you, hour by hour for two days, with a smoke map and what the levels mean for your health.',
  },
  {
    path: '/seasons',
    title: `Solstices and equinoxes ${Y}: dates, times, day length`,
    description: `When the ${Y} solstices and equinoxes happen in your time zone, which season you are in, how the daylight is changing and how long each day is.`,
  },
  {
    path: '/astronomy-calendar',
    title: `Astronomy calendar ${Y}: every sky event, in your time zone`,
    description: `Every astronomy event of ${Y} in date order: full and new moons, meteor showers, eclipses, equinoxes, oppositions and conjunctions, with calendar files.`,
  },
  {
    path: '/full-moons',
    title: `Full moon calendar ${Y}: dates, names, supermoons`,
    description: `Every full moon of the next year with the date and time where you are, its traditional name, how close it comes (supermoons), and Blue Moons.`,
  },
  {
    path: '/coverage',
    title: 'What is covered today',
    description: 'The honest status of all 20 planned science divisions: what is live, what is partly live and what is planned.',
    // An internal status list (final audit, score 2): useful from /about, but nothing anyone searches for.
    noindex: true,
  },
  {
    path: '/about',
    title: 'About this site',
    description:
      'An independent, free site with live Earth and space data in plain language: what it covers, where the data comes from and how it is made.',
  },
  {
    path: '/privacy',
    title: 'Privacy',
    description:
      'No accounts, ads or tracking. What the site does with your location, the settings kept on your device, and the alerts you can turn off.',
  },
  {
    path: '/terms',
    title: 'Terms of use',
    description:
      'The site is free and informational, not an official warning service. What you can rely on it for, data credits and using the widgets.',
  },
  {
    path: '/methodology',
    title: 'Data sources and methodology',
    description: 'Where the data on this site comes from, how fresh it is, how it is processed and what it cannot tell you.',
  },
];

/** The <title> for a prerendered page: the home page leads with the site name, the rest end with it if it fits. */
export const titleForRoute = (r: RouteMeta): string =>
  r.path === '/' ? `${SITE_NAME}: ${r.title.charAt(0).toLowerCase()}${r.title.slice(1)}` : documentTitle(r.title);

/** Route metadata for a path, if it is one of the prerendered pages. */
export const routeMetaFor = (path: string): RouteMeta | undefined =>
  STATIC_ROUTES.find((r) => r.path === (path.replace(/\/+$/, '') || '/'));
