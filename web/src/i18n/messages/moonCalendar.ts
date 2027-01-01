/** Moon calendar page text. Spanish, Portuguese, German and French must match the English keys. */
import type { Locale } from '../locales';

type Q = 'new' | 'first' | 'full' | 'last';

const en = {
  pageTitle: 'Moon calendar',
  title: 'Moon calendar',
  crumb: 'Moon calendar',
  lede: 'The Moon’s phase on every day of the month, with the exact times of new Moon, first quarter, full Moon and last quarter in your time zone.',
  quarters: { new: 'New Moon', first: 'First quarter', full: 'Full Moon', last: 'Last quarter' } as Record<Q, string>,
  /** 0 = weeks start on Sunday, 1 = on Monday. */
  weekStart: 0,
  chooseMonth: 'Choose month',
  prevMonth: 'Previous month',
  nextMonth: 'Next month',
  mainPhases: 'Main phases this month',
  gridRegion: 'Moon calendar grid, scrolls sideways on small screens',
  caption: 'Moon phase for each day',
  today: '(today)',
  rise: 'Moonrise',
  set: 'Moonset',
  riseSetNote:
    'Moonrise (↑) and moonset (↓) are for the place above; a day without one is normal, because the Moon rises about 50 minutes later each day.',
  apsisHeading: 'Closest and farthest Moon',
  perigee: (when: string, km: string) => `Closest (perigee): ${when}, ${km} km away`,
  apogee: (when: string, km: string) => `Farthest (apogee): ${when}, ${km} km away`,
  supermoon: (when: string) =>
    `The full Moon of ${when} is a supermoon: it falls within a day of perigee, so it looks up to 14% larger and 30% brighter than a full Moon at its farthest.`,
  fullMoonLink: 'Name, rise time and dates of this full Moon',
  shapes: (southern: boolean) =>
    `Shapes show the Moon at midday local time, ${southern ? 'as it looks from the southern hemisphere (lit side on the left while waxing)' : 'as it looks from the northern hemisphere'}. Percentages are how much of the disc is lit.`,
  readingHeading: 'Reading the calendar',
  /** Links under the reading note, split around the full moon and stargazing links. */
  seeAlso: ['See the ', 'full moon calendar', ' for names, supermoons and moonrise times, or the ', 'stargazing forecast', ' for the best night this week.'] as [string, string, string, string, string],
  reading:
    'From new Moon to full Moon the lit part grows (waxing); after full Moon it shrinks (waning). A full cycle takes about 29.5 days, so most months have one full Moon and a few have two. The days around new Moon are the darkest nights for stargazing and meteor showers.',
};

export type MoonCalendarMessages = typeof en;

const es: MoonCalendarMessages = {
  pageTitle: 'Calendario lunar: fases de la Luna por mes',
  title: 'Calendario lunar',
  crumb: 'Calendario lunar',
  lede: 'La fase de la Luna para cada día del mes, con la hora exacta de la luna nueva, el cuarto creciente, la luna llena y el cuarto menguante en tu zona horaria.',
  quarters: { new: 'Luna nueva', first: 'Cuarto creciente', full: 'Luna llena', last: 'Cuarto menguante' },
  weekStart: 1,
  chooseMonth: 'Elegir mes',
  prevMonth: 'Mes anterior',
  nextMonth: 'Mes siguiente',
  mainPhases: 'Fases principales de este mes',
  gridRegion: 'Calendario lunar; en pantallas pequeñas se desplaza hacia los lados',
  caption: 'Fase de la Luna para cada día',
  today: '(hoy)',
  rise: 'Salida de la Luna',
  set: 'Puesta de la Luna',
  riseSetNote:
    'La salida (↑) y la puesta (↓) de la Luna son para el lugar elegido; es normal que algún día no tenga una, porque la Luna sale unos 50 minutos más tarde cada día.',
  apsisHeading: 'La Luna más cercana y más lejana',
  perigee: (when, km) => `Más cercana (perigeo): ${when}, a ${km} km`,
  apogee: (when, km) => `Más lejana (apogeo): ${when}, a ${km} km`,
  supermoon: (when) =>
    `La luna llena del ${when} es una superluna: cae a menos de un día del perigeo, así que se ve hasta un 14 % más grande y un 30 % más brillante que una luna llena en su punto más lejano.`,
  fullMoonLink: 'Nombre, hora de salida y fechas de esta luna llena',
  shapes: (southern) =>
    `Los dibujos muestran la Luna al mediodía, hora local, ${southern ? 'tal como se ve desde el hemisferio sur (en creciente, la parte iluminada queda a la izquierda)' : 'tal como se ve desde el hemisferio norte'}. Los porcentajes indican cuánto del disco está iluminado.`,
  readingHeading: 'Cómo leer el calendario',
  seeAlso: ['Consulta el ', 'calendario de lunas llenas', ' para ver las próximas lunas llenas, o la ', 'previsión astronómica', ' para saber cuál es la mejor noche de esta semana.'],
  reading:
    'De luna nueva a luna llena la parte iluminada crece (creciente); después de la luna llena se reduce (menguante). Un ciclo completo dura unos 29,5 días, así que la mayoría de los meses tienen una luna llena y algunos tienen dos. Los días cercanos a la luna nueva son las noches más oscuras para observar el cielo y las lluvias de estrellas.',
};

const pt: MoonCalendarMessages = {
  pageTitle: 'Calendário lunar: fases da Lua do mês',
  title: 'Calendário lunar',
  crumb: 'Calendário lunar',
  lede: 'A fase da Lua em cada dia do mês, com o horário exato da lua nova, do quarto crescente, da lua cheia e do quarto minguante no seu fuso horário.',
  quarters: { new: 'Lua nova', first: 'Quarto crescente', full: 'Lua cheia', last: 'Quarto minguante' },
  weekStart: 0,
  chooseMonth: 'Escolher mês',
  prevMonth: 'Mês anterior',
  nextMonth: 'Próximo mês',
  mainPhases: 'Fases principais deste mês',
  gridRegion: 'Calendário lunar; em telas pequenas rola para os lados',
  caption: 'Fase da Lua em cada dia',
  today: '(hoje)',
  rise: 'Nascer da Lua',
  set: 'Pôr da Lua',
  riseSetNote:
    'O nascer (↑) e o pôr (↓) da Lua são para o local escolhido; é normal um dia ficar sem um deles, porque a Lua nasce cerca de 50 minutos mais tarde a cada dia.',
  apsisHeading: 'A Lua mais próxima e mais distante',
  perigee: (when, km) => `Mais próxima (perigeu): ${when}, a ${km} km`,
  apogee: (when, km) => `Mais distante (apogeu): ${when}, a ${km} km`,
  supermoon: (when) =>
    `A lua cheia de ${when} é uma superlua: acontece a menos de um dia do perigeu, por isso parece até 14% maior e 30% mais brilhante do que uma lua cheia no ponto mais distante.`,
  fullMoonLink: 'Nome, hora do nascer e datas desta lua cheia',
  shapes: (southern) =>
    `Os desenhos mostram a Lua ao meio-dia, horário local, ${southern ? 'como ela aparece no Hemisfério Sul (na crescente, a parte iluminada fica à esquerda)' : 'como ela aparece no Hemisfério Norte'}. As porcentagens indicam quanto do disco está iluminado.`,
  readingHeading: 'Como ler o calendário',
  seeAlso: ['Veja as ', 'próximas luas cheias', ' ou a ', 'previsão astronômica', ' para saber qual é a melhor noite desta semana.'],
  reading:
    'Da lua nova à lua cheia a parte iluminada cresce (crescente); depois da lua cheia ela diminui (minguante). Um ciclo completo leva cerca de 29,5 dias, então a maioria dos meses tem uma lua cheia e alguns têm duas. Os dias perto da lua nova são as noites mais escuras para observar o céu e as chuvas de meteoros.',
};

const de: MoonCalendarMessages = {
  pageTitle: 'Mondkalender: Mondphasen im Monat',
  title: 'Mondkalender',
  crumb: 'Mondkalender',
  lede: 'Die Mondphase an jedem Tag des Monats, mit den genauen Zeiten von Neumond, erstem Viertel, Vollmond und letztem Viertel in Ihrer Zeitzone.',
  quarters: { new: 'Neumond', first: 'Erstes Viertel', full: 'Vollmond', last: 'Letztes Viertel' },
  weekStart: 1,
  chooseMonth: 'Monat wählen',
  prevMonth: 'Voriger Monat',
  nextMonth: 'Nächster Monat',
  mainPhases: 'Hauptphasen in diesem Monat',
  gridRegion: 'Mondkalender; auf kleinen Bildschirmen seitlich scrollbar',
  caption: 'Mondphase für jeden Tag',
  today: '(heute)',
  rise: 'Mondaufgang',
  set: 'Monduntergang',
  riseSetNote:
    'Mondaufgang (↑) und Monduntergang (↓) gelten für den gewählten Ort. Dass an einem Tag einer fehlt, ist normal: Der Mond geht jeden Tag etwa 50 Minuten später auf.',
  apsisHeading: 'Erdnächster und erdfernster Mond',
  perigee: (when, km) => `Am nächsten (Perigäum): ${when}, ${km} km entfernt`,
  apogee: (when, km) => `Am weitesten (Apogäum): ${when}, ${km} km entfernt`,
  supermoon: (when) =>
    `Der Vollmond vom ${when} ist ein Supermond: Er liegt weniger als einen Tag vom Perigäum entfernt und wirkt daher bis zu 14 % größer und 30 % heller als ein Vollmond in Erdferne.`,
  fullMoonLink: 'Name, Aufgangszeit und Termine dieses Vollmonds',
  shapes: (southern) =>
    `Die Bilder zeigen den Mond um 12 Uhr Ortszeit, ${southern ? 'so wie er auf der Südhalbkugel aussieht (zunehmend ist die linke Seite hell)' : 'so wie er auf der Nordhalbkugel aussieht'}. Die Prozentwerte geben an, wie viel der Scheibe beleuchtet ist.`,
  readingHeading: 'So liest man den Kalender',
  seeAlso: ['Die nächsten Vollmonde finden Sie unter ', 'Mondphasen und Vollmonde', ', die beste Nacht dieser Woche im ', 'Astrowetter', '.'],
  reading:
    'Von Neumond bis Vollmond wächst der beleuchtete Teil (zunehmender Mond), danach schrumpft er (abnehmender Mond). Ein ganzer Zyklus dauert etwa 29,5 Tage, deshalb haben die meisten Monate einen Vollmond und manche zwei. Die Tage um Neumond sind die dunkelsten Nächte für Sternbeobachtung und Sternschnuppen.',
};

const fr: MoonCalendarMessages = {
  pageTitle: 'Calendrier lunaire : phases de la Lune du mois',
  title: 'Calendrier lunaire',
  crumb: 'Calendrier lunaire',
  lede: 'La phase de la Lune chaque jour du mois, avec l’heure exacte de la nouvelle lune, du premier quartier, de la pleine lune et du dernier quartier dans votre fuseau horaire.',
  quarters: { new: 'Nouvelle lune', first: 'Premier quartier', full: 'Pleine lune', last: 'Dernier quartier' },
  weekStart: 1,
  chooseMonth: 'Choisir le mois',
  prevMonth: 'Mois précédent',
  nextMonth: 'Mois suivant',
  mainPhases: 'Phases principales du mois',
  gridRegion: 'Calendrier lunaire ; défilement horizontal sur petit écran',
  caption: 'Phase de la Lune pour chaque jour',
  today: '(aujourd’hui)',
  rise: 'Lever de la Lune',
  set: 'Coucher de la Lune',
  riseSetNote:
    'Le lever (↑) et le coucher (↓) de la Lune sont donnés pour le lieu choisi ; il est normal qu’un jour n’en ait pas, car la Lune se lève environ 50 minutes plus tard chaque jour.',
  apsisHeading: 'La Lune au plus près et au plus loin',
  perigee: (when, km) => `Au plus près (périgée) : ${when}, à ${km} km`,
  apogee: (when, km) => `Au plus loin (apogée) : ${when}, à ${km} km`,
  supermoon: (when) =>
    `La pleine lune du ${when} est une super lune : elle tombe à moins d’un jour du périgée, et paraît donc jusqu’à 14 % plus grande et 30 % plus lumineuse qu’une pleine lune à l’apogée.`,
  fullMoonLink: 'Nom, heure de lever et dates de cette pleine lune',
  shapes: (southern) =>
    `Les dessins montrent la Lune à midi, heure locale, ${southern ? 'telle qu’on la voit depuis l’hémisphère Sud (en phase croissante, la partie éclairée est à gauche)' : 'telle qu’on la voit depuis l’hémisphère Nord'}. Les pourcentages indiquent la part du disque éclairée.`,
  readingHeading: 'Comment lire le calendrier',
  seeAlso: ['Consultez les ', 'prochaines pleines lunes', ', ou la ', 'météo astronomique', ' pour trouver la meilleure nuit de la semaine.'],
  reading:
    'De la nouvelle lune à la pleine lune, la partie éclairée grandit (Lune croissante) ; après la pleine lune, elle diminue (Lune décroissante). Un cycle complet dure environ 29,5 jours : la plupart des mois ont une pleine lune et quelques-uns en ont deux. Les jours proches de la nouvelle lune offrent les nuits les plus sombres pour observer le ciel et les étoiles filantes.',
};

export const MOON_CALENDAR_MESSAGES: Record<Locale, MoonCalendarMessages> = { en, es, pt, de, fr };
