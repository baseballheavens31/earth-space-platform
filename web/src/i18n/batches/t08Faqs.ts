/**
 * Translation batch t08: questions people ask, for each translated page, keyed by its address. Spread into FAQS
 * (lib/faqs). English questions stay in lib/faqs. Kept apart from the page text so the shared layout stays light.
 */
import type { Faq } from '../../lib/faqs';

export const T08_FAQS: Record<string, Faq[]> = {
  '/es/peso-en-otros-planetas': [
    {
      q: '¿Cuánto pesaría en Marte?',
      a: 'Alrededor del 38 % de tu peso en la Tierra, porque la gravedad en la superficie de Marte es de 0,38 g. En la Luna pesarías un 17 %, y en Júpiter, si tuviera superficie, unas 2,4 veces más.',
    },
    {
      q: '¿Cuántos años tendría en otros planetas?',
      a: 'Divide tu edad entre la duración del año del planeta en años terrestres: un año de Marte dura 1,88 años terrestres, así que una persona de 30 años tendría unos 16 años marcianos.',
    },
    {
      q: '¿Cuánto pesaría en el Sol?',
      a: 'Unas 28 veces tu peso en la Tierra en la superficie visible del Sol, donde la gravedad es de 274 m/s²: una báscula que marca 70 kilos aquí marcaría unos 1960. Claro que nadie podría estar allí: el Sol no tiene superficie sólida.',
    },
    {
      q: '¿Cuánto podría saltar en la Luna?',
      a: 'Unas seis veces más alto que en la Tierra, porque la gravedad de la Luna es una sexta parte de la nuestra: un salto de 50 cm se convertiría en uno de unos 3 metros, siempre que no llevaras un pesado traje espacial.',
    },
  ],
  '/pt/peso-em-outros-planetas': [
    {
      q: 'Quanto eu pesaria em Marte?',
      a: 'Cerca de 38% do seu peso na Terra, porque a gravidade na superfície de Marte é de 0,38 g. Na Lua você pesaria uns 17%, e em Júpiter, se ele tivesse superfície, cerca de 2,4 vezes mais.',
    },
    {
      q: 'Quantos anos eu teria em outros planetas?',
      a: 'Divida sua idade pela duração do ano do planeta em anos terrestres: um ano de Marte dura 1,88 ano terrestre, então quem tem 30 anos teria uns 16 anos marcianos.',
    },
    {
      q: 'Quanto eu pesaria no Sol?',
      a: 'Cerca de 28 vezes o seu peso na Terra, na superfície visível do Sol, onde a gravidade é de 274 m/s²: uma balança que marca 70 quilos aqui marcaria uns 1.960. É claro que ninguém conseguiria ficar lá: o Sol não tem superfície sólida.',
    },
    {
      q: 'Até que altura eu pularia na Lua?',
      a: 'Cerca de seis vezes mais alto que na Terra, porque a gravidade da Lua é um sexto da nossa: um pulo de 50 cm viraria um de uns 3 metros, desde que você não estivesse com um traje espacial pesado.',
    },
  ],
  '/de/gewicht-auf-anderen-planeten': [
    {
      q: 'Wie viel würde ich auf dem Mars wiegen?',
      a: 'Etwa 38 % Ihres Gewichts auf der Erde, denn die Schwerkraft an der Marsoberfläche beträgt 0,38 g. Auf dem Mond wären es etwa 17 %, auf dem Jupiter, hätte er eine Oberfläche, etwa das 2,4-Fache.',
    },
    {
      q: 'Wie alt wäre ich auf anderen Planeten?',
      a: 'Teilen Sie Ihr Alter durch die Länge des Planetenjahres in Erdjahren: Ein Marsjahr dauert 1,88 Erdjahre, wer 30 ist, wäre also etwa 16 Marsjahre alt.',
    },
    {
      q: 'Wie viel würde ich auf der Sonne wiegen?',
      a: 'An der sichtbaren Oberfläche der Sonne, wo die Schwerkraft 274 m/s² beträgt, etwa das 28-Fache Ihres Erdgewichts: Eine Waage, die hier 70 kg zeigt, würde dort etwa 1960 kg anzeigen. Stehen könnte dort natürlich niemand: Die Sonne hat keine feste Oberfläche.',
    },
    {
      q: 'Wie hoch könnte ich auf dem Mond springen?',
      a: 'Etwa sechsmal so hoch wie auf der Erde, denn die Schwerkraft des Mondes beträgt etwa ein Sechstel unserer: Aus einem Sprung von 50 cm würden etwa 3 Meter, wenn Sie keinen schweren Raumanzug trügen.',
    },
  ],
  '/fr/poids-sur-les-autres-planetes': [
    {
      q: 'Combien pèserais-je sur Mars ?',
      a: 'Environ 38 % de votre poids sur Terre, car la gravité à la surface de Mars est de 0,38 g. Sur la Lune, vous pèseriez environ 17 %, et sur Jupiter, s’il avait une surface, environ 2,4 fois plus.',
    },
    {
      q: 'Quel âge aurais-je sur les autres planètes ?',
      a: 'Divisez votre âge par la durée de l’année de la planète en années terrestres : une année martienne dure 1,88 année terrestre, donc une personne de 30 ans aurait environ 16 ans sur Mars.',
    },
    {
      q: 'Combien pèserais-je sur le Soleil ?',
      a: 'Environ 28 fois votre poids sur Terre à la surface visible du Soleil, où la gravité est de 274 m/s² : un pèse-personne qui affiche 70 kg ici afficherait environ 1 960 kg. Personne ne pourrait s’y tenir, bien sûr : le Soleil n’a pas de surface solide.',
    },
    {
      q: 'À quelle hauteur pourrais-je sauter sur la Lune ?',
      a: 'Environ six fois plus haut que sur Terre, car la gravité de la Lune vaut environ un sixième de la nôtre : un saut de 50 cm deviendrait un saut d’environ 3 mètres, sans lourd scaphandre.',
    },
  ],
  '/es/regla-mnemotecnica-planetas': [
    {
      q: '¿Cuál es la regla mnemotécnica más conocida para los planetas?',
      a: '«Mi Vieja Tía Marta Jamás Supo Usar Nada»: Mercurio, Venus, Tierra, Marte, Júpiter, Saturno, Urano y Neptuno. Antes de 2006, cuando Plutón aún contaba como planeta, las frases tenían una novena palabra, como en «Mi Viejo Tío Manolo Jamás Supo Usar Números Primos».',
    },
    {
      q: '¿Por qué Plutón ya no es un planeta?',
      a: 'En 2006 la Unión Astronómica Internacional definió un planeta como un cuerpo que gira alrededor del Sol, es redondo y ha despejado su órbita de otros objetos. Plutón comparte su órbita con muchos objetos del cinturón de Kuiper, así que pasó a ser un planeta enano.',
    },
  ],
  '/pt/frase-para-decorar-os-planetas': [
    {
      q: 'Qual é a frase mais conhecida para decorar os planetas?',
      a: '“Minha Velha Traga Meu Jantar: Sopa, Uva, Nozes”: Mercúrio, Vênus, Terra, Marte, Júpiter, Saturno, Urano e Netuno. Antes de 2006, quando Plutão ainda era planeta, a frase terminava com “…Sopa, Uva, Nozes e Pão”.',
    },
    {
      q: 'Por que Plutão não é mais um planeta?',
      a: 'Em 2006 a União Astronômica Internacional definiu planeta como um corpo que gira em torno do Sol, é redondo e limpou sua órbita de outros objetos. Plutão divide a órbita com muitos objetos do Cinturão de Kuiper, então virou planeta anão.',
    },
  ],
  '/de/merksatz-planeten': [
    {
      q: 'Wie lautet der bekannteste Merksatz für die Planeten?',
      a: '„Mein Vater erklärt mir jeden Sonntag unseren Nachthimmel“: Merkur, Venus, Erde, Mars, Jupiter, Saturn, Uranus, Neptun. Bevor Pluto 2006 zum Zwergplaneten wurde, endete der Satz mit „…unsere neun Planeten“.',
    },
    {
      q: 'Warum ist Pluto kein Planet mehr?',
      a: '2006 legte die Internationale Astronomische Union fest, dass ein Planet die Sonne umkreist, rund ist und seine Bahn von anderen Körpern freigeräumt hat. Pluto teilt seine Bahn mit vielen Objekten des Kuipergürtels und gilt deshalb als Zwergplanet.',
    },
  ],
  '/fr/phrase-mnemotechnique-planetes': [
    {
      q: 'Quelle est la phrase mnémotechnique la plus connue pour les planètes ?',
      a: '« Me Voici Tout Mouillé, Je Suivais Un Nuage » : Mercure, Vénus, Terre, Mars, Jupiter, Saturne, Uranus, Neptune. Avant 2006, quand Pluton comptait encore comme planète, on apprenait « Mon Vieux, Tu M’as Jeté Sur Une Nouvelle Planète ».',
    },
    {
      q: 'Pourquoi Pluton n’est-elle plus une planète ?',
      a: 'En 2006, l’Union astronomique internationale a défini une planète comme un corps qui tourne autour du Soleil, qui est rond et qui a fait le ménage sur son orbite. Pluton partage son orbite avec de nombreux objets de la ceinture de Kuiper : elle est donc devenue une planète naine.',
    },
  ],
  '/es/alineacion-planetaria': [
    {
      q: '¿Cuándo es la próxima alineación planetaria?',
      a: 'La página muestra cada anochecer y cada amanecer de los próximos tres años en que hay cuatro planetas o más sobre el horizonte a la vez para tu lugar. Los planetas nunca se alinean exactamente; un «desfile» significa que se ven varios repartidos por el cielo al mismo tiempo.',
    },
    {
      q: '¿Las alineaciones planetarias afectan a la Tierra?',
      a: 'No. La gravedad de los planetas sobre la Tierra es minúscula comparada con la de la Luna y el Sol, y no se suma de ninguna forma que importe cuando parecen agrupados en el cielo.',
    },
  ],
  '/pt/alinhamento-planetario': [
    {
      q: 'Quando é o próximo alinhamento planetário?',
      a: 'A página mostra cada anoitecer e amanhecer dos próximos três anos em que há quatro planetas ou mais acima do horizonte ao mesmo tempo para o seu lugar. Os planetas nunca se alinham exatamente; um “desfile” quer dizer que vários aparecem espalhados pelo céu ao mesmo tempo.',
    },
    {
      q: 'Alinhamentos planetários afetam a Terra?',
      a: 'Não. A gravidade dos planetas sobre a Terra é minúscula perto da gravidade da Lua e do Sol, e ela não se soma de nenhum jeito que faça diferença quando eles parecem agrupados no céu.',
    },
  ],
  '/de/planetenparade': [
    {
      q: 'Wann ist die nächste Planetenparade?',
      a: 'Die Seite nennt jeden Abend und jeden Morgen der nächsten drei Jahre, an dem von Ihrem Ort aus vier oder mehr Planeten zugleich über dem Horizont stehen. Genau in einer Linie stehen die Planeten nie; eine „Parade“ heißt, dass mehrere gleichzeitig über den Himmel verteilt zu sehen sind.',
    },
    {
      q: 'Wirkt sich eine Planetenparade auf die Erde aus?',
      a: 'Nein. Die Anziehung der Planeten auf die Erde ist winzig im Vergleich zu der von Mond und Sonne, und sie addiert sich auch nicht in nennenswerter Weise, wenn die Planeten am Himmel beieinanderstehen.',
    },
  ],
  '/fr/alignement-des-planetes': [
    {
      q: 'Quand aura lieu le prochain alignement des planètes ?',
      a: 'La page donne chaque soir et chaque matin des trois prochaines années où quatre planètes ou plus sont ensemble au-dessus de l’horizon depuis votre lieu. Les planètes ne s’alignent jamais exactement ; une « parade » signifie que plusieurs sont visibles en même temps, réparties dans le ciel.',
    },
    {
      q: 'Les alignements de planètes ont-ils un effet sur la Terre ?',
      a: 'Non. L’attraction des planètes sur la Terre est infime comparée à celle de la Lune et du Soleil, et elle ne s’additionne pas de façon notable quand elles paraissent groupées dans le ciel.',
    },
  ],
  '/es/planetas': [
    {
      q: '¿Qué planetas se ven esta noche?',
      a: 'Mira [qué hay en el cielo esta noche](/sky-tonight) (en inglés) para ver cuándo se ve cada planeta desde tu lugar. Esta página indica a qué distancia está ahora cada planeta y su próxima mejor fecha para verlo (la oposición en los planetas exteriores y la máxima elongación en Mercurio y Venus).',
    },
    {
      q: '¿Qué es la oposición de un planeta?',
      a: 'Es cuando un planeta exterior está al lado opuesto del Sol visto desde la Tierra. Entonces está más cerca y más brillante, y se ve toda la noche: sale al ponerse el Sol y se pone al amanecer.',
    },
    {
      q: '¿En qué orden están los planetas?',
      a: 'Mercurio, Venus, Tierra, Marte, Júpiter, Saturno, Urano y Neptuno. Recuérdalos con una [regla mnemotécnica](/es/regla-mnemotecnica-planetas).',
    },
  ],
  '/pt/planetas': [
    {
      q: 'Quais planetas dá para ver esta noite?',
      a: 'Veja [o que há no céu esta noite](/sky-tonight) (em inglês) para saber quando cada planeta aparece do seu lugar. Esta página mostra a que distância cada planeta está agora e a próxima melhor data para vê-lo (a oposição nos planetas externos e a máxima elongação em Mercúrio e Vênus).',
    },
    {
      q: 'O que é a oposição de um planeta?',
      a: 'É quando um planeta externo fica do lado oposto ao Sol, visto da Terra. Nesse momento ele está mais perto e mais brilhante, e fica visível a noite toda: nasce quando o Sol se põe e se põe quando o Sol nasce.',
    },
    {
      q: 'Qual é a ordem dos planetas?',
      a: 'Mercúrio, Vênus, Terra, Marte, Júpiter, Saturno, Urano e Netuno. Para decorar, use uma [frase para decorar os planetas](/pt/frase-para-decorar-os-planetas).',
    },
  ],
  '/de/planeten': [
    {
      q: 'Welche Planeten sind heute Nacht zu sehen?',
      a: 'Unter [Was heute Nacht am Himmel steht](/sky-tonight) (auf Englisch) sehen Sie, wann jeder Planet von Ihrem Ort aus zu sehen ist. Diese Seite zeigt, wie weit jeder Planet gerade entfernt ist, und seinen nächsten besten Beobachtungstermin (Opposition bei den äußeren Planeten, größte Elongation bei Merkur und Venus).',
    },
    {
      q: 'Was ist eine Opposition?',
      a: 'Ein äußerer Planet steht, von der Erde aus gesehen, der Sonne gegenüber. Dann ist er am nächsten und am hellsten und die ganze Nacht zu sehen: Er geht bei Sonnenuntergang auf und bei Sonnenaufgang unter.',
    },
    {
      q: 'In welcher Reihenfolge stehen die Planeten?',
      a: 'Merkur, Venus, Erde, Mars, Jupiter, Saturn, Uranus und Neptun. Merken lässt sich das mit einem [Merksatz](/de/merksatz-planeten).',
    },
  ],
  '/fr/planetes': [
    {
      q: 'Quelles planètes sont visibles ce soir ?',
      a: 'Voyez [ce qu’il y a dans le ciel ce soir](/sky-tonight) (en anglais) pour savoir quand chaque planète est visible depuis chez vous. Cette page indique à quelle distance est chaque planète en ce moment et sa prochaine meilleure date d’observation (l’opposition pour les planètes extérieures, la plus grande élongation pour Mercure et Vénus).',
    },
    {
      q: 'Qu’est-ce que l’opposition d’une planète ?',
      a: 'C’est le moment où une planète extérieure se trouve à l’opposé du Soleil, vue de la Terre. Elle est alors au plus près et au plus brillant, et visible toute la nuit : elle se lève au coucher du Soleil et se couche à son lever.',
    },
    {
      q: 'Dans quel ordre sont les planètes ?',
      a: 'Mercure, Vénus, Terre, Mars, Jupiter, Saturne, Uranus et Neptune. Pour les retenir, essayez une [phrase mnémotechnique](/fr/phrase-mnemotechnique-planetes).',
    },
  ],
};
