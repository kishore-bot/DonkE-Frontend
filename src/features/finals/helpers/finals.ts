import type { Champion, Finals } from '../types';

const MINUTE = 60_000;

export const canCreateFinalsTable = (finals: Finals | null | undefined) => Boolean(finals?.open && finals.qualified);

/** "3d 4h", "4h 12m" or "12m". */
export function timeLeft(milliseconds: number) {
  const minutes = Math.max(1, Math.ceil(milliseconds / MINUTE));
  const days = Math.floor(minutes / 1440);
  const hours = Math.floor(minutes / 60) % 24;
  if (days) return days + 'd ' + hours + 'h';
  return hours ? hours + 'h ' + minutes % 60 + 'm' : minutes + 'm';
}

/** When the finals open and close. The server's `open` wins over the device clock. */
export function finalsSchedule(finals: Finals, now: number) {
  const opens = Date.parse(finals.opens_at);
  const closes = Date.parse(finals.closes_at);
  if (finals.open) return 'The finals are open. They close in ' + timeLeft(closes - now) + '.';
  if (now >= closes || finals.standings.some(entry => entry.champion)) return 'The finals are over.';
  if (now < opens) return 'The finals open in ' + timeLeft(opens - now) + ' and close in ' + timeLeft(closes - now) + '.';
  return 'The finals are not open right now.';
}

const count = (amount: number, unit: string) => amount + ' more ' + unit + (amount === 1 ? '' : 's');

export function qualification(finals: Finals) {
  if (finals.qualified) return 'You have qualified for the finals.';
  const chapters = finals.chapters_total - finals.chapters_cleared;
  const points = finals.online_target - finals.online_points;
  const missing = [
    ...(chapters > 0 ? [count(chapters, 'chapter')] : []),
    ...(points > 0 ? [count(points, 'online point')] : []),
  ];
  return missing.length ? 'To qualify you need ' + missing.join(' and ') + '.' : 'You have not qualified yet.';
}

/** The first `limit` rows with their ranks, plus the player's own row when it falls below them. */
export function standingRows(finals: Finals, playerId: string, limit: number) {
  // The server sorts ranked players first, so a ranked row's position is its rank.
  return finals.standings
    .map((entry, index) => ({ ...entry, rank: entry.ranked ? index + 1 : undefined }))
    .filter((entry, index) => index < limit || entry.player_id === playerId);
}

/** Champions arrive newest first, so a repeat winner shows the latest title. */
export function titlesByPlayer(champions: readonly Champion[]) {
  const titles = new Map<string, string>();
  for (const champion of champions) {
    if (!titles.has(champion.player_id)) titles.set(champion.player_id, champion.title);
  }
  return titles;
}
