/**
 * Translation batch t12: the water cycle, wind forecast, Yellowstone, widgets and Webb images pages in Spanish,
 * Portuguese, German and French. Plain data only (no message files), because the shared tables that spread these
 * are part of every page's download.
 */
import type { Faq } from '../../lib/faqs';
import type { Locale } from '../locales';

type Twin = Partial<Record<Locale, string>> & { en: string };
type Intl4 = 'es' | 'pt' | 'de' | 'fr';
type Card = { to: string; title: string; text: string };

export const T12_TWINS: Twin[] = [
  { en: '/water-cycle', es: '/es/ciclo-del-agua', pt: '/pt/ciclo-da-agua', de: '/de/wasserkreislauf', fr: '/fr/cycle-de-l-eau' },
  { en: '/wind-forecast', es: '/es/prevision-del-viento', pt: '/pt/previsao-do-vento', de: '/de/windvorhersage', fr: '/fr/prevision-du-vent' },
  { en: '/yellowstone', es: '/es/volcan-yellowstone', pt: '/pt/vulcao-yellowstone', de: '/de/yellowstone-vulkan', fr: '/fr/volcan-yellowstone' },
  { en: '/widgets', es: '/es/widgets-gratis', pt: '/pt/widgets-gratis', de: '/de/kostenlose-widgets', fr: '/fr/widgets-gratuits' },
  {
    en: '/webb-images',
    es: '/es/imagenes-telescopio-james-webb',
    pt: '/pt/imagens-telescopio-james-webb',
    de: '/de/james-webb-bilder',
    fr: '/fr/images-telescope-james-webb',
  },
];

/** Short menu labels for the translated header menu. */
export const T12_NAV: Record<Intl4, Record<string, string>> = {
  es: {
    '/es/ciclo-del-agua': 'Ciclo del agua',
    '/es/prevision-del-viento': 'Viento',
    '/es/volcan-yellowstone': 'Yellowstone',
    '/es/imagenes-telescopio-james-webb': 'Imágenes del Webb',
    '/es/widgets-gratis': 'Widgets',
  },
  pt: {
    '/pt/ciclo-da-agua': 'Ciclo da água',
    '/pt/previsao-do-vento': 'Vento',
    '/pt/vulcao-yellowstone': 'Yellowstone',
    '/pt/imagens-telescopio-james-webb': 'Imagens do Webb',
    '/pt/widgets-gratis': 'Widgets',
  },
  de: {
    '/de/wasserkreislauf': 'Wasserkreislauf',
    '/de/windvorhersage': 'Wind',
    '/de/yellowstone-vulkan': 'Yellowstone',
    '/de/james-webb-bilder': 'Webb-Bilder',
    '/de/kostenlose-widgets': 'Widgets',
  },
  fr: {
    '/fr/cycle-de-l-eau': 'Cycle de l’eau',
    '/fr/prevision-du-vent': 'Vent',
    '/fr/volcan-yellowstone': 'Yellowstone',
    '/fr/images-telescope-james-webb': 'Images de Webb',
    '/fr/widgets-gratuits': 'Widgets',
  },
};

/** Cards on each language's home page. */
export const T12_CARDS: Record<Intl4, Card[]> = {
  es: [
    { to: '/es/prevision-del-viento', title: 'Previsión del viento', text: 'Viento medio, rachas y dirección hora a hora para los próximos dos días.' },
    { to: '/es/ciclo-del-agua', title: 'El ciclo del agua', text: 'Dónde está el agua de la Tierra, cómo se mueve y cuánto tiempo pasa en cada lugar.' },
    { to: '/es/volcan-yellowstone', title: 'Volcán Yellowstone hoy', text: 'El nivel de alerta del USGS y todos los sismos bajo el parque del último mes.' },
    { to: '/es/imagenes-telescopio-james-webb', title: 'Imágenes del James Webb', text: 'Las últimas imágenes del telescopio espacial y a qué distancia está ahora.' },
    { to: '/es/widgets-gratis', title: 'Widgets para tu web', text: 'Auroras, la Luna, el Sol, eclipses y sismos en tu propia web, gratis.' },
  ],
  pt: [
    { to: '/pt/previsao-do-vento', title: 'Previsão do vento', text: 'Vento médio, rajadas e direção hora a hora nos próximos dois dias.' },
    { to: '/pt/ciclo-da-agua', title: 'O ciclo da água', text: 'Onde está a água da Terra, como ela circula e quanto tempo fica em cada lugar.' },
    { to: '/pt/vulcao-yellowstone', title: 'Vulcão Yellowstone hoje', text: 'O nível de alerta do USGS e todos os tremores sob o parque no último mês.' },
    { to: '/pt/imagens-telescopio-james-webb', title: 'Imagens do James Webb', text: 'As últimas imagens do telescópio espacial e a que distância ele está agora.' },
    { to: '/pt/widgets-gratis', title: 'Widgets para o seu site', text: 'Auroras, a Lua, o Sol, eclipses e terremotos no seu próprio site, de graça.' },
  ],
  de: [
    { to: '/de/windvorhersage', title: 'Windvorhersage', text: 'Mittlerer Wind, Böen und Windrichtung Stunde für Stunde für zwei Tage.' },
    { to: '/de/wasserkreislauf', title: 'Der Wasserkreislauf', text: 'Wo das Wasser der Erde ist, wie es wandert und wie lange es wo bleibt.' },
    { to: '/de/yellowstone-vulkan', title: 'Yellowstone-Vulkan heute', text: 'Die Warnstufe des USGS und alle Erdbeben unter dem Park im letzten Monat.' },
    { to: '/de/james-webb-bilder', title: 'Bilder des James-Webb-Teleskops', text: 'Die neuesten Aufnahmen des Weltraumteleskops und wie weit es gerade entfernt ist.' },
    { to: '/de/kostenlose-widgets', title: 'Widgets für Ihre Website', text: 'Polarlicht, Mond, Sonne, Finsternisse und Erdbeben kostenlos auf Ihrer eigenen Seite.' },
  ],
  fr: [
    { to: '/fr/prevision-du-vent', title: 'Prévisions du vent', text: 'Vent moyen, rafales et direction heure par heure pour les deux prochains jours.' },
    { to: '/fr/cycle-de-l-eau', title: 'Le cycle de l’eau', text: 'Où se trouve l’eau de la Terre, comment elle circule et combien de temps elle reste à chaque étape.' },
    { to: '/fr/volcan-yellowstone', title: 'Volcan Yellowstone aujourd’hui', text: 'Le niveau d’alerte de l’USGS et tous les séismes sous le parc du dernier mois.' },
    { to: '/fr/images-telescope-james-webb', title: 'Images du télescope James Webb', text: 'Les dernières images du télescope spatial et sa distance actuelle.' },
    { to: '/fr/widgets-gratuits', title: 'Widgets pour votre site', text: 'Aurores, Lune, Soleil, éclipses et séismes sur votre propre site, gratuitement.' },
  ],
};

/** The pages' questions in each language (English ones are in lib/faqs). */
export const T12_FAQS: Record<string, Faq[]> = {
  '/es/widgets-gratis': [
    {
      q: '¿Cómo añado un widget a mi web?',
      a: 'Copia el código bajo el widget que quieras y pégalo en el HTML de tu página donde deba aparecer. En WordPress usa un bloque HTML personalizado; la mayoría de los creadores de webs tienen un bloque de «insertar» o de «código» que acepta el mismo código.',
    },
    {
      q: '¿De verdad son gratis?',
      a: 'Sí, sin registro y sin clave. Solo pedimos que mantengas el pequeño enlace a Planetary Now al pie de cada widget.',
    },
    {
      q: '¿Puedo mostrar otro lugar?',
      a: 'Sí. Los widgets de auroras, salida del sol y eclipses toman el lugar de la dirección del código (latitud, longitud y nombre). Elige otro lugar en cualquier página con selector de lugar antes de copiar, o cambia tú esos tres valores en el código.',
    },
    {
      q: '¿Los widgets rastrean a mis visitantes?',
      a: 'No. No ponen cookies ni cargan publicidad ni código de seguimiento, así que añadir uno no cambia lo que tu aviso de privacidad debe decir sobre el seguimiento.',
    },
  ],
  '/pt/widgets-gratis': [
    {
      q: 'Como adiciono um widget ao meu site?',
      a: 'Copie o código abaixo do widget que você quer e cole no HTML da sua página onde ele deve aparecer. No WordPress, use um bloco HTML personalizado; a maioria dos criadores de sites tem um bloco de “incorporar” ou de “código” que aceita o mesmo código.',
    },
    {
      q: 'São mesmo gratuitos?',
      a: 'Sim, sem cadastro e sem chave. Só pedimos que você mantenha o pequeno link para o Planetary Now no rodapé de cada widget.',
    },
    {
      q: 'Posso mostrar outro lugar?',
      a: 'Sim. Os widgets de aurora, nascer do sol e eclipse pegam o lugar do endereço no código (latitude, longitude e nome). Escolha outro lugar em qualquer página com seletor de lugar antes de copiar, ou mude você mesmo esses três valores no código.',
    },
    {
      q: 'Os widgets rastreiam meus visitantes?',
      a: 'Não. Eles não usam cookies nem carregam publicidade ou código de rastreamento, então adicionar um não muda o que seu aviso de privacidade precisa dizer sobre rastreamento.',
    },
  ],
  '/de/kostenlose-widgets': [
    {
      q: 'Wie baue ich ein Widget in meine Website ein?',
      a: 'Kopieren Sie den Code unter dem gewünschten Widget und fügen Sie ihn an der gewünschten Stelle in das HTML Ihrer Seite ein. In WordPress nutzen Sie dafür einen Block „Individuelles HTML“; die meisten Baukästen haben einen Einbettungs- oder Code-Block, der denselben Code annimmt.',
    },
    {
      q: 'Sind die Widgets wirklich kostenlos?',
      a: 'Ja, ohne Anmeldung und ohne Schlüssel. Wir bitten nur darum, den kleinen Link zu Planetary Now unten in jedem Widget stehen zu lassen.',
    },
    {
      q: 'Kann ich einen anderen Ort anzeigen?',
      a: 'Ja. Die Widgets für Polarlichter, Sonnenaufgang und Finsternisse nehmen den Ort aus der Adresse im Code (Breite, Länge und Name). Wählen Sie vor dem Kopieren auf einer beliebigen Seite mit Ortsauswahl einen anderen Ort, oder ändern Sie diese drei Werte selbst im Code.',
    },
    {
      q: 'Verfolgen die Widgets meine Besucher?',
      a: 'Nein. Sie setzen keine Cookies und laden weder Werbung noch Tracking-Code; ein Widget ändert also nichts an dem, was Ihre Datenschutzerklärung über Tracking sagen muss.',
    },
  ],
  '/fr/widgets-gratuits': [
    {
      q: 'Comment ajouter un widget à mon site ?',
      a: 'Copiez le code sous le widget voulu et collez-le dans le HTML de votre page, là où il doit apparaître. Dans WordPress, utilisez un bloc HTML personnalisé ; la plupart des créateurs de sites ont un bloc « intégrer » ou « code » qui accepte le même code.',
    },
    {
      q: 'Sont-ils vraiment gratuits ?',
      a: 'Oui, sans inscription et sans clé. Nous vous demandons seulement de garder le petit lien vers Planetary Now en bas de chaque widget.',
    },
    {
      q: 'Puis-je afficher un autre lieu ?',
      a: 'Oui. Les widgets d’aurores, de lever du soleil et d’éclipse prennent le lieu dans l’adresse du code (latitude, longitude et nom). Choisissez un autre lieu sur n’importe quelle page avec un sélecteur de lieu avant de copier, ou modifiez vous-même ces trois valeurs dans le code.',
    },
    {
      q: 'Les widgets pistent-ils mes visiteurs ?',
      a: 'Non. Ils ne déposent pas de cookies et ne chargent ni publicité ni code de pistage ; en ajouter un ne change donc rien à ce que votre politique de confidentialité doit dire du pistage.',
    },
  ],
  '/es/ciclo-del-agua': [
    {
      q: '¿Cuáles son las etapas del ciclo del agua?',
      a: 'Evaporación desde los océanos y la tierra, condensación en nubes, precipitación en forma de lluvia o nieve y acumulación en ríos, lagos, hielo y aguas subterráneas, desde donde el agua vuelve al mar.',
    },
    {
      q: '¿Cuánto tiempo pasa el agua en cada parte del ciclo?',
      a: 'Unos nueve días en el aire, de semanas a meses en los ríos, de décadas a siglos en los lagos y las aguas subterráneas, y miles de años en el océano profundo y los casquetes de hielo.',
    },
    {
      q: '¿Cuánta lluvia cae en la Tierra en un año?',
      a: 'Unos 486 000 kilómetros cúbicos, suficiente para cubrir todo el planeta con una capa de unos 95 cm. Cada año se evapora la misma cantidad.',
    },
  ],
  '/pt/ciclo-da-agua': [
    {
      q: 'Quais são as etapas do ciclo da água?',
      a: 'Evaporação dos oceanos e dos continentes, condensação em nuvens, precipitação como chuva ou neve e acúmulo em rios, lagos, gelo e água subterrânea, de onde a água volta para o mar.',
    },
    {
      q: 'Quanto tempo a água fica em cada parte do ciclo?',
      a: 'Cerca de nove dias no ar, de semanas a meses nos rios, de décadas a séculos nos lagos e na água subterrânea, e milhares de anos no oceano profundo e nas calotas de gelo.',
    },
    {
      q: 'Quanta chuva cai na Terra em um ano?',
      a: 'Cerca de 486.000 quilômetros cúbicos, o bastante para cobrir o planeta inteiro com uma camada de uns 95 cm. A mesma quantidade evapora todo ano.',
    },
  ],
  '/de/wasserkreislauf': [
    {
      q: 'Welche Stationen hat der Wasserkreislauf?',
      a: 'Verdunstung über Meer und Land, Kondensation zu Wolken, Niederschlag als Regen oder Schnee und Sammlung in Flüssen, Seen, Eis und Grundwasser, von wo das Wasser zurück ins Meer fließt.',
    },
    {
      q: 'Wie lange bleibt Wasser in jedem Teil des Kreislaufs?',
      a: 'Etwa neun Tage in der Luft, Wochen bis Monate in Flüssen, Jahrzehnte bis Jahrhunderte in Seen und im Grundwasser und Tausende Jahre in der Tiefsee und in den Eisschilden.',
    },
    {
      q: 'Wie viel Regen fällt jedes Jahr auf der Erde?',
      a: 'Etwa 486.000 Kubikkilometer, genug, um den ganzen Planeten rund 95 cm hoch zu bedecken. Dieselbe Menge verdunstet jedes Jahr wieder.',
    },
  ],
  '/fr/cycle-de-l-eau': [
    {
      q: 'Quelles sont les étapes du cycle de l’eau ?',
      a: 'L’évaporation depuis les océans et les terres, la condensation en nuages, les précipitations en pluie ou en neige, puis l’accumulation dans les rivières, les lacs, la glace et les nappes souterraines, d’où l’eau retourne à la mer.',
    },
    {
      q: 'Combien de temps l’eau reste-t-elle à chaque étape du cycle ?',
      a: 'Environ neuf jours dans l’air, des semaines à des mois dans les rivières, des décennies à des siècles dans les lacs et les nappes, et des milliers d’années dans l’océan profond et les calottes glaciaires.',
    },
    {
      q: 'Combien de pluie tombe sur la Terre en un an ?',
      a: 'Environ 486 000 kilomètres cubes, de quoi recouvrir toute la planète sur près de 95 cm. La même quantité s’évapore chaque année.',
    },
  ],
  '/es/prevision-del-viento': [
    {
      q: '¿Con cuánto viento es peligroso ir en bicicleta o de excursión?',
      a: 'Con rachas de más de unos 50 km/h cuesta mantener la bicicleta y es peligroso circular entre el tráfico; por encima de 70 km/h es peligroso caminar por crestas expuestas. Importan más las rachas que el viento medio.',
    },
    {
      q: '¿Qué diferencia hay entre la velocidad del viento y las rachas?',
      a: 'La velocidad del viento es la media de unos minutos; las rachas son picos breves, a menudo entre un 30 y un 50 % más fuertes. Los daños y el peligro vienen sobre todo de las rachas.',
    },
  ],
  '/pt/previsao-do-vento': [
    {
      q: 'Com quanto vento fica perigoso pedalar ou fazer trilha?',
      a: 'Com rajadas acima de uns 50 km/h fica difícil pedalar e perigoso andar de bicicleta no trânsito; acima de 70 km/h é perigoso caminhar em cristas expostas. As rajadas importam mais que o vento médio.',
    },
    {
      q: 'Qual é a diferença entre velocidade do vento e rajadas?',
      a: 'A velocidade do vento é a média de alguns minutos; rajadas são picos curtos, muitas vezes de 30% a 50% mais fortes. Os danos e o perigo vêm sobretudo das rajadas.',
    },
  ],
  '/de/windvorhersage': [
    {
      q: 'Ab welcher Windstärke wird Radfahren oder Wandern gefährlich?',
      a: 'Böen über etwa 50 km/h machen Radfahren mühsam und im Verkehr gefährlich; über 70 km/h wird es auf ausgesetzten Graten gefährlich. Entscheidend sind die Böen, nicht der mittlere Wind.',
    },
    {
      q: 'Was ist der Unterschied zwischen Windgeschwindigkeit und Böen?',
      a: 'Die Windgeschwindigkeit ist der Mittelwert über einige Minuten; Böen sind kurze Spitzen, oft 30 bis 50 % stärker. Schäden und Gefahr gehen vor allem von den Böen aus.',
    },
  ],
  '/fr/prevision-du-vent': [
    {
      q: 'À partir de quel vent est-il dangereux de faire du vélo ou de randonner ?',
      a: 'Au-delà de rafales d’environ 50 km/h, le vélo devient difficile et dangereux dans la circulation ; au-delà de 70 km/h, marcher sur une crête exposée est dangereux. Ce sont les rafales qui comptent, plus que le vent moyen.',
    },
    {
      q: 'Quelle est la différence entre vitesse du vent et rafales ?',
      a: 'La vitesse du vent est une moyenne sur quelques minutes ; les rafales sont de brèves pointes, souvent 30 à 50 % plus fortes. Les dégâts et le danger viennent surtout des rafales.',
    },
  ],
  '/es/volcan-yellowstone': [
    {
      q: '¿Va a entrar en erupción Yellowstone?',
      a: 'No hay ningún indicio. El Observatorio Vulcanológico de Yellowstone del USGS calcula que la probabilidad de una gran erupción formadora de caldera en un año cualquiera es de alrededor de 1 entre 730 000. Lo más probable en el futuro son explosiones hidrotermales, que ocurren cada pocos años, y pequeños enjambres de sismos. El nivel de alerta actual aparece arriba.',
    },
    {
      q: '¿Por qué hay tantos sismos en Yellowstone?',
      a: 'Los fluidos calientes y el magma bajo el parque se mueven y agrietan la roca, y el suelo sube y baja lentamente. Yellowstone suele tener entre 1000 y 3000 sismos pequeños al año, a menudo en enjambres. Es normal en la zona.',
    },
    {
      q: '¿Cuándo fue la última erupción de Yellowstone?',
      a: 'Las últimas coladas de lava fueron hace unos 70 000 años. La última de sus tres grandes erupciones formadoras de caldera fue hace unos 631 000 años.',
    },
  ],
  '/pt/vulcao-yellowstone': [
    {
      q: 'Yellowstone vai entrar em erupção?',
      a: 'Não há nenhum sinal disso. O Observatório Vulcanológico de Yellowstone, do USGS, calcula a chance de uma grande erupção formadora de caldeira em qualquer ano em cerca de 1 em 730.000. O mais provável no futuro são explosões hidrotermais, que acontecem a cada poucos anos, e pequenos enxames de tremores. O nível de alerta atual aparece acima.',
    },
    {
      q: 'Por que Yellowstone tem tantos tremores?',
      a: 'Fluidos quentes e magma sob o parque se movem e racham a rocha, e o solo sobe e desce lentamente. Yellowstone costuma ter de 1.000 a 3.000 pequenos tremores por ano, muitas vezes em enxames. Isso é normal na região.',
    },
    {
      q: 'Quando foi a última erupção de Yellowstone?',
      a: 'Os últimos derrames de lava foram há cerca de 70.000 anos. A última das suas três grandes erupções formadoras de caldeira foi há cerca de 631.000 anos.',
    },
  ],
  '/de/yellowstone-vulkan': [
    {
      q: 'Bricht der Yellowstone bald aus?',
      a: 'Dafür gibt es keine Anzeichen. Das Yellowstone Volcano Observatory des USGS beziffert die Wahrscheinlichkeit eines großen, calderabildenden Ausbruchs in einem beliebigen Jahr auf etwa 1 zu 730.000. Am wahrscheinlichsten sind künftig hydrothermale Explosionen, die alle paar Jahre vorkommen, und kleine Erdbebenschwärme. Die aktuelle Warnstufe steht oben.',
    },
    {
      q: 'Warum gibt es im Yellowstone so viele Erdbeben?',
      a: 'Heiße Fluide und Magma unter dem Park bewegen sich und brechen das Gestein, und der Boden hebt und senkt sich langsam. Yellowstone hat meist 1000 bis 3000 kleine Erdbeben im Jahr, oft in Schwärmen. Das ist für die Gegend normal.',
    },
    {
      q: 'Wann ist der Yellowstone zuletzt ausgebrochen?',
      a: 'Die letzten Lavaströme gab es vor etwa 70.000 Jahren. Der letzte seiner drei riesigen, calderabildenden Ausbrüche liegt etwa 631.000 Jahre zurück.',
    },
  ],
  '/fr/volcan-yellowstone': [
    {
      q: 'Yellowstone va-t-il entrer en éruption ?',
      a: 'Rien ne l’indique. L’observatoire volcanologique de Yellowstone de l’USGS estime la probabilité d’une grande éruption formant une caldeira, une année donnée, à environ 1 sur 730 000. Les événements les plus probables sont des explosions hydrothermales, qui se produisent tous les quelques ans, et de petits essaims de séismes. Le niveau d’alerte actuel figure plus haut.',
    },
    {
      q: 'Pourquoi y a-t-il autant de séismes à Yellowstone ?',
      a: 'Les fluides chauds et le magma sous le parc se déplacent et fissurent la roche, et le sol se soulève et s’affaisse lentement. Yellowstone connaît en général 1 000 à 3 000 petits séismes par an, souvent en essaims. C’est normal dans la région.',
    },
    {
      q: 'Quand Yellowstone est-il entré en éruption pour la dernière fois ?',
      a: 'Les dernières coulées de lave remontent à environ 70 000 ans. La dernière de ses trois éruptions géantes formant une caldeira date d’environ 631 000 ans.',
    },
  ],
  '/es/imagenes-telescopio-james-webb': [
    {
      q: '¿Qué es el telescopio espacial James Webb?',
      a: 'El mayor telescopio espacial lanzado hasta ahora, con un espejo de 6,5 m, construido por la NASA, la ESA y la Agencia Espacial Canadiense. Observa en infrarrojo, a través del polvo y hasta las primeras galaxias, desde una órbita a unos 1,5 millones de km de la Tierra.',
    },
    {
      q: '¿Las imágenes del Webb tienen los colores reales?',
      a: 'No. El Webb capta luz infrarroja, invisible para nuestros ojos, así que a cada filtro se le asigna un color visible: normalmente azul para las longitudes de onda más cortas y rojo para las más largas.',
    },
    {
      q: '¿Dónde está ahora el telescopio James Webb?',
      a: 'En una órbita en bucle alrededor del punto L2 del sistema Sol-Tierra, a unos 1,5 millones de km de la Tierra, en el lado opuesto al Sol. El recuadro del principio de esta página da su distancia en este momento, según el seguimiento del JPL de la NASA.',
    },
    {
      q: '¿Qué diferencia hay entre las imágenes de NIRCam y de MIRI?',
      a: 'NIRCam capta infrarrojo cercano, así que las estrellas y las galaxias se ven nítidas y brillantes. MIRI capta infrarrojo medio, de longitud de onda más larga, que emite el polvo templado, así que las nebulosas parecen humo y la mayoría de las estrellas casi desaparecen. Muchas publicaciones combinan las dos.',
    },
  ],
  '/pt/imagens-telescopio-james-webb': [
    {
      q: 'O que é o telescópio espacial James Webb?',
      a: 'O maior telescópio espacial já lançado, com um espelho de 6,5 m, construído pela NASA, pela ESA e pela Agência Espacial Canadense. Ele observa no infravermelho, através da poeira e até as primeiras galáxias, de uma órbita a cerca de 1,5 milhão de km da Terra.',
    },
    {
      q: 'As imagens do Webb têm as cores reais?',
      a: 'Não. O Webb capta luz infravermelha, invisível aos nossos olhos, então cada filtro recebe uma cor visível: em geral azul para os comprimentos de onda mais curtos e vermelho para os mais longos.',
    },
    {
      q: 'Onde está o telescópio James Webb agora?',
      a: 'Numa órbita em laço em torno do ponto L2 do sistema Sol-Terra, a cerca de 1,5 milhão de km da Terra, no lado oposto ao Sol. O quadro no alto desta página mostra a distância dele agora, segundo o rastreamento do JPL da NASA.',
    },
    {
      q: 'Qual é a diferença entre as imagens do NIRCam e do MIRI?',
      a: 'O NIRCam capta o infravermelho próximo, então estrelas e galáxias aparecem nítidas e brilhantes. O MIRI capta o infravermelho médio, de comprimento de onda mais longo, emitido pela poeira morna, então as nebulosas parecem fumaça e a maioria das estrelas quase some. Muitas divulgações combinam os dois.',
    },
  ],
  '/de/james-webb-bilder': [
    {
      q: 'Was ist das James-Webb-Weltraumteleskop?',
      a: 'Das größte je gestartete Weltraumteleskop, mit einem 6,5-Meter-Spiegel, gebaut von NASA, ESA und der Kanadischen Weltraumagentur. Es beobachtet im Infraroten, durch Staub hindurch und bis zu den ersten Galaxien, aus einer Umlaufbahn etwa 1,5 Millionen km von der Erde entfernt.',
    },
    {
      q: 'Zeigen die Webb-Bilder echte Farben?',
      a: 'Nein. Webb sieht Infrarotlicht, das für unsere Augen unsichtbar ist. Deshalb bekommt jeder Filter eine sichtbare Farbe, meist Blau für die kürzesten und Rot für die längsten Wellenlängen.',
    },
    {
      q: 'Wo ist das James-Webb-Teleskop jetzt?',
      a: 'Auf einer schleifenförmigen Bahn um den Lagrange-Punkt L2 von Sonne und Erde, etwa 1,5 Millionen km von der Erde entfernt auf der sonnenabgewandten Seite. Der Kasten oben auf dieser Seite zeigt seine aktuelle Entfernung laut NASA JPL.',
    },
    {
      q: 'Was ist der Unterschied zwischen NIRCam- und MIRI-Bildern?',
      a: 'NIRCam sieht nahes Infrarot, daher wirken Sterne und Galaxien scharf und hell. MIRI sieht längerwelliges, mittleres Infrarot, das warmer Staub abstrahlt: Nebel wirken rauchig, die meisten Sterne verschwinden fast. Viele Veröffentlichungen kombinieren beide.',
    },
  ],
  '/fr/images-telescope-james-webb': [
    {
      q: 'Qu’est-ce que le télescope spatial James Webb ?',
      a: 'Le plus grand télescope spatial jamais lancé, avec un miroir de 6,5 m, construit par la NASA, l’ESA et l’Agence spatiale canadienne. Il observe dans l’infrarouge, à travers la poussière et jusqu’aux premières galaxies, depuis une orbite à environ 1,5 million de km de la Terre.',
    },
    {
      q: 'Les images de Webb sont-elles en vraies couleurs ?',
      a: 'Non. Webb capte la lumière infrarouge, invisible pour nos yeux : chaque filtre reçoit donc une couleur visible, en général le bleu pour les longueurs d’onde les plus courtes et le rouge pour les plus longues.',
    },
    {
      q: 'Où se trouve le télescope James Webb en ce moment ?',
      a: 'Sur une orbite en boucle autour du point L2 du système Soleil-Terre, à environ 1,5 million de km de la Terre, du côté opposé au Soleil. L’encadré en haut de cette page donne sa distance actuelle, d’après le suivi du JPL de la NASA.',
    },
    {
      q: 'Quelle différence entre les images de NIRCam et de MIRI ?',
      a: 'NIRCam voit le proche infrarouge : les étoiles et les galaxies paraissent nettes et brillantes. MIRI voit l’infrarouge moyen, de plus grande longueur d’onde, émis par la poussière tiède : les nébuleuses semblent enfumées et la plupart des étoiles disparaissent presque. Beaucoup de publications combinent les deux.',
    },
  ],
};
