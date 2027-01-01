/** Starlink satellites (/starlink and twins). Directions come in already worded (dirIn in t10Shared). */
import type { Locale } from '../locales';
import { frDe } from './t10Shared';

export interface StarlinkMessages {
  path: string;
  metaTitle: string;
  description: string;
  home: string;
  crumb: string;
  title: string;
  lede: string;
  loading: string;
  unavailable: string;
  train: (count: number, startIn: string, alt: number, peakIn: string, endTime: string, endIn: string) => string;
  passesHeading: (place: string) => string;
  yourPlace: string;
  source: string;
  climbing: (count: number, km: string) => string;
  spread: (km: string) => string;
  working: string;
  noPasses: (place: string) => string;
  passesNote: string;
  launchHeading: string;
  noLaunch: string;
  notExact: string;
  status: Record<string, string>;
  launchNote: string;
  allLaunches: string;
  scheduleLink: string;
  numbersHeading: string;
  total: (n: string) => string;
  totalNote: string;
  tableAria: string;
  caption: string;
  cols: { launch: string; count: string; height: string; stage: string };
  launchNo: (year: string, n: number) => string;
  climbingStage: string;
  atHeight: string;
  designator: string;
  whyHeading: string;
  why: string;
  howHeading: string;
  how: string;
  iss: [before: string, link: string, after: string];
  creditOrbits: string;
  creditRest: string;
}

const en: StarlinkMessages = {
  path: '/starlink',
  metaTitle: 'Starlink satellites tonight: passes, trains, launches',
  description:
    'When the newest Starlink satellites pass over your location and where to look, the next Starlink launch, and how many Starlink satellites are in orbit.',
  home: 'Home',
  crumb: 'Starlink',
  title: 'Starlink satellites',
  lede: 'When the newest Starlink satellites pass over you, when the next batch launches, and how many are up there.',
  loading: 'Loading Starlink data…',
  unavailable: 'The Starlink data is unavailable',
  train: (c, s, alt, p, t, e) =>
    `${c === 1 ? 'One satellite' : `${c} satellites in a line`}, appearing ${s}, highest at ${alt}° ${p}, gone by ${t} ${e}.`,
  passesHeading: (p) => `Over ${p} in the next two days`,
  yourPlace: 'your place',
  source: 'CelesTrak (US Space Force elements, copied every 6 hours)',
  climbing: (c, km) =>
    `The newest batch (${c} satellites) is still climbing at about ${km} km, so it can still look like a line of moving stars: the "Starlink train".`,
  spread: (km) =>
    `The newest batches have reached their working altitude of about ${km} km and spread out. Each satellite is now faint, about as bright as the dimmest stars you can see from a dark place, so you need a dark sky and a little luck.`,
  working: 'Working out passes…',
  noPasses: (p) => `No visible passes of the newest batches over ${p} in the next two days.`,
  passesNote:
    'Only passes you can see: the satellites lit by the Sun while your sky is dark, at least 10° up. Times are local; predictions for a new batch can be off by a minute or more.',
  launchHeading: 'Next Starlink launches',
  noLaunch: 'No Starlink launch is scheduled in the launch list right now.',
  notExact: ' (date not yet exact)',
  status: {},
  launchNote:
    'A new batch is easiest to see as a train in the first few nights after launch, an hour or two after sunset or before sunrise. Come back here after a launch for its passes.',
  allLaunches: 'All launches:',
  scheduleLink: 'rocket launch schedule',
  numbersHeading: 'Starlink in numbers',
  total: (n) => `${n} Starlink satellites tracked`,
  totalNote: 'Every Starlink object with a public orbit, including some no longer in service.',
  tableAria: 'Newest Starlink batches, scrolls sideways on small screens',
  caption: 'The newest Starlink launch batches, with how many satellites are tracked and their altitude',
  cols: { launch: 'Launch', count: 'Satellites', height: 'Average height', stage: 'Stage' },
  launchNo: (y, n) => `${y} launch no. ${n}`,
  climbingStage: 'Climbing',
  atHeight: 'At working height',
  designator: '“Launch no.” is the international designator: the launch’s number among all orbital launches worldwide that year.',
  whyHeading: 'Why Starlink looks like a train',
  why: 'Each rocket releases a few dozen satellites together in a low orbit. For the first days they travel one behind another, so sunlight catching them makes a string of evenly spaced moving points. Over the following weeks each satellite raises its own orbit to its working height, mostly about 480 to 560 km, and turns its panels to reflect less light, and the line spreads out and fades.',
  howHeading: 'How to see them',
  how: 'Look at the time and in the direction given above. Satellites are only visible when the sky is dark but the satellite, much higher up, is still in sunlight, which is why passes come in the hour or two after sunset and before sunrise. They move steadily, do not blink (unlike planes) and fade out when they enter Earth’s shadow. No telescope needed; binoculars help with fainter ones.',
  iss: ['For the much brighter International Space Station, see ', 'ISS passes over your place', '.'],
  creditOrbits: 'Orbits from',
  creditRest: '(US Space Force data); launch schedule from Launch Library 2 by The Space Devs. Passes calculated with SGP4 in your browser.',
};

const es: StarlinkMessages = {
  path: '/es/satelites-starlink',
  metaTitle: 'Satélites Starlink esta noche: pasos, trenes y lanzamientos',
  description:
    'Cuándo pasan sobre tu lugar los satélites Starlink más nuevos y hacia dónde mirar, el próximo lanzamiento de Starlink y cuántos satélites hay en órbita.',
  home: 'Inicio',
  crumb: 'Satélites Starlink',
  title: 'Satélites Starlink',
  lede: 'Cuándo pasan sobre ti los satélites Starlink más nuevos, cuándo se lanza el próximo grupo y cuántos hay en órbita.',
  loading: 'Cargando los datos de Starlink…',
  unavailable: 'Los datos de Starlink no están disponibles',
  train: (c, s, alt, p, t, e) =>
    c === 1
      ? `Un satélite: aparece ${s}, alcanza su punto más alto a ${alt}° ${p} y desaparece hacia las ${t} ${e}.`
      : `${c} satélites en fila: aparecen ${s}, alcanzan su punto más alto a ${alt}° ${p} y desaparecen hacia las ${t} ${e}.`,
  passesHeading: (p) => `Sobre ${p} en los próximos dos días`,
  yourPlace: 'tu lugar',
  source: 'CelesTrak (elementos orbitales de la Fuerza Espacial de EE. UU., copiados cada 6 horas)',
  climbing: (c, km) =>
    `El grupo más nuevo (${c} satélites) todavía está subiendo, a unos ${km} km, así que aún puede verse como una fila de estrellas en movimiento: el «tren de Starlink».`,
  spread: (km) =>
    `Los grupos más nuevos ya han llegado a su altura de trabajo, unos ${km} km, y se han separado. Cada satélite brilla ahora poco, más o menos como las estrellas más débiles que se ven desde un lugar oscuro, así que hace falta un cielo oscuro y algo de suerte.`,
  working: 'Calculando los pasos…',
  noPasses: (p) => `No hay pasos visibles de los grupos más nuevos sobre ${p} en los próximos dos días.`,
  passesNote:
    'Solo los pasos que se pueden ver: satélites iluminados por el Sol mientras tu cielo está oscuro, al menos a 10° de altura. Las horas son locales; la predicción de un grupo nuevo puede fallar por un minuto o más.',
  launchHeading: 'Próximos lanzamientos de Starlink',
  noLaunch: 'Ahora mismo no hay ningún lanzamiento de Starlink en la lista de lanzamientos.',
  notExact: ' (fecha aún no exacta)',
  status: {
    'Go for Launch': 'Listo para el lanzamiento',
    'To Be Confirmed': 'Por confirmar',
    'To Be Determined': 'Por determinar',
    'On Hold': 'En espera',
    'Launch in Flight': 'En vuelo',
    'Launch Successful': 'Lanzamiento con éxito',
    'Launch Failure': 'Lanzamiento fallido',
    'Launch was a Partial Failure': 'Fallo parcial',
    'Payload Deployed': 'Carga desplegada',
  },
  launchNote:
    'Un grupo nuevo se ve mejor como un tren en las primeras noches tras el lanzamiento, una o dos horas después de la puesta de sol o antes del amanecer. Vuelve aquí después de un lanzamiento para ver sus pasos.',
  allLaunches: 'Todos los lanzamientos:',
  scheduleLink: 'calendario de lanzamientos de cohetes',
  numbersHeading: 'Starlink en cifras',
  total: (n) => `${n} satélites Starlink seguidos`,
  totalNote: 'Todos los objetos Starlink con órbita pública, incluidos algunos que ya no están en servicio.',
  tableAria: 'Grupos de Starlink más nuevos, se desplaza en horizontal en pantallas pequeñas',
  caption: 'Los grupos de Starlink lanzados más recientemente, con cuántos satélites se siguen y a qué altura están',
  cols: { launch: 'Lanzamiento', count: 'Satélites', height: 'Altura media', stage: 'Fase' },
  launchNo: (y, n) => `${y}, lanzamiento n.º ${n}`,
  climbingStage: 'Subiendo',
  atHeight: 'A su altura de trabajo',
  designator: '«Lanzamiento n.º» corresponde a la designación internacional: el número del lanzamiento entre todos los lanzamientos orbitales del mundo ese año.',
  whyHeading: 'Por qué Starlink parece un tren',
  why: 'Cada cohete suelta unas decenas de satélites juntos en una órbita baja. Los primeros días viajan uno detrás de otro, así que la luz del sol al reflejarse en ellos forma una hilera de puntos en movimiento, separados por igual. En las semanas siguientes cada satélite sube su propia órbita hasta su altura de trabajo, casi siempre entre unos 480 y 560 km, y gira sus paneles para reflejar menos luz, y la fila se dispersa y se apaga.',
  howHeading: 'Cómo verlos',
  how: 'Mira a la hora y en la dirección indicadas arriba. Los satélites solo se ven cuando el cielo está oscuro pero el satélite, mucho más alto, todavía recibe la luz del sol; por eso los pasos llegan una o dos horas después de la puesta de sol y antes del amanecer. Se mueven de forma constante, no parpadean (a diferencia de los aviones) y se apagan al entrar en la sombra de la Tierra. No hace falta telescopio; unos prismáticos ayudan con los más débiles.',
  iss: ['Para la Estación Espacial Internacional, mucho más brillante, consulta ', 'los pasos de la ISS sobre tu lugar', '.'],
  creditOrbits: 'Órbitas de',
  creditRest:
    '(datos de la Fuerza Espacial de EE. UU.); calendario de lanzamientos de Launch Library 2, de The Space Devs. Pasos calculados con SGP4 en tu navegador.',
};

const pt: StarlinkMessages = {
  path: '/pt/satelites-starlink',
  metaTitle: 'Satélites Starlink hoje à noite: passagens, trens e lançamentos',
  description:
    'Quando os satélites Starlink mais novos passam sobre você e para onde olhar, o próximo lançamento da Starlink e quantos satélites Starlink estão em órbita.',
  home: 'Início',
  crumb: 'Satélites Starlink',
  title: 'Satélites Starlink',
  lede: 'Quando os satélites Starlink mais novos passam sobre você, quando o próximo grupo será lançado e quantos estão lá em cima.',
  loading: 'Carregando os dados da Starlink…',
  unavailable: 'Os dados da Starlink não estão disponíveis',
  train: (c, s, alt, p, t, e) =>
    c === 1
      ? `Um satélite: aparece ${s}, chega ao ponto mais alto a ${alt}° ${p} e some por volta das ${t} ${e}.`
      : `${c} satélites em fila: aparecem ${s}, chegam ao ponto mais alto a ${alt}° ${p} e somem por volta das ${t} ${e}.`,
  passesHeading: (p) => `Nos próximos dois dias (${p})`,
  yourPlace: 'seu local',
  source: 'CelesTrak (elementos orbitais da Força Espacial dos EUA, copiados a cada 6 horas)',
  climbing: (c, km) =>
    `O grupo mais novo (${c} satélites) ainda está subindo, a cerca de ${km} km, então ainda pode parecer uma fila de estrelas em movimento: o “trem da Starlink”.`,
  spread: (km) =>
    `Os grupos mais novos já chegaram à altitude de operação, cerca de ${km} km, e se espalharam. Cada satélite agora brilha pouco, mais ou menos como as estrelas mais fracas que se veem de um lugar escuro, então é preciso céu escuro e um pouco de sorte.`,
  working: 'Calculando as passagens…',
  noPasses: (p) => `Nenhuma passagem visível dos grupos mais novos nos próximos dois dias (${p}).`,
  passesNote:
    'Só as passagens que dá para ver: satélites iluminados pelo Sol enquanto o seu céu está escuro, a pelo menos 10° de altura. Os horários são locais; a previsão para um grupo novo pode errar por um minuto ou mais.',
  launchHeading: 'Próximos lançamentos da Starlink',
  noLaunch: 'Nenhum lançamento da Starlink está na lista de lançamentos agora.',
  notExact: ' (data ainda não exata)',
  status: {
    'Go for Launch': 'Pronto para o lançamento',
    'To Be Confirmed': 'A confirmar',
    'To Be Determined': 'A definir',
    'On Hold': 'Em espera',
    'Launch in Flight': 'Em voo',
    'Launch Successful': 'Lançamento bem-sucedido',
    'Launch Failure': 'Falha no lançamento',
    'Launch was a Partial Failure': 'Falha parcial',
    'Payload Deployed': 'Carga liberada',
  },
  launchNote:
    'Um grupo novo é mais fácil de ver como trem nas primeiras noites depois do lançamento, uma ou duas horas depois do pôr do sol ou antes do nascer do sol. Volte aqui depois de um lançamento para ver as passagens.',
  allLaunches: 'Todos os lançamentos:',
  scheduleLink: 'calendário de lançamentos de foguetes',
  numbersHeading: 'A Starlink em números',
  total: (n) => `${n} satélites Starlink rastreados`,
  totalNote: 'Todos os objetos Starlink com órbita pública, incluindo alguns que já não estão em serviço.',
  tableAria: 'Grupos mais novos da Starlink, rola para o lado em telas pequenas',
  caption: 'Os grupos da Starlink lançados mais recentemente, com quantos satélites são rastreados e a altitude deles',
  cols: { launch: 'Lançamento', count: 'Satélites', height: 'Altitude média', stage: 'Fase' },
  launchNo: (y, n) => `${y}, lançamento nº ${n}`,
  climbingStage: 'Subindo',
  atHeight: 'Na altitude de operação',
  designator: '“Lançamento nº” vem da designação internacional: o número do lançamento entre todos os lançamentos orbitais do mundo naquele ano.',
  whyHeading: 'Por que a Starlink parece um trem',
  why: 'Cada foguete solta algumas dezenas de satélites juntos numa órbita baixa. Nos primeiros dias eles viajam um atrás do outro, e a luz do sol refletida neles forma uma fileira de pontos em movimento, com espaços iguais. Nas semanas seguintes, cada satélite sobe a própria órbita até a altura de trabalho, quase sempre entre cerca de 480 e 560 km, e vira os painéis para refletir menos luz, e a fila se espalha e some.',
  howHeading: 'Como ver',
  how: 'Olhe no horário e na direção indicados acima. Os satélites só aparecem quando o céu está escuro mas o satélite, bem mais alto, ainda recebe luz do sol; por isso as passagens acontecem uma ou duas horas depois do pôr do sol e antes do nascer do sol. Eles se movem de forma constante, não piscam (ao contrário dos aviões) e somem ao entrar na sombra da Terra. Não precisa de telescópio; binóculos ajudam com os mais fracos.',
  iss: ['Para a Estação Espacial Internacional, muito mais brilhante, veja ', 'as passagens da ISS sobre o seu local', '.'],
  creditOrbits: 'Órbitas do',
  creditRest:
    '(dados da Força Espacial dos EUA); calendário de lançamentos do Launch Library 2, da The Space Devs. Passagens calculadas com SGP4 no seu navegador.',
};

const de: StarlinkMessages = {
  path: '/de/starlink-satelliten',
  metaTitle: 'Starlink-Satelliten heute Nacht: Überflüge, Ketten, Starts',
  description:
    'Wann die neuesten Starlink-Satelliten über Ihren Ort ziehen und wohin Sie schauen müssen, der nächste Starlink-Start und wie viele Starlink-Satelliten kreisen.',
  home: 'Startseite',
  crumb: 'Starlink-Satelliten',
  title: 'Starlink-Satelliten',
  lede: 'Wann die neuesten Starlink-Satelliten über Sie hinwegziehen, wann die nächste Gruppe startet und wie viele dort oben sind.',
  loading: 'Starlink-Daten werden geladen…',
  unavailable: 'Die Starlink-Daten sind nicht verfügbar',
  train: (c, s, alt, p, t, e) =>
    c === 1
      ? `Ein Satellit: taucht ${s} auf, steht am höchsten mit ${alt}° ${p} und ist gegen ${t} ${e} verschwunden.`
      : `${c} Satelliten in einer Reihe: tauchen ${s} auf, stehen am höchsten mit ${alt}° ${p} und sind gegen ${t} ${e} verschwunden.`,
  passesHeading: (p) => `Über ${p} in den nächsten zwei Tagen`,
  yourPlace: 'Ihrem Ort',
  source: 'CelesTrak (Bahndaten der US Space Force, alle 6 Stunden kopiert)',
  climbing: (c, km) =>
    `Die neueste Gruppe (${c} Satelliten) steigt noch und ist etwa ${km} km hoch, daher kann sie noch wie eine Reihe wandernder Sterne aussehen: die „Starlink-Kette“.`,
  spread: (km) =>
    `Die neuesten Gruppen haben ihre Betriebshöhe von etwa ${km} km erreicht und sich verteilt. Jeder Satellit ist jetzt lichtschwach, etwa so hell wie die schwächsten Sterne, die man an einem dunklen Ort sieht; Sie brauchen also einen dunklen Himmel und etwas Glück.`,
  working: 'Überflüge werden berechnet…',
  noPasses: (p) => `Keine sichtbaren Überflüge der neuesten Gruppen über ${p} in den nächsten zwei Tagen.`,
  passesNote:
    'Nur sichtbare Überflüge: Satelliten, die von der Sonne beleuchtet werden, während Ihr Himmel dunkel ist, mindestens 10° hoch. Die Zeiten sind Ortszeit; Vorhersagen für eine neue Gruppe können um eine Minute oder mehr abweichen.',
  launchHeading: 'Die nächsten Starlink-Starts',
  noLaunch: 'Derzeit ist in der Startliste kein Starlink-Start geplant.',
  notExact: ' (Datum noch nicht genau)',
  status: {
    'Go for Launch': 'Startfreigabe',
    'To Be Confirmed': 'Noch zu bestätigen',
    'To Be Determined': 'Noch offen',
    'On Hold': 'Angehalten',
    'Launch in Flight': 'Im Flug',
    'Launch Successful': 'Start erfolgreich',
    'Launch Failure': 'Fehlstart',
    'Launch was a Partial Failure': 'Teilweise fehlgeschlagen',
    'Payload Deployed': 'Nutzlast ausgesetzt',
  },
  launchNote:
    'Eine neue Gruppe ist in den ersten Nächten nach dem Start am leichtesten als Kette zu sehen, ein bis zwei Stunden nach Sonnenuntergang oder vor Sonnenaufgang. Schauen Sie nach einem Start wieder hier vorbei, um ihre Überflüge zu sehen.',
  allLaunches: 'Alle Starts:',
  scheduleLink: 'Raketenstarts im Überblick',
  numbersHeading: 'Starlink in Zahlen',
  total: (n) => `${n} Starlink-Satelliten erfasst`,
  totalNote: 'Alle Starlink-Objekte mit öffentlicher Umlaufbahn, auch einige, die nicht mehr in Betrieb sind.',
  tableAria: 'Neueste Starlink-Gruppen, auf kleinen Bildschirmen seitlich scrollbar',
  caption: 'Die zuletzt gestarteten Starlink-Gruppen, mit der Zahl der erfassten Satelliten und ihrer Höhe',
  cols: { launch: 'Start', count: 'Satelliten', height: 'Mittlere Höhe', stage: 'Phase' },
  launchNo: (y, n) => `${y}, Start Nr. ${n}`,
  climbingStage: 'Steigt noch',
  atHeight: 'Auf Betriebshöhe',
  designator: '„Start Nr.“ stammt aus der internationalen Kennung: die Nummer des Starts unter allen Orbitalstarts weltweit in diesem Jahr.',
  whyHeading: 'Warum Starlink wie eine Kette aussieht',
  why: 'Jede Rakete setzt ein paar Dutzend Satelliten gemeinsam in einer niedrigen Umlaufbahn aus. In den ersten Tagen fliegen sie hintereinander her, und das Sonnenlicht auf ihnen ergibt eine Reihe gleichmäßig verteilter, wandernder Punkte. In den folgenden Wochen hebt jeder Satellit seine Bahn auf seine Arbeitshöhe an, meist etwa 480 bis 560 km, und dreht seine Solarflächen so, dass sie weniger Licht spiegeln; die Reihe zieht sich auseinander und verblasst.',
  howHeading: 'So sehen Sie sie',
  how: 'Schauen Sie zur oben angegebenen Zeit in die angegebene Richtung. Satelliten sind nur sichtbar, wenn der Himmel dunkel ist, der viel höhere Satellit aber noch Sonnenlicht abbekommt; deshalb kommen Überflüge in den ein bis zwei Stunden nach Sonnenuntergang und vor Sonnenaufgang. Sie ziehen gleichmäßig dahin, blinken nicht (anders als Flugzeuge) und verblassen, wenn sie in den Erdschatten eintreten. Ein Teleskop ist nicht nötig; ein Fernglas hilft bei den schwächeren.',
  iss: ['Für die viel hellere Internationale Raumstation siehe ', 'ISS-Überflüge über Ihrem Ort', '.'],
  creditOrbits: 'Bahnen von',
  creditRest:
    '(Daten der US Space Force); Startplan aus Launch Library 2 von The Space Devs. Überflüge mit SGP4 in Ihrem Browser berechnet.',
};

const fr: StarlinkMessages = {
  path: '/fr/satellites-starlink',
  metaTitle: 'Satellites Starlink ce soir : passages, trains, lancements',
  description:
    'Quand les satellites Starlink les plus récents passent au-dessus de chez vous et où regarder, le prochain lancement Starlink et combien sont en orbite.',
  home: 'Accueil',
  crumb: 'Satellites Starlink',
  title: 'Satellites Starlink',
  lede: 'Quand les satellites Starlink les plus récents passent au-dessus de vous, quand le prochain groupe décolle et combien il y en a là-haut.',
  loading: 'Chargement des données Starlink…',
  unavailable: 'Les données Starlink ne sont pas disponibles',
  train: (c, s, alt, p, t, e) =>
    c === 1
      ? `Un satellite : il apparaît ${s}, culmine à ${alt}° ${p} et disparaît vers ${t} ${e}.`
      : `${c} satellites en file : ils apparaissent ${s}, culminent à ${alt}° ${p} et disparaissent vers ${t} ${e}.`,
  passesHeading: (p) => `Au-dessus ${frDe(p)} dans les deux prochains jours`,
  yourPlace: 'chez vous',
  source: 'CelesTrak (éléments orbitaux de l’US Space Force, copiés toutes les 6 heures)',
  climbing: (c, km) =>
    `Le groupe le plus récent (${c} satellites) monte encore, à environ ${km} km : il peut donc encore ressembler à une file d’étoiles en mouvement, le « train Starlink ».`,
  spread: (km) =>
    `Les groupes les plus récents ont atteint leur altitude de travail, environ ${km} km, et se sont dispersés. Chaque satellite est maintenant peu lumineux, à peu près comme les étoiles les plus faibles visibles depuis un lieu sombre : il faut un ciel noir et un peu de chance.`,
  working: 'Calcul des passages…',
  noPasses: (p) => `Aucun passage visible des groupes les plus récents au-dessus ${frDe(p)} dans les deux prochains jours.`,
  passesNote:
    'Seulement les passages visibles : satellites éclairés par le Soleil pendant que votre ciel est sombre, à au moins 10° de hauteur. Heures locales ; la prévision pour un nouveau groupe peut se tromper d’une minute ou plus.',
  launchHeading: 'Prochains lancements Starlink',
  noLaunch: 'Aucun lancement Starlink n’est prévu dans la liste des lancements pour le moment.',
  notExact: ' (date pas encore précise)',
  status: {
    'Go for Launch': 'Feu vert pour le lancement',
    'To Be Confirmed': 'À confirmer',
    'To Be Determined': 'À déterminer',
    'On Hold': 'En attente',
    'Launch in Flight': 'En vol',
    'Launch Successful': 'Lancement réussi',
    'Launch Failure': 'Échec du lancement',
    'Launch was a Partial Failure': 'Échec partiel',
    'Payload Deployed': 'Charge utile déployée',
  },
  launchNote:
    'Un nouveau groupe se voit le plus facilement en train lors des premières nuits après le lancement, une heure ou deux après le coucher du Soleil ou avant son lever. Revenez ici après un lancement pour voir ses passages.',
  allLaunches: 'Tous les lancements :',
  scheduleLink: 'calendrier des lancements de fusées',
  numbersHeading: 'Starlink en chiffres',
  total: (n) => `${n} satellites Starlink suivis`,
  totalNote: 'Tous les objets Starlink dont l’orbite est publique, y compris certains qui ne sont plus en service.',
  tableAria: 'Groupes Starlink les plus récents, défilement horizontal sur petit écran',
  caption: 'Les derniers groupes Starlink lancés, avec le nombre de satellites suivis et leur altitude',
  cols: { launch: 'Lancement', count: 'Satellites', height: 'Altitude moyenne', stage: 'Phase' },
  launchNo: (y, n) => `${y}, lancement nº ${n}`,
  climbingStage: 'En montée',
  atHeight: 'À l’altitude de travail',
  designator: '« Lancement nº » vient de la désignation internationale : le numéro du lancement parmi tous les lancements orbitaux de l’année dans le monde.',
  whyHeading: 'Pourquoi Starlink ressemble à un train',
  why: 'Chaque fusée libère quelques dizaines de satellites ensemble sur une orbite basse. Les premiers jours, ils se suivent à la file, et la lumière du Soleil qu’ils renvoient forme un chapelet de points mobiles régulièrement espacés. Dans les semaines qui suivent, chaque satellite relève sa propre orbite jusqu’à son altitude de travail, le plus souvent entre 480 et 560 km environ, et oriente ses panneaux pour renvoyer moins de lumière : la file s’étire et s’efface.',
  howHeading: 'Comment les voir',
  how: 'Regardez à l’heure et dans la direction indiquées plus haut. Les satellites ne sont visibles que lorsque le ciel est sombre mais que le satellite, bien plus haut, est encore au soleil : c’est pourquoi les passages ont lieu dans l’heure ou les deux heures après le coucher du Soleil et avant son lever. Ils avancent régulièrement, ne clignotent pas (contrairement aux avions) et s’éteignent en entrant dans l’ombre de la Terre. Pas besoin de télescope ; des jumelles aident pour les plus faibles.',
  iss: ['Pour la Station spatiale internationale, bien plus brillante, voyez ', 'les passages de l’ISS au-dessus de chez vous', '.'],
  creditOrbits: 'Orbites de',
  creditRest:
    '(données de l’US Space Force) ; calendrier des lancements de Launch Library 2, par The Space Devs. Passages calculés avec SGP4 dans votre navigateur.',
};

export const STARLINK_MESSAGES: Record<Locale, StarlinkMessages> = { en, es, pt, de, fr };
