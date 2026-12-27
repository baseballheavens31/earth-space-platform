/** How the climate has changed where you are (/how-has-my-climate-changed and twins): ERA5 1950-2025. */
import type { Locale } from '../locales';

export interface LocalClimateMessages {
  path: string;
  home: string;
  crumb: string;
  metaTitle: string;
  description: string;
  title: string;
  lede: string;
  loading: string;
  unavailable: string;
  retry: string;
  warmed: (deg: string) => string;
  cooled: (deg: string) => string;
  noChange: string;
  comparison: (place: string) => string;
  trend: (perDecade: string) => string;
  stripesHeading: string;
  stripesLabel: (place: string, from: number, to: number) => string;
  stripesNote: string;
  hotHeading: string;
  frostHeading: string;
  perYear: (n: string) => string;
  decade: (d: number) => string;
  hotNote: string;
  frostNote: string;
  contextHeading: string;
  context: string[];
  methodHeading: string;
  method: string;
  credit: string;
  globalLink: string;
}

const en: LocalClimateMessages = {
  path: '/how-has-my-climate-changed',
  home: 'Home',
  crumb: 'How my climate has changed',
  metaTitle: 'How has the climate changed where I live? Warming since 1950',
  description:
    'How much warmer your place has become since the 1950s, with warming stripes for every year since 1950 and how hot days and frost days have changed.',
  title: 'How has the climate changed where you live?',
  lede: 'How much warmer your place is now than in the 1950s to 1970s, year by year since 1950, and how often it gets very hot or freezes.',
  loading: 'Working through 76 years of daily temperatures…',
  unavailable: 'The temperature record is unavailable',
  retry: 'Try again in a minute.',
  warmed: (d) => `${d} warmer`,
  cooled: (d) => `${d} cooler`,
  noChange: 'About the same',
  comparison: (p) => `${p}, the last 10 years (2016–2025) compared with 1951–1980.`,
  trend: (d) => `The trend since 1950 is ${d} per decade.`,
  stripesHeading: 'Every year since 1950',
  stripesLabel: (p, a, b) =>
    `Warming stripes for ${p}: one bar per year from ${a} to ${b}, blue for cooler than the 1951–1980 average and red for warmer.`,
  stripesNote:
    'Each stripe is one year: blue cooler than the 1951–1980 average, red warmer. The darker the colour, the bigger the difference.',
  hotHeading: 'Hot days (30 °C / 86 °F or more)',
  frostHeading: 'Frost days (0 °C / 32 °F or less at night)',
  perYear: (n) => `${n} a year`,
  decade: (d) => `${d}s`,
  hotNote: 'Average number of days a year when the afternoon high reached 30 °C, by decade.',
  frostNote: 'Average number of nights a year when the low fell to 0 °C or below, by decade.',
  contextHeading: 'Putting it in context',
  context: [
    'The world as a whole is about 1.2 °C warmer than in the late 1800s, averaged over the last ten years. Land warms faster than the oceans, and high latitudes faster than the tropics, so many places have warmed more than the global average.',
    'One place’s record goes up and down from year to year with the weather. A trend over 75 years is much more telling than any single year.',
  ],
  methodHeading: 'How it is worked out',
  method:
    'Daily highs and lows from the ERA5 reanalysis, a consistent reconstruction of the weather since 1940, for the square of about 25 km around the chosen place. The yearly temperature is the mean of the daily highs and lows. The comparison uses 1951–1980, a common reference period, and the last 10 complete years.',
  credit: 'Temperatures: ERA5 (Copernicus Climate Change Service) via Open-Meteo, CC BY 4.0.',
  globalLink: 'The global temperature record',
};

const es: LocalClimateMessages = {
  path: '/es/cambio-climatico-local',
  home: 'Inicio',
  crumb: 'Cómo ha cambiado mi clima',
  metaTitle: '¿Cuánto ha cambiado el clima donde vivo? Calentamiento desde 1950',
  description:
    'Cuánto más cálido es tu lugar desde los años cincuenta, con las franjas de calentamiento de cada año desde 1950 y cómo han cambiado los días de calor y de helada.',
  title: '¿Cómo ha cambiado el clima donde vives?',
  lede: 'Cuánto más cálido es ahora tu lugar que entre 1951 y 1980, año a año desde 1950, y con qué frecuencia hace mucho calor o hiela.',
  loading: 'Analizando 76 años de temperaturas diarias…',
  unavailable: 'El registro de temperaturas no está disponible',
  retry: 'Vuelve a intentarlo en un minuto.',
  warmed: (d) => `${d} más cálido`,
  cooled: (d) => `${d} más fresco`,
  noChange: 'Más o menos igual',
  comparison: (p) => `${p}: los últimos 10 años (2016–2025) comparados con 1951–1980.`,
  trend: (d) => `La tendencia desde 1950 es de ${d} por década.`,
  stripesHeading: 'Cada año desde 1950',
  stripesLabel: (p, a, b) =>
    `Franjas de calentamiento de ${p}: una barra por año de ${a} a ${b}, azul si fue más fresco que la media de 1951–1980 y rojo si fue más cálido.`,
  stripesNote:
    'Cada franja es un año: azul, más fresco que la media de 1951–1980; rojo, más cálido. Cuanto más oscuro el color, mayor la diferencia.',
  hotHeading: 'Días de calor (30 °C o más)',
  frostHeading: 'Días de helada (0 °C o menos por la noche)',
  perYear: (n) => `${n} al año`,
  decade: (d) => `Años ${d}`,
  hotNote: 'Número medio de días al año en que la máxima llegó a 30 °C, por década.',
  frostNote: 'Número medio de noches al año en que la mínima bajó a 0 °C o menos, por década.',
  contextHeading: 'En contexto',
  context: [
    'El mundo en conjunto es unos 1,2 °C más cálido que a finales del siglo XIX, en promedio de los últimos diez años. La tierra se calienta más rápido que los océanos, y las latitudes altas más que los trópicos, así que muchos lugares se han calentado más que la media mundial.',
    'El registro de un solo lugar sube y baja de un año a otro con el tiempo. Una tendencia de 75 años dice mucho más que un año aislado.',
  ],
  methodHeading: 'Cómo se calcula',
  method:
    'Máximas y mínimas diarias del reanálisis ERA5, una reconstrucción coherente del tiempo desde 1940, para el cuadrado de unos 25 km alrededor del lugar elegido. La temperatura anual es la media de las máximas y mínimas diarias. La comparación usa 1951–1980, un periodo de referencia habitual, y los 10 últimos años completos.',
  credit: 'Temperaturas: ERA5 (Servicio de Cambio Climático de Copernicus) vía Open-Meteo, CC BY 4.0.',
  globalLink: 'El registro de la temperatura mundial (en inglés)',
};

const pt: LocalClimateMessages = {
  path: '/pt/mudanca-climatica-local',
  home: 'Início',
  crumb: 'Como mudou o meu clima',
  metaTitle: 'Quanto o clima mudou onde eu moro? O aquecimento desde 1950',
  description:
    'Quanto o seu lugar esquentou desde os anos 1950, com as faixas do aquecimento de cada ano desde 1950 e como mudaram os dias de calor e de geada.',
  title: 'Como o clima mudou onde você mora?',
  lede: 'Quanto o seu lugar está mais quente agora do que entre 1951 e 1980, ano a ano desde 1950, e com que frequência faz muito calor ou gela.',
  loading: 'Analisando 76 anos de temperaturas diárias…',
  unavailable: 'O registro de temperaturas não está disponível',
  retry: 'Tente de novo em um minuto.',
  warmed: (d) => `${d} mais quente`,
  cooled: (d) => `${d} mais frio`,
  noChange: 'Mais ou menos igual',
  comparison: (p) => `${p}: os últimos 10 anos (2016–2025) comparados com 1951–1980.`,
  trend: (d) => `A tendência desde 1950 é de ${d} por década.`,
  stripesHeading: 'Cada ano desde 1950',
  stripesLabel: (p, a, b) =>
    `Faixas do aquecimento de ${p}: uma barra por ano de ${a} a ${b}, azul quando mais frio que a média de 1951–1980 e vermelho quando mais quente.`,
  stripesNote:
    'Cada faixa é um ano: azul, mais frio que a média de 1951–1980; vermelho, mais quente. Quanto mais escura a cor, maior a diferença.',
  hotHeading: 'Dias de calor (30 °C ou mais)',
  frostHeading: 'Dias de geada (0 °C ou menos à noite)',
  perYear: (n) => `${n} por ano`,
  decade: (d) => `Anos ${d}`,
  hotNote: 'Número médio de dias por ano em que a máxima chegou a 30 °C, por década.',
  frostNote: 'Número médio de noites por ano em que a mínima caiu a 0 °C ou menos, por década.',
  contextHeading: 'Em contexto',
  context: [
    'O mundo como um todo está cerca de 1,2 °C mais quente do que no fim do século XIX, na média dos últimos dez anos. A terra esquenta mais rápido que os oceanos, e as latitudes altas mais que os trópicos, então muitos lugares esquentaram mais que a média mundial.',
    'O registro de um só lugar sobe e desce de um ano para o outro com o tempo. Uma tendência de 75 anos diz muito mais do que um ano isolado.',
  ],
  methodHeading: 'Como é calculado',
  method:
    'Máximas e mínimas diárias da reanálise ERA5, uma reconstrução coerente do tempo desde 1940, para o quadrado de uns 25 km ao redor do lugar escolhido. A temperatura anual é a média das máximas e mínimas diárias. A comparação usa 1951–1980, um período de referência comum, e os 10 últimos anos completos.',
  credit: 'Temperaturas: ERA5 (Serviço de Mudanças Climáticas Copernicus) via Open-Meteo, CC BY 4.0.',
  globalLink: 'O registro da temperatura mundial (em inglês)',
};

const de: LocalClimateMessages = {
  path: '/de/klimawandel-vor-ort',
  home: 'Startseite',
  crumb: 'Klimawandel vor Ort',
  metaTitle: 'Wie hat sich das Klima bei mir verändert? Erwärmung seit 1950',
  description:
    'Wie viel wärmer Ihr Ort seit den 1950er-Jahren geworden ist, mit Warming Stripes für jedes Jahr seit 1950 und wie sich heiße Tage und Frosttage verändert haben.',
  title: 'Wie hat sich das Klima bei Ihnen verändert?',
  lede: 'Wie viel wärmer Ihr Ort heute ist als zwischen 1951 und 1980, Jahr für Jahr seit 1950, und wie oft es sehr heiß wird oder friert.',
  loading: '76 Jahre Tagestemperaturen werden ausgewertet…',
  unavailable: 'Die Temperaturdaten sind nicht verfügbar',
  retry: 'Versuchen Sie es in einer Minute noch einmal.',
  warmed: (d) => `${d} wärmer`,
  cooled: (d) => `${d} kühler`,
  noChange: 'Etwa gleich',
  comparison: (p) => `${p}: die letzten 10 Jahre (2016–2025) im Vergleich zu 1951–1980.`,
  trend: (d) => `Der Trend seit 1950 beträgt ${d} pro Jahrzehnt.`,
  stripesHeading: 'Jedes Jahr seit 1950',
  stripesLabel: (p, a, b) =>
    `Warming Stripes für ${p}: ein Balken pro Jahr von ${a} bis ${b}, blau wenn kühler als das Mittel 1951–1980, rot wenn wärmer.`,
  stripesNote:
    'Jeder Streifen ist ein Jahr: blau kühler als das Mittel 1951–1980, rot wärmer. Je dunkler die Farbe, desto größer der Unterschied.',
  hotHeading: 'Heiße Tage (30 °C oder mehr)',
  frostHeading: 'Frosttage (nachts 0 °C oder weniger)',
  perYear: (n) => `${n} pro Jahr`,
  decade: (d) => `${d}er`,
  hotNote: 'Durchschnittliche Zahl der Tage im Jahr, an denen die Höchsttemperatur 30 °C erreichte, nach Jahrzehnt.',
  frostNote: 'Durchschnittliche Zahl der Nächte im Jahr, in denen die Tiefsttemperatur auf 0 °C oder darunter fiel, nach Jahrzehnt.',
  contextHeading: 'Zur Einordnung',
  context: [
    'Die Welt als Ganzes ist im Mittel der letzten zehn Jahre etwa 1,2 °C wärmer als Ende des 19. Jahrhunderts. Land erwärmt sich schneller als die Ozeane und hohe Breiten schneller als die Tropen, daher haben sich viele Orte stärker erwärmt als der weltweite Durchschnitt.',
    'Die Werte eines einzelnen Orts schwanken mit dem Wetter von Jahr zu Jahr. Ein Trend über 75 Jahre sagt viel mehr als ein einzelnes Jahr.',
  ],
  methodHeading: 'Wie gerechnet wird',
  method:
    'Tägliche Höchst- und Tiefstwerte aus der ERA5-Reanalyse, einer einheitlichen Rekonstruktion des Wetters seit 1940, für das Quadrat von etwa 25 km um den gewählten Ort. Die Jahrestemperatur ist das Mittel der täglichen Höchst- und Tiefstwerte. Verglichen werden 1951–1980, ein übliches Referenzzeitraum, und die letzten 10 vollständigen Jahre.',
  credit: 'Temperaturen: ERA5 (Copernicus-Dienst zur Überwachung des Klimawandels) über Open-Meteo, CC BY 4.0.',
  globalLink: 'Die globale Temperaturreihe (auf Englisch)',
};

const fr: LocalClimateMessages = {
  path: '/fr/climat-local',
  home: 'Accueil',
  crumb: 'Mon climat a-t-il changé ?',
  metaTitle: 'Le climat a-t-il changé là où je vis ? Réchauffement depuis 1950',
  description:
    'De combien votre lieu s’est réchauffé depuis les années 1950, avec une bande par année et l’évolution des jours de chaleur et de gel.',
  title: 'Le climat a-t-il changé là où vous vivez ?',
  lede: 'De combien votre lieu est plus chaud aujourd’hui qu’entre 1951 et 1980, année par année depuis 1950, et à quelle fréquence il fait très chaud ou il gèle.',
  loading: 'Analyse de 76 ans de températures quotidiennes…',
  unavailable: 'Les relevés de température ne sont pas disponibles',
  retry: 'Réessayez dans une minute.',
  warmed: (d) => `${d} de plus`,
  cooled: (d) => `${d} de moins`,
  noChange: 'À peu près pareil',
  comparison: (p) => `${p} : les 10 dernières années (2016–2025) comparées à 1951–1980.`,
  trend: (d) => `La tendance depuis 1950 est de ${d} par décennie.`,
  stripesHeading: 'Chaque année depuis 1950',
  stripesLabel: (p, a, b) =>
    `Bandes du réchauffement pour ${p} : une barre par année de ${a} à ${b}, bleue si plus froide que la moyenne 1951–1980, rouge si plus chaude.`,
  stripesNote:
    'Chaque bande est une année : bleue, plus froide que la moyenne 1951–1980 ; rouge, plus chaude. Plus la couleur est foncée, plus l’écart est grand.',
  hotHeading: 'Jours de chaleur (30 °C ou plus)',
  frostHeading: 'Jours de gel (0 °C ou moins la nuit)',
  perYear: (n) => `${n} par an`,
  decade: (d) => `Années ${d}`,
  hotNote: 'Nombre moyen de jours par an où le maximum a atteint 30 °C, par décennie.',
  frostNote: 'Nombre moyen de nuits par an où le minimum est descendu à 0 °C ou moins, par décennie.',
  contextHeading: 'Pour situer',
  context: [
    'La planète dans son ensemble est environ 1,2 °C plus chaude qu’à la fin du XIXe siècle, en moyenne sur les dix dernières années. Les terres se réchauffent plus vite que les océans, et les hautes latitudes plus vite que les tropiques : beaucoup d’endroits se sont donc réchauffés plus que la moyenne mondiale.',
    'Les relevés d’un seul lieu montent et descendent d’une année à l’autre avec la météo. Une tendance sur 75 ans en dit bien plus qu’une année isolée.',
  ],
  methodHeading: 'Comment c’est calculé',
  method:
    'Maximums et minimums quotidiens de la réanalyse ERA5, une reconstitution cohérente de la météo depuis 1940, pour le carré d’environ 25 km autour du lieu choisi. La température annuelle est la moyenne des maximums et minimums quotidiens. La comparaison utilise 1951–1980, une période de référence courante, et les 10 dernières années complètes.',
  credit: 'Températures : ERA5 (service Copernicus concernant le changement climatique) via Open-Meteo, CC BY 4.0.',
  globalLink: 'Les relevés de la température mondiale (en anglais)',
};

export const LOCAL_CLIMATE_MESSAGES: Record<Locale, LocalClimateMessages> = { en, es, pt, de, fr };
