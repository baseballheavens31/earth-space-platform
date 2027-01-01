/** Bright satellites to see tonight (/bright-satellites and twins). */
import { compass8 } from '../../lib/batch5';
import type { Locale } from '../locales';
import { fromDirection, inDirection } from './skyDirections';

type Days = 1 | 3;

export interface BrightSatellitesMessages {
  path: string;
  home: string;
  /** Spaceflight crumb (English site only). */
  crumbParent: string | null;
  crumb: string;
  metaTitle: string;
  description: string;
  title: string;
  lede: string;
  /** Names by NORAD catalogue number; others keep their catalogue name. */
  names: Record<number, string>;
  rocketBody: (name: string) => string;
  debris: string;
  loading: string;
  unavailable: string;
  retry: string | null;
  aheadGroup: string;
  ahead: Record<Days, string>;
  working: (n: string, pct: string) => string;
  hubblePasses: (place: string, n: number, days: Days) => string;
  hubbleNot: (place: string, days: Days) => string;
  /** day and time: weekday and clock time in the page's language (English: one string in day). */
  hubbleFirst: (day: string, time: string, alt: string, az: number) => string;
  hubbleWhy: string;
  listHeading: string;
  none: (days: Days) => string;
  pass: (p: { fromAz: number; alt: string; peakAz: number; until: string; shadow: boolean; min: string }) => string;
  more: (n: string) => string;
  onlyHigh: string;
  spotHeading: string;
  /** "[text](/path)" becomes a link. */
  spot: [string, string];
  credit: string;
}

const spanEn = (d: Days) => (d === 1 ? 'in the next 24 hours' : 'in the next 3 days');
const en: BrightSatellitesMessages = {
  path: '/bright-satellites',
  home: 'Home',
  crumbParent: 'Spaceflight',
  crumb: 'Bright satellites tonight',
  metaTitle: 'Bright satellites to see tonight, including Hubble',
  description:
    'Visible passes in the next 24 hours or 3 days of the brightest satellites, including the Hubble Space Telescope and old rocket stages, for where you are.',
  title: 'Bright satellites to see tonight',
  lede: 'Visible passes in the next 24 hours or 3 days of the 100 or so brightest satellites, including the Hubble Space Telescope, the space stations and old rocket stages, worked out from today’s orbits for where you are.',
  names: { 20580: 'Hubble Space Telescope', 25544: 'International Space Station', 48274: 'Tiangong space station' },
  rocketBody: (n) => `${n} rocket body`,
  debris: 'debris',
  loading: 'Loading satellite orbits…',
  unavailable: 'Satellite orbits are unavailable',
  retry: null,
  aheadGroup: 'How far ahead',
  ahead: { 1: 'Next 24 hours', 3: 'Next 3 days' },
  working: (n, p) => `Working out passes for ${n} satellites… ${p}%`,
  hubblePasses: (pl, n, d) => `Hubble passes over ${pl} ${n === 1 ? 'once' : `${n} times`} ${spanEn(d)}`,
  hubbleNot: (pl, d) => `Hubble is not visible from ${pl} ${spanEn(d)}`,
  hubbleFirst: (t, _c, alt, az) => `First visible at ${t}, rising to ${alt}° in the ${compass8(az)}.`,
  hubbleWhy:
    'Hubble orbits only 28.5° either side of the equator, so it never rises far above the horizon from places much farther north or south than that.',
  listHeading: 'Every visible pass, in time order',
  none: (d) => `No bright satellites rise above 25° in a dark sky ${spanEn(d)} here.`,
  pass: (p) =>
    `From the ${compass8(p.fromAz)}, highest ${p.alt}° in the ${compass8(p.peakAz)}, gone by ${p.until}${p.shadow ? ' into Earth’s shadow' : ''}. In view for about ${p.min} min.`,
  more: (n) => `Showing the next 60 of ${n}.`,
  onlyHigh: 'Only passes that climb above 25° while the satellite is sunlit and your sky is dark are listed: lower ones are usually too faint to pick out.',
  spotHeading: 'How to spot one',
  spot: [
    'A satellite looks like a steady star sliding across the sky in a few minutes, with no blinking lights (blinking means a plane). They shine by reflected sunlight, so you see them for an hour or two after dusk and before dawn, when you are in darkness but they are still in sunlight high above. Many fade out partway across as they enter Earth’s shadow.',
    'For the space stations see the [ISS tracker](/iss-tracker), and for Starlink trains the [Starlink page](/starlink).',
  ],
  credit:
    'Orbits: CelesTrak “visual” group (US Space Force elements), worked out in your browser with SGP4. Times can drift by a minute or two as orbits age.',
};

const spanEs = (d: Days) => (d === 1 ? 'en las próximas 24 horas' : 'en los próximos 3 días');
const es: BrightSatellitesMessages = {
  path: '/es/satelites-visibles-esta-noche',
  home: 'Inicio',
  crumbParent: null,
  crumb: 'Satélites visibles',
  metaTitle: 'Satélites visibles esta noche, con el telescopio Hubble',
  description:
    'Los pasos visibles de los satélites más brillantes en las próximas 24 horas o 3 días desde tu ciudad, con el Hubble y las estaciones espaciales.',
  title: 'Satélites visibles esta noche',
  lede: 'Los pasos visibles en las próximas 24 horas o 3 días de los cien satélites más brillantes, con el telescopio espacial Hubble, las estaciones espaciales y viejas etapas de cohete, calculados con las órbitas de hoy para tu ubicación.',
  names: { 20580: 'Telescopio espacial Hubble', 25544: 'Estación Espacial Internacional', 48274: 'Estación espacial china Tiangong' },
  rocketBody: (n) => `${n}, etapa de cohete`,
  debris: 'restos',
  loading: 'Cargando las órbitas de los satélites…',
  unavailable: 'Las órbitas de los satélites no están disponibles',
  retry: 'No se pudieron cargar las órbitas. Vuelve a intentarlo en unos minutos.',
  aheadGroup: 'Cuánto tiempo por delante',
  ahead: { 1: 'Próximas 24 horas', 3: 'Próximos 3 días' },
  working: (n, p) => `Calculando los pasos de ${n} satélites… ${p} %`,
  hubblePasses: (pl, n, d) => `${pl}: el Hubble pasa ${n === 1 ? 'una vez' : `${n} veces`} ${spanEs(d)}`,
  hubbleNot: (pl, d) => `${pl}: el Hubble no se ve ${spanEs(d)}`,
  hubbleFirst: (d, t, alt, az) => `Se ve por primera vez el ${d} a las ${t} y sube hasta ${alt}° ${inDirection('es', az)}.`,
  hubbleWhy:
    'La órbita del Hubble solo se aleja 28,5° a cada lado del ecuador, así que desde lugares mucho más al norte o al sur nunca sube mucho sobre el horizonte.',
  listHeading: 'Todos los pasos visibles, por orden',
  none: (d) => `Ningún satélite brillante sube por encima de 25° con el cielo oscuro aquí ${spanEs(d)}.`,
  pass: (p) =>
    `Aparece ${fromDirection('es', p.fromAz)}, máximo ${p.alt}° ${inDirection('es', p.peakAz)}; desaparece a las ${p.until}${p.shadow ? ' al entrar en la sombra de la Tierra' : ''}. Visible durante unos ${p.min} min.`,
  more: (n) => `Se muestran los 60 próximos de ${n}.`,
  onlyHigh:
    'Solo aparecen los pasos que suben por encima de 25° mientras el satélite está iluminado por el Sol y tu cielo está oscuro: los más bajos suelen ser demasiado débiles para distinguirlos.',
  spotHeading: 'Cómo ver uno',
  spot: [
    'Un satélite parece una estrella fija que cruza el cielo en unos minutos, sin luces que parpadeen (si parpadea, es un avión). Brillan porque reflejan la luz del Sol, así que se ven durante una o dos horas después del anochecer y antes del amanecer, cuando tú estás a oscuras pero ellos, muy arriba, siguen al sol. Muchos se apagan a mitad de camino al entrar en la sombra de la Tierra.',
    'Para las estaciones espaciales mira el [localizador de la ISS (en inglés)](/iss-tracker), y para los trenes de Starlink la [página de Starlink (en inglés)](/starlink).',
  ],
  credit:
    'Órbitas: grupo «visual» de CelesTrak (elementos de la Fuerza Espacial de EE. UU.), calculadas en tu navegador con SGP4. Las horas pueden desviarse un minuto o dos a medida que las órbitas envejecen.',
};

const spanPt = (d: Days) => (d === 1 ? 'nas próximas 24 horas' : 'nos próximos 3 dias');
const pt: BrightSatellitesMessages = {
  path: '/pt/satelites-visiveis-hoje',
  home: 'Início',
  crumbParent: null,
  crumb: 'Satélites visíveis',
  metaTitle: 'Satélites visíveis hoje à noite, incluindo o Hubble',
  description:
    'As passagens visíveis dos satélites mais brilhantes nas próximas 24 horas ou 3 dias na sua cidade, com o Hubble e as estações espaciais.',
  title: 'Satélites visíveis hoje à noite',
  lede: 'As passagens visíveis nas próximas 24 horas ou 3 dias dos cerca de cem satélites mais brilhantes, incluindo o telescópio espacial Hubble, as estações espaciais e antigos estágios de foguete, calculadas com as órbitas de hoje para onde você está.',
  names: { 20580: 'Telescópio espacial Hubble', 25544: 'Estação Espacial Internacional', 48274: 'Estação espacial chinesa Tiangong' },
  rocketBody: (n) => `${n}, estágio de foguete`,
  debris: 'destroços',
  loading: 'Carregando as órbitas dos satélites…',
  unavailable: 'As órbitas dos satélites não estão disponíveis',
  retry: 'Não foi possível carregar as órbitas. Tente de novo em alguns minutos.',
  aheadGroup: 'Quanto tempo à frente',
  ahead: { 1: 'Próximas 24 horas', 3: 'Próximos 3 dias' },
  working: (n, p) => `Calculando as passagens de ${n} satélites… ${p}%`,
  hubblePasses: (pl, n, d) => `${pl}: o Hubble passa ${n === 1 ? 'uma vez' : `${n} vezes`} ${spanPt(d)}`,
  hubbleNot: (pl, d) => `${pl}: o Hubble não fica visível ${spanPt(d)}`,
  hubbleFirst: (d, t, alt, az) => `Fica visível ${d}, às ${t}, e sobe até ${alt}° ${inDirection('pt', az)}.`,
  hubbleWhy:
    'A órbita do Hubble só se afasta 28,5° para cada lado do equador, então de lugares muito mais ao norte ou ao sul ele nunca sobe muito acima do horizonte.',
  listHeading: 'Todas as passagens visíveis, em ordem',
  none: (d) => `Nenhum satélite brilhante sobe acima de 25° com o céu escuro aqui ${spanPt(d)}.`,
  pass: (p) =>
    `Vem ${fromDirection('pt', p.fromAz)}, no máximo ${p.alt}° ${inDirection('pt', p.peakAz)}, e some às ${p.until}${p.shadow ? ' ao entrar na sombra da Terra' : ''}. Visível por cerca de ${p.min} min.`,
  more: (n) => `Mostrando as próximas 60 de ${n}.`,
  onlyHigh:
    'Só aparecem as passagens que sobem acima de 25° com o satélite iluminado pelo Sol e o seu céu escuro: as mais baixas costumam ser fracas demais para achar.',
  spotHeading: 'Como avistar um',
  spot: [
    'Um satélite parece uma estrela firme que atravessa o céu em poucos minutos, sem luzes piscando (se pisca, é um avião). Eles brilham com a luz do Sol refletida, por isso aparecem por uma ou duas horas depois do anoitecer e antes do amanhecer, quando você já está no escuro mas eles, lá no alto, ainda recebem sol. Muitos somem no meio do caminho ao entrar na sombra da Terra.',
    'Para as estações espaciais, veja o [rastreador da ISS (em inglês)](/iss-tracker), e para os trens de Starlink, a [página do Starlink (em inglês)](/starlink).',
  ],
  credit:
    'Órbitas: grupo “visual” do CelesTrak (elementos da Força Espacial dos EUA), calculadas no seu navegador com SGP4. Os horários podem variar um ou dois minutos conforme as órbitas ficam antigas.',
};

const spanDe = (d: Days) => (d === 1 ? 'in den nächsten 24 Stunden' : 'in den nächsten 3 Tagen');
const de: BrightSatellitesMessages = {
  path: '/de/satelliten-sichtbar-heute',
  home: 'Startseite',
  crumbParent: null,
  crumb: 'Helle Satelliten',
  metaTitle: 'Satelliten heute Nacht sichtbar, mit dem Hubble-Teleskop',
  description:
    'Sichtbare Überflüge der hellsten Satelliten in den nächsten 24 Stunden oder 3 Tagen über Ihrem Ort, mit dem Hubble-Teleskop und den Raumstationen.',
  title: 'Helle Satelliten heute Nacht',
  lede: 'Sichtbare Überflüge der rund 100 hellsten Satelliten in den nächsten 24 Stunden oder 3 Tagen, darunter das Hubble-Weltraumteleskop, die Raumstationen und alte Raketenstufen, berechnet aus den heutigen Bahndaten für Ihren Ort.',
  names: { 20580: 'Hubble-Weltraumteleskop', 25544: 'Internationale Raumstation ISS', 48274: 'Chinesische Raumstation Tiangong' },
  rocketBody: (n) => `${n}, Raketenstufe`,
  debris: 'Trümmer',
  loading: 'Bahndaten der Satelliten werden geladen…',
  unavailable: 'Die Bahndaten der Satelliten sind nicht verfügbar',
  retry: 'Die Bahndaten konnten nicht geladen werden. Bitte versuchen Sie es in ein paar Minuten erneut.',
  aheadGroup: 'Wie weit voraus',
  ahead: { 1: 'Nächste 24 Stunden', 3: 'Nächste 3 Tage' },
  working: (n, p) => `Überflüge für ${n} Satelliten werden berechnet… ${p} %`,
  hubblePasses: (pl, n, d) => `${pl}: Hubble fliegt ${spanDe(d)} ${n === 1 ? 'einmal' : `${n}-mal`} sichtbar vorbei`,
  hubbleNot: (pl, d) => `${pl}: Hubble ist ${spanDe(d)} nicht zu sehen`,
  hubbleFirst: (d, t, alt, az) => `Zuerst sichtbar am ${d} um ${t} Uhr, steigt auf ${alt}° ${inDirection('de', az)}.`,
  hubbleWhy:
    'Hubble umkreist die Erde nur bis 28,5° beiderseits des Äquators und steigt daher von Orten, die viel weiter nördlich oder südlich liegen, nie hoch über den Horizont.',
  listHeading: 'Alle sichtbaren Überflüge, zeitlich geordnet',
  none: (d) => `${spanDe(d).charAt(0).toUpperCase()}${spanDe(d).slice(1)} steigt hier kein heller Satellit bei dunklem Himmel über 25°.`,
  pass: (p) =>
    `Kommt ${fromDirection('de', p.fromAz)}, höchstens ${p.alt}° ${inDirection('de', p.peakAz)}, verschwindet um ${p.until} Uhr${p.shadow ? ' im Erdschatten' : ''}. Etwa ${p.min} Min. zu sehen.`,
  more: (n) => `Die nächsten 60 von ${n}.`,
  onlyHigh:
    'Aufgeführt sind nur Überflüge, die über 25° steigen, während der Satellit von der Sonne beschienen wird und Ihr Himmel dunkel ist: Tiefere sind meist zu schwach, um sie zu erkennen.',
  spotHeading: 'So entdecken Sie einen',
  spot: [
    'Ein Satellit sieht aus wie ein ruhiger Stern, der in ein paar Minuten über den Himmel gleitet, ohne blinkende Lichter (wenn es blinkt, ist es ein Flugzeug). Satelliten leuchten im reflektierten Sonnenlicht, deshalb sieht man sie ein, zwei Stunden nach der Abenddämmerung und vor der Morgendämmerung, wenn es bei Ihnen dunkel ist, sie aber hoch oben noch in der Sonne stehen. Viele verblassen unterwegs, wenn sie in den Erdschatten eintreten.',
    'Für die Raumstationen gibt es den [ISS-Tracker (auf Englisch)](/iss-tracker), für Starlink-Ketten die [Starlink-Seite (auf Englisch)](/starlink).',
  ],
  credit:
    'Bahnen: CelesTrak-Gruppe „visual“ (Bahnelemente der US Space Force), in Ihrem Browser mit SGP4 berechnet. Die Zeiten können um ein, zwei Minuten abweichen, wenn die Bahndaten älter werden.',
};

const spanFr = (d: Days) => (d === 1 ? 'dans les prochaines 24 heures' : 'dans les 3 prochains jours');
const fr: BrightSatellitesMessages = {
  path: '/fr/satellites-visibles-ce-soir',
  home: 'Accueil',
  crumbParent: null,
  crumb: 'Satellites visibles',
  metaTitle: 'Satellites visibles ce soir, dont le télescope Hubble',
  description:
    'Les passages visibles des satellites les plus brillants dans les prochaines 24 heures ou 3 jours depuis chez vous, dont Hubble et les stations spatiales.',
  title: 'Satellites visibles ce soir',
  lede: 'Les passages visibles dans les prochaines 24 heures ou 3 jours d’une centaine de satellites parmi les plus brillants, dont le télescope spatial Hubble, les stations spatiales et de vieux étages de fusée, calculés avec les orbites du jour pour l’endroit où vous êtes.',
  names: { 20580: 'Télescope spatial Hubble', 25544: 'Station spatiale internationale', 48274: 'Station spatiale chinoise Tiangong' },
  rocketBody: (n) => `${n}, étage de fusée`,
  debris: 'débris',
  loading: 'Chargement des orbites des satellites…',
  unavailable: 'Les orbites des satellites ne sont pas disponibles',
  retry: 'Les orbites n’ont pas pu être chargées. Réessayez dans quelques minutes.',
  aheadGroup: 'Jusqu’à quand',
  ahead: { 1: 'Prochaines 24 heures', 3: '3 prochains jours' },
  working: (n, p) => `Calcul des passages de ${n} satellites… ${p} %`,
  hubblePasses: (pl, n, d) => `${pl} : Hubble passe ${n === 1 ? 'une fois' : `${n} fois`} ${spanFr(d)}`,
  hubbleNot: (pl, d) => `${pl} : Hubble n’est pas visible ${spanFr(d)}`,
  hubbleFirst: (d, t, alt, az) => `Visible ${d} à partir de ${t}, il monte jusqu’à ${alt}° ${inDirection('fr', az)}.`,
  hubbleWhy:
    'L’orbite de Hubble ne s’écarte que de 28,5° de part et d’autre de l’équateur : depuis des lieux bien plus au nord ou au sud, il ne monte jamais haut au-dessus de l’horizon.',
  listHeading: 'Tous les passages visibles, par ordre chronologique',
  none: (d) => `Aucun satellite brillant ne monte au-dessus de 25° dans un ciel noir ici ${spanFr(d)}.`,
  pass: (p) =>
    `Arrive ${fromDirection('fr', p.fromAz)}, au plus haut ${p.alt}° ${inDirection('fr', p.peakAz)}, disparaît à ${p.until}${p.shadow ? ' dans l’ombre de la Terre' : ''}. Visible environ ${p.min} min.`,
  more: (n) => `Les 60 prochains sur ${n}.`,
  onlyHigh:
    'Seuls figurent les passages qui montent au-dessus de 25° pendant que le satellite est éclairé par le Soleil et que votre ciel est noir : les plus bas sont en général trop faibles pour être repérés.',
  spotHeading: 'Comment en repérer un',
  spot: [
    'Un satellite ressemble à une étoile fixe qui glisse dans le ciel en quelques minutes, sans lumière clignotante (si ça clignote, c’est un avion). Il brille en réfléchissant la lumière du Soleil : on le voit pendant une heure ou deux après le crépuscule et avant l’aube, quand vous êtes dans la nuit mais que lui, très haut, est encore au soleil. Beaucoup s’éteignent en cours de route en entrant dans l’ombre de la Terre.',
    'Pour les stations spatiales, voyez le [suivi de l’ISS (en anglais)](/iss-tracker), et pour les trains de satellites Starlink la [page Starlink (en anglais)](/starlink).',
  ],
  credit:
    'Orbites : groupe « visual » de CelesTrak (éléments de la US Space Force), calculées dans votre navigateur avec SGP4. Les heures peuvent dériver d’une minute ou deux à mesure que les orbites vieillissent.',
};

export const BRIGHT_SATELLITES_MESSAGES: Record<Locale, BrightSatellitesMessages> = { en, es, pt, de, fr };
