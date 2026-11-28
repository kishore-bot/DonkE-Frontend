import { useState } from 'react';
import { useApiAction } from '../../../shared/hooks/useApiAction';
import { CloverIcon } from '../../../shared/ui/CloverIcon';
import { CloverSegments } from '../../../shared/ui/CloverSegments';
import { askRules, loadInsights, loadRival } from '../api/coach';
import type { Answer, Insights, Rival } from '../types';

export function Coach({ token }: { token: string }) {
  const [section, setSection] = useState<'Rules' | 'Insights' | 'Rival'>('Rules');
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState<Answer>();
  const [insights, setInsights] = useState<Insights>();
  const [rival, setRival] = useState<Rival>();
  const { run, busy, error } = useApiAction();
  return <section className="player-feature">
    <CloverSegments label="Coach sections" choices={['Rules', 'Insights', 'Rival']} active={section} onSelect={setSection} />
    {section === 'Rules' && <form className="panel coach-answer-panel" onSubmit={event => {
      event.preventDefault();
      void run(async () => setAnswer(await askRules(token, question.trim())));
    }}>
      <h2><CloverIcon name="book" />Ask a rules question</h2>
      <label><input aria-label="Rules question" value={question} onChange={event => setQuestion(event.target.value)} placeholder="What is a Strike?" maxLength={400} required /></label>
      <button className="primary" disabled={busy || question.trim().length < 2}>Ask Coach</button>
      {answer && <div className="coach-answer" role="status"><p>{answer.answer}</p>{answer.citation && <small>{answer.citation}</small>}</div>}
    </form>}
    {section === 'Insights' && <section className="panel">
      <h2><CloverIcon name="cards" />My insights</h2>
      {insights ? <><p>{insights.matches} matches · {insights.decisions} decisions</p><p>{insights.summary}</p></>
        : <button disabled={busy} onClick={() => void run(async () => setInsights(await loadInsights(token)))}>View insights</button>}
    </section>}
    {section === 'Rival' && <section className="panel">
      <h2><CloverIcon name="blades" />My rival</h2>
      {rival ? <><p>{rival.name} · {rival.wins} wins · {rival.losses} losses</p><p>{rival.taunt}</p></>
        : <button disabled={busy} onClick={() => void run(async () => setRival(await loadRival(token)))}>View rival</button>}
    </section>}
    {busy && <p role="status">Loading…</p>}
    {error && <p className="error" role="alert">{error}</p>}
  </section>;
}
