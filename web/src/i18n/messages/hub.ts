/**
 * Home page and eclipse list for languages that have no hand-written pages (Portuguese, German, French).
 * Notes are hand-checked against the site's own eclipse calculation (coverage = share of the Sun's disc covered).
 */
// translation batches
import { T14_CARDS } from '../batches/t14';
import { T13_CARDS } from '../batches/t13';
import { T08_HUB } from '../batches/t08Nav';
import { MONTH_MESSAGES } from './month';
import { T12_CARDS } from '../batches/t12';
import { T09_HUB } from '../batches/t09';
import { T10_HUB } from '../batches/t10';
import { T11_HOME } from '../batches/t11';
import { T07_HOME } from '../batches/t07';
import { T06_HUB } from '../batches/t06';
import { T04_HUB } from '../batches/t04';
import { T02_HUB } from '../batches/t02';
import { T05_HUB } from '../batches/t05';
import { T03_HUB } from '../batches/t03';
import { T01_HOME } from '../batches/t01';

type HubLocale = 'pt' | 'de' | 'fr';
/** This month's page; the build runs at least monthly, so the link stays inside the prerendered months. */
const thisMonth = (l: HubLocale) => `${MONTH_MESSAGES[l].base}/${new Date().toISOString().slice(0, 7)}`;

const pt = {
  homeTitle: 'A Terra e o espaço, ao vivo',
  pagesHeading: 'Todas as páginas',
  homeLede: 'Terremotos, a Lua, eclipses, chuvas de meteoros e auroras com dados oficiais e cálculos próprios, explicados em português.',
  pages: [
    {
      to: '/pt/terremotos',
      title: 'Terremotos hoje',
      text: 'Os terremotos de magnitude 4,5 ou mais no mundo nas últimas 24 horas e nos últimos 7 dias, ao vivo.',
    },
    {
      to: '/pt/fases-da-lua',
      title: 'Fase da Lua e luas cheias',
      text: 'Como está a Lua hoje e as datas das próximas luas cheias, com superluas e eclipses.',
    },
    {
      to: '/pt/fase-da-lua-hoje',
      title: 'Fase da lua hoje',
      text: 'Como a Lua aparece esta noite, quando nasce e se põe e quando é a próxima lua cheia.',
    },
    {
      to: '/pt/tabua-de-mares',
      title: 'Tábua de marés',
      text: 'Marés altas e baixas estimadas para três dias em qualquer litoral do mundo.',
    },
    {
      to: '/pt/qualidade-do-ar',
      title: 'Qualidade do ar',
      text: 'O índice de qualidade do ar agora e nos próximos quatro dias em qualquer lugar do mundo.',
    },
    {
      to: '/pt/previsao-do-tempo',
      title: 'Previsão do tempo',
      text: 'O tempo agora, hora a hora e para os próximos 7 dias em qualquer lugar do mundo.',
    },
    {
      to: '/pt/melhor-epoca-para-viajar',
      title: 'Melhor época para viajar',
      text: 'Os meses com o tempo mais agradável em qualquer lugar, com as médias de cada mês.',
    },
    {
      to: '/pt/chance-de-neve-no-natal',
      title: 'Neve no Natal?',
      text: 'Quantas vezes houve neve no chão no Natal, ou em qualquer data, nos últimos 30 anos.',
    },
    {
      to: '/pt/previsao-arco-iris',
      title: 'Previsão de arco-íris',
      text: 'As horas desta semana em que um arco-íris é possível, e para onde olhar.',
    },
    {
      to: '/pt/distancia-do-trovao',
      title: 'A que distância está a tempestade?',
      text: 'Cronometre do relâmpago ao trovão e saiba a que distância o raio caiu.',
    },
    {
      to: '/pt/sensacao-termica',
      title: 'Sensação térmica',
      text: 'Calcule o resfriamento pelo vento e o índice de calor, com alertas de congelamento e de calor.',
    },
    {
      to: '/pt/secar-roupa-no-varal',
      title: 'Previsão para secar roupa',
      text: 'Se hoje é dia de estender roupa no varal, e as melhores horas sem chuva.',
    },
    {
      to: '/pt/temperatura-do-mar',
      title: 'Temperatura do mar',
      text: 'Qual a temperatura da água hoje em qualquer litoral, e as ondas da semana.',
    },
    {
      to: '/pt/que-luz-e-essa-no-ceu',
      title: 'Que luz é essa no céu?',
      text: 'Planeta, estrela ou satélite: o que há de mais brilhante acima do seu horizonte agora, e para onde olhar.',
    },
    {
      to: '/pt/nascer-e-por-da-lua',
      title: 'Nascer e pôr da Lua',
      text: 'A que horas a Lua nasce e se põe em cada dia do mês, e em que ponto do horizonte.',
    },
    {
      to: '/pt/calendario-lunar',
      title: 'Calendário lunar',
      text: 'A fase da Lua em cada dia do mês, com os horários exatos das quatro fases principais.',
    },
    {
      to: '/pt/previsao-por-do-sol',
      title: 'Previsão do pôr do sol',
      text: 'Se as nuvens devem se acender em cores no pôr do sol, nas próximas sete tardes.',
    },
    {
      to: '/pt/risco-desastres-naturais',
      title: 'Risco de desastres naturais',
      text: 'Como o risco de terremotos, enchentes, tornados e mais 15 ameaças num lugar dos EUA se compara ao resto do país.',
    },
    {
      to: '/pt/mudanca-climatica-local',
      title: 'Como mudou o meu clima',
      text: 'Quanto o seu lugar esquentou desde 1950, ano a ano, e como mudaram os dias de calor e de geada.',
    },
    {
      to: '/pt/polen',
      title: 'Previsão de pólen',
      text: 'O pólen de árvores, gramíneas e ervas previsto para os próximos quatro dias, na Europa.',
    },
    {
      to: '/pt/horario-de-verao',
      title: 'Horário de verão',
      text: 'Quando os relógios adiantam e atrasam em cada país, este ano e no próximo.',
    },
    {
      to: '/pt/geadas',
      title: 'Datas de geada',
      text: 'Quando costumam ocorrer a primeira e a última geada do ano onde você está, com 30 anos de dados.',
    },
    {
      to: '/pt/eclipse-2027',
      title: 'Eclipse total de 2027',
      text: 'O eclipse de 2 de agosto de 2027: onde ver, quanto dura a totalidade e as chances de céu limpo.',
    },
    {
      to: '/pt/constelacoes',
      title: 'Constelações',
      text: 'As 88 constelações: quando ver cada uma, suas estrelas mais brilhantes e um mapa de cada desenho.',
    },
    { to: '/pt/cidades', title: 'Cidades', text: 'Nascer e pôr do sol, a Lua e os próximos eclipses em 989 cidades do mundo.' },
    {
      to: thisMonth('pt'),
      title: 'Este mês na Terra e no céu',
      text: 'Fases da Lua, chuvas de meteoros e eclipses do mês, com os terremotos mais fortes e a temperatura do planeta.',
    },
    {
      to: '/pt/eclipses',
      title: 'Próximos eclipses',
      text: 'Todos os eclipses do Sol e da Lua dos próximos cinco anos, com horários para cidades do Brasil e para a sua localização.',
    },
    {
      to: '/pt/chuvas-de-meteoros',
      title: 'Chuvas de meteoros',
      text: 'Quando cada chuva de meteoros atinge o máximo e a que horas olhar de onde você está.',
    },
    {
      to: '/pt/nascer-e-por-do-sol',
      title: 'Nascer e pôr do sol',
      text: 'Os horários do nascer e do pôr do sol e a duração do dia para cada dia do mês na sua cidade.',
    },
    { to: '/pt/auroras', title: 'Auroras', text: 'A chance de ver uma aurora esta noite e como está o campo magnético da Terra.' },
    // translation batches
    ...T14_CARDS.pt,
    ...T13_CARDS.pt,
    ...T12_CARDS.pt,
    ...T09_HUB.pt,
    ...T10_HUB.pt,
    ...T08_HUB.pt,
    ...T11_HOME.pt,
    ...T07_HOME.pt,
    ...T06_HUB.pt,
    ...T04_HUB.pt,
    ...T02_HUB.pt,
    ...T05_HUB.pt,
    ...T03_HUB.pt,
    ...T01_HOME('pt'),
  ],
  listTitle: 'Próximos eclipses do Sol e da Lua',
  listLede:
    'Todos os eclipses dos próximos cinco anos, com a data e o horário do máximo e uma página para cada um com o mapa e os horários para a sua cidade.',
  peakAt: (date: string, time: string) => `${date}, máximo às ${time}`,
  notes: {
    '2027-02-06':
      'Cai no sábado de Carnaval. A faixa do anel de fogo cruza o sul do Chile e da Argentina e o litoral do Uruguai, e toca o extremo sul do Brasil. No resto do país o eclipse é parcial: cerca de 84% do Sol coberto no Rio de Janeiro, 78% em São Paulo e 83% em Porto Alegre.',
    '2027-08-02':
      'O eclipse total mais longo do século em terra firme, sobre o sul da Espanha, o norte da África e o Egito. Não é visível do Brasil.',
  } as Record<string, string>,
  safetyHeading: 'Como observar um eclipse com segurança',
  safety: [
    'Nunca olhe diretamente para o Sol, nem com óculos de sol comuns, binóculos ou o celular: até uma borda fina de Sol pode danificar a visão. Use óculos de eclipse que atendam à norma ISO 12312-2 ou projete a imagem por um furinho. Só durante os minutos de totalidade de um eclipse total é seguro olhar sem proteção, e é preciso colocá-la de volta assim que o Sol reaparece.',
    'Eclipses da Lua podem ser vistos sem nenhuma proteção, de toda a metade da Terra onde é noite.',
  ],
  credit: 'Cálculos astronômicos próprios com a biblioteca Astronomy Engine, conferidos com as tabelas da NASA.',
};

export type HubMessages = typeof pt;

const de: HubMessages = {
  homeTitle: 'Erde und Weltraum, live',
  pagesHeading: 'Alle Seiten',
  homeLede:
    'Erdbeben, Mond, Finsternisse, Sternschnuppen und Polarlicht, mit amtlichen Daten und eigenen Berechnungen, auf Deutsch erklärt.',
  pages: [
    {
      to: '/de/erdbeben',
      title: 'Erdbeben heute',
      text: 'Alle Erdbeben der Stärke 4,5 oder mehr weltweit in den letzten 24 Stunden und 7 Tagen, laufend aktualisiert.',
    },
    {
      to: '/de/mondphasen',
      title: 'Mondphase und Vollmonde',
      text: 'Wie der Mond heute aussieht und wann die nächsten Vollmonde sind, mit Supermonden und Finsternissen.',
    },
    {
      to: '/de/mondphase-heute',
      title: 'Mondphase heute',
      text: 'Wie der Mond heute Nacht aussieht, wann er auf- und untergeht und wann der nächste Vollmond ist.',
    },
    {
      to: '/de/gezeiten',
      title: 'Gezeiten',
      text: 'Geschätztes Hoch- und Niedrigwasser für drei Tage an jeder Küste der Welt.',
    },
    {
      to: '/de/luftqualitaet',
      title: 'Luftqualität',
      text: 'Der Luftqualitätsindex jetzt und für die nächsten vier Tage an jedem Ort der Welt.',
    },
    {
      to: '/de/wetter',
      title: 'Wetter',
      text: 'Das Wetter jetzt, stündlich und für die nächsten 7 Tage an jedem Ort der Welt.',
    },
    {
      to: '/de/beste-reisezeit',
      title: 'Beste Reisezeit',
      text: 'Die Monate mit dem angenehmsten Wetter an jedem Ort, mit den Mittelwerten jedes Monats.',
    },
    {
      to: '/de/weisse-weihnachten-wahrscheinlichkeit',
      title: 'Weiße Weihnachten?',
      text: 'Wie oft in den letzten 30 Jahren an Weihnachten, oder an jedem anderen Tag, Schnee lag.',
    },
    {
      to: '/de/regenbogen-vorhersage',
      title: 'Regenbogen-Vorhersage',
      text: 'Die Stunden dieser Woche, in denen ein Regenbogen möglich ist, und wohin Sie schauen müssen.',
    },
    {
      to: '/de/gewitter-entfernung',
      title: 'Wie weit ist das Gewitter?',
      text: 'Stoppen Sie die Zeit von Blitz bis Donner und erfahren Sie, wie weit der Einschlag entfernt war.',
    },
    {
      to: '/de/gefuehlte-temperatur',
      title: 'Gefühlte Temperatur',
      text: 'Windchill und Hitzeindex berechnen, mit Hinweisen zu Erfrierung und Hitze.',
    },
    {
      to: '/de/waesche-trocknen-wetter',
      title: 'Wäschetrocken-Wetter',
      text: 'Ob die Wäsche heute raus kann, und die besten trockenen Stunden.',
    },
    {
      to: '/de/wassertemperatur-meer',
      title: 'Wassertemperatur im Meer',
      text: 'Wie warm das Meer heute an jeder Küste ist, und die Wellen der Woche.',
    },
    {
      to: '/de/was-ist-das-licht-am-himmel',
      title: 'Was ist das Licht am Himmel?',
      text: 'Planet, Stern oder Satellit: das Hellste über Ihrem Horizont, und wohin Sie schauen müssen.',
    },
    {
      to: '/de/mondaufgang',
      title: 'Mondaufgang und Monduntergang',
      text: 'Wann der Mond an jedem Tag des Monats auf- und untergeht, und wo am Horizont.',
    },
    {
      to: '/de/mondkalender',
      title: 'Mondkalender',
      text: 'Die Mondphase an jedem Tag des Monats, mit den genauen Zeiten der vier Hauptphasen.',
    },
    {
      to: '/de/sonnenuntergang-vorhersage',
      title: 'Sonnenuntergang-Vorhersage',
      text: 'Ob die Wolken beim Sonnenuntergang in Farbe aufleuchten, für die nächsten sieben Abende.',
    },
    {
      to: '/de/naturgefahren-usa',
      title: 'Naturgefahren in den USA',
      text: 'Wie das Risiko durch Erdbeben, Hochwasser, Tornados und 15 weitere Gefahren an einem Ort in den USA im Landesvergleich dasteht.',
    },
    {
      to: '/de/klimawandel-vor-ort',
      title: 'Klimawandel vor Ort',
      text: 'Wie viel wärmer Ihr Ort seit 1950 geworden ist, Jahr für Jahr, und wie sich heiße Tage und Frosttage verändert haben.',
    },
    { to: '/de/pollenflug', title: 'Pollenflug', text: 'Baum-, Gräser- und Kräuterpollen für die nächsten vier Tage, überall in Europa.' },
    {
      to: '/de/zeitumstellung',
      title: 'Zeitumstellung',
      text: 'Wann die Uhren in jedem Land vor- und zurückgestellt werden, dieses und nächstes Jahr.',
    },
    {
      to: '/de/frosttermine',
      title: 'Frosttermine',
      text: 'Wann bei Ihnen meist der letzte Frühjahrs- und der erste Herbstfrost kommt, aus 30 Jahren Daten.',
    },
    {
      to: '/de/sonnenfinsternis-2027',
      title: 'Sonnenfinsternis 2027',
      text: 'Die totale Finsternis am 2. August 2027: wo man sie sieht, wie lange sie dauert und wie oft es dort klar ist.',
    },
    {
      to: '/de/sternbilder',
      title: 'Sternbilder',
      text: 'Alle 88 Sternbilder: wann man sie sieht, ihre hellsten Sterne und eine Karte jeder Figur.',
    },
    {
      to: '/de/staedte',
      title: 'Städte',
      text: 'Sonnenaufgang, Sonnenuntergang, Mond und die nächsten Finsternisse für 989 Städte weltweit.',
    },
    {
      to: thisMonth('de'),
      title: 'Dieser Monat auf der Erde und am Himmel',
      text: 'Mondphasen, Sternschnuppen und Finsternisse des Monats, dazu die stärksten Erdbeben und die globale Temperatur.',
    },
    {
      to: '/de/finsternisse',
      title: 'Kommende Finsternisse',
      text: 'Alle Sonnen- und Mondfinsternisse der nächsten fünf Jahre, mit Uhrzeiten für deutschsprachige Städte und für Ihren Ort.',
    },
    {
      to: '/de/sternschnuppen',
      title: 'Sternschnuppen',
      text: 'Wann die großen Meteorströme ihr Maximum erreichen und wann Sie am besten schauen.',
    },
    {
      to: '/de/sonnenaufgang',
      title: 'Sonnenaufgang und -untergang',
      text: 'Sonnenauf- und -untergang und Tageslänge für jeden Tag des Monats an Ihrem Ort.',
    },
    {
      to: '/de/polarlicht',
      title: 'Polarlicht',
      text: 'Wie wahrscheinlich heute Nacht Polarlicht an Ihrem Ort ist und wie unruhig das Erdmagnetfeld ist.',
    },
    // translation batches
    ...T14_CARDS.de,
    ...T13_CARDS.de,
    ...T12_CARDS.de,
    ...T09_HUB.de,
    ...T10_HUB.de,
    ...T08_HUB.de,
    ...T11_HOME.de,
    ...T07_HOME.de,
    ...T06_HUB.de,
    ...T04_HUB.de,
    ...T02_HUB.de,
    ...T05_HUB.de,
    ...T03_HUB.de,
    ...T01_HOME('de'),
  ],
  listTitle: 'Kommende Sonnen- und Mondfinsternisse',
  listLede:
    'Alle Finsternisse der nächsten fünf Jahre mit Datum und Zeitpunkt des Maximums, und zu jeder eine Seite mit Karte und Uhrzeiten für Ihre Stadt.',
  peakAt: (date, time) => `${date}, Maximum um ${time}`,
  notes: {
    '2027-08-02':
      'Die längste totale Sonnenfinsternis des Jahrhunderts über Land, mit Totalität über Südspanien, Nordafrika und Ägypten. Im deutschsprachigen Raum partiell: In Berlin ist etwa 34 % der Sonnenscheibe bedeckt, in München 50 %, in Wien 47 % und in Zürich 55 %.',
  },
  safetyHeading: 'Eine Finsternis sicher beobachten',
  safety: [
    'Schauen Sie nie direkt in die Sonne, auch nicht mit normaler Sonnenbrille, Fernglas oder Handy: Schon ein schmaler Rand der Sonne kann die Augen schädigen. Nutzen Sie eine Finsternisbrille nach der Norm ISO 12312-2 oder projizieren Sie das Bild durch ein kleines Loch. Nur während der Minuten der Totalität einer totalen Finsternis darf man ohne Schutz hinsehen, und sobald die Sonne zurückkehrt, muss der Schutz wieder aufgesetzt werden.',
    'Mondfinsternisse kann man ohne jeden Schutz beobachten, von der ganzen Erdhälfte aus, auf der es Nacht ist.',
  ],
  credit: 'Eigene astronomische Berechnungen mit der Bibliothek Astronomy Engine, abgeglichen mit den Tabellen der NASA.',
};

const fr: HubMessages = {
  homeTitle: 'La Terre et l’espace, en direct',
  pagesHeading: 'Toutes les pages',
  homeLede:
    'Séismes, Lune, éclipses, étoiles filantes et aurores, avec des données officielles et nos propres calculs, expliqués en français.',
  pages: [
    {
      to: '/fr/seismes',
      title: 'Séismes aujourd’hui',
      text: 'Tous les séismes de magnitude 4,5 ou plus dans le monde ces dernières 24 heures et ces 7 derniers jours, en direct.',
    },
    {
      to: '/fr/phases-de-la-lune',
      title: 'Phase de la Lune et pleines lunes',
      text: 'L’aspect de la Lune aujourd’hui et les dates des prochaines pleines lunes, avec super-lunes et éclipses.',
    },
    {
      to: '/fr/phase-de-la-lune-aujourdhui',
      title: 'Phase de la lune aujourd’hui',
      text: 'La Lune ce soir, son lever et son coucher, et la date de la prochaine pleine lune.',
    },
    {
      to: '/fr/horaires-des-marees',
      title: 'Horaires des marées',
      text: 'Pleines et basses mers estimées sur trois jours, sur toutes les côtes du monde.',
    },
    {
      to: '/fr/qualite-de-l-air',
      title: 'Qualité de l’air',
      text: 'L’indice de qualité de l’air maintenant et sur quatre jours, partout dans le monde.',
    },
    {
      to: '/fr/meteo',
      title: 'Météo',
      text: 'Le temps qu’il fait, heure par heure et sur 7 jours, partout dans le monde.',
    },
    {
      to: '/fr/meilleure-periode-pour-partir',
      title: 'Meilleure période pour partir',
      text: 'Les mois au temps le plus agréable partout dans le monde, avec les moyennes de chaque mois.',
    },
    {
      to: '/fr/noel-blanc-probabilite',
      title: 'Noël blanc ?',
      text: 'Combien de fois il y avait de la neige au sol à Noël, ou à toute autre date, en 30 ans.',
    },
    {
      to: '/fr/prevision-arc-en-ciel',
      title: 'Prévision d’arc-en-ciel',
      text: 'Les heures de la semaine où un arc-en-ciel est possible, et de quel côté regarder.',
    },
    {
      to: '/fr/distance-orage',
      title: 'À quelle distance est l’orage ?',
      text: 'Chronométrez de l’éclair au tonnerre pour savoir à quelle distance la foudre est tombée.',
    },
    {
      to: '/fr/temperature-ressentie',
      title: 'Température ressentie',
      text: 'Calculez le refroidissement éolien et l’indice de chaleur, avec les risques de gelure et de chaleur.',
    },
    {
      to: '/fr/secher-le-linge-dehors',
      title: 'Météo pour sécher le linge',
      text: 'Si le linge peut sécher dehors aujourd’hui, et les meilleures heures sans pluie.',
    },
    {
      to: '/fr/temperature-de-la-mer',
      title: 'Température de la mer',
      text: 'La température de l’eau aujourd’hui sur toutes les côtes, et les vagues de la semaine.',
    },
    {
      to: '/fr/quelle-est-cette-lumiere-dans-le-ciel',
      title: 'Quelle est cette lumière dans le ciel ?',
      text: 'Planète, étoile ou satellite : les astres les plus brillants au-dessus de votre horizon, et où regarder.',
    },
    {
      to: '/fr/lever-et-coucher-de-la-lune',
      title: 'Lever et coucher de la Lune',
      text: 'À quelle heure la Lune se lève et se couche chaque jour du mois, et de quel côté.',
    },
    {
      to: '/fr/calendrier-lunaire',
      title: 'Calendrier lunaire',
      text: 'La phase de la Lune chaque jour du mois, avec l’heure exacte des quatre phases principales.',
    },
    {
      to: '/fr/prevision-coucher-soleil',
      title: 'Prévision du coucher de soleil',
      text: 'Si les nuages vont s’embraser au coucher du soleil, pour les sept prochaines soirées.',
    },
    {
      to: '/fr/risques-naturels-usa',
      title: 'Risques naturels aux États-Unis',
      text: 'Comment le risque de séisme, d’inondation, de tornade et de 15 autres aléas se situe dans un lieu des États-Unis.',
    },
    {
      to: '/fr/climat-local',
      title: 'Mon climat a-t-il changé ?',
      text: 'De combien votre lieu s’est réchauffé depuis 1950, année par année, et l’évolution des jours de chaleur et de gel.',
    },
    {
      to: '/fr/pollens',
      title: 'Prévision des pollens',
      text: 'Les pollens d’arbres, de graminées et d’herbacées prévus ces quatre prochains jours, partout en Europe.',
    },
    {
      to: '/fr/changement-heure',
      title: 'Changement d’heure',
      text: 'Quand avancer et reculer les horloges dans chaque pays, cette année et l’an prochain.',
    },
    {
      to: '/fr/gelees',
      title: 'Dates de gelée',
      text: 'Quand arrivent en général la dernière gelée de printemps et la première d’automne chez vous.',
    },
    {
      to: '/fr/eclipse-2027',
      title: 'Éclipse totale de 2027',
      text: 'L’éclipse du 2 août 2027 : où la voir, la durée de la totalité et les chances de ciel dégagé.',
    },
    {
      to: '/fr/constellations',
      title: 'Constellations',
      text: 'Les 88 constellations : quand voir chacune, leurs étoiles les plus brillantes et une carte de chaque figure.',
    },
    { to: '/fr/villes', title: 'Villes', text: 'Lever et coucher du soleil, la Lune et les prochaines éclipses pour 989 villes du monde.' },
    {
      to: thisMonth('fr'),
      title: 'Ce mois-ci sur Terre et dans le ciel',
      text: 'Phases de la Lune, étoiles filantes et éclipses du mois, avec les plus forts séismes et la température mondiale.',
    },
    {
      to: '/fr/eclipses',
      title: 'Prochaines éclipses',
      text: 'Toutes les éclipses de Soleil et de Lune des cinq prochaines années, avec les horaires pour les villes francophones et pour votre lieu.',
    },
    {
      to: '/fr/etoiles-filantes',
      title: 'Étoiles filantes',
      text: 'Quand chaque pluie d’étoiles filantes atteint son maximum et quand regarder depuis chez vous.',
    },
    {
      to: '/fr/lever-et-coucher-du-soleil',
      title: 'Lever et coucher du soleil',
      text: 'Les heures de lever et de coucher du soleil et la durée du jour pour chaque jour du mois chez vous.',
    },
    {
      to: '/fr/ouragans',
      title: 'Ouragans en cours',
      text: 'Les ouragans et tempêtes tropicales suivis par le NHC, avec leur catégorie, leur vent et leur déplacement.',
    },
    { to: '/fr/aurores', title: 'Aurores', text: 'La probabilité de voir une aurore ce soir et l’état du champ magnétique terrestre.' },
    // translation batches
    ...T14_CARDS.fr,
    ...T13_CARDS.fr,
    ...T12_CARDS.fr,
    ...T09_HUB.fr,
    ...T10_HUB.fr,
    ...T08_HUB.fr,
    ...T11_HOME.fr,
    ...T07_HOME.fr,
    ...T06_HUB.fr,
    ...T04_HUB.fr,
    ...T02_HUB.fr,
    ...T05_HUB.fr,
    ...T03_HUB.fr,
    ...T01_HOME('fr'),
  ],
  listTitle: 'Prochaines éclipses de Soleil et de Lune',
  listLede:
    'Toutes les éclipses des cinq prochaines années, avec la date et l’heure du maximum, et pour chacune une page avec la carte et les horaires pour votre ville.',
  peakAt: (date, time) => `${date}, maximum à ${time}`,
  notes: {
    '2027-02-06':
      'L’anneau de feu traverse l’Afrique de l’Ouest après l’Amérique du Sud : plus de 5 minutes d’anneau à Lomé et à Cotonou, quelques dizaines de secondes à Abidjan, au bord de la bande. Partielle à Dakar (environ 42 % du Soleil caché) et à Kinshasa (52 %).',
    '2027-08-02':
      'La plus longue éclipse totale du siècle sur la terre ferme. Totale à Tanger et au Caire ; à Tunis environ 97 % du Soleil caché. En France elle est partielle : environ 51 % à Paris, 63 % à Lyon et 73 % à Marseille ; 43 % à Bruxelles et 60 % à Genève.',
  },
  safetyHeading: 'Observer une éclipse sans danger',
  safety: [
    'Ne regardez jamais directement le Soleil, ni avec des lunettes de soleil ordinaires, ni aux jumelles, ni avec un téléphone : même un mince croissant de Soleil peut abîmer la vue. Utilisez des lunettes d’éclipse conformes à la norme ISO 12312-2 ou projetez l’image à travers un petit trou. Ce n’est que pendant les minutes de totalité d’une éclipse totale qu’on peut regarder sans protection, et il faut la remettre dès que le Soleil réapparaît.',
    'Les éclipses de Lune s’observent sans aucune protection, depuis toute la moitié de la Terre où il fait nuit.',
  ],
  credit: 'Calculs astronomiques réalisés avec la bibliothèque Astronomy Engine et vérifiés avec les tables de la NASA.',
};

export const HUB_MESSAGES: Record<HubLocale, HubMessages> = { pt, de, fr };
export const isHubLocale = (l: string): l is HubLocale => l in HUB_MESSAGES;
