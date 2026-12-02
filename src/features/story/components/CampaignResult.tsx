import { useEffect } from 'react';
import { ExpressivePressable } from '../../../shared/ui/ExpressivePressable';
import { findDuel, recordClear } from '../helpers/campaignProgress';
import type { CampaignDuel } from '../types';
import { AstaVoice } from './AstaVoice';
import { CampaignStageView } from './CampaignStageView';
import { SpeakerPortrait } from './SpeakerPortrait';
import './campaign.css';

export function CampaignResult({ duel, won, onNext, onRetry, onChapters }: {
  duel: CampaignDuel; won: boolean; onNext: (duel: CampaignDuel) => void; onRetry: () => void; onChapters: () => void;
}) {
  useEffect(() => { if (won) recordClear(duel); }, [won, duel.heroId, duel.chapterId]);
  const found = findDuel(duel);
  if (!found) return null;
  const { chapter, next, hero } = found;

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
    {won && !next && <p className="campaign-goal">You finished {hero.name}’s chapters. More story is coming.</p>}
    <div className="story-actions">
      <ExpressivePressable className="clover-button clover-quiet" feedback="tap" onPress={onChapters}>Chapters</ExpressivePressable>
      <ExpressivePressable className={'clover-button ' + (won && next ? 'clover-quiet' : 'clover-primary')} feedback="tap" onPress={onRetry}>
        {won ? 'Play again' : 'Try again'}</ExpressivePressable>
      {won && next && <ExpressivePressable className="clover-button clover-primary" feedback="confirm"
        onPress={() => onNext({ heroId: hero.id, chapterId: next.id })}>Next chapter</ExpressivePressable>}
    </div>
  </section>;
}
