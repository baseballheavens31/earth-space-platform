/**
 * Home page and eclipse list for languages that have no hand-written pages (Portuguese, German, French).
 * Notes are hand-checked against the site's own eclipse calculation (coverage = share of the Sun's disc covered).
 */
type HubLocale = 'pt' | 'de' | 'fr';

const pt = {
  homeTitle: 'A Terra e o espaço, ao vivo',
  homeLede: 'Eclipses e o céu com cálculos próprios e dados oficiais, explicados em português.',
  eclipsesLink: 'Próximos eclipses',
  eclipsesBlurb: 'Todos os eclipses do Sol e da Lua dos próximos cinco anos, com horários para cidades do Brasil e para a sua localização.',
  listTitle: 'Próximos eclipses do Sol e da Lua',
  listLede: 'Todos os eclipses dos próximos cinco anos, com a data e o horário do máximo e uma página para cada um com o mapa e os horários para a sua cidade.',
  peakAt: (date: string, time: string) => `${date}, máximo às ${time}`,
  notes: {
    '2027-02-06':
      'Cai no sábado de Carnaval. A faixa do anel de fogo cruza o sul do Chile e da Argentina e o litoral do Uruguai, e toca o extremo sul do Brasil. No resto do país o eclipse é parcial: cerca de 84% do Sol coberto no Rio de Janeiro, 78% em São Paulo e 83% em Porto Alegre.',
    '2027-08-02': 'O eclipse total mais longo do século em terra firme, sobre o sul da Espanha, o norte da África e o Egito. Não é visível do Brasil.',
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
  homeLede: 'Finsternisse und der Himmel, selbst berechnet und mit amtlichen Daten, auf Deutsch erklärt.',
  eclipsesLink: 'Kommende Finsternisse',
  eclipsesBlurb: 'Alle Sonnen- und Mondfinsternisse der nächsten fünf Jahre, mit Uhrzeiten für deutschsprachige Städte und für deinen Ort.',
  listTitle: 'Kommende Sonnen- und Mondfinsternisse',
  listLede: 'Alle Finsternisse der nächsten fünf Jahre mit Datum und Zeitpunkt des Maximums, und zu jeder eine Seite mit Karte und Uhrzeiten für deine Stadt.',
  peakAt: (date, time) => `${date}, Maximum um ${time}`,
  notes: {
    '2027-08-02':
      'Die längste totale Sonnenfinsternis des Jahrhunderts über Land, mit Totalität über Südspanien, Nordafrika und Ägypten. Im deutschsprachigen Raum partiell: In Berlin ist etwa 34 % der Sonnenscheibe bedeckt, in München 50 %, in Wien 47 % und in Zürich 55 %.',
  },
  safetyHeading: 'Eine Finsternis sicher beobachten',
  safety: [
    'Schau nie direkt in die Sonne, auch nicht mit normaler Sonnenbrille, Fernglas oder Handy: Schon ein schmaler Rand der Sonne kann die Augen schädigen. Nutze eine Finsternisbrille nach der Norm ISO 12312-2 oder projiziere das Bild durch ein kleines Loch. Nur während der Minuten der Totalität einer totalen Finsternis darf man ohne Schutz hinsehen, und sobald die Sonne zurückkehrt, muss der Schutz wieder aufgesetzt werden.',
    'Mondfinsternisse kann man ohne jeden Schutz beobachten, von der ganzen Erdhälfte aus, auf der es Nacht ist.',
  ],
  credit: 'Eigene astronomische Berechnungen mit der Bibliothek Astronomy Engine, abgeglichen mit den Tabellen der NASA.',
};

const fr: HubMessages = {
  homeTitle: 'La Terre et l’espace, en direct',
  homeLede: 'Les éclipses et le ciel, avec nos propres calculs et des données officielles, expliqués en français.',
  eclipsesLink: 'Prochaines éclipses',
  eclipsesBlurb: 'Toutes les éclipses de Soleil et de Lune des cinq prochaines années, avec les horaires pour les villes francophones et pour votre lieu.',
  listTitle: 'Prochaines éclipses de Soleil et de Lune',
  listLede: 'Toutes les éclipses des cinq prochaines années, avec la date et l’heure du maximum, et pour chacune une page avec la carte et les horaires pour votre ville.',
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
