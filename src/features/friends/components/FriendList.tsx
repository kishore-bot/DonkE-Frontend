import { CloverIcon } from '../../../shared/ui/CloverIcon';
import type { SocialState } from '../hooks/useSocial';
import type { Social } from '../types';
import { FriendRow } from './FriendRow';

const uuid = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

export function FriendList({ token, playerId, data, leader, social }: {
  token: string; playerId: string; data: Social; leader: boolean; social: SocialState;
}) {
  const { friendId, setFriendId, busy, mutate } = social;
  return <section className="panel">
    <h2><CloverIcon name="friends" />Friends</h2>
    <form onSubmit={event => {
      event.preventDefault();
      const id = friendId.trim();
      if (!uuid.test(id)) return;
      mutate('/friends/' + id, 'POST', 'Friend request sent');
    }}>
      <label>Player ID<input value={friendId} onChange={event => setFriendId(event.target.value)} maxLength={36} required /></label>
      <button disabled={busy || !uuid.test(friendId.trim())}>Send friend request</button>
    </form>
    {data.friends.length ? <ul className="player-list friend-cards">{data.friends.map(friend =>
      <FriendRow key={friend.player.id} token={token} playerId={playerId} friend={friend} leader={leader} social={social} />
    )}</ul> : <p>No friends or requests yet.</p>}
  </section>;
}
