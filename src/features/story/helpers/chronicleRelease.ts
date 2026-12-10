import type { Manifest } from '../../season/types';
import { ROYAL_TRIALS_PACK } from '../content/royalTrials';

const WEEK = 7 * 86_400_000;

/** The season week, counted from 0, in which each chronicle arc opens: Eye and Royal (6 chapters), Elves (4), then Spade (8). */
export const arcWeek: Readonly<Record<string, number>> = { eye: 0, royal: 0, elves: 1, spade: 2 };

export type ArcRelease = { open: boolean; opensAt?: number };

/**
 * Arc availability for the active season. During a live Royal Knights Trials
 * season each arc opens on its week; outside one the whole chronicle is open.
 * `manifest` undefined means the schedule is still loading, which holds back
 * every arc after the first week until it arrives.
 */
export function arcRelease(manifest: Manifest | null | undefined, now = Date.now()) {
  const start = manifest?.pack_key === ROYAL_TRIALS_PACK && Date.parse(manifest.ends_at) > now
    ? Date.parse(manifest.starts_at) : undefined;
  return (arc: string): ArcRelease => {
    const week = arcWeek[arc] ?? 0;
    if (manifest === undefined) return { open: week === 0 };
    if (start === undefined) return { open: true };
    const opensAt = start + week * WEEK;
    return { open: opensAt <= now, opensAt };
  };
}
