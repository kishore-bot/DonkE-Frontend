import { useEffect, useState } from 'react';
import { useApiAction } from '../../../shared/hooks/useApiAction';
import type { ThemeId } from '../../../shared/theme/sceneThemes';
import { RecentResults } from '../../online/components/RecentResults';
import { loadProgress } from '../api/progress';
import type { ProgressData, Standing } from '../types';
import { Achievements } from './Achievements';
import { SeasonGiftInbox } from './SeasonGiftInbox';
import { SeasonSummary } from './SeasonSummary';
import { Store } from './Store';

export function Progress({ token, playerId, theme }: { token: string; playerId: string; theme: ThemeId }) {
  const [data, setData] = useState<ProgressData>();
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
  const reload = async () => setData(await loadProgress(token));

  return <section className="player-feature">
    <h1>Progress</h1>
    <SeasonSummary token={token} playerId={playerId} season={season} board={board} setBoard={setBoard} busy={busy} run={run} reload={reload} />
    <SeasonGiftInbox key={'gifts:' + playerId} token={token} onClaim={reload} />
    <RecentResults key={'results:' + playerId} token={token} theme={theme} />
    <Achievements achievements={data.achievements} />
    <Store token={token} coins={data.wallet.coins} catalog={data.catalog} packedSeason={Boolean(season?.season.pack_key)}
      busy={busy} run={run} reload={reload} />
    {error && <p className="error" role="alert">{error}</p>}
  </section>;
}
