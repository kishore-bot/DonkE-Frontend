import { useSocial } from '../hooks/useSocial';
import { BlockedPlayers } from './BlockedPlayers';
import { FriendList } from './FriendList';
import { PartyPanel } from './PartyPanel';
import { RoomInvites } from './RoomInvites';
import { SquadFinale } from './SquadFinale';

export function Friends({ token, playerId, openLobby, openStory }: { token: string; playerId: string; openLobby: () => void; openStory: () => void }) {
  const social = useSocial(token);
  const { data, loadError, reload, notice, busy, error } = social;

  if (!data) return <section className="player-feature"><h1>Friends</h1>
    {loadError ? <><p role="alert">{loadError}</p><button onClick={reload}>Retry</button></> : <p role="status">Loading friends…</p>}
  </section>;

  const leader = data.party?.leader_id === playerId;
  return <section className="player-feature">
    <h1>Friends & parties</h1>
    <FriendList token={token} data={data} leader={leader} social={social} />
    <PartyPanel token={token} data={data} leader={leader} social={social} openLobby={openLobby} />
    <SquadFinale key={playerId} token={token} canEnroll={leader && (data.party?.members.length ?? 0) >= 2} openStory={openStory} />
    {data.rooms.length > 0 && <RoomInvites token={token} rooms={data.rooms} social={social} openLobby={openLobby} />}
    <BlockedPlayers blocks={data.blocks} social={social} />
    {busy && <p role="status">Working…</p>}
    {notice && <p role="status">{notice}</p>}
    {error && <p className="error" role="alert">{error}</p>}
  </section>;
}
