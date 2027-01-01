import { useId, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { PageHeader } from '../components/PageHeader';
import { useNow } from '../hooks/useNow';
import { usePageTitle } from '../hooks/usePageTitle';
import { ageOn, weightOn, WORLDS } from '../lib/batch4';
import { EXTRA_WORLDS, formatJump, gravityVsEarth, jumpThere, TYPICAL_JUMP, type ExtraWorld } from '../lib/planetWeight';
import { useI18n } from '../i18n/useLocale';
import { twinFor } from '../i18n/twins';
import { PLANET_WEIGHT_MESSAGES, type WorldId } from '../i18n/messages/planetWeight';
import { decimals, homePath, intlOf, longDate, SiteLink } from '../i18n/batches/t08Util';

export default function PlanetWeightAgePage() {
  const { locale, f: nf } = useI18n();
  const m = PLANET_WEIGHT_MESSAGES[locale];
  const en = locale === 'en';
  usePageTitle(m.tab);
  const nowMs = useNow(60 * 60_000);
  const [sp, setSp] = useSearchParams();
  const weightId = useId(),
    unitId = useId(),
    birthId = useId(),
    moreId = useId();
  const more = sp.get('more') === '1';
  const unit = (sp.get('u') ?? (en ? 'lb' : 'kg')) === 'kg' ? 'kg' : 'lb';
  const weight = Number(sp.get('w') ?? (unit === 'kg' ? '70' : '150'));
  const birth = sp.get('b') ?? '';
  const set = (k: string, v: string) => {
    const n = new URLSearchParams(sp);
    if (v) n.set(k, v);
    else n.delete(k);
    setSp(n, { replace: true });
  };
  const birthDate = /^\d{4}-\d{2}-\d{2}$/.test(birth) ? new Date(`${birth}T12:00:00Z`) : null;
  const now = useMemo(() => new Date(nowMs), [nowMs]);
  const validWeight = Number.isFinite(weight) && weight > 0 && weight < 2000;
  const fmt = { format: (d: Date) => longDate(locale, d, 'UTC') };
  const jumpText = (v: number, u: 'cm' | 'in') => decimals(locale, formatJump(v, u));
  const worlds: ExtraWorld[] = more ? [...WORLDS, ...EXTRA_WORLDS] : WORLDS;
  const jumpUnit = unit === 'kg' ? 'cm' : 'in';
  const earthJump = unit === 'kg' ? TYPICAL_JUMP.cm : TYPICAL_JUMP.in;
  const w = (id: string) => WORLDS.find((x) => x.id === id)!;
  const kgOrLb = (v: number) => `${Math.round(v).toLocaleString(intlOf(locale))} ${unit}`;
  const mars = birthDate ? ageOn(birthDate, now, w('mars')) : null;

  return (
    <div>
      <PageHeader
        crumbs={[
          { label: m.home, to: homePath(locale) },
          { label: m.planets, to: twinFor('/planets', locale) ?? '/planets' },
          { label: m.crumb },
        ]}
        title={m.title}
        lede={m.lede}
      />

      <form className="mt-6 flex flex-wrap items-end gap-4" onSubmit={(e) => e.preventDefault()}>
        <div>
          <label htmlFor={weightId} className="block text-sm font-medium">
            {m.weightLabel}
          </label>
          <input
            id={weightId}
            type="number"
            inputMode="decimal"
            min={1}
            max={1999}
            value={Number.isFinite(weight) ? weight : ''}
            onChange={(e) => set('w', e.target.value)}
            className="mt-1 w-32 rounded-lg border border-border bg-transparent px-3 py-2"
          />
        </div>
        <div>
          <label htmlFor={unitId} className="block text-sm font-medium">
            {m.unitsLabel}
          </label>
          <select
            id={unitId}
            value={unit}
            onChange={(e) => set('u', e.target.value)}
            className="mt-1 rounded-lg border border-border bg-transparent px-3 py-2"
          >
            <option value="lb">{m.pounds}</option>
            <option value="kg">{m.kilograms}</option>
          </select>
        </div>
        <div>
          <label htmlFor={birthId} className="block text-sm font-medium">
            {m.birthLabel}
          </label>
          <input
            id={birthId}
            type="date"
            value={birth}
            max={now.toISOString().slice(0, 10)}
            onChange={(e) => set('b', e.target.value)}
            className="mt-1 rounded-lg border border-border bg-transparent px-3 py-2"
          />
        </div>
      </form>
      <div className="mt-3 flex items-center gap-2">
        <input id={moreId} type="checkbox" checked={more} onChange={(e) => set('more', e.target.checked ? '1' : '')} className="h-4 w-4" />
        <label htmlFor={moreId}>{m.moreLabel}</label>
      </div>
      <p className="mt-2 text-sm text-muted">{m.privacy}</p>

      {validWeight && (
        <section aria-labelledby="answer-heading" aria-live="polite" className="mt-6 border-l-4 border-trace bg-surface px-5 py-4">
          <h2 id="answer-heading" className="text-xl">
            {m.answer(
              kgOrLb(weight),
              kgOrLb(weightOn(weight, w('moon'))),
              kgOrLb(weightOn(weight, w('mars'))),
              kgOrLb(weightOn(weight, w('jupiter'))),
            )}
          </h2>
          <p className="mt-2">{mars ? m.marsAge(nf.num(mars.years, 1), fmt.format(mars.next)) : m.addBirthday}</p>
        </section>
      )}

      <div className="mt-8 overflow-x-auto" role="region" aria-label={m.scrollLabel} tabIndex={0}>
        <table className="w-full min-w-[40rem] text-left">
          <caption className="sr-only">{m.caption}</caption>
          <thead className="text-sm text-muted">
            <tr>
              <th scope="col" className="py-2 pr-4 font-medium">
                {m.cols.world}
              </th>
              <th scope="col" className="py-2 pr-4 font-medium">
                {m.cols.gravity}
              </th>
              <th scope="col" className="py-2 pr-4 font-medium">
                {m.cols.weigh}
              </th>
              <th scope="col" className="py-2 pr-4 font-medium">
                {m.cols.jump(jumpText(earthJump, jumpUnit))}
              </th>
              {birthDate && (
                <th scope="col" className="py-2 pr-4 font-medium">
                  {m.cols.age}
                </th>
              )}
              {birthDate && (
                <th scope="col" className="py-2 font-medium">
                  {m.cols.next}
                </th>
              )}
            </tr>
          </thead>
          <tbody>
            {worlds.map((w) => {
              const a = birthDate ? ageOn(birthDate, now, w) : null;
              const f = gravityVsEarth(w.gravity);
              return (
                <tr key={w.id} className="border-t border-border">
                  <th scope="row" className="py-3 pr-4 font-normal">
                    <span
                      className="mr-2 inline-block h-3 w-3 rounded-full align-middle"
                      style={{ background: w.color }}
                      aria-hidden="true"
                    />
                    {m.names[w.id as WorldId] ?? w.name}
                  </th>
                  <td className="py-3 pr-4 tabular-nums">{m.timesEarth(nf.num(f, f >= 10 ? 0 : f >= 0.1 ? 2 : 3))}</td>
                  <td className="py-3 pr-4 tabular-nums">{validWeight ? kgOrLb(weightOn(weight, w)) : '—'}</td>
                  <td className="py-3 pr-4 tabular-nums">{jumpText(jumpThere(earthJump, w.gravity), jumpUnit)}</td>
                  {birthDate && (
                    <td className="py-3 pr-4 tabular-nums">
                      {a
                        ? nf.num(a.years, a.years < 10 ? 2 : 1)
                        : w.id === 'moon'
                          ? m.sameAsEarth
                          : w.parent
                            ? (m.sameAs[w.parent as keyof typeof m.sameAs] ?? w.parent)
                            : '—'}
                    </td>
                  )}
                  {birthDate && <td className="py-3">{a ? fmt.format(a.next) : '—'}</td>}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <section className="mt-12 max-w-prose">
        <h2 className="text-2xl">{m.massHeading}</h2>
        <p className="mt-3">{m.mass}</p>
        <h2 className="mt-8 text-2xl">{m.ageHeading}</h2>
        <p className="mt-3">{m.age}</p>
        <h2 className="mt-8 text-2xl">{m.jumpHeading}</h2>
        <p className="mt-3">{m.jump(jumpText(earthJump, jumpUnit))}</p>
        <h2 className="mt-8 text-2xl">{m.sumsHeading}</h2>
        <p className="mt-3">{m.sums}</p>
        <p className="mt-3">
          {m.mapBefore}
          <SiteLink to="/planetary-positions" locale={locale}>
            {m.mapLink}
          </SiteLink>
          {m.mapAfter}
        </p>
        <p className="mt-3 text-sm text-muted">{m.sources}</p>
      </section>
    </div>
  );
}
