/** Solar cycle 25 tracker (/solar-cycle and twins). Months ("December 2019") and numbers come in already formatted. */
import type { Locale } from '../locales';

export interface SolarCycleMessages {
  path: string;
  metaTitle: string;
  description: string;
  home: string;
  parent: string;
  crumb: string;
  title: string;
  lede: string;
  loading: string;
  unavailable: string;
  compareAria: (cycles: string) => string;
  start: string;
  years: (n: number) => string;
  cycle: (n: number) => string;
  chartAria: string;
  chartCaption: string;
  sumHeading: (month: string | null, n: number) => string;
  pastPeak: (month: string, drop: string) => string;
  atPeak: (month: string) => string;
  maybePeak: (month: string) => string;
  peak: [before: string, after: (month: string) => string];
  latest: (value: string, month: string) => string;
  sinceStart: (years: string) => string;
  flux: (month: string, sfu: number) => string;
  forecast: (n: number, month: string) => string;
  compareHeading: string;
  compareNote: string;
  tableAria: string;
  cols: { cycle: string; began: string; peak: string; toPeak: string; length: string };
  peakIn: (value: string, month: string) => string;
  soFar: string;
  lengthYears: (years: string) => string;
  running: string;
  /** Shown without the live data too (so in the prerendered page): the cycle's key facts, with SIDC as the source. */
  briefHeading: string;
  brief: string;
  briefSource: [before: string, link: string];
  whatHeading: string;
  what1: string;
  what2: string;
  what3: [before: string, sunToday: string, middle: string, aurora: string, after: string];
  credit: (start: string) => string;
}

const en: SolarCycleMessages = {
  path: '/solar-cycle',
  metaTitle: 'Solar cycle 25 tracker: sunspot number and forecast',
  description:
    'This month\u2019s sunspot number, whether solar maximum has passed, Cycle 25 against cycles 21 to 24, radio flux and NOAA\u2019s forecast.',
  home: 'Home',
  parent: 'Aurora and space weather',
  crumb: 'Solar cycle',
  title: 'Solar cycle 25 tracker',
  lede: 'The Sun’s activity rises and falls over about 11 years. Here is this month’s sunspot number, whether solar maximum has passed, how Cycle 25 compares with the cycles before it, and NOAA’s forecast for the years ahead.',
  loading: 'Counting sunspots…',
  unavailable: 'Solar cycle data is unavailable',
  compareAria: (c) => `Smoothed sunspot number by years since each cycle began, for cycles ${c}.`,
  start: 'Start',
  years: (n) => `${n} yr`,
  cycle: (n) => `Cycle ${n}`,
  chartAria: "Monthly sunspot number since 2008 with the smoothed curve and NOAA's prediction.",
  chartCaption:
    'Monthly sunspot number (thin), the 13-month smoothed number that defines the cycle (thick) and NOAA’s forecast with its likely range (dashed and shaded).',
  sumHeading: (mo, n) => (mo ? `Sunspot number for ${mo}: ${n}` : 'Sunspot number'),
  pastPeak: (mo, d) =>
    `Solar maximum is most likely behind us: the smoothed number peaked in ${mo} and has fallen ${d} since. Big storms and auroras stay common for a year or two after the peak.`,
  atPeak: (mo) => `The Sun is at or near solar maximum: the smoothed number is still close to its highest so far (${mo}).`,
  maybePeak: (mo) => `The smoothed number peaked in ${mo} but has barely fallen, so the maximum may not be over yet.`,
  peak: ['Cycle 25’s highest smoothed sunspot number so far: ', (mo) => ` in ${mo}`],
  latest: (v, mo) => `Latest smoothed value: ${v} (${mo}; smoothing needs six months either side, so it lags)`,
  sinceStart: (y) => `${y} years since the cycle began in December 2019`,
  flux: (mo, sfu) => `Solar radio flux (10.7 cm) for ${mo}: ${sfu} sfu, a second measure of activity that tracks the sunspot number`,
  forecast: (n, mo) => `NOAA expects about ${n} by ${mo} as the cycle winds down`,
  compareHeading: 'Cycle 25 against the cycles before it',
  compareNote: 'Each curve starts at its cycle’s minimum, so you can see which cycle was stronger at the same age.',
  tableAria: 'Past solar cycles, scrolls sideways',
  cols: { cycle: 'Cycle', began: 'Began', peak: 'Peak (smoothed)', toPeak: 'Years to peak', length: 'Length' },
  peakIn: (v, mo) => `${v} in ${mo}`,
  soFar: ' (so far)',
  lengthYears: (y) => `${y} years`,
  running: 'running',
  briefHeading: 'Cycle 25 in brief',
  brief:
    'Cycle 25 began at the solar minimum of December 2019. The Royal Observatory of Belgium, which keeps the international sunspot number, puts its maximum in October 2024, at a smoothed sunspot number of 161: stronger than Cycle 24 (116, April 2014) and well above the panel forecast NOAA published in 2019 (about 115). Cycles last about 11 years on average but range from roughly 9 to 14, so the next minimum is expected around the early 2030s. The numbers at the top of this page come from NOAA’s monthly file; the smoothed value always trails the latest month by six months.',
  briefSource: ['Maximum date and value: ', 'SIDC, Royal Observatory of Belgium'],
  whatHeading: 'What the solar cycle is',
  what1:
    'The Sun’s magnetic field gets tangled and flips about every 11 years. Near solar maximum there are many sunspots, more solar flares and more eruptions that can trigger auroras and disturb radio and GPS. Near solar minimum the Sun can go weeks without a spot. Cycles are counted from 1755; Cycle 25 began at the minimum of December 2019.',
  what2:
    'The peak of a cycle is only known for sure months later, once the smoothed number has clearly turned down. Big storms often come in the years just after the peak, so auroras can stay frequent for a while.',
  what3: ['See today’s Sun on ', 'The Sun today', ' and the aurora forecast on ', 'aurora and space weather', '.'],
  credit: (s) =>
    `Data: NOAA SWPC observed solar cycle indices (international sunspot number from SILSO, Royal Observatory of Belgium) and the NOAA prediction. Cycle 25 start from ${s} per NASA and NOAA.`,
};

const es: SolarCycleMessages = {
  path: '/es/ciclo-solar',
  metaTitle: 'Ciclo solar 25: número de manchas solares y previsión',
  description:
    'El número de manchas solares de este mes, si ya pasó el máximo solar, el ciclo 25 frente a los ciclos 21 a 24, el flujo de radio y la previsión de la NOAA.',
  home: 'Inicio',
  parent: 'Auroras',
  crumb: 'Ciclo solar',
  title: 'Seguimiento del ciclo solar 25',
  lede: 'La actividad del Sol sube y baja en ciclos de unos 11 años. Aquí tienes el número de manchas solares de este mes, si ya ha pasado el máximo solar, cómo se compara el ciclo 25 con los anteriores y la previsión de la NOAA para los próximos años.',
  loading: 'Contando manchas solares…',
  unavailable: 'Los datos del ciclo solar no están disponibles',
  compareAria: (c) => `Número de manchas solares suavizado según los años desde el inicio de cada ciclo, para los ciclos ${c}.`,
  start: 'Inicio',
  years: (n) => `${n} años`,
  cycle: (n) => `Ciclo ${n}`,
  chartAria: 'Número mensual de manchas solares desde 2008, con la curva suavizada y la previsión de la NOAA.',
  chartCaption:
    'Número mensual de manchas solares (línea fina), el número suavizado a 13 meses que define el ciclo (línea gruesa) y la previsión de la NOAA con su margen probable (línea discontinua y zona sombreada).',
  sumHeading: (mo, n) => (mo ? `Número de manchas solares de ${mo}: ${n}` : 'Número de manchas solares'),
  pastPeak: (mo, d) =>
    `Lo más probable es que el máximo solar ya haya pasado: el número suavizado alcanzó su pico en ${mo} y desde entonces ha bajado un ${d}. Las grandes tormentas y las auroras siguen siendo frecuentes uno o dos años después del pico.`,
  atPeak: (mo) => `El Sol está en el máximo solar o cerca de él: el número suavizado sigue cerca de su valor más alto hasta ahora (${mo}).`,
  maybePeak: (mo) => `El número suavizado alcanzó su pico en ${mo}, pero apenas ha bajado, así que puede que el máximo aún no haya terminado.`,
  peak: ['El número suavizado más alto del ciclo 25 hasta ahora: ', (mo) => ` en ${mo}`],
  latest: (v, mo) => `Último valor suavizado: ${v} (${mo}; el suavizado necesita seis meses a cada lado, así que va con retraso)`,
  sinceStart: (y) => `${y} años desde que empezó el ciclo, en diciembre de 2019`,
  flux: (mo, sfu) =>
    `Flujo de radio solar (10,7 cm) de ${mo}: ${sfu} sfu, una segunda medida de la actividad que sigue al número de manchas`,
  forecast: (n, mo) => `La NOAA prevé unas ${n} para ${mo}, a medida que el ciclo se apaga`,
  compareHeading: 'El ciclo 25 frente a los anteriores',
  compareNote: 'Cada curva empieza en el mínimo de su ciclo, para que se vea qué ciclo era más fuerte a la misma edad.',
  tableAria: 'Ciclos solares anteriores, se desplaza en horizontal',
  cols: { cycle: 'Ciclo', began: 'Inicio', peak: 'Pico (suavizado)', toPeak: 'Años hasta el pico', length: 'Duración' },
  peakIn: (v, mo) => `${v} en ${mo}`,
  soFar: ' (por ahora)',
  lengthYears: (y) => `${y} años`,
  running: 'en curso',
  briefHeading: 'El ciclo 25 en breve',
  brief:
    'El ciclo 25 empezó en el mínimo solar de diciembre de 2019. El Real Observatorio de Bélgica, que mantiene el número internacional de manchas solares, sitúa su máximo en octubre de 2024, con un número suavizado de 161: más fuerte que el ciclo 24 (116, abril de 2014) y muy por encima de la previsión que el panel de la NOAA publicó en 2019 (unos 115). Los ciclos duran unos 11 años de media, pero van de unos 9 a 14, así que el próximo mínimo se espera hacia principios de la década de 2030. Las cifras de arriba vienen del archivo mensual de la NOAA; el valor suavizado siempre va seis meses por detrás del último mes.',
  briefSource: ['Fecha y valor del máximo: ', 'SIDC, Real Observatorio de Bélgica'],
  whatHeading: 'Qué es el ciclo solar',
  what1:
    'El campo magnético del Sol se enreda y se invierte aproximadamente cada 11 años. Cerca del máximo solar hay muchas manchas, más fulguraciones y más erupciones que pueden provocar auroras y perturbar la radio y el GPS. Cerca del mínimo, el Sol puede pasar semanas sin una sola mancha. Los ciclos se cuentan desde 1755; el ciclo 25 empezó en el mínimo de diciembre de 2019.',
  what2:
    'El pico de un ciclo solo se conoce con seguridad meses después, cuando el número suavizado ya ha empezado a bajar claramente. Las grandes tormentas suelen llegar en los años justo después del pico, así que las auroras pueden seguir siendo frecuentes durante un tiempo.',
  what3: ['Mira el Sol de hoy en ', 'El Sol hoy', ' y la previsión de auroras en ', 'auroras y clima espacial', '.'],
  credit: (s) =>
    `Datos: índices observados del ciclo solar del NOAA SWPC (número internacional de manchas solares del SILSO, Real Observatorio de Bélgica) y la previsión de la NOAA. Inicio del ciclo 25 en ${s}, según la NASA y la NOAA.`,
};

const pt: SolarCycleMessages = {
  path: '/pt/ciclo-solar',
  metaTitle: 'Ciclo solar 25: número de manchas solares e previsão',
  description:
    'O número de manchas solares deste mês, se o máximo solar já passou, o ciclo 25 comparado aos ciclos 21 a 24, o fluxo de rádio e a previsão da NOAA.',
  home: 'Início',
  parent: 'Auroras',
  crumb: 'Ciclo solar',
  title: 'Acompanhamento do ciclo solar 25',
  lede: 'A atividade do Sol sobe e desce em ciclos de cerca de 11 anos. Aqui estão o número de manchas solares deste mês, se o máximo solar já passou, como o ciclo 25 se compara aos anteriores e a previsão da NOAA para os próximos anos.',
  loading: 'Contando manchas solares…',
  unavailable: 'Os dados do ciclo solar não estão disponíveis',
  compareAria: (c) => `Número suavizado de manchas solares por anos desde o início de cada ciclo, para os ciclos ${c}.`,
  start: 'Início',
  years: (n) => `${n} anos`,
  cycle: (n) => `Ciclo ${n}`,
  chartAria: 'Número mensal de manchas solares desde 2008, com a curva suavizada e a previsão da NOAA.',
  chartCaption:
    'Número mensal de manchas solares (linha fina), o número suavizado de 13 meses que define o ciclo (linha grossa) e a previsão da NOAA com sua faixa provável (linha tracejada e área sombreada).',
  sumHeading: (mo, n) => (mo ? `Número de manchas solares (${mo}): ${n}` : 'Número de manchas solares'),
  pastPeak: (mo, d) =>
    `O máximo solar muito provavelmente já passou: o número suavizado atingiu o pico em ${mo} e caiu ${d} desde então. Grandes tempestades e auroras continuam comuns por um ou dois anos depois do pico.`,
  atPeak: (mo) => `O Sol está no máximo solar ou perto dele: o número suavizado continua perto do seu valor mais alto até agora (${mo}).`,
  maybePeak: (mo) => `O número suavizado atingiu o pico em ${mo}, mas quase não caiu, então o máximo talvez ainda não tenha acabado.`,
  peak: ['O maior número suavizado do ciclo 25 até agora: ', (mo) => ` em ${mo}`],
  latest: (v, mo) => `Último valor suavizado: ${v} (${mo}; a suavização precisa de seis meses de cada lado, por isso fica atrasada)`,
  sinceStart: (y) => `${y} anos desde o início do ciclo, em dezembro de 2019`,
  flux: (mo, sfu) =>
    `Fluxo de rádio solar (10,7 cm) em ${mo}: ${sfu} sfu, uma segunda medida da atividade que acompanha o número de manchas`,
  forecast: (n, mo) => `A NOAA prevê cerca de ${n} em ${mo}, à medida que o ciclo perde força`,
  compareHeading: 'O ciclo 25 comparado aos anteriores',
  compareNote: 'Cada curva começa no mínimo do seu ciclo, para mostrar qual ciclo era mais forte na mesma idade.',
  tableAria: 'Ciclos solares anteriores, rola para o lado',
  cols: { cycle: 'Ciclo', began: 'Início', peak: 'Pico (suavizado)', toPeak: 'Anos até o pico', length: 'Duração' },
  peakIn: (v, mo) => `${v} em ${mo}`,
  soFar: ' (até agora)',
  lengthYears: (y) => `${y} anos`,
  running: 'em andamento',
  briefHeading: 'O ciclo 25 em resumo',
  brief:
    'O ciclo 25 começou no mínimo solar de dezembro de 2019. O Observatório Real da Bélgica, que mantém o número internacional de manchas solares, situa o máximo em outubro de 2024, com número suavizado de 161: mais forte que o ciclo 24 (116, abril de 2014) e bem acima da previsão que o painel da NOAA publicou em 2019 (cerca de 115). Os ciclos duram cerca de 11 anos em média, mas variam de uns 9 a 14, então o próximo mínimo é esperado para o início da década de 2030. Os números no alto desta página vêm do arquivo mensal da NOAA; o valor suavizado sempre fica seis meses atrás do último mês.',
  briefSource: ['Data e valor do máximo: ', 'SIDC, Observatório Real da Bélgica'],
  whatHeading: 'O que é o ciclo solar',
  what1:
    'O campo magnético do Sol se embaraça e se inverte mais ou menos a cada 11 anos. Perto do máximo solar há muitas manchas, mais explosões solares e mais erupções que podem provocar auroras e atrapalhar o rádio e o GPS. Perto do mínimo, o Sol pode passar semanas sem nenhuma mancha. Os ciclos são contados desde 1755; o ciclo 25 começou no mínimo de dezembro de 2019.',
  what2:
    'O pico de um ciclo só é conhecido com certeza meses depois, quando o número suavizado já caiu claramente. Grandes tempestades costumam vir nos anos logo depois do pico, então as auroras podem continuar frequentes por um tempo.',
  what3: ['Veja o Sol de hoje em ', 'O Sol hoje', ' e a previsão de auroras em ', 'auroras e clima espacial', '.'],
  credit: (s) =>
    `Dados: índices observados do ciclo solar do NOAA SWPC (número internacional de manchas solares do SILSO, Observatório Real da Bélgica) e a previsão da NOAA. Início do ciclo 25 em ${s}, segundo a NASA e a NOAA.`,
};

const de: SolarCycleMessages = {
  path: '/de/sonnenzyklus',
  metaTitle: 'Sonnenzyklus 25: Sonnenflecken-Relativzahl und Prognose',
  description:
    'Die Sonnenfleckenzahl dieses Monats, ob das Sonnenmaximum vorbei ist, Zyklus 25 im Vergleich zu den Zyklen 21 bis 24, Radiofluss und die Prognose der NOAA.',
  home: 'Startseite',
  parent: 'Polarlicht',
  crumb: 'Sonnenzyklus',
  title: 'Sonnenzyklus 25 im Überblick',
  lede: 'Die Aktivität der Sonne steigt und fällt in etwa 11 Jahren. Hier finden Sie die Sonnenfleckenzahl dieses Monats, ob das Sonnenmaximum vorbei ist, wie Zyklus 25 im Vergleich zu früheren Zyklen abschneidet und die Prognose der NOAA für die kommenden Jahre.',
  loading: 'Sonnenflecken werden gezählt…',
  unavailable: 'Die Daten zum Sonnenzyklus sind nicht verfügbar',
  compareAria: (c) => `Geglättete Sonnenfleckenzahl nach Jahren seit Beginn des jeweiligen Zyklus, für die Zyklen ${c}.`,
  start: 'Beginn',
  years: (n) => `${n} J.`,
  cycle: (n) => `Zyklus ${n}`,
  chartAria: 'Monatliche Sonnenfleckenzahl seit 2008 mit der geglätteten Kurve und der Prognose der NOAA.',
  chartCaption:
    'Monatliche Sonnenfleckenzahl (dünn), die über 13 Monate geglättete Zahl, die den Zyklus bestimmt (dick), und die Prognose der NOAA mit ihrem wahrscheinlichen Bereich (gestrichelt und schattiert).',
  sumHeading: (mo, n) => (mo ? `Sonnenfleckenzahl im ${mo}: ${n}` : 'Sonnenfleckenzahl'),
  pastPeak: (mo, d) =>
    `Das Sonnenmaximum liegt sehr wahrscheinlich hinter uns: Die geglättete Zahl erreichte im ${mo} ihren Höchstwert und ist seitdem um ${d} gesunken. Starke Stürme und Polarlichter bleiben noch ein bis zwei Jahre nach dem Maximum häufig.`,
  atPeak: (mo) => `Die Sonne ist im oder nahe am Sonnenmaximum: Die geglättete Zahl liegt noch nahe ihrem bisherigen Höchstwert (${mo}).`,
  maybePeak: (mo) => `Die geglättete Zahl erreichte im ${mo} ihren Höchstwert, ist aber kaum gesunken; das Maximum ist also vielleicht noch nicht vorbei.`,
  peak: ['Höchste geglättete Sonnenfleckenzahl von Zyklus 25 bisher: ', (mo) => ` im ${mo}`],
  latest: (v, mo) => `Neuester geglätteter Wert: ${v} (${mo}; die Glättung braucht sechs Monate auf jeder Seite und hinkt deshalb hinterher)`,
  sinceStart: (y) => `${y} Jahre seit Beginn des Zyklus im Dezember 2019`,
  flux: (mo, sfu) =>
    `Solarer Radiofluss (10,7 cm) im ${mo}: ${sfu} sfu, ein zweites Maß der Aktivität, das der Sonnenfleckenzahl folgt`,
  forecast: (n, mo) => `Die NOAA erwartet etwa ${n} bis ${mo}, wenn der Zyklus ausklingt`,
  compareHeading: 'Zyklus 25 im Vergleich zu früheren Zyklen',
  compareNote: 'Jede Kurve beginnt im Minimum ihres Zyklus, so sieht man, welcher Zyklus im gleichen Alter stärker war.',
  tableAria: 'Frühere Sonnenzyklen, seitlich scrollbar',
  cols: { cycle: 'Zyklus', began: 'Beginn', peak: 'Maximum (geglättet)', toPeak: 'Jahre bis zum Maximum', length: 'Dauer' },
  peakIn: (v, mo) => `${v} im ${mo}`,
  soFar: ' (bisher)',
  lengthYears: (y) => `${y} Jahre`,
  running: 'läuft noch',
  briefHeading: 'Zyklus 25 in Kürze',
  brief:
    'Zyklus 25 begann mit dem Sonnenminimum im Dezember 2019. Die Königliche Sternwarte von Belgien, die die internationale Sonnenfleckenzahl führt, legt sein Maximum auf Oktober 2024, mit einer geglätteten Sonnenfleckenzahl von 161: stärker als Zyklus 24 (116, April 2014) und deutlich über der Prognose, die das Expertengremium der NOAA 2019 veröffentlichte (etwa 115). Zyklen dauern im Mittel etwa 11 Jahre, aber zwischen rund 9 und 14, daher wird das nächste Minimum Anfang der 2030er-Jahre erwartet. Die Zahlen oben auf dieser Seite stammen aus der Monatsdatei der NOAA; der geglättete Wert liegt immer sechs Monate hinter dem letzten Monat.',
  briefSource: ['Datum und Wert des Maximums: ', 'SIDC, Königliche Sternwarte von Belgien'],
  whatHeading: 'Was der Sonnenzyklus ist',
  what1:
    'Das Magnetfeld der Sonne verdreht sich und polt sich etwa alle 11 Jahre um. Nahe dem Sonnenmaximum gibt es viele Sonnenflecken, mehr Flares und mehr Ausbrüche, die Polarlichter auslösen und Funk und GPS stören können. Nahe dem Minimum kann die Sonne wochenlang fleckenlos sein. Die Zyklen werden seit 1755 gezählt; Zyklus 25 begann mit dem Minimum im Dezember 2019.',
  what2:
    'Das Maximum eines Zyklus steht erst Monate später sicher fest, wenn die geglättete Zahl deutlich gesunken ist. Starke Stürme kommen oft in den Jahren kurz nach dem Maximum, Polarlichter können also noch eine Weile häufig bleiben.',
  what3: ['Die Sonne heute sehen Sie unter ', 'Die Sonne heute', ', die Polarlicht-Vorhersage unter ', 'Polarlicht und Weltraumwetter', '.'],
  credit: (s) =>
    `Daten: beobachtete Sonnenzyklus-Indizes des NOAA SWPC (internationale Sonnenfleckenzahl von SILSO, Königliche Sternwarte von Belgien) und die Prognose der NOAA. Beginn von Zyklus 25 im ${s} laut NASA und NOAA.`,
};

const fr: SolarCycleMessages = {
  path: '/fr/cycle-solaire',
  metaTitle: 'Cycle solaire 25 : nombre de taches solaires et prévision',
  description:
    'Le nombre de taches solaires du mois, si le maximum solaire est passé, le cycle 25 comparé aux cycles 21 à 24, le flux radio et la prévision de la NOAA.',
  home: 'Accueil',
  parent: 'Aurores',
  crumb: 'Cycle solaire',
  title: 'Suivi du cycle solaire 25',
  lede: 'L’activité du Soleil monte et descend sur environ 11 ans. Voici le nombre de taches solaires du mois, si le maximum solaire est passé, comment le cycle 25 se compare aux précédents et la prévision de la NOAA pour les années à venir.',
  loading: 'Comptage des taches solaires…',
  unavailable: 'Les données du cycle solaire ne sont pas disponibles',
  compareAria: (c) => `Nombre de taches solaires lissé selon les années écoulées depuis le début de chaque cycle, pour les cycles ${c}.`,
  start: 'Début',
  years: (n) => `${n} ans`,
  cycle: (n) => `Cycle ${n}`,
  chartAria: 'Nombre mensuel de taches solaires depuis 2008, avec la courbe lissée et la prévision de la NOAA.',
  chartCaption:
    'Nombre mensuel de taches solaires (trait fin), le nombre lissé sur 13 mois qui définit le cycle (trait épais) et la prévision de la NOAA avec sa fourchette probable (pointillés et zone ombrée).',
  sumHeading: (mo, n) => (mo ? `Nombre de taches solaires (${mo}) : ${n}` : 'Nombre de taches solaires'),
  pastPeak: (mo, d) =>
    `Le maximum solaire est très probablement derrière nous : le nombre lissé a culminé en ${mo} et a baissé de ${d} depuis. Les grosses tempêtes et les aurores restent fréquentes un an ou deux après le pic.`,
  atPeak: (mo) => `Le Soleil est au maximum solaire ou tout près : le nombre lissé reste proche de son plus haut niveau atteint jusqu’ici (${mo}).`,
  maybePeak: (mo) => `Le nombre lissé a culminé en ${mo} mais a à peine baissé : le maximum n’est peut-être pas encore terminé.`,
  peak: ['Nombre lissé le plus élevé du cycle 25 à ce jour : ', (mo) => ` en ${mo}`],
  latest: (v, mo) => `Dernière valeur lissée : ${v} (${mo} ; le lissage demande six mois de chaque côté, d’où un décalage)`,
  sinceStart: (y) => `${y} ans depuis le début du cycle, en décembre 2019`,
  flux: (mo, sfu) =>
    `Flux radio solaire (10,7 cm) en ${mo} : ${sfu} sfu, une deuxième mesure de l’activité qui suit le nombre de taches`,
  forecast: (n, mo) => `La NOAA prévoit environ ${n} d’ici ${mo}, à mesure que le cycle s’achève`,
  compareHeading: 'Le cycle 25 face aux cycles précédents',
  compareNote: 'Chaque courbe part du minimum de son cycle : on voit ainsi quel cycle était le plus fort au même âge.',
  tableAria: 'Cycles solaires précédents, défilement horizontal',
  cols: { cycle: 'Cycle', began: 'Début', peak: 'Pic (lissé)', toPeak: 'Années jusqu’au pic', length: 'Durée' },
  peakIn: (v, mo) => `${v} en ${mo}`,
  soFar: ' (pour l’instant)',
  lengthYears: (y) => `${y} ans`,
  running: 'en cours',
  briefHeading: 'Le cycle 25 en bref',
  brief:
    'Le cycle 25 a commencé au minimum solaire de décembre 2019. L’Observatoire royal de Belgique, qui tient le nombre international de taches solaires, place son maximum en octobre 2024, avec un nombre lissé de 161 : plus fort que le cycle 24 (116, avril 2014) et bien au-dessus de la prévision publiée en 2019 par le panel de la NOAA (environ 115). Les cycles durent environ 11 ans en moyenne, mais de 9 à 14 ans à peu près, si bien que le prochain minimum est attendu vers le début des années 2030. Les chiffres en haut de cette page viennent du fichier mensuel de la NOAA ; la valeur lissée a toujours six mois de retard sur le dernier mois.',
  briefSource: ['Date et valeur du maximum : ', 'SIDC, Observatoire royal de Belgique'],
  whatHeading: 'Qu’est-ce que le cycle solaire ?',
  what1:
    'Le champ magnétique du Soleil s’emmêle et s’inverse environ tous les 11 ans. Près du maximum solaire, il y a beaucoup de taches, davantage d’éruptions et d’éjections qui peuvent déclencher des aurores et perturber la radio et le GPS. Près du minimum, le Soleil peut rester des semaines sans une seule tache. Les cycles sont comptés depuis 1755 ; le cycle 25 a commencé au minimum de décembre 2019.',
  what2:
    'Le pic d’un cycle n’est connu avec certitude que des mois plus tard, une fois que le nombre lissé a nettement baissé. Les grosses tempêtes arrivent souvent dans les années qui suivent le pic : les aurores peuvent donc rester fréquentes un moment.',
  what3: ['Voyez le Soleil du jour sur ', 'Le Soleil aujourd’hui', ' et la prévision des aurores sur ', 'aurores et météo spatiale', '.'],
  credit: (s) =>
    `Données : indices observés du cycle solaire du NOAA SWPC (nombre international de taches solaires du SILSO, Observatoire royal de Belgique) et prévision de la NOAA. Début du cycle 25 en ${s}, selon la NASA et la NOAA.`,
};

export const SOLAR_CYCLE_MESSAGES: Record<Locale, SolarCycleMessages> = { en, es, pt, de, fr };
