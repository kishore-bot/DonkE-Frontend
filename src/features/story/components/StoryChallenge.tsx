import { useEffect, useState } from 'react';
import { loadChallenge } from '../api/challenges';
import type { Challenge, StoryEntry } from '../types';

export function StoryChallenge({ code, onPlay }: { code: string; onPlay: (entry: StoryEntry) => void }) {
  const [challenge, setChallenge] = useState<Challenge>();
  const [error, setError] = useState('');
  useEffect(() => {
    let active = true;
    void loadChallenge(code)
      .then(result => { if (active) setChallenge(result); })
      .catch(cause => { if (active) setError(cause instanceof Error ? cause.message : 'Could not open the challenge.'); });
    return () => { active = false; };
  }, [code]);

  return <section className="season-panel">
    <h1>Story challenge</h1>
    {error ? <p role="alert">{error}</p> : challenge ? <>
      <h2>{challenge.pack_title}</h2>
      <p>Take the same opening deal as {challenge.character.name} against {challenge.rival}.</p>
      <p>Shared result · {challenge.result.escaped ? 'Escaped' : 'Caught'} · {challenge.result.plays} card plays</p>
      <button type="button" onClick={() => onPlay({ challengeCode: code, comparison: challenge.result })}>Play challenge</button>
    </> : <p role="status">Opening challenge…</p>}
  </section>;
}
