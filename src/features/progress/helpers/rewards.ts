import type { Season } from '../types';

export function starCount(count: number) {
  return count + (count === 1 ? ' star' : ' stars');
}

/** The claimable tier, weekly and streak rewards of an unpacked season. */
export function seasonRewards(season: Season | null) {
  return season && !season.season.pack_key ? [
    ...season.tiers.map(item => ({ kind: 'tiers' as const, key: item.tier, title: 'Tier ' + item.tier + ' · ' + item.coins + ' coins', locked: season.points < item.points, requirement: item.points + ' points', claimed: item.claimed })),
    ...season.weekly.map(item => ({ kind: 'weekly' as const, key: item.key, title: item.title, locked: item.progress < item.target, requirement: item.progress + ' / ' + item.target, claimed: item.claimed })),
    ...season.bonus.map(item => ({ kind: 'bonus' as const, key: item.tier, title: item.reward.replaceAll('_', ' '), locked: season.stars < item.stars, requirement: starCount(item.stars), claimed: item.claimed })),
  ] : [];
}
