/**
 * How many people are in space right now (/people-in-space and twins, batch t14). Launch Library 2 data covers
 * everyone in orbit, so the page is useful in every language. Names of people, missions, expeditions' numbers
 * and launch sites stay as the source writes them; stations, roles, agencies and countries are translated.
 */
import type { Locale } from '../locales';

export type Station = 'International Space Station' | 'Tiangong space station' | 'Elsewhere in orbit';

export interface PeopleInSpaceMessages {
  path: string;
  metaTitle: string;
  description: string;
  home: string;
  crumb: string;
  title: string;
  lede: string;
  loading: string;
  errorTitle: string;
  errorMessage: string;
  countHeading: string;
  /** "Por agencia: NASA (4), Roscosmos (3)." */
  byAgency: (parts: string[]) => string;
  /** "Por estación: …" */
  byStation: (parts: string[]) => string;
  careerYears: (years: string, n: number) => string;
  /** "Next crewed launch: " before the mission's name. */
  nextCrew: string;
  noEarlierThan: (date: string) => string;
  launchSite: (site: string) => string;
  allLaunches: string;
  stations: Record<Station, string>;
  /** "Expedition 74" and the like; other names are kept as they are. */
  expedition: (name: string) => string;
  and: string;
  noExpedition: string;
  roles: Record<string, string>;
  launched: (date: string, day: number | null) => string;
  flights: (n: number) => string;
  spacewalks: (n: number) => string;
  total: (span: string) => string;
  years: (n: string, raw: number) => string;
  days: (n: number) => string;
  whereHeading: string;
  where: string;
  /** Links paragraph: text pieces, with `to` on the linked ones. */
  links: { text: string; to?: string }[];
  source: string;
}

const EXP = /^Expedition (\d+)$/;

export const PEOPLE_IN_SPACE_MESSAGES: Record<Locale, PeopleInSpaceMessages> = {
  en: {
    path: '/people-in-space',
    metaTitle: 'How many people are in space right now?',
    description:
      'Everyone in orbit right now by space station, with their role, agency and days on this flight, career time in space and the next crewed launch.',
    home: 'Home',
    crumb: 'People in space',
    title: 'How many people are in space right now?',
    lede: 'Everyone in orbit at this moment, which space station they are on and their role, who they fly for, how long they have been up, and the next crewed launch.',
    loading: 'Counting people in space…',
    errorTitle: 'The list is unavailable',
    errorMessage: 'The list of people in space has not been loaded yet.',
    countHeading: 'In space right now',
    byAgency: (p) => `${p.join(', ')}.`,
    byStation: (p) => `${p.join(', ')}.`,
    careerYears: (y) => `Between them, about ${y} years in space over their careers.`,
    nextCrew: 'Next crewed launch: ',
    noEarlierThan: (d) => `no earlier than ${d}`,
    launchSite: (s) => ` from ${s}`,
    allLaunches: 'All upcoming launches',
    stations: { 'International Space Station': 'International Space Station', 'Tiangong space station': 'Tiangong space station', 'Elsewhere in orbit': 'Elsewhere in orbit' },
    expedition: (n) => n,
    and: ' and ',
    noExpedition: 'In orbit but on no active station expedition in the data: a short flight, or a crew change not yet recorded.',
    roles: {},
    launched: (d, day) => `Launched ${d}${day !== null ? `, day ${day} of this flight` : ''}. `,
    flights: (n) => `${n} ${n === 1 ? 'flight' : 'flights'}`,
    spacewalks: (n) => `${n} ${n === 1 ? 'spacewalk' : 'spacewalks'}`,
    total: (s) => `${s} in space in all`,
    years: (n) => `${n} years`,
    days: (n) => `${n} days`,
    whereHeading: 'Where they are',
    where:
      'Almost everyone in orbit is on one of two space stations: the International Space Station, run by the US, Russia, Europe, Japan and Canada, and China’s Tiangong. Both circle Earth about 16 times a day, roughly 250 miles up. Short private flights can briefly add a few more.',
    links: [
      { text: 'Find out ' },
      { text: 'when you can see the space station', to: '/iss-tracker' },
      { text: ' pass over, or see ' },
      { text: 'upcoming launches', to: '/rocket-launch-schedule' },
      { text: '.' },
    ],
    source: 'Source: Launch Library 2 by The Space Devs, copied hourly. Totals in space are each person’s whole career, as last updated there.',
  },
  es: {
    path: '/es/cuantas-personas-hay-en-el-espacio',
    metaTitle: 'Cuántas personas hay en el espacio ahora mismo',
    description:
      'Quién está en órbita ahora mismo, en qué estación espacial, su función y agencia, cuántos días lleva arriba, su tiempo en el espacio y el próximo vuelo tripulado.',
    home: 'Inicio',
    crumb: 'Personas en el espacio',
    title: '¿Cuántas personas hay en el espacio ahora mismo?',
    lede: 'Todas las personas en órbita en este momento: en qué estación espacial están y con qué función, para quién vuelan, cuánto tiempo llevan arriba y cuándo despega el próximo vuelo tripulado.',
    loading: 'Contando a las personas en el espacio…',
    errorTitle: 'La lista no está disponible',
    errorMessage: 'Todavía no hemos podido cargar la lista de personas en el espacio. Vuelve a intentarlo en unos minutos.',
    countHeading: 'En el espacio ahora mismo',
    byAgency: (p) => `Por agencia: ${p.join(', ')}.`,
    byStation: (p) => `Por estación: ${p.join(', ')}.`,
    careerYears: (y, n) => `Entre todos suman unos ${y} ${n === 1 ? 'año' : 'años'} en el espacio a lo largo de sus carreras.`,
    nextCrew: 'Próximo vuelo tripulado: ',
    noEarlierThan: (d) => `no antes del ${d}`,
    launchSite: (s) => `. Lugar de lanzamiento: ${s}`,
    allLaunches: 'Todos los próximos lanzamientos',
    stations: {
      'International Space Station': 'Estación Espacial Internacional',
      'Tiangong space station': 'Estación espacial Tiangong',
      'Elsewhere in orbit': 'En órbita fuera de una estación',
    },
    expedition: (n) => n.replace(EXP, 'Expedición $1'),
    and: ' y ',
    noExpedition: 'En órbita, pero sin expedición activa en una estación según los datos: un vuelo corto o un relevo de tripulación aún no registrado.',
    roles: {
      Commander: 'Comandante',
      'Flight Engineer': 'Ingeniero de vuelo',
      Pilot: 'Piloto',
      'Mission Specialist': 'Especialista de misión',
      'Payload Specialist': 'Especialista de carga útil',
      'Spaceflight Participant': 'Participante en vuelo espacial',
      'Mission Commander': 'Comandante de la misión',
    },
    launched: (d, day) => `Despegue: ${d}${day !== null ? `; día ${day} de este vuelo` : ''}. `,
    flights: (n) => `${n} ${n === 1 ? 'vuelo' : 'vuelos'}`,
    spacewalks: (n) => `${n} ${n === 1 ? 'caminata espacial' : 'caminatas espaciales'}`,
    total: (s) => `${s} en el espacio en total`,
    years: (n, raw) => `${n} ${raw === 1 ? 'año' : 'años'}`,
    days: (n) => `${n} ${n === 1 ? 'día' : 'días'}`,
    whereHeading: 'Dónde están',
    where:
      'Casi todas las personas en órbita están en una de dos estaciones espaciales: la Estación Espacial Internacional, que operan Estados Unidos, Rusia, Europa, Japón y Canadá, y la estación china Tiangong. Las dos dan unas 16 vueltas a la Tierra al día, a unos 400 km de altura. Los vuelos privados cortos pueden sumar a alguien más durante unos días.',
    links: [
      { text: 'Consulta ' },
      { text: 'cuándo puedes ver pasar la estación espacial', to: '/es/paso-de-la-iss' },
      { text: ' o los ' },
      { text: 'próximos lanzamientos de cohetes', to: '/es/lanzamientos-de-cohetes' },
      { text: '.' },
    ],
    source:
      'Fuente: Launch Library 2, de The Space Devs, copiada cada hora. El tiempo total en el espacio es el de toda la carrera de cada persona, según la última actualización de la fuente.',
  },
  pt: {
    path: '/pt/quantas-pessoas-estao-no-espaco',
    metaTitle: 'Quantas pessoas estão no espaço agora',
    description:
      'Quem está em órbita agora, em qual estação espacial, com que função e agência, há quantos dias está lá em cima, o tempo total no espaço e o próximo voo tripulado.',
    home: 'Início',
    crumb: 'Pessoas no espaço',
    title: 'Quantas pessoas estão no espaço agora?',
    lede: 'Todas as pessoas em órbita neste momento: em qual estação espacial estão e com que função, por quem voam, há quanto tempo estão lá em cima e quando sai o próximo voo tripulado.',
    loading: 'Contando as pessoas no espaço…',
    errorTitle: 'A lista não está disponível',
    errorMessage: 'Ainda não conseguimos carregar a lista de pessoas no espaço. Tente de novo em alguns minutos.',
    countHeading: 'No espaço agora',
    byAgency: (p) => `Por agência: ${p.join(', ')}.`,
    byStation: (p) => `Por estação: ${p.join(', ')}.`,
    careerYears: (y, n) => `Somadas as carreiras, são cerca de ${y} ${n === 1 ? 'ano' : 'anos'} no espaço.`,
    nextCrew: 'Próximo voo tripulado: ',
    noEarlierThan: (d) => `não antes de ${d}`,
    launchSite: (s) => `. Local de lançamento: ${s}`,
    allLaunches: 'Todos os próximos lançamentos',
    stations: {
      'International Space Station': 'Estação Espacial Internacional',
      'Tiangong space station': 'Estação espacial Tiangong',
      'Elsewhere in orbit': 'Em órbita fora de uma estação',
    },
    expedition: (n) => n.replace(EXP, 'Expedição $1'),
    and: ' e ',
    noExpedition: 'Em órbita, mas sem expedição ativa em uma estação segundo os dados: um voo curto ou uma troca de tripulação ainda não registrada.',
    roles: {
      Commander: 'Comandante',
      'Flight Engineer': 'Engenheiro de voo',
      Pilot: 'Piloto',
      'Mission Specialist': 'Especialista de missão',
      'Payload Specialist': 'Especialista de carga útil',
      'Spaceflight Participant': 'Participante de voo espacial',
      'Mission Commander': 'Comandante da missão',
    },
    launched: (d, day) => `Lançamento: ${d}${day !== null ? `; dia ${day} deste voo` : ''}. `,
    flights: (n) => `${n} ${n === 1 ? 'voo' : 'voos'}`,
    spacewalks: (n) => `${n} ${n === 1 ? 'caminhada espacial' : 'caminhadas espaciais'}`,
    total: (s) => `${s} no espaço no total`,
    years: (n, raw) => `${n} ${raw < 2 ? 'ano' : 'anos'}`,
    days: (n) => `${n} ${n === 1 ? 'dia' : 'dias'}`,
    whereHeading: 'Onde elas estão',
    where:
      'Quase todas as pessoas em órbita estão em uma de duas estações espaciais: a Estação Espacial Internacional, operada por Estados Unidos, Rússia, Europa, Japão e Canadá, e a estação chinesa Tiangong. As duas dão cerca de 16 voltas na Terra por dia, a uns 400 km de altitude. Voos privados curtos podem somar mais algumas pessoas por alguns dias.',
    links: [
      { text: 'Veja ' },
      { text: 'quando dá para ver a estação espacial passar', to: '/pt/passagem-da-iss' },
      { text: ' ou os ' },
      { text: 'próximos lançamentos de foguetes', to: '/pt/lancamentos-de-foguetes' },
      { text: '.' },
    ],
    source:
      'Fonte: Launch Library 2, da The Space Devs, copiada a cada hora. O tempo total no espaço é o da carreira inteira de cada pessoa, conforme a última atualização da fonte.',
  },
  de: {
    path: '/de/wie-viele-menschen-sind-im-weltall',
    metaTitle: 'Wie viele Menschen sind gerade im Weltall?',
    description:
      'Wer gerade im Orbit ist, auf welcher Raumstation, mit welcher Aufgabe, für welche Agentur, seit wie vielen Tagen, und der nächste bemannte Start.',
    home: 'Startseite',
    crumb: 'Menschen im All',
    title: 'Wie viele Menschen sind gerade im Weltall?',
    lede: 'Alle Menschen, die in diesem Moment im Orbit sind: auf welcher Raumstation und mit welcher Aufgabe, für wen sie fliegen, wie lange sie schon oben sind und wann der nächste bemannte Flug startet.',
    loading: 'Menschen im All werden gezählt…',
    errorTitle: 'Die Liste ist nicht verfügbar',
    errorMessage: 'Die Liste der Menschen im All konnte noch nicht geladen werden. Bitte versuchen Sie es in ein paar Minuten erneut.',
    countHeading: 'Gerade im All',
    byAgency: (p) => `Nach Agentur: ${p.join(', ')}.`,
    byStation: (p) => `Nach Station: ${p.join(', ')}.`,
    careerYears: (y, n) => `Zusammen kommen sie in ihren Laufbahnen auf etwa ${y} ${n === 1 ? 'Jahr' : 'Jahre'} im All.`,
    nextCrew: 'Nächster bemannter Start: ',
    noEarlierThan: (d) => `frühestens am ${d}`,
    launchSite: (s) => `. Startplatz: ${s}`,
    allLaunches: 'Alle kommenden Starts',
    stations: {
      'International Space Station': 'Internationale Raumstation',
      'Tiangong space station': 'Raumstation Tiangong',
      'Elsewhere in orbit': 'Im Orbit außerhalb einer Station',
    },
    expedition: (n) => n,
    and: ' und ',
    noExpedition: 'Im Orbit, laut den Daten aber auf keiner laufenden Stationsexpedition: ein kurzer Flug oder ein Crewwechsel, der noch nicht erfasst ist.',
    roles: {
      Commander: 'Kommandant',
      'Flight Engineer': 'Bordingenieur',
      Pilot: 'Pilot',
      'Mission Specialist': 'Missionsspezialist',
      'Payload Specialist': 'Nutzlastspezialist',
      'Spaceflight Participant': 'Raumflugteilnehmer',
      'Mission Commander': 'Missionskommandant',
    },
    launched: (d, day) => `Start am ${d}${day !== null ? `, Tag ${day} dieses Flugs` : ''}. `,
    flights: (n) => `${n} ${n === 1 ? 'Flug' : 'Flüge'}`,
    spacewalks: (n) => `${n} ${n === 1 ? 'Weltraumausstieg' : 'Weltraumausstiege'}`,
    total: (s) => `insgesamt ${s} im All`,
    years: (n, raw) => `${n} ${raw === 1 ? 'Jahr' : 'Jahre'}`,
    days: (n) => `${n} ${n === 1 ? 'Tag' : 'Tage'}`,
    whereHeading: 'Wo sie sind',
    where:
      'Fast alle Menschen im Orbit sind auf einer von zwei Raumstationen: der Internationalen Raumstation, die die USA, Russland, Europa, Japan und Kanada betreiben, und der chinesischen Station Tiangong. Beide umrunden die Erde etwa 16-mal am Tag in rund 400 km Höhe. Kurze private Flüge bringen manchmal für einige Tage ein paar Menschen mehr ins All.',
    links: [
      { text: 'Sehen Sie, ' },
      { text: 'wann die Raumstation über Sie hinwegzieht', to: '/de/iss-sichtbar' },
      { text: ', oder die ' },
      { text: 'kommenden Raketenstarts', to: '/de/raketenstarts' },
      { text: '.' },
    ],
    source:
      'Quelle: Launch Library 2 von The Space Devs, stündlich kopiert. Die Gesamtzeit im All umfasst die ganze Laufbahn jeder Person, nach dem letzten Stand der Quelle.',
  },
  fr: {
    path: '/fr/combien-de-personnes-dans-l-espace',
    metaTitle: 'Combien de personnes sont dans l’espace en ce moment ?',
    description:
      'Qui est en orbite en ce moment, sur quelle station, avec quel rôle et pour quelle agence, depuis combien de jours, et le prochain vol habité.',
    home: 'Accueil',
    crumb: 'Personnes dans l’espace',
    title: 'Combien de personnes sont dans l’espace en ce moment ?',
    lede: 'Toutes les personnes en orbite à cet instant : sur quelle station spatiale et avec quel rôle, pour qui elles volent, depuis combien de temps elles sont là-haut et quand part le prochain vol habité.',
    loading: 'Comptage des personnes dans l’espace…',
    errorTitle: 'La liste n’est pas disponible',
    errorMessage: 'La liste des personnes dans l’espace n’a pas encore pu être chargée. Réessayez dans quelques minutes.',
    countHeading: 'Dans l’espace en ce moment',
    byAgency: (p) => `Par agence : ${p.join(', ')}.`,
    byStation: (p) => `Par station : ${p.join(', ')}.`,
    careerYears: (y, n) => `À eux tous, environ ${y} ${n < 2 ? 'an' : 'ans'} passés dans l’espace au cours de leur carrière.`,
    nextCrew: 'Prochain vol habité : ',
    noEarlierThan: (d) => `au plus tôt le ${d}`,
    launchSite: (s) => `. Lieu de lancement : ${s}`,
    allLaunches: 'Tous les prochains lancements',
    stations: {
      'International Space Station': 'Station spatiale internationale',
      'Tiangong space station': 'Station spatiale Tiangong',
      'Elsewhere in orbit': 'En orbite hors d’une station',
    },
    expedition: (n) => n.replace(EXP, 'Expédition $1'),
    and: ' et ',
    noExpedition: 'En orbite, mais sur aucune expédition de station en cours selon les données : un vol court, ou une relève d’équipage pas encore enregistrée.',
    roles: {
      Commander: 'Commandant',
      'Flight Engineer': 'Ingénieur de vol',
      Pilot: 'Pilote',
      'Mission Specialist': 'Spécialiste de mission',
      'Payload Specialist': 'Spécialiste de charge utile',
      'Spaceflight Participant': 'Participant à un vol spatial',
      'Mission Commander': 'Commandant de mission',
    },
    launched: (d, day) => `Lancement le ${d}${day !== null ? ` ; jour ${day} de ce vol` : ''}. `,
    flights: (n) => `${n} ${n === 1 ? 'vol' : 'vols'}`,
    spacewalks: (n) => `${n} ${n === 1 ? 'sortie extravéhiculaire' : 'sorties extravéhiculaires'}`,
    total: (s) => `${s} dans l’espace au total`,
    years: (n, raw) => `${n} ${raw < 2 ? 'an' : 'ans'}`,
    days: (n) => `${n} ${n < 2 ? 'jour' : 'jours'}`,
    whereHeading: 'Où sont-ils ?',
    where:
      'Presque toutes les personnes en orbite se trouvent sur l’une des deux stations spatiales : la Station spatiale internationale, exploitée par les États-Unis, la Russie, l’Europe, le Japon et le Canada, et la station chinoise Tiangong. Les deux font environ 16 fois le tour de la Terre par jour, à quelque 400 km d’altitude. De courts vols privés peuvent ajouter quelques personnes pendant quelques jours.',
    links: [
      { text: 'Découvrez ' },
      { text: 'quand vous pouvez voir passer la station spatiale', to: '/fr/passage-iss' },
      { text: ' ou les ' },
      { text: 'prochains lancements de fusées', to: '/fr/lancements-de-fusees' },
      { text: '.' },
    ],
    source:
      'Source : Launch Library 2, de The Space Devs, copiée toutes les heures. Le temps total dans l’espace couvre toute la carrière de chaque personne, selon la dernière mise à jour de la source.',
  },
};

/** Agency names as people know them in each language (Launch Library's short codes, then its long names). */
const AGENCY: Record<string, string> = {
  NASA: 'NASA',
  RFSA: 'Roscosmos',
  CNSA: 'CNSA',
  ESA: 'ESA',
  JAXA: 'JAXA',
  CSA: 'CSA',
  SpX: 'SpaceX',
  ISRO: 'ISRO',
  CCCP: 'Roscosmos',
};
const AGENCY_OTHER: Record<Exclude<Locale, 'en'>, string> = { es: 'otras', pt: 'outras', de: 'andere', fr: 'autres' };
/** Canada's agency is ASC in French. */
export function agencyLabel(locale: Exclude<Locale, 'en'>, abbrev: string | null, name: string | null): string {
  if (!abbrev && !name) return AGENCY_OTHER[locale];
  const a = abbrev ? (AGENCY[abbrev] ?? abbrev) : name!;
  return locale === 'fr' && a === 'CSA' ? 'ASC' : a;
}
