import { useEffect, useState } from 'react';
import type { MatchEvent } from '../../../domain/match';
import { loadCue } from '../api/scene';
import type { Cue, CueMoment, SceneIdentity } from '../types';

export function SceneCue({ attempt, scene, event }: { attempt: SceneIdentity; scene: CueMoment; event?: MatchEvent }) {
  const [cue, setCue] = useState<Cue | null>();
  const [audioUnavailable, setAudioUnavailable] = useState(false);
  useEffect(() => {
    let active = true;
    void loadCue(attempt, scene)
      .then(result => { if (active) setCue(result); })
      .catch(() => { if (active) setCue(null); });
    return () => { active = false; };
  }, [attempt.pack_key, attempt.character.id, scene]);
  if (!cue) {
    if (event?.event === 'vettu' && event.receiver !== undefined) {
      return <p>Seat {event.receiver + 1} picks up {event.pile?.length ?? 0} cards.</p>;
    }
    if (scene === 'transform') return <p>The final form awakens.</p>;
    return null;
  }
  return <section className="narration" aria-label="Character dialogue">
    <p>{cue.caption}</p>
    {cue.audioUrl && !audioUnavailable && <audio
      autoPlay controls preload="none" aria-label={cue.audioLocale === 'ja' ? 'Japanese character audio' : 'English character audio'}
      src={cue.audioUrl} onError={() => setAudioUnavailable(true)}
    />}
  </section>;
}
