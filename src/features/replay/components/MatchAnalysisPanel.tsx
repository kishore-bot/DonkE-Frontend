import type { MatchAnalysis } from '../types';

export function MatchAnalysisPanel({ analysis }: { analysis: MatchAnalysis }) {
  return <section className="panel">
    <h2>Match analysis</h2>
    <p>{analysis.decisions} decisions reviewed</p>
    {analysis.mistakes.map(decision => <article key={decision.move}>
      <h3>Move {decision.move}</h3>
      <p>Played {decision.played}. Suggested {decision.best}.</p>
      {analysis.tips.filter(tip => tip.move === decision.move).map(tip => <p key={tip.text}>{tip.text}</p>)}
    </article>)}
    {!analysis.mistakes.length && <p>No suggested alternatives for this match.</p>}
  </section>;
}
