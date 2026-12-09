type Stop = { tier: number; points: number };

/**
 * Where the player stands on the season road. Tiers are sorted by points, so
 * one pass finds the first stop not yet reached (O(n) for n tiers).
 * - next: index of that stop, or -1 once every tier is reached
 * - reached: the highest tier number reached (0 before the first)
 * - floor: the points of the last reached stop (0 before the first)
 * - progress: how far the filled road reaches, in stop widths from the start;
 *   stop i is centred at i + 0.5, so the fill runs from one centre to the
 *   next as points come in, and covers the whole road at the end.
 */
export function roadPosition(tiers: readonly Stop[], points: number) {
  const next = tiers.findIndex(tier => tier.points > points);
  if (next === -1) return { next, reached: tiers.at(-1)?.tier ?? 0, floor: tiers.at(-1)?.points ?? 0, progress: tiers.length };
  const floor = tiers[next - 1]?.points ?? 0;
  const share = Math.min(1, Math.max(0, (points - floor) / Math.max(1, tiers[next]!.points - floor)));
  return {
    next,
    reached: tiers[next - 1]?.tier ?? 0,
    floor,
    progress: next === 0 ? share * .5 : next - .5 + share,
  };
}
