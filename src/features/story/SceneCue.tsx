import { useEffect, useState } from 'react';
import type { MatchEvent } from '../../domain/match';
import { Narrate } from '../commentary/Narrate';
import { loadCue, type CueMoment, type StoryAttempt } from './api';

export function SceneCue({ attempt, scene, event }: { attempt: StoryAttempt; scene: CueMoment; event?: MatchEvent }) {
  const [cue, setCue] = useState<Awaited<ReturnType<typeof loadCue>>>();
  const [audioUnavailable, setAudioUnavailable] = useState(false);
  useEffect(() => {
    let active = true;
    void loadCue(attempt, scene)
      .then(result => { if (active) setCue(result); })
      .catch(() => { if (active) setCue(null); });
    return () => { active = false; };
  }, [attempt.pack_key, attempt.character.id, scene]);
  if (!cue) return event ? <Narrate moment={event} /> : null;
  return <section className="narration" aria-label="Character dialogue">
    <p>{cue.caption}</p>
    {cue.audioUrl && !audioUnavailable && <audio
      controls preload="none" aria-label={cue.audioLocale === 'ja' ? 'Japanese character audio' : 'English character audio'}
      src={cue.audioUrl} onError={() => setAudioUnavailable(true)}
    />}
  </section>;
}
