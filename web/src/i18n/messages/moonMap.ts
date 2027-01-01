/** Moon map tonight (/moon-map-tonight and twins): seas and craters on the terminator. */
import type { Faq } from '../../lib/faqs';
import type { Locale } from '../locales';
import { WIDGET_MESSAGES } from './widgets';
import { longDay, shortDay, dtf } from '../batches/t06Format';

type Edge = 'sunrise' | 'sunset';

export interface MoonMapMessages {
  path: string;
  metaTitle: string;
  description: string;
  crumb: string;
  calendarCrumb: string;
  title: string;
  lede: string;
  /** Moon phase name from its English name. */
  phase: (en: string) => string;
  /** A sea's full name, and the short label drawn on the map. */
  sea: (en: string) => string;
  seaLabel: (en: string) => string;
  edge: Record<Edge, string>;
  mapLabel: (pct: string, south: boolean) => string;
  dateLabel: string;
  backToTonight: string;
  southView: string;
  /** "Monday, January 5, 2027" for a picked night. */
  night: (d: Date) => string;
  summary: (night: string | null, phase: string, pct: string) => string;
  best: (picked: boolean, list: string) => string;
  noneOnLine: (picked: boolean) => string;
  dotsNote: string;
  seasHeading: string;
  noSeas: string;
  weekHeading: string;
  weekIntro: string;
  /** `tz`: the zone to read the date in (the prerendered page's New York); the device's zone when left out. */
  weekDay: (d: Date, tz?: string | null) => string;
  weekFull: string;
  weekNew: string;
  weekNone: string;
  whyHeading: string;
  why1: string;
  why2: string;
  credit: string;
  faq: Faq[];
}

const SEAS = [
  'Sea of Tranquility',
  'Sea of Serenity',
  'Sea of Rains',
  'Sea of Crises',
  'Sea of Fertility',
  'Sea of Nectar',
  'Sea of Clouds',
  'Ocean of Storms',
  'Sea of Cold',
  'Sea of Moisture',
] as const;
const table = (full: string[], short: string[]) => {
  const f = Object.fromEntries(SEAS.map((s, i) => [s, full[i]!]));
  const sh = Object.fromEntries(SEAS.map((s, i) => [s, short[i]!]));
  return { sea: (en: string) => f[en] ?? en, seaLabel: (en: string) => sh[en] ?? en };
};
const phaseIn = (l: Locale) => (en: string) => (WIDGET_MESSAGES[l].phases as Record<string, string>)[en] ?? en;

const en: MoonMapMessages = {
  path: '/moon-map-tonight',
  metaTitle: 'Moon map tonight: craters and seas to see on the terminator',
  description:
    'Which seas and craters are sunlit on the Moon tonight or any night you pick, which sit on the terminator where shadows are long, and the week ahead.',
  crumb: 'Moon map tonight',
  calendarCrumb: 'Moon calendar',
  title: 'Moon map tonight',
  lede: 'Which seas and craters are in sunlight on the Moon tonight, and which sit on the terminator, the line between day and night, where long shadows make them stand out in binoculars or a small telescope.',
  phase: (p) => p,
  sea: (s) => s,
  seaLabel: (s) => s.replace('Sea of ', '').replace('Ocean of ', ''),
  edge: { sunrise: 'sunrise', sunset: 'sunset' },
  mapLabel: (pct, south) =>
    `The Moon tonight, ${pct} lit, with seas and craters marked. ${south ? 'South up, as seen from the southern hemisphere.' : 'North up, as seen from the northern hemisphere.'}`,
  dateLabel: 'Another night (map at 9 pm your time)',
  backToTonight: 'Back to tonight',
  southView: 'Southern hemisphere view (south up)',
  night: (d) => new Intl.DateTimeFormat('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }).format(d),
  summary: (n, p, pct) => `${n ? `${n}: ` : ''}${p}, ${pct} lit`,
  best: (picked, list) => `Best ${picked ? 'that night' : 'tonight'} along the terminator: ${list}.`,
  noneOnLine: (picked) => `No major craters on the terminator ${picked ? 'that night' : 'tonight'}.`,
  dotsNote: 'Red dots: craters near the sunrise or sunset line. Near full Moon, sunlight comes straight down and shadows vanish, so craters are hard to see.',
  seasHeading: 'Seas in sunlight',
  noSeas: 'None: it is near new Moon.',
  weekHeading: 'The week ahead on the terminator',
  weekIntro: 'Each evening at 9 pm the line moves about 12° across the Moon, so a different set of craters stands out every night.',
  weekDay: (d, tz) => new Intl.DateTimeFormat('en-US', { weekday: 'short', month: 'short', day: 'numeric', ...(tz ? { timeZone: tz } : {}) }).format(d),
  weekFull: 'Full Moon: no shadows',
  weekNew: 'New Moon: not visible',
  weekNone: 'No major craters on the line',
  whyHeading: 'Why the terminator is the place to look',
  why1: 'On the terminator the Sun is rising or setting for that part of the Moon, so even small hills and crater walls throw long black shadows. Watch the same crater on two nights and you will see it change. The dark “seas” are old lava plains; the bright highlands are older, battered crust.',
  why2: 'The map shows the Moon as seen from the northern hemisphere with north up; from the southern hemisphere it appears upside down, so tick the southern view to turn it. Through a telescope with a star diagonal it is also mirrored. See the phase calendar on [the moon calendar](/moon-calendar) and where the landers are on [Moon landing sites](/moon-landing-sites).',
  credit:
    'Lighting computed in your browser from the Moon’s phase with astronomy-engine; feature positions from the IAU Gazetteer of Planetary Nomenclature, rounded. Libration, the Moon’s slight wobble, is ignored.',
  faq: [],
};

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

const es: MoonMapMessages = {
  path: '/es/mapa-de-la-luna',
  metaTitle: 'Mapa de la Luna esta noche: cráteres y mares en el terminador',
  description:
    'Qué mares y cráteres de la Luna están iluminados esta noche o la noche que elijas, cuáles están en el terminador, con sombras largas, y la próxima semana.',
  crumb: 'Mapa de la Luna',
  calendarCrumb: 'Calendario lunar',
  title: 'Mapa de la Luna esta noche',
  lede: 'Qué mares y cráteres de la Luna reciben la luz del Sol esta noche y cuáles están en el terminador, la línea entre el día y la noche, donde las sombras largas los hacen resaltar con prismáticos o un telescopio pequeño.',
  phase: phaseIn('es'),
  ...table(
    [
      'Mar de la Tranquilidad',
      'Mar de la Serenidad',
      'Mar de las Lluvias',
      'Mar de las Crisis',
      'Mar de la Fecundidad',
      'Mar del Néctar',
      'Mar de las Nubes',
      'Océano de las Tormentas',
      'Mar del Frío',
      'Mar de los Humores',
    ],
    ['Tranquilidad', 'Serenidad', 'Lluvias', 'Crisis', 'Fecundidad', 'Néctar', 'Nubes', 'Tormentas', 'Frío', 'Humores'],
  ),
  edge: { sunrise: 'amanecer', sunset: 'atardecer' },
  mapLabel: (pct, south) =>
    `La Luna esta noche, iluminada al ${pct}, con sus mares y cráteres. ${south ? 'Sur arriba, como se ve desde el hemisferio sur.' : 'Norte arriba, como se ve desde el hemisferio norte.'}`,
  dateLabel: 'Otra noche (mapa a las 21:00, tu hora)',
  backToTonight: 'Volver a esta noche',
  southView: 'Vista desde el hemisferio sur (sur arriba)',
  night: (d) => cap(`${dtf('es', { weekday: 'long' }).format(d)}, ${longDay('es', d)}`),
  summary: (n, p, pct) => `${n ? `${n}: ` : ''}${p}, ${pct} del disco iluminado`,
  best: (picked, list) => `Lo mejor ${picked ? 'esa noche' : 'esta noche'} en el terminador: ${list}.`,
  noneOnLine: (picked) => `${picked ? 'Esa noche' : 'Esta noche'} no hay grandes cráteres en el terminador.`,
  dotsNote: 'Puntos rojos: cráteres cerca de la línea del amanecer o del atardecer. Cerca de la luna llena, la luz del Sol cae de frente y las sombras desaparecen, así que los cráteres se ven mal.',
  seasHeading: 'Mares iluminados',
  noSeas: 'Ninguno: es casi luna nueva.',
  weekHeading: 'La semana que viene en el terminador',
  weekIntro: 'Cada noche a las 21:00 la línea avanza unos 12° sobre la Luna, así que cada noche resaltan cráteres distintos.',
  weekDay: (d, tz) => shortDay('es', d, tz),
  weekFull: 'Luna llena: sin sombras',
  weekNew: 'Luna nueva: no se ve',
  weekNone: 'Ningún cráter grande en la línea',
  whyHeading: 'Por qué mirar en el terminador',
  why1: 'En el terminador, el Sol está saliendo o poniéndose para esa parte de la Luna, así que hasta las colinas pequeñas y las paredes de los cráteres proyectan sombras largas y negras. Mira el mismo cráter dos noches seguidas y verás cómo cambia. Los «mares» oscuros son antiguas llanuras de lava; las tierras altas claras son una corteza aún más antigua y muy golpeada.',
  why2: 'El mapa muestra la Luna como se ve desde el hemisferio norte, con el norte arriba; desde el hemisferio sur aparece al revés, así que marca la vista del sur para girarla. Con un telescopio con diagonal, además, se ve como en un espejo. Consulta las fases en el [calendario lunar](/es/calendario-lunar) y dónde están las naves en [lugares de alunizaje](/es/lugares-de-alunizaje).',
  credit:
    'Iluminación calculada en tu navegador a partir de la fase de la Luna con astronomy-engine; posiciones de los accidentes según el IAU Gazetteer of Planetary Nomenclature, redondeadas. No se tiene en cuenta la libración, el ligero bamboleo de la Luna.',
  faq: [
    {
      q: '¿Qué se puede ver en la Luna con prismáticos?',
      a: 'Los mares oscuros, los cráteres más grandes, como Tycho y Copérnico, y las cordilleras. Lo mejor está a lo largo del terminador, la línea entre el día y la noche en la Luna, donde las sombras son largas. El mapa muestra lo que hay en él esta noche.',
    },
    {
      q: '¿Por qué la luna llena es el peor momento para ver cráteres?',
      a: 'Con luna llena, el Sol ilumina de frente la cara que vemos, así que no hay sombras y los cráteres parecen planos. Cerca de los cuartos, la luz rasante proyecta sombras largas que hacen resaltar el relieve.',
    },
    {
      q: '¿Por qué la Luna se ve al revés desde el hemisferio sur?',
      a: 'Desde el hemisferio sur se mira hacia el norte para ver la Luna, así que su polo norte queda abajo en comparación con la vista desde Europa o Norteamérica. Marca la vista del sur en el mapa para girarla.',
    },
  ],
};

const pt: MoonMapMessages = {
  path: '/pt/mapa-da-lua',
  metaTitle: 'Mapa da Lua hoje à noite: crateras e mares no terminador',
  description:
    'Quais mares e crateras da Lua estão iluminados esta noite ou na noite que você escolher, quais estão no terminador, onde as sombras são longas, e a próxima semana.',
  crumb: 'Mapa da Lua',
  calendarCrumb: 'Calendário lunar',
  title: 'Mapa da Lua hoje à noite',
  lede: 'Quais mares e crateras da Lua recebem luz do Sol esta noite e quais estão no terminador, a linha entre o dia e a noite, onde as sombras longas fazem tudo se destacar no binóculo ou num telescópio pequeno.',
  phase: phaseIn('pt'),
  ...table(
    [
      'Mar da Tranquilidade',
      'Mar da Serenidade',
      'Mar das Chuvas',
      'Mar das Crises',
      'Mar da Fecundidade',
      'Mar do Néctar',
      'Mar das Nuvens',
      'Oceano das Tempestades',
      'Mar do Frio',
      'Mar dos Humores',
    ],
    ['Tranquilidade', 'Serenidade', 'Chuvas', 'Crises', 'Fecundidade', 'Néctar', 'Nuvens', 'Tempestades', 'Frio', 'Humores'],
  ),
  edge: { sunrise: 'nascer do Sol', sunset: 'pôr do Sol' },
  mapLabel: (pct, south) =>
    `A Lua esta noite, ${pct} iluminada, com mares e crateras marcados. ${south ? 'Sul para cima, como se vê do hemisfério sul.' : 'Norte para cima, como se vê do hemisfério norte.'}`,
  dateLabel: 'Outra noite (mapa às 21:00, seu horário)',
  backToTonight: 'Voltar para esta noite',
  southView: 'Vista do hemisfério sul (sul para cima)',
  night: (d) => cap(`${dtf('pt', { weekday: 'long' }).format(d)}, ${longDay('pt', d)}`),
  summary: (n, p, pct) => `${n ? `${n}: ` : ''}${p}, ${pct} do disco iluminado`,
  best: (picked, list) => `O melhor ${picked ? 'naquela noite' : 'hoje à noite'} no terminador: ${list}.`,
  noneOnLine: (picked) => `Nenhuma cratera grande no terminador ${picked ? 'naquela noite' : 'hoje à noite'}.`,
  dotsNote: 'Pontos vermelhos: crateras perto da linha do nascer ou do pôr do Sol. Perto da lua cheia, a luz do Sol cai de frente e as sombras somem, então fica difícil ver as crateras.',
  seasHeading: 'Mares iluminados',
  noSeas: 'Nenhum: é quase lua nova.',
  weekHeading: 'A próxima semana no terminador',
  weekIntro: 'A cada noite, às 21:00, a linha avança cerca de 12° pela Lua, então crateras diferentes se destacam a cada noite.',
  weekDay: (d, tz) => shortDay('pt', d, tz),
  weekFull: 'Lua cheia: sem sombras',
  weekNew: 'Lua nova: não aparece',
  weekNone: 'Nenhuma cratera grande na linha',
  whyHeading: 'Por que olhar para o terminador',
  why1: 'No terminador, o Sol está nascendo ou se pondo naquela parte da Lua, então até pequenas colinas e paredes de crateras projetam sombras longas e negras. Observe a mesma cratera em duas noites e você verá a mudança. Os “mares” escuros são antigas planícies de lava; as terras altas claras são uma crosta ainda mais antiga e muito castigada.',
  why2: 'O mapa mostra a Lua como é vista do hemisfério norte, com o norte para cima; do hemisfério sul ela aparece de cabeça para baixo, então marque a vista do sul para girá-la. Num telescópio com diagonal, a imagem também fica espelhada. Veja as fases no [calendário lunar](/pt/calendario-lunar) e onde estão as sondas em [locais de pouso na Lua](/pt/locais-de-pouso-na-lua).',
  credit:
    'Iluminação calculada no seu navegador a partir da fase da Lua com astronomy-engine; posições dos acidentes do IAU Gazetteer of Planetary Nomenclature, arredondadas. A libração, a leve oscilação da Lua, não é considerada.',
  faq: [
    {
      q: 'O que dá para ver na Lua com binóculo?',
      a: 'Os mares escuros, as maiores crateras, como Tycho e Copérnico, e as cadeias de montanhas. As melhores vistas ficam ao longo do terminador, a linha entre o dia e a noite na Lua, onde as sombras são longas. O mapa mostra o que está nele esta noite.',
    },
    {
      q: 'Por que a lua cheia é o pior momento para ver crateras?',
      a: 'Na lua cheia, o Sol ilumina de frente o lado voltado para nós, então não há sombras e as crateras parecem planas. Perto dos quartos, a luz baixa projeta sombras longas que destacam o relevo.',
    },
    {
      q: 'Por que a Lua parece de cabeça para baixo no Brasil?',
      a: 'No hemisfério sul, olhamos para o norte para ver a Lua, então o polo norte dela fica para baixo em comparação com a vista da Europa ou da América do Norte. Marque a vista do sul no mapa para girá-la.',
    },
  ],
};

const de: MoonMapMessages = {
  path: '/de/mondkarte',
  metaTitle: 'Mondkarte heute Nacht: Krater und Meere am Terminator',
  description:
    'Welche Meere und Krater heute Nacht oder in einer Nacht Ihrer Wahl beleuchtet sind, welche mit langen Schatten am Terminator liegen, und die kommende Woche.',
  crumb: 'Mondkarte',
  calendarCrumb: 'Mondkalender',
  title: 'Mondkarte für heute Nacht',
  lede: 'Welche Meere und Krater auf dem Mond heute Nacht im Sonnenlicht liegen und welche am Terminator, der Tag-Nacht-Grenze, wo lange Schatten sie im Fernglas oder kleinen Teleskop hervortreten lassen.',
  phase: phaseIn('de'),
  ...table(
    [
      'Meer der Ruhe',
      'Meer der Heiterkeit',
      'Regenmeer',
      'Meer der Gefahren',
      'Meer der Fruchtbarkeit',
      'Nektarmeer',
      'Wolkenmeer',
      'Ozean der Stürme',
      'Meer der Kälte',
      'Meer der Feuchtigkeit',
    ],
    ['Ruhe', 'Heiterkeit', 'Regenmeer', 'Gefahren', 'Fruchtbarkeit', 'Nektarmeer', 'Wolkenmeer', 'Stürme', 'Kälte', 'Feuchtigkeit'],
  ),
  edge: { sunrise: 'Sonnenaufgang', sunset: 'Sonnenuntergang' },
  mapLabel: (pct, south) =>
    `Der Mond heute Nacht, zu ${pct} beleuchtet, mit eingezeichneten Meeren und Kratern. ${south ? 'Süden oben, wie von der Südhalbkugel aus gesehen.' : 'Norden oben, wie von der Nordhalbkugel aus gesehen.'}`,
  dateLabel: 'Andere Nacht (Karte um 21:00 Uhr Ihrer Zeit)',
  backToTonight: 'Zurück zu heute Nacht',
  southView: 'Ansicht von der Südhalbkugel (Süden oben)',
  night: (d) => `${dtf('de', { weekday: 'long' }).format(d)}, ${longDay('de', d)}`,
  summary: (n, p, pct) => `${n ? `${n}: ` : ''}${p}, zu ${pct} beleuchtet`,
  best: (picked, list) => `Am Terminator ${picked ? 'in dieser Nacht' : 'heute Nacht'} besonders gut: ${list}.`,
  noneOnLine: (picked) => `${picked ? 'In dieser Nacht' : 'Heute Nacht'} liegen keine großen Krater am Terminator.`,
  dotsNote: 'Rote Punkte: Krater nahe der Linie von Sonnenaufgang oder Sonnenuntergang. Um Vollmond fällt das Sonnenlicht senkrecht ein und die Schatten verschwinden, deshalb sind Krater dann schwer zu sehen.',
  seasHeading: 'Beleuchtete Meere',
  noSeas: 'Keine: Es ist fast Neumond.',
  weekHeading: 'Die kommende Woche am Terminator',
  weekIntro: 'Von Abend zu Abend (jeweils 21:00 Uhr) wandert die Linie etwa 12° über den Mond, deshalb treten jede Nacht andere Krater hervor.',
  weekDay: (d, tz) => shortDay('de', d, tz),
  weekFull: 'Vollmond: keine Schatten',
  weekNew: 'Neumond: nicht zu sehen',
  weekNone: 'Keine großen Krater auf der Linie',
  whyHeading: 'Warum der Terminator der beste Ort zum Hinsehen ist',
  why1: 'Am Terminator geht für diesen Teil des Mondes gerade die Sonne auf oder unter, deshalb werfen selbst kleine Hügel und Kraterwälle lange schwarze Schatten. Beobachten Sie denselben Krater in zwei Nächten, und Sie sehen, wie er sich verändert. Die dunklen „Meere“ sind alte Lavaebenen; die hellen Hochländer sind noch ältere, zerschundene Kruste.',
  why2: 'Die Karte zeigt den Mond, wie er von der Nordhalbkugel aus mit Norden oben erscheint; von der Südhalbkugel aus steht er auf dem Kopf, also setzen Sie dort das Häkchen bei der Südansicht. Durch ein Teleskop mit Zenitspiegel ist das Bild außerdem seitenverkehrt. Die Phasen finden Sie im [Mondkalender](/de/mondkalender), die Landestellen unter [Mondlandestellen](/de/mondlandestellen).',
  credit:
    'Beleuchtung in Ihrem Browser mit astronomy-engine aus der Mondphase berechnet; Lage der Formationen aus dem IAU Gazetteer of Planetary Nomenclature, gerundet. Die Libration, das leichte Taumeln des Mondes, bleibt unberücksichtigt.',
  faq: [
    {
      q: 'Was sieht man mit dem Fernglas auf dem Mond?',
      a: 'Die dunklen Meere (Maria), die größten Krater wie Tycho und Kopernikus und Gebirgszüge. Am besten ist der Blick entlang des Terminators, der Tag-Nacht-Grenze auf dem Mond, wo die Schatten lang sind. Die Karte zeigt, was heute Nacht dort liegt.',
    },
    {
      q: 'Warum ist Vollmond die schlechteste Zeit für Krater?',
      a: 'Bei Vollmond scheint die Sonne senkrecht auf die uns zugewandte Seite, es gibt keine Schatten und die Krater wirken flach. Um die Halbmonde wirft das flache Licht lange Schatten, die das Relief hervorheben.',
    },
    {
      q: 'Warum steht der Mond in Australien auf dem Kopf?',
      a: 'Von der Südhalbkugel aus blickt man nach Norden, um den Mond zu sehen, deshalb zeigt sein Nordpol im Vergleich zur Sicht aus Europa nach unten. Setzen Sie auf der Karte das Häkchen bei der Südansicht, um ihn zu drehen.',
    },
  ],
};

const fr: MoonMapMessages = {
  path: '/fr/carte-de-la-lune',
  metaTitle: 'Carte de la Lune ce soir : cratères et mers sur le terminateur',
  description:
    'Les mers et cratères de la Lune éclairés ce soir ou la nuit de votre choix, ceux qui sont sur le terminateur, où les ombres sont longues, et la semaine à venir.',
  crumb: 'Carte de la Lune',
  calendarCrumb: 'Calendrier lunaire',
  title: 'Carte de la Lune ce soir',
  lede: 'Les mers et les cratères de la Lune éclairés par le Soleil ce soir, et ceux qui se trouvent sur le terminateur, la limite entre le jour et la nuit, où les longues ombres les font ressortir aux jumelles ou dans une petite lunette.',
  phase: phaseIn('fr'),
  ...table(
    [
      'mer de la Tranquillité',
      'mer de la Sérénité',
      'mer des Pluies',
      'mer des Crises',
      'mer de la Fécondité',
      'mer du Nectar',
      'mer des Nuées',
      'océan des Tempêtes',
      'mer du Froid',
      'mer des Humeurs',
    ],
    ['Tranquillité', 'Sérénité', 'Pluies', 'Crises', 'Fécondité', 'Nectar', 'Nuées', 'Tempêtes', 'Froid', 'Humeurs'],
  ),
  edge: { sunrise: 'lever du Soleil', sunset: 'coucher du Soleil' },
  mapLabel: (pct, south) =>
    `La Lune ce soir, éclairée à ${pct}, avec ses mers et ses cratères. ${south ? 'Sud en haut, comme vue de l’hémisphère Sud.' : 'Nord en haut, comme vue de l’hémisphère Nord.'}`,
  dateLabel: 'Une autre nuit (carte à 21 h, votre heure)',
  backToTonight: 'Revenir à ce soir',
  southView: 'Vue de l’hémisphère Sud (sud en haut)',
  night: (d) => cap(`${dtf('fr', { weekday: 'long' }).format(d)} ${longDay('fr', d)}`),
  summary: (n, p, pct) => `${n ? `${n} : ` : ''}${p}, ${pct} du disque éclairé`,
  best: (picked, list) => `Le plus beau sur le terminateur ${picked ? 'cette nuit-là' : 'ce soir'} : ${list}.`,
  noneOnLine: (picked) => `Aucun grand cratère sur le terminateur ${picked ? 'cette nuit-là' : 'ce soir'}.`,
  dotsNote: 'Points rouges : cratères proches de la ligne du lever ou du coucher du Soleil. Près de la pleine lune, la lumière tombe à la verticale et les ombres disparaissent : les cratères sont alors difficiles à voir.',
  seasHeading: 'Mers éclairées',
  noSeas: 'Aucune : c’est presque la nouvelle lune.',
  weekHeading: 'La semaine à venir sur le terminateur',
  weekIntro: 'D’un soir à l’autre (à 21 h), la ligne avance d’environ 12° sur la Lune : chaque nuit, d’autres cratères ressortent.',
  weekDay: (d, tz) => shortDay('fr', d, tz),
  weekFull: 'Pleine lune : pas d’ombres',
  weekNew: 'Nouvelle lune : invisible',
  weekNone: 'Aucun grand cratère sur la ligne',
  whyHeading: 'Pourquoi regarder le terminateur',
  why1: 'Sur le terminateur, le Soleil se lève ou se couche pour cette région de la Lune : même les petites collines et les remparts des cratères projettent de longues ombres noires. Observez le même cratère deux nuits de suite et vous le verrez changer. Les « mers » sombres sont d’anciennes plaines de lave ; les hauts plateaux clairs sont une croûte encore plus ancienne et criblée d’impacts.',
  why2: 'La carte montre la Lune vue de l’hémisphère Nord, nord en haut ; vue de l’hémisphère Sud, elle apparaît à l’envers : cochez la vue Sud pour la retourner. Dans une lunette avec renvoi coudé, l’image est aussi inversée comme dans un miroir. Les phases sont dans le [calendrier lunaire](/fr/calendrier-lunaire) et les atterrisseurs sur [sites d’alunissage](/fr/sites-d-alunissage).',
  credit:
    'Éclairage calculé dans votre navigateur à partir de la phase de la Lune avec astronomy-engine ; positions des formations d’après l’IAU Gazetteer of Planetary Nomenclature, arrondies. La libration, le léger balancement de la Lune, n’est pas prise en compte.',
  faq: [
    {
      q: 'Que peut-on voir sur la Lune aux jumelles ?',
      a: 'Les mers sombres, les plus grands cratères comme Tycho et Copernic, et les chaînes de montagnes. Le plus beau est le long du terminateur, la limite entre le jour et la nuit sur la Lune, où les ombres sont longues. La carte montre ce qui s’y trouve ce soir.',
    },
    {
      q: 'Pourquoi la pleine lune est-elle le pire moment pour voir les cratères ?',
      a: 'À la pleine lune, le Soleil éclaire de face la partie tournée vers nous : il n’y a pas d’ombres et les cratères paraissent plats. Vers les quartiers, la lumière rasante projette de longues ombres qui font ressortir le relief.',
    },
    {
      q: 'Pourquoi la Lune est-elle à l’envers vue de l’hémisphère Sud ?',
      a: 'Dans l’hémisphère Sud, on regarde vers le nord pour voir la Lune : son pôle Nord se retrouve en bas par rapport à la vue depuis l’Europe. Cochez la vue Sud sur la carte pour la retourner.',
    },
  ],
};

export const MOON_MAP_MESSAGES: Record<Locale, MoonMapMessages> = { en, es, pt, de, fr };
