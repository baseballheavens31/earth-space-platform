/** Questions people ask on the pages of batch t10, in each language, keyed by the English address. Links go to translated pages where they exist. */
import type { Faq } from '../../lib/faqs';

type Tr = 'es' | 'pt' | 'de' | 'fr';

export const T10_FAQ_TEXT: Record<string, Record<Tr, Faq[]>> = {
  '/sky-tonight': {
    es: [
      {
        q: '¿Qué planetas se ven esta noche?',
        a: 'La tabla de arriba indica, para tu lugar, cuándo se ve cada planeta esta noche, su mejor momento, su altura y dirección, su brillo y la constelación en la que está. Venus, Júpiter, Marte y Saturno se ven fácilmente a simple vista cuando están sobre el horizonte; Mercurio, solo bajo y durante el crepúsculo.',
      },
      {
        q: '¿Cómo distingo un planeta de una estrella?',
        a: 'Los planetas suelen brillar con luz fija, mientras que las estrellas titilan, sobre todo cerca del horizonte. Además, los planetas se mantienen cerca del camino que siguen el Sol y la Luna por el cielo. Para identificar una luz brillante, consulta [¿qué es esa luz en el cielo?](/es/que-es-esa-luz-en-el-cielo).',
      },
      {
        q: '¿Puedo ver la ISS esta noche?',
        a: 'Consulta el [rastreador de la ISS (en inglés)](/iss-tracker) para ver los pasos visibles de la estación espacial sobre tu lugar en los próximos 10 días.',
      },
    ],
    pt: [
      {
        q: 'Quais planetas dá para ver esta noite?',
        a: 'A tabela acima mostra, para o seu local, quando cada planeta fica visível esta noite, o melhor horário, a altura e a direção, o brilho e a constelação em que está. Vênus, Júpiter, Marte e Saturno são fáceis de ver a olho nu quando estão acima do horizonte; Mercúrio, só baixo no crepúsculo.',
      },
      {
        q: 'Como diferenciar um planeta de uma estrela?',
        a: 'Os planetas costumam brilhar com luz fixa, enquanto as estrelas cintilam, principalmente perto do horizonte. Os planetas também ficam perto do caminho que o Sol e a Lua fazem no céu. Para identificar uma luz brilhante, veja [que luz é essa no céu?](/pt/que-luz-e-essa-no-ceu).',
      },
      {
        q: 'Dá para ver a ISS esta noite?',
        a: 'Veja o [rastreador da ISS (em inglês)](/iss-tracker) para as passagens visíveis da estação espacial sobre o seu local nos próximos 10 dias.',
      },
    ],
    de: [
      {
        q: 'Welche Planeten sind heute Nacht zu sehen?',
        a: 'Die Tabelle oben zeigt für Ihren Ort, wann jeder Planet heute Nacht zu sehen ist, die beste Zeit, Höhe und Richtung, die Helligkeit und das Sternbild, in dem er steht. Venus, Jupiter, Mars und Saturn sind mit bloßem Auge leicht zu sehen, wenn sie über dem Horizont stehen; Merkur nur tief in der Dämmerung.',
      },
      {
        q: 'Wie unterscheide ich einen Planeten von einem Stern?',
        a: 'Planeten leuchten meist ruhig, Sterne funkeln, besonders nahe am Horizont. Außerdem bleiben Planeten nahe der Bahn, die Sonne und Mond über den Himmel ziehen. Um ein helles Licht zu bestimmen, siehe [Was ist das Licht am Himmel?](/de/was-ist-das-licht-am-himmel).',
      },
      {
        q: 'Kann ich die ISS heute Nacht sehen?',
        a: 'Im [ISS-Tracker (auf Englisch)](/iss-tracker) finden Sie die sichtbaren Überflüge der Raumstation über Ihrem Ort in den nächsten 10 Tagen.',
      },
    ],
    fr: [
      {
        q: 'Quelles planètes peut-on voir ce soir ?',
        a: 'Le tableau ci-dessus indique, pour votre lieu, quand chaque planète est visible ce soir, son meilleur moment, sa hauteur et sa direction, sa magnitude et la constellation où elle se trouve. Vénus, Jupiter, Mars et Saturne se voient facilement à l’œil nu quand elles sont levées ; Mercure seulement bas dans le crépuscule.',
      },
      {
        q: 'Comment distinguer une planète d’une étoile ?',
        a: 'Les planètes brillent en général d’une lumière fixe, alors que les étoiles scintillent, surtout près de l’horizon. Les planètes restent aussi près du chemin que suivent le Soleil et la Lune dans le ciel. Pour identifier une lumière brillante, voyez [quelle est cette lumière dans le ciel ?](/fr/quelle-est-cette-lumiere-dans-le-ciel).',
      },
      {
        q: 'Puis-je voir l’ISS ce soir ?',
        a: 'Consultez le [suivi de l’ISS (en anglais)](/iss-tracker) pour les passages visibles de la station spatiale au-dessus de chez vous dans les 10 prochains jours.',
      },
    ],
  },
  '/sky-chart': {
    es: [
      {
        q: '¿Cómo se usa un mapa estelar?',
        a: 'El mapa muestra todo el cielo sobre ti, con el horizonte en el borde y el punto justo encima de tu cabeza en el centro. Ponte mirando hacia la dirección marcada abajo y sostenlo en alto: lo que está bajo en ese lado del mapa está bajo en esa dirección del cielo.',
      },
      {
        q: '¿Por qué se mueven las estrellas por el cielo?',
        a: 'La Tierra gira una vez al día, así que las estrellas salen por el este y se ponen por el oeste, unos 15° por hora. Las estrellas cercanas al polo celeste giran a su alrededor y nunca se ponen. Las estrellas visibles a una hora concreta también cambian a lo largo del año, a medida que la Tierra gira alrededor del Sol.',
      },
      {
        q: '¿Puedo ver el cielo de otra fecha u hora?',
        a: 'Sí. Elige cualquier fecha y hora entre 1900 y 2100 encima del mapa; la dirección de la página cambia para que puedas compartir ese momento. Los planetas que están bajo el horizonte aparecen con la hora de su próxima salida.',
      },
    ],
    pt: [
      {
        q: 'Como usar um mapa celeste?',
        a: 'O mapa mostra todo o céu acima de você, com o horizonte na borda e o ponto bem acima da sua cabeça no centro. Fique de frente para a direção marcada embaixo e segure o mapa no alto: o que está baixo desse lado do mapa está baixo nessa direção do céu.',
      },
      {
        q: 'Por que as estrelas se movem no céu?',
        a: 'A Terra gira uma vez por dia, então as estrelas nascem no leste e se põem no oeste, cerca de 15° por hora. As estrelas perto do polo celeste giram em volta dele e nunca se põem. As estrelas visíveis num certo horário também mudam ao longo do ano, conforme a Terra gira em volta do Sol.',
      },
      {
        q: 'Dá para ver o céu de outra data ou horário?',
        a: 'Sim. Escolha qualquer data e horário entre 1900 e 2100 acima do mapa; o endereço da página muda para você compartilhar esse momento. Os planetas abaixo do horizonte aparecem com o horário em que nascem de novo.',
      },
    ],
    de: [
      {
        q: 'Wie benutzt man eine Sternkarte?',
        a: 'Die Karte zeigt den ganzen Himmel über Ihnen, mit dem Horizont am Rand und dem Punkt genau über Ihrem Kopf in der Mitte. Stellen Sie sich in die unten angegebene Richtung und halten Sie die Karte hoch: Was auf dieser Seite der Karte tief steht, steht in dieser Richtung tief am Himmel.',
      },
      {
        q: 'Warum wandern die Sterne über den Himmel?',
        a: 'Die Erde dreht sich einmal am Tag, deshalb gehen die Sterne im Osten auf und im Westen unter, etwa 15° pro Stunde. Sterne nahe dem Himmelspol kreisen um ihn und gehen nie unter. Welche Sterne zu einer bestimmten Uhrzeit zu sehen sind, ändert sich außerdem im Lauf des Jahres, während die Erde die Sonne umrundet.',
      },
      {
        q: 'Kann ich den Himmel zu einem anderen Datum oder einer anderen Uhrzeit sehen?',
        a: 'Ja. Wählen Sie über der Karte ein beliebiges Datum und eine Uhrzeit zwischen 1900 und 2100; die Adresse der Seite ändert sich, sodass Sie diesen Moment teilen können. Planeten unter dem Horizont stehen mit ihrem nächsten Aufgang in der Liste.',
      },
    ],
    fr: [
      {
        q: 'Comment utiliser une carte du ciel ?',
        a: 'La carte montre tout le ciel au-dessus de vous, avec l’horizon sur le bord et le point juste au-dessus de votre tête au centre. Tournez-vous vers la direction indiquée en bas et tenez la carte en l’air : ce qui est bas de ce côté de la carte est bas dans cette direction du ciel.',
      },
      {
        q: 'Pourquoi les étoiles bougent-elles dans le ciel ?',
        a: 'La Terre tourne sur elle-même une fois par jour : les étoiles se lèvent à l’est et se couchent à l’ouest, d’environ 15° par heure. Les étoiles proches du pôle céleste tournent autour de lui sans jamais se coucher. Les étoiles visibles à une heure donnée changent aussi au fil de l’année, à mesure que la Terre tourne autour du Soleil.',
      },
      {
        q: 'Puis-je voir le ciel à une autre date ou heure ?',
        a: 'Oui. Choisissez n’importe quelle date et heure entre 1900 et 2100 au-dessus de la carte ; l’adresse de la page change pour que vous puissiez partager ce moment. Les planètes sous l’horizon sont listées avec l’heure de leur prochain lever.',
      },
    ],
  },
  '/stargazing-forecast': {
    es: [
      {
        q: '¿Es buena noche para ver las estrellas?',
        a: 'La previsión de arriba puntúa cada noche según las nubes durante las horas de oscuridad, el brillo de la Luna y lo oscuro que se pone el cielo. Lo mejor es un cielo despejado con la Luna bajo el horizonte; incluso una noche despejada cerca de la luna llena apaga los objetos débiles.',
      },
      {
        q: '¿Qué son la estabilidad y la transparencia del cielo?',
        a: 'La estabilidad («seeing») indica lo quieto que está el aire: si es mala, los planetas y las estrellas dobles se ven borrosos en un telescopio. La transparencia indica lo limpio que está el aire: si es mala por la bruma o la humedad, las galaxias y nebulosas débiles se apagan.',
      },
    ],
    pt: [
      {
        q: 'Hoje é uma boa noite para ver as estrelas?',
        a: 'A previsão acima dá uma nota para cada noite pelas nuvens nas horas escuras, pelo brilho da Lua e por quanto o céu escurece. O melhor é céu limpo com a Lua abaixo do horizonte; mesmo uma noite limpa perto da lua cheia apaga os objetos fracos.',
      },
      {
        q: 'O que são estabilidade e transparência do céu?',
        a: 'A estabilidade (“seeing”) mostra o quanto o ar está parado: com estabilidade ruim, planetas e estrelas duplas ficam borrados no telescópio. A transparência mostra o quanto o ar está limpo: com transparência ruim, por névoa ou umidade, galáxias e nebulosas fracas somem.',
      },
    ],
    de: [
      {
        q: 'Ist heute eine gute Nacht zum Sterne beobachten?',
        a: 'Die Vorhersage oben bewertet jede Nacht nach der Bewölkung in den dunklen Stunden, der Helligkeit des Mondes und danach, wie dunkel es wird. Am besten ist ein klarer Himmel ohne Mond; selbst eine klare Nacht um Vollmond lässt schwache Objekte verblassen.',
      },
      {
        q: 'Was bedeuten Seeing und Transparenz?',
        a: 'Seeing beschreibt, wie ruhig die Luft ist: Bei schlechtem Seeing wirken Planeten und Doppelsterne im Teleskop verschwommen. Transparenz beschreibt, wie klar die Luft ist: Bei schlechter Transparenz durch Dunst oder Feuchtigkeit werden schwache Galaxien und Nebel blasser.',
      },
    ],
    fr: [
      {
        q: 'Est-ce une bonne nuit pour observer les étoiles ?',
        a: 'La prévision ci-dessus note chaque nuit selon les nuages pendant les heures sombres, l’éclat de la Lune et l’obscurité atteinte. L’idéal est un ciel dégagé avec la Lune couchée ; même une nuit claire proche de la pleine lune efface les objets faibles.',
      },
      {
        q: 'Que sont la turbulence et la transparence ?',
        a: 'La turbulence (le « seeing ») mesure la stabilité de l’air : quand elle est forte, les planètes et les étoiles doubles sont floues au télescope. La transparence mesure la pureté de l’air : quand elle est mauvaise à cause de la brume ou de l’humidité, les galaxies et nébuleuses faibles pâlissent.',
      },
    ],
  },
  '/sun-path': {
    es: [
      {
        q: '¿Qué inclinación deben tener mis placas solares?',
        a: 'Para obtener la mayor energía a lo largo del año, inclina las placas fijas más o menos lo mismo que tu latitud, orientadas al sur en el hemisferio norte (al norte en el sur). Más inclinadas favorecen el invierno; más planas, el verano. La página calcula los mejores ángulos para tu lugar.',
      },
      {
        q: '¿Por dónde sale y se pone el Sol a lo largo del año?',
        a: 'Exactamente por el este y el oeste solo en los equinoccios. En verano sale al norte del este y se pone al norte del oeste (en el hemisferio norte), y en invierno al sur de ellos. El gráfico muestra la trayectoria del Sol en cualquier fecha.',
      },
    ],
    pt: [
      {
        q: 'Qual deve ser a inclinação das minhas placas solares?',
        a: 'Para gerar o máximo de energia ao longo do ano, incline as placas fixas mais ou menos igual à sua latitude, voltadas para o norte no Hemisfério Sul (para o sul no Norte). Mais inclinadas favorecem o inverno; mais planas, o verão. A página calcula os melhores ângulos para o seu local.',
      },
      {
        q: 'Onde o Sol nasce e se põe ao longo do ano?',
        a: 'Exatamente no leste e no oeste só nos equinócios. No Hemisfério Sul, no verão ele nasce ao sul do leste e se põe ao sul do oeste, e no inverno ao norte deles (no Hemisfério Norte é o contrário). O gráfico mostra a trajetória do Sol em qualquer data.',
      },
    ],
    de: [
      {
        q: 'Welchen Neigungswinkel sollten meine Solarmodule haben?',
        a: 'Für den größten Jahresertrag neigen Sie fest montierte Module etwa um Ihren Breitengrad, nach Süden ausgerichtet auf der Nordhalbkugel (nach Norden auf der Südhalbkugel). Steiler begünstigt den Winter, flacher den Sommer. Die Seite berechnet die besten Winkel für Ihren Ort.',
      },
      {
        q: 'Wo geht die Sonne im Lauf des Jahres auf und unter?',
        a: 'Genau im Osten und Westen nur zu den Tagundnachtgleichen. Im Sommer geht sie (auf der Nordhalbkugel) nördlich von Osten auf und nördlich von Westen unter, im Winter südlich davon. Das Diagramm zeigt den Sonnenverlauf für jedes Datum.',
      },
    ],
    fr: [
      {
        q: 'Quelle inclinaison pour mes panneaux solaires ?',
        a: 'Pour produire le plus d’énergie sur l’année, inclinez les panneaux fixes à peu près selon votre latitude, orientés au sud dans l’hémisphère Nord (au nord dans l’hémisphère Sud). Plus inclinés, ils favorisent l’hiver ; plus à plat, l’été. La page calcule les meilleurs angles pour votre lieu.',
      },
      {
        q: 'Où le Soleil se lève-t-il et se couche-t-il au fil de l’année ?',
        a: 'Plein est et plein ouest seulement aux équinoxes. En été, il se lève au nord de l’est et se couche au nord de l’ouest (dans l’hémisphère Nord), et en hiver au sud de ces points. Le graphique montre la course du Soleil à n’importe quelle date.',
      },
    ],
  },
  '/solar-cycle': {
    es: [
      {
        q: '¿Qué es el ciclo solar?',
        a: 'La actividad del Sol sube y baja en unos 11 años, desde el mínimo solar, con pocas manchas, hasta el máximo solar, con muchas manchas, fulguraciones y tormentas. El ciclo actual, el número 25, empezó en diciembre de 2019.',
      },
      {
        q: '¿Influye el ciclo solar en las auroras?',
        a: 'Sí. Las tormentas geomagnéticas fuertes y las auroras lejos de los polos son más frecuentes alrededor del máximo solar y en los años justo después.',
      },
    ],
    pt: [
      {
        q: 'O que é o ciclo solar?',
        a: 'A atividade do Sol sobe e desce em cerca de 11 anos, do mínimo solar, com poucas manchas, ao máximo solar, com muitas manchas, explosões e tempestades. O ciclo atual, o de número 25, começou em dezembro de 2019.',
      },
      {
        q: 'O ciclo solar afeta as auroras?',
        a: 'Sim. Tempestades geomagnéticas fortes e auroras longe dos polos são mais comuns perto do máximo solar e nos anos logo depois dele.',
      },
    ],
    de: [
      {
        q: 'Was ist der Sonnenzyklus?',
        a: 'Die Aktivität der Sonne steigt und fällt in etwa 11 Jahren, vom Sonnenminimum mit wenigen Flecken bis zum Sonnenmaximum mit vielen Flecken, Flares und Stürmen. Der aktuelle Zyklus, Nummer 25, begann im Dezember 2019.',
      },
      {
        q: 'Beeinflusst der Sonnenzyklus die Polarlichter?',
        a: 'Ja. Starke geomagnetische Stürme und Polarlichter fern der Pole sind um das Sonnenmaximum und in den Jahren kurz danach häufiger.',
      },
    ],
    fr: [
      {
        q: 'Qu’est-ce que le cycle solaire ?',
        a: 'L’activité du Soleil monte et descend sur environ 11 ans, du minimum solaire, avec peu de taches, au maximum solaire, avec beaucoup de taches, d’éruptions et de tempêtes. Le cycle actuel, le numéro 25, a commencé en décembre 2019.',
      },
      {
        q: 'Le cycle solaire influence-t-il les aurores ?',
        a: 'Oui. Les fortes tempêtes géomagnétiques et les aurores loin des pôles sont plus fréquentes autour du maximum solaire et dans les années qui suivent.',
      },
    ],
  },
  '/starlink': {
    es: [
      {
        q: '¿Qué es esa fila de luces en el cielo?',
        a: 'Casi seguro un «tren» de Starlink: satélites lanzados juntos que todavía van en fila mientras suben su órbita en los días posteriores al lanzamiento. Los trenes se apagan a medida que los satélites se separan y se giran para reflejar menos luz.',
      },
      {
        q: '¿Puedo ver Starlink esta noche?',
        a: 'La lista muestra los pasos sobre tu lugar de los grupos de Starlink lanzados hace poco. Los satélites Starlink más antiguos brillan mucho menos y cuesta verlos.',
      },
    ],
    pt: [
      {
        q: 'O que é essa fila de luzes no céu?',
        a: 'Quase com certeza um “trem” da Starlink: satélites lançados juntos que ainda seguem em fila enquanto sobem a órbita nos dias depois do lançamento. Os trens somem conforme os satélites se espalham e viram para refletir menos luz.',
      },
      {
        q: 'Dá para ver a Starlink esta noite?',
        a: 'A lista mostra as passagens sobre o seu local dos grupos da Starlink lançados há pouco. Os satélites Starlink mais antigos brilham muito menos e são difíceis de ver.',
      },
    ],
    de: [
      {
        q: 'Was ist die Lichterkette am Himmel?',
        a: 'Fast sicher eine Starlink-„Kette“: gemeinsam gestartete Satelliten, die in den Tagen nach dem Start noch dicht hintereinander fliegen, während sie ihre Bahn anheben. Die Ketten verblassen, wenn sich die Satelliten verteilen und so drehen, dass sie weniger blenden.',
      },
      {
        q: 'Kann ich Starlink heute Nacht sehen?',
        a: 'Die Liste zeigt Überflüge kürzlich gestarteter Starlink-Gruppen über Ihrem Ort. Ältere Starlink-Satelliten sind viel lichtschwächer und schwer zu sehen.',
      },
    ],
    fr: [
      {
        q: 'Quelle est cette file de lumières dans le ciel ?',
        a: 'Presque certainement un « train » Starlink : des satellites lancés ensemble, encore alignés pendant qu’ils relèvent leur orbite dans les jours qui suivent le lancement. Les trains s’effacent à mesure que les satellites s’écartent et s’orientent pour moins éblouir.',
      },
      {
        q: 'Puis-je voir Starlink ce soir ?',
        a: 'La liste montre les passages au-dessus de chez vous des groupes Starlink lancés récemment. Les satellites Starlink plus anciens sont bien plus faibles et difficiles à voir.',
      },
    ],
  },
  '/space-junk': {
    es: [
      {
        q: '¿Cuánta basura espacial hay?',
        a: 'Decenas de miles de objetos seguidos de más de unos 10 cm, y millones de fragmentos más pequeños según las estimaciones. La página cuenta los objetos seguidos por tipo a partir del catálogo público de satélites.',
      },
      {
        q: '¿Cae la basura espacial a la Tierra?',
        a: 'Sí, todos los días, pero casi toda se desintegra. Los objetos más grandes a veces sobreviven en trozos, que suelen caer al océano.',
      },
      {
        q: '¿Cuántos fragmentos de basura espacial son demasiado pequeños para seguirlos?',
        a: 'La Agencia Espacial Europea estima unos 1,5 millones de objetos de entre 1 y 10 cm y unos 230 millones de entre 1 mm y 1 cm, todo a partir de un modelo estadístico, porque solo se pueden seguir los objetos de unos 10 cm o más.',
      },
    ],
    pt: [
      {
        q: 'Quanto lixo espacial existe?',
        a: 'Dezenas de milhares de objetos rastreados com mais de cerca de 10 cm, e milhões de fragmentos menores, segundo as estimativas. A página conta os objetos rastreados por tipo a partir do catálogo público de satélites.',
      },
      {
        q: 'O lixo espacial cai na Terra?',
        a: 'Sim, todo dia, mas quase tudo se desintegra. Objetos maiores às vezes sobrevivem em pedaços, que costumam cair no oceano.',
      },
      {
        q: 'Quantos pedaços de lixo espacial são pequenos demais para rastrear?',
        a: 'A Agência Espacial Europeia estima cerca de 1,5 milhão de objetos entre 1 e 10 cm e cerca de 230 milhões entre 1 mm e 1 cm, tudo por um modelo estatístico, já que só dá para acompanhar objetos de uns 10 cm ou mais.',
      },
    ],
    de: [
      {
        q: 'Wie viel Weltraumschrott gibt es?',
        a: 'Zehntausende erfasste Objekte größer als etwa 10 cm und schätzungsweise Millionen kleinerer Bruchstücke. Die Seite zählt die erfassten Objekte nach Art aus dem öffentlichen Satellitenkatalog.',
      },
      {
        q: 'Fällt Weltraumschrott auf die Erde?',
        a: 'Ja, jeden Tag, aber fast alles verglüht. Größere Objekte überstehen den Wiedereintritt manchmal in Teilen, die meist ins Meer fallen.',
      },
      {
        q: 'Wie viele Trümmerteile sind zu klein zum Verfolgen?',
        a: 'Die Europäische Weltraumorganisation schätzt etwa 1,5 Millionen Objekte zwischen 1 und 10 cm und etwa 230 Millionen zwischen 1 mm und 1 cm, alles aus einem statistischen Modell, da sich nur Objekte ab etwa 10 cm verfolgen lassen.',
      },
    ],
    fr: [
      {
        q: 'Combien y a-t-il de débris spatiaux ?',
        a: 'Des dizaines de milliers d’objets suivis de plus de 10 cm environ, et des millions de fragments plus petits selon les estimations. La page compte les objets suivis par type à partir du catalogue public des satellites.',
      },
      {
        q: 'Les débris spatiaux tombent-ils sur Terre ?',
        a: 'Oui, tous les jours, mais presque tous se désintègrent. Les plus gros objets survivent parfois en morceaux, qui tombent le plus souvent dans l’océan.',
      },
      {
        q: 'Combien de débris sont trop petits pour être suivis ?',
        a: 'L’Agence spatiale européenne estime environ 1,5 million d’objets entre 1 et 10 cm et environ 230 millions entre 1 mm et 1 cm, le tout d’après un modèle statistique, car seuls les objets d’environ 10 cm ou plus peuvent être suivis.',
      },
    ],
  },
  '/spacecraft': {
    es: [
      {
        q: '¿Dónde está ahora la Voyager 1?',
        a: 'A más de 160 veces la distancia de la Tierra al Sol, en el espacio interestelar, donde entró en 2012. El contador de arriba muestra cómo su distancia aumenta unos 17 km cada segundo. En noviembre de 2026 se convirtió en la primera nave en estar a un día luz completo de la Tierra: las señales de radio tardan alrededor de un día en cada sentido.',
      },
      {
        q: '¿Sigue funcionando la Voyager 1?',
        a: 'Sí, con algunos instrumentos apagados para ahorrar energía. Su fuente de energía nuclear se debilita cada año, así que la NASA va apagando más instrumentos; se espera que el contacto termine en los próximos años.',
      },
      {
        q: '¿Cuánto tarda una señal en llegar a la Voyager 1?',
        a: 'Alrededor de un día en cada sentido desde finales de 2026, y un poco más cada año, así que una orden y su respuesta tardan unos dos días. Las fichas de arriba dan ahora mismo el tiempo de ida y el de ida y vuelta de cada nave.',
      },
      {
        q: '¿Qué nave está más lejos de la Tierra?',
        a: 'La Voyager 1, después la Voyager 2, luego las Pioneer 10 y 11, que dejaron de transmitir hace décadas, y después New Horizons. La Voyager 1 es además la que se aleja del Sol más deprisa, así que seguirá siendo la más lejana.',
      },
    ],
    pt: [
      {
        q: 'Onde está a Voyager 1 agora?',
        a: 'A mais de 160 vezes a distância da Terra ao Sol, no espaço interestelar, onde entrou em 2012. O contador acima mostra a distância dela aumentando cerca de 17 km a cada segundo. Em novembro de 2026 ela se tornou a primeira nave a ficar a um dia-luz inteiro da Terra: os sinais de rádio levam cerca de um dia em cada sentido.',
      },
      {
        q: 'A Voyager 1 ainda funciona?',
        a: 'Sim, com alguns instrumentos desligados para poupar energia. A fonte de energia nuclear dela enfraquece todo ano, então a NASA vai desligando mais instrumentos; o contato deve acabar nos próximos anos.',
      },
      {
        q: 'Quanto tempo um sinal leva para chegar à Voyager 1?',
        a: 'Cerca de um dia em cada sentido desde o fim de 2026, e um pouco mais a cada ano, então um comando e a resposta levam uns dois dias. Os cartões acima mostram agora o tempo de ida e o de ida e volta de cada nave.',
      },
      {
        q: 'Qual nave está mais longe da Terra?',
        a: 'A Voyager 1, depois a Voyager 2, em seguida as Pioneer 10 e 11, que pararam de transmitir há décadas, e então a New Horizons. A Voyager 1 também é a que se afasta do Sol mais rápido, então vai continuar sendo a mais distante.',
      },
    ],
    de: [
      {
        q: 'Wo ist Voyager 1 jetzt?',
        a: 'Mehr als 160-mal so weit von der Sonne entfernt wie die Erde, im interstellaren Raum, den sie 2012 erreicht hat. Der Zähler oben zeigt, wie ihre Entfernung jede Sekunde um etwa 17 km wächst. Im November 2026 wurde sie die erste Raumsonde, die einen ganzen Lichttag von der Erde entfernt ist: Funksignale brauchen in jede Richtung etwa einen Tag.',
      },
      {
        q: 'Funktioniert Voyager 1 noch?',
        a: 'Ja, aber einige Instrumente sind abgeschaltet, um Strom zu sparen. Ihre nukleare Energiequelle wird jedes Jahr schwächer, deshalb schaltet die NASA nach und nach weitere Instrumente ab; der Kontakt dürfte in den nächsten Jahren enden.',
      },
      {
        q: 'Wie lange braucht ein Signal zu Voyager 1?',
        a: 'Seit Ende 2026 etwa einen Tag in jede Richtung, und jedes Jahr etwas länger; ein Befehl und seine Antwort brauchen also etwa zwei Tage. Die Karten oben zeigen die einfache Laufzeit und die Zeit für Hin- und Rückweg jeder Sonde im Moment.',
      },
      {
        q: 'Welche Raumsonde ist am weitesten von der Erde entfernt?',
        a: 'Voyager 1, dann Voyager 2, dann Pioneer 10 und 11, die schon vor Jahrzehnten verstummt sind, dann New Horizons. Voyager 1 entfernt sich auch schneller von der Sonne als alle anderen und bleibt deshalb die fernste.',
      },
    ],
    fr: [
      {
        q: 'Où est Voyager 1 aujourd’hui ?',
        a: 'À plus de 160 fois la distance de la Terre au Soleil, dans l’espace interstellaire, où elle est entrée en 2012. Le compteur ci-dessus montre sa distance qui augmente d’environ 17 km chaque seconde. En novembre 2026, elle est devenue la première sonde à se trouver à un jour-lumière entier de la Terre : les signaux radio mettent environ un jour dans chaque sens.',
      },
      {
        q: 'Voyager 1 fonctionne-t-elle encore ?',
        a: 'Oui, avec certains instruments éteints pour économiser l’énergie. Sa source d’énergie nucléaire faiblit chaque année : la NASA éteint donc de plus en plus d’instruments, et le contact devrait prendre fin dans les prochaines années.',
      },
      {
        q: 'Combien de temps un signal met-il pour atteindre Voyager 1 ?',
        a: 'Environ un jour dans chaque sens depuis fin 2026, et un peu plus chaque année : une commande et sa réponse prennent donc environ deux jours. Les fiches ci-dessus donnent en ce moment le temps aller et le temps aller-retour de chaque sonde.',
      },
      {
        q: 'Quelle sonde est la plus éloignée de la Terre ?',
        a: 'Voyager 1, puis Voyager 2, puis Pioneer 10 et 11, devenues muettes il y a des décennies, puis New Horizons. Voyager 1 est aussi celle qui s’éloigne le plus vite du Soleil : elle restera donc la plus lointaine.',
      },
    ],
  },
};
