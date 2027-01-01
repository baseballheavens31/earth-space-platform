/** Translation batch t05: search titles and descriptions of the translated pages, for `simpleRoutes.ts`. Build-time only. */
import type { Locale } from '../locales';
import { LEAP_SECONDS_MESSAGES } from '../messages/leapSeconds';
import { ISS_TRACKER_MESSAGES } from '../messages/issTracker';

type Meta = { path: string; metaTitle: string; description: string };

/** [messages, English page already listed in routeMeta?]: every English page of this batch is. */
export const T05_PAGES: [Record<Locale, Meta>, boolean][] = [
  [LEAP_SECONDS_MESSAGES, true],
  [ISS_TRACKER_MESSAGES, true],
];

/** Every message object of the batch, for the leftover-English test. */
export const T05_MESSAGES: Record<string, Partial<Record<Locale, unknown>> & { en: unknown }> = {
  leapSeconds: LEAP_SECONDS_MESSAGES,
  issTracker: ISS_TRACKER_MESSAGES,
};

/** Sentences that messages build from values, called with sample values in each language (tests only). */
export const T05_SAMPLES: Record<string, (l: Locale) => string[]> = {
  leapSeconds: (l) => {
    const m = LEAP_SECONDS_MESSAGES[l];
    return [m.lived(1), m.lived(5), m.clocks.gps[1](18), m.clocks.tai[1](37), m.clocksNote(37), m.yearsLabel(2026, 27), m.tableSummary(27)];
  },
  issTracker: (l) => {
    const m = ISS_TRACKER_MESSAGES[l];
    const pass = (end: 'shadow' | 'daylight' | 'set') =>
      m.pass({ fromDir: 7, peakAlt: 45, peakDir: 0, peakTime: '19:42', end, untilDir: 2, untilTime: '19:46' });
    return [
      m.orbit('418', 93, 5),
      m.orbit('418', 93, 80),
      m.orbit('418', 93, null),
      m.neverHigh('Lima'),
      m.noneVisible('Lima'),
      pass('shadow'),
      pass('daylight'),
      pass('set'),
      m.visibleFor(4),
      m.chartLabel(1, 30, 5),
      m.icsTitle(m.stations.iss, 45),
      m.icsDescription(3, '5:10', 4, 6, '5:15', 'Lima'),
      m.notVisible(0, 20, '13:00', 4, '13:05'),
      m.method('2 h'),
      m.map.now('51.6', 'N', '12.0', 'E', '418', '27,600', '17,100', true),
      m.map.legend('Lima'),
      m.map.canvasLabel(m.stations.tiangong),
    ];
  },
};

/** Proper names that stay the same in every language. */
export const T05_FAQ_NAMES = new Set<string>([]);
