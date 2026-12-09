import { useCallback, useState } from 'react';
import { useApiAction } from '../../../shared/hooks/useApiAction';
import { CloverIcon } from '../../../shared/ui/CloverIcon';
import { CloverSegments } from '../../../shared/ui/CloverSegments';
import type { ThemeId } from '../../../shared/theme/sceneThemes';
import { RecentResults } from '../../online/components/RecentResults';
import { loadAchievements, loadSeason, loadWallet } from '../api/progress';
import { useProgressResource } from '../hooks/useProgressResource';
import type { Standing } from '../types';
import { DailyLoginStatus, useLoginRewardReset } from './DailyLogin';
import { DailyEarnings } from './DailyEarnings';
import { Achievements } from './Achievements';
import { usePlayerCatalog } from './PlayerEquipment';
import { SeasonGiftInbox } from './SeasonGiftInbox';
import { SeasonSummary } from './SeasonSummary';
import { MedalShop } from './MedalShop';
import { EventTrack } from './EventTrack';
import { Store } from './Store';
import './progress.css';

function ResourceStatus({ name, resource }: { name: string; resource: { error?: string; refresh: () => void } }) {
  return resource.error ? <div><p role="alert">{resource.error}</p>
    <button onClick={resource.refresh}>Retry {name}</button></div> : <p role="status">Loading {name}…</p>;
}

export function Progress({ token, playerId, theme, onCampaign }: {
  token: string; playerId: string; theme: ThemeId; onCampaign: () => void;
}) {
  const [section, setSection] = useState<'Overview' | 'Rewards' | 'Store'>('Overview');
  const [board, setBoard] = useState<Standing[]>();
  const { run, busy, error } = useApiAction();
  const loginReset = useLoginRewardReset();
  const wallet = useProgressResource(token, loadWallet, loginReset);
  const season = useProgressResource(token, loadSeason, undefined, { retainData: true });
  const achievements = useProgressResource(token, loadAchievements);
  const catalog = usePlayerCatalog();

  const refreshStore = useCallback(() => {
    wallet.refresh();
    catalog.refresh();
  }, [wallet.refresh, catalog.refresh]);
  function refreshRewards() {
    refreshStore();
    season.refresh();
    setBoard(undefined);
  }

  return <section className="player-feature">
    <CloverSegments label="Progress sections" choices={['Overview', 'Rewards', 'Store']} active={section} onSelect={next => {
      if (next === 'Store' && section !== 'Store') refreshRewards();
      if (next === 'Overview' && section !== 'Overview') wallet.refresh();
      setSection(next);
    }} />
    {section === 'Overview' && <>
      <dl className="clover-stats">
        <div><dt><CloverIcon name="coin" />Balance</dt><dd>{wallet.data ? wallet.data.coins + ' coins' : '—'}</dd></div>
        <div><dt><CloverIcon name="crest" />Season points</dt><dd>{season.data?.points ?? '—'}</dd></div>
      </dl>
      <DailyLoginStatus />
      {wallet.data && <DailyEarnings daily={wallet.data.daily} refresh={wallet.refresh} />}
      {!wallet.data && <ResourceStatus name="wallet" resource={wallet} />}
      {season.error && <ResourceStatus name="season" resource={season} />}
      {achievements.data ? <Achievements achievements={achievements.data} /> : <ResourceStatus name="achievements" resource={achievements} />}
      <RecentResults key={playerId} token={token} theme={theme} />
    </>}
    {section === 'Rewards' && <>
      {season.data !== undefined ? <SeasonSummary token={token} playerId={playerId} season={season.data} board={board}
        setBoard={setBoard} busy={busy || season.refreshing} run={run} reload={refreshRewards} /> : <ResourceStatus name="season" resource={season} />}
      <SeasonGiftInbox key={playerId} token={token} onClaim={refreshRewards} />
    </>}
    {section === 'Store' && <>
      {!wallet.data && <ResourceStatus name="wallet" resource={wallet} />}
      {!catalog.data && <ResourceStatus name="catalog" resource={catalog} />}
      {season.error && <ResourceStatus name="season" resource={season} />}
      <Store token={token} coins={wallet.data?.coins} catalog={catalog.data} season={season.data}
        onCampaign={onCampaign} onRewards={() => setSection('Rewards')} reload={refreshStore} />
      <MedalShop token={token} onPurchase={refreshStore} />
      {season.data && <EventTrack key={season.data.season.id} season={season.data} token={token}
        busy={busy || season.refreshing} run={run} onClaim={refreshRewards} />}
    </>}
    {error && <p className="error" role="alert">{error}</p>}
  </section>;
}
