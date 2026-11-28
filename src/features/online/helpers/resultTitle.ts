import type { MatchResult } from '../types';

type Settled = Extract<MatchResult, { status: 'settled' }>;

export function resultTitle(result: Settled) {
  if (result.placement === 'forfeited') return 'You forfeited';
  if (result.placement === 'donkey') return 'You were the Donkey';
  if (result.outcome === 'all_safe') return 'Everyone escaped';
  if (result.placement === 'escaped') return 'You escaped';
  return result.outcome === 'time_limit' ? 'Time limit reached' : 'Match finished';
}
