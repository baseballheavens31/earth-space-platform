/**
 * City names in each language where they differ from the English (GeoNames) name: the name people search for,
 * e.g. "amanecer en Londres", "Sonnenaufgang Peking". Keyed by the English name in src/data/cities.json.
 * Written by hand; listed for native review in docs/native-review.md. Names not listed stay as in English.
 */
import type { Locale } from './locales';

const es: Record<string, string> = {
  Abidjan: 'Abiyán', 'Abu Dhabi': 'Abu Dabi', 'Addis Ababa': 'Adís Abeba', Aleppo: 'Alepo', Alexandria: 'Alejandría', Algiers: 'Argel',
  Amman: 'Amán', Amsterdam: 'Ámsterdam', Ashgabat: 'Asjabad', Athens: 'Atenas', Baghdad: 'Bagdad', Baku: 'Bakú', Basrah: 'Basora',
  Beijing: 'Pekín', Belgrade: 'Belgrado', Berlin: 'Berlín', Bishkek: 'Biskek', Brasília: 'Brasilia', Brussels: 'Bruselas',
  Bucharest: 'Bucarest', Cairo: 'El Cairo', 'Cape Town': 'Ciudad del Cabo', Chisinau: 'Chisináu', Copenhagen: 'Copenhague',
  Damascus: 'Damasco', Dhaka: 'Daca', Djibouti: 'Yibuti', Dubai: 'Dubái', Dublin: 'Dublín', Dushanbe: 'Dusambé',
  'Guatemala City': 'Ciudad de Guatemala', Guangzhou: 'Cantón', Hamburg: 'Hamburgo', Hanoi: 'Hanói', Havana: 'La Habana',
  'Ho Chi Minh City': 'Ciudad Ho Chi Minh', Isfahan: 'Isfahán', Istanbul: 'Estambul', İzmir: 'Esmirna', Jakarta: 'Yakarta',
  Jeddah: 'Yeda', Johannesburg: 'Johannesburgo', Kathmandu: 'Katmandú', Khartoum: 'Jartum', Kolkata: 'Calcuta', Kyiv: 'Kiev',
  Lisbon: 'Lisboa', Ljubljana: 'Liubliana', London: 'Londres', Macau: 'Macao', 'Mexico City': 'Ciudad de México', Mogadishu: 'Mogadiscio',
  Montréal: 'Montreal', Moscow: 'Moscú', Mumbai: 'Bombay', Muscat: 'Mascate', "N'Djamena": 'Yamena', 'Nay Pyi Taw': 'Naipyidó',
  'New Orleans': 'Nueva Orleans', 'New York City': 'Nueva York', Ouagadougou: 'Uagadugú', Panamá: 'Ciudad de Panamá', Paris: 'París',
  Philadelphia: 'Filadelfia', 'Phnom Penh': 'Nom Pen', 'Port-au-Prince': 'Puerto Príncipe', Prague: 'Praga', Riyadh: 'Riad',
  'Rio de Janeiro': 'Río de Janeiro', Rome: 'Roma', 'Saint Petersburg': 'San Petersburgo', Sanaa: 'Saná', Seoul: 'Seúl',
  Shanghai: 'Shanghái', Singapore: 'Singapur', Skopje: 'Skopie', Sofia: 'Sofía', 'St. Louis': 'San Luis', Stockholm: 'Estocolmo',
  Sydney: 'Sídney', Taipei: 'Taipéi', Tallinn: 'Tallin', Tashkent: 'Taskent', Tbilisi: 'Tiflis', Tehran: 'Teherán', Tokyo: 'Tokio',
  Tripoli: 'Trípoli', Tunis: 'Túnez', 'Ulan Bator': 'Ulán Bator', Vienna: 'Viena', Vilnius: 'Vilna', Warsaw: 'Varsovia',
  'Washington, D.C.': 'Washington D. C.', Yangon: 'Rangún', Yerevan: 'Ereván',
  // Cities added in round 168.
  Antwerp: 'Amberes', Basel: 'Basilea', Beersheba: 'Beerseba', Bern: 'Berna', Bologna: 'Bolonia', Bukhara: 'Bujará', Cologne: 'Colonia',
  Conakry: 'Conakri', Edinburgh: 'Edimburgo', Florence: 'Florencia', Frankfurt: 'Fráncfort', Geneva: 'Ginebra', Genoa: 'Génova',
  Ghent: 'Gante', Gothenburg: 'Gotemburgo', Hebron: 'Hebrón', Jerusalem: 'Jerusalén', Kharkiv: 'Járkov', Kraków: 'Cracovia',
  'Kuwait City': 'Ciudad de Kuwait', Kyoto: 'Kioto', Liège: 'Lieja', Male: 'Malé', Marseille: 'Marsella', Mecca: 'La Meca',
  Milan: 'Milán', Naples: 'Nápoles', Nice: 'Niza', 'Nizhny Novgorod': 'Nizhni Nóvgorod', Porto: 'Oporto', 'Port Said': 'Puerto Saíd',
  'Quebec City': 'Quebec', Reykjavík: 'Reikiavik', Rotterdam: 'Róterdam', Samarkand: 'Samarcanda', 'The Hague': 'La Haya',
  Thessaloniki: 'Salónica', Turin: 'Turín',
  Murmansk: 'Múrmansk',
};

const pt: Record<string, string> = {
  Abidjan: 'Abidjã', 'Addis Ababa': 'Adis Abeba', Accra: 'Acra', Aleppo: 'Alepo', Algiers: 'Argel', Amman: 'Amã', Amsterdam: 'Amsterdã',
  Ankara: 'Ancara', Ashgabat: 'Asgabate', Asunción: 'Assunção', Athens: 'Atenas', Baghdad: 'Bagdá', Bamako: 'Bamaco', Bangkok: 'Bangcoc',
  Basrah: 'Baçorá', Beijing: 'Pequim', Beirut: 'Beirute', Belgrade: 'Belgrado', Berlin: 'Berlim', Bishkek: 'Bisqueque',
  Brussels: 'Bruxelas', Bucharest: 'Bucareste', Budapest: 'Budapeste', 'Cape Town': 'Cidade do Cabo', Copenhagen: 'Copenhague',
  Dakar: 'Dacar', Damascus: 'Damasco', Delhi: 'Déli', Dhaka: 'Daca', Djibouti: 'Djibuti', Dushanbe: 'Duchambé',
  'Guatemala City': 'Cidade da Guatemala', Guangzhou: 'Cantão', Hamburg: 'Hamburgo', Hanoi: 'Hanói', Helsinki: 'Helsinque',
  'Ho Chi Minh City': 'Cidade de Ho Chi Minh', Istanbul: 'Istambul', İzmir: 'Esmirna', Jakarta: 'Jacarta', Jeddah: 'Jidá',
  Johannesburg: 'Joanesburgo', Kabul: 'Cabul', Karachi: 'Carachi', Kathmandu: 'Katmandu', Khartoum: 'Cartum', Kolkata: 'Calcutá',
  Kyiv: 'Kiev', Lisbon: 'Lisboa', Ljubljana: 'Liubliana', London: 'Londres', Lusaka: 'Lusaca', 'Mexico City': 'Cidade do México',
  Mogadishu: 'Mogadíscio', Monrovia: 'Monróvia', Montevideo: 'Montevidéu', Montréal: 'Montreal', Moscow: 'Moscou', Muscat: 'Mascate',
  'Nay Pyi Taw': 'Naypyidaw', 'New Orleans': 'Nova Orleans', 'New York City': 'Nova York', Niamey: 'Niamei', Nicosia: 'Nicósia',
  Ouagadougou: 'Uagadugu', Panamá: 'Cidade do Panamá', Philadelphia: 'Filadélfia', 'Port-au-Prince': 'Porto Príncipe', Prague: 'Praga',
  Pretoria: 'Pretória', Riyadh: 'Riad', Rome: 'Roma', 'Saint Petersburg': 'São Petersburgo', Sanaa: 'Saná', Seoul: 'Seul',
  Shanghai: 'Xangai', Singapore: 'Singapura', Skopje: 'Escópia', Stockholm: 'Estocolmo', Taipei: 'Taipé', Tehran: 'Teerã',
  Tokyo: 'Tóquio', Tripoli: 'Trípoli', Tunis: 'Túnis', Vienna: 'Viena', Warsaw: 'Varsóvia', Yaoundé: 'Iaundé', Yerevan: 'Ierevan',
  // Cities added in round 168.
  Antwerp: 'Antuérpia', Basel: 'Basileia', Bern: 'Berna', Bologna: 'Bolonha', Cologne: 'Colônia', Conakry: 'Conacri',
  Edinburgh: 'Edimburgo', Florence: 'Florença', Geneva: 'Genebra', Genoa: 'Gênova', Ghent: 'Gante', Gothenburg: 'Gotemburgo',
  Hanover: 'Hanôver', Jerusalem: 'Jerusalém', Kraków: 'Cracóvia', 'Kuwait City': 'Cidade do Kuwait', Kyoto: 'Quioto',
  Marseille: 'Marselha', Mecca: 'Meca', Milan: 'Milão', Naples: 'Nápoles', Odesa: 'Odessa', 'Quebec City': 'Cidade de Quebec',
  Rotterdam: 'Roterdã', Samarkand: 'Samarcanda', 'The Hague': 'Haia', Thessaloniki: 'Salônica', Turin: 'Turim',
};

const de: Record<string, string> = {
  'Addis Ababa': 'Addis Abeba', Algiers: 'Algier', Ashgabat: 'Aschgabat', Athens: 'Athen', Baghdad: 'Bagdad', Basrah: 'Basra',
  Beijing: 'Peking', Belgrade: 'Belgrad', Bishkek: 'Bischkek', Brussels: 'Brüssel', Bucharest: 'Bukarest', Cairo: 'Kairo',
  'Cape Town': 'Kapstadt', Chisinau: 'Chișinău', Copenhagen: 'Kopenhagen', Damascus: 'Damaskus', 'Dar es Salaam': 'Daressalam',
  Djibouti: 'Dschibuti', Dushanbe: 'Duschanbe', 'Guatemala City': 'Guatemala-Stadt', Havana: 'Havanna',
  'Ho Chi Minh City': 'Ho-Chi-Minh-Stadt', Jeddah: 'Dschidda', Khartoum: 'Khartum', Kolkata: 'Kalkutta', Kyiv: 'Kiew',
  Lisbon: 'Lissabon', 'Mexico City': 'Mexiko-Stadt', Mogadishu: 'Mogadischu', Montréal: 'Montreal', Moscow: 'Moskau', Muscat: 'Maskat',
  'Nay Pyi Taw': 'Naypyidaw', 'New York City': 'New York', Nicosia: 'Nikosia', Panamá: 'Panama-Stadt', Prague: 'Prag',
  Pyongyang: 'Pjöngjang', Riyadh: 'Riad', Rome: 'Rom', 'Saint Petersburg': 'Sankt Petersburg', Singapore: 'Singapur', Taipei: 'Taipeh',
  Tashkent: 'Taschkent', Tbilisi: 'Tiflis', Tehran: 'Teheran', Tokyo: 'Tokio', Tripoli: 'Tripolis', Vienna: 'Wien', Warsaw: 'Warschau',
  Yaoundé: 'Jaunde', Yerevan: 'Jerewan',
  // Cities added in round 168.
  Antwerp: 'Antwerpen', Brno: 'Brünn', Bukhara: 'Buchara', Chelyabinsk: 'Tscheljabinsk', Cologne: 'Köln', Florence: 'Florenz',
  Frankfurt: 'Frankfurt am Main', Gdańsk: 'Danzig', Geneva: 'Genf', Genoa: 'Genua', Ghent: 'Gent', Gothenburg: 'Göteborg',
  Hanover: 'Hannover', Kazan: 'Kasan', Kharkiv: 'Charkiw', Khabarovsk: 'Chabarowsk', Kraków: 'Krakau', Krasnoyarsk: 'Krasnojarsk',
  'Kuwait City': 'Kuwait-Stadt', Liège: 'Lüttich', Lviv: 'Lwiw', Marrakesh: 'Marrakesch', Mecca: 'Mekka', Milan: 'Mailand',
  Naples: 'Neapel', Nice: 'Nizza', 'Nizhny Novgorod': 'Nischni Nowgorod', Novosibirsk: 'Nowosibirsk', Odesa: 'Odessa',
  Poznań: 'Posen', 'Quebec City': 'Québec', 'Rostov-on-Don': 'Rostow am Don', Saratov: 'Saratow', Szczecin: 'Stettin',
  'The Hague': 'Den Haag', Vladivostok: 'Wladiwostok', Volgograd: 'Wolgograd', Voronezh: 'Woronesch', Wrocław: 'Breslau',
  Yekaterinburg: 'Jekaterinburg',
};

const fr: Record<string, string> = {
  'Abu Dhabi': 'Abou Dabi', 'Addis Ababa': 'Addis-Abeba', Aleppo: 'Alep', Alexandria: 'Alexandrie', Algiers: 'Alger', Ashgabat: 'Achgabat',
  Athens: 'Athènes', Baghdad: 'Bagdad', Basrah: 'Bassora', Beijing: 'Pékin', Beirut: 'Beyrouth', Bishkek: 'Bichkek', Bogotá: 'Bogota',
  Brasília: 'Brasilia', Brussels: 'Bruxelles', Bucharest: 'Bucarest', Cairo: 'Le Caire', 'Cape Town': 'Le Cap', Chisinau: 'Chișinău',
  Copenhagen: 'Copenhague', Damascus: 'Damas', 'Dar es Salaam': 'Dar es Salam', Dhaka: 'Dacca', Dubai: 'Dubaï', Dushanbe: 'Douchanbé',
  'Guatemala City': 'Guatemala', Guangzhou: 'Canton', Hamburg: 'Hambourg', Havana: 'La Havane', 'Ho Chi Minh City': 'Hô Chi Minh-Ville',
  Isfahan: 'Ispahan', İzmir: 'Izmir', Jeddah: 'Djeddah', Kabul: 'Kaboul', Kathmandu: 'Katmandou', Kolkata: 'Calcutta', Kyiv: 'Kiev',
  Lisbon: 'Lisbonne', London: 'Londres', Macau: 'Macao', Mashhad: 'Mechhed', 'Mexico City': 'Mexico', Mogadishu: 'Mogadiscio',
  Moscow: 'Moscou', Mumbai: 'Bombay', Muscat: 'Mascate', 'Nay Pyi Taw': 'Naypyidaw', 'New Orleans': 'La Nouvelle-Orléans',
  'New York City': 'New York', Nicosia: 'Nicosie', Panamá: 'Panama', Philadelphia: 'Philadelphie', Riyadh: 'Riyad',
  'Saint Petersburg': 'Saint-Pétersbourg', 'Santo Domingo': 'Saint-Domingue', Seoul: 'Séoul', Singapore: 'Singapour',
  'St. Louis': 'Saint-Louis', Tashkent: 'Tachkent', Tehran: 'Téhéran', 'Ulan Bator': 'Oulan-Bator', Vienna: 'Vienne', Warsaw: 'Varsovie',
  'Washington, D.C.': 'Washington', Yangon: 'Rangoun', Yerevan: 'Erevan',
  // Cities added in round 168.
  Antwerp: 'Anvers', Basel: 'Bâle', Bern: 'Berne', Bologna: 'Bologne', Bukhara: 'Boukhara', Edinburgh: 'Édimbourg',
  Frankfurt: 'Francfort', Geneva: 'Genève', Genoa: 'Gênes', Ghent: 'Gand', Gothenburg: 'Göteborg', Haifa: 'Haïfa', Hanover: 'Hanovre',
  Hebron: 'Hébron', Herat: 'Hérat', Jerusalem: 'Jérusalem', Kraków: 'Cracovie', 'Kuwait City': 'Koweït', Marrakesh: 'Marrakech',
  Mecca: 'La Mecque', Medina: 'Médine', Fez: 'Fès', 'Nizhny Novgorod': 'Nijni Novgorod', Odesa: 'Odessa', Palermo: 'Palerme',
  'Port Said': 'Port-Saïd', 'Quebec City': 'Québec', Samarkand: 'Samarcande', 'The Hague': 'La Haye', Thessaloniki: 'Thessalonique',
  Yekaterinburg: 'Iekaterinbourg',
  Murmansk: 'Mourmansk',
};

export const CITY_EXONYMS: Partial<Record<Locale, Record<string, string>>> = { es, pt, de, fr };
