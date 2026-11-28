import { CloverAvatar } from '../../../shared/ui/CloverAvatar';
import { CloverIcon } from '../../../shared/ui/CloverIcon';
import { socialCommand } from '../api/social';
import type { SocialState } from '../hooks/useSocial';
import type { Social } from '../types';

export function PartyPanel({ token, data, leader, social, openLobby, invitesOnly = false }: {
  token: string; data: Social; leader: boolean; social: SocialState; openLobby: () => void; invitesOnly?: boolean;
}) {
  const { run, busy, mutate } = social;
  const memberCount = data.party?.members.length ?? 0;
  const canQueue = memberCount >= 2 && memberCount <= 4;
  return <section className="panel">
    <h2><CloverIcon name="friends" />{invitesOnly ? 'Party invitations' : 'Party'}</h2>
    {!invitesOnly && (data.party ? <>
      <ul className="player-list party-members">{data.party.members.map(member => <li key={member.id}>
        <CloverAvatar name={member.display_name} /><strong>{member.display_name}</strong>
        {member.id === data.party?.leader_id && <small>Leader</small>}
      </li>)}</ul>
      <div className="player-actions">
        {leader && <button disabled={busy || !canQueue} onClick={() => void run(async () => {
          await socialCommand(token, '/parties/queue');
          openLobby();
        })}>Queue together</button>}
        <button disabled={busy} onClick={() => mutate('/parties/leave')}>Leave party</button>
      </div>
      {leader && !canQueue && <p>Queue together requires two to four party members.</p>}
    </> : <button className="primary" disabled={busy} onClick={() => mutate('/parties')}>Create party</button>)}
    {data.invites.length > 0 && <ul className="player-list">{data.invites.map(id => <li key={id}>
      <span>Party invite {id.slice(0, 8)}</span><button disabled={busy} onClick={() => mutate('/parties/' + encodeURIComponent(id) + '/join')}>Join party</button>
    </li>)}</ul>}
  </section>;
}
