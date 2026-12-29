import { FullMoonMonthsNav } from '../../components/FullMoonMonthsNav';
import { useEffect, useMemo, useState } from 'react';
import { fullMoons } from '@esi/core/calendar';
import { upcomingLunarEclipses } from '@esi/core/eclipses';
import { moonState } from '@esi/core/sky';
import { MoonDisc } from '../../components/MoonDisc';
import { PageHeader } from '../../components/PageHeader';
import { useNow } from '../../hooks/useNow';
import { usePageTitle } from '../../hooks/usePageTitle';
import { dateEs, phaseEs, useSpanish } from '../../lib/es';
import { EsNote } from './EsShared';

export default function EsLunaPage() {
  useSpanish();
  usePageTitle('Fase lunar hoy y próximas lunas llenas');
  const nowMs = useNow(60_000);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  // Prerendered HTML is in UTC; the browser then switches to the reader's own time zone.
  const tz = mounted ? Intl.DateTimeFormat().resolvedOptions().timeZone : 'UTC';
  const now = useMemo(() => new Date(nowMs), [nowMs]);
  const day = now.toISOString().slice(0, 10);
  const moon = moonState(now);
  const rows = useMemo(() => {
    const start = new Date(`${day}T00:00:00Z`);
    const eclipses = upcomingLunarEclipses(start, 4);
    return fullMoons(start, 13).map((m) => ({
      ...m,
      eclipse: eclipses.find((e) => Math.abs(e.peak.getTime() - m.time.getTime()) < 86_400_000) ?? null,
    }));
  }, [day]);
  const next = rows[0]!;
  const daysTo = Math.max(0, Math.round((next.time.getTime() - nowMs) / 86_400_000));
  const KIND = { penumbral: 'penumbral', partial: 'parcial', total: 'total' } as const;

  return (
    <div lang="es">
      <PageHeader
        crumbs={[{ label: 'Inicio', to: '/es' }, { label: 'La Luna' }]}
        title="Fase lunar hoy y próximas lunas llenas"
        lede="Cómo se ve la Luna esta noche, cuánto está iluminada y las fechas y horas de las lunas llenas del próximo año, con las superlunas y los eclipses."
      />
      <section aria-labelledby="hoy" className="flex flex-wrap items-center gap-8 bg-surface px-5 py-6">
        <MoonDisc fraction={moon.illuminatedFraction} waxing={moon.waxing} size={140} />
        <div>
          <h2 id="hoy" className="text-sm font-medium text-muted">
            La Luna hoy
          </h2>
          <p className="mt-1 font-display text-4xl">{phaseEs(moon.phaseName)}</p>
          <p className="mt-2">
            Iluminada al {Math.round(moon.illuminatedFraction * 100)} %, {moon.waxing ? 'creciendo' : 'menguando'}. Edad:{' '}
            {moon.ageDays.toFixed(1).replace('.', ',')} días desde la luna nueva.
          </p>
          <p className="mt-1 text-muted">
            Próxima luna llena: {dateEs(next.time, { weekday: 'long', day: 'numeric', month: 'long' }, tz)}
            {daysTo > 0 ? `, dentro de ${daysTo} ${daysTo === 1 ? 'día' : 'días'}` : ', hoy'}.
          </p>
        </div>
      </section>

      <section aria-labelledby="llenas" className="mt-12">
        <h2 id="llenas" className="font-display text-2xl">
          Lunas llenas de los próximos 12 meses
        </h2>
        <p className="mt-2 text-sm text-muted">{mounted ? 'Horas en tu zona horaria.' : 'Horas en tiempo universal (UTC).'}</p>
        <ul className="mt-4 list-none divide-y divide-border p-0">
          {rows.map((m) => (
            <li key={m.time.toISOString()} className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 py-3">
              <span className="font-medium first-letter:uppercase">
                {dateEs(m.time, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }, tz)}
              </span>
              <span className="text-muted">
                {dateEs(m.time, { hour: '2-digit', minute: '2-digit' }, tz)}
                {m.size === 'supermoon' && ' · superluna'}
                {m.size === 'micromoon' && ' · microluna'}
                {m.eclipse && ` · eclipse lunar ${KIND[m.eclipse.kind]}`}
              </span>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-12 max-w-prose">
        <h2 className="font-display text-2xl">Por qué cambia la Luna</h2>
        <p className="mt-3">
          El Sol siempre ilumina media Luna. Mientras gira alrededor de la Tierra vemos una parte mayor o menor de esa mitad iluminada: de
          luna nueva a luna llena y vuelta, en unos 29,5 días. En el hemisferio sur la Luna se ve al revés: la parte iluminada de la luna
          creciente queda a la izquierda.
        </p>
        <p className="mt-3">
          Una superluna es una luna llena cerca del punto más próximo de su órbita: se ve un poco más grande y brillante, aunque la
          diferencia es difícil de notar a simple vista.
        </p>
        <p className="mt-3 text-sm text-muted">Cálculos astronómicos propios con la biblioteca Astronomy Engine.</p>
      </section>
      <FullMoonMonthsNav />
      <EsNote path="/es/luna" />
    </div>
  );
}
