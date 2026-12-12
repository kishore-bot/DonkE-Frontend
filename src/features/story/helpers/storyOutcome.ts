import { BLACK_CLOVER_PACK, blackCloverChapters } from '../content/blackClover';
import { ROYAL_TRIALS_PACK, royalTrial } from '../content/royalTrials';
import type { Line, StoryAttempt } from '../types';

/**
 * The lines that follow a finished season duel. A win is an escape with the
 * objective met. A Black Clover chapter plays its loss lines for anything else.
 * A royal trial stays silent after an escape that missed the objective.
 */
export function storyOutcome(attempt: Pick<StoryAttempt, 'pack_key' | 'chapter_id' | 'objective'>, escaped: boolean):
  { label: string; lines: readonly Line[] } | undefined {
  const blackClover = attempt.pack_key === BLACK_CLOVER_PACK;
  const script = blackClover ? blackCloverChapters.get(attempt.chapter_id)
    : attempt.pack_key === ROYAL_TRIALS_PACK ? royalTrial(attempt.chapter_id) : undefined;
  const won = escaped && attempt.objective?.met === true;
  if (!script || (!blackClover && escaped && !won)) return undefined;
  const noun = blackClover ? 'Chapter' : 'Trial';
  return { label: noun + (won ? ' clear dialogue' : ' loss dialogue'), lines: won ? script.win : script.lose };
}
