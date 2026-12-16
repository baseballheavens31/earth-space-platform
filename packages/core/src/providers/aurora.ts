/** Response of public.aurora_at(lat, lon): the OVATION chance of visible aurora at a place. */
import { z } from 'zod';
import { ProviderError } from '../types';

const AuroraAt = z.object({
  chance: z.number().min(0).max(100),
  polewardMax: z.number().min(0).max(100),
  observationTime: z.string().nullable(),
  forecastTime: z.string().nullable(),
  fetchedAt: z.string().nullable(),
});
export type AuroraAt = z.infer<typeof AuroraAt>;

export function parseAuroraAt(json: unknown): AuroraAt {
  const r = AuroraAt.safeParse(json);
  if (!r.success) throw new ProviderError('schema', 'The aurora forecast came back in an unexpected format.');
  return r.data;
}

/**
 * Plain-language reading. OVATION gives the chance of aurora overhead; aurora overhead further
 * toward the pole can be seen low on the horizon from up to several hundred kilometres away.
 */
export function describeAurora(a: AuroraAt): { headline: string; detail: string } {
  if (a.chance >= 30)
    return {
      headline: 'Good chance of aurora overhead',
      detail: `${a.chance}% chance of visible aurora overhead, if the sky is dark and clear.`,
    };
  if (a.chance >= 10)
    return { headline: 'Some chance of aurora', detail: `${a.chance}% chance of visible aurora overhead, if the sky is dark and clear.` };
  if (a.polewardMax >= 10)
    return {
      headline: 'Possible low on the horizon',
      detail: `Not overhead, but up to ${a.polewardMax}% further toward the pole: on a dark, clear night it may show low on the poleward horizon.`,
    };
  return {
    headline: 'Unlikely',
    detail:
      a.chance > 0 ? `About ${a.chance}% chance overhead, too low to expect a sighting.` : 'The forecast shows no aurora near this place.',
  };
}
