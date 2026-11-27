import { storyRouteLabels } from '../../domain/match';
import { Transformation } from './Collection';
import { useEffect, useState } from 'react';
import { awaken, loadAwakeningPath, loadPendingAwakening, storyReceipt, type AwakeningPath, type SceneIdentity, type StoryAttempt } from './api';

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

export function PendingAwakening({ token }: { token: string }) {
  const [pending, setPending] = useState<Awaited<ReturnType<typeof loadPendingAwakening>>>();
  useEffect(() => {
    let active = true;
    void loadPendingAwakening(token)
      .then(result => { if (active) setPending(result); })
      .catch(() => { if (active) setPending(undefined); });
    return () => { active = false; };
  }, [token]);

  return pending && <section className="season-panel" aria-label="Past season reward">
    <h2>{pending.title} final form</h2>
    <StoryProgress seasonId={pending.season_id} token={token} />
  </section>;
}

export function StoryReceipt({ attempt, token, challenge, archived }: { attempt: StoryAttempt; token?: string; challenge?: boolean; archived?: boolean }) {
  const [receipt, setReceipt] = useState<Awaited<ReturnType<typeof storyReceipt>>>();
  const [error, setError] = useState('');
  const [retry, setRetry] = useState(0);
  useEffect(() => {
    if (!token || !attempt.rewards_eligible) return;
    let active = true;
    setError('');
    void storyReceipt(attempt, token)
      .then(result => { if (active) setReceipt(result); })
      .catch(cause => { if (active) setError(cause instanceof Error ? cause.message : 'Reward confirmation is unavailable.'); });
    return () => { active = false; };
  }, [attempt, token, retry]);

  if (archived) return <p>Archived chapter replay.</p>;
  if (challenge) return <p>Shared challenges are open for replay at any time before the link expires.</p>;
  if (!attempt.rewards_eligible || !token) return <p>Sign in before a duel to earn first-clear rewards.</p>;
  if (error) return <div role="alert"><p>{error}</p><button type="button" onClick={() => setRetry(value => value + 1)}>Retry result</button></div>;
  if (!receipt) return <p role="status">Confirming result…</p>;
  if (receipt.escaped && receipt.objective && !receipt.objective.met) {
    return <p>Objective incomplete · {storyRouteLabels[receipt.objective.route]}</p>;
  }
  if (receipt.first_clear) return <p>First clear · +{receipt.coins} coins · +{receipt.points} season points</p>;
  return <p>{receipt.escaped ? 'Duel cleared. First-clear rewards already claimed.' : 'Escape the duel to earn first-clear rewards.'}</p>;
}
