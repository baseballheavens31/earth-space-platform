/** Translation batch t08: menu labels (spread into each language's chrome.nav) and home-page entries (spread into hub pages). */
type L = 'es' | 'pt' | 'de' | 'fr';

export const T08_NAV: Record<L, Record<string, string>> = {
  es: {
    '/es/planetas': 'Planetas',
    '/es/alineacion-planetaria': 'Alineación planetaria',
    '/es/regla-mnemotecnica-planetas': 'Recordar los planetas',
    '/es/peso-en-otros-planetas': 'Peso en otros planetas',
    '/es/indice-kp': 'Índice Kp',
  },
  pt: {
    '/pt/planetas': 'Planetas',
    '/pt/alinhamento-planetario': 'Alinhamento planetário',
    '/pt/frase-para-decorar-os-planetas': 'Decorar os planetas',
    '/pt/peso-em-outros-planetas': 'Peso em outros planetas',
    '/pt/indice-kp': 'Índice Kp',
  },
  de: {
    '/de/planeten': 'Planeten',
    '/de/planetenparade': 'Planetenparade',
    '/de/merksatz-planeten': 'Merksatz Planeten',
    '/de/gewicht-auf-anderen-planeten': 'Gewicht auf Planeten',
    '/de/kp-index': 'Kp-Index',
  },
  fr: {
    '/fr/planetes': 'Planètes',
    '/fr/alignement-des-planetes': 'Alignement des planètes',
    '/fr/phrase-mnemotechnique-planetes': 'Retenir les planètes',
    '/fr/poids-sur-les-autres-planetes': 'Poids sur les planètes',
    '/fr/indice-kp': 'Indice Kp',
  },
};

type Entry = { to: string; title: string; text: string };

export const T08_HUB: Record<'pt' | 'de' | 'fr', Entry[]> = {
  pt: [
    {
      to: '/pt/planetas',
      title: 'Os planetas hoje',
      text: 'A distância de cada planeta agora, quanto sua luz demora e a próxima melhor data para vê-lo.',
    },
    {
      to: '/pt/alinhamento-planetario',
      title: 'Alinhamento planetário',
      text: 'Cada desfile de quatro planetas ou mais dos próximos três anos, com horário e direção para o seu lugar.',
    },
    {
      to: '/pt/frase-para-decorar-os-planetas',
      title: 'Frase para decorar os planetas',
      text: '“Minha Velha Traga Meu Jantar” e outras frases, um criador para a sua e um teste rápido.',
    },
    {
      to: '/pt/peso-em-outros-planetas',
      title: 'Peso em outros planetas',
      text: 'Quanto você pesaria na Lua, em Marte ou em Júpiter, a altura do pulo e sua idade em cada planeta.',
    },
    {
      to: '/pt/indice-kp',
      title: 'Índice Kp',
      text: 'O Kp da NOAA agora, a semana em blocos de 3 horas, a previsão de 3 dias e o Kp para ver auroras.',
    },
  ],
  de: [
    {
      to: '/de/planeten',
      title: 'Die Planeten heute',
      text: 'Wie weit jeder Planet gerade entfernt ist, wie lange sein Licht braucht und wann er am besten zu sehen ist.',
    },
    {
      to: '/de/planetenparade',
      title: 'Planetenparade',
      text: 'Jeder Abend und Morgen der nächsten drei Jahre mit vier oder mehr Planeten, mit Uhrzeit und Richtung für Ihren Ort.',
    },
    {
      to: '/de/merksatz-planeten',
      title: 'Merksatz Planeten',
      text: '„Mein Vater erklärt mir jeden Sonntag unseren Nachthimmel“ und andere Merksätze, ein Baukasten und ein Quiz.',
    },
    {
      to: '/de/gewicht-auf-anderen-planeten',
      title: 'Gewicht auf anderen Planeten',
      text: 'Was Sie auf Mond, Mars oder Jupiter wiegen würden, wie hoch Sie springen und wie alt Sie dort wären.',
    },
    {
      to: '/de/kp-index',
      title: 'Kp-Index',
      text: 'Der Kp-Wert der NOAA jetzt, die Woche in 3-Stunden-Werten, die 3-Tage-Prognose und der Kp für Polarlichter.',
    },
  ],
  fr: [
    {
      to: '/fr/planetes',
      title: 'Les planètes aujourd’hui',
      text: 'La distance de chaque planète en ce moment, le temps de trajet de sa lumière et sa prochaine meilleure date.',
    },
    {
      to: '/fr/alignement-des-planetes',
      title: 'Alignement des planètes',
      text: 'Chaque soir et chaque matin des trois prochaines années avec quatre planètes ou plus, heure et direction chez vous.',
    },
    {
      to: '/fr/phrase-mnemotechnique-planetes',
      title: 'Phrase mnémotechnique des planètes',
      text: '« Me Voici Tout Mouillé, Je Suivais Un Nuage » et d’autres phrases, un outil pour la vôtre et un quiz.',
    },
    {
      to: '/fr/poids-sur-les-autres-planetes',
      title: 'Poids sur les autres planètes',
      text: 'Ce que vous pèseriez sur la Lune, Mars ou Jupiter, la hauteur de vos sauts et votre âge sur chaque planète.',
    },
    {
      to: '/fr/indice-kp',
      title: 'Indice Kp',
      text: 'Le Kp de la NOAA en ce moment, la semaine par tranches de 3 heures, la prévision à 3 jours et le Kp pour les aurores.',
    },
  ],
};
