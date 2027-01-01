/** Translation batch t05: search titles and descriptions of the translated pages, for `simpleRoutes.ts`. Build-time only. */
import type { Locale } from '../locales';
import { LEAP_SECONDS_MESSAGES } from '../messages/leapSeconds';
import { ISS_TRACKER_MESSAGES } from '../messages/issTracker';
import { ISS_TRANSITS_MESSAGES } from '../messages/issTransits';
import { LAUNCH_HISTORY_MESSAGES } from '../messages/launchHistory';
import { MAGNITUDE_MESSAGES } from '../messages/magnitude';
import { HARDINESS_MESSAGES } from '../messages/hardiness';

type Meta = { path: string; metaTitle: string; description: string };

/** [messages, English page already listed in routeMeta?]: every English page of this batch is. */
export const T05_PAGES: [Record<Locale, Meta>, boolean][] = [
  [LEAP_SECONDS_MESSAGES, true],
  [ISS_TRACKER_MESSAGES, true],
  [ISS_TRANSITS_MESSAGES, true],
  [LAUNCH_HISTORY_MESSAGES, true],
  [MAGNITUDE_MESSAGES, true],
  [HARDINESS_MESSAGES, true],
];

/** Every message object of the batch, for the leftover-English test. */
export const T05_MESSAGES: Record<string, Partial<Record<Locale, unknown>> & { en: unknown }> = {
  leapSeconds: LEAP_SECONDS_MESSAGES,
  issTracker: ISS_TRACKER_MESSAGES,
  issTransits: ISS_TRANSITS_MESSAGES,
  launchHistory: LAUNCH_HISTORY_MESSAGES,
  magnitude: MAGNITUDE_MESSAGES,
  hardiness: HARDINESS_MESSAGES,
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
  issTransits: (l) => {
    const m = ISS_TRANSITS_MESSAGES[l];
    return [
      m.radius(m.radii[1]!),
      m.working(40),
      m.summary(0, 50, 'Lima', 7),
      m.summary(1, 50, 'Lima', 7),
      m.summary(3, 50, 'Lima', 7),
      m.heading('ISS', 'Sun', 'X'),
      m.heading('Tiangong', 'Moon', 'X'),
      m.pathHere(0.5, 'Lima'),
      m.pathHere(2, 'Lima'),
      m.pathAway('12', 2, 'Lima'),
      m.pathAway('12', 6, 'Lima'),
      m.onMap('1.5', '2.5'),
      m.detail('Sun', 40, '800', '0.6'),
      m.detail('Moon', 40, '800', '0.6'),
      m.size(50),
      m.moonLit(10, true),
      m.moonLit(80, false),
      m.fromPlace('Lima', '0.3', 'Sun'),
      m.fromPlace('Lima', '0.3', 'Moon'),
      m.cloud('Lima', 80),
      m.cloud('Lima', 10),
      m.cloud('Lima', 50),
    ];
  },
  launchHistory: (l) => {
    const m = LAUNCH_HISTORY_MESSAGES[l];
    return [
      m.yearCount(1, 2026),
      m.yearCount(300, 2026),
      m.yearListed(1, 2026),
      m.yearListed(80, 2026),
      m.summary(100, m.span('1 X', '2 Y'), 97, 3, 'SpaceX (60), CASC (20)'),
      m.summary(100, m.span('1 X', '2 Y'), 99, 1, 'SpaceX (60)'),
      m.summary(100, m.span('1 X', '2 Y'), 100, 0, 'SpaceX (60)'),
      m.pace('6.1', m.hours(28)),
      m.pace('3.0', m.days('2.3')),
      m.whoNote(100),
      m.scrollable(m.byRocket),
      m.caption(m.byRocket),
      m.allCountries(100),
      m.failedOption(3),
      m.shown(1),
      m.shown(12),
      m.line('1 X', 'SpaceX', 'Cape Canaveral, FL, USA', 'LEO', m.types.Communications ?? 'Communications'),
    ];
  },
  magnitude: (l) => {
    const c = MAGNITUDE_MESSAGES[l].calc;
    return [c.same('6,0'), c.compare('7,0', '6,0', '31,6', '10,0'), c.about(c.tnt.kt('4,5')), c.tnt.kg('12'), c.tnt.gt('1,2')];
  },
  hardiness: (l) => {
    const m = HARDINESS_MESSAGES[l];
    return [
      m.scaleLabel('7a'),
      m.scaleItem('7a', '-18', '-15 °C', true),
      m.range('-18', '-15', '°C'),
      m.plantsHeading(7),
      m.goodLine(m.kinds.Tree, 3, 8),
      m.coldLine(8),
      m.warmLine(6),
      m.outsideUs('Lima'),
      m.estHeading('Lima', 30),
      m.estColdest('-18 °C (0 °F)'),
      m.noZip('10001'),
      m.placeZipHeading('Lima', '10001'),
      m.coldest('X'),
      m.survive('7', 'a'),
      m.survive('7', 'b'),
      m.survive('7', null),
    ];
  },
};

/** Proper names that stay the same in every language. */
export const T05_FAQ_NAMES = new Set<string>(['Tsunami', 'Magnitude']);
