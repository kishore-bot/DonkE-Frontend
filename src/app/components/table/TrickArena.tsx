import type { MatchEvent, View } from '../../../domain/match';
import { storyRouteLabels } from '../../../domain/story';
import { Narrate } from '../../../features/commentary/components/Narrate';
import { SceneCue } from '../../../features/story/components/SceneCue';
import { StoryScene } from '../../../features/story/components/StoryScene';
import type { StoryAttempt } from '../../../features/story/types';
import { MatchTable } from '../../../features/table/components/MatchTable';
import type { ThemeId } from '../../../shared/theme/sceneThemes';
import { Block } from '../../../shared/ui/Block';
import { styles } from '../../styles/styles';

/** The centre of the practice table: the trick, story progress and narration. */
export function TrickArena({ view, events, sceneTheme, storyAttempt }: {
  view: View; events: MatchEvent[]; sceneTheme: ThemeId; storyAttempt?: StoryAttempt;
}) {
  const tableMoment = events.findLast(event => ['vettu', 'player_escaped', 'trick_discarded'].includes(event.event));
  const narrationMoment = events.findLast(event => ['vettu', 'player_escaped', 'game_finished'].includes(event.event));
  const playerStrike = narrationMoment?.event === 'vettu' && narrationMoment.cutter === 0;
  return (
    <Block style={[styles.centerTrickArena, { marginBlock: 'auto' }]}>
      <div className="arena-practice-trick" data-strike={tableMoment?.event === 'vettu'}><MatchTable cards={tableMoment?.event === 'vettu' ? tableMoment.pile ?? view.table : view.table} theme={sceneTheme}
        moment={tableMoment}
        version={view.version} /></div>
      {storyAttempt && tableMoment?.event === 'vettu' && tableMoment.cutter === 0 && <div className="season-preview">
        <StoryScene scene={storyAttempt} signature={view.version} />
      </div>}
      {storyAttempt?.objective && <p className="story-progress">
        {storyRouteLabels[storyAttempt.objective.route]} · {storyAttempt.objective.count} recorded
      </p>}
      {storyAttempt?.rival_memory && <p className="story-progress">
        Rival remembers move {storyAttempt.rival_memory.move} from your previous duel · {storyAttempt.rival_intent}
      </p>}
      {storyAttempt && playerStrike
        ? <SceneCue key={view.version} attempt={storyAttempt} scene="strike" event={narrationMoment} />
        : <Narrate moment={narrationMoment} showCaption={narrationMoment !== tableMoment} />}
    </Block>
  );
}
