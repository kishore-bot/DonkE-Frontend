import type { Season } from '../types';

export function starCount(count: number) {
  return count + (count === 1 ? ' star' : ' stars');
}

/** The weekly challenges claimed from the summary on unpacked seasons. */
export function seasonRewards(season: Season | null) {
  return season && !season.season.pack_key
    ? season.weekly.map(item => ({ key: item.key, title: item.title, locked: item.progress < item.target,
      requirement: item.progress + ' / ' + item.target, claimed: item.claimed }))
    : [];
}
