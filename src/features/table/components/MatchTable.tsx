import { lazy, Suspense } from 'react';
import { eventLabel } from '../helpers/eventLabel';
import { CardFace } from './CardFace';
import { cardKey } from '../../../domain/cards';
import type { MatchEvent, PlayedCard } from '../../../domain/match';
import { useSceneVisibility } from '../../../shared/scene/useSceneVisibility';
import type { ThemeId } from '../../../shared/theme/sceneThemes';

const CardScene = lazy(() => import('./CardScene'));

export function MatchTable({ cards, moment, version, theme }: {
  cards: PlayedCard[]; moment?: MatchEvent; version: number; theme: ThemeId;
}) {
  const { target, visible } = useSceneVisibility();
  const fallback = <div className="trick" aria-hidden="true">
    {cards.map(({ card, seat }) => <div key={seat} className="played"><CardFace card={card} /><small>Seat {seat + 1}</small></div>)}
  </div>;

  return <>
    <section className="table" aria-label={cards.length ? cards.map(({ card, seat }) => 'Seat ' + (seat + 1) + ': ' + cardKey(card)).join(', ') : 'Empty trick'}>
      <div className="stage" ref={target} aria-hidden="true">
        {visible ? <Suspense fallback={fallback}>
          <CardScene key={theme} cards={cards} moment={moment} version={version} theme={theme} fallback={fallback} />
        </Suspense> : fallback}
      </div>
    </section>
    <p className="event" role="status">{eventLabel(moment)}</p>
  </>;
}
