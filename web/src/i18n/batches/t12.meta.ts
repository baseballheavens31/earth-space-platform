/** Search titles and descriptions of translation batch t12, one entry per language (build time only). */
import type { Locale } from '../locales';
import { WATER_CYCLE_MESSAGES } from '../messages/waterCycle';
import { WIND_FORECAST_MESSAGES } from '../messages/windForecast';
import { YELLOWSTONE_MESSAGES } from '../messages/yellowstone';
import { WIDGETS_PAGE_MESSAGES } from '../messages/widgetsPage';
import { WEBB_IMAGES_MESSAGES } from '../messages/webbImages';

type Meta = { path: string; metaTitle: string; description: string };

/** Message files of the batch, by name (the tests walk them for English left untranslated). */
export const T12_MESSAGES = {
  waterCycle: WATER_CYCLE_MESSAGES,
  windForecast: WIND_FORECAST_MESSAGES,
  yellowstone: YELLOWSTONE_MESSAGES,
  widgetsPage: WIDGETS_PAGE_MESSAGES,
  webbImages: WEBB_IMAGES_MESSAGES,
};

/** [messages, English page already listed in routeMeta?] */
export const T12_PAGES: [Record<Locale, Meta>, boolean][] = Object.values(T12_MESSAGES).map((m) => [m, true]);
