/** The brightest stars in the night sky (/brightest-stars and twins). */
import type { Locale } from '../locales';

/** Colour from the B−V index, 0 = blue-white … 5 = red-orange (the page's own steps). */
export type StarColour = 0 | 1 | 2 | 3 | 4 | 5;
type Here = { place: string; up: number; when: string };
type Local =
  | { kind: 'never'; place: string }
  | { kind: 'up'; when: string; alt: string; dir: string }
  | { kind: 'low'; when: string; dir: string }
  | { kind: 'below'; when: string; rises: string }
  | { kind: 'notTonight'; month: string };

export interface BrightestStarsMessages {
  path: string;
  home: string;
  /** Constellations crumb: in the page's language. */
  crumbParent: string;
  crumb: string;
  metaTitle: string;
  description: string;
  title: string;
  lede: string;
  /** Intro, with "**Sirius**" bold. */
  intro: [string, string];
  /** Local star names where the language has its own; others keep the catalogue name. */
  names: Record<string, string>;
  /** "now" or "at 9:30 PM tonight". */
  when: (now: boolean, time: string) => string;
  hereHeading: (h: Here) => string;
  upList: (when: string, list: string) => string;
  noneUp: (when: string) => string;
  /** The names that never rise from this latitude. */
  neverRise: (seen: number, never: number, north: boolean, list: string) => string;
  allRise: string;
  local: (l: Local) => string;
  neverSets: string;
  onlyReaches: (alt: string) => string;
  inConstellation: string;
  line: (mag: string, colour: StarColour, dist: { ly: string; about: boolean } | null) => string;
  find: Record<string, string>;
  closeHeading: string;
  /** "[text](/path)" becomes a link. */
  close: [string, string];
  credit: string;
}

const COLOUR_EN = ['blue-white', 'white', 'yellow-white', 'yellow', 'orange', 'red-orange'];

const en: BrightestStarsMessages = {
  path: '/brightest-stars',
  home: 'Home',
  crumbParent: 'Constellations',
  crumb: 'Brightest stars',
  metaTitle: 'The brightest stars in the night sky',
  description:
    'The 25 brightest stars you can see, ranked: how bright, what colour, how far away, how to find each one and whether it is up tonight from your place.',
  title: 'The brightest stars in the night sky',
  lede: 'The 25 brightest stars you can see, in order: how bright, what colour, how far away, which constellation to find each in, how to spot it, and whether it is up tonight where you are.',
  intro: ['Sirius', ' is the brightest star in the night sky, almost twice as bright as the next, Canopus. Third is Alpha Centauri, then Arcturus, the brightest star in the northern half of the sky.'],
  names: {},
  when: (now, t) => (now ? 'now' : `at ${t} tonight`),
  hereHeading: ({ place, up, when }) => `From ${place}: ${up} of the 25 ${up === 1 ? 'is' : 'are'} up ${when}`,
  upList: (w, list) => `Up ${w}: ${list}.`,
  noneUp: (w) => `None of them is well up ${w}.`,
  neverRise: (seen, n, north, list) =>
    `${seen} of the 25 can be seen from here at some time of year. ${n === 1 ? 'One never rises' : `${n} never rise`} this far ${north ? 'north' : 'south'}: ${list}.`,
  allRise: 'All 25 rise above the horizon here at some time of year.',
  local: (l) =>
    l.kind === 'never'
      ? `Never rises from ${l.place}.`
      : l.kind === 'up'
        ? `Up ${l.when}, ${l.alt}° high in the ${l.dir}.`
        : l.kind === 'low'
          ? `Just above the ${l.dir} horizon ${l.when}.`
          : l.kind === 'below'
            ? `Below the horizon ${l.when}; rises at ${l.rises}.`
            : `Not up tonight; best on ${l.month} evenings.`,
  neverSets: ' It never sets from here.',
  onlyReaches: (a) => ` It only reaches ${a}° above the horizon here.`,
  inConstellation: 'in',
  line: (mag, c, d) => `Magnitude ${mag}, ${COLOUR_EN[c]}${d ? `, ${d.about ? 'about ' : ''}${d.ly} light years away` : ''}.`,
  find: {
    Sirius: 'Follow the three stars of Orion’s belt down and to the left (up and to the right from the Southern Hemisphere).',
    Canopus: 'Far below Sirius. It is only seen from south of about 37° north: low in the south from the southern United States, high from the Southern Hemisphere.',
    'Rigil Kentaurus': 'The brighter of the two “pointer” stars that lead to the Southern Cross.',
    Arcturus: 'Follow the curve of the Big Dipper’s handle away from the bowl: “arc to Arcturus”.',
    Vega: 'The brightest corner of the Summer Triangle, nearly overhead on summer evenings in the north.',
    Capella: 'Nearly overhead on winter evenings in the north, high above Orion.',
    Rigel: 'Orion’s bright blue-white foot, opposite the red shoulder Betelgeuse.',
    Procyon: 'East of Orion; with Sirius and Betelgeuse it makes the Winter Triangle.',
    Achernar: 'Alone in the far southern sky, at the end of the long river Eridanus.',
    Betelgeuse: 'Orion’s orange-red shoulder, above the belt on the left (as seen from the north).',
    Hadar: 'The fainter pointer star, next to Alpha Centauri.',
    Altair: 'The southern corner of the Summer Triangle, with a fainter star on each side.',
    Acrux: 'The foot of the Southern Cross, the end nearest the south pole of the sky.',
    Aldebaran: 'Follow Orion’s belt up and to the right to this orange eye of Taurus.',
    Spica: 'Keep going past Arcturus along the same curve: “speed on to Spica”.',
    Antares: 'The red heart of Scorpius, low in the south on summer evenings in the north.',
    Pollux: 'The brighter, orange one of the two Gemini twins, up and to the left of Orion.',
    Fomalhaut: 'The only bright star low in the south on autumn evenings in the north.',
    Mimosa: 'The eastern arm of the Southern Cross.',
    Deneb: 'The faintest corner of the Summer Triangle, at the top of the Northern Cross.',
    Regulus: 'The bottom of the backward question mark that marks the Lion’s head.',
    Adhara: 'Below and a little left of Sirius, as seen from the north.',
    Castor: 'The whiter twin beside Pollux; a small telescope splits it in two.',
    Gacrux: 'The top of the Southern Cross, a cool red giant.',
    Shaula: 'The bright end of the curling tail of Scorpius, its sting.',
  },
  closeHeading: 'Bright is not the same as close',
  close: [
    'A star’s brightness in our sky depends on how much light it gives off and how far away it is. Sirius is bright mainly because it is close, under nine light years. Rigel and Deneb are hundreds or thousands of light years away and look bright because they are tens of thousands of times more luminous than the Sun. The planets Venus and Jupiter, and often Mars, outshine every star.',
    'Magnitudes run backwards: lower is brighter, and each step is about 2.5 times. Colour shows temperature: blue-white stars are hottest, red-orange coolest. See which are closest on [the nearest stars](/nearest-stars), and the whole sky from your place on the [star chart](/sky-chart).',
  ],
  credit:
    'Brightness and colour from the d3-celestial catalogue (BSD-3); distances rounded from Hipparcos and Gaia. Alpha Centauri counts once, with the combined light of its two bright stars, Rigil Kentaurus and Toliman, which look like one point to the eye. Positions for your place are computed in your browser with astronomy-engine; “tonight” means now if it is dark, otherwise 90 minutes after sunset, and “up” means at least 5° above the horizon.',
};

const es: BrightestStarsMessages = {
  path: '/es/estrellas-mas-brillantes',
  home: 'Inicio',
  crumbParent: 'Constelaciones',
  crumb: 'Estrellas más brillantes',
  metaTitle: 'Las estrellas más brillantes del cielo nocturno',
  description:
    'Las 25 estrellas más brillantes que se pueden ver, por orden: su brillo, su color, a qué distancia están, cómo encontrarlas y si se ven esta noche desde tu ciudad.',
  title: 'Las estrellas más brillantes del cielo nocturno',
  lede: 'Las 25 estrellas más brillantes que se pueden ver, por orden: cuánto brillan, de qué color son, a qué distancia están, en qué constelación buscarlas, cómo reconocerlas y si están a la vista esta noche desde donde estás.',
  intro: ['Sirio', ' es la estrella más brillante del cielo nocturno, casi el doble que la siguiente, Canopo. La tercera es Alfa Centauri y después viene Arturo, la más brillante de la mitad norte del cielo.'],
  names: {
    Sirius: 'Sirio',
    Canopus: 'Canopo',
    'Alpha Centauri': 'Alfa Centauri',
    Arcturus: 'Arturo',
    Procyon: 'Proción',
    Aldebaran: 'Aldebarán',
    Spica: 'Espiga',
    Pollux: 'Pólux',
    Regulus: 'Régulo',
    Castor: 'Cástor',
  },
  when: (now, t) => (now ? 'ahora' : `esta noche a las ${t}`),
  hereHeading: ({ place, up, when }) => `${place}: ${up} de las 25 ${up === 1 ? 'está a la vista' : 'están a la vista'} ${when}`,
  upList: (w, list) => `A la vista ${w}: ${list}.`,
  noneUp: (w) => `Ninguna está bien alta ${w}.`,
  neverRise: (seen, n, north, list) =>
    `${seen} de las 25 se ven desde aquí en alguna época del año. ${n === 1 ? 'Una nunca sale' : `${n} nunca salen`} tan al ${north ? 'norte' : 'sur'}: ${list}.`,
  allRise: 'Las 25 salen sobre el horizonte aquí en alguna época del año.',
  local: (l) =>
    l.kind === 'never'
      ? 'Desde aquí nunca sale sobre el horizonte.'
      : l.kind === 'up'
        ? `A la vista ${l.when}, a ${l.alt}° de altura ${l.dir}.`
        : l.kind === 'low'
          ? `Justo sobre el horizonte ${l.when}, ${l.dir}.`
          : l.kind === 'below'
            ? `Bajo el horizonte ${l.when}; sale a las ${l.rises}.`
            : `No se ve esta noche; mejor en las noches de ${l.month}.`,
  neverSets: ' Desde aquí nunca se pone.',
  onlyReaches: (a) => ` Aquí solo sube hasta ${a}° sobre el horizonte.`,
  inConstellation: 'en',
  line: (mag, c, d) =>
    `Magnitud ${mag}, ${['blanco-azulada', 'blanca', 'blanco-amarillenta', 'amarilla', 'anaranjada', 'rojo-anaranjada'][c]}${d ? `, a ${d.about ? 'unos ' : ''}${d.ly} años luz` : ''}.`,
  find: {
    Sirius: 'Sigue las tres estrellas del cinturón de Orión hacia abajo y a la izquierda (hacia arriba y a la derecha desde el hemisferio sur).',
    Canopus: 'Muy por debajo de Sirio. Solo se ve al sur de unos 37° de latitud norte: baja hacia el sur desde Canarias o México, alta desde el hemisferio sur.',
    'Rigil Kentaurus': 'La más brillante de las dos estrellas «punteras» que señalan la Cruz del Sur.',
    Arcturus: 'Prolonga la curva del mango del Carro (la Osa Mayor), alejándote del cazo, hasta llegar a Arturo.',
    Vega: 'El vértice más brillante del Triángulo de Verano, casi en el cenit en las noches de verano del hemisferio norte.',
    Capella: 'Casi en el cenit en las noches de invierno del hemisferio norte, muy por encima de Orión.',
    Rigel: 'El pie blanco azulado y brillante de Orión, en el extremo opuesto al hombro rojo, Betelgeuse.',
    Procyon: 'Al este de Orión; con Sirio y Betelgeuse forma el Triángulo de Invierno.',
    Achernar: 'Sola en el cielo del extremo sur, al final del largo río Erídano.',
    Betelgeuse: 'El hombro rojo anaranjado de Orión, encima del cinturón a la izquierda (visto desde el hemisferio norte).',
    Hadar: 'La más débil de las dos estrellas punteras, junto a Alfa Centauri.',
    Altair: 'El vértice sur del Triángulo de Verano, con una estrella más débil a cada lado.',
    Acrux: 'El pie de la Cruz del Sur, el extremo más cercano al polo sur celeste.',
    Aldebaran: 'Sigue el cinturón de Orión hacia arriba y a la derecha hasta este ojo anaranjado de Tauro.',
    Spica: 'Sigue la misma curva más allá de Arturo hasta llegar a Espiga.',
    Antares: 'El corazón rojo de Escorpio, bajo hacia el sur en las noches de verano del hemisferio norte.',
    Pollux: 'La más brillante y anaranjada de los dos gemelos de Géminis, arriba a la izquierda de Orión.',
    Fomalhaut: 'La única estrella brillante baja hacia el sur en las noches de otoño del hemisferio norte.',
    Mimosa: 'El brazo este de la Cruz del Sur.',
    Deneb: 'El vértice más débil del Triángulo de Verano, en lo alto de la Cruz del Norte.',
    Regulus: 'La base del signo de interrogación al revés que dibuja la cabeza del León.',
    Adhara: 'Debajo y un poco a la izquierda de Sirio, vista desde el hemisferio norte.',
    Castor: 'El gemelo más blanco, junto a Pólux; un telescopio pequeño la separa en dos.',
    Gacrux: 'La parte de arriba de la Cruz del Sur, una gigante roja fría.',
    Shaula: 'El extremo brillante de la cola curvada de Escorpio: su aguijón.',
  },
  closeHeading: 'Brillante no quiere decir cercana',
  close: [
    'El brillo de una estrella en nuestro cielo depende de cuánta luz emite y de lo lejos que está. Sirio brilla tanto sobre todo porque está cerca, a menos de nueve años luz. Rigel y Deneb están a cientos o miles de años luz y parecen brillantes porque son decenas de miles de veces más luminosas que el Sol. Los planetas Venus y Júpiter, y a menudo Marte, brillan más que cualquier estrella.',
    'Las magnitudes van al revés: cuanto más baja, más brillante, y cada paso equivale a unas 2,5 veces. El color indica la temperatura: las estrellas blanco-azuladas son las más calientes y las rojo-anaranjadas, las más frías. Consulta las más cercanas en [las estrellas más cercanas (en inglés)](/nearest-stars) y todo el cielo desde tu ciudad en el [mapa del cielo (en inglés)](/sky-chart).',
  ],
  credit:
    'Brillo y color del catálogo d3-celestial (BSD-3); distancias redondeadas a partir de Hipparcos y Gaia. Alfa Centauri cuenta una sola vez, con la luz sumada de sus dos estrellas brillantes, Rigil Kentaurus y Toliman, que a simple vista parecen un solo punto. Las posiciones para tu ubicación se calculan en tu navegador con astronomy-engine; «esta noche» significa ahora si ya es de noche y, si no, 90 minutos después de la puesta de sol, y «a la vista» significa al menos 5° sobre el horizonte.',
};

const pt: BrightestStarsMessages = {
  path: '/pt/estrelas-mais-brilhantes',
  home: 'Início',
  crumbParent: 'Constelações',
  crumb: 'Estrelas mais brilhantes',
  metaTitle: 'As estrelas mais brilhantes do céu noturno',
  description:
    'As 25 estrelas mais brilhantes que dá para ver, em ordem: o brilho, a cor, a distância, como encontrar cada uma e se ela está visível esta noite na sua cidade.',
  title: 'As estrelas mais brilhantes do céu noturno',
  lede: 'As 25 estrelas mais brilhantes que dá para ver, em ordem: quanto brilham, de que cor são, a que distância estão, em que constelação procurar cada uma, como reconhecê-la e se ela está no céu esta noite onde você está.',
  intro: ['Sírius', ' é a estrela mais brilhante do céu noturno, quase o dobro da seguinte, Canopus. A terceira é Alfa Centauri, e depois vem Arcturus, a mais brilhante da metade norte do céu.'],
  names: {
    Sirius: 'Sírius',
    'Alpha Centauri': 'Alfa Centauri',
    Capella: 'Capela',
    Procyon: 'Prócion',
    Aldebaran: 'Aldebarã',
    Spica: 'Espiga',
    Pollux: 'Pólux',
    Regulus: 'Régulo',
  },
  when: (now, t) => (now ? 'agora' : `hoje à noite, às ${t}`),
  hereHeading: ({ place, up, when }) => `${place}: ${up} das 25 ${up === 1 ? 'está visível' : 'estão visíveis'} ${when}`,
  upList: (w, list) => `Visíveis ${w}: ${list}.`,
  noneUp: (w) => `Nenhuma está bem alta ${w}.`,
  neverRise: (seen, n, north, list) =>
    `${seen} das 25 podem ser vistas daqui em alguma época do ano. ${n === 1 ? 'Uma nunca nasce' : `${n} nunca nascem`} tão ao ${north ? 'norte' : 'sul'}: ${list}.`,
  allRise: 'As 25 nascem acima do horizonte daqui em alguma época do ano.',
  local: (l) =>
    l.kind === 'never'
      ? 'Daqui ela nunca nasce acima do horizonte.'
      : l.kind === 'up'
        ? `Visível ${l.when}, a ${l.alt}° de altura ${l.dir}.`
        : l.kind === 'low'
          ? `Logo acima do horizonte ${l.when}, ${l.dir}.`
          : l.kind === 'below'
            ? `Abaixo do horizonte ${l.when}; nasce às ${l.rises}.`
            : `Não aparece esta noite; melhor nas noites de ${l.month}.`,
  neverSets: ' Daqui ela nunca se põe.',
  onlyReaches: (a) => ` Aqui ela só chega a ${a}° acima do horizonte.`,
  inConstellation: 'em',
  line: (mag, c, d) =>
    `Magnitude ${mag}, ${['branco-azulada', 'branca', 'branco-amarelada', 'amarela', 'alaranjada', 'vermelho-alaranjada'][c]}${d ? `, a ${d.about ? 'cerca de ' : ''}${d.ly} anos-luz` : ''}.`,
  find: {
    Sirius: 'Siga as Três Marias (o cinturão de Órion) para cima e para a direita no hemisfério sul (para baixo e para a esquerda no hemisfério norte).',
    Canopus: 'Bem abaixo de Sírius. Só é vista ao sul de uns 37° de latitude norte: baixa no sul a partir do México ou do Caribe, alta em todo o Brasil e no resto do hemisfério sul.',
    'Rigil Kentaurus': 'A mais brilhante das duas estrelas “guardas” que apontam para o Cruzeiro do Sul.',
    Arcturus: 'Prolongue a curva do cabo da Ursa Maior, para longe da concha, até chegar a Arcturus.',
    Vega: 'O vértice mais brilhante do Triângulo de Verão, quase no zênite nas noites de verão do hemisfério norte.',
    Capella: 'Quase no zênite nas noites de inverno do hemisfério norte, bem acima de Órion; do Brasil, fica baixa no norte.',
    Rigel: 'O pé branco-azulado e brilhante de Órion, do lado oposto ao ombro vermelho, Betelgeuse.',
    Procyon: 'A leste de Órion; com Sírius e Betelgeuse forma o Triângulo de Inverno.',
    Achernar: 'Sozinha no céu do extremo sul, no fim do longo rio Erídano.',
    Betelgeuse: 'O ombro vermelho-alaranjado de Órion, do lado oposto a Rigel em relação às Três Marias.',
    Hadar: 'A mais fraca das duas estrelas guardas, ao lado de Alfa Centauri.',
    Altair: 'O vértice sul do Triângulo de Verão, com uma estrela mais fraca de cada lado.',
    Acrux: 'O pé do Cruzeiro do Sul, a ponta mais próxima do polo sul celeste.',
    Aldebaran: 'Siga as Três Marias no sentido oposto a Sírius até este olho alaranjado de Touro.',
    Spica: 'Continue pela mesma curva depois de Arcturus até chegar a Espiga.',
    Antares: 'O coração vermelho de Escorpião, alto no céu nas noites de inverno no Brasil.',
    Pollux: 'A mais brilhante e alaranjada dos dois gêmeos de Gêmeos, perto de Órion.',
    Fomalhaut: 'A única estrela brilhante naquela região do céu, no Peixe Austral; alta nas noites de primavera no Brasil.',
    Mimosa: 'O braço leste do Cruzeiro do Sul.',
    Deneb: 'O vértice mais fraco do Triângulo de Verão, no alto da Cruz do Norte.',
    Regulus: 'A base do ponto de interrogação invertido que forma a cabeça do Leão.',
    Adhara: 'Perto de Sírius, do lado oposto a Órion.',
    Castor: 'O gêmeo mais branco, ao lado de Pólux; um telescópio pequeno o separa em dois.',
    Gacrux: 'O topo do Cruzeiro do Sul, uma gigante vermelha fria.',
    Shaula: 'A ponta brilhante da cauda curva de Escorpião: o ferrão.',
  },
  closeHeading: 'Brilhante não é o mesmo que próxima',
  close: [
    'O brilho de uma estrela no nosso céu depende de quanta luz ela emite e de quão longe está. Sírius brilha tanto principalmente porque está perto, a menos de nove anos-luz. Rigel e Deneb estão a centenas ou milhares de anos-luz e parecem brilhantes porque são dezenas de milhares de vezes mais luminosas que o Sol. Os planetas Vênus e Júpiter, e muitas vezes Marte, brilham mais que qualquer estrela.',
    'As magnitudes funcionam ao contrário: quanto menor, mais brilhante, e cada passo equivale a cerca de 2,5 vezes. A cor mostra a temperatura: as estrelas branco-azuladas são as mais quentes e as vermelho-alaranjadas, as mais frias. Veja as mais próximas em [as estrelas mais próximas (em inglês)](/nearest-stars) e o céu inteiro da sua cidade no [mapa do céu (em inglês)](/sky-chart).',
  ],
  credit:
    'Brilho e cor do catálogo d3-celestial (BSD-3); distâncias arredondadas a partir do Hipparcos e do Gaia. Alfa Centauri conta uma vez só, com a luz somada das suas duas estrelas brilhantes, Rigil Kentaurus e Toliman, que a olho nu parecem um ponto só. As posições para o seu local são calculadas no seu navegador com a biblioteca astronomy-engine; “esta noite” quer dizer agora se já estiver escuro e, se não, 90 minutos depois do pôr do sol, e “visível” quer dizer pelo menos 5° acima do horizonte.',
};

const de: BrightestStarsMessages = {
  path: '/de/hellste-sterne',
  home: 'Startseite',
  crumbParent: 'Sternbilder',
  crumb: 'Hellste Sterne',
  metaTitle: 'Die hellsten Sterne am Nachthimmel',
  description:
    'Die 25 hellsten Sterne, die man sehen kann, nach Helligkeit: Farbe, Entfernung, wie man jeden findet und ob er heute Nacht an Ihrem Ort am Himmel steht.',
  title: 'Die hellsten Sterne am Nachthimmel',
  lede: 'Die 25 hellsten Sterne, die man sehen kann, der Reihe nach: wie hell, welche Farbe, wie weit entfernt, in welchem Sternbild, woran man sie erkennt und ob sie heute Nacht an Ihrem Ort am Himmel stehen.',
  intro: ['Sirius', ' ist der hellste Stern am Nachthimmel, fast doppelt so hell wie der nächste, Canopus. Dritter ist Alpha Centauri, dann folgt Arktur, der hellste Stern der nördlichen Himmelshälfte.'],
  names: {
    Arcturus: 'Arktur',
    Vega: 'Wega',
    Capella: 'Kapella',
    Procyon: 'Prokyon',
    Betelgeuse: 'Beteigeuze',
    Altair: 'Atair',
    Castor: 'Kastor',
  },
  when: (now, t) => (now ? 'jetzt' : `heute Abend um ${t} Uhr`),
  hereHeading: ({ place, up, when }) => `${place}: ${up} der 25 ${up === 1 ? 'steht' : 'stehen'} ${when} am Himmel`,
  upList: (w, list) => `${w.charAt(0).toUpperCase()}${w.slice(1)} am Himmel: ${list}.`,
  noneUp: (w) => `${w.charAt(0).toUpperCase()}${w.slice(1)} steht keiner davon hoch genug.`,
  neverRise: (seen, n, north, list) =>
    `${seen} der 25 sind von hier aus zu irgendeiner Jahreszeit zu sehen. ${n === 1 ? 'Einer geht' : `${n} gehen`} so weit im ${north ? 'Norden' : 'Süden'} nie auf: ${list}.`,
  allRise: 'Alle 25 gehen hier zu irgendeiner Jahreszeit über dem Horizont auf.',
  local: (l) =>
    l.kind === 'never'
      ? 'Geht von hier aus nie auf.'
      : l.kind === 'up'
        ? `${l.when.charAt(0).toUpperCase()}${l.when.slice(1)} am Himmel, ${l.alt}° hoch ${l.dir}.`
        : l.kind === 'low'
          ? `${l.when.charAt(0).toUpperCase()}${l.when.slice(1)} knapp über dem Horizont ${l.dir}.`
          : l.kind === 'below'
            ? `${l.when.charAt(0).toUpperCase()}${l.when.slice(1)} unter dem Horizont; geht um ${l.rises} Uhr auf.`
            : `Heute Nacht nicht zu sehen; am besten an Abenden im ${l.month}.`,
  neverSets: ' Von hier aus geht er nie unter.',
  onlyReaches: (a) => ` Er steigt hier nur bis ${a}° über den Horizont.`,
  inConstellation: 'im Sternbild',
  line: (mag, c, d) =>
    `Helligkeit ${mag} mag, ${['bläulich weiß', 'weiß', 'gelblich weiß', 'gelb', 'orange', 'rötlich orange'][c]}${d ? `, ${d.about ? 'etwa ' : ''}${d.ly} Lichtjahre entfernt` : ''}.`,
  find: {
    Sirius: 'Folgen Sie den drei Gürtelsternen des Orion nach links unten (von der Südhalbkugel aus nach rechts oben).',
    Canopus: 'Weit unter Sirius. Nur südlich von etwa 37° nördlicher Breite zu sehen, also nie von Mitteleuropa aus: tief im Süden etwa von den Kanaren, hoch von der Südhalbkugel.',
    'Rigil Kentaurus': 'Der hellere der beiden „Zeigersterne“, die zum Kreuz des Südens führen.',
    Arcturus: 'Verlängern Sie den Bogen der Deichsel des Großen Wagens vom Kasten weg: „Bogen zum Arktur“.',
    Vega: 'Die hellste Ecke des Sommerdreiecks, an Sommerabenden auf der Nordhalbkugel fast im Zenit.',
    Capella: 'An Winterabenden auf der Nordhalbkugel fast im Zenit, hoch über dem Orion.',
    Rigel: 'Der helle, bläulich weiße Fuß des Orion, gegenüber der roten Schulter Beteigeuze.',
    Procyon: 'Östlich des Orion; mit Sirius und Beteigeuze bildet er das Winterdreieck.',
    Achernar: 'Allein am tiefen Südhimmel, am Ende des langen Flusses Eridanus.',
    Betelgeuse: 'Die orangerote Schulter des Orion, links über dem Gürtel (von der Nordhalbkugel aus gesehen).',
    Hadar: 'Der schwächere Zeigerstern, neben Alpha Centauri.',
    Altair: 'Die südliche Ecke des Sommerdreiecks, mit einem schwächeren Stern auf jeder Seite.',
    Acrux: 'Der Fuß des Kreuzes des Südens, das Ende, das dem Himmelssüdpol am nächsten ist.',
    Aldebaran: 'Folgen Sie dem Oriongürtel nach rechts oben zu diesem orangefarbenen Auge des Stiers.',
    Spica: 'Gehen Sie auf demselben Bogen über Arktur hinaus weiter bis zur Spica.',
    Antares: 'Das rote Herz des Skorpions, an Sommerabenden in Mitteleuropa tief im Süden.',
    Pollux: 'Der hellere, orangefarbene der beiden Zwillinge, links oberhalb des Orion.',
    Fomalhaut: 'Der einzige helle Stern tief im Süden an Herbstabenden auf der Nordhalbkugel.',
    Mimosa: 'Der östliche Arm des Kreuzes des Südens.',
    Deneb: 'Die schwächste Ecke des Sommerdreiecks, an der Spitze des Nördlichen Kreuzes (Schwan).',
    Regulus: 'Der Fuß des spiegelverkehrten Fragezeichens, das den Kopf des Löwen bildet.',
    Adhara: 'Unterhalb und etwas links von Sirius, von der Nordhalbkugel aus gesehen.',
    Castor: 'Der weißere Zwilling neben Pollux; ein kleines Teleskop zeigt ihn doppelt.',
    Gacrux: 'Die Spitze des Kreuzes des Südens, ein kühler Roter Riese.',
    Shaula: 'Das helle Ende des gekrümmten Skorpionschwanzes, sein Stachel.',
  },
  closeHeading: 'Hell heißt nicht nah',
  close: [
    'Wie hell ein Stern an unserem Himmel erscheint, hängt davon ab, wie viel Licht er abgibt und wie weit er entfernt ist. Sirius ist vor allem so hell, weil er nah ist, keine neun Lichtjahre. Rigel und Deneb sind Hunderte oder Tausende Lichtjahre entfernt und wirken hell, weil sie Zehntausende Male so stark leuchten wie die Sonne. Die Planeten Venus und Jupiter, oft auch Mars, überstrahlen jeden Stern.',
    'Die Größenklassen laufen rückwärts: kleiner heißt heller, und jede Stufe ist etwa das 2,5-Fache. Die Farbe zeigt die Temperatur: Bläulich weiße Sterne sind am heißesten, rötlich orange am kühlsten. Welche am nächsten sind, zeigt [die Liste der nächsten Sterne (auf Englisch)](/nearest-stars), den ganzen Himmel über Ihrem Ort die [Sternkarte (auf Englisch)](/sky-chart).',
  ],
  credit:
    'Helligkeit und Farbe aus dem Katalog d3-celestial (BSD-3); Entfernungen gerundet nach Hipparcos und Gaia. Alpha Centauri zählt einmal, mit dem gemeinsamen Licht seiner beiden hellen Sterne Rigil Kentaurus und Toliman, die für das Auge ein Punkt sind. Die Positionen für Ihren Ort berechnet Ihr Browser mit astronomy-engine; „heute Nacht“ heißt jetzt, wenn es dunkel ist, sonst 90 Minuten nach Sonnenuntergang, und „am Himmel“ heißt mindestens 5° über dem Horizont.',
};

const fr: BrightestStarsMessages = {
  path: '/fr/etoiles-les-plus-brillantes',
  home: 'Accueil',
  crumbParent: 'Constellations',
  crumb: 'Étoiles les plus brillantes',
  metaTitle: 'Les étoiles les plus brillantes du ciel nocturne',
  description:
    'Les 25 étoiles les plus brillantes, dans l’ordre : éclat, couleur, distance, comment trouver chacune et si elle est visible ce soir depuis chez vous.',
  title: 'Les étoiles les plus brillantes du ciel nocturne',
  lede: 'Les 25 étoiles les plus brillantes que l’on peut voir, dans l’ordre : leur éclat, leur couleur, leur distance, la constellation où les chercher, comment les repérer et si elles sont levées ce soir là où vous êtes.',
  intro: ['Sirius', ' est l’étoile la plus brillante du ciel nocturne, presque deux fois plus que la suivante, Canopus. Vient ensuite Alpha du Centaure, puis Arcturus, la plus brillante de la moitié nord du ciel.'],
  names: {
    'Alpha Centauri': 'Alpha du Centaure',
    Vega: 'Véga',
    Betelgeuse: 'Bételgeuse',
    Altair: 'Altaïr',
    Aldebaran: 'Aldébaran',
    Antares: 'Antarès',
    Regulus: 'Régulus',
  },
  when: (now, t) => (now ? 'maintenant' : `ce soir à ${t}`),
  hereHeading: ({ place, up, when }) => `${place} : ${up} des 25 ${up <= 1 ? 'est levée' : 'sont levées'} ${when}`,
  upList: (w, list) => `Visibles ${w} : ${list}.`,
  noneUp: (w) => `Aucune n’est bien haute ${w}.`,
  neverRise: (seen, n, north, list) =>
    `${seen} des 25 sont visibles d’ici à un moment de l’année. ${n === 1 ? 'Une ne se lève' : `${n} ne se lèvent`} jamais aussi loin au ${north ? 'nord' : 'sud'} : ${list}.`,
  allRise: 'Les 25 se lèvent au-dessus de l’horizon ici à un moment de l’année.',
  local: (l) =>
    l.kind === 'never'
      ? 'Ne se lève jamais d’ici.'
      : l.kind === 'up'
        ? `Visible ${l.when}, à ${l.alt}° de hauteur ${l.dir}.`
        : l.kind === 'low'
          ? `Juste au-dessus de l’horizon ${l.when}, ${l.dir}.`
          : l.kind === 'below'
            ? `Sous l’horizon ${l.when} ; se lève à ${l.rises}.`
            : `Pas visible ce soir ; au mieux les soirs ${/^[aeiouéèh]/i.test(l.month) ? 'd’' : 'de '}${l.month}.`,
  neverSets: ' D’ici, elle ne se couche jamais.',
  onlyReaches: (a) => ` Ici, elle ne monte qu’à ${a}° au-dessus de l’horizon.`,
  inConstellation: 'dans',
  line: (mag, c, d) =>
    `Magnitude ${mag}, ${['blanc bleuté', 'blanche', 'blanc jaunâtre', 'jaune', 'orangée', 'rouge orangé'][c]}${d ? `, à ${d.about ? 'environ ' : ''}${d.ly} années-lumière` : ''}.`,
  find: {
    Sirius: 'Suivez les trois étoiles du baudrier d’Orion vers le bas et la gauche (vers le haut et la droite depuis l’hémisphère Sud).',
    Canopus: 'Loin sous Sirius. Visible seulement au sud de 37° de latitude nord environ, donc jamais depuis la métropole : basse au sud depuis les Antilles, haute depuis La Réunion ou l’hémisphère Sud.',
    'Rigil Kentaurus': 'La plus brillante des deux étoiles « pointeurs » qui mènent à la Croix du Sud.',
    Arcturus: 'Prolongez la courbe du manche de la Grande Casserole, à l’opposé de la casserole : « suivez l’arc jusqu’à Arcturus ».',
    Vega: 'Le sommet le plus brillant du Triangle d’été, presque au zénith les soirs d’été dans l’hémisphère Nord.',
    Capella: 'Presque au zénith les soirs d’hiver dans l’hémisphère Nord, haut au-dessus d’Orion.',
    Rigel: 'Le pied blanc bleuté et brillant d’Orion, à l’opposé de l’épaule rouge, Bételgeuse.',
    Procyon: 'À l’est d’Orion ; avec Sirius et Bételgeuse, elle forme le Triangle d’hiver.',
    Achernar: 'Seule dans le ciel de l’extrême sud, au bout du long fleuve Éridan.',
    Betelgeuse: 'L’épaule rouge orangé d’Orion, au-dessus du baudrier à gauche (vue de l’hémisphère Nord).',
    Hadar: 'Le pointeur le plus faible, à côté d’Alpha du Centaure.',
    Altair: 'Le sommet sud du Triangle d’été, encadré d’une étoile plus faible de chaque côté.',
    Acrux: 'Le pied de la Croix du Sud, l’extrémité la plus proche du pôle Sud céleste.',
    Aldebaran: 'Suivez le baudrier d’Orion vers le haut et la droite jusqu’à cet œil orangé du Taureau.',
    Spica: 'Continuez la même courbe au-delà d’Arcturus jusqu’à Spica, l’Épi de la Vierge.',
    Antares: 'Le cœur rouge du Scorpion, bas au sud les soirs d’été en France.',
    Pollux: 'Le plus brillant et le plus orangé des deux jumeaux des Gémeaux, en haut à gauche d’Orion.',
    Fomalhaut: 'La seule étoile brillante basse au sud les soirs d’automne dans l’hémisphère Nord.',
    Mimosa: 'Le bras est de la Croix du Sud.',
    Deneb: 'Le sommet le plus faible du Triangle d’été, en haut de la Croix du Nord (le Cygne).',
    Regulus: 'Le bas du point d’interrogation à l’envers qui dessine la tête du Lion.',
    Adhara: 'Sous Sirius et un peu à gauche, vue de l’hémisphère Nord.',
    Castor: 'Le jumeau le plus blanc, à côté de Pollux ; une petite lunette le dédouble.',
    Gacrux: 'Le haut de la Croix du Sud, une géante rouge froide.',
    Shaula: 'Le bout brillant de la queue recourbée du Scorpion : son dard.',
  },
  closeHeading: 'Brillante ne veut pas dire proche',
  close: [
    'L’éclat d’une étoile dans notre ciel dépend de la lumière qu’elle émet et de sa distance. Sirius brille surtout parce qu’elle est proche, à moins de neuf années-lumière. Rigel et Deneb sont à des centaines ou des milliers d’années-lumière et paraissent brillantes parce qu’elles sont des dizaines de milliers de fois plus lumineuses que le Soleil. Les planètes Vénus et Jupiter, et souvent Mars, surpassent toutes les étoiles.',
    'Les magnitudes vont à l’envers : plus le chiffre est bas, plus l’astre est brillant, et chaque cran vaut environ 2,5 fois. La couleur indique la température : les étoiles blanc bleuté sont les plus chaudes, les rouge orangé les plus froides. Voyez les plus proches sur [les étoiles les plus proches (en anglais)](/nearest-stars), et tout le ciel depuis chez vous sur la [carte du ciel (en anglais)](/sky-chart).',
  ],
  credit:
    'Éclat et couleur du catalogue d3-celestial (BSD-3) ; distances arrondies d’après Hipparcos et Gaia. Alpha du Centaure compte une seule fois, avec la lumière réunie de ses deux étoiles brillantes, Rigil Kentaurus et Toliman, qui ne forment qu’un point à l’œil nu. Les positions pour votre lieu sont calculées dans votre navigateur avec astronomy-engine ; « ce soir » signifie maintenant s’il fait nuit, sinon 90 minutes après le coucher du Soleil, et « levée » signifie à au moins 5° au-dessus de l’horizon.',
};

export const BRIGHTEST_STARS_MESSAGES: Record<Locale, BrightestStarsMessages> = { en, es, pt, de, fr };
