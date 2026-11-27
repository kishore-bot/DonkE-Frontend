import { useEffect, useState } from 'react';
import { loadChapters, resumeStory } from './api';

const opens = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeZone: 'UTC' });

export function StoryChapters({ seasonId, token, disabled, play }: {
  seasonId: string; token?: string; disabled: boolean; play: (chapter: string) => void;
}) {
  const [chapters, setChapters] = useState<Awaited<ReturnType<typeof loadChapters>>>();
  const [error, setError] = useState(false);
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    let active = true;
    void loadChapters(seasonId, token)
      .then(result => { if (active) { setChapters(result); setError(false); } })
      .catch(() => { if (active) setError(true); });
    return () => { active = false; };
  }, [seasonId, token, retry]);

  return <details className="story-progress">
    <summary>Story chapters</summary>
    {error ? <div role="alert">Could not load the story map. <button onClick={() => setRetry(value => value + 1)}>Retry</button></div>
      : !chapters ? <p role="status">Loading story chapters…</p> : <ol className="player-list" aria-label="Story chapters">
        {chapters.map(chapter => {
          const status = chapter.status;
          const prerequisite = chapters.find(candidate => candidate.chapter_id === chapter.requires)?.title;
          const label = status === 'scheduled' ? 'Opens ' + opens.format(new Date(chapter.opens_at)) + ' UTC'
            : status === 'sign_in' ? 'Sign in to unlock'
            : status === 'prerequisite' ? 'Clear ' + (prerequisite ?? 'the previous chapter')
            : status === 'cleared' ? 'Cleared' : 'Ready';
          return <li key={chapter.chapter_id}>
            <span><strong>Act {chapter.act} · {chapter.title}</strong>
              <small>{label}</small>
              {status !== 'cleared' && <small>First clear · {chapter.coins} coins · {chapter.points} season points</small>}
            </span>
            {chapter.act > 1 && (status === 'ready' || status === 'cleared') && <button type="button" disabled={disabled}
              onClick={() => play(chapter.chapter_id)}>{status === 'cleared' ? 'Replay ' : 'Play '}{chapter.title}</button>}
          </li>;
        })}
      </ol>}
  </details>;
}

export function ResumeStory({ token, onResume }: { token: string; onResume: () => void }) {
  const [story, setStory] = useState<Awaited<ReturnType<typeof resumeStory>>>();
  const [error, setError] = useState(false);
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    let active = true;
    void resumeStory(token).then(result => {
      if (active) { setStory(result); setError(false); }
    }).catch(() => { if (active) setError(true); });
    return () => { active = false; };
  }, [token, retry]);

  if (error) return <section className="season-panel" aria-label="Saved story duel">
    <p role="alert">Could not load your saved duel.</p>
    <button onClick={() => setRetry(value => value + 1)}>Retry saved duel</button>
  </section>;
  if (!story) return null;
  return <section className="season-panel" aria-label="Saved story duel">
    <h2>{story.chapter_title}</h2>
    <p>{story.view.outcome ? 'Result ready' : 'Continue from your last confirmed move'}</p>
    <button type="button" onClick={onResume}>{story.view.outcome ? 'Open story result' : 'Resume story duel'}</button>
  </section>;
}
