import { useEffect, useState } from 'react';
import { loadChallenge, shareAttempt, type Challenge, type StoryAttempt, type StoryEntry } from './api';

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

export function ShareChallenge({ attempt }: { attempt: StoryAttempt }) {
  const [url, setUrl] = useState('');
  const [status, setStatus] = useState('');
  const [busy, setBusy] = useState(false);

  async function share() {
    setBusy(true);
    setStatus('');
    try {
      const { code } = await shareAttempt(attempt);
      const link = new URL(import.meta.env.BASE_URL, location.origin);
      link.searchParams.set('challenge', code);
      setUrl(link.href);
    } catch (cause) {
      setStatus(cause instanceof Error ? cause.message : 'Could not create a challenge link.');
    } finally { setBusy(false); }
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setStatus('Link copied.');
    } catch {
      setStatus('Select the link to copy it.');
    }
  }

  return <section className="season-panel" aria-label="Share this duel">
    {!url ? <button type="button" disabled={busy} onClick={() => void share()}>Share this duel</button> : <>
      <label>Challenge link <input value={url} readOnly onFocus={event => event.currentTarget.select()} /></label>
      <button type="button" onClick={() => void copy()}>Copy challenge link</button>
    </>}
    {status && <p role="status">{status}</p>}
  </section>;
}
