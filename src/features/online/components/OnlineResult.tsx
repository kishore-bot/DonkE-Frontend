import type { ThemeId } from '../../../shared/theme/sceneThemes';
import { ArchivedMatch } from '../../replay/components/ArchivedMatch';
import { resultTitle } from '../helpers/resultTitle';
import { useMatchResult } from '../hooks/useMatchResult';

export function OnlineResult({ id, token, theme }: { id: string; token: string; theme: ThemeId }) {
  const { result, error, waiting, retry } = useMatchResult(id, token);

  const season = result?.admission?.season_title;
  return <section className="panel" aria-label="Match result">
    <h2>{result?.status === 'settled' ? resultTitle(result) : 'Match finished'}</h2>
    {season && <p>{season}</p>}
    {result?.status === 'settled' ? <>
      {result.place !== null && <p>Escape place {result.place}</p>}
      {result.rewards && <ul className="player-list" aria-label="Settled rewards">
        <li><span>Coins earned</span><strong>{result.rewards.coins}</strong></li>
        {result.rewards.season_points > 0 && <li><span>Season points</span><strong>{result.rewards.season_points}</strong></li>}
        {result.rewards.bank_coins > 0 && <li><span>Season bank coins</span><strong>{result.rewards.bank_coins}</strong></li>}
        {result.rewards.mmr_delta !== 0 && <li><span>Rating change</span><strong>{result.rewards.mmr_delta > 0 ? '+' : ''}{result.rewards.mmr_delta} MMR</strong></li>}
      </ul>}
    </> : <>
      {error ? <p role="alert">{error}</p>
        : <p role="status">{waiting ? 'Confirming rewards…' : 'Rewards are still settling.'}</p>}
      {!waiting && <button onClick={retry}>Retry result</button>}
    </>}
    {(result?.status === 'settled' || error) && <ArchivedMatch gameId={id} token={token} theme={theme} />}
  </section>;
}
