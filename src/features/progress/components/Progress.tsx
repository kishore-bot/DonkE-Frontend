import { useEffect, useState } from 'react';
import { useApiAction } from '../../../shared/hooks/useApiAction';
import { CloverIcon } from '../../../shared/ui/CloverIcon';
import { CloverSegments } from '../../../shared/ui/CloverSegments';
import type { ThemeId } from '../../../shared/theme/sceneThemes';
import { RecentResults } from '../../online/components/RecentResults';
import { loadProgress } from '../api/progress';
import type { ProgressData, Standing } from '../types';
import { Achievements } from './Achievements';
import { SeasonGiftInbox } from './SeasonGiftInbox';
import { SeasonSummary } from './SeasonSummary';
import { Store } from './Store';
import './progress.css';

export function Progress({ token, playerId, theme }: { token: string; playerId: string; theme: ThemeId }) {
  const [section, setSection] = useState<'Overview' | 'Rewards' | 'Store'>('Overview');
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

  if (!data) return <section className="player-feature">
    {loadError ? <><p role="alert">{loadError}</p><button onClick={() => { setLoadError(''); setRetry(value => value + 1); }}>Retry</button></>
      : <p role="status">Loading progress…</p>}
  </section>;

  const season = data.season;
  const reload = async () => setData(await loadProgress(token));

  return <section className="player-feature">
    <CloverSegments label="Progress sections" choices={['Overview', 'Rewards', 'Store']} active={section} onSelect={setSection} />
    {section === 'Overview' && <>
      <dl className="clover-stats">
        <div><dt><CloverIcon name="coin" />Balance</dt><dd>{data.wallet.coins} coins</dd></div>
        <div><dt><CloverIcon name="crest" />Season points</dt><dd>{season?.points ?? '—'}</dd></div>
      </dl>
      <Achievements achievements={data.achievements} />
      <RecentResults key={'results:' + playerId} token={token} theme={theme} />
    </>}
    {section === 'Rewards' && <>
      <SeasonSummary token={token} playerId={playerId} season={season} board={board} setBoard={setBoard} busy={busy} run={run} reload={reload} />
      <SeasonGiftInbox key={'gifts:' + playerId} token={token} onClaim={reload} />
    </>}
    {section === 'Store' && <Store token={token} coins={data.wallet.coins} catalog={data.catalog} packedSeason={Boolean(season?.season.pack_key)}
      busy={busy} run={run} reload={reload} />}
    {error && <p className="error" role="alert">{error}</p>}
  </section>;
}
