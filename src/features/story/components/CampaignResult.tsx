import { useEffect, useState } from 'react';
import { ExpressivePressable } from '../../../shared/ui/ExpressivePressable';
import { canPerform, eventReward } from '../../../domain/eventEmotes';
import { usePlayerCatalog } from '../../progress/components/PlayerEquipment';
import { EventShowcase } from '../../season/components/EventShowcase';
import { campaign } from '../helpers/script';
import { clearedCount, findDuel, recordClear } from '../helpers/campaignProgress';
import type { CampaignDuel } from '../types';
import { AstaVoice } from './AstaVoice';
import { CampaignStageView } from './CampaignStageView';
import { SpeakerPortrait } from './SpeakerPortrait';
import './campaign.css';

export function CampaignResult({ duel, won, account, onNext, onRetry, onChapters }: {
  duel: CampaignDuel; won: boolean; account: boolean; onNext: (duel: CampaignDuel) => void; onRetry: () => void; onChapters: () => void;
}) {
  const found = findDuel(duel);
  const chronicle = found?.chronicle;
  useEffect(() => { if (won && (chronicle || !account)) recordClear(duel); }, [won, chronicle, account, duel.heroId, duel.chapterId]);
  const { data: catalog } = usePlayerCatalog();
  const [performance, setPerformance] = useState<{ sku: string; take: number }>();
  const rewards = catalog?.filter(item => item.owned && eventReward(item.sku) && canPerform(item.sku, duel.heroId));
  if (!found) return null;
  const { chapter, next, hero } = found;

  const other = campaign.find(item => item.id !== hero.id);
  return <section className="story-scene clover-panel" aria-labelledby="campaign-result">
    <header><small>{chapter.title}</small>
      <h2 id="campaign-result">{won ? 'Chapter cleared' : 'Defeated'}</h2></header>
    {hero.id === 'asta' && chapter.stage && <CampaignStageView stage={chapter.stage} place={chapter.place} astaEmotes
      cue={{ actor: 'asta', clip: won ? 'victory' : 'defeat', sequence: 1 }} />}
    {(won ? chapter.win : chapter.lose).map((line, index) =>
      <div className="story-line" data-narrator={line.who === 'Narrator'} key={index}>
        {line.who !== 'Narrator' && <SpeakerPortrait name={line.who} />}
        <div>{line.who !== 'Narrator' && <strong>{line.who}</strong>}<p>{line.text}</p>
          {line.voice && <AstaVoice clip={line.voice} />}
        </div>
      </div>)}
    {won && !!rewards?.length && <section aria-label="Chapter celebration">
      <h3>Celebrate as {hero.name}</h3>
      <div className="campaign-emotes">{rewards.map(item =>
        <button className="clover-button clover-quiet" key={item.sku} onClick={() =>
          setPerformance(previous => ({ sku: item.sku, take: (previous?.take ?? 0) + 1 }))}>{eventReward(item.sku)?.title}</button>)}</div>
      {performance && <EventShowcase key={performance.take} id={hero.id} name={hero.name} sku={performance.sku} />}
    </section>}
    {won && !next && <p className="campaign-goal">{chronicle ? 'Spade Kingdom Raid cleared.' : 'You completed ' + hero.name + '’s arc.'}</p>}
    <div className="story-actions">
      <ExpressivePressable className="clover-button clover-quiet" feedback="tap" onPress={onChapters}>Chapters</ExpressivePressable>
      <ExpressivePressable className={'clover-button ' + (won && next ? 'clover-quiet' : 'clover-primary')} feedback="tap" onPress={onRetry}>
        {won ? 'Play again' : 'Try again'}</ExpressivePressable>
      {won && !next && !chronicle && other && <ExpressivePressable className="clover-button clover-primary" feedback="confirm"
        onPress={() => onNext({ heroId: other.id, chapterId: other.chapters[account ? 0 : clearedCount(other)]?.id ?? other.chapters[0]!.id })}>
        Switch to {other.name}</ExpressivePressable>}
      {won && next && <ExpressivePressable className="clover-button clover-primary" feedback="confirm"
        onPress={() => onNext(next)}>Next chapter</ExpressivePressable>}
    </div>
  </section>;
}
