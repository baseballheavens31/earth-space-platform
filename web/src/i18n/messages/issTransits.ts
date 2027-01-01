/** ISS transits of the Sun and Moon (/iss-transits and twins). */
import type { Locale } from '../locales';
import type { Faq } from '../../lib/faqs';
import { T05_PATHS } from '../batches/t05';

export type Body = 'Sun' | 'Moon';

export interface IssTransitsMessages {
  path: string;
  metaTitle: string;
  description: string;
  crumbStations: string;
  crumb: string;
  title: string;
  lede: string;
  /** Eye safety: never look at the Sun without a certified filter. */
  safety: string;
  distanceGroup: string;
  within: string;
  /** Distances to choose from, in the page's unit. */
  radii: readonly number[];
  defaultRadius: number;
  /** Kilometres in one of the page's distance units. */
  kmPerUnit: number;
  radius: (r: number) => string;
  loading: string;
  unavailable: string;
  noIss: string;
  working: (pct: number) => string;
  summary: (n: number, r: number, place: string, days: number) => string;
  noneNote: string;
  heading: (sat: 'ISS' | 'Tiangong', body: Body, when: string) => string;
  pathHere: (dist: number, place: string) => string;
  pathAway: (dist: string, dir: number, place: string) => string;
  onMap: (lat: string, lon: string) => string;
  detail: (body: Body, alt: number, range: string, secs: string) => string;
  size: (arcsec: number) => string;
  moonLit: (pct: number, faint: boolean) => string;
  fromPlace: (place: string, sep: string, body: Body) => string;
  cloud: (place: string, pct: number) => string;
  howHeading: string;
  how: [string, [string, string, string]];
  method: string;
  faq: Faq[];
}

const EN_8 = ['north', 'northeast', 'east', 'southeast', 'south', 'southwest', 'west', 'northwest'];
const en: IssTransitsMessages = {
  path: T05_PATHS.issTransits.en,
  metaTitle: 'ISS transits of the Sun and Moon near me',
  description:
    'When the ISS or Tiangong will cross in front of the Sun or the Moon in the next week, where to stand to see it and the cloud forecast, from the latest orbits.',
  crumbStations: 'Space stations',
  crumb: 'ISS transits',
  title: 'ISS transits of the Sun and Moon',
  lede: 'Times in the next week when the International Space Station or China’s Tiangong station crosses in front of the Sun or the Moon, seen from your place or a short drive away. Each crossing lasts about a second.',
  safety:
    'Never look at the Sun, or point binoculars, a telescope or a camera at it, without a certified solar filter over the front. Unfiltered sunlight through optics blinds in an instant. The Moon is safe to watch.',
  distanceGroup: 'How far you would travel',
  within: 'Within',
  radii: [10, 30, 60, 100],
  defaultRadius: 30,
  kmPerUnit: 1.609344,
  radius: (r) => `${r} miles`,
  loading: 'Loading the space station’s orbit…',
  unavailable: 'Orbit data is unavailable',
  noIss: 'CelesTrak’s list did not include the International Space Station.',
  working: (pct) => `Working out the next week of transits… ${pct}%`,
  summary: (n, r, place, days) =>
    n === 0 ? `No transits within ${r} miles of ${place} in the next ${days} days` : `${n} transit${n === 1 ? '' : 's'} within ${r} miles of ${place} in the next ${days} days`,
  noneNote:
    'Transits happen along narrow paths a few miles wide, so most weeks none pass close to any one place. Try a wider distance, or check back in a few days.',
  heading: (sat, body, when) => `${sat} across the ${body}, ${when}`,
  pathHere: (d, place) => `The path runs within ${d < 1 ? 'a mile' : '2 miles'} of ${place}.`,
  pathAway: (d, dir, place) => `The centre of the path is about ${d} miles ${EN_8[dir]} of ${place}`,
  onMap: (lat, lon) => `${lat}°, ${lon}° on a map`,
  detail: (body, alt, range, secs) =>
    `${body} ${alt}° above the horizon. The station is ${range} miles away and crosses the disc in about ${secs} seconds.`,
  size: (a) => ` It looks about ${a}″ across, against a disc of about 1,900″.`,
  moonLit: (pct, faint) => ` The Moon is ${pct}% lit${faint ? ', so the station’s silhouette will be hard to see against it' : ''}.`,
  fromPlace: (place, sep, body) => ` From ${place} itself it passes ${sep}° from the ${body}’s centre (the disc is about 0.5° across).`,
  cloud: (place, pct) =>
    `Cloud forecast for ${place} that hour: ${pct}% of the sky${pct >= 70 ? ', so the disc may well be hidden' : pct <= 25 ? ', mostly clear' : ''}.`,
  howHeading: 'How to catch one',
  how: [
    'A transit is visible only along a path a few miles wide, the line on the ground where the station sits exactly between you and the Sun or Moon. Get to the centre of the path, set up a few minutes early, and record video or a fast burst of photos: the station is a tiny silhouette, under an arcminute across, and it is gone in about a second. Near the edges of the path it clips the side of the disc or misses.',
    [
      'Predictions use the latest orbits from CelesTrak. A station’s orbit changes with drag and engine burns, so times can shift by seconds and paths by a mile or more; check again the day before. Tiangong is smaller than the ISS, so its silhouette is harder to pick out; a telescope or long lens helps with both. The cloud line is the forecast for your place, not for the path, so check the forecast where you will stand too. For ordinary passes across the night sky see ',
      'space station passes',
      '.',
    ],
  ],
  method:
    'Computed in your browser: SGP4 orbit propagation (satellite.js) with CelesTrak elements, and Sun and Moon positions from astronomy-engine. The path is where the line from the Sun or Moon through the station meets the ground. Cloud forecast: Open-Meteo.',
  faq: [],
};

const ES_8 = ['norte', 'noreste', 'este', 'sureste', 'sur', 'suroeste', 'oeste', 'noroeste'];
const es: IssTransitsMessages = {
  path: T05_PATHS.issTransits.es,
  metaTitle: 'Tránsito de la ISS por el Sol y la Luna cerca de ti',
  description:
    'Cuándo pasará la ISS o la Tiangong por delante del Sol o de la Luna en la próxima semana, dónde ponerte para verlo y la previsión de nubes de esa hora.',
  crumbStations: 'Estaciones espaciales',
  crumb: 'Tránsitos de la ISS',
  title: 'Tránsitos de la ISS por delante del Sol y la Luna',
  lede: 'Los momentos de la próxima semana en que la Estación Espacial Internacional o la estación china Tiangong pasan por delante del Sol o de la Luna, vistas desde tu lugar o a poca distancia en coche. Cada cruce dura alrededor de un segundo.',
  safety:
    'No mires nunca al Sol, ni apuntes hacia él con prismáticos, telescopio o cámara, sin un filtro solar certificado colocado delante. La luz del Sol sin filtrar a través de un instrumento óptico ciega en un instante. La Luna se puede mirar sin peligro.',
  distanceGroup: 'Hasta dónde te desplazarías',
  within: 'A menos de',
  radii: [15, 50, 100, 150],
  defaultRadius: 50,
  kmPerUnit: 1,
  radius: (r) => `${r} km`,
  loading: 'Cargando la órbita de la estación espacial…',
  unavailable: 'Los datos de la órbita no están disponibles',
  noIss: 'La lista de CelesTrak no incluía la Estación Espacial Internacional.',
  working: (pct) => `Calculando los tránsitos de la próxima semana… ${pct} %`,
  summary: (n, r, place, days) =>
    n === 0
      ? `Ningún tránsito a menos de ${r} km de ${place} en los próximos ${days} días`
      : `${n} ${n === 1 ? 'tránsito' : 'tránsitos'} a menos de ${r} km de ${place} en los próximos ${days} días`,
  noneNote:
    'Los tránsitos se ven a lo largo de franjas estrechas, de pocos kilómetros de ancho, así que la mayoría de las semanas no pasa ninguno cerca de un lugar concreto. Prueba con una distancia mayor o vuelve a mirar dentro de unos días.',
  heading: (sat, body, when) => `La ${sat} por delante ${body === 'Sun' ? 'del Sol' : 'de la Luna'}, ${when}`,
  pathHere: (d, place) => `La franja pasa a menos de ${d < 1.6 ? '2 km' : '3 km'} de ${place}.`,
  pathAway: (d, dir, place) => `El centro de la franja está a unos ${d} km al ${ES_8[dir]} de ${place}`,
  onMap: (lat, lon) => `${lat}°, ${lon}° en un mapa`,
  detail: (body, alt, range, secs) =>
    `${body === 'Sun' ? 'El Sol' : 'La Luna'} a ${alt}° sobre el horizonte. La estación está a ${range} km y cruza el disco en unos ${secs} segundos.`,
  size: (a) => ` Se ve de unos ${a}″ de ancho, frente a un disco de unos 1900″.`,
  moonLit: (pct, faint) => ` La Luna está iluminada al ${pct} %${faint ? ', así que costará distinguir la silueta de la estación sobre ella' : ''}.`,
  fromPlace: (place, sep, body) =>
    ` Vista desde ${place}, pasa a ${sep}° del centro ${body === 'Sun' ? 'del Sol' : 'de la Luna'} (el disco mide unos 0,5°).`,
  cloud: (place, pct) =>
    `Previsión de nubes en ${place} a esa hora: ${pct} % del cielo${pct >= 70 ? ', así que es fácil que el disco quede tapado' : pct <= 25 ? ', casi despejado' : ''}.`,
  howHeading: 'Cómo verlo',
  how: [
    'Un tránsito solo se ve desde una franja de pocos kilómetros de ancho: la línea sobre el terreno en la que la estación queda justo entre tú y el Sol o la Luna. Ve al centro de la franja, prepárate unos minutos antes y graba vídeo o una ráfaga rápida de fotos: la estación es una silueta diminuta, de menos de un minuto de arco, y desaparece en un segundo. Cerca de los bordes de la franja solo roza el disco o no llega a pasar por delante.',
    [
      'Las predicciones usan las órbitas más recientes de CelesTrak. La órbita de una estación cambia por el rozamiento con la atmósfera y por los encendidos de motor, así que las horas pueden moverse unos segundos y las franjas un par de kilómetros o más: vuelve a comprobarlo la víspera. La Tiangong es más pequeña que la ISS y su silueta cuesta más de distinguir; un telescopio o un teleobjetivo ayuda con las dos. La línea de nubes es la previsión para tu lugar, no para la franja, así que mira también la previsión donde vayas a ponerte. Para los pasos normales por el cielo nocturno, consulta ',
      'los pasos de la estación espacial',
      '.',
    ],
  ],
  method:
    'Calculado en tu navegador: propagación orbital SGP4 (satellite.js) con elementos de CelesTrak, y posiciones del Sol y la Luna con astronomy-engine. La franja es donde la línea que va del Sol o la Luna a la estación corta el suelo. Previsión de nubes: Open-Meteo.',
  faq: [
    {
      q: '¿Qué es un tránsito de la ISS?',
      a: 'El paso de la estación espacial por delante del Sol o de la Luna visto desde tu lugar. Dura menos de un segundo y solo se ve a pocos kilómetros de la línea central.',
    },
    {
      q: '¿Cómo se fotografía un tránsito de la ISS por el Sol?',
      a: 'Con una cámara y un filtro solar adecuado, una velocidad de obturación rápida y el modo ráfaga puesto en marcha unos segundos antes de la hora prevista. No mires nunca al Sol sin un filtro certificado.',
    },
    {
      q: '¿También se ve la Tiangong cruzar el Sol o la Luna?',
      a: 'Sí. La estación espacial china Tiangong hace tránsitos igual que la ISS, y la lista incluye las dos. La Tiangong es más pequeña, así que su silueta cuesta más de distinguir: usa un telescopio o un teleobjetivo.',
    },
  ],
};

const PT_8 = ['ao norte', 'a nordeste', 'a leste', 'a sudeste', 'ao sul', 'a sudoeste', 'a oeste', 'a noroeste'];
const pt: IssTransitsMessages = {
  path: T05_PATHS.issTransits.pt,
  metaTitle: 'Trânsito da ISS diante do Sol e da Lua perto de você',
  description:
    'Quando a ISS ou a Tiangong vão passar na frente do Sol ou da Lua na próxima semana, onde ficar para ver e a previsão de nuvens, com as órbitas mais recentes.',
  crumbStations: 'Estações espaciais',
  crumb: 'Trânsitos da ISS',
  title: 'Trânsitos da ISS diante do Sol e da Lua',
  lede: 'Os momentos da próxima semana em que a Estação Espacial Internacional ou a estação chinesa Tiangong passam na frente do Sol ou da Lua, vistas do seu local ou a uma curta viagem de carro. Cada passagem dura cerca de um segundo.',
  safety:
    'Nunca olhe para o Sol, nem aponte binóculos, telescópio ou câmera para ele, sem um filtro solar certificado na frente. A luz do Sol sem filtro através de instrumentos ópticos cega num instante. A Lua pode ser observada sem perigo.',
  distanceGroup: 'Até onde você iria',
  within: 'Até',
  radii: [15, 50, 100, 150],
  defaultRadius: 50,
  kmPerUnit: 1,
  radius: (r) => `${r} km`,
  loading: 'Carregando a órbita da estação espacial…',
  unavailable: 'Os dados da órbita não estão disponíveis',
  noIss: 'A lista da CelesTrak não incluía a Estação Espacial Internacional.',
  working: (pct) => `Calculando os trânsitos da próxima semana… ${pct}%`,
  summary: (n, r, place, days) =>
    n === 0
      ? `Nenhum trânsito a até ${r} km nos próximos ${days} dias. Local: ${place}`
      : `${n} ${n === 1 ? 'trânsito' : 'trânsitos'} a até ${r} km nos próximos ${days} dias. Local: ${place}`,
  noneNote:
    'Os trânsitos acontecem ao longo de faixas estreitas, de poucos quilômetros de largura, então na maioria das semanas nenhum passa perto de um lugar específico. Tente uma distância maior ou volte daqui a alguns dias.',
  heading: (sat, body, when) => `${sat} diante ${body === 'Sun' ? 'do Sol' : 'da Lua'}, ${when}`,
  pathHere: (d, place) => `A faixa passa a menos de ${d < 1.6 ? '2 km' : '3 km'} do local (${place}).`,
  pathAway: (d, dir, place) => `O centro da faixa fica a cerca de ${d} km ${PT_8[dir]} do local (${place})`,
  onMap: (lat, lon) => `${lat}°, ${lon}° no mapa`,
  detail: (body, alt, range, secs) =>
    `${body === 'Sun' ? 'O Sol' : 'A Lua'} a ${alt}° acima do horizonte. A estação está a ${range} km e cruza o disco em cerca de ${secs} segundos.`,
  size: (a) => ` Ela aparece com cerca de ${a}″ de largura, diante de um disco de cerca de 1.900″.`,
  moonLit: (pct, faint) => ` A Lua está ${pct}% iluminada${faint ? ', então vai ser difícil ver a silhueta da estação contra ela' : ''}.`,
  fromPlace: (place, sep, body) =>
    ` Do próprio local (${place}), ela passa a ${sep}° do centro ${body === 'Sun' ? 'do Sol' : 'da Lua'} (o disco tem cerca de 0,5°).`,
  cloud: (place, pct) =>
    `Previsão de nuvens para ${place} nessa hora: ${pct}% do céu${pct >= 70 ? ', então o disco pode muito bem ficar encoberto' : pct <= 25 ? ', quase limpo' : ''}.`,
  howHeading: 'Como ver um trânsito',
  how: [
    'Um trânsito só é visível ao longo de uma faixa de poucos quilômetros de largura: a linha no chão em que a estação fica exatamente entre você e o Sol ou a Lua. Vá até o centro da faixa, prepare tudo alguns minutos antes e grave vídeo ou uma sequência rápida de fotos: a estação é uma silhueta minúscula, com menos de um minuto de arco, e some em cerca de um segundo. Perto das bordas da faixa ela só raspa o disco ou nem passa na frente.',
    [
      'As previsões usam as órbitas mais recentes da CelesTrak. A órbita de uma estação muda com o atrito da atmosfera e com as queimas de motor, então os horários podem mudar alguns segundos e as faixas um ou dois quilômetros ou mais: confira de novo na véspera. A Tiangong é menor que a ISS, então a silhueta dela é mais difícil de ver; um telescópio ou uma teleobjetiva ajuda com as duas. A linha de nuvens é a previsão para o seu local, não para a faixa, então confira também a previsão de onde você vai ficar. Para as passagens comuns pelo céu noturno, veja ',
      'as passagens da estação espacial',
      '.',
    ],
  ],
  method:
    'Calculado no seu navegador: propagação orbital SGP4 (satellite.js) com elementos da CelesTrak, e posições do Sol e da Lua com astronomy-engine. A faixa é onde a linha que vai do Sol ou da Lua à estação encontra o chão. Previsão de nuvens: Open-Meteo.',
  faq: [
    {
      q: 'O que é um trânsito da ISS?',
      a: 'Quando a estação espacial passa na frente do Sol ou da Lua, visto do seu local. Dura menos de um segundo e só é visível a poucos quilômetros da linha central.',
    },
    {
      q: 'Como fotografar um trânsito da ISS diante do Sol?',
      a: 'Com uma câmera e um filtro solar adequado, velocidade de obturador alta e o modo contínuo ligado alguns segundos antes do horário previsto. Nunca olhe para o Sol sem um filtro certificado.',
    },
    {
      q: 'Dá para ver a Tiangong cruzar o Sol ou a Lua também?',
      a: 'Sim. A estação espacial chinesa Tiangong faz trânsitos como a ISS, e a lista inclui as duas. A Tiangong é menor, então a silhueta dela é mais difícil de ver: use um telescópio ou uma teleobjetiva.',
    },
  ],
};

const DE_8 = ['nördlich', 'nordöstlich', 'östlich', 'südöstlich', 'südlich', 'südwestlich', 'westlich', 'nordwestlich'];
const de: IssTransitsMessages = {
  path: T05_PATHS.issTransits.de,
  metaTitle: 'ISS-Transit vor Sonne und Mond in Ihrer Nähe',
  description:
    'Wann die ISS oder Tiangong in der nächsten Woche vor der Sonne oder dem Mond vorbeizieht, wo Sie dafür stehen müssen und die Wolkenvorhersage dazu.',
  crumbStations: 'Raumstationen',
  crumb: 'ISS-Transit',
  title: 'ISS-Transits vor Sonne und Mond',
  lede: 'Die Momente in der nächsten Woche, in denen die Internationale Raumstation oder die chinesische Station Tiangong vor der Sonne oder dem Mond vorbeizieht, von Ihrem Ort aus oder eine kurze Autofahrt entfernt. Jeder Durchgang dauert etwa eine Sekunde.',
  safety:
    'Schauen Sie nie ohne zertifizierten Sonnenfilter vor der Öffnung in die Sonne, und richten Sie auch kein Fernglas, Teleskop und keine Kamera ohne einen solchen Filter auf sie. Ungefiltertes Sonnenlicht durch eine Optik macht augenblicklich blind. Den Mond können Sie gefahrlos beobachten.',
  distanceGroup: 'Wie weit Sie fahren würden',
  within: 'Im Umkreis von',
  radii: [15, 50, 100, 150],
  defaultRadius: 50,
  kmPerUnit: 1,
  radius: (r) => `${r} km`,
  loading: 'Bahn der Raumstation wird geladen…',
  unavailable: 'Die Bahndaten sind nicht verfügbar',
  noIss: 'Die Liste von CelesTrak enthielt die Internationale Raumstation nicht.',
  working: (pct) => `Transits der nächsten Woche werden berechnet… ${pct} %`,
  summary: (n, r, place, days) =>
    n === 0
      ? `Keine Transits im Umkreis von ${r} km um ${place} in den nächsten ${days} Tagen`
      : `${n} ${n === 1 ? 'Transit' : 'Transits'} im Umkreis von ${r} km um ${place} in den nächsten ${days} Tagen`,
  noneNote:
    'Transits sind nur entlang schmaler Streifen von wenigen Kilometern Breite zu sehen, deshalb zieht in den meisten Wochen keiner nahe an einem bestimmten Ort vorbei. Wählen Sie einen größeren Umkreis oder schauen Sie in ein paar Tagen wieder vorbei.',
  heading: (sat, body, when) => `${sat} vor ${body === 'Sun' ? 'der Sonne' : 'dem Mond'}, ${when}`,
  pathHere: (d, place) => `Der Streifen verläuft weniger als ${d < 1.6 ? '2 km' : '3 km'} von ${place} entfernt.`,
  pathAway: (d, dir, place) => `Die Mitte des Streifens liegt etwa ${d} km ${DE_8[dir]} von ${place}`,
  onMap: (lat, lon) => `${lat}°, ${lon}° auf der Karte`,
  detail: (body, alt, range, secs) =>
    `${body === 'Sun' ? 'Sonne' : 'Mond'} ${alt}° über dem Horizont. Die Station ist ${range} km entfernt und quert die Scheibe in etwa ${secs} Sekunden.`,
  size: (a) => ` Sie erscheint etwa ${a}″ groß, vor einer Scheibe von etwa 1.900″.`,
  moonLit: (pct, faint) =>
    ` Der Mond ist zu ${pct} % beleuchtet${faint ? ', die Silhouette der Station wird vor ihm daher schwer zu erkennen sein' : ''}.`,
  fromPlace: (place, sep, body) =>
    ` Von ${place} selbst aus zieht sie ${sep}° an der Mitte ${body === 'Sun' ? 'der Sonne' : 'des Mondes'} vorbei (die Scheibe ist etwa 0,5° groß).`,
  cloud: (place, pct) =>
    `Wolkenvorhersage für ${place} zu dieser Stunde: ${pct} % des Himmels${pct >= 70 ? ', die Scheibe kann also gut verdeckt sein' : pct <= 25 ? ', weitgehend klar' : ''}.`,
  howHeading: 'So erwischen Sie einen Transit',
  how: [
    'Ein Transit ist nur entlang eines wenige Kilometer breiten Streifens zu sehen: der Linie am Boden, auf der die Station genau zwischen Ihnen und der Sonne oder dem Mond steht. Fahren Sie in die Mitte des Streifens, bauen Sie ein paar Minuten vorher auf und filmen Sie oder nehmen Sie eine schnelle Bildserie auf: Die Station ist eine winzige Silhouette, kleiner als eine Bogenminute, und nach etwa einer Sekunde vorbei. Nahe am Rand des Streifens streift sie die Scheibe nur oder verfehlt sie.',
    [
      'Die Vorhersagen beruhen auf den neuesten Bahndaten von CelesTrak. Die Bahn einer Station ändert sich durch Luftwiderstand und Triebwerkszündungen, deshalb können sich Zeiten um Sekunden und Streifen um einen Kilometer oder mehr verschieben: Prüfen Sie am Vortag noch einmal. Tiangong ist kleiner als die ISS, ihre Silhouette ist also schwerer zu erkennen; ein Teleskop oder ein Teleobjektiv hilft bei beiden. Die Wolkenangabe ist die Vorhersage für Ihren Ort, nicht für den Streifen, schauen Sie also auch in die Vorhersage für den Ort, an dem Sie stehen werden. Für gewöhnliche Überflüge am Nachthimmel siehe ',
      'Überflüge der Raumstation',
      '.',
    ],
  ],
  method:
    'In Ihrem Browser berechnet: Bahnberechnung mit SGP4 (satellite.js) aus den Bahnelementen von CelesTrak, Positionen von Sonne und Mond mit astronomy-engine. Der Streifen ist dort, wo die Linie von Sonne oder Mond durch die Station auf den Boden trifft. Wolkenvorhersage: Open-Meteo.',
  faq: [
    {
      q: 'Was ist ein ISS-Transit?',
      a: 'Wenn die Raumstation, von Ihrem Ort aus gesehen, vor der Sonne oder dem Mond vorbeizieht. Das dauert weniger als eine Sekunde und ist nur wenige Kilometer um die Mittellinie herum zu sehen.',
    },
    {
      q: 'Wie fotografiere ich einen ISS-Transit vor der Sonne?',
      a: 'Mit einer Kamera und einem geeigneten Sonnenfilter, kurzer Belichtungszeit und Serienbildmodus, den Sie ein paar Sekunden vor der vorhergesagten Zeit starten. Schauen Sie nie ohne zertifizierten Filter in die Sonne.',
    },
    {
      q: 'Kann ich auch Tiangong vor Sonne oder Mond sehen?',
      a: 'Ja. Chinas Raumstation Tiangong macht Transits genau wie die ISS, und die Liste enthält beide. Tiangong ist kleiner, ihre Silhouette ist also schwerer zu erkennen; nehmen Sie ein Teleskop oder ein Teleobjektiv.',
    },
  ],
};

const FR_8 = ['au nord', 'au nord-est', 'à l’est', 'au sud-est', 'au sud', 'au sud-ouest', 'à l’ouest', 'au nord-ouest'];
const fr: IssTransitsMessages = {
  path: T05_PATHS.issTransits.fr,
  metaTitle: 'Transit de l’ISS devant le Soleil et la Lune près de chez vous',
  description:
    'Quand l’ISS ou Tiangong passera devant le Soleil ou la Lune la semaine prochaine, où se placer pour le voir et la prévision nuageuse, d’après les dernières orbites.',
  crumbStations: 'Stations spatiales',
  crumb: 'Transits de l’ISS',
  title: 'Transits de l’ISS devant le Soleil et la Lune',
  lede: 'Les moments de la semaine à venir où la Station spatiale internationale ou la station chinoise Tiangong passe devant le Soleil ou la Lune, vus de chez vous ou à quelques kilomètres en voiture. Chaque passage dure environ une seconde.',
  safety:
    'Ne regardez jamais le Soleil, et ne pointez jamais de jumelles, de télescope ou d’appareil photo vers lui, sans filtre solaire certifié placé à l’avant. La lumière du Soleil non filtrée à travers un instrument rend aveugle en un instant. La Lune s’observe sans danger.',
  distanceGroup: 'Jusqu’où vous iriez',
  within: 'À moins de',
  radii: [15, 50, 100, 150],
  defaultRadius: 50,
  kmPerUnit: 1,
  radius: (r) => `${r} km`,
  loading: 'Chargement de l’orbite de la station spatiale…',
  unavailable: 'Les données orbitales sont indisponibles',
  noIss: 'La liste de CelesTrak ne contenait pas la Station spatiale internationale.',
  working: (pct) => `Calcul des transits de la semaine à venir… ${pct} %`,
  summary: (n, r, place, days) =>
    n === 0
      ? `Aucun transit à moins de ${r} km (${place}) dans les ${days} prochains jours`
      : `${n} ${n === 1 ? 'transit' : 'transits'} à moins de ${r} km (${place}) dans les ${days} prochains jours`,
  noneNote:
    'Les transits ne se voient que le long de bandes étroites, larges de quelques kilomètres : la plupart des semaines, aucun ne passe près d’un lieu donné. Essayez une distance plus grande, ou revenez dans quelques jours.',
  heading: (sat, body, when) => `${sat} devant ${body === 'Sun' ? 'le Soleil' : 'la Lune'}, ${when}`,
  pathHere: (d, place) => `La bande passe à moins de ${d < 1.6 ? '2 km' : '3 km'} du lieu choisi (${place}).`,
  pathAway: (d, dir, place) => `Le centre de la bande se trouve à environ ${d} km ${FR_8[dir]} du lieu choisi (${place})`,
  onMap: (lat, lon) => `${lat}°, ${lon}° sur une carte`,
  detail: (body, alt, range, secs) =>
    `${body === 'Sun' ? 'Le Soleil' : 'La Lune'} à ${alt}° au-dessus de l’horizon. La station est à ${range} km et traverse le disque en environ ${secs} ${
      Number(secs.replace(',', '.')) < 2 ? 'seconde' : 'secondes'
    }.`,
  size: (a) => ` Elle mesure environ ${a}″, devant un disque d’environ 1 900″.`,
  moonLit: (pct, faint) => ` La Lune est éclairée à ${pct} %${faint ? ' : la silhouette de la station sera difficile à distinguer' : ''}.`,
  fromPlace: (place, sep, body) =>
    ` Depuis le lieu choisi (${place}), elle passe à ${sep}° du centre ${body === 'Sun' ? 'du Soleil' : 'de la Lune'} (le disque mesure environ 0,5°).`,
  cloud: (place, pct) =>
    `Prévision nuageuse à cette heure (${place}) : ${pct} % du ciel${pct >= 70 ? ', le disque risque donc d’être caché' : pct <= 25 ? ', ciel plutôt dégagé' : ''}.`,
  howHeading: 'Comment en observer un',
  how: [
    'Un transit ne se voit que le long d’une bande de quelques kilomètres de large : la ligne au sol où la station se trouve exactement entre vous et le Soleil ou la Lune. Rendez-vous au centre de la bande, installez-vous quelques minutes à l’avance et filmez ou prenez une rafale rapide de photos : la station n’est qu’une minuscule silhouette, de moins d’une minute d’arc, et elle disparaît en une seconde environ. Près des bords de la bande, elle ne fait qu’effleurer le disque ou le manque.',
    [
      'Les prévisions utilisent les dernières orbites de CelesTrak. L’orbite d’une station change avec le freinage atmosphérique et les allumages de moteur : les horaires peuvent se décaler de quelques secondes et les bandes d’un ou deux kilomètres, voire plus. Vérifiez à nouveau la veille. Tiangong est plus petite que l’ISS, sa silhouette est donc plus difficile à repérer ; un télescope ou un téléobjectif aide pour les deux. La ligne sur les nuages est la prévision pour votre lieu, pas pour la bande : consultez aussi la prévision là où vous vous placerez. Pour les passages ordinaires dans le ciel nocturne, voir ',
      'les passages de la station spatiale',
      '.',
    ],
  ],
  method:
    'Calculé dans votre navigateur : propagation orbitale SGP4 (satellite.js) avec les éléments de CelesTrak, positions du Soleil et de la Lune avec astronomy-engine. La bande correspond à l’endroit où la ligne allant du Soleil ou de la Lune à la station touche le sol. Prévision nuageuse : Open-Meteo.',
  faq: [
    {
      q: 'Qu’est-ce qu’un transit de l’ISS ?',
      a: 'Le passage de la station spatiale devant le Soleil ou la Lune, vu depuis votre lieu. Il dure moins d’une seconde et ne se voit qu’à quelques kilomètres de la ligne centrale.',
    },
    {
      q: 'Comment photographier un transit de l’ISS devant le Soleil ?',
      a: 'Avec un appareil photo muni d’un filtre solaire adapté, une vitesse d’obturation rapide et le mode rafale lancé quelques secondes avant l’heure prévue. Ne regardez jamais le Soleil sans filtre certifié.',
    },
    {
      q: 'Peut-on aussi voir Tiangong passer devant le Soleil ou la Lune ?',
      a: 'Oui. La station spatiale chinoise Tiangong fait des transits comme l’ISS, et la liste inclut les deux. Tiangong est plus petite, sa silhouette est donc plus difficile à distinguer : utilisez un télescope ou un téléobjectif.',
    },
  ],
};

export const ISS_TRANSITS_MESSAGES: Record<Locale, IssTransitsMessages> = { en, es, pt, de, fr };
