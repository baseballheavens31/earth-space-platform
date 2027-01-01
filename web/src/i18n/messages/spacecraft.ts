/** Where are Voyager 1 and 2 now? (/spacecraft and twins). Distances, speeds and durations come in already formatted. */
import type { Locale } from '../locales';

export interface SpacecraftMessages {
  path: string;
  metaTitle: string;
  description: string;
  home: string;
  parent: string | null;
  crumb: string;
  title: string;
  lede: string;
  units: string;
  miles: string;
  km: string;
  loading: string;
  unavailable: string;
  isNow: (name: string) => string;
  fromEarth: (times: string) => string;
  signal: (oneWay: string, lightDay: 'over' | 'under' | null, ld: string, round: string, speed: string, v1: boolean) => string;
  instruments: (n: number) => string;
  scaleHeading: string;
  scaleNote: string;
  listHeading: string;
  launched: (year: number) => string;
  blurbs: Record<string, string>;
  dl: { earth: string; sun: string; signal: string; relative: string };
  oneWay: (d: string) => string;
  holding: string;
  movingAway: (speed: string) => string;
  movingCloser: (speed: string) => string;
  prediction: string;
  tableHeading: string;
  tableAria: string;
  caption: string;
  cols: { craft: string; earth: string; sun: string; oneWay: string; round: string; trend: string };
  steady: string;
  growing: (speed: string) => string;
  shrinking: (speed: string) => string;
  source: string;
  instrHeading: string;
  instrNote: string;
  instrAria: string;
  instrCaption: string;
  instrCol: string;
  instrNames: Record<string, string>;
  /** "On", "Off to save power, Feb 2025", "Off, failed 2007", with the date already worded. */
  state: (kind: 'on' | 'saved' | 'failed', when: string) => string;
  sourceLabel: string;
  aboutHeading: string;
  about1: string;
  about2: string;
  about3: [before: string, planets: string, middle: string, chart: string, after: string];
  /** One-way signal time: seconds, whole minutes, hours and minutes, or days and hours. */
  duration: (unit: 's' | 'min' | 'h' | 'd', a: string, b?: number) => string;
}

const en: SpacecraftMessages = {
  path: '/spacecraft',
  metaTitle: 'Where is Voyager 1 now? Live spacecraft distances',
  description:
    'Live distance of Voyager 1 and 2, New Horizons, the Webb telescope, Parker Solar Probe and 11 more spacecraft from Earth and the Sun, and their signal times.',
  home: 'Home',
  parent: 'Planets',
  crumb: 'Spacecraft',
  title: 'Where are Voyager 1 and 2 now?',
  lede: 'Live distances of Voyager, New Horizons, Webb and 13 more spacecraft from Earth and the Sun, worked out from NASA JPL’s trajectories, with how long their signals take to reach us.',
  units: 'Units',
  miles: 'Miles',
  km: 'Kilometres',
  loading: 'Loading spacecraft positions…',
  unavailable: 'Spacecraft distances are unavailable',
  isNow: (n) => `${n} is now`,
  fromEarth: (x) => `from Earth, ${x} times as far as the Sun`,
  signal: (o, ldk, ld, r, s, v1) =>
    `A radio signal from it takes ${o} to reach us${ldk === 'over' ? ', more than a full light-day' : ldk === 'under' ? `, just under a light-day (${ld})` : ''}; a command sent now gets its answer back after ${r}. It moves away from the Sun at ${s}${v1 ? '; its distance from Earth changes faster or slower through the year as Earth circles the Sun.' : '.'}`,
  instruments: (n) => `${n} of its 10 science instruments still on.`,
  scaleHeading: 'How far, on one scale',
  scaleNote:
    'Distance from Earth on a logarithmic scale: each step along the line is ten times farther than the last. Planets are marked for comparison at their average distance from the Sun.',
  listHeading: 'Every spacecraft, farthest first',
  launched: (y) => `Launched ${y}.`,
  blurbs: {},
  dl: { earth: 'From Earth', sun: 'From the Sun', signal: 'Signal time', relative: 'Relative to the Sun' },
  oneWay: (d) => `${d} one way`,
  holding: 'Holding its distance',
  movingAway: (s) => `Moving away at ${s}`,
  movingCloser: (s) => `Moving closer at ${s}`,
  prediction: 'No longer in contact: position is JPL’s prediction.',
  tableHeading: 'At a glance',
  tableAria: 'Spacecraft at a glance, scrolls sideways',
  caption: 'Distance of each spacecraft from Earth and the Sun, signal times and whether it is getting closer to Earth',
  cols: { craft: 'Spacecraft', earth: 'From Earth', sun: 'From the Sun', oneWay: 'Signal, one way', round: 'Round trip', trend: 'Distance from Earth' },
  steady: 'Steady',
  growing: (s) => `Growing at ${s}`,
  shrinking: (s) => `Shrinking at ${s}`,
  source: 'NASA JPL Horizons (copied daily)',
  instrHeading: 'Which Voyager instruments still work?',
  instrNote:
    'Each Voyager runs on a nuclear power source that gives about 4 watts less every year, so NASA switches instruments off one by one. As NASA listed them when we checked on 31 December 2026:',
  instrAria: 'Voyager instruments, scrolls sideways',
  instrCaption: 'State of each Voyager science instrument',
  instrCol: 'Instrument',
  instrNames: {},
  state: (k, w) => (k === 'on' ? 'On' : k === 'saved' ? `Off to save power, ${w}` : `Off, failed ${w}`),
  sourceLabel: 'Source: NASA,',
  aboutHeading: 'About these numbers',
  about1:
    'Positions come from NASA JPL’s Horizons system, which holds the reconstructed and planned paths of each spacecraft. We copy them once a day and fill in between, so the counters move as the spacecraft do. An au (astronomical unit) is the average distance from Earth to the Sun, about 150 million km or 93 million miles.',
  about2:
    'The distance from Earth to Voyager 1 rises and falls a little through the year: for part of the year Earth moves toward it faster than Voyager moves away. On 18 November 2026, by NASA’s count, Voyager 1 became the first spacecraft to be one light-day from Earth, about 25.9 billion km (16.1 billion miles), so a message to it and its reply take two days.',
  about3: ['See where the planets are on the ', 'planets page', ', or the ', 'star chart', ' for what’s in your sky tonight.'],
  duration: (u, a, b) =>
    u === 's' ? `${a} seconds` : u === 'min' ? `${a} minutes` : u === 'h' ? `${a} hour${a === '1' ? '' : 's'} ${b} min` : `${a} days ${b} hours`,
};

const es: SpacecraftMessages = {
  path: '/es/donde-esta-la-voyager',
  metaTitle: '¿Dónde está la Voyager 1? Distancia de las sondas en directo',
  description:
    'A qué distancia de la Tierra y del Sol están la Voyager 1 y 2, New Horizons, el telescopio Webb, la Parker Solar Probe y otras 11 naves, y cuánto tarda su señal.',
  home: 'Inicio',
  parent: null,
  crumb: 'Dónde está la Voyager',
  title: '¿Dónde están ahora la Voyager 1 y la Voyager 2?',
  lede: 'La distancia en directo de las Voyager, New Horizons, el Webb y otras 13 naves a la Tierra y al Sol, calculada con las trayectorias del JPL de la NASA, y cuánto tardan sus señales en llegarnos.',
  units: 'Unidades',
  miles: 'Millas',
  km: 'Kilómetros',
  loading: 'Cargando la posición de las naves…',
  unavailable: 'Las distancias de las naves no están disponibles',
  isNow: (n) => `La ${n} está ahora a`,
  fromEarth: (x) => `de la Tierra, ${x} veces más lejos que el Sol`,
  signal: (o, ldk, ld, r, s, v1) =>
    `Una señal de radio suya tarda ${o} en llegarnos${ldk === 'over' ? ', más de un día luz completo' : ldk === 'under' ? `, poco menos de un día luz (${ld})` : ''}; una orden enviada ahora recibe respuesta al cabo de ${r}. Se aleja del Sol a ${s}${v1 ? '; su distancia a la Tierra cambia más deprisa o más despacio a lo largo del año, porque la Tierra gira alrededor del Sol.' : '.'}`,
  instruments: (n) => `${n} de sus 10 instrumentos científicos siguen encendidos.`,
  scaleHeading: 'A qué distancia, en una sola escala',
  scaleNote:
    'Distancia a la Tierra en escala logarítmica: cada paso a lo largo de la línea está diez veces más lejos que el anterior. Los planetas se marcan para comparar, a su distancia media del Sol.',
  listHeading: 'Todas las naves, de la más lejana a la más cercana',
  launched: (y) => `Lanzamiento: ${y}.`,
  blurbs: {
    'Voyager 1': 'El objeto fabricado por el ser humano más lejano. Pasó junto a Júpiter y Saturno, y en 2012 salió de la heliosfera hacia el espacio interestelar.',
    'Voyager 2': 'La única nave que ha visitado Urano y Neptuno. Entró en el espacio interestelar en 2018.',
    'Pioneer 10': 'La primera en cruzar el cinturón de asteroides y pasar junto a Júpiter. Su última señal llegó a la Tierra en 2003; esta es la posición en la que debería estar ahora.',
    'Pioneer 11': 'La primera en pasar junto a Saturno, en 1979. El contacto terminó en 1995; esta es la posición en la que debería estar ahora.',
    'New Horizons': 'Pasó junto a Plutón en 2015 y junto a Arrokoth, un objeto del cinturón de Kuiper, en 2019, y sigue alejándose.',
    Juno: 'En órbita alrededor de Júpiter desde 2016, estudiando sus tormentas, su interior y sus lunas.',
    Lucy: 'De gira por los asteroides, entre ellos los troyanos que comparten la órbita de Júpiter alrededor del Sol.',
    'Europa Clipper': 'De camino a Júpiter para estudiar su luna helada Europa y el océano que hay bajo su corteza.',
    Juice: 'Misión europea de camino a las lunas heladas de Júpiter: Ganímedes, Calisto y Europa.',
    Psyche: 'De camino a Psique, un asteroide que podría ser el núcleo metálico al descubierto de un planeta destrozado.',
    'OSIRIS-APEX': 'Como OSIRIS-REx trajo a la Tierra en 2023 una muestra del asteroide Bennu; ahora va hacia el asteroide Apofis.',
    Hera: 'Misión europea a la pareja de asteroides Dídimo y Dimorfo, contra la que chocó en 2022 la nave DART de la NASA.',
    BepiColombo: 'Misión europea y japonesa a Mercurio, el planeta más cercano al Sol.',
    'Solar Orbiter': 'Gira alrededor del Sol e inclina su órbita para tomar las primeras imágenes de los polos del Sol.',
    'Parker Solar Probe': 'Atraviesa la atmósfera exterior del Sol; en su punto más cercano es el objeto más rápido fabricado por el ser humano.',
    'James Webb Space Telescope': 'El mayor telescopio espacial; gira alrededor del Sol cerca de un punto de equilibrio situado a unos 1,5 millones de km más allá de la órbita de la Luna.',
  },
  dl: { earth: 'Desde la Tierra', sun: 'Desde el Sol', signal: 'Tiempo de la señal', relative: 'Respecto al Sol' },
  oneWay: (d) => `${d} de ida`,
  holding: 'Mantiene su distancia',
  movingAway: (s) => `Se aleja a ${s}`,
  movingCloser: (s) => `Se acerca a ${s}`,
  prediction: 'Ya sin contacto: la posición es la predicción del JPL.',
  tableHeading: 'De un vistazo',
  tableAria: 'Las naves de un vistazo, se desplaza en horizontal',
  caption: 'Distancia de cada nave a la Tierra y al Sol, tiempos de la señal y si se está acercando a la Tierra',
  cols: { craft: 'Nave', earth: 'Desde la Tierra', sun: 'Desde el Sol', oneWay: 'Señal, solo ida', round: 'Ida y vuelta', trend: 'Distancia a la Tierra' },
  steady: 'Estable',
  growing: (s) => `Aumenta a ${s}`,
  shrinking: (s) => `Disminuye a ${s}`,
  source: 'NASA JPL Horizons (copiado cada día)',
  instrHeading: '¿Qué instrumentos de las Voyager siguen funcionando?',
  instrNote:
    'Cada Voyager funciona con una fuente de energía nuclear que da unos 4 vatios menos cada año, así que la NASA va apagando los instrumentos uno a uno. Así los indicaba la NASA cuando lo comprobamos el 31 de diciembre de 2026:',
  instrAria: 'Instrumentos de las Voyager, se desplaza en horizontal',
  instrCaption: 'Estado de cada instrumento científico de las Voyager',
  instrCol: 'Instrumento',
  instrNames: {
    Magnetometer: 'Magnetómetro',
    'Plasma wave instrument': 'Instrumento de ondas de plasma',
    'Cosmic ray instrument': 'Instrumento de rayos cósmicos',
    'Low-energy charged particles': 'Partículas cargadas de baja energía',
    'Plasma science': 'Ciencia del plasma',
    Cameras: 'Cámaras',
    'Infrared spectrometer': 'Espectrómetro infrarrojo',
    Photopolarimeter: 'Fotopolarímetro',
    'Planetary radio astronomy': 'Radioastronomía planetaria',
    'Ultraviolet spectrometer': 'Espectrómetro ultravioleta',
  },
  state: (k, w) => (k === 'on' ? 'Encendido' : k === 'saved' ? `Apagado para ahorrar energía, ${w}` : `Apagado, averiado en ${w}`),
  sourceLabel: 'Fuente: NASA,',
  aboutHeading: 'Sobre estas cifras',
  about1:
    'Las posiciones proceden del sistema Horizons del JPL de la NASA, que guarda las trayectorias reconstruidas y previstas de cada nave. Las copiamos una vez al día y calculamos los valores intermedios, así que los contadores avanzan a la vez que las naves. Una ua (unidad astronómica) es la distancia media de la Tierra al Sol, unos 150 millones de km.',
  about2:
    'La distancia de la Tierra a la Voyager 1 sube y baja un poco a lo largo del año: durante parte del año la Tierra se acerca a ella más deprisa de lo que la Voyager se aleja. El 18 de noviembre de 2026, según la NASA, la Voyager 1 se convirtió en la primera nave en estar a un día luz de la Tierra, unos 25 900 millones de km, así que un mensaje y su respuesta tardan dos días.',
  about3: ['Mira dónde están los planetas en la ', 'página de los planetas', ', o el ', 'mapa estelar', ' para ver qué hay en tu cielo esta noche.'],
  duration: (u, a, b) =>
    u === 's' ? `${a} segundos` : u === 'min' ? `${a} minutos` : u === 'h' ? `${a} ${a === '1' ? 'hora' : 'horas'} ${b} min` : `${a} días ${b} horas`,
};

const pt: SpacecraftMessages = {
  path: '/pt/onde-esta-a-voyager',
  metaTitle: 'Onde está a Voyager 1 agora? Distância das sondas ao vivo',
  description:
    'A distância ao vivo da Voyager 1 e 2, da New Horizons, do telescópio Webb, da Parker Solar Probe e de mais 11 naves até a Terra e o Sol, e o tempo do sinal.',
  home: 'Início',
  parent: null,
  crumb: 'Onde está a Voyager',
  title: 'Onde estão agora a Voyager 1 e a Voyager 2?',
  lede: 'A distância ao vivo das Voyager, da New Horizons, do Webb e de mais 13 naves até a Terra e o Sol, calculada com as trajetórias do JPL da NASA, e quanto tempo os sinais delas levam para chegar até nós.',
  units: 'Unidades',
  miles: 'Milhas',
  km: 'Quilômetros',
  loading: 'Carregando a posição das naves…',
  unavailable: 'As distâncias das naves não estão disponíveis',
  isNow: (n) => `A ${n} está agora a`,
  fromEarth: (x) => `da Terra, ${x} vezes a distância até o Sol`,
  signal: (o, ldk, ld, r, s, v1) =>
    `Um sinal de rádio dela leva ${o} para chegar até nós${ldk === 'over' ? ', mais de um dia-luz inteiro' : ldk === 'under' ? `, pouco menos de um dia-luz (${ld})` : ''}; um comando enviado agora recebe resposta depois de ${r}. Ela se afasta do Sol a ${s}${v1 ? '; a distância até a Terra muda mais rápido ou mais devagar ao longo do ano, porque a Terra gira em volta do Sol.' : '.'}`,
  instruments: (n) => `${n} dos seus 10 instrumentos científicos ainda ligados.`,
  scaleHeading: 'A que distância, numa só escala',
  scaleNote:
    'Distância até a Terra em escala logarítmica: cada passo ao longo da linha é dez vezes mais longe que o anterior. Os planetas aparecem para comparação, na distância média deles até o Sol.',
  listHeading: 'Todas as naves, da mais distante à mais próxima',
  launched: (y) => `Lançamento: ${y}.`,
  blurbs: {
    'Voyager 1': 'O objeto feito pelo ser humano mais distante. Passou por Júpiter e Saturno e, em 2012, saiu da heliosfera para o espaço interestelar.',
    'Voyager 2': 'A única nave a visitar Urano e Netuno. Entrou no espaço interestelar em 2018.',
    'Pioneer 10': 'A primeira a cruzar o cinturão de asteroides e passar por Júpiter. O último sinal dela chegou à Terra em 2003; esta é a posição em que deve estar agora.',
    'Pioneer 11': 'A primeira a passar por Saturno, em 1979. O contato acabou em 1995; esta é a posição em que deve estar agora.',
    'New Horizons': 'Passou por Plutão em 2015 e por Arrokoth, um objeto do cinturão de Kuiper, em 2019, e continua se afastando.',
    Juno: 'Em órbita de Júpiter desde 2016, estudando as tempestades, o interior e as luas do planeta.',
    Lucy: 'Numa viagem por asteroides, incluindo os troianos, que dividem com Júpiter a órbita em volta do Sol.',
    'Europa Clipper': 'A caminho de Júpiter para estudar a lua gelada Europa e o oceano sob a sua crosta.',
    Juice: 'Missão europeia a caminho das luas geladas de Júpiter: Ganimedes, Calisto e Europa.',
    Psyche: 'A caminho de Psiquê, um asteroide que pode ser o núcleo metálico exposto de um planeta despedaçado.',
    'OSIRIS-APEX': 'Como OSIRIS-REx, trouxe à Terra em 2023 uma amostra do asteroide Bennu; agora segue para o asteroide Apófis.',
    Hera: 'Missão europeia ao par de asteroides Dídimo e Dimorfo, atingido em 2022 pela nave DART da NASA.',
    BepiColombo: 'Missão europeia e japonesa a Mercúrio, o planeta mais próximo do Sol.',
    'Solar Orbiter': 'Dá voltas em torno do Sol e inclina a órbita para tirar as primeiras imagens dos polos do Sol.',
    'Parker Solar Probe': 'Mergulha na atmosfera externa do Sol; no ponto mais próximo, é o objeto mais rápido já feito pelo ser humano.',
    'James Webb Space Telescope': 'O maior telescópio espacial; gira em volta do Sol perto de um ponto de equilíbrio a cerca de 1,5 milhão de km além da órbita da Lua.',
  },
  dl: { earth: 'Da Terra', sun: 'Do Sol', signal: 'Tempo do sinal', relative: 'Em relação ao Sol' },
  oneWay: (d) => `${d} só de ida`,
  holding: 'Mantendo a distância',
  movingAway: (s) => `Afastando-se a ${s}`,
  movingCloser: (s) => `Aproximando-se a ${s}`,
  prediction: 'Sem contato: a posição é a previsão do JPL.',
  tableHeading: 'Resumo',
  tableAria: 'Resumo das naves, rola para o lado',
  caption: 'Distância de cada nave até a Terra e o Sol, tempos do sinal e se está se aproximando da Terra',
  cols: { craft: 'Nave', earth: 'Da Terra', sun: 'Do Sol', oneWay: 'Sinal, só ida', round: 'Ida e volta', trend: 'Distância da Terra' },
  steady: 'Estável',
  growing: (s) => `Aumentando a ${s}`,
  shrinking: (s) => `Diminuindo a ${s}`,
  source: 'NASA JPL Horizons (copiado diariamente)',
  instrHeading: 'Quais instrumentos das Voyager ainda funcionam?',
  instrNote:
    'Cada Voyager funciona com uma fonte de energia nuclear que rende cerca de 4 watts a menos por ano, por isso a NASA vai desligando os instrumentos um a um. Assim a NASA os listava quando conferimos, em 31 de dezembro de 2026:',
  instrAria: 'Instrumentos das Voyager, rola para o lado',
  instrCaption: 'Situação de cada instrumento científico das Voyager',
  instrCol: 'Instrumento',
  instrNames: {
    Magnetometer: 'Magnetômetro',
    'Plasma wave instrument': 'Instrumento de ondas de plasma',
    'Cosmic ray instrument': 'Instrumento de raios cósmicos',
    'Low-energy charged particles': 'Partículas carregadas de baixa energia',
    'Plasma science': 'Ciência do plasma',
    Cameras: 'Câmeras',
    'Infrared spectrometer': 'Espectrômetro infravermelho',
    Photopolarimeter: 'Fotopolarímetro',
    'Planetary radio astronomy': 'Radioastronomia planetária',
    'Ultraviolet spectrometer': 'Espectrômetro ultravioleta',
  },
  state: (k, w) => (k === 'on' ? 'Ligado' : k === 'saved' ? `Desligado para poupar energia, ${w}` : `Desligado, com defeito em ${w}`),
  sourceLabel: 'Fonte: NASA,',
  aboutHeading: 'Sobre estes números',
  about1:
    'As posições vêm do sistema Horizons do JPL da NASA, que guarda as trajetórias reconstruídas e planejadas de cada nave. Copiamos os dados uma vez por dia e calculamos os valores intermediários, então os contadores andam junto com as naves. Uma UA (unidade astronômica) é a distância média da Terra ao Sol, cerca de 150 milhões de km.',
  about2:
    'A distância da Terra à Voyager 1 sobe e desce um pouco ao longo do ano: durante parte do ano a Terra se aproxima dela mais rápido do que a Voyager se afasta. Em 18 de novembro de 2026, pela conta da NASA, a Voyager 1 se tornou a primeira nave a ficar a um dia-luz da Terra, cerca de 25,9 bilhões de km, então uma mensagem e a resposta levam dois dias.',
  about3: ['Veja onde estão os planetas na ', 'página dos planetas', ', ou o ', 'mapa celeste', ' para saber o que há no seu céu esta noite.'],
  duration: (u, a, b) =>
    u === 's' ? `${a} segundos` : u === 'min' ? `${a} minutos` : u === 'h' ? `${a} ${a === '1' ? 'hora' : 'horas'} ${b} min` : `${a} dias ${b} horas`,
};

const de: SpacecraftMessages = {
  path: '/de/wo-ist-voyager',
  metaTitle: 'Wo ist Voyager 1 jetzt? Entfernung der Raumsonden live',
  description:
    'Die Entfernung von Voyager 1 und 2, New Horizons, dem Webb-Teleskop, der Parker Solar Probe und 11 weiteren Raumsonden zu Erde und Sonne, live, mit Signallaufzeit.',
  home: 'Startseite',
  parent: null,
  crumb: 'Wo ist Voyager?',
  title: 'Wo sind Voyager 1 und 2 jetzt?',
  lede: 'Die Entfernung von Voyager, New Horizons, Webb und 13 weiteren Raumsonden zu Erde und Sonne, live, berechnet aus den Bahnen des NASA JPL, und wie lange ihre Signale bis zu uns brauchen.',
  units: 'Einheiten',
  miles: 'Meilen',
  km: 'Kilometer',
  loading: 'Positionen der Raumsonden werden geladen…',
  unavailable: 'Die Entfernungen der Raumsonden sind nicht verfügbar',
  isNow: (n) => `${n} ist jetzt`,
  fromEarth: (x) => `von der Erde entfernt, ${x}-mal so weit wie die Sonne`,
  signal: (o, ldk, ld, r, s, v1) =>
    `Ein Funksignal von ihr braucht ${o} bis zu uns${ldk === 'over' ? ', mehr als einen ganzen Lichttag' : ldk === 'under' ? `, knapp einen Lichttag (${ld})` : ''}; auf einen jetzt gesendeten Befehl kommt die Antwort nach ${r}. Sie entfernt sich mit ${s} von der Sonne${v1 ? '; ihre Entfernung zur Erde ändert sich im Lauf des Jahres schneller oder langsamer, weil die Erde die Sonne umkreist.' : '.'}`,
  instruments: (n) => `${n} ihrer 10 wissenschaftlichen Instrumente sind noch eingeschaltet.`,
  scaleHeading: 'Wie weit, auf einer Skala',
  scaleNote:
    'Entfernung von der Erde auf einer logarithmischen Skala: Jeder Schritt entlang der Linie ist zehnmal so weit wie der vorige. Zum Vergleich sind Planeten in ihrem mittleren Abstand zur Sonne markiert.',
  listHeading: 'Alle Raumsonden, die fernste zuerst',
  launched: (y) => `Gestartet ${y}.`,
  blurbs: {
    'Voyager 1': 'Das fernste von Menschen gebaute Objekt. Flog an Jupiter und Saturn vorbei und verließ 2012 die Heliosphäre in den interstellaren Raum.',
    'Voyager 2': 'Die einzige Sonde, die Uranus und Neptun besucht hat. Erreichte 2018 den interstellaren Raum.',
    'Pioneer 10': 'Durchquerte als erste den Asteroidengürtel und flog an Jupiter vorbei. Ihr letztes Signal erreichte die Erde 2003; hier sollte sie jetzt sein.',
    'Pioneer 11': 'Flog 1979 als erste an Saturn vorbei. Der Kontakt endete 1995; hier sollte sie jetzt sein.',
    'New Horizons': 'Flog 2015 an Pluto und 2019 am Kuipergürtel-Objekt Arrokoth vorbei und fliegt weiter hinaus.',
    Juno: 'Umkreist seit 2016 Jupiter und erforscht seine Stürme, sein Inneres und seine Monde.',
    Lucy: 'Auf einer Reise zu Asteroiden, darunter die Trojaner, die mit Jupiter die Bahn um die Sonne teilen.',
    'Europa Clipper': 'Unterwegs zu Jupiter, um den Eismond Europa und den Ozean unter seiner Kruste zu erforschen.',
    Juice: 'Europäische Mission, unterwegs zu den Eismonden des Jupiter: Ganymed, Kallisto und Europa.',
    Psyche: 'Unterwegs zu Psyche, einem Asteroiden, der der freiliegende Metallkern eines zerbrochenen Planeten sein könnte.',
    'OSIRIS-APEX': 'Brachte als OSIRIS-REx 2023 eine Probe des Asteroiden Bennu zur Erde; fliegt jetzt zum Asteroiden Apophis.',
    Hera: 'Europäische Mission zum Asteroidenpaar Didymos und Dimorphos, das die NASA-Sonde DART 2022 getroffen hat.',
    BepiColombo: 'Europäisch-japanische Mission zum Merkur, dem sonnennächsten Planeten.',
    'Solar Orbiter': 'Umkreist die Sonne und neigt seine Bahn, um die ersten Bilder der Sonnenpole aufzunehmen.',
    'Parker Solar Probe': 'Taucht durch die äußere Atmosphäre der Sonne; an ihrem sonnennächsten Punkt ist sie das schnellste von Menschen gebaute Objekt.',
    'James Webb Space Telescope': 'Das größte Weltraumteleskop; umkreist die Sonne nahe einem Gleichgewichtspunkt etwa 1,5 Millionen km jenseits der Mondbahn.',
  },
  dl: { earth: 'Von der Erde', sun: 'Von der Sonne', signal: 'Signallaufzeit', relative: 'Gegenüber der Sonne' },
  oneWay: (d) => `${d} (einfach)`,
  holding: 'Hält ihren Abstand',
  movingAway: (s) => `Entfernt sich mit ${s}`,
  movingCloser: (s) => `Nähert sich mit ${s}`,
  prediction: 'Kein Kontakt mehr: Die Position ist die Vorhersage des JPL.',
  tableHeading: 'Auf einen Blick',
  tableAria: 'Raumsonden auf einen Blick, seitlich scrollbar',
  caption: 'Entfernung jeder Raumsonde zu Erde und Sonne, Signallaufzeiten und ob sie der Erde näher kommt',
  cols: { craft: 'Raumsonde', earth: 'Von der Erde', sun: 'Von der Sonne', oneWay: 'Signal, einfach', round: 'Hin und zurück', trend: 'Abstand zur Erde' },
  steady: 'Gleichbleibend',
  growing: (s) => `Wächst mit ${s}`,
  shrinking: (s) => `Schrumpft mit ${s}`,
  source: 'NASA JPL Horizons (täglich kopiert)',
  instrHeading: 'Welche Voyager-Instrumente funktionieren noch?',
  instrNote:
    'Jede Voyager läuft mit einer nuklearen Energiequelle, die jedes Jahr etwa 4 Watt weniger liefert, deshalb schaltet die NASA ein Instrument nach dem anderen ab. So führte die NASA sie auf, als wir am 31. Dezember 2026 nachgesehen haben:',
  instrAria: 'Voyager-Instrumente, seitlich scrollbar',
  instrCaption: 'Zustand jedes wissenschaftlichen Instruments der Voyager-Sonden',
  instrCol: 'Instrument',
  instrNames: {
    Magnetometer: 'Magnetometer',
    'Plasma wave instrument': 'Plasmawellen-Instrument',
    'Cosmic ray instrument': 'Instrument für kosmische Strahlung',
    'Low-energy charged particles': 'Niederenergetische geladene Teilchen',
    'Plasma science': 'Plasma-Experiment',
    Cameras: 'Kameras',
    'Infrared spectrometer': 'Infrarotspektrometer',
    Photopolarimeter: 'Photopolarimeter',
    'Planetary radio astronomy': 'Planetare Radioastronomie',
    'Ultraviolet spectrometer': 'Ultraviolettspektrometer',
  },
  state: (k, w) => (k === 'on' ? 'Ein' : k === 'saved' ? `Aus, um Strom zu sparen, ${w}` : `Aus, ausgefallen ${w}`),
  sourceLabel: 'Quelle: NASA,',
  aboutHeading: 'Zu diesen Zahlen',
  about1:
    'Die Positionen stammen aus dem Horizons-System des NASA JPL, das die rekonstruierten und geplanten Bahnen jeder Sonde enthält. Wir kopieren sie einmal am Tag und rechnen dazwischen weiter, so laufen die Zähler mit den Sonden mit. Eine AE (Astronomische Einheit) ist der mittlere Abstand der Erde zur Sonne, etwa 150 Millionen km.',
  about2:
    'Die Entfernung der Erde zu Voyager 1 steigt und fällt im Lauf des Jahres ein wenig: Einen Teil des Jahres bewegt sich die Erde schneller auf sie zu, als Voyager sich entfernt. Am 18. November 2026 wurde Voyager 1 nach Zählung der NASA die erste Raumsonde, die einen Lichttag von der Erde entfernt ist, etwa 25,9 Milliarden km; eine Nachricht an sie und ihre Antwort brauchen also zwei Tage.',
  about3: ['Wo die Planeten stehen, zeigt die ', 'Planetenseite', ', was heute Nacht an Ihrem Himmel zu sehen ist, die ', 'Sternkarte', '.'],
  duration: (u, a, b) =>
    u === 's' ? `${a} Sekunden` : u === 'min' ? `${a} Minuten` : u === 'h' ? `${a} ${a === '1' ? 'Stunde' : 'Stunden'} ${b} min` : `${a} Tage ${b} Stunden`,
};

const fr: SpacecraftMessages = {
  path: '/fr/ou-est-voyager',
  metaTitle: 'Où est Voyager 1 ? Distance des sondes spatiales en direct',
  description:
    'Distance en direct de Voyager 1 et 2, New Horizons, du télescope Webb, de Parker Solar Probe et de 11 autres sondes à la Terre et au Soleil, et temps du signal.',
  home: 'Accueil',
  parent: null,
  crumb: 'Où est Voyager ?',
  title: 'Où sont Voyager 1 et 2 aujourd’hui ?',
  lede: 'La distance en direct des Voyager, de New Horizons, de Webb et de 13 autres sondes à la Terre et au Soleil, calculée d’après les trajectoires du JPL de la NASA, et le temps que mettent leurs signaux à nous parvenir.',
  units: 'Unités',
  miles: 'Miles',
  km: 'Kilomètres',
  loading: 'Chargement de la position des sondes…',
  unavailable: 'Les distances des sondes ne sont pas disponibles',
  isNow: (n) => `${n} est maintenant à`,
  fromEarth: (x) => `de la Terre, ${x} fois plus loin que le Soleil`,
  signal: (o, ldk, ld, r, s, v1) =>
    `Un signal radio de la sonde met ${o} à nous parvenir${ldk === 'over' ? ', plus d’un jour-lumière entier' : ldk === 'under' ? `, un peu moins d’un jour-lumière (${ld})` : ''} ; une commande envoyée maintenant reçoit sa réponse au bout de ${r}. Elle s’éloigne du Soleil à ${s}${v1 ? ' ; sa distance à la Terre varie plus ou moins vite au fil de l’année, car la Terre tourne autour du Soleil.' : '.'}`,
  instruments: (n) => `${n} de ses 10 instruments scientifiques sont encore allumés.`,
  scaleHeading: 'À quelle distance, sur une seule échelle',
  scaleNote:
    'Distance à la Terre sur une échelle logarithmique : chaque pas le long de la ligne est dix fois plus loin que le précédent. Les planètes sont indiquées pour comparaison, à leur distance moyenne du Soleil.',
  listHeading: 'Toutes les sondes, de la plus lointaine à la plus proche',
  launched: (y) => `Lancement : ${y}.`,
  blurbs: {
    'Voyager 1': 'L’objet fabriqué par l’homme le plus lointain. Elle a survolé Jupiter et Saturne, puis a quitté l’héliosphère pour l’espace interstellaire en 2012.',
    'Voyager 2': 'La seule sonde à avoir visité Uranus et Neptune. Elle est entrée dans l’espace interstellaire en 2018.',
    'Pioneer 10': 'La première à traverser la ceinture d’astéroïdes et à survoler Jupiter. Son dernier signal est arrivé sur Terre en 2003 ; voici où elle devrait se trouver aujourd’hui.',
    'Pioneer 11': 'La première à survoler Saturne, en 1979. Le contact a pris fin en 1995 ; voici où elle devrait se trouver aujourd’hui.',
    'New Horizons': 'A survolé Pluton en 2015 et Arrokoth, un objet de la ceinture de Kuiper, en 2019, et continue de s’éloigner.',
    Juno: 'En orbite autour de Jupiter depuis 2016, elle étudie ses tempêtes, son intérieur et ses lunes.',
    Lucy: 'En tournée parmi les astéroïdes, dont les troyens qui partagent l’orbite de Jupiter autour du Soleil.',
    'Europa Clipper': 'En route vers Jupiter pour étudier sa lune glacée Europe et l’océan caché sous sa croûte.',
    Juice: 'Mission européenne en route vers les lunes glacées de Jupiter : Ganymède, Callisto et Europe.',
    Psyche: 'En route vers Psyché, un astéroïde qui pourrait être le noyau métallique à nu d’une planète brisée.',
    'OSIRIS-APEX': 'Sous le nom d’OSIRIS-REx, elle a rapporté sur Terre en 2023 un échantillon de l’astéroïde Bennu ; elle se dirige maintenant vers l’astéroïde Apophis.',
    Hera: 'Mission européenne vers le couple d’astéroïdes Didymos et Dimorphos, percuté en 2022 par la sonde DART de la NASA.',
    BepiColombo: 'Mission européenne et japonaise vers Mercure, la planète la plus proche du Soleil.',
    'Solar Orbiter': 'Tourne autour du Soleil en inclinant son orbite pour prendre les premières images des pôles du Soleil.',
    'Parker Solar Probe': 'Plonge dans l’atmosphère extérieure du Soleil ; au plus près, c’est l’objet le plus rapide jamais fabriqué par l’homme.',
    'James Webb Space Telescope': 'Le plus grand télescope spatial ; il tourne autour du Soleil près d’un point d’équilibre situé à environ 1,5 million de km au-delà de l’orbite de la Lune.',
  },
  dl: { earth: 'Depuis la Terre', sun: 'Depuis le Soleil', signal: 'Temps du signal', relative: 'Par rapport au Soleil' },
  oneWay: (d) => `${d} aller simple`,
  holding: 'Garde sa distance',
  movingAway: (s) => `S’éloigne à ${s}`,
  movingCloser: (s) => `Se rapproche à ${s}`,
  prediction: 'Plus de contact : la position est la prévision du JPL.',
  tableHeading: 'En bref',
  tableAria: 'Les sondes en bref, défilement horizontal',
  caption: 'Distance de chaque sonde à la Terre et au Soleil, temps du signal et si elle se rapproche de la Terre',
  cols: { craft: 'Sonde', earth: 'Depuis la Terre', sun: 'Depuis le Soleil', oneWay: 'Signal, aller simple', round: 'Aller-retour', trend: 'Distance à la Terre' },
  steady: 'Stable',
  growing: (s) => `Augmente de ${s}`,
  shrinking: (s) => `Diminue de ${s}`,
  source: 'NASA JPL Horizons (copié chaque jour)',
  instrHeading: 'Quels instruments des Voyager fonctionnent encore ?',
  instrNote:
    'Chaque Voyager fonctionne avec une source d’énergie nucléaire qui fournit environ 4 watts de moins chaque année : la NASA éteint donc les instruments un par un. Voici la liste de la NASA telle que nous l’avons vérifiée le 31 décembre 2026 :',
  instrAria: 'Instruments des Voyager, défilement horizontal',
  instrCaption: 'État de chaque instrument scientifique des Voyager',
  instrCol: 'Instrument',
  instrNames: {
    Magnetometer: 'Magnétomètre',
    'Plasma wave instrument': 'Instrument d’ondes de plasma',
    'Cosmic ray instrument': 'Instrument de rayons cosmiques',
    'Low-energy charged particles': 'Particules chargées de basse énergie',
    'Plasma science': 'Science du plasma',
    Cameras: 'Caméras',
    'Infrared spectrometer': 'Spectromètre infrarouge',
    Photopolarimeter: 'Photopolarimètre',
    'Planetary radio astronomy': 'Radioastronomie planétaire',
    'Ultraviolet spectrometer': 'Spectromètre ultraviolet',
  },
  state: (k, w) => (k === 'on' ? 'Allumé' : k === 'saved' ? `Éteint pour économiser l’énergie, ${w}` : `Éteint, en panne en ${w}`),
  sourceLabel: 'Source : NASA,',
  aboutHeading: 'À propos de ces chiffres',
  about1:
    'Les positions viennent du système Horizons du JPL de la NASA, qui contient les trajectoires reconstituées et prévues de chaque sonde. Nous les copions une fois par jour et calculons les valeurs intermédiaires : les compteurs avancent donc avec les sondes. Une ua (unité astronomique) est la distance moyenne de la Terre au Soleil, environ 150 millions de km.',
  about2:
    'La distance de la Terre à Voyager 1 monte et descend un peu au fil de l’année : pendant une partie de l’année, la Terre s’en rapproche plus vite que Voyager ne s’éloigne. Le 18 novembre 2026, selon la NASA, Voyager 1 est devenue la première sonde à se trouver à un jour-lumière de la Terre, environ 25,9 milliards de km : un message et sa réponse mettent donc deux jours.',
  about3: ['Voyez où sont les planètes sur la ', 'page des planètes', ', ou la ', 'carte du ciel', ' pour ce qu’il y a dans votre ciel ce soir.'],
  duration: (u, a, b) =>
    u === 's' ? `${a} secondes` : u === 'min' ? `${a} minutes` : u === 'h' ? `${a} ${a === '1' ? 'heure' : 'heures'} ${b} min` : `${a} jours ${b} heures`,
};

export const SPACECRAFT_MESSAGES: Record<Locale, SpacecraftMessages> = { en, es, pt, de, fr };
