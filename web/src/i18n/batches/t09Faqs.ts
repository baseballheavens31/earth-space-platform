/** Questions people ask, for the batch t09 pages in Spanish, Portuguese, German and French (keyed by address). */
import type { Faq } from '../../lib/faqs';

export const T09_FAQS: Record<string, Faq[]> = {
  '/es/planetas-retrogrados': [
    {
      q: '¿Qué significa que un planeta esté retrógrado?',
      a: 'Durante unas semanas o meses el planeta parece moverse hacia atrás, hacia el oeste, respecto a las estrellas. Es un efecto de nuestro punto de vista: la Tierra adelanta a un planeta exterior, o un planeta interior adelanta a la Tierra, como cuando adelantas a un coche más lento en la autopista.',
    },
    {
      q: '¿Cuándo está Mercurio retrógrado?',
      a: 'Unas tres veces al año, durante unas tres semanas cada vez. Las fechas de todos los planetas están en la lista de arriba.',
    },
    {
      q: '¿Estaba Mercurio retrógrado el día de mi cumpleaños?',
      a: 'Escribe la fecha en «Consulta una fecha» para ver qué planetas retrocedían ese día, con el principio y el final de cada bucle. Funciona con cualquier fecha entre 1900 y 2100.',
    },
  ],
  '/pt/planetas-retrogrados': [
    {
      q: 'O que significa um planeta estar retrógrado?',
      a: 'Por algumas semanas ou meses o planeta parece andar para trás, para oeste, em relação às estrelas. É um efeito do nosso ponto de vista: a Terra ultrapassa um planeta externo, ou um planeta interno ultrapassa a Terra, como quando você ultrapassa um carro mais lento na estrada.',
    },
    {
      q: 'Quando Mercúrio fica retrógrado?',
      a: 'Cerca de três vezes por ano, por umas três semanas de cada vez. As datas de todos os planetas estão na lista acima.',
    },
    {
      q: 'Mercúrio estava retrógrado no dia do meu aniversário?',
      a: 'Digite a data em “Consulte uma data” para ver quais planetas estavam recuando naquele dia, com o começo e o fim de cada laço. Funciona para qualquer data entre 1900 e 2100.',
    },
  ],
  '/de/ruecklaeufige-planeten': [
    {
      q: 'Was bedeutet es, wenn ein Planet rückläufig ist?',
      a: 'Einige Wochen oder Monate lang scheint der Planet vor den Sternen rückwärts zu laufen, nach Westen. Das liegt an unserem Blickwinkel: Die Erde überholt einen äußeren Planeten, oder ein innerer Planet überholt die Erde, wie beim Überholen eines langsameren Autos auf der Autobahn.',
    },
    {
      q: 'Wann ist Merkur rückläufig?',
      a: 'Etwa dreimal im Jahr, jeweils rund drei Wochen lang. Die Termine aller Planeten stehen oben in der Liste.',
    },
    {
      q: 'War Merkur an meinem Geburtstag rückläufig?',
      a: 'Geben Sie das Datum unter „Ein Datum prüfen“ ein, dann sehen Sie, welche Planeten an dem Tag rückläufig waren, mit Anfang und Ende jeder Schleife. Das geht für jedes Datum von 1900 bis 2100.',
    },
  ],
  '/fr/planetes-retrogrades': [
    {
      q: 'Que veut dire « une planète est rétrograde » ?',
      a: 'Pendant quelques semaines ou quelques mois, la planète semble reculer, vers l’ouest, devant les étoiles. C’est un effet de notre point de vue : la Terre double une planète extérieure, ou une planète intérieure double la Terre, comme lorsqu’on dépasse une voiture plus lente sur l’autoroute.',
    },
    {
      q: 'Quand Mercure est-elle rétrograde ?',
      a: 'Environ trois fois par an, pendant trois semaines environ à chaque fois. Les dates de toutes les planètes figurent dans la liste ci-dessus.',
    },
    {
      q: 'Mercure était-elle rétrograde le jour de mon anniversaire ?',
      a: 'Saisissez la date dans « Vérifier une date » pour voir quelles planètes reculaient ce jour-là, avec le début et la fin de chaque boucle. Cela marche pour toute date de 1900 à 2100.',
    },
  ],

  '/es/longitud-de-la-sombra': [
    {
      q: '¿Cómo se calcula la longitud de una sombra?',
      a: 'La longitud de la sombra es la altura dividida por la tangente del ángulo de elevación del Sol. Cuando el Sol está a 45°, la sombra mide lo mismo que el objeto; cuanto más bajo el Sol, más larga la sombra. La calculadora lo hace para tu lugar y tu hora.',
    },
    {
      q: '¿Cuándo es más corta mi sombra?',
      a: 'Al mediodía solar, cuando el Sol está más alto, que a menudo no coincide con las 12:00 del reloj por las zonas horarias y el horario de verano.',
    },
    {
      q: '¿Cómo puedo saber la altura de un árbol por su sombra?',
      a: 'Mide la sombra del árbol y luego multiplícala por la tangente de la altura del Sol en ese momento, o mide a la vez la sombra de algo cuya altura conozcas y aplica la proporción: altura del árbol = sombra del árbol × (altura conocida ÷ su sombra). La calculadora hace las dos cosas.',
    },
  ],
  '/pt/comprimento-da-sombra': [
    {
      q: 'Como calcular o comprimento de uma sombra?',
      a: 'O comprimento da sombra é a altura dividida pela tangente do ângulo de elevação do Sol. Com o Sol a 45°, a sombra é do tamanho do objeto; quanto mais baixo o Sol, mais longa a sombra. A calculadora faz a conta para o seu local e horário.',
    },
    {
      q: 'Quando a minha sombra é mais curta?',
      a: 'Ao meio-dia solar, quando o Sol está mais alto, o que muitas vezes não é 12:00 no relógio por causa dos fusos horários e do horário de verão.',
    },
    {
      q: 'Como descobrir a altura de uma árvore pela sombra?',
      a: 'Meça a sombra da árvore e multiplique pela tangente da altura do Sol naquele momento, ou meça ao mesmo tempo a sombra de algo de altura conhecida e faça a proporção: altura da árvore = sombra da árvore × (altura conhecida ÷ sombra dela). A calculadora faz as duas coisas.',
    },
  ],
  '/de/schattenlaenge': [
    {
      q: 'Wie berechnet man die Schattenlänge?',
      a: 'Die Schattenlänge ist die Höhe geteilt durch den Tangens des Höhenwinkels der Sonne. Steht die Sonne 45° hoch, ist der Schatten so lang wie der Gegenstand hoch; je tiefer die Sonne, desto länger der Schatten. Der Rechner macht das für Ihren Ort und Ihre Uhrzeit.',
    },
    {
      q: 'Wann ist mein Schatten am kürzesten?',
      a: 'Am wahren Mittag, wenn die Sonne am höchsten steht. Wegen der Zeitzonen und der Sommerzeit ist das oft nicht 12:00 Uhr.',
    },
    {
      q: 'Wie finde ich die Höhe eines Baums aus seinem Schatten?',
      a: 'Messen Sie den Schatten des Baums und multiplizieren Sie ihn mit dem Tangens der Sonnenhöhe in diesem Moment, oder messen Sie gleichzeitig den Schatten von etwas mit bekannter Höhe und rechnen Sie mit dem Verhältnis: Baumhöhe = Baumschatten × (bekannte Höhe ÷ deren Schatten). Der Rechner kann beides.',
    },
  ],
  '/fr/longueur-de-l-ombre': [
    {
      q: 'Comment calculer la longueur d’une ombre ?',
      a: 'La longueur de l’ombre est la hauteur divisée par la tangente de l’angle d’élévation du Soleil. Quand le Soleil est à 45°, l’ombre est aussi longue que l’objet est haut ; plus le Soleil est bas, plus l’ombre s’allonge. Le calculateur le fait pour votre lieu et votre heure.',
    },
    {
      q: 'Quand mon ombre est-elle la plus courte ?',
      a: 'Au midi solaire, quand le Soleil est au plus haut, ce qui n’est souvent pas 12 h à l’horloge à cause des fuseaux horaires et de l’heure d’été.',
    },
    {
      q: 'Comment trouver la hauteur d’un arbre d’après son ombre ?',
      a: 'Mesurez l’ombre de l’arbre, puis multipliez-la par la tangente de la hauteur du Soleil à ce moment, ou mesurez au même moment l’ombre d’un objet de hauteur connue et faites la proportion : hauteur de l’arbre = ombre de l’arbre × (hauteur connue ÷ son ombre). Le calculateur fait les deux.',
    },
  ],

  '/es/solsticios-y-equinoccios': [
    {
      q: '¿Cuándo son el próximo solsticio y el próximo equinoccio?',
      a: 'Las fechas y las horas exactas en tu zona horaria están al principio de la página. En el hemisferio norte el solsticio de junio es el día más largo y el de diciembre el más corto; en los equinoccios de marzo y septiembre el día y la noche duran casi lo mismo.',
    },
    {
      q: '¿Por qué hay estaciones?',
      a: 'El eje de la Tierra está inclinado unos 23,4° respecto a su órbita. Cuando tu hemisferio se inclina hacia el Sol, la luz llega más directa y los días son más largos: es verano. La distancia al Sol influye poco; la Tierra está más cerca del Sol a principios de enero.',
    },
    {
      q: '¿Duran exactamente lo mismo el día y la noche en el equinoccio?',
      a: 'No del todo. Como el Sol es un disco y no un punto, y el aire curva su luz, en el equinoccio el día dura unos minutos más que la noche. El día en que se igualan, el equilux, llega unos días antes en primavera y unos días después en otoño.',
    },
  ],
  '/pt/solsticios-e-equinocios': [
    {
      q: 'Quando são o próximo solstício e o próximo equinócio?',
      a: 'As datas e os horários exatos no seu fuso horário estão no alto da página. No Hemisfério Sul o solstício de dezembro é o dia mais longo e o de junho o mais curto; nos equinócios de março e setembro o dia e a noite têm quase a mesma duração.',
    },
    {
      q: 'O que causa as estações do ano?',
      a: 'O eixo da Terra é inclinado cerca de 23,4° em relação à sua órbita. Quando o seu hemisfério se inclina para o Sol, a luz chega mais direta e os dias ficam mais longos: é verão. A distância até o Sol pesa pouco; a Terra fica mais perto do Sol no começo de janeiro.',
    },
    {
      q: 'Dia e noite têm exatamente a mesma duração no equinócio?',
      a: 'Não exatamente. Como o Sol é um disco e não um ponto, e o ar curva a luz dele, no equinócio o dia dura alguns minutos a mais que a noite. O dia em que eles se igualam, o equilux, chega alguns dias antes na primavera e alguns dias depois no outono.',
    },
  ],
  '/de/sonnenwende-und-tagundnachtgleiche': [
    {
      q: 'Wann ist die nächste Sonnenwende und Tagundnachtgleiche?',
      a: 'Die Termine und genauen Uhrzeiten in Ihrer Zeitzone stehen oben auf der Seite. Auf der Nordhalbkugel ist die Sonnenwende im Juni der längste Tag und die im Dezember der kürzeste; zu den Tagundnachtgleichen im März und September sind Tag und Nacht fast gleich lang.',
    },
    {
      q: 'Wodurch entstehen die Jahreszeiten?',
      a: 'Die Erdachse ist um etwa 23,4° gegen die Bahnebene geneigt. Ist Ihre Halbkugel zur Sonne geneigt, fällt das Sonnenlicht steiler ein und die Tage sind länger: Es ist Sommer. Der Abstand zur Sonne spielt kaum eine Rolle; am nächsten ist die Erde der Sonne Anfang Januar.',
    },
    {
      q: 'Sind Tag und Nacht zur Tagundnachtgleiche genau gleich lang?',
      a: 'Nicht ganz. Weil die Sonne eine Scheibe ist und kein Punkt und die Luft ihr Licht bricht, ist der Tag zur Tagundnachtgleiche einige Minuten länger als die Nacht. Der Tag, an dem beide gleich lang sind, die Äquilux, kommt im Frühling einige Tage früher und im Herbst einige Tage später.',
    },
  ],
  '/fr/solstices-et-equinoxes': [
    {
      q: 'Quand ont lieu le prochain solstice et le prochain équinoxe ?',
      a: 'Les dates et les heures exactes dans votre fuseau horaire sont en haut de la page. Dans l’hémisphère Nord, le solstice de juin est le jour le plus long et celui de décembre le plus court ; aux équinoxes de mars et de septembre, le jour et la nuit ont presque la même durée.',
    },
    {
      q: 'Qu’est-ce qui cause les saisons ?',
      a: 'L’axe de la Terre est incliné d’environ 23,4° par rapport à son orbite. Quand votre hémisphère penche vers le Soleil, la lumière arrive plus directement et les jours sont plus longs : c’est l’été. La distance au Soleil n’y est presque pour rien ; la Terre est au plus près du Soleil début janvier.',
    },
    {
      q: 'Le jour et la nuit sont-ils exactement égaux à l’équinoxe ?',
      a: 'Pas tout à fait. Comme le Soleil est un disque et non un point, et que l’air courbe sa lumière, le jour dure quelques minutes de plus que la nuit à l’équinoxe. Le jour où ils sont égaux, l’équilux, arrive quelques jours plus tôt au printemps et quelques jours plus tard en automne.',
    },
  ],

  '/es/cinturon-de-fuego-del-pacifico': [
    {
      q: '¿Qué es el Cinturón de Fuego del Pacífico?',
      a: 'Una herradura de límites de placas alrededor del océano Pacífico, de unos 40 000 km de largo, desde Nueva Zelanda, pasando por Indonesia, Japón y Alaska, y bajando por América hasta Chile. La mayoría de los terremotos del mundo y unas tres cuartas partes de sus volcanes activos están a lo largo de él, porque allí las placas oceánicas se hunden bajo otras placas. Mira las placas en [placas tectónicas](/tectonic-plates) (en inglés).',
    },
    {
      q: '¿Qué países están en el Cinturón de Fuego?',
      a: 'Entre otros: Nueva Zelanda, Tonga, Fiyi, Papúa Nueva Guinea, Indonesia, Filipinas, Taiwán, Japón, Rusia (Kamchatka), Estados Unidos (Alaska y la costa oeste), Canadá, México, Guatemala y el resto de Centroamérica, Colombia, Ecuador, Perú y Chile.',
    },
    {
      q: '¿Está el Cinturón de Fuego más activo de lo normal?',
      a: 'Su actividad sube y baja de un mes a otro, pero no hay señales de un cambio a largo plazo. Cuando coinciden varios sismos y erupciones en el mismo mes suele ser casualidad: los límites son muy largos y siempre están activos.',
    },
    {
      q: '¿Está México en el Cinturón de Fuego?',
      a: 'Sí. En la costa del Pacífico de México la placa de Cocos se hunde bajo la placa de Norteamérica, lo que causa grandes terremotos como el de 1985 y alimenta volcanes como el Popocatépetl y el de Colima.',
    },
  ],
  '/pt/circulo-de-fogo-do-pacifico': [
    {
      q: 'O que é o Círculo de Fogo do Pacífico?',
      a: 'Uma ferradura de limites de placas em volta do oceano Pacífico, com uns 40.000 km de comprimento, da Nova Zelândia, passando pela Indonésia, pelo Japão e pelo Alasca, e descendo pelas Américas até o Chile. A maioria dos terremotos do mundo e cerca de três quartos dos vulcões ativos ficam ao longo dele, porque ali as placas oceânicas afundam sob outras placas. Veja as placas em [placas tectônicas](/tectonic-plates) (em inglês).',
    },
    {
      q: 'Quais países ficam no Círculo de Fogo?',
      a: 'Entre outros: Nova Zelândia, Tonga, Fiji, Papua-Nova Guiné, Indonésia, Filipinas, Taiwan, Japão, Rússia (Kamchatka), Estados Unidos (Alasca e costa oeste), Canadá, México, Guatemala e o resto da América Central, Colômbia, Equador, Peru e Chile.',
    },
    {
      q: 'O Círculo de Fogo está mais ativo que o normal?',
      a: 'A atividade sobe e desce de um mês para outro, mas não há sinal de mudança a longo prazo. Vários terremotos e erupções no mesmo mês costumam ser coincidência: os limites são longos e estão sempre ativos.',
    },
    {
      q: 'O Brasil fica no Círculo de Fogo?',
      a: 'Não. O Brasil está no meio da placa Sul-Americana, longe da borda onde a placa de Nazca afunda, no litoral do Pacífico. Por isso o país não tem vulcões ativos e tem poucos terremotos, quase sempre fracos; os grandes terremotos dos Andes às vezes são sentidos no oeste do país.',
    },
  ],
  '/de/pazifischer-feuerring': [
    {
      q: 'Was ist der Pazifische Feuerring?',
      a: 'Ein Hufeisen aus Plattengrenzen rund um den Pazifik, etwa 40.000 km lang, von Neuseeland über Indonesien, Japan und Alaska und an Amerika entlang bis Chile. Die meisten Erdbeben der Welt und etwa drei Viertel ihrer aktiven Vulkane liegen daran, weil dort ozeanische Platten unter andere Platten abtauchen. Die Platten zeigt die Seite [Kontinentalplatten](/tectonic-plates) (auf Englisch).',
    },
    {
      q: 'Welche Länder liegen am Pazifischen Feuerring?',
      a: 'Unter anderem Neuseeland, Tonga, Fidschi, Papua-Neuguinea, Indonesien, die Philippinen, Taiwan, Japan, Russland (Kamtschatka), die USA (Alaska und die Westküste), Kanada, Mexiko, Guatemala und das übrige Mittelamerika, Kolumbien, Ecuador, Peru und Chile.',
    },
    {
      q: 'Ist der Feuerring gerade aktiver als sonst?',
      a: 'Seine Aktivität schwankt von Monat zu Monat, aber es gibt kein Zeichen einer langfristigen Änderung. Häufen sich Beben und Ausbrüche in einem Monat, ist das meist Zufall: Die Grenzen sind lang und immer aktiv.',
    },
    {
      q: 'Liegt Europa am Feuerring?',
      a: 'Nein. Erdbeben und Vulkane in Europa, etwa in Italien, Griechenland und Island, gehören zu anderen Plattengrenzen: zum Zusammenstoß der Afrikanischen mit der Eurasischen Platte und zum Mittelatlantischen Rücken.',
    },
  ],
  '/fr/ceinture-de-feu-du-pacifique': [
    {
      q: 'Qu’est-ce que la ceinture de feu du Pacifique ?',
      a: 'Un fer à cheval de limites de plaques autour de l’océan Pacifique, long d’environ 40 000 km, de la Nouvelle-Zélande à l’Indonésie, au Japon et à l’Alaska, puis le long des Amériques jusqu’au Chili. La plupart des séismes du monde et environ les trois quarts de ses volcans actifs s’y trouvent, parce que les plaques océaniques y plongent sous d’autres plaques. Voir les plaques sur [plaques tectoniques](/tectonic-plates) (en anglais).',
    },
    {
      q: 'Quels pays sont sur la ceinture de feu ?',
      a: 'Entre autres : la Nouvelle-Zélande, les Tonga, les Fidji, la Papouasie-Nouvelle-Guinée, l’Indonésie, les Philippines, Taïwan, le Japon, la Russie (Kamtchatka), les États-Unis (Alaska et côte ouest), le Canada, le Mexique, le Guatemala et le reste de l’Amérique centrale, la Colombie, l’Équateur, le Pérou et le Chili.',
    },
    {
      q: 'La ceinture de feu est-elle plus active que d’habitude ?',
      a: 'Son activité monte et descend d’un mois à l’autre, mais rien n’indique de changement à long terme. Plusieurs séismes et éruptions le même mois relèvent en général de la coïncidence : les limites sont longues et toujours actives.',
    },
    {
      q: 'Les territoires français du Pacifique sont-ils sur la ceinture de feu ?',
      a: 'La Nouvelle-Calédonie borde l’arc du Vanuatu, l’un des plus actifs de la ceinture, et ressent souvent ses séismes ; ses côtes peuvent aussi être touchées par des tsunamis. La Polynésie française est loin des fosses, mais des tsunamis venus de tout le Pacifique peuvent l’atteindre.',
    },
  ],

  '/es/lanzamientos-de-cohetes': [
    {
      q: '¿Cuándo es el próximo lanzamiento de un cohete?',
      a: 'La lista de arriba muestra los próximos lanzamientos del mundo con la hora, el cohete, la misión y la base de lanzamiento, con una cuenta atrás para el siguiente. Las horas se retrasan a menudo por el tiempo o por revisiones técnicas, así que compruébalo poco antes.',
    },
    {
      q: '¿Puedo ver un lanzamiento desde donde vivo?',
      a: 'Los lanzamientos se ven desde cientos de kilómetros, sobre todo de noche o en el crepúsculo, cuando el Sol ilumina la estela del cohete. La página te dice qué lanzamientos salen de una base a menos de 500 km de tu lugar y hacia dónde mirar.',
    },
  ],
  '/pt/lancamentos-de-foguetes': [
    {
      q: 'Quando é o próximo lançamento de foguete?',
      a: 'A lista acima mostra os próximos lançamentos do mundo com horário, foguete, missão e base de lançamento, com uma contagem regressiva para o seguinte. Os horários costumam atrasar por causa do tempo ou de verificações técnicas, então confira perto da hora.',
    },
    {
      q: 'Dá para ver um lançamento de onde eu moro?',
      a: 'Lançamentos podem ser vistos a centenas de quilômetros, principalmente à noite ou no crepúsculo, quando o Sol ilumina o rastro do foguete. A página mostra quais lançamentos saem de uma base a menos de 500 km do seu local e para onde olhar.',
    },
  ],
  '/de/raketenstarts': [
    {
      q: 'Wann ist der nächste Raketenstart?',
      a: 'Die Liste oben zeigt die nächsten Starts weltweit mit Uhrzeit, Rakete, Mission und Startplatz und zählt bis zum nächsten herunter. Startzeiten verschieben sich oft wegen des Wetters oder technischer Prüfungen, darum kurz vorher noch einmal nachsehen.',
    },
    {
      q: 'Kann ich einen Raketenstart von zu Hause aus sehen?',
      a: 'Starts sind aus Hunderten Kilometern zu sehen, vor allem nachts oder in der Dämmerung, wenn die Sonne den Abgasstrahl beleuchtet. Die Seite zeigt, welche Starts von einem Startplatz im Umkreis von 500 km um Ihren Ort stattfinden und wohin Sie schauen müssen.',
    },
  ],
  '/fr/lancements-de-fusees': [
    {
      q: 'Quand a lieu le prochain lancement de fusée ?',
      a: 'La liste ci-dessus donne les prochains lancements dans le monde avec l’heure, la fusée, la mission et le site de lancement, et un compte à rebours jusqu’au suivant. Les heures glissent souvent à cause de la météo ou de vérifications techniques : vérifiez peu avant.',
    },
    {
      q: 'Puis-je voir un lancement depuis chez moi ?',
      a: 'Un lancement se voit à des centaines de kilomètres, surtout la nuit ou au crépuscule, quand le Soleil éclaire le panache de la fusée. La page indique quels lancements partent d’un site à moins de 500 km de chez vous et où regarder.',
    },
  ],
};
