import { useState } from 'react';
import { CloverSegments } from '../../../shared/ui/CloverSegments';
import { useSocial } from '../hooks/useSocial';
import { BlockedPlayers } from './BlockedPlayers';
import { FriendList } from './FriendList';
import { PartyPanel } from './PartyPanel';
import { RoomInvites } from './RoomInvites';
import { SquadFinale } from './SquadFinale';

export function Friends({ token, playerId, openLobby, openStory }: { token: string; playerId: string; openLobby: () => void; openStory: () => void }) {
  const [section, setSection] = useState<'Contacts' | 'Invites' | 'Party'>('Contacts');
  const social = useSocial(token);
  const { data, loadError, reload, notice, busy, error, errorCode } = social;

  if (!data) return <section className="player-feature">
    {loadError ? <><p role="alert">{loadError}</p><button onClick={reload}>Retry</button></> : <p role="status">Loading friends…</p>}
  </section>;

  const leader = data.party?.leader_id === playerId;
  return <section className="player-feature">
    <CloverSegments label="Social sections" choices={['Contacts', 'Invites', 'Party']} active={section} onSelect={setSection} />
    {section === 'Contacts' && <>
      <FriendList token={token} playerId={playerId} data={data} leader={leader} social={social} />
      <BlockedPlayers blocks={data.blocks} social={social} />
    </>}
    {section === 'Party' && <>
      <PartyPanel token={token} data={data} leader={leader} social={social} openLobby={openLobby} />
      <SquadFinale key={playerId} token={token} canEnroll={leader && (data.party?.members.length ?? 0) >= 2} openStory={openStory} />
    </>}
    {section === 'Invites' && <>
      {data.rooms.length > 0 && <RoomInvites token={token} rooms={data.rooms} social={social} openLobby={openLobby} />}
      {data.invites.length > 0 && <PartyPanel token={token} data={data} leader={leader} social={social} openLobby={openLobby} invitesOnly />}
      {!data.rooms.length && !data.invites.length && <p className="panel">No room or party invites.</p>}
    </>}
    {busy && <p role="status">Working…</p>}
    {notice && <p role="status">{notice}</p>}
    {error && <p className="error" role="alert">{error}</p>}
    {errorCode === 'online_setup_required' && <button className="clover-button" onClick={openLobby}>Open online setup</button>}
  </section>;
}
