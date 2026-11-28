import { CloverIcon } from '../../../shared/ui/CloverIcon';
import { claim, loadBoard } from '../api/progress';
import { seasonRewards, starCount } from '../helpers/rewards';
import type { Season, Standing } from '../types';

export function SeasonSummary({ token, playerId, season, board, setBoard, busy, run, reload }: {
  token: string; playerId: string; season: Season | null;
  board?: Standing[]; setBoard: (board: Standing[]) => void;
  busy: boolean; run: (work: () => Promise<void>) => Promise<void>; reload: () => Promise<void>;
}) {
  const rewards = seasonRewards(season);
  return <section className="panel">
    <h2><CloverIcon name="crest" />{season?.season.theme ?? 'Season'}</h2>
    {season ? <>
      <p>{season.points} points · {starCount(season.stars)}</p>
      <button disabled={busy} onClick={() => void run(async () => setBoard(await loadBoard(token, season.season.id)))}>View leaderboard</button>
      {board && (board.length ? <ol>{board.map(row => <li key={row.player_id}>
        {row.player_id === playerId ? 'You' : row.display_name ?? 'Player'} · {row.points} points · {row.peak_mmr} peak MMR
      </li>)}</ol> : <p>No standings yet.</p>)}
      {season.season.pack_key ? <ul className="player-list">{season.weekly.map(item => <li key={item.key}>
        <span>{item.title}</span><strong>{item.progress} / {item.target}</strong>
      </li>)}</ul> : <ul className="player-list">{rewards.map(item => <li key={item.kind + item.key}>
        <span><strong>{item.title}</strong><small>{item.requirement}</small></span>
        <button disabled={busy || item.locked || item.claimed} onClick={() => void run(async () => {
          await claim(token, season.season.id, item.kind, item.key);
          await reload();
        })}>{item.claimed ? 'Claimed' : item.locked ? 'Locked' : 'Claim'}</button>
      </li>)}</ul>}
    </> : <p>No active season.</p>}
  </section>;
}
