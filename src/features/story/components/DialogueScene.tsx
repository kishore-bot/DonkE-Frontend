import { useState } from 'react';
import { ExpressivePressable } from '../../../shared/ui/ExpressivePressable';
import type { Line, StoryChapter } from '../types';
import { AstaVoice } from './AstaVoice';
import { CampaignStageView } from './CampaignStageView';
import { SpeakerPortrait } from './SpeakerPortrait';

/** The story told one line at a time. The player sets the pace and can skip. */
export function DialogueScene({ chapter, lines, doneLabel, disabled, onDone, onBack }: {
  chapter: StoryChapter; lines: readonly Line[]; doneLabel: string; disabled?: boolean; onDone: () => void; onBack?: () => void;
}) {
  const [index, setIndex] = useState(0);
  const line = lines[Math.min(index, lines.length - 1)]!;
  const last = index >= lines.length - 1;
  const rivalIndex = chapter.rivals.indexOf(line.who);
  const actor = line.attack && (line.who === 'Asta' ? 'asta' : rivalIndex >= 0 ? 'rival' : undefined);

  return <section className="story-scene clover-panel" aria-label={chapter.title}>
    <header><small>{chapter.place}</small><h2>{chapter.title}</h2></header>
    {(chapter.stage || chapter.set) && <CampaignStageView stage={chapter.stage} set={chapter.set} place={chapter.place}
      fight={chapter.fight} astaEmotes={!!chapter.fight && !chapter.set} beat={index} cue={actor ? { actor, rivalIndex, sequence: index + 1 } : undefined} />}
    <div className="story-line" data-narrator={line.who === 'Narrator'} key={index} aria-live="polite">
      {line.who !== 'Narrator' && <SpeakerPortrait name={line.who} />}
      <div>{line.who !== 'Narrator' && <strong>{line.who}</strong>}<p>{line.text}</p>
        {line.voice && <AstaVoice clip={line.voice} />}
      </div>
    </div>
    <small className="story-count">{index + 1} / {lines.length}</small>
    <div className="story-actions">
      {onBack && <ExpressivePressable className="clover-button clover-quiet" feedback="tap" onPress={onBack}>Chapters</ExpressivePressable>}
      {!last && <ExpressivePressable className="clover-button clover-quiet" feedback="tap" disabled={disabled} onPress={onDone}>Skip story</ExpressivePressable>}
      <ExpressivePressable className="clover-button clover-primary" feedback="confirm"
        disabled={last && disabled} onPress={() => last ? onDone() : setIndex(index + 1)}>{last ? doneLabel : 'Next'}</ExpressivePressable>
    </div>
  </section>;
}
