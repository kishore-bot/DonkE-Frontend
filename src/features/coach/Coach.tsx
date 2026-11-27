import { useState } from 'react';
import { request } from '../../shared/http';
import { useApiAction } from '../../shared/useApiAction';

type Answer = { answer: string; citation: string | null };
type Insights = { matches: number; decisions: number; summary: string };
type Rival = { name: string; wins: number; losses: number; taunt: string };

export function Coach({ token }: { token: string }) {
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState<Answer>();
  const [insights, setInsights] = useState<Insights>();
  const [rival, setRival] = useState<Rival>();
  const { run, busy, error } = useApiAction();
  return <section className="player-feature">
    <h1>Grimoire Coach</h1>
    <form className="panel" onSubmit={event => {
      event.preventDefault();
      void run(async () => setAnswer(await request<Answer>('/coach/ask', token, { question: question.trim() })));
    }}>
      <label>Ask a rules question<input value={question} onChange={event => setQuestion(event.target.value)} placeholder="What is a Strike?" maxLength={400} required /></label>
      <button className="primary" disabled={busy || question.trim().length < 2}>Ask Coach</button>
      {answer && <div role="status"><p>{answer.answer}</p>{answer.citation && <p>Rule citation: {answer.citation}</p>}</div>}
    </form>
    <section className="panel">
      <h2>My insights</h2>
      {insights ? <><p>{insights.matches} matches · {insights.decisions} decisions</p><p>{insights.summary}</p></>
        : <button disabled={busy} onClick={() => void run(async () => setInsights(await request<Insights>('/coach/insights', token)))}>View insights</button>}
    </section>
    <section className="panel">
      <h2>My rival</h2>
      {rival ? <><p>{rival.name} · {rival.wins} wins · {rival.losses} losses</p><p>{rival.taunt}</p></>
        : <button disabled={busy} onClick={() => void run(async () => setRival(await request<Rival>('/rival', token)))}>View rival</button>}
    </section>
    {busy && <p role="status">Loading…</p>}
    {error && <p className="error" role="alert">{error}</p>}
  </section>;
}
