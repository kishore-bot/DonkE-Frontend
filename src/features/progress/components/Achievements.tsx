import type { Achievement } from '../types';

export function Achievements({ achievements }: { achievements: Achievement[] }) {
  return <section className="panel"><h2>Achievements</h2>
    {achievements.length ? <ul className="player-list">{achievements.map(item => <li key={item.key}>
      <span><strong>{item.title}</strong><small>{item.description}</small></span>
      <span>{item.unlocked_at ? 'Unlocked' : item.progress + ' / ' + item.target}</span>
    </li>)}</ul> : <p>No achievements yet.</p>}
  </section>;
}
