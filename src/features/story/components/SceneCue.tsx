import { useEffect, useState } from 'react';
import type { MatchEvent } from '../../../domain/match';
import { loadCue } from '../api/scene';
import type { Cue, CueMoment, SceneIdentity } from '../types';

export function SceneCue({ attempt, scene, event }: { attempt: SceneIdentity; scene: CueMoment; event?: MatchEvent }) {
  // A loaded cue belongs to one pack, character and moment. Once any of them
  // changes it is ignored, so the previous character's line never shows.
  const identity = attempt.pack_key + ':' + attempt.character.id + ':' + scene;
  const [loaded, setLoaded] = useState<{ identity: string; cue: Cue | null }>();
  const [silenced, setSilenced] = useState('');
  useEffect(() => {
    let active = true;
    void loadCue(attempt, scene)
      .then(cue => { if (active) setLoaded({ identity, cue }); })
      .catch(() => { if (active) setLoaded({ identity, cue: null }); });
    return () => { active = false; };
  }, [identity]);
  const cue = loaded?.identity === identity ? loaded.cue : undefined;
  if (!cue) {
    if (event?.event === 'vettu' && event.receiver !== undefined) {
      return <p>Seat {event.receiver + 1} picks up {event.pile?.length ?? 0} cards.</p>;
    }
    if (scene === 'transform') return <p>The final form awakens.</p>;
    return null;
  }
  return <section className="narration" aria-label="Character dialogue">
    <p>{cue.caption}</p>
    {cue.audioUrl && silenced !== identity && <audio key={cue.audioUrl}
      autoPlay controls preload="none" aria-label={cue.audioLocale === 'ja' ? 'Japanese character audio' : 'English character audio'}
      src={cue.audioUrl} onError={() => setSilenced(identity)}
    />}
  </section>;
}
