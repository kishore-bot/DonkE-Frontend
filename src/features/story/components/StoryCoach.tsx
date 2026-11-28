import { useState } from 'react';
import { explainDuel, loadStoryEvents } from '../api/coach';
import type { DuelFeedback, StoryAttempt, StoryEvent } from '../types';

export function StoryCoach({ attempt }: { attempt: StoryAttempt }) {
  const [question, setQuestion] = useState('');
  const [result, setResult] = useState<DuelFeedback>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [events, setEvents] = useState<StoryEvent[]>();
  async function inspectTimeline() {
    setBusy(true);
    setError('');
    try { setEvents(await loadStoryEvents(attempt)); }
    catch { setError('Could not read the recorded events.'); }
    finally { setBusy(false); }
  }
  async function explain(query?: string, sequence?: number) {
    setBusy(true);
    setError('');
    try { setResult(await explainDuel(attempt, query, sequence)); }
    catch (cause) { setError(cause instanceof Error ? cause.message : 'Coach is unavailable.'); }
    finally { setBusy(false); }
  }
  const evidence = result?.evidence;
  const eventTitles = {
    strike: 'Strike', escaped: 'Escape', finished: 'Duel finished',
    strike_called: 'Called Strike', strike_resolved: 'Strike call result',
  };

  return <section className="season-panel" aria-label="Story coach">
    <h2>Story coach</h2>
    <button type="button" disabled={busy} onClick={() => void explain()}>Review the rival’s move</button>
    {!events && <button type="button" disabled={busy} onClick={() => void inspectTimeline()}>Open replay evidence</button>}
    {events && (events.length ? <ol aria-label="Recorded events">
      {events.map(event => <li key={event.sequence}>
        <button type="button" disabled={busy} aria-pressed={result?.replay_event?.sequence === event.sequence}
          onClick={() => void explain(undefined, event.sequence)}>
          Move {event.move} · {eventTitles[event.kind]}
        </button>
      </li>)}
    </ol> : <p>No story moments were recorded for this duel.</p>)}
    <form onSubmit={event => {
      event.preventDefault();
      if (question.trim().length >= 2) void explain(question.trim());
    }}>
      <label>Ask about the rules <input value={question} maxLength={240} onChange={event => setQuestion(event.target.value)} /></label>
      <button type="submit" disabled={busy || question.trim().length < 2}>Ask</button>
    </form>
    {busy && <p role="status">Reviewing…</p>}
    {error && <p role="alert">{error}</p>}
    {result && <div aria-live="polite">
      <p>{result.answer}</p>
      {result.citation && <small>Source · {result.citation}{result.replay_event && " · Move " + result.replay_event.move}</small>}
      {evidence && <dl>
        <dt>Played</dt><dd>{evidence.card.rank} of {evidence.card.suit}</dd>
        <dt>Rival policy</dt><dd>{evidence.intent} · {evidence.source === 'gemini' ? 'Gemini' : 'Engine'}</dd>
        <dt>Legal choices considered</dt><dd>{evidence.candidate_count}</dd>
        <dt>Estimated escape chance</dt><dd>{Math.round(100 * evidence.played_safe_rate)}% played · {Math.round(100 * evidence.best_safe_rate)}% best candidate</dd>
      </dl>}
    </div>}
  </section>;
}
