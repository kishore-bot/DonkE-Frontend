import { useEffect, useState } from 'react';
import { RecentResults } from '../online/RecentResults';
import type { ThemeId } from '../../shared/themes';
import { useApiAction } from '../../shared/useApiAction';
import { SeasonGiftInbox } from './SeasonGiftInbox';
import { claim, loadBoard, loadProgress, updateItem, type Standing } from './api';

export function Progress({ token, playerId, theme }: { token: string; playerId: string; theme: ThemeId }) {
  const [data, setData] = useState<Awaited<ReturnType<typeof loadProgress>>>();
  const [loadError, setLoadError] = useState('');
  const [retry, setRetry] = useState(0);
  const [board, setBoard] = useState<Standing[]>();
  const { run, busy, error } = useApiAction();

  useEffect(() => {
    let active = true;
    loadProgress(token).then(value => { if (active) setData(value); }).catch(failure => {
      if (active) setLoadError(failure.message);
    });
    return () => { active = false; };
  }, [token, retry]);

  if (!data) return <section className="player-feature"><h1>Progress</h1>
    {loadError ? <><p role="alert">{loadError}</p><button onClick={() => { setLoadError(''); setRetry(value => value + 1); }}>Retry</button></>
      : <p role="status">Loading progress…</p>}
  </section>;

  const season = data.season;
  const packedSeason = Boolean(season?.season.pack_key);
  const rewards = season && !season.season.pack_key ? [
    ...season.tiers.map(item => ({ kind: 'tiers' as const, key: item.tier, title: 'Tier ' + item.tier + ' · ' + item.coins + ' coins', locked: season.points < item.points, requirement: item.points + ' points', claimed: item.claimed })),
    ...season.weekly.map(item => ({ kind: 'weekly' as const, key: item.key, title: item.title, locked: item.progress < item.target, requirement: item.progress + ' / ' + item.target, claimed: item.claimed })),
    ...season.bonus.map(item => ({ kind: 'bonus' as const, key: item.tier, title: item.reward, locked: season.stars < item.stars, requirement: item.stars + ' stars', claimed: item.claimed })),
  ] : [];

  return <section className="player-feature">
    <h1>Progress</h1>
    <section className="panel">
      <h2>{season?.season.theme ?? 'Season'}</h2>
      {season ? <>
        <p>{season.points} points · {season.stars} stars</p>
        <button disabled={busy} onClick={() => void run(async () => setBoard(await loadBoard(token, season.season.id)))}>View leaderboard</button>
        {board && (board.length ? <ol>{board.map(row => <li key={row.player_id}>
          {row.player_id === playerId ? 'You' : row.player_id.slice(0, 8)} · {row.points} points · {row.peak_mmr} peak MMR
        </li>)}</ol> : <p>No standings yet.</p>)}
        {season.season.pack_key ? <ul className="player-list">{season.weekly.map(item => <li key={item.key}>
          <span>{item.title}</span><strong>{item.progress} / {item.target}</strong>
        </li>)}</ul> : <ul className="player-list">{rewards.map(item => <li key={item.kind + item.key}>
          <span><strong>{item.title}</strong><small>{item.requirement}</small></span>
          <button disabled={busy || item.locked || item.claimed} onClick={() => void run(async () => {
            await claim(token, season.season.id, item.kind, item.key);
            setData(await loadProgress(token));
          })}>{item.claimed ? 'Claimed' : item.locked ? 'Locked' : 'Claim'}</button>
        </li>)}</ul>}
      </> : <p>No active season.</p>}
    </section>
    <SeasonGiftInbox key={playerId} token={token} onClaim={async () => setData(await loadProgress(token))} />
    <RecentResults key={playerId} token={token} theme={theme} />
    <section className="panel"><h2>Achievements</h2>
      {data.achievements.length ? <ul className="player-list">{data.achievements.map(item => <li key={item.key}>
        <span><strong>{item.title}</strong><small>{item.description}</small></span>
        <span>{item.unlocked_at ? 'Unlocked' : item.progress + ' / ' + item.target}</span>
      </li>)}</ul> : <p>No achievements yet.</p>}
    </section>
    <section className="panel"><h2>Store</h2><p>Balance: {data.wallet.coins} coins</p>
      {packedSeason && <p>Choose your story emote in Play.</p>}
      {data.catalog.length ? <ul className="player-list">{data.catalog.map(item => <li key={item.sku}>
        <span><strong>{item.label}</strong><small>{item.slot} · {item.owned ? 'Owned' : item.price + ' coins'}</small></span>
        {!(packedSeason && item.slot === 'emote' && item.owned) && (
          <button disabled={busy || item.equipped || (!item.owned && (!item.available || data.wallet.coins < item.price))} onClick={() => void run(async () => {
            await updateItem(token, item.sku, item.owned);
            setData(await loadProgress(token));
          })}>{item.equipped ? 'Equipped' : item.owned ? 'Equip' : item.available ? 'Buy' : 'Unavailable'}</button>
        )}
      </li>)}</ul> : <p>No items in the store.</p>}
    </section>
    {error && <p className="error" role="alert">{error}</p>}
  </section>;
}
