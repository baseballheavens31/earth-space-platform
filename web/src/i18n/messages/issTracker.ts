/** Space station passes (/iss-tracker and twins). */
import type { Locale } from '../locales';
import type { Faq } from '../../lib/faqs';
import type { IssMapWords } from '../../components/IssLiveMap';
import { T05_PATHS } from '../batches/t05';

/** A visible pass, with directions as compass indices 0..7 (N, NE, E, SE, S, SW, W, NW). */
export interface VisiblePass {
  fromDir: number;
  peakAlt: number;
  peakDir: number;
  peakTime: string;
  end: 'shadow' | 'daylight' | 'set';
  untilDir: number;
  untilTime: string;
}

export interface IssTrackerMessages {
  path: string;
  metaTitle: string;
  description: string;
  crumb: string;
  title: string;
  lede: string;
  stations: { iss: string; tiangong: string };
  loading: string;
  unavailable: string;
  source: string;
  showAll: string;
  noElements: string;
  mapLoading: string;
  orbit: (altKm: string, minutes: number, ageHours: number | null) => string;
  neverHigh: (place: string) => string;
  noneVisible: (place: string) => string;
  visible: string;
  pass: (p: VisiblePass) => string;
  highPass: string;
  visibleFor: (minutes: number) => string;
  chartLabel: (fromDir: number, alt: number, toDir: number) => string;
  letters: [string, string, string, string];
  addToCalendar: string;
  icsTitle: (station: string, alt: number) => string;
  icsDescription: (fromDir: number, fromTime: string, peakDir: number, untilDir: number, untilTime: string, place: string) => string;
  notVisible: (riseDir: number, alt: number, peakTime: string, setDir: number, setTime: string) => string;
  howHeading: string;
  how: string;
  method: (ago: string) => string;
  map: IssMapWords;
  faq: Faq[];
}

const EN_POINTS = ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west'];
const en: IssTrackerMessages = {
  path: T05_PATHS.issTracker.en,
  metaTitle: 'See the space stations',
  description:
    "When the International Space Station and China's Tiangong pass over your location in the next ten days, which passes you can see, and calendar reminders.",
  crumb: 'Space stations',
  title: 'ISS tracker: when to see the space stations',
  lede: "Where the International Space Station and China's Tiangong station are now on a live map, when they cross your sky in the next ten days, how long each one lasts and where to look, with a reminder you can add to your calendar.",
  stations: { iss: 'International Space Station', tiangong: 'Tiangong space station' },
  loading: 'Loading orbital elements…',
  unavailable: 'Orbital elements are unavailable',
  source: 'CelesTrak (US Space Force elements)',
  showAll: "Also show passes you cannot see (daylight, or the station is in Earth's shadow)",
  noElements: 'No current orbital elements for this station in our copy of the CelesTrak data.',
  mapLoading: 'Loading the live map…',
  orbit: (alt, min, age) =>
    `Orbiting about ${alt} km up, once every ${min} minutes. Orbit data is ${age !== null ? `${age} hours` : 'of unknown'} old${age !== null && age > 72 ? ', so times below may be off by several minutes' : ''}.`,
  neverHigh: (p) => `It does not rise more than 10° above the horizon in ${p} in the next ten days.`,
  noneVisible: (p) => `No visible passes in ${p} in the next ten days. It does fly over, but in daylight or in Earth's shadow.`,
  visible: 'Visible. ',
  pass: (p) =>
    `Appears in the ${EN_POINTS[p.fromDir]}, highest at ${p.peakAlt}° in the ${EN_POINTS[p.peakDir]} at ${p.peakTime}, ${
      p.end === 'shadow' ? "then fades into Earth's shadow" : p.end === 'daylight' ? 'then is lost in the brightening sky' : 'then sets'
    } in the ${EN_POINTS[p.untilDir]} by ${p.untilTime}.`,
  highPass: ' A high pass: easy to spot.',
  visibleFor: (n) => ` Visible for about ${n} min.`,
  chartLabel: (a, alt, b) => `Sky chart: from the ${EN_POINTS[a]}, up to ${alt}°, to the ${EN_POINTS[b]}`,
  letters: ['N', 'S', 'E', 'W'],
  addToCalendar: 'Add to calendar',
  icsTitle: (st, alt) => `${st} pass, ${alt}° high`,
  icsDescription: (a, t1, b, c, t2, place) =>
    `Appears in the ${EN_POINTS[a]} at ${t1}, highest in the ${EN_POINTS[b]}, gone in the ${EN_POINTS[c]} by ${t2}. Times for ${place}; check again close to the time.`,
  notVisible: (a, alt, t1, b, t2) =>
    `Not visible. Rises in the ${EN_POINTS[a]}, highest at ${alt}° at ${t1}, sets in the ${EN_POINTS[b]} by ${t2}.`,
  howHeading: 'How to see one',
  how: 'Stations look like a bright, steady star moving smoothly across the sky, with no blinking lights. You can only see them shortly after sunset or before sunrise, when your sky is dark but the station, 400 km up, is still in sunlight. Start looking a minute before the time shown, in the direction it appears. Higher passes are brighter and easier.',
  method: (ago) =>
    `Calculated here with the SGP4 orbit model (satellite.js) from CelesTrak elements, refreshed every 2 hours. Checked against Heavens-Above for London: start times within a minute, highest points within 3°. Passes more than three days ahead can shift by a few minutes as the elements age, so check again close to the time. Hills, buildings and clouds are not taken into account. Stations change orbit to avoid debris or raise altitude, so check again close to the time. Our copy was refreshed ${ago}.`,
  map: {
    mapLabel: (name) => `Live map of the ${name}`,
    canvasLabel: (name) => `Interactive map: drag to pan, use the buttons or keys to zoom. Where the ${name} is now.`,
    noWebgl: 'This browser cannot show the map (WebGL is unavailable).',
    now: (lat, ns, lon, ew, alt, kmh, mph, day) =>
      `Now over ${lat}° ${ns}, ${lon}° ${ew}, ${alt} km up, moving at ${kmh} km/h (${mph} mph), over the ${day ? 'daylit' : 'night'} side.`,
    unavailable: 'Position unavailable.',
    follow: 'Follow the station',
    legend: (place) => `Dashed line: where it was 45 minutes ago to where it will be in 90 minutes. Blue dot: ${place}.`,
  },
  faq: [],
};

// Spanish: "por el noreste".
const ES_POINTS = ['norte', 'noreste', 'este', 'sureste', 'sur', 'suroeste', 'oeste', 'noroeste'];
const es: IssTrackerMessages = {
  path: T05_PATHS.issTracker.es,
  metaTitle: 'Cuándo pasa la ISS: ver la Estación Espacial desde tu ciudad',
  description:
    'Cuándo pasan por tu cielo la Estación Espacial Internacional y la china Tiangong en los próximos diez días, qué pasos se ven y un aviso para tu calendario.',
  crumb: 'Estaciones espaciales',
  title: 'Cuándo ver pasar la Estación Espacial',
  lede: 'Dónde están ahora la Estación Espacial Internacional y la estación china Tiangong en un mapa en directo, cuándo cruzan tu cielo en los próximos diez días, cuánto dura cada paso y hacia dónde mirar, con un aviso que puedes añadir a tu calendario.',
  stations: { iss: 'Estación Espacial Internacional', tiangong: 'Estación espacial Tiangong' },
  loading: 'Cargando los datos de las órbitas…',
  unavailable: 'Los datos de las órbitas no están disponibles',
  source: 'CelesTrak (elementos de la Fuerza Espacial de EE. UU.)',
  showAll: 'Mostrar también los pasos que no se ven (de día, o con la estación en la sombra de la Tierra)',
  noElements: 'Nuestra copia de los datos de CelesTrak no tiene elementos orbitales actuales de esta estación.',
  mapLoading: 'Cargando el mapa en directo…',
  orbit: (alt, min, age) =>
    `Orbita a unos ${alt} km de altura y da una vuelta cada ${min} minutos. ${
      age === null ? 'No se sabe la antigüedad de los datos de la órbita' : `Los datos de la órbita son de hace ${age === 1 ? '1 hora' : `${age} horas`}`
    }${age !== null && age > 72 ? ', así que las horas de abajo pueden desviarse varios minutos' : ''}.`,
  neverHigh: (p) => `En los próximos diez días no sube más de 10° sobre el horizonte de ${p}.`,
  noneVisible: (p) => `Ningún paso visible desde ${p} en los próximos diez días. Sí pasa por encima, pero de día o en la sombra de la Tierra.`,
  visible: 'Visible. ',
  pass: (p) =>
    `Aparece por el ${ES_POINTS[p.fromDir]}, alcanza su punto más alto (${p.peakAlt}°) por el ${ES_POINTS[p.peakDir]} a las ${p.peakTime} y ${
      p.end === 'shadow' ? 'luego se apaga al entrar en la sombra de la Tierra' : p.end === 'daylight' ? 'luego se pierde en el cielo que clarea' : 'luego se pone'
    } por el ${ES_POINTS[p.untilDir]} hacia las ${p.untilTime}.`,
  highPass: ' Un paso alto: fácil de ver.',
  visibleFor: (n) => ` Se ve durante unos ${n} min.`,
  chartLabel: (a, alt, b) => `Mapa del cielo: desde el ${ES_POINTS[a]}, hasta ${alt}° de altura, hacia el ${ES_POINTS[b]}`,
  letters: ['N', 'S', 'E', 'O'],
  addToCalendar: 'Añadir al calendario',
  icsTitle: (st, alt) => `Paso de la ${st}, a ${alt}° de altura`,
  icsDescription: (a, t1, b, c, t2, place) =>
    `Aparece por el ${ES_POINTS[a]} a las ${t1}, alcanza su punto más alto por el ${ES_POINTS[b]} y desaparece por el ${ES_POINTS[c]} hacia las ${t2}. Horas para ${place}; vuelve a comprobarlas poco antes.`,
  notVisible: (a, alt, t1, b, t2) =>
    `No visible. Sale por el ${ES_POINTS[a]}, llega a ${alt}° a las ${t1} y se pone por el ${ES_POINTS[b]} hacia las ${t2}.`,
  howHeading: 'Cómo verla',
  how: 'Las estaciones parecen una estrella brillante y fija que cruza el cielo con suavidad, sin luces que parpadeen. Solo se ven poco después de la puesta de sol o antes del amanecer, cuando tu cielo ya está oscuro pero la estación, a 400 km de altura, todavía recibe la luz del Sol. Empieza a mirar un minuto antes de la hora indicada, hacia donde aparece. Los pasos más altos son más brillantes y fáciles de ver.',
  method: (ago) =>
    `Calculado aquí con el modelo orbital SGP4 (satellite.js) a partir de los elementos de CelesTrak, que se actualizan cada 2 horas. Comprobado con Heavens-Above para Londres: horas de inicio con menos de un minuto de diferencia y puntos más altos con menos de 3°. Los pasos a más de tres días vista pueden moverse unos minutos a medida que envejecen los datos. No se tienen en cuenta colinas, edificios ni nubes. Las estaciones cambian de órbita para esquivar basura espacial o ganar altura, así que vuelve a comprobar las horas poco antes. Nuestra copia se actualizó ${ago}.`,
  map: {
    mapLabel: (name) => `Mapa en directo de la ${name}`,
    canvasLabel: (name) => `Mapa interactivo: arrastra para desplazarte y usa los botones o el teclado para acercar o alejar. Dónde está ahora la ${name}.`,
    noWebgl: 'Este navegador no puede mostrar el mapa (WebGL no está disponible).',
    now: (lat, ns, lon, ew, alt, kmh, mph, day) =>
      `Ahora sobre ${lat}° ${ns}, ${lon}° ${ew}, a ${alt} km de altura, a ${kmh} km/h (${mph} mph), sobre la cara ${day ? 'de día' : 'de noche'} de la Tierra.`,
    unavailable: 'Posición no disponible.',
    follow: 'Seguir la estación',
    legend: (place) => `Línea discontinua: por dónde pasó en los últimos 45 minutos y por dónde pasará en los próximos 90. Punto azul: ${place}.`,
  },
  faq: [
    {
      q: '¿Cuándo puedo ver la ISS desde mi casa?',
      a: 'La lista de arriba da todos los pasos visibles sobre tu lugar en los próximos 10 días: cuándo aparece, hacia dónde mirar, qué altura alcanza y cuánto dura. Puedes añadir cualquier paso a tu calendario con un aviso.',
    },
    {
      q: '¿Por qué solo se ve la ISS al amanecer o al anochecer?',
      a: 'Se ve porque refleja la luz del Sol, así que tiene que estar iluminada mientras tú estás a oscuras. Eso ocurre durante una o dos horas después de la puesta de sol y antes del amanecer.',
    },
    {
      q: '¿A qué velocidad va la ISS?',
      a: 'A unos 28.000 km/h: da una vuelta a la Tierra cada 90 minutos, más o menos, a unos 400 km de altura. Un paso visible dura como mucho unos seis minutos de horizonte a horizonte.',
    },
    {
      q: '¿Cómo se ve la ISS en el cielo?',
      a: 'Como una luz blanca, brillante y fija que cruza el cielo con suavidad, sin luces que parpadeen. A menudo brilla más que cualquier estrella.',
    },
  ],
};

// Portuguese: "a nordeste", "ao norte".
const PT_POINTS = ['ao norte', 'a nordeste', 'a leste', 'a sudeste', 'ao sul', 'a sudoeste', 'a oeste', 'a noroeste'];
const PT_FROM = ['do norte', 'do nordeste', 'do leste', 'do sudeste', 'do sul', 'do sudoeste', 'do oeste', 'do noroeste'];
const PT_TO = ['para o norte', 'para o nordeste', 'para o leste', 'para o sudeste', 'para o sul', 'para o sudoeste', 'para o oeste', 'para o noroeste'];
const pt: IssTrackerMessages = {
  path: T05_PATHS.issTracker.pt,
  metaTitle: 'Passagem da ISS: quando ver a Estação Espacial da sua cidade',
  description:
    'Quando a Estação Espacial Internacional e a chinesa Tiangong passam no seu céu nos próximos dez dias, quais passagens dá para ver, mapa ao vivo e lembrete na agenda.',
  crumb: 'Estações espaciais',
  title: 'Quando ver a Estação Espacial passar',
  lede: 'Onde a Estação Espacial Internacional e a estação chinesa Tiangong estão agora num mapa ao vivo, quando cruzam o seu céu nos próximos dez dias, quanto tempo dura cada passagem e para onde olhar, com um lembrete que você pode pôr na agenda.',
  stations: { iss: 'Estação Espacial Internacional', tiangong: 'Estação espacial Tiangong' },
  loading: 'Carregando os dados das órbitas…',
  unavailable: 'Os dados das órbitas não estão disponíveis',
  source: 'CelesTrak (elementos da Força Espacial dos EUA)',
  showAll: 'Mostrar também as passagens que não dá para ver (de dia, ou com a estação na sombra da Terra)',
  noElements: 'Nossa cópia dos dados da CelesTrak não tem elementos orbitais atuais desta estação.',
  mapLoading: 'Carregando o mapa ao vivo…',
  orbit: (alt, min, age) =>
    `Orbita a cerca de ${alt} km de altura e dá uma volta a cada ${min} minutos. ${
      age === null ? 'Não se sabe a idade dos dados da órbita' : `Os dados da órbita são de ${age === 1 ? '1 hora' : `${age} horas`} atrás`
    }${age !== null && age > 72 ? ', então os horários abaixo podem errar por vários minutos' : ''}.`,
  neverHigh: (p) => `Nos próximos dez dias, ela não sobe mais de 10° acima do horizonte. Local: ${p}.`,
  noneVisible: (p) => `Nenhuma passagem visível nos próximos dez dias. Local: ${p}. Ela passa por cima, mas de dia ou na sombra da Terra.`,
  visible: 'Visível. ',
  pass: (p) =>
    `Aparece ${PT_POINTS[p.fromDir]}, chega ao ponto mais alto (${p.peakAlt}°) ${PT_POINTS[p.peakDir]} às ${p.peakTime} e ${
      p.end === 'shadow' ? 'depois some na sombra da Terra' : p.end === 'daylight' ? 'depois se perde no céu que clareia' : 'depois se põe'
    } ${PT_POINTS[p.untilDir]} por volta das ${p.untilTime}.`,
  highPass: ' Uma passagem alta: fácil de ver.',
  visibleFor: (n) => ` Visível por cerca de ${n} min.`,
  chartLabel: (a, alt, b) => `Mapa do céu: ${PT_FROM[a]}, até ${alt}° de altura, ${PT_TO[b]}`,
  letters: ['N', 'S', 'L', 'O'],
  addToCalendar: 'Adicionar à agenda',
  icsTitle: (st, alt) => `Passagem da ${st}, a ${alt}° de altura`,
  icsDescription: (a, t1, b, c, t2, place) =>
    `Aparece ${PT_POINTS[a]} às ${t1}, chega ao ponto mais alto ${PT_POINTS[b]} e some ${PT_POINTS[c]} por volta das ${t2}. Horários para ${place}; confira de novo perto da hora.`,
  notVisible: (a, alt, t1, b, t2) =>
    `Não visível. Surge ${PT_POINTS[a]}, chega a ${alt}° às ${t1} e se põe ${PT_POINTS[b]} por volta das ${t2}.`,
  howHeading: 'Como ver',
  how: 'As estações parecem uma estrela brilhante e fixa que atravessa o céu suavemente, sem luzes piscando. Só dá para vê-las pouco depois do pôr do sol ou antes do nascer do sol, quando o seu céu já está escuro, mas a estação, a 400 km de altura, ainda recebe luz do Sol. Comece a olhar um minuto antes do horário indicado, na direção em que ela aparece. As passagens mais altas são mais brilhantes e fáceis de ver.',
  method: (ago) =>
    `Calculado aqui com o modelo orbital SGP4 (satellite.js) a partir dos elementos da CelesTrak, atualizados a cada 2 horas. Conferido com o Heavens-Above para Londres: horários de início com menos de um minuto de diferença e pontos mais altos com menos de 3°. Passagens a mais de três dias podem mudar alguns minutos conforme os dados envelhecem. Morros, prédios e nuvens não são levados em conta. As estações mudam de órbita para desviar de lixo espacial ou ganhar altitude, então confira de novo perto da hora. Nossa cópia foi atualizada ${ago}.`,
  map: {
    mapLabel: (name) => `Mapa ao vivo da ${name}`,
    canvasLabel: (name) => `Mapa interativo: arraste para mover e use os botões ou o teclado para aproximar ou afastar. Onde está a ${name} agora.`,
    noWebgl: 'Este navegador não consegue mostrar o mapa (WebGL indisponível).',
    now: (lat, ns, lon, ew, alt, kmh, mph, day) =>
      `Agora sobre ${lat}° ${ns}, ${lon}° ${ew}, a ${alt} km de altura, a ${kmh} km/h (${mph} mph), sobre o lado ${day ? 'iluminado' : 'noturno'} da Terra.`,
    unavailable: 'Posição indisponível.',
    follow: 'Seguir a estação',
    legend: (place) => `Linha tracejada: por onde passou nos últimos 45 minutos e por onde vai passar nos próximos 90. Ponto azul: ${place}.`,
  },
  faq: [
    {
      q: 'Quando posso ver a ISS da minha casa?',
      a: 'A lista acima traz todas as passagens visíveis sobre o seu local nos próximos 10 dias: quando ela aparece, para onde olhar, a que altura chega e quanto tempo dura. Você pode pôr qualquer passagem na agenda com um lembrete.',
    },
    {
      q: 'Por que a ISS só aparece de madrugada ou ao anoitecer?',
      a: 'Ela é vista porque reflete a luz do Sol, então precisa estar iluminada enquanto você está no escuro. Isso acontece por uma ou duas horas depois do pôr do sol e antes do nascer do sol.',
    },
    {
      q: 'Qual é a velocidade da ISS?',
      a: 'Cerca de 28.000 km/h: ela dá uma volta na Terra mais ou menos a cada 90 minutos, a uns 400 km de altura. Uma passagem visível leva no máximo uns seis minutos de um horizonte ao outro.',
    },
    {
      q: 'Como a ISS aparece no céu?',
      a: 'Como uma luz branca, brilhante e fixa que atravessa o céu suavemente, sem luzes piscando. Muitas vezes brilha mais que qualquer estrela.',
    },
  ],
};

// German: "im Nordosten".
const DE_POINTS = ['Norden', 'Nordosten', 'Osten', 'Südosten', 'Süden', 'Südwesten', 'Westen', 'Nordwesten'];
const de: IssTrackerMessages = {
  path: T05_PATHS.issTracker.de,
  metaTitle: 'ISS sichtbar: wann Sie die Raumstation heute sehen',
  description:
    'Wann die Internationale Raumstation und Chinas Tiangong in den nächsten zehn Tagen über Ihren Ort ziehen, welche Überflüge sichtbar sind, mit Live-Karte.',
  crumb: 'Raumstationen',
  title: 'Wann die Raumstation zu sehen ist',
  lede: 'Wo die Internationale Raumstation und die chinesische Station Tiangong gerade sind, auf einer Live-Karte, wann sie in den nächsten zehn Tagen über Ihren Himmel ziehen, wie lange jeder Überflug dauert und wohin Sie schauen müssen, mit einer Erinnerung für Ihren Kalender.',
  stations: { iss: 'Internationale Raumstation', tiangong: 'Raumstation Tiangong' },
  loading: 'Bahndaten werden geladen…',
  unavailable: 'Die Bahndaten sind nicht verfügbar',
  source: 'CelesTrak (Bahnelemente der US Space Force)',
  showAll: 'Auch Überflüge zeigen, die nicht zu sehen sind (bei Tag oder wenn die Station im Erdschatten ist)',
  noElements: 'Unsere Kopie der CelesTrak-Daten enthält keine aktuellen Bahnelemente dieser Station.',
  mapLoading: 'Live-Karte wird geladen…',
  orbit: (alt, min, age) =>
    `Umkreist die Erde in etwa ${alt} km Höhe, einmal alle ${min} Minuten. ${
      age === null ? 'Das Alter der Bahndaten ist unbekannt' : `Die Bahndaten sind ${age === 1 ? '1 Stunde' : `${age} Stunden`} alt`
    }${age !== null && age > 72 ? ', die Zeiten unten können daher um einige Minuten abweichen' : ''}.`,
  neverHigh: (p) => `Die Station steigt in den nächsten zehn Tagen über ${p} nicht höher als 10° über den Horizont.`,
  noneVisible: (p) => `Keine sichtbaren Überflüge über ${p} in den nächsten zehn Tagen. Die Station fliegt zwar darüber, aber bei Tag oder im Erdschatten.`,
  visible: 'Sichtbar. ',
  pass: (p) =>
    `Erscheint im ${DE_POINTS[p.fromDir]}, steht um ${p.peakTime} Uhr mit ${p.peakAlt}° am höchsten im ${DE_POINTS[p.peakDir]} und ${
      p.end === 'shadow'
        ? `verschwindet bis ${p.untilTime} Uhr im ${DE_POINTS[p.untilDir]} im Erdschatten`
        : p.end === 'daylight'
          ? `verblasst bis ${p.untilTime} Uhr im ${DE_POINTS[p.untilDir]} im heller werdenden Himmel`
          : `geht bis ${p.untilTime} Uhr im ${DE_POINTS[p.untilDir]} unter`
    }.`,
  highPass: ' Ein hoher Überflug: leicht zu finden.',
  visibleFor: (n) => ` Etwa ${n} Min. sichtbar.`,
  chartLabel: (a, alt, b) => `Himmelskarte: aus dem ${DE_POINTS[a]}, bis ${alt}° Höhe, in den ${DE_POINTS[b]}`,
  letters: ['N', 'S', 'O', 'W'],
  addToCalendar: 'Zum Kalender hinzufügen',
  icsTitle: (st, alt) => `Überflug: ${st}, ${alt}° hoch`,
  icsDescription: (a, t1, b, c, t2, place) =>
    `Erscheint um ${t1} Uhr im ${DE_POINTS[a]}, steht am höchsten im ${DE_POINTS[b]} und ist bis ${t2} Uhr im ${DE_POINTS[c]} verschwunden. Zeiten für ${place}; kurz vorher noch einmal prüfen.`,
  notVisible: (a, alt, t1, b, t2) =>
    `Nicht sichtbar. Geht im ${DE_POINTS[a]} auf, erreicht um ${t1} Uhr ${alt}° und geht bis ${t2} Uhr im ${DE_POINTS[b]} unter.`,
  howHeading: 'So sehen Sie sie',
  how: 'Raumstationen sehen aus wie ein heller, ruhig leuchtender Stern, der gleichmäßig über den Himmel zieht, ohne blinkende Lichter. Zu sehen sind sie nur kurz nach Sonnenuntergang oder vor Sonnenaufgang, wenn Ihr Himmel schon dunkel ist, die Station in 400 km Höhe aber noch im Sonnenlicht fliegt. Schauen Sie eine Minute vor der angegebenen Zeit in die Richtung, in der sie erscheint. Hohe Überflüge sind heller und leichter zu finden.',
  method: (ago) =>
    `Hier berechnet mit dem Bahnmodell SGP4 (satellite.js) aus den Bahnelementen von CelesTrak, die alle 2 Stunden erneuert werden. Geprüft mit Heavens-Above für London: Anfangszeiten auf eine Minute genau, höchste Punkte auf 3° genau. Überflüge in mehr als drei Tagen können sich um einige Minuten verschieben, weil die Bahndaten altern. Hügel, Gebäude und Wolken werden nicht berücksichtigt. Stationen ändern ihre Bahn, um Weltraumschrott auszuweichen oder Höhe zu gewinnen, prüfen Sie die Zeiten daher kurz vorher noch einmal. Unsere Kopie wurde ${ago} aktualisiert.`,
  map: {
    mapLabel: (name) => `Live-Karte: ${name}`,
    canvasLabel: (name) => `Interaktive Karte: zum Verschieben ziehen, mit den Schaltflächen oder Tasten zoomen. Wo die ${name} gerade ist.`,
    noWebgl: 'Dieser Browser kann die Karte nicht anzeigen (WebGL ist nicht verfügbar).',
    now: (lat, ns, lon, ew, alt, kmh, mph, day) =>
      `Gerade über ${lat}° ${ns}, ${lon}° ${ew}, in ${alt} km Höhe, mit ${kmh} km/h (${mph} mph), über der ${day ? 'Tag' : 'Nacht'}seite der Erde.`,
    unavailable: 'Position nicht verfügbar.',
    follow: 'Der Station folgen',
    legend: (place) => `Gestrichelte Linie: wo sie vor 45 Minuten war bis dahin, wo sie in 90 Minuten sein wird. Blauer Punkt: ${place}.`,
  },
  faq: [
    {
      q: 'Wann kann ich die ISS von zu Hause aus sehen?',
      a: 'Die Liste oben zeigt jeden sichtbaren Überflug über Ihren Ort in den nächsten 10 Tagen: wann sie erscheint, wohin Sie schauen müssen, wie hoch sie steigt und wie lange sie zu sehen ist. Jeden Überflug können Sie mit Erinnerung in Ihren Kalender übernehmen.',
    },
    {
      q: 'Warum sieht man die ISS nur morgens oder abends?',
      a: 'Man sieht sie im reflektierten Sonnenlicht. Sie muss also von der Sonne beschienen sein, während es bei Ihnen dunkel ist. Das ist in den ein, zwei Stunden nach Sonnenuntergang und vor Sonnenaufgang der Fall.',
    },
    {
      q: 'Wie schnell fliegt die ISS?',
      a: 'Mit etwa 28.000 km/h. Sie umrundet die Erde in rund 400 km Höhe etwa alle 90 Minuten. Ein sichtbarer Überflug dauert von Horizont zu Horizont höchstens etwa sechs Minuten.',
    },
    {
      q: 'Wie sieht die ISS am Himmel aus?',
      a: 'Wie ein helles, ruhig leuchtendes weißes Licht, das gleichmäßig über den Himmel zieht, ohne blinkende Lichter. Oft ist sie heller als jeder Stern.',
    },
  ],
};

// French: "au nord-est", "à l’est".
const FR_POINTS = ['au nord', 'au nord-est', 'à l’est', 'au sud-est', 'au sud', 'au sud-ouest', 'à l’ouest', 'au nord-ouest'];
const FR_FROM = ['du nord', 'du nord-est', 'de l’est', 'du sud-est', 'du sud', 'du sud-ouest', 'de l’ouest', 'du nord-ouest'];
const FR_TO = ['vers le nord', 'vers le nord-est', 'vers l’est', 'vers le sud-est', 'vers le sud', 'vers le sud-ouest', 'vers l’ouest', 'vers le nord-ouest'];
const fr: IssTrackerMessages = {
  path: T05_PATHS.issTracker.fr,
  metaTitle: 'Passage de l’ISS : quand voir la Station spatiale chez vous',
  description:
    'Quand la Station spatiale internationale et la station chinoise Tiangong passent dans votre ciel ces dix prochains jours, quels passages sont visibles, et un rappel.',
  crumb: 'Stations spatiales',
  title: 'Quand voir passer la Station spatiale',
  lede: 'Où se trouvent en ce moment la Station spatiale internationale et la station chinoise Tiangong sur une carte en direct, quand elles traversent votre ciel ces dix prochains jours, combien de temps dure chaque passage et où regarder, avec un rappel à ajouter à votre agenda.',
  stations: { iss: 'Station spatiale internationale', tiangong: 'Station spatiale Tiangong' },
  loading: 'Chargement des données orbitales…',
  unavailable: 'Les données orbitales sont indisponibles',
  source: 'CelesTrak (éléments de l’US Space Force)',
  showAll: 'Afficher aussi les passages invisibles (de jour, ou quand la station est dans l’ombre de la Terre)',
  noElements: 'Notre copie des données de CelesTrak ne contient pas d’éléments orbitaux récents pour cette station.',
  mapLoading: 'Chargement de la carte en direct…',
  orbit: (alt, min, age) =>
    `En orbite à environ ${alt} km d’altitude, un tour toutes les ${min} minutes. ${
      age === null ? 'L’âge des données orbitales est inconnu' : `Les données orbitales datent de ${age <= 1 ? `${age} heure` : `${age} heures`}`
    }${age !== null && age > 72 ? ' : les horaires ci-dessous peuvent être décalés de plusieurs minutes' : ''}.`,
  neverHigh: (p) => `Elle ne monte pas à plus de 10° au-dessus de l’horizon ces dix prochains jours (${p}).`,
  noneVisible: (p) => `Aucun passage visible ces dix prochains jours (${p}). Elle passe bien au-dessus, mais de jour ou dans l’ombre de la Terre.`,
  visible: 'Visible. ',
  pass: (p) =>
    `Apparaît ${FR_POINTS[p.fromDir]}, culmine à ${p.peakAlt}° ${FR_POINTS[p.peakDir]} à ${p.peakTime}, puis ${
      p.end === 'shadow' ? 'disparaît dans l’ombre de la Terre' : p.end === 'daylight' ? 's’efface dans le ciel qui s’éclaircit' : 'se couche'
    } ${FR_POINTS[p.untilDir]} vers ${p.untilTime}.`,
  highPass: ' Un passage haut : facile à repérer.',
  visibleFor: (n) => ` Visible pendant environ ${n} min.`,
  chartLabel: (a, alt, b) => `Carte du ciel : ${FR_FROM[a]}, jusqu’à ${alt}° de hauteur, ${FR_TO[b]}`,
  letters: ['N', 'S', 'E', 'O'],
  addToCalendar: 'Ajouter à l’agenda',
  icsTitle: (st, alt) => `Passage : ${st}, à ${alt}° de hauteur`,
  icsDescription: (a, t1, b, c, t2, place) =>
    `Apparaît ${FR_POINTS[a]} à ${t1}, culmine ${FR_POINTS[b]} et disparaît ${FR_POINTS[c]} vers ${t2}. Horaires pour ${place} ; vérifiez à nouveau peu avant.`,
  notVisible: (a, alt, t1, b, t2) =>
    `Invisible. Se lève ${FR_POINTS[a]}, culmine à ${alt}° à ${t1} et se couche ${FR_POINTS[b]} vers ${t2}.`,
  howHeading: 'Comment la voir',
  how: 'Les stations ressemblent à une étoile brillante et fixe qui traverse le ciel en douceur, sans lumière clignotante. On ne les voit que peu après le coucher du soleil ou avant son lever, quand votre ciel est déjà sombre mais que la station, à 400 km d’altitude, est encore éclairée par le Soleil. Commencez à regarder une minute avant l’heure indiquée, dans la direction où elle apparaît. Les passages les plus hauts sont plus brillants et plus faciles à voir.',
  method: (ago) =>
    `Calculé ici avec le modèle orbital SGP4 (satellite.js) à partir des éléments de CelesTrak, actualisés toutes les 2 heures. Vérifié avec Heavens-Above pour Londres : heures de début à moins d’une minute près, points culminants à moins de 3° près. Les passages prévus à plus de trois jours peuvent se décaler de quelques minutes à mesure que les données vieillissent. Collines, bâtiments et nuages ne sont pas pris en compte. Les stations changent d’orbite pour éviter des débris ou remonter, alors vérifiez à nouveau peu avant l’heure. Notre copie a été actualisée ${ago}.`,
  map: {
    mapLabel: (name) => `Carte en direct : ${name}`,
    canvasLabel: (name) => `Carte interactive : faites glisser pour vous déplacer, utilisez les boutons ou le clavier pour zoomer. Position actuelle : ${name}.`,
    noWebgl: 'Ce navigateur ne peut pas afficher la carte (WebGL indisponible).',
    now: (lat, ns, lon, ew, alt, kmh, mph, day) =>
      `Actuellement au-dessus de ${lat}° ${ns}, ${lon}° ${ew}, à ${alt} km d’altitude, à ${kmh} km/h (${mph} mph), côté ${day ? 'jour' : 'nuit'} de la Terre.`,
    unavailable: 'Position indisponible.',
    follow: 'Suivre la station',
    legend: (place) => `Ligne pointillée : sa trace des 45 dernières minutes et des 90 prochaines. Point bleu : ${place}.`,
  },
  faq: [
    {
      q: 'Quand puis-je voir l’ISS de chez moi ?',
      a: 'La liste ci-dessus donne tous les passages visibles au-dessus de chez vous ces 10 prochains jours : quand elle apparaît, où regarder, à quelle hauteur elle monte et combien de temps elle reste visible. Vous pouvez ajouter chaque passage à votre agenda avec un rappel.',
    },
    {
      q: 'Pourquoi ne voit-on l’ISS qu’à l’aube ou au crépuscule ?',
      a: 'On la voit parce qu’elle renvoie la lumière du Soleil : elle doit donc être éclairée pendant que vous êtes dans l’obscurité. C’est le cas pendant une heure ou deux après le coucher du soleil et avant son lever.',
    },
    {
      q: 'À quelle vitesse va l’ISS ?',
      a: 'À environ 28 000 km/h : elle fait le tour de la Terre en 90 minutes environ, à quelque 400 km d’altitude. Un passage visible dure au plus six minutes environ d’un horizon à l’autre.',
    },
    {
      q: 'À quoi ressemble l’ISS dans le ciel ?',
      a: 'À une lumière blanche, brillante et fixe qui traverse le ciel en douceur, sans clignoter. Elle est souvent plus brillante que toutes les étoiles.',
    },
  ],
};

export const ISS_TRACKER_MESSAGES: Record<Locale, IssTrackerMessages> = { en, es, pt, de, fr };
