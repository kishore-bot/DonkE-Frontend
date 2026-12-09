import { useState } from 'react';
import type { StoryRoute } from '../../../domain/story';
import { ExpressivePressable } from '../../../shared/ui/ExpressivePressable';
import { packAsset } from '../../season/helpers/packAsset';
import { ROYAL_TRIALS_PACK, royalTrials, type RoyalTrial } from '../content/royalTrials';
import type { Chapter } from '../types';
import { DialogueScene } from './DialogueScene';
import './trials.css';

const formatOpening = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' });

function chapterStatus(chapter: Chapter, available: readonly Chapter[]) {
  if (chapter.status === 'scheduled') return 'Opens ' + formatOpening.format(new Date(chapter.opens_at));
  if (chapter.status === 'sign_in') return 'Sign in to unlock';
  if (chapter.status === 'prerequisite') {
    return 'Clear ' + (available.find(item => item.chapter_id === chapter.requires)?.title ?? 'the previous chapter');
  }
  return chapter.status === 'cleared' ? 'Cleared' : 'Ready';
}

export function TrialsScorecard({ chapters, routes = [], disabled, play }: {
  chapters?: readonly Chapter[]; routes?: readonly StoryRoute[];
  disabled?: boolean; play?: (chapter: string, route: StoryRoute) => void;
}) {
  const [opening, setOpening] = useState<RoyalTrial>();
  const preview = chapters === undefined;
  const activeChapter = chapters?.find(item => item.chapter_id === opening?.id);
  const canStart = preview || (activeChapter && ['ready', 'cleared'].includes(activeChapter.status)
    && Boolean(opening && routes.includes(opening.route)));

  if (opening && canStart) return <DialogueScene key={opening.id} chapter={opening} lines={opening.before}
    doneLabel={preview ? 'Back to scorecard' : 'Start trial'} disabled={disabled}
    onBack={preview ? undefined : () => setOpening(undefined)} onDone={() => {
      setOpening(undefined);
      if (!preview) play?.(opening.id, opening.route);
    }} />;

  return <section className="trials-scorecard" aria-label="Trials scorecard">
    {!preview && <img className="trials-key-art" src={packAsset(ROYAL_TRIALS_PACK, 'royal_trials_key_art')} alt=""
      width="768" height="1152" loading="lazy" decoding="async" />}
    <h3>Trials scorecard</h3>
    <ol>{royalTrials.map((trial, index) => {
      const row = chapters?.find(item => item.chapter_id === trial.id);
      const hasRoute = routes.includes(trial.route);
      const ready = preview || (hasRoute && (row?.status === 'ready' || row?.status === 'cleared'));
      return <li key={trial.id} data-status={row?.status}>
        <span className="trials-seal" aria-hidden="true">{['I', 'II', 'III'][index]}</span>
        <div>
          <h4>{trial.title}</h4>
          <p className="trials-place">{trial.place} · {trial.rivals[0]}, {trial.epithet}</p>
          <p>{trial.objective}</p>
          {chapters && <p className="trials-status">{row ? chapterStatus(row, chapters) : 'Chapter unavailable'}
            {row && row.status !== 'cleared' && <> · {row.coins} coins · {row.points} points</>}</p>}
        </div>
        {ready ? <ExpressivePressable className="clover-button clover-quiet" feedback="tap" disabled={disabled}
          onPress={() => setOpening(trial)}>{(preview ? 'Read ' : row?.status === 'cleared' ? 'Replay ' : 'Open ') + trial.title}</ExpressivePressable>
          : row && !hasRoute && <small>Trial objective unavailable</small>}
      </li>;
    })}</ol>
  </section>;
}
