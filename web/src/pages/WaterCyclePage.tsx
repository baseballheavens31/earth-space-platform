import { PageHeader } from '../components/PageHeader';
import { richText } from '../components/PageFaq';
import { usePageTitle } from '../hooks/usePageTitle';
import { ATMOSPHERE_KM3, FLOWS, LAND_AREA_KM2, OCEAN_AREA_KM2, residenceDays, spreadDepthM } from '../lib/waterCycle';
import { LocaleNote } from '../i18n/LocaleNote';
import { useI18n } from '../i18n/useLocale';
import { WATER_CYCLE_MESSAGES, type WaterCycleMessages } from '../i18n/messages/waterCycle';

const TOTAL_PRECIP = (FLOWS.oceanPrecipitation + FLOWS.landPrecipitation) * 1000;

function Arrow({ x1, y1, x2, y2, color, dash, width = 4 }: { x1: number; y1: number; x2: number; y2: number; color: string; dash?: boolean; width?: number }) {
  const a = Math.atan2(y2 - y1, x2 - x1);
  const h = (t: number) => `${(x2 - 10 * Math.cos(a + t)).toFixed(1)},${(y2 - 10 * Math.sin(a + t)).toFixed(1)}`;
  return (
    <g stroke={color} fill={color}>
      <line x1={x1} y1={y1} x2={x2 - 6 * Math.cos(a)} y2={y2 - 6 * Math.sin(a)} strokeWidth={width} strokeDasharray={dash ? '7 5' : undefined} />
      <polygon points={`${x2},${y2} ${h(0.45)} ${h(-0.45)}`} strokeWidth="1" />
    </g>
  );
}

/** Schematic of the yearly flows between sea, air and land, labelled in thousand km³ a year. */
function CycleDiagram({ m }: { m: WaterCycleMessages }) {
  const d = m.diagram;
  return (
    <svg
      viewBox="0 0 640 320"
      className="mt-4 w-full max-w-3xl rounded-2xl bg-surface"
      role="img"
      aria-label={m.diagramLabel(FLOWS)}
    >
      <rect x="0" y="230" width="300" height="90" fill="#1f6fb2" />
      <path d="M300 230 L360 215 L460 190 L560 150 L640 135 L640 320 L300 320 Z" fill="#8b6b4a" />
      <path d="M300 230 L360 215 L460 190 L560 150 L640 135" fill="none" stroke="#5aa469" strokeWidth="8" />
      <g fill="#cfd8e3">
        <ellipse cx="140" cy="50" rx="70" ry="22" />
        <ellipse cx="110" cy="40" rx="40" ry="20" />
        <ellipse cx="500" cy="50" rx="70" ry="22" />
        <ellipse cx="530" cy="40" rx="40" ry="20" />
      </g>
      <Arrow x1={70} y1={222} x2={70} y2={80} color="#c0392b" />
      <Arrow x1={200} y1={78} x2={200} y2={222} color="#1f6fb2" />
      <Arrow x1={225} y1={45} x2={415} y2={45} color="#555" />
      <Arrow x1={430} y1={78} x2={430} y2={190} color="#1f6fb2" />
      <Arrow x1={562} y1={140} x2={562} y2={80} color="#c0392b" />
      <Arrow x1={420} y1={212} x2={312} y2={240} color="#1f6fb2" />
      <g fontSize="13" fill="currentColor">
        <text x="80" y="140">{d.evaporation}</text>
        <text x="80" y="157" fontWeight="600">{FLOWS.oceanEvaporation}</text>
        <text x="210" y="140">{d.rainSnow}</text>
        <text x="210" y="157" fontWeight="600">{FLOWS.oceanPrecipitation}</text>
        <text x="250" y="32">
          {d.windCarries} <tspan fontWeight="600">{FLOWS.runoff}</tspan>
        </text>
        <text x="440" y="100">{d.rainSnow}</text>
        <text x="440" y="117" fontWeight="600">{FLOWS.landPrecipitation}</text>
        <text x="552" y="132" textAnchor="end">{d.plantsSoil}</text>
        <text x="552" y="149" textAnchor="end" fontWeight="600">{FLOWS.landEvapotranspiration}</text>
        <text x="380" y="262" fill="#ffffff">{d.rivers}</text>
        <text x="380" y="279" fill="#ffffff" fontWeight="600">{FLOWS.runoff}</text>
        <text x="14" y="305" fill="#ffffff">{d.ocean}</text>
        <text x="560" y="305" fill="#ffffff">{d.land}</text>
      </g>
      <text x="632" y="20" fontSize="12" textAnchor="end" fill="currentColor" opacity="0.75">{d.unit}</text>
    </svg>
  );
}

// Where Earth's water is (USGS, after Gleick 1996), percent of all water.
// Names in the same order are in the messages file.
const STORES = [
  { pct: 96.5, color: '#1f6fb2' },
  { pct: 1.74, color: '#cfe3f5' },
  { pct: 1.69, color: '#8b6b4a' },
  { pct: 0.03, color: '#5aa469' },
];

// Land surface and water table of the process diagram (x, y in the 720 × 440 view box).
const SURFACE: [number, number][] = [[300, 300], [380, 285], [460, 262], [540, 230], [600, 185], [640, 150], [680, 175], [720, 195]];
const waterTable = (x: number) => 330 - ((x - 300) * 30) / 420;
const VAPOUR = 'var(--color-trace-soft)';
const LIQUID = 'var(--color-accent)';
const UNDER = '#cfe3f5';

/**
 * The water cycle as a picture: every process in "How water moves", with the shares and stays from this page's tables.
 * Vapour moves on dashed arrows, liquid water on solid ones. Labels sit on a halo of the page colour, so they read on
 * sky, sea and ground in both themes.
 */
function ProcessDiagram({ m, pct }: { m: WaterCycleMessages; pct: (n: number) => string }) {
  const d = m.process;
  const r = (i: number) => `${m.residence[i]![0]}: ${m.residence[i]![1]}`;
  const land = SURFACE.map(([x, y]) => `${x},${y}`).join(' ');
  return (
    <figure className="mt-4 max-w-3xl">
      <svg
        viewBox="0 0 720 440"
        className="w-full rounded-2xl bg-surface"
        role="img"
        aria-label={d.label(pct(STORES[0]!.pct), pct(STORES[1]!.pct), pct(STORES[2]!.pct), r(0), r(7), r(8), r(9))}
      >
        <circle cx="34" cy="34" r="18" fill="var(--color-brand-pulse)" />
        <rect x="0" y="300" width="300" height="140" fill="var(--color-brand-sea)" />
        <polygon points={`${land} 720,440 300,440`} fill="#8b6b4a" />
        <polygon points={`300,${waterTable(300)} 720,${waterTable(720)} 720,440 300,440`} fill="var(--color-brand-sea)" opacity="0.45" />
        <line x1="300" y1={waterTable(300)} x2="720" y2={waterTable(720)} stroke={UNDER} strokeWidth="2" strokeDasharray="6 4" />
        <polyline points={land} fill="none" stroke="#5aa469" strokeWidth="6" />
        <polygon points="604,181 640,150 676,172 662,184 648,176 632,188 618,180" fill="#f4f7fb" stroke="#a8b8d4" strokeWidth="1" />
        <path d="M606 190 C 560 235, 470 262, 380 287 S 320 298, 300 300" fill="none" stroke="#4a9be8" strokeWidth="4" />
        <g>
          <rect x="466" y="238" width="7" height="22" fill="#6b4f35" />
          <circle cx="470" cy="228" r="15" fill="#2f7d46" />
        </g>
        <g fill="#cfd8e3" stroke="currentColor" strokeOpacity="0.25">
          <ellipse cx="165" cy="82" rx="85" ry="22" />
          <ellipse cx="138" cy="68" rx="40" ry="19" />
          <ellipse cx="545" cy="92" rx="62" ry="21" />
          <ellipse cx="572" cy="79" rx="34" ry="18" />
        </g>
        <Arrow x1={125} y1={292} x2={125} y2={112} color={VAPOUR} dash width={3} />
        <Arrow x1={155} y1={292} x2={155} y2={112} color={VAPOUR} dash width={3} />
        <Arrow x1={470} y1={210} x2={496} y2={118} color={VAPOUR} dash width={3} />
        <Arrow x1={262} y1={74} x2={478} y2={80} color={VAPOUR} dash width={3} />
        <Arrow x1={212} y1={108} x2={212} y2={292} color={LIQUID} width={3} />
        <Arrow x1={238} y1={108} x2={238} y2={292} color={LIQUID} width={3} />
        <Arrow x1={515} y1={116} x2={515} y2={236} color={LIQUID} width={3} />
        <Arrow x1={555} y1={116} x2={555} y2={212} color={LIQUID} width={3} />
        <Arrow x1={400} y1={272} x2={314} y2={289} color={LIQUID} width={3} />
        <Arrow x1={560} y1={226} x2={560} y2={waterTable(560) - 2} color={UNDER} width={3} />
        <Arrow x1={620} y1={180} x2={620} y2={waterTable(620) - 2} color={UNDER} width={3} />
        <Arrow x1={690} y1={368} x2={318} y2={392} color={UNDER} width={3} />
        <line x1="690" y1="62" x2="660" y2="164" stroke="currentColor" strokeOpacity="0.7" strokeWidth="1" />
        <g
          fontSize="13"
          fill="currentColor"
          stroke="var(--color-surface)"
          strokeWidth="4"
          strokeLinejoin="round"
          style={{ paintOrder: 'stroke' }}
        >
          <text x="165" y="22" textAnchor="middle" fontWeight="600">{d.condensation}</text>
          <text x="165" y="38" textAnchor="middle" fontSize="12">{r(0)}</text>
          <text x="372" y="62" textAnchor="middle" fontSize="12">{d.wind}</text>
          <text x="12" y="205" fontWeight="600">{d.evaporation}</text>
          <text x="462" y="178" textAnchor="end" fontWeight="600">{d.transpiration}</text>
          <text x="574" y="128" fontWeight="600">{d.precipitation}</text>
          <text x="360" y="268" textAnchor="middle" fontWeight="600">{d.runoff}</text>
          <text x="552" y="294" textAnchor="end" fontWeight="600">{d.infiltration}</text>
          <text x="712" y="320" textAnchor="end" fontSize="12">{d.waterTable}</text>
          <text x="712" y="22" textAnchor="end" fontWeight="600">{d.ice}</text>
          <text x="712" y="38" textAnchor="end" fontSize="12">{d.share(pct(STORES[1]!.pct))}</text>
          <text x="712" y="54" textAnchor="end" fontSize="12">{r(9)}</text>
          <text x="16" y="330" fontWeight="600">{d.oceans}</text>
          <text x="16" y="347" fontSize="12">{d.share(pct(STORES[0]!.pct))}</text>
          <text x="16" y="363" fontSize="12">{r(7)}</text>
          <text x="510" y="405" textAnchor="middle" fontWeight="600">{d.groundwaterFlow}</text>
          <text x="510" y="420" textAnchor="middle" fontSize="12">{d.share(pct(STORES[2]!.pct))}</text>
          <text x="510" y="435" textAnchor="middle" fontSize="12">{r(8)}</text>
        </g>
      </svg>
      <figcaption className="mt-2 text-sm text-muted">{d.caption}</figcaption>
    </figure>
  );
}

export default function WaterCyclePage() {
  const { locale, f } = useI18n();
  const m = WATER_CYCLE_MESSAGES[locale];
  usePageTitle(m.metaTitle);
  const k = (n: number) => m.km3(f.int(n * 1000));
  const cm = (v: number) => f.int(v * 100);
  const total = FLOWS.oceanPrecipitation + FLOWS.landPrecipitation;
  const pct = (n: number) => `${f.num(n, n < 10 ? 2 : 1)}${locale === 'en' || locale === 'pt' ? '' : '\u00a0'}%`;
  return (
    <div>
      <PageHeader
        crumbs={locale === 'en' ? [{ label: 'Home', to: '/' }, { label: 'Oceans', to: '/oceans' }, { label: m.crumb }] : [{ label: m.home, to: `/${locale}` }, { label: m.crumb }]}
        title={m.title}
        lede={m.lede}
      />

      <section aria-labelledby="where-heading" className="mt-8">
        <h2 id="where-heading" className="text-2xl">{m.whereHeading}</h2>
        <div className="mt-4 flex h-10 w-full max-w-3xl overflow-hidden rounded-lg" aria-hidden="true">
          {STORES.map((s) => (
            <span key={s.color} style={{ width: `${Math.max(1, s.pct)}%`, background: s.color }} />
          ))}
        </div>
        <ul className="mt-4 max-w-3xl list-none p-0">
          {STORES.map((s, i) => (
            <li key={s.color} className="flex items-center justify-between gap-3 border-t border-border py-2">
              <span className="flex items-center gap-2">
                <span className="inline-block h-3 w-3 rounded" style={{ background: s.color }} aria-hidden="true" />
                {m.stores[i]}
              </span>
              <span className="tabular-nums">{pct(s.pct)}</span>
            </li>
          ))}
        </ul>
        <p className="mt-3 max-w-prose">{m.freshShare}</p>
      </section>

      <section aria-labelledby="how-heading" className="mt-12">
        <h2 id="how-heading" className="text-2xl">{m.howHeading}</h2>
        <ProcessDiagram m={m} pct={pct} />
        <ol className="mt-4 max-w-3xl list-none p-0">
          {m.steps.map(([t, d], i) => (
            <li key={t} className="grid grid-cols-[2.5rem_minmax(0,1fr)] gap-3 border-t border-border py-3">
              <span className="font-display text-2xl text-muted">{i + 1}</span>
              <span>
                <span className="font-medium">{t}.</span> {d}
              </span>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="flow-heading" className="mt-12">
        <h2 id="flow-heading" className="text-2xl">{m.flowHeading}</h2>
        <CycleDiagram m={m} />
        <div className="mt-4 max-w-prose space-y-3">
          <p>{m.totalRain(k(total), cm(spreadDepthM(TOTAL_PRECIP)), f.int((spreadDepthM(TOTAL_PRECIP) * 100) / 2.54))}</p>
          <p>
            {m.landAndSea(
              k(FLOWS.landPrecipitation),
              cm(spreadDepthM(FLOWS.landPrecipitation * 1000, LAND_AREA_KM2)),
              k(FLOWS.oceanPrecipitation),
              cm(spreadDepthM(FLOWS.oceanPrecipitation * 1000, OCEAN_AREA_KM2)),
              k(FLOWS.runoff),
            )}
          </p>
          <p>
            {m.air(
              m.km3(f.int(ATMOSPHERE_KM3)),
              k(total),
              f.int(Math.floor(residenceDays(ATMOSPHERE_KM3, TOTAL_PRECIP))),
              f.int(Math.ceil(residenceDays(ATMOSPHERE_KM3, TOTAL_PRECIP))),
            )}
          </p>
        </div>
      </section>

      <section aria-labelledby="stay-heading" className="mt-12">
        <h2 id="stay-heading" className="text-2xl">{m.stayHeading}</h2>
        <table className="mt-4 w-full max-w-xl text-left">
          <caption className="sr-only">{m.stayCaption}</caption>
          <thead>
            <tr className="border-b border-border text-sm text-muted">
              <th scope="col" className="py-1.5 pr-3 font-medium">{m.stayCols.store}</th>
              <th scope="col" className="py-1.5 font-medium">{m.stayCols.time}</th>
            </tr>
          </thead>
          <tbody>
            {m.residence.map(([store, time]) => (
              <tr key={store} className="border-b border-border">
                <th scope="row" className="py-1.5 pr-3 font-normal">{store}</th>
                <td className="py-1.5 tabular-nums">{time}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="mt-3 max-w-prose">{m.stayNote}</p>
      </section>

      <section className="mt-12 max-w-prose">
        <h2 className="text-2xl">{m.warmingHeading}</h2>
        <p className="mt-3">
          {m.warming} {richText(m.seeLocal)}
        </p>
        <p className="mt-3 text-sm text-muted">{m.credit}</p>
      </section>
      <LocaleNote />
    </div>
  );
}
