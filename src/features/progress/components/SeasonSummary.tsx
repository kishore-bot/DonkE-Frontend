import { CloverIcon } from '../../../shared/ui/CloverIcon';
import { claim, loadBoard } from '../api/progress';
import { seasonRewards, starCount } from '../helpers/rewards';
import { shopSlot } from '../helpers/store';
import type { Season, Standing } from '../types';
import { SeasonRoad } from './SeasonRoad';

export function SeasonSummary({ token, playerId, season, board, setBoard, busy, run, reload }: {
  token: string; playerId: string; season: Season | null;
  board?: Standing[]; setBoard: (board: Standing[]) => void;
  busy: boolean; run: (work: () => Promise<void>) => Promise<void>; reload: () => void;
}) {
  const rewards = seasonRewards(season);
  if (!season) return <section className="panel"><h2>Season</h2><p>No active season.</p></section>;
  return <>
    <SeasonRoad key={season.season.id} season={season} token={token} busy={busy} run={run} onClaim={reload} />
    {!!season.bonus.length && <section className="panel season-bonus">
      <h2><CloverIcon name="crest" />Bonus track</h2>
      <p>{starCount(season.stars)} · play five days in a week to earn a star.</p>
      <ol className="season-star-lane">{season.bonus.map(item => {
        const locked = season.stars < item.stars;
        const [label, icon] = shopSlot(item.reward);
        return <li key={item.tier} data-state={item.claimed ? 'claimed' : locked ? 'locked' : 'ready'}>
          <span className="season-road-chest" aria-hidden="true"><CloverIcon name={icon} /></span>
          <strong>{label}</strong><small>{starCount(item.stars)}</small>
          <button className="primary" disabled={busy || locked || item.claimed} aria-label={'Claim bonus step ' + item.tier}
            onClick={() => void run(async () => { await claim(token, season.season.id, 'bonus', item.tier); reload(); })}>
            {item.claimed ? 'Claimed' : locked ? 'Locked' : 'Claim'}
          </button>
        </li>;
      })}</ol>
    </section>}
    {!!season.weekly.length && <section className="panel"><h2><CloverIcon name="hint" />Season tasks</h2>
      {season.season.pack_key ? <ul className="season-tasks">{season.weekly.map(item => <li key={item.key}>
        <span>{item.title}</span><strong>{item.progress} / {item.target}</strong>
        <progress aria-label={item.title} max={item.target} value={Math.min(item.progress, item.target)} />
      </li>)}</ul> : <ul className="season-tasks">{rewards.map(item => <li key={item.key}>
        <span><strong>{item.title}</strong><small> {item.requirement}</small></span>
        <button disabled={busy || item.locked || item.claimed} onClick={() => void run(async () => {
          await claim(token, season.season.id, 'weekly', item.key);
          reload();
        })}>{item.claimed ? 'Claimed' : item.locked ? 'Locked' : 'Claim'}</button>
      </li>)}</ul>}
    </section>}
    <section className="panel">
      <h2><CloverIcon name="crown" />Season standings</h2>
      <button disabled={busy} onClick={() => void run(async () => setBoard(await loadBoard(token, season.season.id)))}>View leaderboard</button>
      {board && (board.length ? <ol>{board.map(row => <li key={row.player_id}>
        {row.player_id === playerId ? 'You' : row.display_name ?? 'Player'} · {row.points} points · {row.peak_mmr} peak MMR
      </li>)}</ol> : <p>No standings yet.</p>)}
    </section>
  </>;
}
