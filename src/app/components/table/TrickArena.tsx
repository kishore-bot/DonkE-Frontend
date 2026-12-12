import type { MatchEvent, View } from '../../../domain/match';
import { storyRouteLabels } from '../../../domain/story';
import type { Playback } from '../../../features/practice/hooks/usePracticePlayback';
import { SceneCue } from '../../../features/story/components/SceneCue';
import { StoryScene } from '../../../features/story/components/StoryScene';
import type { StoryAttempt } from '../../../features/story/types';
import { TableBackdrop } from '../../../features/table/components/TableBackdrop';
import { TrickBoard } from '../../../features/table/components/TrickBoard';
import { matchEventLabel } from '../../../features/table/helpers/matchEventLabel';
import { ExpressivePressable } from '../../../shared/ui/ExpressivePressable';

/** The centre of the practice table: the trick, who did what, and story progress. */
export function TrickArena({ view, events, playback, names, storyAttempt }: {
  view: View; events: MatchEvent[]; playback: Playback; names: string[]; storyAttempt?: StoryAttempt;
}) {
  const { current, caption, playing, skip } = playback;
  const strike = playing ? current?.event : events.findLast(event => event.event === 'vettu');
  const playerStrike = strike?.event === 'vettu' && strike.cutter === 0 ? strike : undefined;
  return (
    <div className="arena-trick-zone">
      <TableBackdrop suit={(current?.cards ?? view.table)[0]?.card.suit} />
      <TrickBoard cards={current?.cards ?? view.table} event={current?.event} names={names} you={0} />
      {caption && <div className="playback-bar">
        <p className="match-caption" role="status">{matchEventLabel(caption, names, 0)}</p>
        {playing && <ExpressivePressable className="arena-control" feedback="tap" onPress={skip}>Skip</ExpressivePressable>}
      </div>}
      {storyAttempt && playerStrike && <div className="season-preview">
        <StoryScene scene={storyAttempt} signature={view.version} />
      </div>}
      {storyAttempt?.objective && <p className="story-progress">
        {storyRouteLabels[storyAttempt.objective.route]} · {storyAttempt.objective.count} recorded
      </p>}
      {storyAttempt?.rival_memory && <p className="story-progress">
        Rival remembers move {storyAttempt.rival_memory.move} from your previous duel · {storyAttempt.rival_intent}
      </p>}
      {storyAttempt && playerStrike && <SceneCue key={view.version} attempt={storyAttempt} scene="strike" event={playerStrike} />}
    </div>
  );
}
