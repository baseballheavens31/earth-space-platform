/**
 * Translation batch t13: the astronomy calendar and My places in Spanish, Portuguese, German and French.
 * Plain data only (no message files), because the shared tables that spread these are part of every page's download.
 * My places is personal and stays noindex in every language (its message file says so; lib/simpleRoutes passes it on).
 */
import type { Faq } from '../../lib/faqs';
import type { Locale } from '../locales';

type Twin = Partial<Record<Locale, string>> & { en: string };
type Intl4 = 'es' | 'pt' | 'de' | 'fr';
type Card = { to: string; title: string; text: string };

export const T13_TWINS: Twin[] = [
  {
    en: '/astronomy-calendar',
    es: '/es/calendario-astronomico',
    pt: '/pt/calendario-astronomico',
    de: '/de/astronomie-kalender',
    fr: '/fr/calendrier-astronomique',
  },
  { en: '/my-places', es: '/es/mis-lugares', pt: '/pt/meus-lugares', de: '/de/meine-orte', fr: '/fr/mes-lieux' },
];

/** Short menu labels for the translated header menu. */
export const T13_NAV: Record<Intl4, Record<string, string>> = {
  es: { '/es/calendario-astronomico': 'Calendario astronómico', '/es/mis-lugares': 'Mis lugares' },
  pt: { '/pt/calendario-astronomico': 'Calendário astronômico', '/pt/meus-lugares': 'Meus lugares' },
  de: { '/de/astronomie-kalender': 'Astronomie-Kalender', '/de/meine-orte': 'Meine Orte' },
  fr: { '/fr/calendrier-astronomique': 'Calendrier astronomique', '/fr/mes-lieux': 'Mes lieux' },
};

/** Cards on each language's home page (every menu page has one). */
export const T13_CARDS: Record<Intl4, Card[]> = {
  es: [
    {
      to: '/es/calendario-astronomico',
      title: 'Calendario astronómico',
      text: 'Lunas llenas, lluvias de estrellas, eclipses, equinoccios y conjunciones del año, en tu hora y listos para tu calendario.',
    },
    {
      to: '/es/mis-lugares',
      title: 'Mis lugares',
      text: 'Todos tus lugares guardados a la vez: hora, sol, cielo, auroras, tiempo y sismos cercanos.',
    },
  ],
  pt: [
    {
      to: '/pt/calendario-astronomico',
      title: 'Calendário astronômico',
      text: 'Luas cheias, chuvas de meteoros, eclipses, equinócios e conjunções do ano, no seu fuso e prontos para a sua agenda.',
    },
    {
      to: '/pt/meus-lugares',
      title: 'Meus lugares',
      text: 'Todos os seus lugares salvos lado a lado: hora, sol, céu, auroras, tempo e terremotos por perto.',
    },
  ],
  de: [
    {
      to: '/de/astronomie-kalender',
      title: 'Astronomie-Kalender',
      text: 'Vollmonde, Sternschnuppen, Finsternisse, Tagundnachtgleichen und Konjunktionen des Jahres, in Ihrer Zeitzone und für Ihren Kalender.',
    },
    {
      to: '/de/meine-orte',
      title: 'Meine Orte',
      text: 'Alle gespeicherten Orte nebeneinander: Uhrzeit, Sonne, Himmel, Polarlicht, Wetter und Erdbeben in der Nähe.',
    },
  ],
  fr: [
    {
      to: '/fr/calendrier-astronomique',
      title: 'Calendrier astronomique',
      text: 'Pleines lunes, étoiles filantes, éclipses, équinoxes et conjonctions de l’année, à votre heure et prêts pour votre agenda.',
    },
    {
      to: '/fr/mes-lieux',
      title: 'Mes lieux',
      text: 'Tous vos lieux enregistrés côte à côte : heure, soleil, ciel, aurores, météo et séismes proches.',
    },
  ],
};

export const T13_FAQS: Record<string, Faq[]> = {
  '/es/calendario-astronomico': [
    {
      q: '¿Qué eventos astronómicos hay este año?',
      a: 'Cada año tiene unas 12 o 13 lunas llenas y otras tantas lunas nuevas, de cuatro a siete eclipses de Sol y de Luna (contando los penumbrales, poco visibles), los máximos de las grandes lluvias de estrellas, dos solsticios, dos equinoccios y las oposiciones de los planetas exteriores. El calendario los recoge todos para el año que elijas, junto con las conjunciones cercanas de planetas y de la Luna.',
    },
    {
      q: '¿Cómo añado los eventos astronómicos a mi calendario?',
      a: 'Pulsa «Añadir al calendario» junto a un evento para guardar un archivo de calendario (.ics), o descarga el año entero, filtrado por los tipos de evento que quieras, en un solo archivo. Ábrelo con Google Calendar, Apple Calendar u Outlook. Las horas se guardan en UTC, así que tu calendario las muestra en tu zona horaria.',
    },
    {
      q: '¿Por qué un evento cae en otra fecha para mí?',
      a: 'Los eventos ocurren en el mismo instante en todo el mundo, así que la fecha local depende de tu zona horaria: una luna llena a última hora del día 31 en Madrid ya es el día siguiente en Tokio. Elige tu lugar y el calendario muestra cada hora, mes y año en tu zona.',
    },
    {
      q: '¿Puedo ver todos los eventos desde donde vivo?',
      a: 'No. Las fases de la Luna, los solsticios y las conjunciones ocurren para todos, pero un eclipse de Sol solo se ve desde una parte de la Tierra y uno de Luna solo donde la Luna está sobre el horizonte. El calendario indica para cada eclipse si se ve desde tu lugar; cada eclipse tiene su página con las horas locales. Las lluvias de estrellas necesitan un cielo oscuro, y algunos radiantes apenas salen en el otro hemisferio.',
    },
  ],
  '/pt/calendario-astronomico': [
    {
      q: 'Quais eventos astronômicos acontecem este ano?',
      a: 'Todo ano tem umas 12 ou 13 luas cheias e outras tantas luas novas, de quatro a sete eclipses do Sol e da Lua (contando os penumbrais, pouco visíveis), os picos das grandes chuvas de meteoros, dois solstícios, dois equinócios e as oposições dos planetas exteriores. O calendário traz todos eles para o ano que você escolher, junto com as conjunções próximas de planetas e da Lua.',
    },
    {
      q: 'Como adiciono eventos astronômicos à minha agenda?',
      a: 'Toque em “Adicionar à agenda” ao lado de um evento para salvar um arquivo de agenda (.ics), ou baixe o ano inteiro, filtrado pelos tipos de evento que quiser, num só arquivo. Abra com o Google Agenda, o Calendário da Apple ou o Outlook. Os horários ficam em UTC, então a sua agenda mostra tudo no seu fuso.',
    },
    {
      q: 'Por que um evento cai em outra data para mim?',
      a: 'Os eventos acontecem no mesmo instante no mundo todo, então a data local depende do seu fuso horário: uma lua cheia no fim do dia 31 em São Paulo já é o dia seguinte em Tóquio. Escolha o seu lugar e o calendário mostra cada horário, mês e ano no seu fuso.',
    },
    {
      q: 'Consigo ver todos os eventos de onde moro?',
      a: 'Não. As fases da Lua, os solstícios e as conjunções acontecem para todos, mas um eclipse do Sol só é visível de parte da Terra e um eclipse da Lua só onde a Lua está acima do horizonte. O calendário diz para cada eclipse se ele é visível do seu lugar; cada eclipse tem sua página com os horários locais. As chuvas de meteoros precisam de céu escuro, e alguns radiantes mal nascem no outro hemisfério.',
    },
  ],
  '/de/astronomie-kalender': [
    {
      q: 'Welche astronomischen Ereignisse gibt es dieses Jahr?',
      a: 'Jedes Jahr hat etwa 12 oder 13 Vollmonde und ebenso viele Neumonde, vier bis sieben Sonnen- und Mondfinsternisse (die kaum sichtbaren Halbschattenfinsternisse mitgezählt), die Maxima der großen Sternschnuppenströme, zwei Sonnenwenden, zwei Tagundnachtgleichen und die Oppositionen der äußeren Planeten. Der Kalender listet sie alle für das gewählte Jahr auf, dazu die engen Begegnungen von Planeten und Mond.',
    },
    {
      q: 'Wie übernehme ich astronomische Ereignisse in meinen Kalender?',
      a: 'Tippen Sie neben einem Ereignis auf „In den Kalender“, um eine Kalenderdatei (.ics) zu speichern, oder laden Sie das ganze Jahr, gefiltert nach den gewünschten Arten von Ereignissen, als eine Datei herunter. Öffnen Sie sie mit Google Kalender, Apple Kalender oder Outlook. Die Zeiten sind in UTC gespeichert, Ihr Kalender zeigt sie also in Ihrer Zeitzone.',
    },
    {
      q: 'Warum fällt ein Ereignis bei mir auf ein anderes Datum?',
      a: 'Die Ereignisse finden überall im selben Augenblick statt, das Datum vor Ort hängt also von der Zeitzone ab: Ein Vollmond spät am 31. in Berlin ist in Tokio schon am nächsten Tag. Wählen Sie Ihren Ort, dann zeigt der Kalender jede Uhrzeit, jeden Monat und jedes Jahr in Ihrer Zeitzone.',
    },
    {
      q: 'Kann ich jedes Ereignis von meinem Wohnort aus sehen?',
      a: 'Nein. Mondphasen, Sonnenwenden und Konjunktionen gibt es für alle, aber eine Sonnenfinsternis ist nur von einem Teil der Erde aus zu sehen und eine Mondfinsternis nur dort, wo der Mond über dem Horizont steht. Der Kalender sagt bei jeder Finsternis, ob sie an Ihrem Ort zu sehen ist; jede Finsternis hat eine eigene Seite mit Ortszeiten. Sternschnuppen brauchen einen dunklen Himmel, und manche Radianten steigen auf der anderen Halbkugel kaum über den Horizont.',
    },
  ],
  '/fr/calendrier-astronomique': [
    {
      q: 'Quels événements astronomiques y a-t-il cette année ?',
      a: 'Chaque année compte environ 12 ou 13 pleines lunes et autant de nouvelles lunes, quatre à sept éclipses de Soleil et de Lune (en comptant les éclipses pénombrales, peu visibles), les maximums des grandes pluies d’étoiles filantes, deux solstices, deux équinoxes et les oppositions des planètes extérieures. Le calendrier les donne tous pour l’année choisie, avec les conjonctions serrées des planètes et de la Lune.',
    },
    {
      q: 'Comment ajouter des événements astronomiques à mon agenda ?',
      a: 'Appuyez sur « Ajouter à l’agenda » à côté d’un événement pour enregistrer un fichier d’agenda (.ics), ou téléchargez toute l’année, filtrée selon les types d’événements voulus, en un seul fichier. Ouvrez-le avec Google Agenda, Calendrier d’Apple ou Outlook. Les heures sont enregistrées en UTC : votre agenda les affiche donc dans votre fuseau horaire.',
    },
    {
      q: 'Pourquoi un événement tombe-t-il à une autre date pour moi ?',
      a: 'Les événements ont lieu au même instant partout, donc la date locale dépend du fuseau horaire : une pleine lune tard le 31 à Paris tombe déjà le lendemain à Tokyo. Choisissez votre lieu et le calendrier affiche chaque heure, chaque mois et l’année dans votre fuseau.',
    },
    {
      q: 'Puis-je voir tous les événements de chez moi ?',
      a: 'Non. Les phases de la Lune, les solstices et les conjonctions ont lieu pour tout le monde, mais une éclipse de Soleil n’est visible que d’une partie de la Terre et une éclipse de Lune que là où la Lune est levée. Le calendrier indique pour chaque éclipse si elle est visible depuis votre lieu ; chaque éclipse a sa page avec les heures locales. Les étoiles filantes demandent un ciel noir, et certains radiants se lèvent à peine dans l’autre hémisphère.',
    },
  ],
  '/es/mis-lugares': [
    {
      q: '¿Cómo guardo un lugar?',
      a: 'Elige un lugar en el selector de lugar de cualquier página, por ciudad, con tu ubicación o por coordenadas, y pulsa el botón Guardar junto a su nombre. Puedes guardar hasta 8 lugares.',
    },
    {
      q: '¿Dónde se guardan mis lugares?',
      a: 'Solo en este navegador, en su almacenamiento local. No hay cuentas y el sitio no los guarda; otro navegador u otro dispositivo no los verá, y al borrar los datos del sitio desaparecen.',
    },
    {
      q: '¿Para qué sirve el lugar predeterminado?',
      a: 'El primer lugar guardado es el predeterminado: las páginas que se abren sin un lugar en su dirección lo muestran. Sube otro lugar al principio con las flechas para que pase a ser el predeterminado.',
    },
    {
      q: '¿Por qué no hay avisos oficiales para algunos lugares?',
      a: 'Los avisos que se muestran son del Servicio Meteorológico Nacional de Estados Unidos, que cubre el país y sus territorios. En otros lugares, consulta el servicio meteorológico nacional y protección civil.',
    },
  ],
  '/pt/meus-lugares': [
    {
      q: 'Como salvo um lugar?',
      a: 'Escolha um lugar no seletor de lugar de qualquer página, pela cidade, pela sua localização ou por coordenadas, e toque no botão Salvar ao lado do nome. Você pode salvar até 8 lugares.',
    },
    {
      q: 'Onde ficam guardados os meus lugares?',
      a: 'Só neste navegador, no armazenamento local dele. Não há conta e o site não os armazena; outro navegador ou aparelho não vai vê-los, e limpar os dados do site apaga tudo.',
    },
    {
      q: 'Para que serve o lugar padrão?',
      a: 'O primeiro lugar salvo é o padrão: as páginas abertas sem um lugar no endereço mostram ele. Leve outro lugar para o topo com as setas para torná-lo o padrão.',
    },
    {
      q: 'Por que não há alertas oficiais para alguns lugares?',
      a: 'Os alertas mostrados vêm do Serviço Nacional de Meteorologia dos Estados Unidos, que cobre o país e seus territórios. Em outros lugares, consulte o serviço meteorológico do seu país e a Defesa Civil.',
    },
  ],
  '/de/meine-orte': [
    {
      q: 'Wie speichere ich einen Ort?',
      a: 'Wählen Sie auf einer beliebigen Seite in der Ortsauswahl einen Ort, nach Stadt, mit Ihrem Standort oder mit Koordinaten, und tippen Sie neben dem Namen auf „Speichern“. Sie können bis zu 8 Orte speichern.',
    },
    {
      q: 'Wo werden meine gespeicherten Orte aufbewahrt?',
      a: 'Nur in diesem Browser, in seinem lokalen Speicher. Es gibt kein Konto, und die Seite speichert sie nicht; ein anderer Browser oder ein anderes Gerät sieht sie nicht, und wenn Sie die Websitedaten löschen, sind sie weg.',
    },
    {
      q: 'Wozu dient der Standardort?',
      a: 'Der erste gespeicherte Ort ist der Standardort: Seiten, die ohne Ort in der Adresse geöffnet werden, zeigen ihn. Schieben Sie mit den Pfeilen einen anderen Ort nach oben, um ihn zum Standard zu machen.',
    },
    {
      q: 'Warum gibt es für manche Orte keine amtlichen Warnungen?',
      a: 'Die angezeigten Warnungen stammen vom US-Wetterdienst (National Weather Service), der nur die USA und ihre Außengebiete abdeckt. Anderswo gelten die Warnungen Ihres nationalen Wetterdienstes.',
    },
  ],
  '/fr/mes-lieux': [
    {
      q: 'Comment enregistrer un lieu ?',
      a: 'Choisissez un lieu dans le sélecteur de lieu de n’importe quelle page, par ville, avec votre position ou par coordonnées, puis appuyez sur le bouton Enregistrer à côté de son nom. Vous pouvez enregistrer jusqu’à 8 lieux.',
    },
    {
      q: 'Où sont conservés mes lieux enregistrés ?',
      a: 'Uniquement dans ce navigateur, dans son stockage local. Il n’y a pas de compte et le site ne les conserve pas ; un autre navigateur ou appareil ne les verra pas, et effacer les données du site les supprime.',
    },
    {
      q: 'À quoi sert le lieu par défaut ?',
      a: 'Le premier lieu enregistré est le lieu par défaut : les pages ouvertes sans lieu dans leur adresse l’affichent. Remontez un autre lieu en tête avec les flèches pour en faire le lieu par défaut.',
    },
    {
      q: 'Pourquoi n’y a-t-il pas d’alertes officielles pour certains lieux ?',
      a: 'Les alertes affichées viennent du service météorologique national des États-Unis (National Weather Service), qui couvre les États-Unis et leurs territoires. Ailleurs, suivez les vigilances de votre service météorologique national.',
    },
  ],
};
