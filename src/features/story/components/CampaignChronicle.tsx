import { useEffect, useRef, useState } from 'react';
import { ExpressivePressable } from '../../../shared/ui/ExpressivePressable';
import { saga } from '../content/saga';
import { clearedSagaCount, findDuel } from '../helpers/campaignProgress';
import type { CampaignDuel } from '../types';
import { DialogueScene } from './DialogueScene';
import elvesArt from '../art/elves-chronicle.webp';
import spadeArt from '../art/spade-chronicle.webp';
import './chronicle.css';

export function CampaignChronicle({ opening, onDuel, preview = false }: {
  opening?: CampaignDuel; onDuel: (duel: CampaignDuel) => void; preview?: boolean;
}) {
  const initial = opening && findDuel(opening)?.chronicle ? opening : undefined;
  const [duel, setDuel] = useState(initial);
  const [expanded, setExpanded] = useState(Boolean(initial));
  const scene = useRef<HTMLDivElement>(null);
  useEffect(() => { if (duel) scene.current?.focus(); }, [duel]);
  const cleared = clearedSagaCount();
  const current = duel && findDuel(duel);
  if (duel && current?.chronicle && (preview || current.index <= cleared)) {
    return <div tabIndex={-1} ref={scene}><DialogueScene key={duel.chapterId} chapter={current.chapter} lines={current.chapter.before}
      doneLabel={preview ? 'Back to chronicle' : 'Start chronicle duel'}
      onDone={() => preview ? setDuel(undefined) : onDuel(duel)}
      onBack={preview ? undefined : () => setDuel(undefined)} /></div>;
  }
  return <details className="campaign-chronicle" open={expanded} onToggle={event => setExpanded(event.currentTarget.open)}>
    <summary>Chronicle to the Spade Kingdom</summary>
    <p>{preview ? 'Read any chapter in this story preview.'
      : 'Escape each successive duel to unlock the next chapter. Chronicle progress is saved on this device.'}</p>
    <div className="chronicle-arcs">{saga.map(arc => <section key={arc.id} data-arc={arc.id} aria-label={arc.title}>
      <header className="chronicle-arc-heading" data-illustrated={arc.id === 'elves' || arc.id === 'spade' || undefined}>
        {(arc.id === 'elves' || arc.id === 'spade') &&
          <img src={arc.id === 'elves' ? elvesArt : spadeArt} alt="" width="960" height="640" loading="lazy" />}
        <h3>{arc.title}</h3>
      </header>
      <ol>{arc.chapters.map(chapter => {
        const entry = { heroId: chapter.heroId, chapterId: chapter.id };
        const index = findDuel(entry)!.index;
        const locked = !preview && index > cleared;
        return <li key={chapter.id}><ExpressivePressable className="chronicle-chapter" feedback="tap"
          disabled={locked} onPress={() => setDuel(entry)}>
          <strong>{chapter.title}</strong>
          <span>{locked ? 'Clear the previous chapter' : chapter.place}</span>
          {!preview && index < cleared && <span className="chronicle-clear">Cleared</span>}
        </ExpressivePressable></li>;
      })}</ol>
    </section>)}</div>
  </details>;
}
