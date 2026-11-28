import type { SocialState } from '../hooks/useSocial';

export function BlockedPlayers({ blocks, social }: { blocks: string[]; social: SocialState }) {
  const { busy, mutate } = social;
  return <section className="panel"><h2>Blocked players</h2>
    {blocks.length ? <ul className="player-list">{blocks.map(id => <li key={id}>
      <span>{id}</span><button disabled={busy} onClick={() => mutate('/blocks/' + encodeURIComponent(id), 'DELETE')}>Unblock</button>
    </li>)}</ul> : <p>No blocked players.</p>}
  </section>;
}
