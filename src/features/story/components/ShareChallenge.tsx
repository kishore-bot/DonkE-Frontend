import { useState } from 'react';
import { shareAttempt } from '../api/challenges';
import type { StoryAttempt } from '../types';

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
