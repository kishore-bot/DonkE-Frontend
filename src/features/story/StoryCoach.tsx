import { useState } from 'react';
import { explainDuel, type StoryAttempt } from './api';

export function StoryCoach({ attempt }: { attempt: StoryAttempt }) {
  const [question, setQuestion] = useState('');
  const [result, setResult] = useState<Awaited<ReturnType<typeof explainDuel>>>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  async function explain(query?: string) {
    setBusy(true);
    setError('');
    try { setResult(await explainDuel(attempt, query)); }
    catch (cause) { setError(cause instanceof Error ? cause.message : 'Coach is unavailable.'); }
    finally { setBusy(false); }
  }
  const evidence = result?.evidence;

  return <section className="season-panel" aria-label="Story coach">
    <h2>Story coach</h2>
    <button type="button" disabled={busy} onClick={() => void explain()}>Review the rival’s move</button>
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
      {result.citation && <small>Source · {result.citation}</small>}
      {evidence && <dl>
        <dt>Played</dt><dd>{evidence.card.rank} of {evidence.card.suit}</dd>
        <dt>Rival policy</dt><dd>{evidence.intent} · {evidence.source === 'gemini' ? 'Gemini' : 'Engine'}</dd>
        <dt>Legal choices considered</dt><dd>{evidence.candidate_count}</dd>
        <dt>Estimated escape chance</dt><dd>{Math.round(100 * evidence.played_safe_rate)}% played · {Math.round(100 * evidence.best_safe_rate)}% best candidate</dd>
      </dl>}
    </div>}
  </section>;
}
