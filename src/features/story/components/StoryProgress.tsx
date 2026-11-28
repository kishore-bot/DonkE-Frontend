import { useEffect, useState } from 'react';
import { awaken, loadAwakeningPath } from '../api/awakening';
import type { AwakeningPath, SceneIdentity } from '../types';
import { Transformation } from './Transformation';

const stepLabels = { complete: 'Complete', ready: 'Ready', blocked: 'Blocked' };
const deadlineFormat = new Intl.DateTimeFormat(undefined, {
  dateStyle: 'medium', timeStyle: 'short', timeZone: 'UTC',
});

export function StoryProgress({ seasonId, token, characterId, scene }: {
  seasonId: string; token: string; characterId?: string | null; scene?: SceneIdentity;
}) {
  const [progress, setProgress] = useState<AwakeningPath>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  useEffect(() => {
    let active = true;
    void loadAwakeningPath(seasonId, token)
      .then(result => { if (active) { setProgress(result); setError(''); } })
      .catch(() => { if (active) setError('Could not load story progress.'); });
    return () => { active = false; };
  }, [seasonId, token, characterId]);

  async function claim() {
    setBusy(true);
    setError('');
    try {
      const owned = await awaken(seasonId, token);
      setProgress(current => current && {
        ...current, ...owned, claim_available: false,
        steps: current.steps.map(step => ({ ...step, status: 'complete' })),
      });
    }
    catch (cause) { setError(cause instanceof Error ? cause.message : 'Could not claim the awakening.'); }
    finally { setBusy(false); }
  }

  return <div className="story-progress">
    {progress && <>
      <p>{progress.cleared ? 'Story duel cleared' : 'Clear the story duel'} · {progress.points}/{progress.target} season points</p>
      <details className="awakening-path">
        <summary>Explain final-form unlock</summary>
        <p>Claim before <time dateTime={progress.claim_deadline}>{deadlineFormat.format(new Date(progress.claim_deadline))} UTC</time>.</p>
        <ol>
          {progress.steps.map(step => <li key={step.id} data-state={step.status}>
            {step.text} <strong>{stepLabels[step.status]}</strong>
            {step.id === 'earn_points' && progress.points < progress.target &&
              <span> · {progress.target - progress.points} points remaining</span>}
            <small>Source · {step.source}</small>
          </li>)}
        </ol>
      </details>
      {progress.awakened_character_id
        ? <>
          <p>Final form unlocked for your chosen character.</p>
          {scene?.character.id === progress.awakened_character_id && <Transformation scene={scene} />}
        </>
        : <button type="button" disabled={busy || !progress.claim_available}
          onClick={() => void claim()}>{busy ? 'Claiming…' : 'Claim final form'}</button>}
    </>}
    {error && <p role="alert">{error}</p>}
  </div>;
}
