import { socialCommand } from '../api/social';
import type { SocialState } from '../hooks/useSocial';
import type { Social } from '../types';

export function PartyPanel({ token, data, leader, social, openLobby }: {
  token: string; data: Social; leader: boolean; social: SocialState; openLobby: () => void;
}) {
  const { run, busy, mutate } = social;
  return <section className="panel">
    <h2>Party</h2>
    {data.party ? <>
      <ul>{data.party.members.map(member => <li key={member.id}>{member.display_name}{member.id === data.party?.leader_id ? ' · Leader' : ''}</li>)}</ul>
      <div className="player-actions">
        {leader && <button disabled={busy} onClick={() => void run(async () => {
          await socialCommand(token, '/parties/queue');
          openLobby();
        })}>Queue together</button>}
        <button disabled={busy} onClick={() => mutate('/parties/leave')}>Leave party</button>
      </div>
    </> : <button disabled={busy} onClick={() => mutate('/parties')}>Create party</button>}
    {data.invites.length > 0 && <ul className="player-list">{data.invites.map(id => <li key={id}>
      <span>Party invite {id.slice(0, 8)}</span><button disabled={busy} onClick={() => mutate('/parties/' + encodeURIComponent(id) + '/join')}>Join party</button>
    </li>)}</ul>}
  </section>;
}
