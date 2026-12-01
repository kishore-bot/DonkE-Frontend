import { useState } from 'react';
import { ExpressivePressable } from '../../../shared/ui/ExpressivePressable';
import type { Line, StoryChapter } from '../types';
import { HageStage } from './HageStage';
import { SpeakerPortrait } from './SpeakerPortrait';

/** The story told one line at a time. The player sets the pace and can skip. */
export function DialogueScene({ chapter, lines, doneLabel, onDone, onBack }: {
  chapter: StoryChapter; lines: readonly Line[]; doneLabel: string; onDone: () => void; onBack?: () => void;
}) {
  const [index, setIndex] = useState(0);
  const line = lines[Math.min(index, lines.length - 1)]!;
  const last = index >= lines.length - 1;
  const actor = line.attack && (line.who === 'Asta' ? 'asta' : line.who === 'Revchi' ? 'revchi' : undefined);

  return <section className="story-scene clover-panel" aria-label={chapter.title}>
    <header><small>{chapter.place}</small><h2>{chapter.title}</h2></header>
    {chapter.stage === 'hage' && <HageStage cue={actor ? { actor, sequence: index + 1 } : undefined} />}
    <div className="story-line" data-narrator={line.who === 'Narrator'} key={index} aria-live="polite">
      {line.who !== 'Narrator' && <SpeakerPortrait name={line.who} />}
      <div>{line.who !== 'Narrator' && <strong>{line.who}</strong>}<p>{line.text}</p></div>
    </div>
    <small className="story-count">{index + 1} / {lines.length}</small>
    <div className="story-actions">
      {onBack && <ExpressivePressable className="clover-button clover-quiet" feedback="tap" onPress={onBack}>Chapters</ExpressivePressable>}
      {!last && <ExpressivePressable className="clover-button clover-quiet" feedback="tap" onPress={onDone}>Skip story</ExpressivePressable>}
      <ExpressivePressable className="clover-button clover-primary" feedback="confirm"
        onPress={() => last ? onDone() : setIndex(index + 1)}>{last ? doneLabel : 'Next'}</ExpressivePressable>
    </div>
  </section>;
}
