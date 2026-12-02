import { CloverIcon } from '../../../shared/ui/CloverIcon';
import type { Achievement } from '../types';

export function Achievements({ achievements }: { achievements: Achievement[] }) {
  return <section className="panel progress-achievements" aria-labelledby="progress-achievements">
    <h2 id="progress-achievements">Achievements</h2>
    {achievements.length ? <ul className="progress-achievement-list">{achievements.map(item => {
      const unlocked = !!item.unlocked_at;
      return <li key={item.key} data-unlocked={unlocked}>
        <span className="progress-achievement-icon" aria-hidden="true">
          {unlocked ? '✓' : <CloverIcon name="crest" />}
        </span>
        <span className="progress-achievement-copy">
          <strong>{item.title}</strong>
          <small>{item.description}</small>
        </span>
        {unlocked ? <span className="progress-achievement-status">Unlocked</span>
          : <span className="progress-achievement-status">
            <span aria-hidden="true">{item.progress} / {item.target}</span>
            <progress aria-label={item.title} aria-valuetext={item.progress + ' of ' + item.target}
              value={item.progress} max={item.target} />
          </span>}
      </li>;
    })}</ul> : <p>No achievements yet.</p>}
  </section>;
}
