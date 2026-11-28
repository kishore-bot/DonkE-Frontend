import { useEffect, useState } from 'react';
import { resumeStory } from '../api/attempts';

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
