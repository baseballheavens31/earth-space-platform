/** Sunrise and sunset page text. Spanish, Portuguese, German and French must match the English keys. */
import type { Locale } from '../locales';

const en = {
  pageTitle: 'Sunrise and sunset times',
  title: 'Sunrise and sunset times',
  crumb: 'Sunrise and sunset',
  lede: 'Sunrise, sunset, first light, last light and day length for every day of the month at your place, ready to print.',
  chooseMonth: 'Choose month',
  prevMonth: 'Previous month',
  nextMonth: 'Next month',
  print: 'Print this month',
  monthIn: (month: string, place: string) => `${month} in ${place}`,
  yourPlace: 'your place',
  working: 'Working out times for your place…',
  trend: (longer: boolean, by: string, range: string | null) => `Days ${longer ? 'get longer' : 'get shorter'} by ${by} over the month${range ? `, from ${range} of daylight` : ''}.`,
  range: (a: string, b: string) => `${a} to ${b}`,
  tableRegion: 'Sunrise and sunset table, scrolls sideways on small screens',
  caption: (month: string, place: string) => `Sun times for ${month} in ${place}`,
  cols: { day: 'Day', firstLight: 'First light', sunrise: 'Sunrise', noon: 'Solar noon', sunset: 'Sunset', lastLight: 'Last light', length: 'Day length', change: 'Change' },
  today: 'today',
  staysDown: 'Sun stays down',
  staysUp: 'Sun stays up',
  meaningHeading: 'What the times mean',
  meaning:
    'Sunrise and sunset are when the top of the Sun touches the horizon, allowing for the way air bends light. First and last light are civil twilight, when the Sun is 6° below the horizon and there is enough light to see outdoors without lamps. Solar noon is when the Sun is highest. Hills, buildings and your height above sea level can shift what you see by a few minutes.',
};

export type SunMessages = typeof en;

const es: SunMessages = {
  pageTitle: 'Hora de salida y puesta del sol',
  title: 'Salida y puesta del sol',
  crumb: 'Salida y puesta del sol',
  lede: 'Salida y puesta del sol, primera y última luz y duración del día para cada día del mes en tu ubicación, listo para imprimir.',
  chooseMonth: 'Elegir mes',
  prevMonth: 'Mes anterior',
  nextMonth: 'Mes siguiente',
  print: 'Imprimir este mes',
  monthIn: (month, place) => `${month} en ${place}`,
  yourPlace: 'tu ubicación',
  working: 'Calculando las horas para tu ubicación…',
  trend: (longer, by, range) => `Los días ${longer ? 'se alargan' : 'se acortan'} ${by} a lo largo del mes${range ? `, de ${range} de luz` : ''}.`,
  range: (a, b) => `${a} a ${b}`,
  tableRegion: 'Tabla de salida y puesta del sol; en pantallas pequeñas se desplaza hacia los lados',
  caption: (month, place) => `Horas del sol en ${month} en ${place}`,
  cols: { day: 'Día', firstLight: 'Primera luz', sunrise: 'Salida', noon: 'Mediodía solar', sunset: 'Puesta', lastLight: 'Última luz', length: 'Duración', change: 'Cambio' },
  today: 'hoy',
  staysDown: 'El sol no sale',
  staysUp: 'El sol no se pone',
  meaningHeading: 'Qué significan las horas',
  meaning:
    'La salida y la puesta del sol son los momentos en que el borde superior del Sol toca el horizonte, teniendo en cuenta cómo el aire curva la luz. La primera y la última luz corresponden al crepúsculo civil, cuando el Sol está 6° bajo el horizonte y hay luz suficiente para ver al aire libre sin lámparas. El mediodía solar es cuando el Sol está más alto. Las montañas, los edificios y la altitud pueden cambiar lo que ves en unos minutos.',
};

const pt: SunMessages = {
  pageTitle: 'Horário do nascer e do pôr do sol',
  title: 'Nascer e pôr do sol',
  crumb: 'Nascer e pôr do sol',
  lede: 'Nascer e pôr do sol, primeira e última luz e duração do dia para cada dia do mês na sua localização, pronto para imprimir.',
  chooseMonth: 'Escolher mês',
  prevMonth: 'Mês anterior',
  nextMonth: 'Próximo mês',
  print: 'Imprimir este mês',
  monthIn: (month, place) => `${month}: ${place}`,
  yourPlace: 'sua localização',
  working: 'Calculando os horários para a sua localização…',
  trend: (longer, by, range) => `Os dias ${longer ? 'ficam mais longos' : 'ficam mais curtos'} em ${by} ao longo do mês${range ? `, de ${range} de luz` : ''}.`,
  range: (a, b) => `${a} a ${b}`,
  tableRegion: 'Tabela do nascer e do pôr do sol; em telas pequenas rola para os lados',
  caption: (month, place) => `Horários do sol em ${month}: ${place}`,
  cols: { day: 'Dia', firstLight: 'Primeira luz', sunrise: 'Nascer', noon: 'Meio-dia solar', sunset: 'Pôr', lastLight: 'Última luz', length: 'Duração', change: 'Variação' },
  today: 'hoje',
  staysDown: 'O sol não nasce',
  staysUp: 'O sol não se põe',
  meaningHeading: 'O que os horários significam',
  meaning:
    'O nascer e o pôr do sol são os momentos em que a borda de cima do Sol toca o horizonte, considerando como o ar curva a luz. A primeira e a última luz são o crepúsculo civil, quando o Sol está 6° abaixo do horizonte e há luz suficiente para enxergar ao ar livre sem lâmpadas. O meio-dia solar é quando o Sol está mais alto. Morros, prédios e a altitude podem mudar o que você vê em alguns minutos.',
};

const de: SunMessages = {
  pageTitle: 'Sonnenaufgang und Sonnenuntergang: Uhrzeiten',
  title: 'Sonnenaufgang und Sonnenuntergang',
  crumb: 'Sonnenaufgang und -untergang',
  lede: 'Sonnenaufgang, Sonnenuntergang, Dämmerungsbeginn und -ende und Tageslänge für jeden Tag des Monats an deinem Ort, zum Ausdrucken.',
  chooseMonth: 'Monat wählen',
  prevMonth: 'Voriger Monat',
  nextMonth: 'Nächster Monat',
  print: 'Diesen Monat drucken',
  monthIn: (month, place) => `${month} in ${place}`,
  yourPlace: 'deinem Ort',
  working: 'Zeiten für deinen Ort werden berechnet …',
  trend: (longer, by, range) => `Die Tage werden im Lauf des Monats um ${by} ${longer ? 'länger' : 'kürzer'}${range ? `, von ${range} Tageslicht` : ''}.`,
  range: (a, b) => `${a} auf ${b}`,
  tableRegion: 'Tabelle mit Sonnenauf- und -untergang; auf kleinen Bildschirmen seitlich scrollbar',
  caption: (month, place) => `Sonnenzeiten im ${month} in ${place}`,
  cols: { day: 'Tag', firstLight: 'Erstes Licht', sunrise: 'Aufgang', noon: 'Sonnenhöchststand', sunset: 'Untergang', lastLight: 'Letztes Licht', length: 'Tageslänge', change: 'Änderung' },
  today: 'heute',
  staysDown: 'Sonne geht nicht auf',
  staysUp: 'Sonne geht nicht unter',
  meaningHeading: 'Was die Zeiten bedeuten',
  meaning:
    'Sonnenaufgang und -untergang sind die Momente, in denen der obere Rand der Sonne den Horizont berührt, unter Berücksichtigung der Lichtbrechung in der Luft. Erstes und letztes Licht sind die bürgerliche Dämmerung, wenn die Sonne 6° unter dem Horizont steht und es draußen ohne Lampen hell genug ist. Der Sonnenhöchststand ist der wahre Mittag. Berge, Gebäude und die Höhe über dem Meer können das Gesehene um einige Minuten verschieben.',
};

const fr: SunMessages = {
  pageTitle: 'Heures de lever et de coucher du soleil',
  title: 'Lever et coucher du soleil',
  crumb: 'Lever et coucher du soleil',
  lede: 'Lever et coucher du soleil, aube et crépuscule civils et durée du jour pour chaque jour du mois chez vous, prêts à imprimer.',
  chooseMonth: 'Choisir le mois',
  prevMonth: 'Mois précédent',
  nextMonth: 'Mois suivant',
  print: 'Imprimer ce mois',
  monthIn: (month, place) => `${month} : ${place}`,
  yourPlace: 'chez vous',
  working: 'Calcul des heures pour votre lieu…',
  trend: (longer, by, range) => `Les jours ${longer ? 'rallongent' : 'raccourcissent'} de ${by} au cours du mois${range ? `, de ${range} de jour` : ''}.`,
  range: (a, b) => `${a} à ${b}`,
  tableRegion: 'Tableau des levers et couchers du soleil ; défilement horizontal sur petit écran',
  caption: (month, place) => `Heures du soleil en ${month} : ${place}`,
  cols: { day: 'Jour', firstLight: 'Aube', sunrise: 'Lever', noon: 'Midi solaire', sunset: 'Coucher', lastLight: 'Crépuscule', length: 'Durée du jour', change: 'Écart' },
  today: 'aujourd’hui',
  staysDown: 'Le soleil ne se lève pas',
  staysUp: 'Le soleil ne se couche pas',
  meaningHeading: 'Ce que signifient les heures',
  meaning:
    'Le lever et le coucher du soleil sont les moments où le bord supérieur du Soleil touche l’horizon, en tenant compte de la réfraction de la lumière par l’air. L’aube et le crépuscule correspondent au crépuscule civil, quand le Soleil est 6° sous l’horizon et qu’il fait assez clair pour voir dehors sans éclairage. Le midi solaire est le moment où le Soleil est au plus haut. Le relief, les bâtiments et l’altitude peuvent décaler ce que vous voyez de quelques minutes.',
};

export const SUN_MESSAGES: Record<Locale, SunMessages> = { en, es, pt, de, fr };
