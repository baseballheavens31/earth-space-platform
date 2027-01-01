/** What does sunrise look like on other planets? (/sunrise-on-other-planets and twins). */
import type { Locale } from '../locales';
import type { Faq } from '../../lib/faqs';

export type WorldId = 'mercury' | 'venus' | 'earth' | 'moon' | 'mars' | 'jupiter' | 'saturn' | 'uranus' | 'neptune' | 'pluto';

export interface PlanetSunriseMessages {
  path: string;
  home: string;
  crumb: string;
  metaTitle: string;
  description: string;
  title: string;
  lede: string;
  names: Record<WorldId, string>;
  skies: Record<WorldId, string>;
  glanceHeading: string;
  tableAria: string;
  caption: string;
  cols: { world: string; width: string; light: string; lasts: string; rises: string; day: string };
  east: string;
  west: string;
  tableNote: string;
  /** "Sun 1.9× as wide, 3.7× as bright as from Earth". */
  cardSun: (wide: string, wider: boolean, bright: string, brighter: boolean) => string;
  /** Day length, disc rise time and (for planets other than Earth and the Moon) full Moons. */
  cardDay: (day: string, cloudTops: boolean, rise: string, moons: string | null) => string;
  /** Day length: hours under two days, Earth days above. */
  hours: (h: number, num: (n: number, d: number) => string) => string;
  /** How long the disc takes to rise. */
  span: (sec: number, num: (n: number, d: number) => string) => string;
  discNote: string;
  whyHeading: string;
  why: string;
  links: { text: string; to: string }[];
  credit: string;
  faq: Faq[];
}

const enSpan = (sec: number) => {
  if (sec < 60) return `${Math.round(sec)} second${Math.round(sec) === 1 ? '' : 's'}`;
  if (sec < 7200) return `${sec < 600 ? (sec / 60).toFixed(1) : Math.round(sec / 60)} minutes`;
  const h = sec / 3600;
  return `${h < 10 ? h.toFixed(1) : Math.round(h)} hours`;
};

/** Seconds, minutes or hours with the language's plural and decimal comma. */
const spanIn =
  (s1: string, sN: string, min: string, hrs: string) =>
  (sec: number, num: (n: number, d: number) => string): string => {
    if (sec < 60) {
      const n = Math.round(sec);
      return `${n} ${n === 1 ? s1 : sN}`;
    }
    if (sec < 7200) return `${sec < 600 ? num(sec / 60, 1) : Math.round(sec / 60)} ${min}`;
    const h = sec / 3600;
    return `${h < 10 ? num(h, 1) : Math.round(h)} ${hrs}`;
  };

const en: PlanetSunriseMessages = {
  path: '/sunrise-on-other-planets',
  home: 'Home',
  crumb: 'Sunrise on other planets',
  metaTitle: 'What does sunrise look like on other planets?',
  description:
    'How big and bright the Sun looks from each planet and the Moon, how long sunrise takes, which way it rises, day length and the colour of the sky.',
  title: 'What does sunrise look like on other planets?',
  lede: 'How big and bright the Sun would look from each planet, how long a day lasts, and what colour the sky turns, worked out from each planet’s distance and what spacecraft have seen.',
  names: {
    mercury: 'Mercury',
    venus: 'Venus',
    earth: 'Earth',
    moon: 'The Moon',
    mars: 'Mars',
    jupiter: 'Jupiter',
    saturn: 'Saturn',
    uranus: 'Uranus',
    neptune: 'Neptune',
    pluto: 'Pluto (dwarf planet)',
  },
  skies: {
    mercury:
      'No air, so the sky stays black even at noon. The Sun creeps up so slowly that sunrise takes many hours, and in some places it rises, sinks back below the horizon and rises again, because near the Sun Mercury’s orbit briefly outruns its spin.',
    venus: 'Thick clouds hide the Sun completely: a dim orange glow spreads across the sky. The Sun rises in the west, because Venus spins backwards.',
    earth: 'Air scatters blue light, so the day sky is blue and sunrises turn orange and red.',
    moon: 'No air, so the Sun rises into a black sky with the stars still out, and Earth hangs almost still in the same spot of the near side’s sky. Daylight then lasts about two weeks.',
    mars: 'Fine dust makes the day sky butterscotch, but sunrises and sunsets glow blue around the Sun, as NASA’s rovers have photographed.',
    jupiter: 'No surface: from the cloud tops, a small bright Sun would rise every 10 hours over hazy bands of cloud.',
    saturn: 'No surface: from the cloud tops, the rings would arch across a pale sky as a tiny Sun rises every 10.7 hours.',
    uranus: 'Tipped on its side, parts of Uranus get 42 years of daylight followed by 42 years of night.',
    neptune: 'The Sun is a dazzling point of light, still several hundred times brighter than our full Moon.',
    pluto:
      'NASA’s New Horizons found layers of blue haze high above Pluto. Even at noon the light is only about as bright as dusk on Earth, and Pluto’s big moon Charon hangs fixed in the sky over one side of the planet.',
  },
  glanceHeading: 'Sunrise on each world at a glance',
  tableAria: 'Sunrise comparison, scrolls sideways on small screens',
  caption: 'The Sun’s size and brightness, sunrise length, direction and day length on each world',
  cols: { world: 'World', width: 'Sun’s width', light: 'Sunlight vs Earth', lasts: 'Sunrise lasts', rises: 'Rises in the', day: 'Sunrise to sunrise' },
  east: 'east',
  west: 'west',
  tableNote:
    'Width in arcminutes (′); the Sun is about 32′ across from Earth. “Sunrise lasts” is how long the whole disc takes to clear the horizon seen from the equator, from the Sun’s width and the length of a day; farther from the equator the Sun rises at a slant and takes longer. On Earth, air bends the light and adds a little.',
  cardSun: (w, wider, b, brighter) => `Sun ${wider ? w : `${w} as`} wide, ${brighter ? `${b} as bright` : `${b} as bright`} as from Earth`,
  cardDay: (d, c, r, moons) =>
    `Sunrise to sunrise: ${d}${c ? ' (cloud tops)' : ''}. The Sun’s disc takes ${r} to rise at the equator${moons ? `, and shines like ${moons} of our full Moons` : ''}.`,
  hours: (h) => (h > 48 ? `${(h / 24).toFixed(0)} Earth days` : `${h.toFixed(1)} hours`),
  span: (sec) => enSpan(sec),
  discNote: 'The small discs show the Sun’s size to scale, against Earth’s Sun drawn at a fixed size.',
  whyHeading: 'Why skies differ',
  why: 'The colour of a sky depends on what the air is made of and what floats in it. Earth’s nitrogen and oxygen scatter blue light. On Mars, dust grains about the size of cigarette smoke scatter red light across the sky but let blue light through near the Sun, so the colours of Earth’s sky are swapped.',
  links: [],
  credit:
    'Sun sizes and brightness from average orbital distance (the Moon’s is Earth’s); day lengths from NASA’s Planetary Fact Sheet. The full Moon taken as 14 magnitudes fainter than the Sun.',
  faq: [],
};

const es: PlanetSunriseMessages = {
  path: '/es/amanecer-en-otros-planetas',
  home: 'Inicio',
  crumb: 'Amanecer en otros planetas',
  metaTitle: 'Amanecer en otros planetas: cómo se ve el Sol desde cada uno',
  description:
    'Qué tamaño y brillo tiene el Sol desde cada planeta y la Luna, cuánto dura el amanecer, por dónde sale, cuánto dura el día y de qué color es el cielo.',
  title: '¿Cómo es el amanecer en otros planetas?',
  lede: 'Qué tamaño y qué brillo tendría el Sol visto desde cada planeta, cuánto dura un día y de qué color se vuelve el cielo, calculado a partir de la distancia de cada planeta y de lo que han visto las sondas espaciales.',
  names: {
    mercury: 'Mercurio',
    venus: 'Venus',
    earth: 'Tierra',
    moon: 'Luna',
    mars: 'Marte',
    jupiter: 'Júpiter',
    saturn: 'Saturno',
    uranus: 'Urano',
    neptune: 'Neptuno',
    pluto: 'Plutón (planeta enano)',
  },
  skies: {
    mercury:
      'Sin aire, el cielo sigue negro incluso a mediodía. El Sol sube tan despacio que el amanecer dura muchas horas, y en algunos lugares sale, vuelve a ocultarse bajo el horizonte y sale otra vez, porque cerca del Sol la órbita de Mercurio adelanta por un tiempo a su rotación.',
    venus: 'Unas nubes espesas ocultan el Sol por completo: un tenue resplandor anaranjado se extiende por el cielo. El Sol sale por el oeste, porque Venus gira al revés.',
    earth: 'El aire dispersa la luz azul, así que el cielo de día es azul y los amaneceres se tiñen de naranja y rojo.',
    moon: 'Sin aire, el Sol sale en un cielo negro con las estrellas aún visibles, y la Tierra permanece casi inmóvil en el mismo punto del cielo de la cara visible. Después, el día dura unas dos semanas.',
    mars: 'El polvo fino vuelve el cielo diurno de color caramelo, pero en los amaneceres y atardeceres brilla azul alrededor del Sol, como han fotografiado los róveres de la NASA.',
    jupiter: 'No tiene superficie: desde lo alto de las nubes, un Sol pequeño y brillante saldría cada 10 horas sobre bandas de nubes neblinosas.',
    saturn: 'No tiene superficie: desde lo alto de las nubes, los anillos formarían un arco en un cielo pálido mientras un Sol diminuto sale cada 10,7 horas.',
    uranus: 'Como gira tumbado de lado, algunas zonas de Urano tienen 42 años de día seguidos de 42 años de noche.',
    neptune: 'El Sol es un punto de luz deslumbrante, todavía varios cientos de veces más brillante que nuestra luna llena.',
    pluto:
      'La sonda New Horizons de la NASA descubrió capas de neblina azul muy por encima de Plutón. Incluso a mediodía la luz es más o menos como la del crepúsculo en la Tierra, y su gran luna Caronte permanece fija en el cielo sobre una de sus caras.',
  },
  glanceHeading: 'El amanecer en cada mundo de un vistazo',
  tableAria: 'Comparación de amaneceres; en pantallas pequeñas se desplaza hacia los lados',
  caption: 'Tamaño y brillo del Sol, duración y dirección del amanecer y duración del día en cada mundo',
  cols: { world: 'Mundo', width: 'Tamaño del Sol', light: 'Luz frente a la Tierra', lasts: 'El amanecer dura', rises: 'Sale por el', day: 'De amanecer a amanecer' },
  east: 'este',
  west: 'oeste',
  tableNote:
    'Tamaño en minutos de arco (′); desde la Tierra el Sol mide unos 32′. «El amanecer dura» es lo que tarda el disco entero en asomar sobre el horizonte visto desde el ecuador, según el tamaño del Sol y la duración del día; lejos del ecuador el Sol sale en diagonal y tarda más. En la Tierra, el aire curva la luz y añade un poco.',
  cardSun: (w, _wider, b) => `Sol: ${w} de tamaño y ${b} de brillo respecto a la Tierra`,
  cardDay: (d, c, r, moons) =>
    `De amanecer a amanecer: ${d}${c ? ' (en lo alto de las nubes)' : ''}. El disco del Sol tarda ${r} en salir en el ecuador${moons ? ` y brilla como ${moons} lunas llenas` : ''}.`,
  hours: (h, num) => (h > 48 ? `${Math.round(h / 24)} días terrestres` : `${num(h, 1)} horas`),
  span: spanIn('segundo', 'segundos', 'minutos', 'horas'),
  discNote: 'Los discos pequeños muestran el tamaño del Sol a escala, frente al Sol de la Tierra dibujado a un tamaño fijo.',
  whyHeading: 'Por qué los cielos son distintos',
  why: 'El color del cielo depende de qué está hecho el aire y de lo que flota en él. El nitrógeno y el oxígeno de la Tierra dispersan la luz azul. En Marte, granos de polvo del tamaño de las partículas del humo de un cigarrillo dispersan la luz roja por todo el cielo pero dejan pasar la azul cerca del Sol, así que los colores del cielo terrestre se invierten.',
  links: [
    { text: 'Y aquí en la Tierra: ', to: '' },
    { text: 'horas de salida y puesta del sol', to: '/es/amanecer-y-atardecer' },
    { text: '.', to: '' },
  ],
  credit:
    'Tamaño y brillo del Sol según la distancia media de la órbita (la de la Luna es la de la Tierra); duración del día según la Planetary Fact Sheet de la NASA. La luna llena se toma 14 magnitudes más débil que el Sol.',
  faq: [
    {
      q: '¿De qué color es la puesta de sol en Marte?',
      a: 'Azul. El polvo fino de Marte dispersa la luz azul hacia delante, en dirección al Sol, así que el cielo alrededor del Sol poniente brilla azul mientras el resto del cielo diurno es de color caramelo.',
    },
    {
      q: '¿De qué tamaño se ve el Sol desde otros planetas?',
      a: 'Más pequeño cuanto más lejos: desde Marte, unos dos tercios de lo que se ve desde la Tierra; desde Júpiter, una quinta parte, y desde Neptuno, un punto brillante unas treinta veces más pequeño.',
    },
    {
      q: '¿Cuánto dura el amanecer en Marte?',
      a: 'Alrededor de un minuto y medio hasta que el disco entero asoma sobre el horizonte en el ecuador, algo menos que en la Tierra: desde Marte el Sol se ve más pequeño y un día marciano dura solo 40 minutos más que el nuestro. En la Luna tarda cerca de una hora, y en Mercurio unas 16 horas.',
    },
    {
      q: '¿En qué planetas sale el Sol por el oeste?',
      a: 'En Venus y Urano, que giran al revés que la mayoría de los planetas, y en el planeta enano Plutón. En los demás el Sol sale por el este, como en la Tierra.',
    },
  ],
};

const pt: PlanetSunriseMessages = {
  path: '/pt/nascer-do-sol-em-outros-planetas',
  home: 'Início',
  crumb: 'Nascer do sol em outros planetas',
  metaTitle: 'Nascer do sol em outros planetas: como o Sol aparece em cada um',
  description:
    'O tamanho e o brilho do Sol visto de cada planeta e da Lua, quanto dura o nascer do sol, de que lado ele nasce, a duração do dia e a cor do céu.',
  title: 'Como é o nascer do sol em outros planetas?',
  lede: 'O tamanho e o brilho que o Sol teria visto de cada planeta, quanto dura um dia e de que cor fica o céu, calculados a partir da distância de cada planeta e do que as sondas espaciais já viram.',
  names: {
    mercury: 'Mercúrio',
    venus: 'Vênus',
    earth: 'Terra',
    moon: 'Lua',
    mars: 'Marte',
    jupiter: 'Júpiter',
    saturn: 'Saturno',
    uranus: 'Urano',
    neptune: 'Netuno',
    pluto: 'Plutão (planeta anão)',
  },
  skies: {
    mercury:
      'Sem ar, o céu continua preto mesmo ao meio-dia. O Sol sobe tão devagar que o nascer do sol leva muitas horas, e em alguns lugares ele nasce, volta a se esconder abaixo do horizonte e nasce de novo, porque perto do Sol a órbita de Mercúrio passa por um tempo à frente da sua rotação.',
    venus: 'Nuvens espessas escondem o Sol por completo: um brilho alaranjado e fraco se espalha pelo céu. O Sol nasce no oeste, porque Vênus gira ao contrário.',
    earth: 'O ar espalha a luz azul, por isso o céu de dia é azul e o nascer do sol fica laranja e vermelho.',
    moon: 'Sem ar, o Sol nasce num céu preto com as estrelas ainda à vista, e a Terra fica quase parada no mesmo ponto do céu do lado visível. Depois, o dia dura cerca de duas semanas.',
    mars: 'A poeira fina deixa o céu diurno cor de caramelo, mas no nascer e no pôr do sol ele brilha azul em volta do Sol, como fotografaram os jipes-robôs da NASA.',
    jupiter: 'Não há superfície: do topo das nuvens, um Sol pequeno e brilhante nasceria a cada 10 horas sobre faixas de nuvens enevoadas.',
    saturn: 'Não há superfície: do topo das nuvens, os anéis formariam um arco num céu pálido enquanto um Sol minúsculo nasce a cada 10,7 horas.',
    uranus: 'Como gira deitado de lado, algumas regiões de Urano têm 42 anos de dia seguidos de 42 anos de noite.',
    neptune: 'O Sol é um ponto de luz ofuscante, ainda várias centenas de vezes mais brilhante que a nossa lua cheia.',
    pluto:
      'A sonda New Horizons da NASA encontrou camadas de névoa azul bem acima de Plutão. Mesmo ao meio-dia a luz é mais ou menos como a do crepúsculo na Terra, e sua grande lua, Caronte, fica parada no céu sobre um dos lados do planeta.',
  },
  glanceHeading: 'O nascer do sol em cada mundo, num relance',
  tableAria: 'Comparação do nascer do sol; em telas pequenas, role para os lados',
  caption: 'Tamanho e brilho do Sol, duração e direção do nascer do sol e duração do dia em cada mundo',
  cols: { world: 'Mundo', width: 'Tamanho do Sol', light: 'Luz em relação à Terra', lasts: 'O nascer dura', rises: 'Nasce no', day: 'De um nascer ao outro' },
  east: 'leste',
  west: 'oeste',
  tableNote:
    'Tamanho em minutos de arco (′); visto da Terra, o Sol mede cerca de 32′. “O nascer dura” é o tempo que o disco inteiro leva para aparecer acima do horizonte visto do equador, a partir do tamanho do Sol e da duração do dia; longe do equador o Sol nasce inclinado e demora mais. Na Terra, o ar curva a luz e acrescenta um pouco.',
  cardSun: (w, _wider, b) => `Sol: ${w} em tamanho e ${b} em brilho, em relação à Terra`,
  cardDay: (d, c, r, moons) =>
    `De um nascer do sol ao outro: ${d}${c ? ' (no topo das nuvens)' : ''}. O disco do Sol leva ${r} para nascer no equador${moons ? ` e brilha como ${moons} luas cheias` : ''}.`,
  hours: (h, num) => (h > 48 ? `${Math.round(h / 24)} dias terrestres` : `${num(h, 1)} horas`),
  span: spanIn('segundo', 'segundos', 'minutos', 'horas'),
  discNote: 'Os pequenos discos mostram o tamanho do Sol em escala, em comparação com o Sol da Terra desenhado num tamanho fixo.',
  whyHeading: 'Por que os céus são diferentes',
  why: 'A cor do céu depende do que forma o ar e do que flutua nele. O nitrogênio e o oxigênio da Terra espalham a luz azul. Em Marte, grãos de poeira do tamanho das partículas da fumaça de cigarro espalham a luz vermelha pelo céu, mas deixam a azul passar perto do Sol, e assim as cores do céu da Terra se invertem.',
  links: [
    { text: 'E aqui na Terra: ', to: '' },
    { text: 'horários do nascer e do pôr do sol', to: '/pt/nascer-e-por-do-sol' },
    { text: '.', to: '' },
  ],
  credit:
    'Tamanho e brilho do Sol pela distância média da órbita (a da Lua é a da Terra); duração do dia pela Planetary Fact Sheet da NASA. A lua cheia é considerada 14 magnitudes mais fraca que o Sol.',
  faq: [
    {
      q: 'De que cor é o pôr do sol em Marte?',
      a: 'Azul. A poeira fina de Marte espalha a luz azul para a frente, na direção do Sol, então o céu em volta do Sol poente brilha azul, enquanto o resto do céu diurno é cor de caramelo.',
    },
    {
      q: 'De que tamanho o Sol aparece visto de outros planetas?',
      a: 'Menor quanto mais longe: de Marte, cerca de dois terços do tamanho visto da Terra; de Júpiter, cerca de um quinto; e de Netuno, um ponto brilhante umas trinta vezes menor.',
    },
    {
      q: 'Quanto dura o nascer do sol em Marte?',
      a: 'Cerca de um minuto e meio até o disco inteiro aparecer acima do horizonte no equador, um pouco menos que na Terra: de Marte o Sol parece menor, e um dia marciano é só 40 minutos mais longo que o nosso. Na Lua leva cerca de uma hora, e em Mercúrio umas 16 horas.',
    },
    {
      q: 'Em quais planetas o Sol nasce no oeste?',
      a: 'Em Vênus e Urano, que giram ao contrário da maioria dos planetas, e no planeta anão Plutão. Nos outros o Sol nasce no leste, como na Terra.',
    },
  ],
};

const de: PlanetSunriseMessages = {
  path: '/de/sonnenaufgang-auf-anderen-planeten',
  home: 'Startseite',
  crumb: 'Sonnenaufgang auf anderen Planeten',
  metaTitle: 'Sonnenaufgang auf anderen Planeten: so sähe die Sonne aus',
  description:
    'Wie groß und hell die Sonne von jedem Planeten und vom Mond aussieht, wie lange der Aufgang dauert, wo sie aufgeht, wie lang der Tag ist, welche Himmelsfarbe.',
  title: 'Wie sieht ein Sonnenaufgang auf anderen Planeten aus?',
  lede: 'Wie groß und hell die Sonne von jedem Planeten aus wirken würde, wie lange ein Tag dauert und welche Farbe der Himmel annimmt, berechnet aus der Entfernung jedes Planeten und dem, was Raumsonden gesehen haben.',
  names: {
    mercury: 'Merkur',
    venus: 'Venus',
    earth: 'Erde',
    moon: 'Mond',
    mars: 'Mars',
    jupiter: 'Jupiter',
    saturn: 'Saturn',
    uranus: 'Uranus',
    neptune: 'Neptun',
    pluto: 'Pluto (Zwergplanet)',
  },
  skies: {
    mercury:
      'Ohne Luft bleibt der Himmel selbst mittags schwarz. Die Sonne steigt so langsam, dass ihr Aufgang viele Stunden dauert, und an manchen Orten geht sie auf, sinkt wieder unter den Horizont und geht erneut auf, weil Merkurs Umlauf nahe der Sonne kurzzeitig schneller ist als seine Drehung.',
    venus: 'Dichte Wolken verbergen die Sonne vollständig: Ein schwaches orangefarbenes Leuchten breitet sich über den Himmel aus. Die Sonne geht im Westen auf, weil sich die Venus rückwärts dreht.',
    earth: 'Die Luft streut blaues Licht, deshalb ist der Taghimmel blau und Sonnenaufgänge färben sich orange und rot.',
    moon: 'Ohne Luft geht die Sonne an einem schwarzen Himmel auf, an dem die Sterne noch zu sehen sind, und die Erde steht fast reglos an derselben Stelle des Himmels über der Vorderseite. Danach dauert der Tag etwa zwei Wochen.',
    mars: 'Feiner Staub färbt den Taghimmel karamellfarben, doch bei Sonnenauf- und -untergang leuchtet er um die Sonne blau, wie die Rover der NASA fotografiert haben.',
    jupiter: 'Keine feste Oberfläche: Von den Wolkenobergrenzen aus ginge alle 10 Stunden eine kleine, helle Sonne über dunstigen Wolkenbändern auf.',
    saturn: 'Keine feste Oberfläche: Von den Wolkenobergrenzen aus spannten sich die Ringe über einen blassen Himmel, während alle 10,7 Stunden eine winzige Sonne aufgeht.',
    uranus: 'Weil Uranus auf der Seite liegt, haben manche Gegenden 42 Jahre Tag, gefolgt von 42 Jahren Nacht.',
    neptune: 'Die Sonne ist ein gleißender Lichtpunkt, immer noch mehrere hundert Mal heller als unser Vollmond.',
    pluto:
      'Die NASA-Sonde New Horizons fand Schichten blauen Dunstes hoch über Pluto. Selbst mittags ist das Licht nur etwa so hell wie die Dämmerung auf der Erde, und Plutos großer Mond Charon steht fest am Himmel über einer Seite des Planeten.',
  },
  glanceHeading: 'Der Sonnenaufgang auf jeder Welt im Überblick',
  tableAria: 'Vergleich der Sonnenaufgänge, auf kleinen Bildschirmen seitlich scrollbar',
  caption: 'Größe und Helligkeit der Sonne, Dauer und Richtung des Aufgangs und Tageslänge auf jeder Welt',
  cols: { world: 'Welt', width: 'Größe der Sonne', light: 'Licht im Vergleich zur Erde', lasts: 'Aufgang dauert', rises: 'Geht auf im', day: 'Von Aufgang zu Aufgang' },
  east: 'Osten',
  west: 'Westen',
  tableNote:
    'Größe in Bogenminuten (′); von der Erde aus misst die Sonne etwa 32′. „Aufgang dauert“ ist die Zeit, bis die ganze Scheibe vom Äquator aus gesehen über dem Horizont steht, berechnet aus der Größe der Sonne und der Tageslänge; fern vom Äquator steigt die Sonne schräg auf und braucht länger. Auf der Erde krümmt die Luft das Licht und verlängert ein wenig.',
  cardSun: (w, _wider, b) => `Sonne ${w} so breit und ${b} so hell wie von der Erde aus`,
  cardDay: (d, c, r, moons) =>
    `Von Aufgang zu Aufgang: ${d}${c ? ' (Wolkenobergrenze)' : ''}. Die Sonnenscheibe braucht am Äquator ${r} zum Aufgehen${moons ? ` und leuchtet wie ${moons} Vollmonde` : ''}.`,
  hours: (h, num) => (h > 48 ? `${Math.round(h / 24)} Erdtage` : `${num(h, 1)} Stunden`),
  span: spanIn('Sekunde', 'Sekunden', 'Minuten', 'Stunden'),
  discNote: 'Die kleinen Scheiben zeigen die Größe der Sonne maßstabsgetreu, verglichen mit der Sonne der Erde in fester Größe.',
  whyHeading: 'Warum der Himmel überall anders aussieht',
  why: 'Die Farbe des Himmels hängt davon ab, woraus die Luft besteht und was in ihr schwebt. Stickstoff und Sauerstoff der Erde streuen blaues Licht. Auf dem Mars streuen Staubkörner von der Größe von Zigarettenrauchteilchen rotes Licht über den ganzen Himmel, lassen nahe der Sonne aber blaues durch, sodass die Farben des Erdhimmels vertauscht sind.',
  links: [
    { text: 'Und hier auf der Erde: ', to: '' },
    { text: 'Zeiten für Sonnenaufgang und Sonnenuntergang', to: '/de/sonnenaufgang' },
    { text: '.', to: '' },
  ],
  credit:
    'Größe und Helligkeit der Sonne aus der mittleren Bahnentfernung (beim Mond die der Erde); Tageslängen aus dem Planetary Fact Sheet der NASA. Der Vollmond gilt als 14 Größenklassen schwächer als die Sonne.',
  faq: [
    {
      q: 'Welche Farbe hat ein Sonnenuntergang auf dem Mars?',
      a: 'Blau. Der feine Marsstaub streut blaues Licht nach vorn, in Richtung Sonne, deshalb leuchtet der Himmel um die untergehende Sonne blau, während der übrige Taghimmel karamellfarben ist.',
    },
    {
      q: 'Wie groß sieht die Sonne von anderen Planeten aus?',
      a: 'Je weiter draußen, desto kleiner: vom Mars etwa zwei Drittel so breit wie von der Erde, vom Jupiter etwa ein Fünftel und vom Neptun ein heller Punkt, etwa ein Dreißigstel so breit.',
    },
    {
      q: 'Wie lange dauert ein Sonnenaufgang auf dem Mars?',
      a: 'Etwa anderthalb Minuten, bis die ganze Scheibe am Äquator über dem Horizont steht, etwas weniger als auf der Erde: Vom Mars aus wirkt die Sonne kleiner, und ein Marstag ist nur 40 Minuten länger als unserer. Auf dem Mond dauert es etwa eine Stunde, auf Merkur rund 16 Stunden.',
    },
    {
      q: 'Auf welchen Planeten geht die Sonne im Westen auf?',
      a: 'Auf der Venus und auf Uranus, die sich im Vergleich zu den meisten Planeten rückwärts drehen, und auf dem Zwergplaneten Pluto. Auf den anderen geht die Sonne wie auf der Erde im Osten auf.',
    },
  ],
};

const fr: PlanetSunriseMessages = {
  path: '/fr/lever-de-soleil-sur-d-autres-planetes',
  home: 'Accueil',
  crumb: 'Lever de soleil sur d’autres planètes',
  metaTitle: 'Lever de soleil sur d’autres planètes : le Soleil vu de chacune',
  description:
    'La taille et l’éclat du Soleil vu de chaque planète et de la Lune, la durée du lever, de quel côté il se lève, la durée du jour et la couleur du ciel.',
  title: 'À quoi ressemble un lever de soleil sur d’autres planètes ?',
  lede: 'La taille et l’éclat qu’aurait le Soleil vu de chaque planète, la durée d’une journée et la couleur que prend le ciel, calculés d’après la distance de chaque planète et ce qu’ont vu les sondes spatiales.',
  names: {
    mercury: 'Mercure',
    venus: 'Vénus',
    earth: 'Terre',
    moon: 'Lune',
    mars: 'Mars',
    jupiter: 'Jupiter',
    saturn: 'Saturne',
    uranus: 'Uranus',
    neptune: 'Neptune',
    pluto: 'Pluton (planète naine)',
  },
  skies: {
    mercury:
      'Sans air, le ciel reste noir même à midi. Le Soleil monte si lentement que son lever dure des heures, et à certains endroits il se lève, redescend sous l’horizon puis se lève de nouveau, car près du Soleil la course de Mercure sur son orbite dépasse un moment sa rotation.',
    venus: 'D’épais nuages cachent entièrement le Soleil : une faible lueur orangée se répand dans le ciel. Le Soleil se lève à l’ouest, car Vénus tourne à l’envers.',
    earth: 'L’air diffuse la lumière bleue : le ciel de jour est bleu et les levers de soleil virent à l’orange et au rouge.',
    moon: 'Sans air, le Soleil se lève dans un ciel noir où les étoiles restent visibles, et la Terre reste presque immobile au même endroit du ciel de la face visible. Le jour dure ensuite environ deux semaines.',
    mars: 'Une fine poussière donne au ciel de jour une teinte caramel, mais au lever et au coucher il brille en bleu autour du Soleil, comme l’ont photographié les rovers de la NASA.',
    jupiter: 'Pas de surface : depuis le sommet des nuages, un petit Soleil éclatant se lèverait toutes les 10 heures au-dessus de bandes de nuages brumeuses.',
    saturn: 'Pas de surface : depuis le sommet des nuages, les anneaux dessineraient un arc dans un ciel pâle tandis qu’un Soleil minuscule se lève toutes les 10,7 heures.',
    uranus: 'Couchée sur le côté, Uranus offre à certaines régions 42 ans de jour suivis de 42 ans de nuit.',
    neptune: 'Le Soleil est un point de lumière éblouissant, encore plusieurs centaines de fois plus brillant que notre pleine lune.',
    pluto:
      'La sonde New Horizons de la NASA a découvert des couches de brume bleue très haut au-dessus de Pluton. Même à midi, la lumière n’est guère plus forte qu’au crépuscule sur Terre, et Charon, la grande lune de Pluton, reste fixe dans le ciel au-dessus d’une face de la planète.',
  },
  glanceHeading: 'Le lever du soleil sur chaque monde en un coup d’œil',
  tableAria: 'Comparaison des levers de soleil, défile horizontalement sur les petits écrans',
  caption: 'Taille et éclat du Soleil, durée et direction du lever et durée du jour sur chaque monde',
  cols: { world: 'Monde', width: 'Taille du Soleil', light: 'Lumière par rapport à la Terre', lasts: 'Le lever dure', rises: 'Se lève à', day: 'D’un lever à l’autre' },
  east: 'l’est',
  west: 'l’ouest',
  tableNote:
    'Taille en minutes d’arc (′) ; vu de la Terre, le Soleil mesure environ 32′. « Le lever dure » est le temps que met le disque entier à passer l’horizon vu depuis l’équateur, d’après la taille du Soleil et la durée du jour ; loin de l’équateur, le Soleil monte en biais et met plus longtemps. Sur Terre, l’air courbe la lumière et ajoute un peu.',
  cardSun: (w, _wider, b) => `Soleil : ${w} en taille et ${b} en éclat par rapport à la Terre`,
  cardDay: (d, c, r, moons) =>
    `D’un lever de soleil à l’autre : ${d}${c ? ' (au sommet des nuages)' : ''}. Le disque du Soleil met ${r} à se lever à l’équateur${moons ? ` et brille comme ${moons} pleines lunes` : ''}.`,
  hours: (h, num) => (h > 48 ? `${Math.round(h / 24)} jours terrestres` : `${num(h, 1)} heures`),
  span: spanIn('seconde', 'secondes', 'minutes', 'heures'),
  discNote: 'Les petits disques montrent la taille du Soleil à l’échelle, par rapport au Soleil de la Terre dessiné à taille fixe.',
  whyHeading: 'Pourquoi les ciels diffèrent',
  why: 'La couleur du ciel dépend de la composition de l’air et de ce qui y flotte. L’azote et l’oxygène de la Terre diffusent la lumière bleue. Sur Mars, des grains de poussière de la taille des particules de fumée de cigarette diffusent la lumière rouge dans tout le ciel mais laissent passer le bleu près du Soleil : les couleurs du ciel terrestre sont inversées.',
  links: [
    { text: 'Et ici sur Terre : ', to: '' },
    { text: 'heures de lever et de coucher du soleil', to: '/fr/lever-et-coucher-du-soleil' },
    { text: '.', to: '' },
  ],
  credit:
    'Taille et éclat du Soleil d’après la distance moyenne de l’orbite (celle de la Lune est celle de la Terre) ; durée du jour d’après la Planetary Fact Sheet de la NASA. La pleine lune est prise 14 magnitudes plus faible que le Soleil.',
  faq: [
    {
      q: 'De quelle couleur est un coucher de soleil sur Mars ?',
      a: 'Bleu. La fine poussière martienne diffuse la lumière bleue vers l’avant, en direction du Soleil : le ciel autour du Soleil couchant brille en bleu, tandis que le reste du ciel de jour est couleur caramel.',
    },
    {
      q: 'Quelle taille a le Soleil vu des autres planètes ?',
      a: 'Il est d’autant plus petit qu’on s’éloigne : depuis Mars, environ deux tiers de sa largeur vue de la Terre, depuis Jupiter environ un cinquième, et depuis Neptune un point brillant environ trente fois plus petit.',
    },
    {
      q: 'Combien de temps dure un lever de soleil sur Mars ?',
      a: 'Environ une minute et demie pour que le disque entier passe l’horizon à l’équateur, un peu moins que sur Terre : vu de Mars, le Soleil paraît plus petit, et une journée martienne ne dure que 40 minutes de plus que la nôtre. Sur la Lune, cela prend environ une heure, et sur Mercure environ 16 heures.',
    },
    {
      q: 'Sur quelles planètes le Soleil se lève-t-il à l’ouest ?',
      a: 'Sur Vénus et Uranus, qui tournent à l’envers par rapport à la plupart des planètes, et sur la planète naine Pluton. Sur les autres, le Soleil se lève à l’est, comme sur Terre.',
    },
  ],
};

export const PLANET_SUNRISE_MESSAGES: Record<Locale, PlanetSunriseMessages> = { en, es, pt, de, fr };
