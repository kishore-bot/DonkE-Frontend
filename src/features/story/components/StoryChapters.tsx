import { useEffect, useState } from 'react';
import type { StoryRoute } from '../../../domain/story';
import { loadChapters } from '../api/chapters';
import { ROYAL_TRIALS_PACK } from '../content/royalTrials';
import { chapterStatus, isPlayable } from '../helpers/chapterStatus';
import type { Chapter } from '../types';
import { TrialsScorecard } from './TrialsScorecard';

export function StoryChapters({ seasonId, packKey, routes, token, disabled, play }: {
  seasonId: string; packKey: string; routes: StoryRoute[]; token?: string;
  disabled: boolean; play: (chapter: string, route?: StoryRoute) => void;
}) {
  const [chapters, setChapters] = useState<Chapter[]>();
  const [error, setError] = useState(false);
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    let active = true;
    void loadChapters(seasonId, token)
      .then(result => { if (active) { setChapters(result); setError(false); } })
      .catch(() => { if (active) setError(true); });
    return () => { active = false; };
  }, [seasonId, token, retry]);

  if (packKey === ROYAL_TRIALS_PACK) {
    if (error) return <div role="alert">Could not load the trials. <button onClick={() => setRetry(value => value + 1)}>Retry</button></div>;
    return chapters ? <TrialsScorecard chapters={chapters} routes={routes} disabled={disabled} play={play} />
      : <p role="status">Loading the trials…</p>;
  }

  return <details className="story-progress">
    <summary>Story chapters</summary>
    {error ? <div role="alert">Could not load the story map. <button onClick={() => setRetry(value => value + 1)}>Retry</button></div>
      : !chapters ? <p role="status">Loading story chapters…</p> : <ol className="player-list" aria-label="Story chapters">
        {chapters.map(chapter => {
          const status = chapter.status;
          return <li key={chapter.chapter_id}>
            <span><strong>Act {chapter.act} · {chapter.title}</strong>
              <small>{chapterStatus(chapter, chapters)}</small>
              {status !== 'cleared' && <small>First clear · {chapter.coins} coins · {chapter.points} season points</small>}
            </span>
            {chapter.act > 1 && isPlayable(chapter) && <button type="button" disabled={disabled}
              onClick={() => play(chapter.chapter_id)}>{status === 'cleared' ? 'Replay ' : 'Play '}{chapter.title}</button>}
          </li>;
        })}
      </ol>}
  </details>;
}
