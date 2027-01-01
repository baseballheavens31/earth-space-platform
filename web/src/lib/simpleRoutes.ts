/** Pages whose search title and description live in their message file, one entry per language. Build-time only. */
import { LOCALE_LIST, type Locale } from '../i18n/locales';
import { ECLIPSE_2027_MESSAGES } from '../i18n/messages/eclipse2027';
import { FROST_MESSAGES } from '../i18n/messages/frost';
import { DST_MESSAGES } from '../i18n/messages/dst';
import { POLLEN_MESSAGES } from '../i18n/messages/pollen';
import { MOON_TODAY_MESSAGES } from '../i18n/messages/moonToday';
import { WORLD_TIDES_MESSAGES } from '../i18n/messages/worldTides';
import { WORLD_AIR_MESSAGES } from '../i18n/messages/worldAir';
import { WORLD_WEATHER_MESSAGES } from '../i18n/messages/worldWeather';
import { BEST_MONTH_MESSAGES } from '../i18n/messages/bestMonth';
import { SNOW_CHANCE_MESSAGES } from '../i18n/messages/snowChance';
import { RAINBOW_MESSAGES } from '../i18n/messages/rainbow';
import { THUNDER_MESSAGES } from '../i18n/messages/thunder';
import { FEELS_LIKE_MESSAGES } from '../i18n/messages/feelsLike';
import { LAUNDRY_MESSAGES } from '../i18n/messages/laundry';
import { SEA_TEMP_MESSAGES } from '../i18n/messages/seaTemp';
import { BRIGHT_LIGHTS_MESSAGES } from '../i18n/messages/brightLights';
import { MOON_TIMES_MESSAGES } from '../i18n/messages/moonTimes';
import { SUNSET_MESSAGES } from '../i18n/messages/sunset';
import { HAZARD_RISK_MESSAGES } from '../i18n/messages/hazardRisk';
import { LOCAL_CLIMATE_MESSAGES } from '../i18n/messages/localClimate';
import { SUPPORT_MESSAGES } from '../i18n/messages/support';
import { T09_PAGES } from '../i18n/batches/t09Messages';
import { T11_PAGES } from '../i18n/batches/t11Routes';
import { T07_SIMPLE } from '../i18n/batches/t07.meta';
import type { RouteMeta } from './routeMeta';
import { T12_PAGES } from '../i18n/batches/t12.meta';
import { T10_SIMPLE } from '../i18n/batches/t10Messages';
// translation batches
import { T14_PAGES } from '../i18n/batches/t14.meta';
import { T13_PAGES } from '../i18n/batches/t13Pages';
import { T08_PAGES } from '../i18n/batches/t08Meta';
import { T06_SIMPLE } from '../i18n/batches/t06Routes';
import { T04_SIMPLE } from '../i18n/batches/t04Messages';
import { T02_META } from '../i18n/batches/t02Meta';
import { T05_PAGES } from '../i18n/batches/t05Pages';
import { T03_PAGES } from '../i18n/batches/t03Meta';
import { T01_PAGES } from '../i18n/batches/t01Pages';

type Meta = { path: string; metaTitle: string; description: string; noindex?: boolean };
/** [messages, English page already listed in routeMeta?] */
const PAGES: [Record<Locale, Meta>, boolean][] = [
  [ECLIPSE_2027_MESSAGES, false],
  [FROST_MESSAGES, true],
  [DST_MESSAGES, false],
  [POLLEN_MESSAGES, false],
  [LOCAL_CLIMATE_MESSAGES, false],
  [HAZARD_RISK_MESSAGES, false],
  [SUNSET_MESSAGES, false],
  [MOON_TIMES_MESSAGES, false],
  [BRIGHT_LIGHTS_MESSAGES, false],
  [SEA_TEMP_MESSAGES, false],
  [LAUNDRY_MESSAGES, false],
  [FEELS_LIKE_MESSAGES, false],
  [THUNDER_MESSAGES, false],
  [RAINBOW_MESSAGES, false],
  [SNOW_CHANCE_MESSAGES, false],
  [BEST_MONTH_MESSAGES, false],
  [WORLD_WEATHER_MESSAGES, false],
  [WORLD_AIR_MESSAGES, false],
  [WORLD_TIDES_MESSAGES, false],
  [MOON_TODAY_MESSAGES, false],
  // translation batches
  ...T09_PAGES,
  ...T10_SIMPLE,
  ...T08_PAGES,
  ...T06_SIMPLE,
  ...T02_META,
  ...T03_PAGES,
  // The support page exists only once there is a tip link.
  ...(import.meta.env?.VITE_TIP_URL ? ([[SUPPORT_MESSAGES, false]] as [Record<Locale, Meta>, boolean][]) : []),
  // translation batches
  ...T14_PAGES,
  ...T13_PAGES,
  ...T12_PAGES,
  ...T11_PAGES,
  ...T07_SIMPLE,
  ...T04_SIMPLE,
  ...T05_PAGES,
  ...T01_PAGES,
];

export const simpleRoutes = (): RouteMeta[] =>
  PAGES.flatMap(([msgs, enListed]) =>
    LOCALE_LIST.filter((l) => !(enListed && l === 'en')).map((l) => ({
      path: msgs[l].path,
      title: msgs[l].metaTitle,
      description: msgs[l].description,
      ...(l === 'en' ? {} : { lang: l }),
      ...(msgs[l].noindex ? { noindex: true } : {}),
    })),
  );
