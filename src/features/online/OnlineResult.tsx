import { useEffect, useState } from 'react';
import { ArchivedMatch } from '../replay/ArchivedMatch';
import type { ThemeId } from '../../shared/themes';
import { matchResult, type MatchResult } from './resultsApi';

type Settled = Extract<MatchResult, { status: 'settled' }>;

function title(result: Settled) {
  if (result.placement === 'forfeited') return 'You forfeited';
  if (result.placement === 'donkey') return 'You were the Donkey';
  if (result.outcome === 'all_safe') return 'Everyone escaped';
  if (result.placement === 'escaped') return 'You escaped';
  return result.outcome === 'time_limit' ? 'Time limit reached' : 'Match finished';
}

export function OnlineResult({ id, token, theme }: { id: string; token: string; theme: ThemeId }) {
  const [result, setResult] = useState<MatchResult>();
  const [attempt, setAttempt] = useState(0);
  const [error, setError] = useState('');
  const [waiting, setWaiting] = useState(true);

  useEffect(() => {
    let cancelled = false;
    let timer: number | undefined;
    let remaining = 8;

    async function check() {
      try {
        const next = await matchResult(id, token);
        if (cancelled) return;
        setResult(next);
        if (next.status !== 'settled' && --remaining > 0) {
          timer = window.setTimeout(() => void check(), 750);
          return;
        }
      } catch (failure) {
        if (cancelled) return;
        setError(failure instanceof Error ? failure.message : 'Could not load the result.');
      }
      if (!cancelled) setWaiting(false);
    }

    void check();
    return () => { cancelled = true; window.clearTimeout(timer); };
  }, [id, token, attempt]);

  const season = result?.admission?.season_title;
  return <section className="panel" aria-label="Match result">
    <h2>{result?.status === 'settled' ? title(result) : 'Match finished'}</h2>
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
      {!waiting && <button onClick={() => {
        setError('');
        setWaiting(true);
        setAttempt(value => value + 1);
      }}>Retry result</button>}
    </>}
    {(result?.status === 'settled' || error) && <ArchivedMatch gameId={id} token={token} theme={theme} />}
  </section>;
}
