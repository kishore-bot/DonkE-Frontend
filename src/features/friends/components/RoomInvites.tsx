import { socialCommand } from '../api/social';
import type { SocialState } from '../hooks/useSocial';
import type { RoomInvite } from '../types';

export function RoomInvites({ token, rooms, social, openLobby }: {
  token: string; rooms: RoomInvite[]; social: SocialState; openLobby: () => void;
}) {
  const { run, busy } = social;
  return <section className="panel"><h2>Room invites</h2>
    <ul className="player-list">{rooms.map(room => <li key={room.room_id}>
      <span>Invited by {room.from_name}</span>
      <button disabled={busy} onClick={() => void run(async () => {
        await socialCommand(token, '/rooms/' + encodeURIComponent(room.room_id) + '/join');
        openLobby();
      })}>Join room</button>
    </li>)}</ul>
  </section>;
}
